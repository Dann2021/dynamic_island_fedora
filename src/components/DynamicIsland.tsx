import {
  Clock,
  FileArchive,
  FileCode2,
  FileImage,
  FileText,
  MessageSquare,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ChangeEvent, DragEvent } from 'react';
import { useMemo, useRef, useState } from 'react';
import type { DemoTrack, IslandConfig, IslandState, ShelfFile } from '../types/island';
import {
  ANIMATION_CURVES,
  FONT_FAMILIES,
  FONT_WEIGHT_OPTIONS,
  LETTER_SPACING_OPTIONS,
  formatFileSize,
  formatSeconds,
  hexToRgba,
  inferFileKind,
} from '../utils/configValidation';

const ALBUM_ART = '/src/assets/images/album_cover_demo_1798019621978.jpg';

interface DynamicIslandProps {
  config: IslandConfig;
  activeState: IslandState;
  expanded: boolean;
  onToggleExpand: () => void;
  onHoverChange: (hovering: boolean) => void;
  onSelectState: (state: IslandState) => void;
  clockText: string;
  // Media state
  track: DemoTrack;
  isPlaying: boolean;
  trackProgressSec: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeekTrack: (sec: number) => void;
  // Timer state
  timerSec: number;
  timerDurationSec: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSetTimerPreset: (sec: number) => void;
  // OSD state
  volume: number;
  brightness: number;
  onVolumeChange: (val: number) => void;
  onBrightnessChange: (val: number) => void;
  // Shelf state
  shelfFiles: ShelfFile[];
  onAddShelfFiles: (files: ShelfFile[]) => void;
  onRemoveShelfFile: (id: string) => void;
  onClearShelf: () => void;
  // Notification
  notificationDismissed: boolean;
  onDismissNotification: () => void;
  onRestoreNotification: () => void;
}

function getDimensions(
  config: IslandConfig,
  activeState: IslandState,
  expanded: boolean
): { width: number; height: number; radius: number } {
  if (!expanded) {
    switch (activeState) {
      case 'media':
        return {
          width: Math.max(config.compactWidth + 46, 228),
          height: config.compactHeight,
          radius: config.cornerRadius,
        };
      case 'timer':
        return {
          width: Math.max(config.compactWidth + 24, 206),
          height: config.compactHeight,
          radius: config.cornerRadius,
        };
      case 'notification':
        return {
          width: Math.max(config.compactWidth + 82, 268),
          height: Math.max(config.compactHeight + 4, 36),
          radius: config.cornerRadius + 2,
        };
      case 'osd':
        return {
          width: Math.max(config.compactWidth + 56, 240),
          height: config.compactHeight,
          radius: config.cornerRadius,
        };
      case 'shelf':
        return {
          width: Math.max(config.compactWidth + 32, 214),
          height: config.compactHeight,
          radius: config.cornerRadius,
        };
      default:
        return {
          width: config.compactWidth,
          height: config.compactHeight,
          radius: config.cornerRadius,
        };
    }
  }

  const expW = config.expandedWidth;
  switch (activeState) {
    case 'media':
      return { width: expW, height: 176, radius: 36 };
    case 'timer':
      return { width: Math.min(expW, 384), height: 164, radius: 32 };
    case 'notification':
      return { width: Math.max(expW, 388), height: 138, radius: 30 };
    case 'osd':
      return { width: Math.min(expW, 372), height: 148, radius: 28 };
    case 'shelf':
      return { width: Math.max(expW, 388), height: 188, radius: 30 };
    default:
      return { width: Math.min(expW, 384), height: 154, radius: 32 };
  }
}

function ShelfFileIcon({ kind }: { kind: ShelfFile['kind'] }) {
  if (kind === 'image') return <FileImage className="h-4 w-4 text-[#0A84FF]" aria-hidden="true" />;
  if (kind === 'archive') return <FileArchive className="h-4 w-4 text-[#FF9F0A]" aria-hidden="true" />;
  if (kind === 'code') return <FileCode2 className="h-4 w-4 text-[#30D158]" aria-hidden="true" />;
  return <FileText className="h-4 w-4 text-[#D1D1D6]" aria-hidden="true" />;
}

export function DynamicIsland(props: DynamicIslandProps) {
  const {
    config,
    activeState,
    expanded,
    onToggleExpand,
    onHoverChange,
    onSelectState,
    clockText,
    track,
    isPlaying,
    trackProgressSec,
    onTogglePlay,
    onPrevTrack,
    onNextTrack,
    onSeekTrack,
    timerSec,
    timerDurationSec,
    timerRunning,
    onToggleTimer,
    onResetTimer,
    onSetTimerPreset,
    volume,
    brightness,
    onVolumeChange,
    onBrightnessChange,
    shelfFiles,
    onAddShelfFiles,
    onRemoveShelfFile,
    onClearShelf,
    notificationDismissed,
    onDismissNotification,
    onRestoreNotification,
  } = props;

  const [isDragOver, setIsDragOver] = useState(false);
  const [replySent, setReplySent] = useState(false);
  const [notifIndex, setNotifIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const demoNotifs = [
    {
      sender: 'Camille Laurent',
      time: '14:28',
      body: replySent
        ? 'Réponse rapide envoyée : « Merci, je teste sous Wayland ! »'
        : 'Le paquet RPM pour Fedora 44 est prêt à tester sur GNOME.',
    },
    {
      sender: 'Bluetooth · AirPods Pro',
      time: '14:25',
      body: 'Casque connecté · Batterie gauche 94 %, droite 92 %.',
    },
    {
      sender: 'Batterie',
      time: '14:12',
      body: 'Charge rapide active · 86 % atteints.',
    },
  ];
  const currentNotif = demoNotifs[notifIndex % demoNotifs.length];
  const waveColor = config.adaptiveAlbumColor ? '#8FA8FF' : '#B4AAFF';

  const dims = useMemo(
    () => getDimensions(config, activeState, expanded),
    [config, activeState, expanded]
  );

  const curve = ANIMATION_CURVES[config.animationPreset];
  const fontMeta = FONT_FAMILIES[config.fontFamily];
  const weightMeta = FONT_WEIGHT_OPTIONS[config.fontWeight];
  const spacingMeta = LETTER_SPACING_OPTIONS[config.letterSpacing];
  const borderRadius =
    config.mode === 'notch'
      ? `0px 0px ${dims.radius}px ${dims.radius}px`
      : `${dims.radius}px`;

  const topOffset = config.mode === 'notch' ? 0 : config.topOffset;
  const opacity = config.mode === 'notch' ? 1 : config.surfaceOpacity / 100;
  const surfaceRgba = hexToRgba(config.surfaceColor, opacity);
  const accentSoft = hexToRgba(config.accentColor, 0.22);
  const earSize = config.mode === 'notch' ? config.earSize : 0;
  const fontScaleRatio = config.fontScale / 100;
  const previewHorizontalShift = Math.round(config.horizontalOffset * 0.45);
  const numClass = config.tabularNums ? 'tabular-nums' : '';
  const earPathLeft = `M0 0 H${earSize} V${earSize} A${earSize} ${earSize} 0 0 0 0 0 Z`;
  const earPathRight = `M${earSize} 0 H0 V${earSize} A${earSize} ${earSize} 0 0 1 ${earSize} 0 Z`;

  const timerProgress =
    timerDurationSec > 0 ? Math.max(0, Math.min(1, timerSec / timerDurationSec)) : 0;
  const ringCircumference = 2 * Math.PI * 24;

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length === 0) return;
    const mapped: ShelfFile[] = dropped.slice(0, 6).map((f, idx) => ({
      id: `drop-${Date.now()}-${idx}`,
      name: f.name,
      sizeLabel: formatFileSize(f.size),
      kind: inferFileKind(f.name),
    }));
    onAddShelfFiles(mapped);
  };

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length === 0) return;
    const mapped: ShelfFile[] = picked.slice(0, 6).map((f, idx) => ({
      id: `pick-${Date.now()}-${idx}`,
      name: f.name,
      sizeLabel: formatFileSize(f.size),
      kind: inferFileKind(f.name),
    }));
    onAddShelfFiles(mapped);
    e.target.value = '';
  };

  const addSampleFile = () => {
    const pool: ShelfFile[] = [
      { id: `smp-${Date.now()}-1`, name: 'maquette-bureau.png', sizeLabel: '1,8 Mo', kind: 'image' },
      { id: `smp-${Date.now()}-2`, name: 'notes-fedora-41.md', sizeLabel: '24 Ko', kind: 'doc' },
      { id: `smp-${Date.now()}-3`, name: 'extension.js', sizeLabel: '11 Ko', kind: 'code' },
    ];
    const next = pool[shelfFiles.length % pool.length];
    onAddShelfFiles([next]);
  };

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center px-3"
      style={{ paddingTop: `${topOffset}px` }}
    >
      <div
        className="relative flex items-start justify-center transition-transform duration-200"
        style={{
          transform: previewHorizontalShift !== 0 ? `translateX(${previewHorizontalShift}px)` : undefined,
        }}
      >
        {config.mode === 'notch' && earSize > 0 && (
          <svg
            aria-hidden="true"
            width={earSize}
            height={earSize}
            viewBox={`0 0 ${earSize} ${earSize}`}
            className="pointer-events-none shrink-0 -mr-[0.5px]"
          >
            <path d={earPathLeft} fill={surfaceRgba} />
          </svg>
        )}
        <div
          data-testid="dynamic-island"
          data-state={activeState}
          data-expanded={expanded ? 'true' : 'false'}
          onMouseEnter={() => onHoverChange(true)}
          onMouseLeave={() => onHoverChange(false)}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
            if (activeState !== 'shelf') onSelectState('shelf');
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className="island-spring pointer-events-auto relative overflow-hidden text-[#F5F5F7] select-none max-w-[calc(100vw-68px)] sm:max-w-[calc(100%-48px)]"
          style={{
            width: `${dims.width}px`,
            height: `${dims.height}px`,
            borderRadius,
            transitionDuration: `${config.animationDurationMs}ms`,
            transitionTimingFunction: curve.cssEasing,
            backgroundColor: surfaceRgba,
            fontFamily: fontMeta.cssStack,
            fontWeight: weightMeta.body,
            letterSpacing: spacingMeta.em,
            fontSize: `${(13 * fontScaleRatio).toFixed(1)}px`,
            boxShadow:
              config.mode === 'notch'
                ? 'none'
                : expanded
                  ? `0 22px 54px rgba(0, 0, 0, 0.65), 0 0 0 1px ${config.specularBorder ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)'}`
                  : `0 10px 26px rgba(0, 0, 0, 0.48), 0 0 0 1px ${config.specularBorder ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)'}`,
          }}
        >
        {/* Subtle MacBook camera sensor lens in idle/compact */}
        {!expanded && (
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={`Ouvrir l'îlot dynamique (${activeState})`}
            className={`flex h-full w-full items-center justify-between gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] cursor-pointer ${
              config.compactWidth < 90 ? 'px-2' : 'px-3.5'
            }`}
          >
            {activeState === 'idle' && (
              <>
                {config.idleContent === 'ambient' && (
                  <span className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`relative flex items-center justify-center shrink-0 ${
                        config.compactWidth < 84 ? 'mx-auto' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <span
                        className="absolute h-4 w-4 rounded-full blur-[3px] animate-ambient-halo"
                        style={{ backgroundColor: config.accentColor }}
                      />
                      <span className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#0E1118] ring-1 ring-white/[0.16]">
                        <span
                          className="h-1.5 w-1.5 rounded-full animate-ambient-breathe"
                          style={{
                            background: `radial-gradient(circle at 35% 35%, #E8F4FF 0%, ${config.accentColor} 58%, #3B2C85 100%)`,
                          }}
                        />
                      </span>
                    </span>
                    {config.compactWidth >= 84 && (
                      <span className="flex items-center gap-[2.5px] h-3.5 shrink-0" aria-hidden="true">
                        {[
                          { h: 'h-1.5', cls: 'animate-idle-bar-1' },
                          { h: 'h-2.5', cls: 'animate-idle-bar-2' },
                          { h: 'h-3.5', cls: 'animate-idle-bar-3' },
                          { h: 'h-2.5', cls: 'animate-idle-bar-4' },
                          { h: 'h-1.5', cls: 'animate-idle-bar-5' },
                        ].map((bar, idx) => (
                          <span
                            key={idx}
                            className={`w-[2px] rounded-full ${bar.h} ${bar.cls}`}
                            style={{ backgroundColor: idx % 2 === 0 ? '#C7C1F8' : config.accentColor }}
                          />
                        ))}
                      </span>
                    )}
                  </span>
                )}
                {config.idleContent === 'wave' && (
                  <span className="flex w-full items-center justify-center gap-[3px] h-4" aria-hidden="true">
                    {[
                      { h: 'h-1.5', cls: 'animate-idle-bar-1' },
                      { h: 'h-2.5', cls: 'animate-idle-bar-2' },
                      { h: 'h-3.5', cls: 'animate-idle-bar-3' },
                      { h: 'h-4', cls: 'animate-idle-bar-4' },
                      { h: 'h-3', cls: 'animate-idle-bar-5' },
                      { h: 'h-2', cls: 'animate-idle-bar-6' },
                      { h: 'h-1.5', cls: 'animate-idle-bar-7' },
                    ].map((bar, idx) => (
                      <span
                        key={idx}
                        className={`w-[2px] rounded-full ${bar.h} ${bar.cls}`}
                        style={{
                          background: `linear-gradient(180deg, #E2E0FF 0%, ${config.accentColor} 100%)`,
                        }}
                      />
                    ))}
                  </span>
                )}
                {config.idleContent === 'clock' && config.compactWidth >= 68 && (
                  <span
                    className={`w-full text-center text-[#F5F5F7] ${numClass} whitespace-nowrap`}
                    style={{
                      fontSize: `${((config.compactWidth < 96 ? 10 : 12) * fontScaleRatio).toFixed(1)}px`,
                      fontWeight: weightMeta.clock,
                    }}
                  >
                    {clockText}
                  </span>
                )}
                {(config.idleContent === 'dot' || (config.idleContent === 'clock' && config.compactWidth < 68)) && (
                  <span className="flex w-full items-center justify-center gap-2">
                    <span className="relative flex items-center justify-center shrink-0" aria-hidden="true">
                      <span
                        className="absolute h-4 w-4 rounded-full blur-[3px] animate-ambient-halo"
                        style={{ backgroundColor: config.accentColor }}
                      />
                      <span className="relative h-3 w-3 rounded-full bg-[#141418] ring-1 ring-white/15 flex items-center justify-center">
                        <span
                          className="h-1.5 w-1.5 rounded-full animate-ambient-breathe"
                          style={{ backgroundColor: config.accentColor }}
                        />
                      </span>
                    </span>
                  </span>
                )}
                {config.idleContent === 'minimal' && (
                  <span className="w-full" aria-hidden="true" />
                )}
              </>
            )}

            {activeState === 'media' && (
              <>
                <span className="flex items-center gap-2 min-w-0">
                  {config.mediaIndicator !== 'minimal' && (
                    <img
                      src={ALBUM_ART}
                      alt={track.album}
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 rounded-[5px] object-cover shrink-0 ring-1 ring-white/10"
                    />
                  )}
                  {config.compactShowTitle && (
                    <span
                      className="text-[#F5F5F7] truncate"
                      style={{
                        fontSize: `${(11.5 * fontScaleRatio).toFixed(1)}px`,
                        fontWeight: weightMeta.body,
                      }}
                    >
                      {track.title}
                    </span>
                  )}
                </span>
                {config.mediaIndicator === 'equalizer' && (
                  <span className="flex items-center gap-[2px] h-3.5 shrink-0" aria-hidden="true">
                    <span
                      className={`w-[2px] rounded-full ${isPlaying && config.animateEqualizer ? 'h-3.5 animate-wave-1' : 'h-1'}`}
                      style={{ backgroundColor: waveColor }}
                    />
                    <span
                      className={`w-[2px] rounded-full ${isPlaying && config.animateEqualizer ? 'h-3.5 animate-wave-2' : 'h-1.5'}`}
                      style={{ backgroundColor: waveColor }}
                    />
                    <span
                      className={`w-[2px] rounded-full ${isPlaying && config.animateEqualizer ? 'h-3.5 animate-wave-3' : 'h-1'}`}
                      style={{ backgroundColor: waveColor }}
                    />
                    <span
                      className={`w-[2px] rounded-full ${isPlaying && config.animateEqualizer ? 'h-3.5 animate-wave-4' : 'h-2'}`}
                      style={{ backgroundColor: waveColor }}
                    />
                  </span>
                )}
              </>
            )}

            {activeState === 'timer' && (
              <>
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2 w-2 rounded-full bg-[#FF9F0A] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium text-[#D1D1D6] truncate">
                    Minuteur
                  </span>
                </span>
                <span className={`text-[12px] font-semibold text-[#FF9F0A] shrink-0 ${numClass}`}>
                  {formatSeconds(timerSec)}
                </span>
              </>
            )}

            {activeState === 'notification' && (
              <>
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-5 w-5 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: accentSoft }}
                    aria-hidden="true"
                  >
                    <MessageSquare className="h-3 w-3" style={{ color: config.accentColor }} />
                  </span>
                  <span className="text-[11px] font-medium text-[#F5F5F7] truncate">
                    {notificationDismissed ? 'Aucune notification' : 'Camille · Build Fedora prêt'}
                  </span>
                </span>
                <span className="text-[10px] text-[#8E8E93] shrink-0 tabular-nums">
                  maint.
                </span>
              </>
            )}

            {activeState === 'osd' && (
              <>
                <span className="flex items-center gap-1.5 shrink-0">
                  {volume === 0 ? (
                    <VolumeX className="h-3.5 w-3.5 text-[#98989D]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#F5F5F7]" aria-hidden="true" />
                  )}
                  <span className="text-[11px] font-medium text-[#D1D1D6]">Audio</span>
                </span>
                <span className="flex items-center gap-2 flex-1 max-w-[110px]">
                  <span className="h-1 flex-1 rounded-full bg-white/15 overflow-hidden">
                    <span
                      className="block h-full rounded-full transition-all duration-150"
                      style={{ width: `${volume}%`, backgroundColor: config.accentColor }}
                    />
                  </span>
                  <span className="font-mono text-[11px] text-[#F5F5F7] tabular-nums w-7 text-right">
                    {volume}
                  </span>
                </span>
              </>
            )}

            {activeState === 'shelf' && (
              <>
                <span className="flex items-center gap-1.5 min-w-0">
                  <Upload className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} aria-hidden="true" />
                  <span className="text-[11px] font-medium text-[#F5F5F7] truncate">
                    Étagère
                  </span>
                </span>
                <span className="font-mono text-[11px] text-[#98989D] tabular-nums shrink-0">
                  {shelfFiles.length} {shelfFiles.length > 1 ? 'fichiers' : 'fichier'}
                </span>
              </>
            )}
          </button>
        )}

        {/* Expanded drawer content */}
        {expanded && (
          <div className="flex h-full flex-col justify-between px-5 py-4">
            {/* Top subtle collapse bar (hidden in Media to match Apple's pure Dynamic Island) */}
            {activeState !== 'media' && (
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="text-[11px] font-medium text-[#98989D]">
                  {activeState === 'idle' && 'Îlot · Bureau GNOME'}
                  {activeState === 'timer' && 'Minuteur'}
                  {activeState === 'notification' && 'Notification GNOME'}
                  {activeState === 'osd' && 'Audio et luminosité'}
                  {activeState === 'shelf' && 'Étagère de dépôt'}
                </span>
                <button
                  type="button"
                  onClick={onToggleExpand}
                  aria-label="Réduire l'îlot dynamique"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.08] text-[#D1D1D6] hover:bg-white/[0.16] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {activeState === 'idle' && (
              <div className="flex flex-1 flex-col justify-between gap-3 pt-1">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="relative flex h-12 w-12 items-center justify-center shrink-0" aria-hidden="true">
                    <span
                      className="absolute h-10 w-10 rounded-full blur-[8px] animate-ambient-halo"
                      style={{ backgroundColor: config.accentColor }}
                    />
                    <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#0E1118] ring-1 ring-white/[0.16]">
                      <span
                        className="h-4 w-4 rounded-full animate-ambient-breathe"
                        style={{
                          background: `radial-gradient(circle at 35% 35%, #EEF6FF 0%, ${config.accentColor} 58%, #3B2C85 100%)`,
                        }}
                      />
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[15px] font-semibold tracking-tight text-[#F5F5F7] truncate">
                      {config.idleContent === 'clock' ? clockText : 'En veille douce'}
                    </p>
                    <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                      {config.idleContent === 'clock'
                        ? 'Aucune activité en cours'
                        : 'Prêt pour la musique et le minuteur'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectState('media')}
                    className="flex-1 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: accentSoft, color: config.accentColor }}
                  >
                    Musique
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectState('timer')}
                    className="flex-1 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-[#D1D1D6] hover:bg-white/[0.14] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Minuteur
                  </button>
                </div>
              </div>
            )}

            {activeState === 'media' && (() => {
              const formatAppleTime = (sec: number) => {
                const s = Math.max(0, Math.floor(sec));
                return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
              };
              const remaining = Math.max(0, track.durationSec - trackProgressSec);
              const pct = track.durationSec > 0 ? Math.min(100, (trackProgressSec / track.durationSec) * 100) : 0;
              return (
                <div className="flex flex-1 flex-col justify-between pt-0.5">
                  {/* Top row: 54px album art/icon on left + bold title/artist + 6-bar live centered waveform on right */}
                  <div className="flex items-center gap-3.5">
                    <img
                      src={ALBUM_ART}
                      alt={track.album}
                      referrerPolicy="no-referrer"
                      className="h-[54px] w-[54px] rounded-[13px] object-cover shrink-0 ring-1 ring-white/[0.12]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold leading-tight text-white truncate">
                        {track.title}
                      </p>
                      <p className="text-[13px] leading-tight text-[#8E8E93] truncate mt-0.5">
                        {track.artist}
                      </p>
                    </div>
                    <span className="flex items-center gap-[3px] h-6 shrink-0 pr-0.5" aria-hidden="true">
                      {[
                        { h: 'h-1.5', anim: 'animate-wave-1' },
                        { h: 'h-3', anim: 'animate-wave-2' },
                        { h: 'h-5', anim: 'animate-wave-3' },
                        { h: 'h-3.5', anim: 'animate-wave-4' },
                        { h: 'h-4', anim: 'animate-wave-5' },
                        { h: 'h-2', anim: 'animate-wave-6' },
                      ].map((bar, idx) => (
                        <span
                          key={idx}
                          className={`w-[3px] rounded-full ${isPlaying && config.animateEqualizer ? `${bar.anim} h-6` : bar.h}`}
                          style={{ backgroundColor: waveColor }}
                        />
                      ))}
                    </span>
                  </div>

                  {/* Middle row: thick smooth pill progress bar with negative remaining time */}
                  <div className="flex items-center gap-2.5 my-1">
                    <span className={`text-[11px] text-[#8E8E93] ${numClass} shrink-0 w-7`}>
                      {formatAppleTime(trackProgressSec)}
                    </span>
                    <div className="relative flex-1 h-[6px] rounded-full bg-white/[0.22] overflow-hidden cursor-pointer">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-[#E5E5EA] transition-all duration-150"
                        style={{ width: `${pct}%` }}
                      />
                      <input
                        type="range"
                        aria-label="Position de lecture"
                        min={0}
                        max={track.durationSec}
                        value={trackProgressSec}
                        onChange={(e) => onSeekTrack(Number(e.target.value))}
                        className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                      />
                    </div>
                    <span className={`text-[11px] text-[#8E8E93] ${numClass} shrink-0 w-9 text-right`}>
                      -{formatAppleTime(remaining)}
                    </span>
                  </div>

                  {/* Bottom row: borderless white Apple transport glyphs + discreet Timer/Close icons */}
                  <div className="flex items-center justify-between pt-0.5">
                    <button
                      type="button"
                      onClick={onToggleExpand}
                      aria-label="Réduire l'îlot dynamique"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#636366] hover:bg-white/[0.08] hover:text-[#D1D1D6] transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>

                    <div className="flex items-center justify-center gap-6">
                      <button
                        type="button"
                        onClick={onPrevTrack}
                        aria-label="Piste précédente"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                      >
                        <SkipBack className="h-5 w-5 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={onTogglePlay}
                        aria-label={isPlaying ? 'Mettre en pause' : 'Lire'}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/[0.1] transition-transform active:scale-95 cursor-pointer"
                      >
                        {isPlaying ? (
                          <Pause className="h-6 w-6 fill-current" />
                        ) : (
                          <Play className="h-6 w-6 fill-current ml-0.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={onNextTrack}
                        aria-label="Piste suivante"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                      >
                        <SkipForward className="h-5 w-5 fill-current" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectState('timer')}
                      aria-label="Passer au minuteur"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#8E8E93] hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                    >
                      <Clock className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })()}

            {activeState === 'timer' && (
              <div className="flex flex-1 flex-col justify-between gap-2 pt-1">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <svg className="h-14 w-14 -rotate-90 shrink-0" viewBox="0 0 60 60" aria-hidden="true">
                      <circle
                        cx="30"
                        cy="30"
                        r="24"
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="4"
                      />
                      <circle
                        cx="30"
                        cy="30"
                        r="24"
                        fill="none"
                        stroke="#FF9F0A"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringCircumference * (1 - timerProgress)}
                        className="transition-all duration-300"
                      />
                    </svg>
                    <div>
                      <p
                        className={`text-2xl text-[#FF9F0A] leading-none ${numClass}`}
                        style={{ fontWeight: weightMeta.clock }}
                      >
                        {formatSeconds(timerSec)}
                      </p>
                      <p className="text-[11px] text-[#98989D] mt-1">
                        {timerRunning ? 'Décompte en cours' : 'En pause'}
                      </p>
                      {config.liveActivities && (
                        <div className="flex items-center gap-1.5 mt-1.5" aria-label="Cycle Pomodoro">
                          {[0, 1, 2, 3].map((dot) => (
                            <span
                              key={dot}
                              className={`h-1.5 w-1.5 rounded-full ${
                                dot === 0 ? 'bg-[#FF9F0A]' : 'bg-white/20'
                              }`}
                            />
                          ))}
                          <span className="text-[10px] text-[#8E8E93] ml-1">Focus 1/4</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleTimer}
                      aria-label={timerRunning ? 'Mettre le minuteur en pause' : 'Démarrer le minuteur'}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF9F0A]/20 text-[#FF9F0A] hover:bg-[#FF9F0A]/30 transition-colors cursor-pointer"
                    >
                      {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={onResetTimer}
                      aria-label="Réinitialiser le minuteur"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-[#D1D1D6] hover:bg-white/[0.16] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {[
                    { label: '1 min', sec: 60 },
                    { label: '5 min', sec: 300 },
                    { label: '15 min', sec: 900 },
                    { label: '25 min', sec: 1500 },
                  ].map((p) => (
                    <button
                      key={p.sec}
                      type="button"
                      onClick={() => onSetTimerPreset(p.sec)}
                      className={`flex-1 rounded-full py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        timerDurationSec === p.sec
                          ? 'bg-white/[0.16] text-white'
                          : 'bg-white/[0.06] text-[#A1A1A6] hover:bg-white/[0.12] hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeState === 'notification' && (
              <div className="flex flex-1 flex-col justify-between gap-2 pt-1">
                {notificationDismissed ? (
                  <div className="flex flex-1 items-center justify-between gap-3">
                    <p className="text-xs text-[#98989D]">Notification archivée dans le centre GNOME.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setReplySent(false);
                        onRestoreNotification();
                      }}
                      className="rounded-full bg-white/[0.1] px-3 py-1.5 text-xs font-medium text-[#F5F5F7] hover:bg-white/[0.18] cursor-pointer whitespace-nowrap"
                    >
                      Simuler une alerte
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0"
                        style={{ backgroundColor: accentSoft }}
                        aria-hidden="true"
                      >
                        <MessageSquare className="h-4 w-4" style={{ color: config.accentColor }} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-[#F5F5F7] truncate">{currentNotif.sender}</p>
                          <span className="text-[10px] text-[#8E8E93] tabular-nums shrink-0">{currentNotif.time}</span>
                        </div>
                        <p className="text-xs text-[#D1D1D6] leading-snug line-clamp-2">
                          {currentNotif.body}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setNotifIndex((i) => (i - 1 + demoNotifs.length) % demoNotifs.length)}
                          aria-label="Notification précédente"
                          className="h-6 w-6 rounded-full bg-white/[0.06] text-[11px] text-[#D1D1D6] hover:bg-white/[0.14] cursor-pointer"
                        >
                          ‹
                        </button>
                        <span className="text-[10px] text-[#8E8E93] tabular-nums">
                          {notifIndex + 1}/{demoNotifs.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setNotifIndex((i) => (i + 1) % demoNotifs.length)}
                          aria-label="Notification suivante"
                          className="h-6 w-6 rounded-full bg-white/[0.06] text-[11px] text-[#D1D1D6] hover:bg-white/[0.14] cursor-pointer"
                        >
                          ›
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReplySent(false);
                            onDismissNotification();
                          }}
                          className="rounded-full bg-white/[0.08] px-3 py-1 text-[11px] font-medium text-[#D1D1D6] hover:bg-white/[0.15] cursor-pointer"
                        >
                          Ignorer
                        </button>
                        {!replySent && notifIndex === 0 && (
                          <button
                            type="button"
                            onClick={() => setReplySent(true)}
                            className="rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer"
                            style={{ backgroundColor: accentSoft, color: config.accentColor }}
                          >
                            Répondre
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeState === 'osd' && (
              <div className="flex flex-1 flex-col justify-center gap-4">
                <label className="flex items-center gap-3">
                  {volume === 0 ? (
                    <VolumeX className="h-4 w-4 text-[#98989D] shrink-0" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#F5F5F7] shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-xs text-[#D1D1D6] w-16 shrink-0">Volume</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={(e) => onVolumeChange(Number(e.target.value))}
                    className="apple-slider flex-1"
                  />
                  <span className="font-mono text-xs text-[#F5F5F7] tabular-nums w-9 text-right">
                    {volume}%
                  </span>
                </label>

                <label className="flex items-center gap-3">
                  <Sun className="h-4 w-4 text-[#FF9F0A] shrink-0" aria-hidden="true" />
                  <span className="text-xs text-[#D1D1D6] w-16 shrink-0">Écran</span>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={brightness}
                    onChange={(e) => onBrightnessChange(Number(e.target.value))}
                    className="apple-slider flex-1"
                  />
                  <span className="font-mono text-xs text-[#F5F5F7] tabular-nums w-9 text-right">
                    {brightness}%
                  </span>
                </label>
              </div>
            )}

            {activeState === 'shelf' && (
              <div className="flex flex-1 flex-col justify-between gap-2 pt-1 min-h-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFilePick}
                />
                <div
                  className={`flex-1 rounded-xl border border-dashed px-3 py-2 overflow-y-auto studio-scroll transition-colors ${
                    isDragOver
                      ? 'border-[#0A84FF] bg-[#0A84FF]/10'
                      : 'border-white/15 bg-white/[0.03]'
                  }`}
                >
                  {shelfFiles.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
                      <Upload className="h-4 w-4 text-[#98989D]" aria-hidden="true" />
                      <p className="text-xs text-[#A1A1A6]">
                        Glissez des fichiers ici pour les garder sous la main
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-1">
                      {shelfFiles.map((file) => (
                        <li
                          key={file.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.05] px-2.5 py-1.5"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <ShelfFileIcon kind={file.kind} />
                            <span className="text-xs text-[#F5F5F7] truncate">{file.name}</span>
                          </span>
                          <span className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[10px] text-[#98989D] tabular-nums">
                              {file.sizeLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveShelfFile(file.id)}
                              aria-label={`Retirer ${file.name}`}
                              className="text-[#8E8E93] hover:text-white cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-full bg-white/[0.1] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F7] hover:bg-white/[0.18] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Ajouter
                    </button>
                    <button
                      type="button"
                      onClick={addSampleFile}
                      className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#A1A1A6] hover:bg-white/[0.12] hover:text-white cursor-pointer"
                    >
                      Exemple
                    </button>
                  </div>
                  {shelfFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearShelf}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#98989D] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Vider
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        </div>
        {config.mode === 'notch' && earSize > 0 && (
          <svg
            aria-hidden="true"
            width={earSize}
            height={earSize}
            viewBox={`0 0 ${earSize} ${earSize}`}
            className="pointer-events-none shrink-0 -ml-[0.5px]"
          >
            <path d={earPathRight} fill={surfaceRgba} />
          </svg>
        )}
      </div>
    </div>
  );
}
