import {
  BatteryCharging,
  Bell,
  Clock,
  FolderOpen,
  Maximize2,
  Minimize2,
  Music2,
  SlidersHorizontal,
  Terminal,
  Volume2,
  Wifi,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DemoTrack, IslandConfig, IslandState, ShelfFile, WallpaperId } from '../types/island';
import { formatClock } from '../utils/configValidation';
import { DynamicIsland } from './DynamicIsland';

const WALLPAPERS: Record<WallpaperId, { src: string; label: string }> = {
  aurora: {
    src: '/src/assets/images/wallpaper_aurora_dark_1798019620330.jpg',
    label: 'Soie obsidienne',
  },
  fedora: {
    src: '/src/assets/images/wallpaper_fedora_alpine_1798019620323.jpg',
    label: 'Alpes Fedora',
  },
  titanium: {
    src: '/src/assets/images/wallpaper_titanium_wave_1798019619206.jpg',
    label: 'Titane noir',
  },
};

const STATE_TABS: Array<{ id: IslandState; label: string }> = [
  { id: 'idle', label: 'Repos' },
  { id: 'media', label: 'Musique' },
  { id: 'timer', label: 'Minuteur' },
  { id: 'notification', label: 'Notification' },
  { id: 'osd', label: 'Audio & écran' },
  { id: 'shelf', label: 'Étagère' },
];

const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 't1',
    title: 'Lumière d’hiver',
    artist: 'Hélène Marchand',
    album: 'Prisme nocturne',
    durationSec: 238,
    source: 'Spotify · MPRIS',
  },
  {
    id: 't2',
    title: 'Horizon alpin',
    artist: 'Atelier Nord',
    album: 'Altitude',
    durationSec: 204,
    source: 'Firefox · MPRIS',
  },
  {
    id: 't3',
    title: 'Verre dépoli',
    artist: 'Claire Moreau',
    album: 'Silence',
    durationSec: 265,
    source: 'Rhythmbox · MPRIS',
  },
];

interface DesktopPreviewProps {
  config: IslandConfig;
  onChangeWallpaper: (wallpaper: WallpaperId) => void;
}

export function DesktopPreview({ config, onChangeWallpaper }: DesktopPreviewProps) {
  const [activeState, setActiveState] = useState<IslandState>('media');
  const [expanded, setExpanded] = useState(true);
  const [wallpaperFailed, setWallpaperFailed] = useState<Record<string, boolean>>({});

  // Live clock
  const [clockText, setClockText] = useState(() =>
    formatClock(new Date(), config.clockFormat, config.showSeconds)
  );
  const hoverTimerRef = useRef<number | null>(null);
  const collapseTimerRef = useRef<number | null>(null);

  // Media player state
  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [trackProgressSec, setTrackProgressSec] = useState(74);

  // Timer state
  const [timerDurationSec, setTimerDurationSec] = useState(config.defaultTimerMin * 60);
  const [timerSec, setTimerSec] = useState(config.defaultTimerMin * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // OSD state
  const [volume, setVolume] = useState(64);
  const [brightness, setBrightness] = useState(84);

  // Notification state
  const [notificationDismissed, setNotificationDismissed] = useState(false);

  // Shelf state
  const [shelfFiles, setShelfFiles] = useState<ShelfFile[]>([
    { id: 'init-1', name: 'capture-gnome.png', sizeLabel: '1,2 Mo', kind: 'image' },
    { id: 'init-2', name: 'ilot-config.json', sizeLabel: '4 Ko', kind: 'code' },
  ]);

  const currentTrack = DEMO_TRACKS[trackIdx];

  useEffect(() => {
    setClockText(formatClock(new Date(), config.clockFormat, config.showSeconds));
  }, [config.clockFormat, config.showSeconds]);

  useEffect(() => {
    if (!timerRunning) {
      setTimerDurationSec(config.defaultTimerMin * 60);
      setTimerSec(config.defaultTimerMin * 60);
    }
  }, [config.defaultTimerMin, timerRunning]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(formatClock(new Date(), config.clockFormat, config.showSeconds));
      if (isPlaying) {
        setTrackProgressSec((prev) => {
          if (prev + 1 >= currentTrack.durationSec) return 0;
          return prev + 1;
        });
      }
      if (timerRunning) {
        setTimerSec((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, timerRunning, currentTrack.durationSec, config.clockFormat, config.showSeconds]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
      if (collapseTimerRef.current) window.clearTimeout(collapseTimerRef.current);
    };
  }, []);

  const handleSelectState = (next: IslandState) => {
    setActiveState(next);
    setExpanded(true);
    if (next === 'notification') {
      setNotificationDismissed(false);
    }
  };

  const handleHoverChange = (hovering: boolean) => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    if (hovering && config.expandOnHover) {
      hoverTimerRef.current = window.setTimeout(() => {
        setExpanded(true);
      }, config.hoverDelayMs);
    } else if (!hovering && config.autoCollapseSec > 0) {
      collapseTimerRef.current = window.setTimeout(() => {
        setExpanded(false);
      }, config.autoCollapseSec * 1000);
    }
  };

  const wallpaper = WALLPAPERS[config.wallpaper];
  const brightnessFilter = 0.65 + (brightness / 100) * 0.4;

  return (
    <div className="w-full">
      {/* MacBook Pro style display frame */}
      <div className="relative mx-auto rounded-[28px] bg-[#161619] p-2.5 sm:p-3 shadow-[0_32px_90px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.12]">
        {/* Inner screen */}
        <div
          className="relative aspect-[16/9] min-h-[340px] sm:min-h-[420px] w-full overflow-hidden rounded-[20px] bg-[#07080D] ring-1 ring-black"
        >
          {/* Wallpaper */}
          {!wallpaperFailed[config.wallpaper] ? (
            <img
              src={wallpaper.src}
              alt={`Fond d'écran ${wallpaper.label}`}
              referrerPolicy="no-referrer"
              onError={() =>
                setWallpaperFailed((prev) => ({ ...prev, [config.wallpaper]: true }))
              }
              className="absolute inset-0 h-full w-full object-cover transition-all duration-300"
              style={{ filter: `brightness(${brightnessFilter.toFixed(2)})` }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0B1220] via-[#080A10] to-[#111520]" />
          )}

          {/* Subtle top scrim for GNOME bar readability */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/60 via-black/25 to-transparent"
            aria-hidden="true"
          />

          {/* GNOME Top Bar */}
          <div className="relative z-20 flex h-8 items-center justify-between px-4 text-[11px] font-medium text-[#F5F5F7]/90">
            {/* Left: Activities pill indicators */}
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-4 rounded-full bg-white/90" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
            </div>

            {/* Center: Optional default clock if user didn't hide it */}
            {!config.hideClockOnBar && !expanded && (
              <span className="hidden lg:inline text-[11px] font-medium text-white/65 tabular-nums -translate-x-28">
                {clockText}
              </span>
            )}

            {/* Right: System tray */}
            <div className="flex items-center gap-3 text-white/85">
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              <Volume2 className="h-3.5 w-3.5 hidden sm:block" aria-hidden="true" />
              <span className="flex items-center gap-1 text-[11px] font-medium tabular-nums">
                <BatteryCharging className="h-3.5 w-3.5" aria-hidden="true" />
                <span>86%</span>
              </span>
            </div>
          </div>

          {/* Live Dynamic Island */}
          <DynamicIsland
            config={config}
            activeState={activeState}
            expanded={expanded}
            onToggleExpand={() => setExpanded((prev) => !prev)}
            onHoverChange={handleHoverChange}
            onSelectState={handleSelectState}
            clockText={clockText}
            track={currentTrack}
            isPlaying={isPlaying}
            trackProgressSec={trackProgressSec}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onPrevTrack={() => {
              setTrackIdx((i) => (i - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length);
              setTrackProgressSec(0);
            }}
            onNextTrack={() => {
              setTrackIdx((i) => (i + 1) % DEMO_TRACKS.length);
              setTrackProgressSec(0);
            }}
            onSeekTrack={(sec) => setTrackProgressSec(sec)}
            timerSec={timerSec}
            timerDurationSec={timerDurationSec}
            timerRunning={timerRunning}
            onToggleTimer={() => {
              if (timerSec === 0) setTimerSec(timerDurationSec);
              setTimerRunning((r) => !r);
            }}
            onResetTimer={() => {
              setTimerRunning(false);
              setTimerSec(timerDurationSec);
            }}
            onSetTimerPreset={(sec) => {
              setTimerDurationSec(sec);
              setTimerSec(sec);
              setTimerRunning(true);
            }}
            volume={volume}
            brightness={brightness}
            onVolumeChange={setVolume}
            onBrightnessChange={setBrightness}
            shelfFiles={shelfFiles}
            onAddShelfFiles={(files) => setShelfFiles((prev) => [...files, ...prev].slice(0, 8))}
            onRemoveShelfFile={(id) => setShelfFiles((prev) => prev.filter((f) => f.id !== id))}
            onClearShelf={() => setShelfFiles([])}
            notificationDismissed={notificationDismissed}
            onDismissNotification={() => setNotificationDismissed(true)}
            onRestoreNotification={() => setNotificationDismissed(false)}
          />

          {/* Subtle GNOME Dash Dock at bottom of preview */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3.5 z-20 flex justify-center px-3">
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-[#0C0C10]/65 px-2.5 py-2 backdrop-blur-xl ring-1 ring-white/[0.12] shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
              {[
                { id: 'media' as IslandState, label: 'Musique', icon: Music2, color: '#0A84FF' },
                { id: 'timer' as IslandState, label: 'Minuteur', icon: Clock, color: '#FF9F0A' },
                { id: 'notification' as IslandState, label: 'Messages', icon: Bell, color: '#51A2DA' },
                { id: 'osd' as IslandState, label: 'Réglages OSD', icon: SlidersHorizontal, color: '#E5E5EA' },
                { id: 'shelf' as IslandState, label: 'Fichiers', icon: FolderOpen, color: '#64D2FF' },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeState === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectState(item.id)}
                    aria-label={item.label}
                    className={`relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] ${
                      active
                        ? 'bg-white/[0.18] -translate-y-0.5'
                        : 'bg-white/[0.06] hover:bg-white/[0.13]'
                    }`}
                  >
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" style={{ color: item.color }} aria-hidden="true" />
                    {active && (
                      <span
                        className="absolute -bottom-1 h-1 w-1 rounded-full bg-white"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}

              <span className="mx-0.5 h-6 w-px bg-white/15 hidden sm:block" aria-hidden="true" />
              <a
                href="#installation"
                aria-label="Aller à l'installation Terminal"
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-[#D1D1D6] hover:bg-white/[0.13] hover:text-white transition-colors"
              >
                <Terminal className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Controls toolbar below preview */}
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Interactive state switcher */}
        <div
          role="tablist"
          aria-label="États de l'îlot dynamique"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-[#111114] p-1 ring-1 ring-white/[0.08]"
        >
          {STATE_TABS.map((tab) => {
            const isSelected = activeState === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleSelectState(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] ${
                  isSelected
                    ? 'bg-[#F5F5F7] text-[#070708]'
                    : 'text-[#A1A1A6] hover:text-[#F5F5F7]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right secondary controls: Expand toggle + Wallpaper switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#111114] px-3.5 py-2 text-xs font-medium text-[#F5F5F7] ring-1 ring-white/[0.08] hover:bg-[#19191E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
          >
            {expanded ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-[#98989D]" aria-hidden="true" />
                <span>Réduire l’îlot</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-[#98989D]" aria-hidden="true" />
                <span>Déployer l’îlot</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1 rounded-lg bg-[#111114] p-1 ring-1 ring-white/[0.08]">
            {(Object.keys(WALLPAPERS) as WallpaperId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onChangeWallpaper(id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  config.wallpaper === id
                    ? 'bg-white/[0.14] text-[#F5F5F7]'
                    : 'text-[#98989D] hover:text-[#F5F5F7]'
                }`}
              >
                {WALLPAPERS[id].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
