import type {
  AnimationPreset,
  ClockFormat,
  DefaultTabId,
  ExtensionPresetId,
  FontFamilyId,
  FontWeightId,
  GnomeVersion,
  IdleContentMode,
  IslandConfig,
  LetterSpacingId,
  MediaIndicatorMode,
} from '../types/island';

export const DEFAULT_CONFIG: IslandConfig = {
  mode: 'notch',
  compactWidth: 168,
  compactHeight: 32,
  expandedWidth: 396,
  cornerRadius: 18,
  earSize: 12,
  topOffset: 0,
  horizontalOffset: 0,
  surfaceOpacity: 100,
  surfaceColor: '#000000',
  specularBorder: true,
  accentColor: '#0A84FF',

  fontFamily: 'sf-pro',
  fontScale: 100,
  fontWeight: 'medium',
  letterSpacing: 'tight',
  tabularNums: true,

  animationPreset: 'macbook',
  animationDurationMs: 420,
  animateEqualizer: true,

  expandOnHover: true,
  hoverDelayMs: 80,
  autoCollapseSec: 0,
  idleContent: 'ambient',
  clockFormat: '24h',
  showSeconds: false,
  compactShowTitle: true,
  mediaIndicator: 'equalizer',
  defaultTab: 'media',
  hideClockOnBar: true,
  hideOnFullscreen: true,

  adaptiveAlbumColor: true,
  privacyIndicators: true,
  liveActivities: true,

  defaultTimerMin: 5,

  gnomeVersion: '50',
  wallpaper: 'aurora',
  modules: {
    media: true,
    notifications: true,
    timer: true,
    osd: true,
    shelf: true,
  },
};

export const FONT_FAMILIES: Record<
  FontFamilyId,
  { label: string; badge: string; description: string; cssStack: string; sampleTitle: string }
> = {
  'sf-pro': {
    label: 'Apple SF Pro',
    badge: 'Défaut',
    description: 'Utilise SF Pro sur macOS et Inter / Adwaita Sans sous Fedora.',
    cssStack: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "Adwaita Sans", sans-serif',
    sampleTitle: 'Lumière d’hiver · 09:41',
  },
  inter: {
    label: 'Inter',
    badge: 'Recommandé Fedora',
    description: 'Néo-grotesque ultra proche de San Francisco, disponible en RPM.',
    cssStack: '"Inter", "Adwaita Sans", "Cantarell", sans-serif',
    sampleTitle: 'Lumière d’hiver · 09:41',
  },
  'sf-rounded': {
    label: 'SF Rounded',
    badge: 'Doux',
    description: 'Terminaisons arrondies inspirées d’Apple Watch et des widgets macOS.',
    cssStack: '"SF Pro Rounded", "Nunito", "Inter", "Adwaita Sans", sans-serif',
    sampleTitle: 'Lumière d’hiver · 09:41',
  },
  adwaita: {
    label: 'Adwaita Sans',
    badge: 'Natif GNOME',
    description: 'Police système par défaut de Fedora 42+ / GNOME 48–50.',
    cssStack: '"Adwaita Sans", "Cantarell", sans-serif',
    sampleTitle: 'Lumière d’hiver · 09:41',
  },
};

export const FONT_WEIGHT_OPTIONS: Record<
  FontWeightId,
  { label: string; body: number; heading: number; clock: number }
> = {
  regular: { label: 'Fin', body: 400, heading: 600, clock: 500 },
  medium: { label: 'Équilibré', body: 500, heading: 600, clock: 600 },
  semibold: { label: 'Affirmé', body: 600, heading: 700, clock: 700 },
};

export const LETTER_SPACING_OPTIONS: Record<
  LetterSpacingId,
  { label: string; em: string; px: number }
> = {
  tight: { label: 'Serré', em: '-0.02em', px: -0.2 },
  normal: { label: 'Normal', em: '0em', px: 0 },
  relaxed: { label: 'Aéré', em: '0.02em', px: 0.3 },
};

export const SURFACE_COLORS = [
  { label: 'Noir OLED', value: '#000000' },
  { label: 'Graphite', value: '#0B0B0D' },
  { label: 'Titane sombre', value: '#141418' },
];

export const TIMER_PRESET_MINUTES = [1, 5, 10, 15, 25, 45];

export const PRESET_CONFIGS: Record<
  ExtensionPresetId,
  { label: string; summary: string; patch: Partial<IslandConfig> }
> = {
  'macbook-pro': {
    label: 'MacBook Pro',
    summary: 'Encoche noire OLED fusionnée, courbes concaves et typographie Apple SF Pro.',
    patch: {
      mode: 'notch',
      compactWidth: 188,
      compactHeight: 32,
      expandedWidth: 396,
      cornerRadius: 18,
      earSize: 12,
      topOffset: 0,
      horizontalOffset: 0,
      surfaceOpacity: 100,
      surfaceColor: '#000000',
      specularBorder: false,
      fontFamily: 'sf-pro',
      fontScale: 100,
      fontWeight: 'medium',
      letterSpacing: 'tight',
      animationPreset: 'macbook',
      animationDurationMs: 420,
      expandOnHover: true,
      hoverDelayMs: 80,
      autoCollapseSec: 0,
      idleContent: 'ambient',
      hideClockOnBar: true,
    },
  },
  minimal: {
    label: 'Pilule discrète',
    summary: 'Compacte et flottante, idéale pour les écrans 13 ou 14 pouces.',
    patch: {
      mode: 'pill',
      compactWidth: 156,
      compactHeight: 30,
      expandedWidth: 368,
      cornerRadius: 20,
      earSize: 10,
      topOffset: 6,
      horizontalOffset: 0,
      surfaceOpacity: 92,
      surfaceColor: '#0B0B0D',
      specularBorder: true,
      fontFamily: 'inter',
      fontScale: 95,
      fontWeight: 'medium',
      letterSpacing: 'tight',
      animationPreset: 'crisp',
      animationDurationMs: 280,
      expandOnHover: false,
      hoverDelayMs: 120,
      autoCollapseSec: 6,
      idleContent: 'dot',
      hideClockOnBar: true,
    },
  },
  studio: {
    label: 'Studio large',
    summary: 'Plus ample avec courbe soyeuse, texte lisible et tous les modules actifs.',
    patch: {
      mode: 'notch',
      compactWidth: 224,
      compactHeight: 36,
      expandedWidth: 440,
      cornerRadius: 22,
      earSize: 14,
      topOffset: 0,
      horizontalOffset: 0,
      surfaceOpacity: 100,
      surfaceColor: '#000000',
      specularBorder: false,
      fontFamily: 'sf-pro',
      fontScale: 106,
      fontWeight: 'semibold',
      letterSpacing: 'tight',
      animationPreset: 'silk',
      animationDurationMs: 520,
      expandOnHover: true,
      hoverDelayMs: 60,
      autoCollapseSec: 0,
      idleContent: 'ambient',
      hideClockOnBar: true,
      modules: {
        media: true,
        notifications: true,
        timer: true,
        osd: true,
        shelf: true,
      },
    },
  },
};

export const ANIMATION_CURVES: Record<
  AnimationPreset,
  { label: string; description: string; cssEasing: string; clutterMode: string }
> = {
  macbook: {
    label: 'Ressort MacBook',
    description: 'Rebond subtil et arrêt velouté façon macOS',
    cssEasing: 'cubic-bezier(0.22, 1.18, 0.36, 1)',
    clutterMode: 'Clutter.AnimationMode.EASE_OUT_BACK',
  },
  silk: {
    label: 'Soie',
    description: 'Décélération fluide sans rebond, ultra apaisante',
    cssEasing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    clutterMode: 'Clutter.AnimationMode.EASE_OUT_EXPO',
  },
  crisp: {
    label: 'Précis',
    description: 'Réponse immédiate et nette pour la productivité',
    cssEasing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
    clutterMode: 'Clutter.AnimationMode.EASE_OUT_QUART',
  },
};

export const ACCENT_COLORS = [
  { label: 'Bleu Apple', value: '#0A84FF' },
  { label: 'Bleu Fedora', value: '#51A2DA' },
  { label: 'Ambre', value: '#FF9F0A' },
  { label: 'Menthe', value: '#30D158' },
  { label: 'Corail', value: '#FF453A' },
  { label: 'Indigo', value: '#BF5AF2' },
  { label: 'Titane', value: '#E5E5EA' },
];

export const GNOME_VERSIONS: Array<{ value: GnomeVersion; fedoraLabel: string }> = [
  { value: '45', fedoraLabel: 'Fedora 39' },
  { value: '46', fedoraLabel: 'Fedora 40' },
  { value: '47', fedoraLabel: 'Fedora 41' },
  { value: '48', fedoraLabel: 'Fedora 42' },
  { value: '49', fedoraLabel: 'Fedora 43' },
  { value: '50', fedoraLabel: 'Fedora 44' },
];

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeHexColor(hex: string, fallback = '#0A84FF'): string {
  const cleaned = hex.trim();
  return /^#[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned.toUpperCase() : fallback;
}

export function hexToRgba(hex: string, alpha: number): string {
  const safe = sanitizeHexColor(hex);
  const r = parseInt(safe.slice(1, 3), 16);
  const g = parseInt(safe.slice(3, 5), 16);
  const b = parseInt(safe.slice(5, 7), 16);
  const clampedAlpha = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clampedAlpha.toFixed(2)})`;
}

export function hexToRgbNormalized(hex: string): [number, number, number] {
  const safe = sanitizeHexColor(hex, '#000000');
  const r = parseInt(safe.slice(1, 3), 16) / 255;
  const g = parseInt(safe.slice(3, 5), 16) / 255;
  const b = parseInt(safe.slice(5, 7), 16) / 255;
  return [Number(r.toFixed(3)), Number(g.toFixed(3)), Number(b.toFixed(3))];
}

export function sanitizeConfig(raw: Partial<IslandConfig>): IslandConfig {
  const mode = raw.mode === 'pill' ? 'pill' : 'notch';
  const preset: AnimationPreset =
    raw.animationPreset === 'silk' || raw.animationPreset === 'crisp'
      ? raw.animationPreset
      : 'macbook';
  const gnomeVersion: GnomeVersion =
    raw.gnomeVersion === '45' ||
    raw.gnomeVersion === '46' ||
    raw.gnomeVersion === '47' ||
    raw.gnomeVersion === '48' ||
    raw.gnomeVersion === '49' ||
    raw.gnomeVersion === '50'
      ? raw.gnomeVersion
      : '50';
  const wallpaper =
    raw.wallpaper === 'fedora' || raw.wallpaper === 'titanium' ? raw.wallpaper : 'aurora';
  const fontFamily: FontFamilyId =
    raw.fontFamily === 'inter' ||
    raw.fontFamily === 'sf-rounded' ||
    raw.fontFamily === 'adwaita'
      ? raw.fontFamily
      : 'sf-pro';
  const fontWeight: FontWeightId =
    raw.fontWeight === 'regular' || raw.fontWeight === 'semibold'
      ? raw.fontWeight
      : 'medium';
  const letterSpacing: LetterSpacingId =
    raw.letterSpacing === 'normal' || raw.letterSpacing === 'relaxed'
      ? raw.letterSpacing
      : 'tight';
  const idleContent: IdleContentMode =
    raw.idleContent === 'wave' ||
    raw.idleContent === 'dot' ||
    raw.idleContent === 'clock' ||
    raw.idleContent === 'minimal'
      ? raw.idleContent
      : 'ambient';
  const clockFormat: ClockFormat = raw.clockFormat === '12h' ? '12h' : '24h';
  const mediaIndicator: MediaIndicatorMode =
    raw.mediaIndicator === 'art-only' || raw.mediaIndicator === 'minimal'
      ? raw.mediaIndicator
      : 'equalizer';
  const defaultTab: DefaultTabId = raw.defaultTab === 'timer' ? 'timer' : 'media';

  const defaultTimerMin = TIMER_PRESET_MINUTES.includes(raw.defaultTimerMin ?? 5)
    ? (raw.defaultTimerMin as number)
    : DEFAULT_CONFIG.defaultTimerMin;

  return {
    mode,
    compactWidth: clamp(raw.compactWidth ?? DEFAULT_CONFIG.compactWidth, 50, 280),
    compactHeight: clamp(raw.compactHeight ?? DEFAULT_CONFIG.compactHeight, 26, 44),
    expandedWidth: clamp(raw.expandedWidth ?? DEFAULT_CONFIG.expandedWidth, 360, 480),
    cornerRadius: clamp(raw.cornerRadius ?? DEFAULT_CONFIG.cornerRadius, 10, 28),
    earSize: mode === 'notch' ? clamp(raw.earSize ?? DEFAULT_CONFIG.earSize, 6, 18) : 0,
    topOffset: mode === 'notch' ? 0 : clamp(raw.topOffset ?? 6, 2, 16),
    horizontalOffset: clamp(raw.horizontalOffset ?? 0, -300, 300),
    surfaceOpacity: clamp(raw.surfaceOpacity ?? DEFAULT_CONFIG.surfaceOpacity, 70, 100),
    surfaceColor: sanitizeHexColor(raw.surfaceColor ?? DEFAULT_CONFIG.surfaceColor, '#000000'),
    specularBorder: Boolean(raw.specularBorder ?? DEFAULT_CONFIG.specularBorder),
    accentColor: sanitizeHexColor(raw.accentColor ?? DEFAULT_CONFIG.accentColor),

    fontFamily,
    fontScale: clamp(raw.fontScale ?? DEFAULT_CONFIG.fontScale, 85, 120),
    fontWeight,
    letterSpacing,
    tabularNums: Boolean(raw.tabularNums ?? DEFAULT_CONFIG.tabularNums),

    animationPreset: preset,
    animationDurationMs: clamp(
      raw.animationDurationMs ?? DEFAULT_CONFIG.animationDurationMs,
      180,
      700
    ),
    animateEqualizer: Boolean(raw.animateEqualizer ?? DEFAULT_CONFIG.animateEqualizer),

    expandOnHover: Boolean(raw.expandOnHover ?? DEFAULT_CONFIG.expandOnHover),
    hoverDelayMs: clamp(raw.hoverDelayMs ?? DEFAULT_CONFIG.hoverDelayMs, 0, 500),
    autoCollapseSec: clamp(raw.autoCollapseSec ?? DEFAULT_CONFIG.autoCollapseSec, 0, 15),
    idleContent,
    clockFormat,
    showSeconds: Boolean(raw.showSeconds ?? DEFAULT_CONFIG.showSeconds),
    compactShowTitle: Boolean(raw.compactShowTitle ?? DEFAULT_CONFIG.compactShowTitle),
    mediaIndicator,
    defaultTab,
    hideClockOnBar: Boolean(raw.hideClockOnBar ?? DEFAULT_CONFIG.hideClockOnBar),
    hideOnFullscreen: Boolean(raw.hideOnFullscreen ?? DEFAULT_CONFIG.hideOnFullscreen),

    adaptiveAlbumColor: Boolean(raw.adaptiveAlbumColor ?? DEFAULT_CONFIG.adaptiveAlbumColor),
    privacyIndicators: Boolean(raw.privacyIndicators ?? DEFAULT_CONFIG.privacyIndicators),
    liveActivities: Boolean(raw.liveActivities ?? DEFAULT_CONFIG.liveActivities),

    defaultTimerMin,

    gnomeVersion,
    wallpaper,
    modules: {
      media: Boolean(raw.modules?.media ?? true),
      notifications: Boolean(raw.modules?.notifications ?? true),
      timer: Boolean(raw.modules?.timer ?? true),
      osd: Boolean(raw.modules?.osd ?? true),
      shelf: Boolean(raw.modules?.shelf ?? true),
    },
  };
}

export function formatClock(
  date: Date,
  clockFormat: ClockFormat = '24h',
  showSeconds = false
): string {
  let hours = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, '0');
  const secs = String(date.getSeconds()).padStart(2, '0');
  if (clockFormat === '12h') {
    const suffix = hours >= 12 ? ' PM' : ' AM';
    hours = hours % 12 || 12;
    return `${hours}:${mins}${showSeconds ? `:${secs}` : ''}${suffix}`;
  }
  return `${String(hours).padStart(2, '0')}:${mins}${showSeconds ? `:${secs}` : ''}`;
}

export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Ko';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

export function inferFileKind(filename: string): 'image' | 'doc' | 'archive' | 'code' {
  const lower = filename.toLowerCase();
  if (/\.(png|jpe?g|webp|svg|gif|avif)$/.test(lower)) return 'image';
  if (/\.(zip|tar|gz|xz|7z|rpm)$/.test(lower)) return 'archive';
  if (/\.(ts|tsx|js|jsx|py|rs|sh|json|css|html|xml)$/.test(lower)) return 'code';
  return 'doc';
}
