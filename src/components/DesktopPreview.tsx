import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  BatteryWarning,
  Bluetooth,
  Copy,
  Maximize2,
  Minimize2,
  Terminal,
  Usb,
  Volume2,
  Wifi,
} from 'lucide-react';
import wallpaperAurora from '../assets/images/wallpaper_aurora_dark_1798019620330.jpg';
import wallpaperFedora from '../assets/images/wallpaper_fedora_alpine_1798019620323.jpg';
import wallpaperTitanium from '../assets/images/wallpaper_titanium_wave_1798019619206.jpg';
import type {
  DemoTrack,
  IslandConfig,
  IslandState,
  ShelfFile,
  SimulatedAlert,
  WallpaperId,
} from '../types/island';
import { formatClock, isQuietHoursActive } from '../utils/configValidation';
import { DynamicIsland } from './DynamicIsland';

const WALLPAPERS: Record<WallpaperId, { label: string; src: string }> = {
  aurora: { label: 'Aurore', src: wallpaperAurora },
  fedora: { label: 'Fedora', src: wallpaperFedora },
  titanium: { label: 'Titane', src: wallpaperTitanium },
};

const STATE_TABS: Array<{ id: IslandState; label: string }> = [
  { id: 'idle', label: 'Repos' },
  { id: 'media', label: 'Musique' },
  { id: 'timer', label: 'Minuteur' },
  { id: 'notification', label: 'Alertes' },
  { id: 'osd', label: 'OSD' },
  { id: 'shelf', label: 'Étagère' },
  { id: 'hub', label: 'Clic droit' },
  { id: 'lock', label: 'Verrouillé' },
];

interface DesktopPreviewProps {
  config: IslandConfig;
  activeState: IslandState;
  expanded: boolean;
  onExpandedChange: (next: boolean) => void;
  onStateChange: (next: IslandState) => void;
  onWallpaperChange: (wp: WallpaperId) => void;
  track: DemoTrack;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  trackPosSec: number;
  onSeekTrack: (sec: number) => void;
  timerRemainingSec: number;
  timerDurationSec: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSelectTimerMin: (min: number) => void;
  stopwatchSec: number;
  stopwatchRunning: boolean;
  onToggleStopwatch: () => void;
  onResetStopwatch: () => void;
  osdKind: 'volume' | 'brightness';
  osdLevel: number;
  onOsdLevelChange: (val: number) => void;
  shelfFiles: ShelfFile[];
  onRemoveShelfFile: (id: string) => void;
  onClearShelf: () => void;
  alertHistory: SimulatedAlert[];
  activeAlert: SimulatedAlert | null;
  onTriggerAlert: (alert: Omit<SimulatedAlert, 'id' | 'time'>) => void;
  onCopyColor: (hex: string) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  companionMoodOverride: 'auto' | 'day' | 'night' | 'hover';
  focusSessionsCompleted: number;
}

export function DesktopPreview({
  config,
  activeState,
  expanded,
  onExpandedChange,
  onStateChange,
  onWallpaperChange,
  track,
  isPlaying,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  trackPosSec,
  onSeekTrack,
  timerRemainingSec,
  timerDurationSec,
  timerRunning,
  onToggleTimer,
  onResetTimer,
  onSelectTimerMin,
  stopwatchSec,
  stopwatchRunning,
  onToggleStopwatch,
  onResetStopwatch,
  osdKind,
  osdLevel,
  onOsdLevelChange,
  shelfFiles,
  onRemoveShelfFile,
  onClearShelf,
  alertHistory,
  activeAlert,
  onTriggerAlert,
  onCopyColor,
  focusMode,
  onToggleFocusMode,
  companionMoodOverride,
  focusSessionsCompleted,
}: DesktopPreviewProps) {
  const [now, setNow] = useState(() => new Date());
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const quietActive = isQuietHoursActive(
    config.quietHoursEnabled,
    config.quietHoursStart,
    config.quietHoursEnd,
    now
  );

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointerOffset({ x: nx, y: ny });
  };

  const dualActivityActive = activeState === 'media' && timerRunning && config.enableDualActivity;

  return (
    <section
      aria-label="Aperçu en direct du bureau Fedora GNOME"
      className="flex flex-col gap-3"
    >
      {/* Barre d'états interactifs au-dessus du moniteur */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="État simulé de l’îlot"
          className="flex flex-wrap items-center gap-1"
        >
          {STATE_TABS.map((tab) => {
            const active = activeState === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  onStateChange(tab.id);
                  if (tab.id === 'lock' || tab.id === 'osd' || tab.id === 'idle') {
                    onExpandedChange(false);
                  } else if (tab.id === 'hub' || tab.id === 'shelf' || tab.id === 'timer' || tab.id === 'notification') {
                    onExpandedChange(true);
                  }
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-[#08090C]'
                    : 'bg-white/[0.06] text-white/65 hover:bg-white/[0.11] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleFocusMode}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white/70 hover:bg-white/[0.11] hover:text-white"
        >
          {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          <span>{focusMode ? 'Vue partagée' : 'Plein écran'}</span>
        </button>
      </div>

      {/* Moniteur Fedora GNOME simulé */}
      <div
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setPointerOffset({ x: 0, y: 0 })}
        className={`relative overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0B0C10] ${
          focusMode ? 'aspect-[16/9] min-h-[460px]' : 'aspect-[16/10] min-h-[360px]'
        }`}
      >
        <img
          src={WALLPAPERS[config.wallpaper].src}
          alt={`Fond d'écran ${WALLPAPERS[config.wallpaper].label}`}
          className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${
            activeState === 'lock' ? 'scale-105 brightness-50 blur-[6px]' : 'brightness-[0.92]'
          }`}
        />

        {/* Barre supérieure GNOME */}
        <div
          className="relative z-10 flex h-8 items-center justify-between px-4 text-[12px] font-medium text-white/90 transition-colors duration-200"
          style={{
            backgroundColor: config.nativeMode ? config.barColor : 'rgba(10,12,16,0.45)',
            backdropFilter: config.nativeMode ? undefined : 'blur(14px)',
          }}
        >
          <span className="flex items-center gap-2 text-white/85">
            <span className="h-1.5 w-3.5 rounded-full bg-white/85" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/45" />
          </span>

          {/* Horloge GNOME native (masquée si hideClockOnBar est actif) */}
          {!config.hideClockOnBar && activeState !== 'lock' && (
            <span className="absolute left-1/2 -translate-x-1/2 tabular-nums text-white/80">
              {formatClock(now, config.clockFormat, false)}
            </span>
          )}

          <div className="flex items-center gap-2.5 text-white/85">
            <Wifi className="h-3.5 w-3.5" />
            <Volume2 className="h-3.5 w-3.5" />
            <span className="flex items-center gap-1 tabular-nums text-[11px]">
              <BatteryCharging className="h-3.5 w-3.5" />
              76%
            </span>
          </div>
        </div>

        {/* Îlot dynamique flottant */}
        <div className="pointer-events-auto relative z-20 flex w-full justify-center" style={{ marginTop: config.nativeMode ? '-32px' : '-2px' }}>
          <DynamicIsland
            config={config}
            activeState={activeState}
            expanded={expanded}
            onExpandedChange={onExpandedChange}
            onStateChange={onStateChange}
            track={track}
            isPlaying={isPlaying}
            onTogglePlay={onTogglePlay}
            onPrevTrack={onPrevTrack}
            onNextTrack={onNextTrack}
            trackPosSec={trackPosSec}
            onSeekTrack={onSeekTrack}
            timerRemainingSec={timerRemainingSec}
            timerDurationSec={timerDurationSec}
            timerRunning={timerRunning}
            onToggleTimer={onToggleTimer}
            onResetTimer={onResetTimer}
            onSelectTimerMin={onSelectTimerMin}
            stopwatchSec={stopwatchSec}
            stopwatchRunning={stopwatchRunning}
            onToggleStopwatch={onToggleStopwatch}
            onResetStopwatch={onResetStopwatch}
            osdKind={osdKind}
            osdLevel={osdLevel}
            onOsdLevelChange={onOsdLevelChange}
            shelfFiles={shelfFiles}
            onRemoveShelfFile={onRemoveShelfFile}
            onClearShelf={onClearShelf}
            alertHistory={alertHistory}
            activeAlert={activeAlert}
            onCopyColor={onCopyColor}
            dualActivityActive={dualActivityActive}
            pointerOffset={pointerOffset}
            companionMoodOverride={companionMoodOverride}
            focusSessionsCompleted={focusSessionsCompleted}
            musicPlayingInBg={isPlaying && activeState === 'idle'}
            now={now}
          />
        </div>

        {/* Horloge géante typique d'un écran verrouillé GNOME */}
        {activeState === 'lock' && (
          <div className="pointer-events-none relative z-10 flex h-[calc(100%-64px)] flex-col items-center justify-center text-center">
            <div className="text-[64px] font-light leading-none tracking-tight tabular-nums text-white/95">
              {formatClock(now, config.clockFormat, false)}
            </div>
            <div className="mt-2 text-sm text-white/70">
              {now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
          </div>
        )}
      </div>

      {/* Ligne sobre de contrôle rapide sous le moniteur (aucun badge décoratif) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-0.5 text-xs text-white/55">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <button
            type="button"
            onClick={() => onExpandedChange(!expanded)}
            disabled={activeState === 'lock'}
            className="text-white/80 underline-offset-4 hover:text-white hover:underline disabled:opacity-40"
          >
            {expanded ? 'Replier l’îlot' : 'Déplier l’îlot'}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() =>
              onTriggerAlert({
                kind: 'command',
                title: 'git push : terminé',
                subtitle: '14 s',
              })
            }
            className="inline-flex items-center gap-1 hover:text-white"
          >
            <Terminal className="h-3 w-3" />
            <span>Simuler git push</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerAlert({
                kind: 'usb',
                title: 'Clé USB Fedora',
                subtitle: 'Branchée',
              })
            }
            className="inline-flex items-center gap-1 hover:text-white"
          >
            <Usb className="h-3 w-3" />
            <span>USB</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerAlert({
                kind: 'bluetooth',
                title: 'AirPods Pro',
                subtitle: 'Connectés · 92 %',
              })
            }
            className="inline-flex items-center gap-1 hover:text-white"
          >
            <Bluetooth className="h-3 w-3" />
            <span>BT</span>
          </button>
          <button
            type="button"
            onClick={() => onCopyColor(config.accentColor)}
            className="inline-flex items-center gap-1 hover:text-white"
          >
            <Copy className="h-3 w-3" />
            <span>Copié</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerAlert({
                kind: 'battery-high',
                title: `Charge à ${config.batteryChargeLimitPct} %`,
                subtitle: 'Débranchez',
              })
            }
            className="inline-flex items-center gap-1 text-emerald-300/85 hover:text-emerald-200"
          >
            <BatteryCharging className="h-3 w-3" />
            <span>Charge {config.batteryChargeLimitPct}%</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerAlert({
                kind: 'battery-low',
                title: `Batterie à ${config.batteryDischargeLowPct} %`,
                subtitle: 'Chargeur',
              })
            }
            className="inline-flex items-center gap-1 text-amber-300/85 hover:text-amber-200"
          >
            <BatteryWarning className="h-3 w-3" />
            <span>Décharge {config.batteryDischargeLowPct}%</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {quietActive && <span className="text-amber-300">Heures silencieuses</span>}
          <div className="flex items-center gap-1.5" aria-label="Fond d’écran">
            {(Object.keys(WALLPAPERS) as WallpaperId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onWallpaperChange(id)}
                className={`text-xs transition ${
                  config.wallpaper === id ? 'font-semibold text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                {WALLPAPERS[id].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
