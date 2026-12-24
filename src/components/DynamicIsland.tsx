import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BatteryCharging,
  BatteryWarning,
  Bell,
  Bluetooth,
  Calendar,
  Copy,
  FileCode2,
  FileText,
  FolderArchive,
  Headphones,
  Image as ImageIcon,
  Lock,
  Mic,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sun,
  Terminal,
  Trash2,
  Usb,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import albumCover from '../assets/images/album_cover_demo_1798019621978.jpg';
import type {
  DemoTrack,
  IslandConfig,
  IslandState,
  ShelfFile,
  SimulatedAlert,
} from '../types/island';
import {
  FONT_FAMILIES,
  FONT_WEIGHT_OPTIONS,
  KAOMOJI_OPTIONS,
  LETTER_SPACING_OPTIONS,
  formatClock,
  formatCountdownShort,
  formatSeconds,
  getDynamicEasing,
  hexToRgba,
  isQuietHoursActive,
} from '../utils/configValidation';

export interface DynamicIslandProps {
  config: IslandConfig;
  activeState: IslandState;
  expanded: boolean;
  onExpandedChange: (next: boolean) => void;
  onStateChange: (next: IslandState) => void;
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
  onCopyColor: (hex: string) => void;
  dualActivityActive: boolean;
  pointerOffset?: { x: number; y: number };
  companionMoodOverride?: 'auto' | 'day' | 'night' | 'hover';
  focusSessionsCompleted?: number;
  musicPlayingInBg?: boolean;
  now: Date;
}

function formatAppleTime(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function FileIcon({ kind }: { kind: ShelfFile['kind'] }) {
  if (kind === 'image') return <ImageIcon className="h-4 w-4 text-sky-400" />;
  if (kind === 'archive') return <FolderArchive className="h-4 w-4 text-amber-400" />;
  if (kind === 'code') return <FileCode2 className="h-4 w-4 text-emerald-400" />;
  return <FileText className="h-4 w-4 text-white/75" />;
}

function AlertGlyph({ kind }: { kind: SimulatedAlert['kind'] }) {
  switch (kind) {
    case 'command':
      return <Terminal className="h-3.5 w-3.5 text-emerald-400" />;
    case 'usb':
      return <Usb className="h-3.5 w-3.5 text-sky-400" />;
    case 'bluetooth':
      return <Bluetooth className="h-3.5 w-3.5 text-blue-400" />;
    case 'vpn':
    case 'network':
      return <Wifi className="h-3.5 w-3.5 text-emerald-400" />;
    case 'copy':
      return <Copy className="h-3.5 w-3.5 text-emerald-400" />;
    case 'battery-high':
      return <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />;
    case 'battery-low':
      return <BatteryWarning className="h-3.5 w-3.5 text-amber-400" />;
    default:
      return <Bell className="h-3.5 w-3.5 text-amber-400" />;
  }
}

export function DynamicIsland({
  config,
  activeState,
  expanded,
  onExpandedChange,
  onStateChange,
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
  onCopyColor,
  dualActivityActive,
  pointerOffset = { x: 0, y: 0 },
  companionMoodOverride = 'auto',
  focusSessionsCompleted = 2,
  musicPlayingInBg = false,
  now,
}: DynamicIslandProps) {
  const hoverTimerRef = useRef<number | null>(null);
  const [timerMode, setTimerMode] = useState<'timer' | 'stopwatch'>('timer');
  const [micMuted, setMicMuted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const isLockView = activeState === 'lock';
  const showExpanded = expanded && !isLockView && activeState !== 'osd';

  const waveColor =
    config.waveColor === 'auto'
      ? config.adaptiveAlbumColor
        ? '#8EC5FF'
        : config.accentColor
      : config.waveColor;

  const waveDurMs =
    config.waveSpeed === 'calm' ? 1320 : config.waveSpeed === 'lively' ? 620 : 920;

  const fontStack = FONT_FAMILIES[config.fontFamily].cssStack;
  const fontWeight = FONT_WEIGHT_OPTIONS[config.fontWeight];
  const letterSpacing = LETTER_SPACING_OPTIONS[config.letterSpacing].em;
  const easing = getDynamicEasing(config.animationPreset, config.bounceStrength);
  const animMs = config.reduceMotion ? 0 : config.animationDurationMs;

  const bgColor = config.nativeMode
    ? config.surfaceColor
    : hexToRgba(config.surfaceColor, config.surfaceOpacity / 100);

  const isNotch = config.mode === 'notch' || config.nativeMode;
  const compactH = config.nativeMode ? 32 : config.compactHeight;
  const innerH = Math.max(16, Math.min(compactH, config.compactInnerHeight));
  const innerVPad = Math.max(0, Math.floor((compactH - innerH) / 2));
  const compactPadX = config.compactWidth < 84 ? 6 : 10;
  const topPx = isLockView && config.nativeMode
    ? 2
    : config.nativeMode
      ? 0
      : config.topDistance >= 0
        ? config.topDistance
        : isNotch
          ? 0
          : config.topOffset;

  const targetWidth = isLockView
    ? 112
    : showExpanded
      ? config.expandedWidth
      : activeState === 'osd' || (activeState === 'notification' && activeAlert)
        ? Math.max(config.compactWidth, activeState === 'notification' ? 276 : 232)
        : config.compactWidth;

  const compactBorderRadius = isNotch
    ? `0 0 ${Math.min(config.cornerRadius, 16)}px ${Math.min(config.cornerRadius, 16)}px`
    : '9999px';

  const expandedBottomR = Math.min(config.cardRadius, isNotch ? 34 : config.cardRadius);
  const expandedBorderRadius = isNotch
    ? `0 0 ${expandedBottomR}px ${expandedBottomR}px`
    : `${config.cardRadius}px`;

  const borderAlpha = config.specularBorder ? config.borderOpacity / 100 : 0;
  const boxBorder =
    config.nativeMode && !showExpanded
      ? 'none'
      : borderAlpha > 0
        ? `1px solid rgba(255,255,255,${borderAlpha.toFixed(2)})`
        : showExpanded
          ? '1px solid rgba(255,255,255,0.08)'
          : 'none';

  const waveBars = useMemo(() => {
    const count = Math.max(3, Math.min(9, config.waveCount));
    const patterns = [0.48, 0.88, 0.62, 1, 0.72, 0.52, 0.9, 0.58, 0.78];
    return Array.from({ length: count }, (_, i) => ({
      ratio: patterns[i % patterns.length],
      delay: (i * 115) % 700,
    }));
  }, [config.waveCount]);

  const progressRatio = track.durationSec > 0 ? Math.min(1, trackPosSec / track.durationSec) : 0;
  const timerRatio = timerDurationSec > 0 ? Math.max(0, Math.min(1, timerRemainingSec / timerDurationSec)) : 0;

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!config.expandOnHover || isLockView || activeState === 'osd') return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      onExpandedChange(true);
    }, config.hoverDelayMs);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    if (config.expandOnHover) onExpandedChange(false);
  };

  const handleCapsuleClick = () => {
    if (isLockView || showExpanded) return;
    if (config.leftClickAction === 'play-pause' && activeState === 'media') {
      onTogglePlay();
      return;
    }
    if (config.leftClickAction === 'timer') {
      onStateChange('timer');
      onExpandedChange(true);
      return;
    }
    if (config.leftClickAction === 'hub') {
      onStateChange('hub');
      onExpandedChange(true);
      return;
    }
    onExpandedChange(true);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isLockView) return;
    if (config.rightClickAction === 'shelf') onStateChange('shelf');
    else if (config.rightClickAction === 'timer') onStateChange('timer');
    else onStateChange('hub');
    onExpandedChange(true);
  };

  const renderWaves = (compact: boolean) => {
    const maxH = compact ? Math.min(15, Math.max(8, innerH - 8)) : config.waveHeight;
    return (
      <div
        className="flex shrink-0 items-center"
        style={{
          gap: `${Math.max(2, compact ? Math.min(3, config.waveSpacing) : config.waveSpacing)}px`,
          height: `${maxH}px`,
          ['--wave-dur' as string]: `${waveDurMs}ms`,
        }}
        aria-hidden="true"
      >
        {waveBars.map((bar, idx) => (
          <span
            key={idx}
            className={config.animateEqualizer && isPlaying ? 'ilot-eq-bar' : ''}
            style={{
              width: `${compact ? Math.min(3, config.waveThickness) : config.waveThickness}px`,
              height: `${Math.max(4, Math.round(maxH * bar.ratio))}px`,
              borderRadius: '9999px',
              backgroundColor: waveColor,
              animationDelay: `${bar.delay}ms`,
              opacity: isPlaying ? 1 : 0.42,
              transform: isPlaying ? undefined : 'scaleY(0.35)',
              transition: 'opacity 200ms ease, transform 200ms ease',
            }}
          />
        ))}
      </div>
    );
  };

  const renderIdle = () => {
    const mode = config.idleContent;
    const hour = now.getHours();
    const quiet = isQuietHoursActive(
      config.quietHoursEnabled,
      config.quietHoursStart,
      config.quietHoursEnd,
      now
    );
    const reactive = config.reactiveCompanions;
    const isNight =
      reactive &&
      (companionMoodOverride === 'night' ||
        (companionMoodOverride === 'auto' && (hour >= 22 || hour < 7 || quiet)));
    const isDaySun =
      reactive &&
      (companionMoodOverride === 'day' ||
        (companionMoodOverride === 'auto' && !isNight && hour >= 9 && hour < 18));
    const isHoverMood =
      reactive && (companionMoodOverride === 'hover' || (companionMoodOverride === 'auto' && isHovered));
    const showBgHeadphones = reactive && musicPlayingInBg && activeState === 'idle';

    const headphonesBadge = showBgHeadphones ? (
      <Headphones
        className="h-3 w-3 shrink-0"
        style={{ color: config.accentColor }}
        aria-label="Musique en arrière-plan"
      />
    ) : null;

    if (mode === 'cat') {
      return (
        <div className="flex items-center gap-1.5" aria-label="Chat réactif">
          <svg width="26" height="19" viewBox="0 0 26 19" className="overflow-visible">
            <path d="M4 9 L3 2 L9.5 5.5 Z" fill="#F5F5F7" />
            <path d="M22 9 L23 2 L16.5 5.5 Z" fill="#F5F5F7" />
            <path d="M5.2 7.5 L4.7 3.8 L8.4 5.8 Z" fill="#FF8FA3" opacity="0.65" />
            <path d="M20.8 7.5 L21.3 3.8 L17.6 5.8 Z" fill="#FF8FA3" opacity="0.65" />
            <ellipse cx="13" cy="11.2" rx="9" ry="7.2" fill="#F5F5F7" />
            {isHoverMood && (
              <>
                <circle cx="7.4" cy="12.6" r="1.7" fill="#FF8FA3" opacity="0.58" />
                <circle cx="18.6" cy="12.6" r="1.7" fill="#FF8FA3" opacity="0.58" />
              </>
            )}
            {isDaySun && !isHoverMood ? (
              <g>
                <rect x="6.5" y="9.1" width="5.3" height="3.2" rx="0.9" fill="#0B0D12" />
                <rect x="14.2" y="9.1" width="5.3" height="3.2" rx="0.9" fill="#0B0D12" />
                <line x1="11.8" y1="10.4" x2="14.2" y2="10.4" stroke="#0B0D12" strokeWidth="1.1" />
                <line x1="7.6" y1="9.7" x2="9.1" y2="11.3" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
              </g>
            ) : isNight && !isHoverMood ? (
              <g>
                <path d="M8.1 10.7 Q9.6 12.1 11.1 10.7" stroke="#18181B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                <path d="M14.9 10.7 Q16.4 12.1 17.9 10.7" stroke="#18181B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              </g>
            ) : isHoverMood ? (
              <g>
                <circle cx="9.6" cy="10.6" r="1.4" fill="#09090B" />
                <path d="M14.8 10.8 Q16.4 9.6 18 10.8" stroke="#09090B" strokeWidth="1.25" fill="none" strokeLinecap="round" />
              </g>
            ) : (
              <g className="ilot-anim-blink" style={{ transformOrigin: '13px 10.6px' }}>
                <circle cx="9.6" cy="10.6" r="1.4" fill="#09090B" />
                <circle cx="16.4" cy="10.6" r="1.4" fill="#09090B" />
              </g>
            )}
            <ellipse cx="13" cy="13.2" rx="1.25" ry="0.95" fill="#FF8FA3" />
          </svg>
          {isNight && !isHoverMood && (
            <span className="ilot-anim-zzz text-[9px] font-semibold tracking-wider text-sky-200/70">
              zZ
            </span>
          )}
          {headphonesBadge}
        </div>
      );
    }

    if (mode === 'eyes') {
      const lookX = Math.max(-2.4, Math.min(2.4, pointerOffset.x * 2.6));
      const lookY = Math.max(-1.4, Math.min(1.4, pointerOffset.y * 1.6));
      return (
        <div className="flex items-center gap-2" aria-label="Yeux curieux">
          {[0, 1].map((eye) => (
            <span
              key={eye}
              className="ilot-anim-blink relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#F5F5F7]"
              style={isHoverMood && eye === 1 ? { transform: 'scaleY(0.18)', animation: 'none' } : undefined}
            >
              <span
                className={
                  pointerOffset.x === 0 && pointerOffset.y === 0
                    ? 'ilot-anim-eyes relative h-2 w-2 rounded-full bg-[#09090B]'
                    : 'relative h-2 w-2 rounded-full bg-[#09090B]'
                }
                style={
                  pointerOffset.x !== 0 || pointerOffset.y !== 0
                    ? {
                        transform: `translate(${lookX}px, ${lookY}px)`,
                        transition: 'transform 120ms ease-out',
                      }
                    : undefined
                }
              >
                <span className="absolute left-0.5 top-0.5 h-0.5 w-0.5 rounded-full bg-white" />
              </span>
            </span>
          ))}
          {headphonesBadge}
        </div>
      );
    }

    if (mode === 'mochi') {
      return (
        <div className="flex items-center gap-1.5" aria-label="Mochi réactif">
          <div className="ilot-anim-mochi flex items-center">
            <svg width="26" height="20" viewBox="0 0 26 20">
              <ellipse cx="13" cy="11" rx="10" ry="7.6" fill="#FDEFE6" />
              <circle cx="7.4" cy="12.2" r={isHoverMood ? 2.1 : 1.7} fill="#FF9AA2" opacity={isHoverMood ? 0.8 : 0.55} />
              <circle cx="18.6" cy="12.2" r={isHoverMood ? 2.1 : 1.7} fill="#FF9AA2" opacity={isHoverMood ? 0.8 : 0.55} />
              {isDaySun && !isHoverMood ? (
                <g>
                  <rect x="7.2" y="8.6" width="4.8" height="2.9" rx="0.8" fill="#101218" />
                  <rect x="14.0" y="8.6" width="4.8" height="2.9" rx="0.8" fill="#101218" />
                  <line x1="12" y1="9.8" x2="14" y2="9.8" stroke="#101218" strokeWidth="1" />
                </g>
              ) : isNight && !isHoverMood ? (
                <g stroke="#1C1C1E" strokeWidth="1.15" strokeLinecap="round">
                  <line x1="8.6" y1="10.4" x2="11.4" y2="10.4" />
                  <line x1="14.6" y1="10.4" x2="17.4" y2="10.4" />
                </g>
              ) : isHoverMood ? (
                <g>
                  <circle cx="10" cy="10.2" r="1.2" fill="#1C1C1E" />
                  <path d="M14.7 10.4 Q16 9.3 17.3 10.4" stroke="#1C1C1E" strokeWidth="1.15" fill="none" strokeLinecap="round" />
                </g>
              ) : (
                <>
                  <circle cx="10" cy="10.2" r="1.2" fill="#1C1C1E" />
                  <circle cx="16" cy="10.2" r="1.2" fill="#1C1C1E" />
                </>
              )}
              <path d="M11.6 12.6 Q13 13.8 14.4 12.6" stroke="#1C1C1E" strokeWidth="1" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          {isNight && !isHoverMood && (
            <span className="ilot-anim-zzz text-[9px] font-semibold tracking-wider text-sky-200/70">
              zZ
            </span>
          )}
          {headphonesBadge}
        </div>
      );
    }

    if (mode === 'tux') {
      return (
        <div className="flex items-center gap-1.5" aria-label="Pingouin Tux">
          <svg width="20" height="20" viewBox="0 0 22 22" className="ilot-anim-tux">
            <ellipse cx="7.4" cy="18.6" rx="2.6" ry="1.5" fill="#FF9F0A" />
            <ellipse cx="14.6" cy="18.6" rx="2.6" ry="1.5" fill="#FF9F0A" />
            <ellipse cx="11" cy="12.4" rx="6.6" ry="6.2" fill="#23262E" />
            <circle cx="11" cy="6.8" r="4.6" fill="#23262E" />
            <ellipse cx="11" cy="12.8" rx="4.4" ry="4.5" fill="#F5F5F7" />
            <g className="ilot-anim-blink" style={{ transformOrigin: '11px 6.3px' }}>
              <circle cx="9.2" cy="6.3" r="1.35" fill="#FFFFFF" />
              <circle cx="9.4" cy="6.3" r="0.7" fill="#09090B" />
              <circle cx="12.8" cy="6.3" r="1.35" fill="#FFFFFF" />
              <circle cx="12.6" cy="6.3" r="0.7" fill="#09090B" />
            </g>
            <path d="M8.9 8.1 L13.1 8.1 L11 10.2 Z" fill="#FF9F0A" />
          </svg>
          {headphonesBadge}
        </div>
      );
    }

    if (mode === 'cloud') {
      return (
        <div className="flex items-center gap-1.5" aria-label="Nuage flottant">
          <svg width="28" height="19" viewBox="0 0 30 20" className="overflow-visible">
            {isNight ? (
              <g>
                <circle cx="21" cy="7" r="4.2" fill="#DCE8FF" opacity="0.9" />
                <circle cx="22.8" cy="5.8" r="3.6" fill={config.surfaceColor} />
              </g>
            ) : (
              <circle cx="21" cy="7" r="4.2" fill="#FFBE2E" opacity="0.95" />
            )}
            <g className="ilot-anim-cloud">
              <circle cx="9.5" cy="12.2" r="4" fill="#F5F7FA" />
              <circle cx="14.5" cy="9.5" r="5" fill="#F5F7FA" />
              <circle cx="19.5" cy="12.4" r="3.6" fill="#F5F7FA" />
              <rect x="9.5" y="12.2" width="10" height="4" fill="#F5F7FA" />
            </g>
          </svg>
          {headphonesBadge}
        </div>
      );
    }

    if (mode === 'hourglass') {
      return (
        <div className="flex items-center gap-1.5" aria-label="Sablier zen">
          <svg width="16" height="18" viewBox="0 0 18 20" className="ilot-anim-hourglass">
            <path
              d="M4 2 L14 2 L10.2 10 L14 18 L4 18 L7.8 10 Z"
              fill="none"
              stroke="rgba(255,255,255,0.82)"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M5.7 4.2 L12.3 4.2 L9 9.1 Z" fill="#FFAD33" />
            <path d="M5.4 17 L12.6 17 L9 12.6 Z" fill="#FFAD33" />
            <line x1="9" y1="9.6" x2="9" y2="12.8" stroke="#FFAD33" strokeWidth="1" />
          </svg>
        </div>
      );
    }

    if (mode === 'plant') {
      const stage = Math.min(4, Math.max(0, focusSessionsCompleted % 5));
      return (
        <div className="flex items-center gap-1.5" aria-label={`Mini-plante stade ${stage + 1}`}>
          <svg width="20" height="20" viewBox="0 0 22 22">
            {/* Pot */}
            <path d="M6.4 13.5 L15.6 13.5 L14.2 19.2 L7.8 19.2 Z" fill="#D97347" />
            <rect x="5.6" y="12.2" width="10.8" height="1.8" rx="0.6" fill="#EB8B5D" />
            <g className="ilot-anim-plant">
              {stage === 0 && <circle cx="11" cy="11.2" r="1.7" fill="#B5894A" />}
              {stage >= 1 && (
                <line
                  x1="11"
                  y1="12.2"
                  x2="11"
                  y2={stage === 1 ? 8.2 : stage === 2 ? 6.6 : stage === 3 ? 5.2 : 4.2}
                  stroke="#30D158"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              )}
              {stage >= 1 && (
                <>
                  <ellipse cx="8.2" cy={stage === 1 ? 9.5 : 8.5} rx="2.4" ry="1.3" transform={`rotate(-28 8.2 ${stage === 1 ? 9.5 : 8.5})`} fill="#30D158" />
                  <ellipse cx="13.8" cy={stage === 1 ? 9.5 : 8.5} rx="2.4" ry="1.3" transform={`rotate(28 13.8 ${stage === 1 ? 9.5 : 8.5})`} fill="#30D158" />
                </>
              )}
              {stage >= 3 && (
                <>
                  <ellipse cx="8.6" cy="5.8" rx="2.1" ry="1.15" transform="rotate(-35 8.6 5.8)" fill="#52E577" />
                  <ellipse cx="13.4" cy="5.8" rx="2.1" ry="1.15" transform="rotate(35 13.4 5.8)" fill="#52E577" />
                </>
              )}
              {stage >= 4 && (
                <g>
                  <circle cx="11" cy="3.6" r="2.6" fill="#FF6B9D" />
                  <circle cx="11" cy="3.6" r="1.05" fill="#FFE047" />
                </g>
              )}
            </g>
          </svg>
        </div>
      );
    }

    if (mode === 'binary-clock') {
      const hh = now.getHours();
      const mm = now.getMinutes();
      const cols = [
        { val: Math.floor(hh / 10), bits: 2 },
        { val: hh % 10, bits: 4 },
        { val: Math.floor(mm / 10), bits: 3 },
        { val: mm % 10, bits: 4 },
      ];
      return (
        <div
          className="flex items-end gap-1.5"
          aria-label={`Horloge binaire ${formatClock(now, '24h', false)}`}
          title={formatClock(now, '24h', false)}
        >
          {cols.map((col, ci) => (
            <div key={ci} className="flex flex-col-reverse gap-[2.5px]">
              {Array.from({ length: col.bits }, (_, b) => {
                const on = Boolean((col.val >> b) & 1);
                return (
                  <span
                    key={b}
                    className="h-[3.5px] w-[3.5px] rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor: on ? config.accentColor : 'rgba(255,255,255,0.2)',
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      );
    }

    if (mode === 'day-progress') {
      const pct = Math.round(
        ((now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400) * 100
      );
      return (
        <div className="flex w-full max-w-[116px] items-center gap-2 px-1" aria-label={`Journée à ${pct}%`}>
          <div className="h-[4px] flex-1 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(2, pct)}%`, backgroundColor: config.accentColor }}
            />
          </div>
          <span className="shrink-0 text-[10.5px] font-semibold tabular-nums text-white/85">
            {pct}%
          </span>
        </div>
      );
    }

    if (mode === 'kaomoji') {
      return (
        <span
          className="ilot-anim-kaomoji whitespace-nowrap text-[12px] tracking-wide text-[#F5F5F7]"
          style={{ fontWeight: fontWeight.clock }}
        >
          {KAOMOJI_OPTIONS[config.kaomojiChoice].face}
        </span>
      );
    }

    if (mode === 'orbit') {
      return (
        <div className="relative flex h-5 w-5 items-center justify-center" aria-label="Orbite mini">
          <span className="absolute inset-0 rounded-full border border-white/20" />
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: config.accentColor }}
          />
          <span className="ilot-anim-orbit absolute inset-0">
            <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white" />
          </span>
        </div>
      );
    }

    if (mode === 'ambient') {
      const waveMaxH = Math.max(8, Math.min(16, innerH - 6));
      return (
        <div className={`flex w-full items-center ${config.compactWidth >= 68 ? 'justify-between' : 'justify-center'}`}>
          <span className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#11151E] ring-1 ring-white/15">
            <span
              className="ilot-anim-pulse h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: config.accentColor }}
            />
          </span>
          {config.compactWidth >= 68 && (
            <div className="flex shrink-0 items-center gap-[2.5px]" style={{ height: `${waveMaxH}px` }}>
              {[0.4, 0.85, 0.6, 0.95, 0.45].map((h, i) => (
                <span
                  key={i}
                  className="ilot-anim-idle-bar w-[2px] rounded-full"
                  style={{
                    height: `${Math.max(3, Math.round(3 + h * Math.max(4, waveMaxH - 3)))}px`,
                    backgroundColor: i % 2 === 0 ? 'rgba(199, 193, 248, 0.85)' : config.accentColor,
                    animationDelay: `${i * 180}ms`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      );
    }

    if (mode === 'pulse') {
      return (
        <div className="relative flex h-4 w-4 items-center justify-center">
          <span
            className="ilot-anim-pulse absolute inset-0 rounded-full"
            style={{ backgroundColor: hexToRgba(config.accentColor, 0.4) }}
          />
          <span
            className="relative h-2 w-2 rounded-full"
            style={{ backgroundColor: config.accentColor }}
          />
        </div>
      );
    }

    if (mode === 'aurora') {
      return (
        <div className="ilot-anim-aurora flex items-center gap-1">
          <span className="h-2 w-5 rounded-full bg-[#0A84FF]/80 blur-[2px]" />
          <span className="h-2 w-6 rounded-full bg-[#BF5AF2]/75 blur-[2px]" />
          <span className="h-2 w-5 rounded-full bg-[#30D158]/70 blur-[2px]" />
        </div>
      );
    }

    if (mode === 'stereo' || mode === 'wave') {
      return (
        <div className="flex items-center gap-[3px]">
          {(mode === 'stereo' ? [0.45, 0.9, 0.55, 0.9, 0.45] : [0.3, 0.65, 1, 0.65, 0.3]).map((h, i) => (
            <span
              key={i}
              className="ilot-anim-idle-bar w-[2.5px] rounded-full"
              style={{
                height: `${Math.round(4 + h * 10)}px`,
                backgroundColor: waveColor,
                animationDelay: `${i * 160}ms`,
              }}
            />
          ))}
        </div>
      );
    }

    if (mode === 'dot') {
      return (
        <span className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#11161F] ring-1 ring-white/15">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF]" />
        </span>
      );
    }

    if (mode === 'clock') {
      return (
        <span
          className="text-[12px] text-[#F5F5F7]"
          style={{
            fontWeight: fontWeight.clock,
            fontVariantNumeric: config.tabularNums ? 'tabular-nums' : 'normal',
          }}
        >
          {formatClock(now, config.clockFormat, config.showSeconds)}
        </span>
      );
    }

    if (mode === 'date') {
      const day = now.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' }).replace('.', '');
      return (
        <span
          className="whitespace-nowrap text-[11.5px] text-[#F5F5F7]"
          style={{
            fontWeight: fontWeight.clock,
            fontVariantNumeric: config.tabularNums ? 'tabular-nums' : 'normal',
          }}
        >
          {day.charAt(0).toUpperCase() + day.slice(1)} · {formatClock(now, config.clockFormat, false)}
        </span>
      );
    }

    if (mode === 'battery') {
      return (
        <div className="flex items-center gap-1.5">
          <svg width="16" height="16" viewBox="0 0 18 18">
            <circle cx="9" cy="9" r="6.5" stroke="rgba(255,255,255,0.2)" strokeWidth="2.2" fill="none" />
            <circle
              cx="9"
              cy="9"
              r="6.5"
              stroke="#30D158"
              strokeWidth="2.2"
              fill="none"
              strokeDasharray="40.84"
              strokeDashoffset="9.8"
              strokeLinecap="round"
              transform="rotate(-90 9 9)"
            />
          </svg>
          <span className="text-[11.5px] font-semibold tabular-nums text-[#F5F5F7]">76%</span>
        </div>
      );
    }

    if (mode === 'countdown') {
      return (
        <span className="truncate px-2 text-[11.5px] font-semibold tabular-nums text-[#FF9F0A]">
          {formatCountdownShort(config.countdownTargetIso, config.countdownLabel, now.getTime())}
        </span>
      );
    }

    if (mode === 'custom-text') {
      return (
        <span className="truncate px-2.5 text-[11.5px] font-medium text-[#F5F5F7]">
          {config.customIdleText || 'Îlot'}
        </span>
      );
    }

    if (mode === 'weather') {
      return (
        <span className="truncate px-2 text-[11.5px] font-medium tabular-nums text-[#F5F5F7]">
          {config.enableWeather ? `18° ${config.weatherCity || 'Paris'}` : 'Météo off'}
        </span>
      );
    }

    if (mode === 'cpu') {
      return (
        <span className="text-[11.5px] font-semibold tabular-nums text-emerald-400">
          {config.enableSystemIdle ? 'CPU 14%' : 'CPU off'}
        </span>
      );
    }

    if (mode === 'memory') {
      return (
        <span className="text-[11.5px] font-semibold tabular-nums text-sky-400">
          {config.enableSystemIdle ? 'RAM 42%' : 'RAM off'}
        </span>
      );
    }

    if (mode === 'sites') {
      const count = config.monitoredSites
        .split(/[\s,]+/)
        .filter((s) => /^https?:\/\//.test(s)).length;
      return (
        <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#F5F5F7]">
          <span className={`h-1.5 w-1.5 rounded-full ${count > 0 ? 'bg-emerald-400' : 'bg-white/30'}`} />
          <span>{count > 0 ? `${count} site${count > 1 ? 's' : ''} OK` : 'Aucun site'}</span>
        </span>
      );
    }

    return <span className="sr-only">Noir pur</span>;
  };

  return (
    <div
      className={`relative flex items-start justify-center ${config.reduceMotion ? 'ilot-reduce-motion' : ''}`}
      style={{
        paddingTop: `${topPx}px`,
        transform: `translateX(${config.horizontalOffset}px)`,
        transition: `transform ${animMs}ms ${easing}, padding-top ${animMs}ms ${easing}`,
      }}
    >
      {/* Oreilles concaves façon encoche MacBook Pro */}
      {isNotch && !isLockView && config.earSize > 0 && (
        <>
          <svg
            aria-hidden="true"
            width={config.earSize}
            height={config.earSize}
            viewBox={`0 0 ${config.earSize} ${config.earSize}`}
            className="shrink-0"
          >
            <path
              d={`M 0 0 L ${config.earSize} 0 L ${config.earSize} ${config.earSize} A ${config.earSize} ${config.earSize} 0 0 0 0 0 Z`}
              fill={bgColor}
            />
          </svg>
        </>
      )}

      {/* Capsule principale */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleCapsuleClick}
        onContextMenu={handleContextMenu}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCapsuleClick();
          }
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative overflow-hidden text-white outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
        style={{
          width: `${targetWidth}px`,
          minHeight: showExpanded ? undefined : `${isLockView ? 28 : compactH}px`,
          backgroundColor: bgColor,
          borderRadius: isLockView
            ? '9999px'
            : showExpanded
              ? expandedBorderRadius
              : compactBorderRadius,
          border: boxBorder,
          fontFamily: fontStack,
          letterSpacing,
          fontSize: `${config.fontScale}%`,
          backdropFilter: !config.nativeMode && config.surfaceOpacity < 100 ? 'blur(22px)' : undefined,
          transition: `width ${animMs}ms ${easing}, border-radius ${animMs}ms ${easing}, background-color 220ms ease, border-color 220ms ease`,
        }}
      >
        {/* ── Mode écran verrouillé (STRICTEMENT sobre, zéro donnée privée) ── */}
        {isLockView && (
          <div className="flex h-[28px] items-center justify-center gap-1.5 px-3">
            <Lock className="h-3 w-3 text-white/65" />
            <span className="text-[12px] font-semibold tabular-nums text-white/95">
              {formatClock(now, config.clockFormat, false)}
            </span>
          </div>
        )}

        {/* ── Mode compact ── */}
        {!isLockView && !showExpanded && (
          <div
            className="flex w-full items-center"
            style={{
              height: `${compactH}px`,
              paddingLeft: `${compactPadX}px`,
              paddingRight: `${compactPadX}px`,
              paddingTop: `${innerVPad}px`,
              paddingBottom: `${innerVPad}px`,
            }}
          >
            {activeState === 'osd' ? (
              <div className="flex w-full items-center gap-2.5" style={{ height: `${innerH}px` }}>
                {osdKind === 'volume' ? (
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-white/90" />
                ) : (
                  <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                )}
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-150"
                    style={{ width: `${Math.round(osdLevel)}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[11px] font-semibold tabular-nums text-white/90">
                  {Math.round(osdLevel)}%
                </span>
              </div>
            ) : activeState === 'notification' ? (
              activeAlert ? (
                <div className="flex w-full items-center gap-2 overflow-hidden" style={{ height: `${innerH}px` }}>
                  <AlertGlyph kind={activeAlert.kind} />
                  <span className="truncate text-[11.5px] font-semibold text-white">
                    {activeAlert.title}
                  </span>
                  <span className="ml-auto shrink-0 text-[10.5px] text-white/55">
                    {activeAlert.subtitle}
                  </span>
                </div>
              ) : (
                <div className="flex w-full items-center justify-center gap-1.5 text-[11.5px] text-white/65" style={{ height: `${innerH}px` }}>
                  <Bell className="h-3.5 w-3.5 text-white/50" />
                  <span>{alertHistory.length > 0 ? `${alertHistory.length} alerte(s)` : 'Aucune alerte'}</span>
                </div>
              )
            ) : activeState === 'timer' && timerRunning ? (
              <div className="flex w-full items-center justify-center gap-2" style={{ height: `${innerH}px` }}>
                <span className="h-2 w-2 rounded-full bg-[#FF9F0A]" />
                <span className="text-[12px] font-semibold tabular-nums text-[#FF9F0A]">
                  {formatSeconds(timerRemainingSec)}
                </span>
              </div>
            ) : activeState === 'media' && config.modules.media ? (
              /* RÈGLE ABSOLUE MUSIQUE (compact) : pochette gauche, ondes droite, rien d'autre */
              config.compactWidth >= 76 ? (
                <div className="flex w-full items-center justify-between gap-2" style={{ height: `${innerH}px` }}>
                  <img
                    src={albumCover}
                    alt={track.album}
                    className="shrink-0 rounded-[5px] object-cover"
                    style={{
                      width: `${Math.max(12, Math.min(22, innerH - 6))}px`,
                      height: `${Math.max(12, Math.min(22, innerH - 6))}px`,
                    }}
                  />
                  {config.compactShowTitle && config.compactWidth >= 108 && (
                    <span className="truncate text-[11px] font-medium text-white/90">
                      {track.title}
                    </span>
                  )}
                  {config.mediaIndicator === 'equalizer' && renderWaves(true)}
                </div>
              ) : (
                <div className="flex w-full items-center justify-center" style={{ height: `${innerH}px` }}>
                  {config.mediaIndicator === 'equalizer' ? (
                    renderWaves(true)
                  ) : (
                    <img
                      src={albumCover}
                      alt={track.album}
                      className="shrink-0 rounded-[5px] object-cover"
                      style={{
                        width: `${Math.max(12, Math.min(20, innerH - 6))}px`,
                        height: `${Math.max(12, Math.min(20, innerH - 6))}px`,
                      }}
                    />
                  )}
                </div>
              )
            ) : (() => {
              const mode = config.idleContent;
              const isTextInfo = ['date', 'battery', 'kaomoji', 'custom-text', 'countdown', 'cpu', 'memory', 'sites', 'weather'].includes(mode);
              const isClock = mode === 'clock';
              const showRightEdgeWaves =
                config.idleLayout === 'edges' &&
                mode !== 'ambient' &&
                mode !== 'minimal' &&
                mode !== 'wave' &&
                mode !== 'stereo' &&
                ((isTextInfo && config.compactWidth >= 112) ||
                  (isClock && config.compactWidth >= 100) ||
                  (!isTextInfo && !isClock && config.compactWidth >= 82));
              const waveMaxH = Math.max(8, Math.min(16, innerH - 6));
              return (
                <div
                  className={`flex w-full items-center overflow-hidden ${
                    mode === 'ambient' || showRightEdgeWaves ? 'justify-between' : 'justify-center'
                  }`}
                  style={{ height: `${innerH}px` }}
                >
                  <div className={`flex min-w-0 items-center ${mode === 'ambient' ? 'w-full' : ''}`}>
                    {renderIdle()}
                  </div>
                  {showRightEdgeWaves && (
                    <div className="flex shrink-0 items-center gap-[2.5px]" style={{ height: `${waveMaxH}px` }} aria-hidden="true">
                      {[0.4, 0.85, 0.6, 0.95, 0.45].map((h, i) => (
                        <span
                          key={i}
                          className="ilot-anim-idle-bar w-[2px] rounded-full"
                          style={{
                            height: `${Math.max(3, Math.round(3 + h * Math.max(4, waveMaxH - 3)))}px`,
                            backgroundColor: i % 2 === 0 ? 'rgba(199, 193, 248, 0.85)' : config.accentColor,
                            animationDelay: `${i * 180}ms`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            {config.dayProgressBar && activeState === 'idle' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${Math.max(
                      2,
                      ((now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400) * 100
                    )}%`,
                    backgroundColor: config.accentColor,
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* ── Mode déplié ── */}
        {showExpanded && (
          <div className="p-5">
            {/* MUSIQUE DÉPLIÉE : RÈGLE ABSOLUE — pochette, titre, artiste, ondes, progression, précédent, lecture/pause, suivant. ZÉRO autre bouton ou icône. */}
            {activeState === 'media' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={albumCover}
                    alt={track.album}
                    className="h-[58px] w-[58px] shrink-0 rounded-[14px] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className="truncate text-[15px] text-white"
                      style={{ fontWeight: fontWeight.heading }}
                    >
                      {track.title}
                    </div>
                    <div className="truncate text-[13px] text-[#98989D]">
                      {track.artist}
                    </div>
                  </div>
                  {renderWaves(false)}
                </div>

                {/* Barre de progression interactive */}
                <div className="space-y-1.5">
                  <div
                    role="slider"
                    aria-label="Progression du morceau"
                    aria-valuemin={0}
                    aria-valuemax={track.durationSec}
                    aria-valuenow={Math.round(trackPosSec)}
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      onSeekTrack(Math.round(ratio * track.durationSec));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        e.stopPropagation();
                        onSeekTrack(Math.min(track.durationSec, Math.round(trackPosSec + 5)));
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        e.stopPropagation();
                        onSeekTrack(Math.max(0, Math.round(trackPosSec - 5)));
                      }
                    }}
                    className="group relative h-2 w-full cursor-pointer py-0.5"
                  >
                    <div className="h-[5px] w-full overflow-hidden rounded-full bg-white/18">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${progressRatio * 100}%`,
                          backgroundColor: waveColor,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] tabular-nums text-[#98989D]">
                    <span>{formatAppleTime(trackPosSec)}</span>
                    <span>-{formatAppleTime(Math.max(0, track.durationSec - trackPosSec))}</span>
                  </div>
                </div>

                {/* Contrôles de transport purs (3 boutons uniquement) */}
                <div className="flex items-center justify-center gap-8 pt-0.5">
                  <button
                    type="button"
                    aria-label="Morceau précédent"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPrevTrack();
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10 active:scale-95"
                  >
                    <SkipBack className="h-5 w-5 fill-current" />
                  </button>
                  <button
                    type="button"
                    aria-label={isPlaying ? 'Mettre en pause' : 'Lire'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePlay();
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/12 active:scale-95"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6 fill-current" />
                    ) : (
                      <Play className="h-6 w-6 translate-x-0.5 fill-current" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Morceau suivant"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNextTrack();
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10 active:scale-95"
                  >
                    <SkipForward className="h-5 w-5 fill-current" />
                  </button>
                </div>
              </div>
            )}

            {/* MINUTEUR & CHRONOMÈTRE */}
            {activeState === 'timer' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex rounded-full bg-white/[0.08] p-0.5 text-[11.5px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTimerMode('timer');
                      }}
                      className={`rounded-full px-3 py-1 font-medium transition ${
                        timerMode === 'timer' ? 'bg-white/18 text-white' : 'text-white/55'
                      }`}
                    >
                      Minuteur
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTimerMode('stopwatch');
                      }}
                      className={`rounded-full px-3 py-1 font-medium transition ${
                        timerMode === 'stopwatch' ? 'bg-white/18 text-white' : 'text-white/55'
                      }`}
                    >
                      Chrono
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Fermer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onExpandedChange(false);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/15"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {timerMode === 'timer' ? (
                  <>
                    <div className="flex items-center gap-4">
                      <svg width="58" height="58" viewBox="0 0 64 64" className="shrink-0">
                        <circle cx="32" cy="32" r="26" stroke="rgba(255,159,10,0.22)" strokeWidth="5" fill="none" />
                        <circle
                          cx="32"
                          cy="32"
                          r="26"
                          stroke="#FF9F0A"
                          strokeWidth="5"
                          fill="none"
                          strokeDasharray="163.36"
                          strokeDashoffset={`${163.36 * (1 - timerRatio)}`}
                          strokeLinecap="round"
                          transform="rotate(-90 32 32)"
                          style={{ transition: 'stroke-dashoffset 260ms linear' }}
                        />
                      </svg>
                      <div className="flex-1">
                        <div className="text-[32px] font-light leading-none tabular-nums text-[#FF9F0A]">
                          {formatSeconds(timerRemainingSec)}
                        </div>
                        <div className="mt-1 text-xs text-white/50">
                          {timerRunning ? 'Décompte actif' : 'En pause'} · Focus 25m disponible
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onResetTimer();
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/15"
                          aria-label="Réinitialiser le minuteur"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleTimer();
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF9F0A] text-black hover:bg-[#ffad33]"
                          aria-label={timerRunning ? 'Pause' : 'Démarrer'}
                        >
                          {timerRunning ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 translate-x-0.5 fill-current" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {[1, 5, 10, 25].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTimerMin(m);
                          }}
                          className="flex-1 rounded-xl bg-white/[0.08] py-1.5 text-xs font-medium text-white/85 hover:bg-white/[0.14]"
                        >
                          {m} min
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between py-2">
                    <div className="text-[34px] font-light tabular-nums text-white">
                      {formatSeconds(stopwatchSec)}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onResetStopwatch();
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/15"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleStopwatch();
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0A84FF] text-white hover:bg-[#2a94ff]"
                      >
                        {stopwatchRunning ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 translate-x-0.5 fill-current" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ÉTAGÈRE DE FICHIERS */}
            {activeState === 'shelf' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Étagère rapide</span>
                  <div className="flex items-center gap-1.5">
                    {shelfFiles.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClearShelf();
                        }}
                        className="rounded-lg bg-white/[0.08] px-2.5 py-1 text-[11px] text-white/70 hover:bg-white/15"
                      >
                        Vider
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onExpandedChange(false);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/70"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {shelfFiles.length === 0 ? (
                  <p className="rounded-xl bg-white/[0.05] px-3 py-4 text-center text-xs text-white/50">
                    Déposez des fichiers depuis Nautilus sur l’îlot.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {shelfFiles.slice(0, 4).map((f) => (
                      <div
                        key={f.id}
                        className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-3 py-2"
                      >
                        <FileIcon kind={f.kind} />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-white/90">
                          {f.name}
                        </span>
                        <span className="text-[10.5px] tabular-nums text-white/45">{f.sizeLabel}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveShelfFile(f.id);
                          }}
                          className="text-white/45 hover:text-red-400"
                          aria-label={`Retirer ${f.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ALERTES & HISTORIQUE */}
            {activeState === 'notification' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Alertes récentes</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onExpandedChange(false);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/70"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {alertHistory.length === 0 ? (
                  <p className="rounded-xl bg-white/[0.05] px-3 py-4 text-center text-xs text-white/50">
                    Aucune alerte récente.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {alertHistory.slice(0, 4).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-3 py-2"
                      >
                        <AlertGlyph kind={a.kind} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-white">{a.title}</div>
                          <div className="truncate text-[10.5px] text-white/55">{a.subtitle}</div>
                        </div>
                        <span className="text-[10.5px] tabular-nums text-white/40">{a.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* HUB CLIC DROIT (Audio, Agenda, Micro, Couleur "Copié", Historique) */}
            {(activeState === 'hub' || activeState === 'idle') && (
              <div className="space-y-3.5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-[32px] font-light leading-none tabular-nums text-white">
                      {formatClock(now, config.clockFormat, false)}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#FF453A]">
                      {now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onExpandedChange(false);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/15"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStateChange('osd');
                      onOsdLevelChange(Math.min(100, osdLevel === 100 ? 60 : osdLevel + 10));
                    }}
                    className="flex items-center gap-2 rounded-xl bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/[0.14]"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                    <span>Sortie audio</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMicMuted((m) => !m);
                    }}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                      micMuted ? 'bg-red-500/20 text-red-300' : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'
                    }`}
                  >
                    <Mic className="h-3.5 w-3.5" />
                    <span>{micMuted ? 'Micro coupé' : 'Micro actif'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopyColor(config.accentColor);
                    }}
                    className="flex items-center gap-2 rounded-xl bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/[0.14]"
                  >
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-white/30"
                      style={{ backgroundColor: config.accentColor }}
                    />
                    <span>Copier {config.accentColor}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStateChange('shelf');
                    }}
                    className="flex items-center gap-2 rounded-xl bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/[0.14]"
                  >
                    <Calendar className="h-3.5 w-3.5 text-amber-400" />
                    <span>Étagère ({shelfFiles.length})</span>
                  </button>
                </div>

                {alertHistory.length > 0 && (
                  <div className="space-y-1 border-t border-white/[0.08] pt-2.5">
                    {alertHistory.slice(0, 2).map((a) => (
                      <div key={a.id} className="flex items-center justify-between text-[11px] text-white/60">
                        <span className="truncate">{a.title} · {a.subtitle}</span>
                        <span className="ml-2 shrink-0 tabular-nums text-white/40">{a.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Oreille droite */}
      {isNotch && !isLockView && config.earSize > 0 && (
        <svg
          aria-hidden="true"
          width={config.earSize}
          height={config.earSize}
          viewBox={`0 0 ${config.earSize} ${config.earSize}`}
          className="shrink-0"
        >
          <path
            d={`M 0 0 L ${config.earSize} 0 A ${config.earSize} ${config.earSize} 0 0 0 0 ${config.earSize} Z`}
            fill={bgColor}
          />
        </svg>
      )}

      {/* Bulle de seconde activité (ex: minuteur actif pendant la musique) */}
      {dualActivityActive && !showExpanded && !isLockView && config.enableDualActivity && (
        <button
          type="button"
          onClick={() => {
            onStateChange('timer');
            onExpandedChange(true);
          }}
          title="Ouvrir le minuteur actif"
          className="ml-2 flex shrink-0 items-center justify-center rounded-full transition hover:scale-105"
          style={{
            width: `${Math.max(24, compactH - 4)}px`,
            height: `${Math.max(24, compactH - 4)}px`,
            backgroundColor: bgColor,
            marginTop: '2px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 18 18">
            <circle cx="9" cy="9" r="6" stroke="rgba(255,159,10,0.28)" strokeWidth="2.4" fill="none" />
            <circle
              cx="9"
              cy="9"
              r="6"
              stroke="#FF9F0A"
              strokeWidth="2.4"
              fill="none"
              strokeDasharray="37.7"
              strokeDashoffset={`${37.7 * (1 - timerRatio)}`}
              strokeLinecap="round"
              transform="rotate(-90 9 9)"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
