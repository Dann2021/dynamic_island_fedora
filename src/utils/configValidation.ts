import type {
  AlertPriorityId,
  AnimationPreset,
  ClockFormat,
  ConfigSectionId,
  CustomProfile,
  DefaultTabId,
  ExtensionPresetId,
  FontFamilyId,
  FontWeightId,
  GnomeVersion,
  IconSetId,
  IdleContentMode,
  IdleLayoutMode,
  IslandConfig,
  KaomojiId,
  LeftClickActionId,
  LetterSpacingId,
  MediaIndicatorMode,
  RightClickActionId,
  ScrollActionId,
  WaveSpeedId,
} from '../types/island';

export const DEFAULT_CONFIG: IslandConfig = {
  activeProfile: 'apple',

  // Taille & géométrie
  mode: 'notch',
  nativeMode: true,
  barColor: '#000000',
  compactWidth: 152,
  compactHeight: 30,
  compactInnerHeight: 26,
  expandedWidth: 400,
  cornerRadius: 18,
  cardRadius: 40,
  earSize: 12,
  topOffset: 0,
  topDistance: -1,
  horizontalOffset: 0,
  monitorIndex: -1,

  // Apparence
  surfaceOpacity: 100,
  surfaceColor: '#000000',
  specularBorder: false,
  borderOpacity: 10,
  accentColor: '#0A84FF',
  waveColor: 'auto',
  iconSet: 'sf',

  // Ondes musicales
  animateEqualizer: true,
  waveCount: 6,
  waveThickness: 3,
  waveHeight: 18,
  waveSpacing: 3,
  waveSpeed: 'normal',

  // Typographie
  fontFamily: 'sf-pro',
  fontScale: 100,
  fontWeight: 'medium',
  letterSpacing: 'tight',
  tabularNums: true,

  // Animations
  animationPreset: 'macbook',
  animationDurationMs: 420,
  bounceStrength: 55,
  reduceMotion: false,

  // Comportement & gestes
  expandOnHover: true,
  hoverDelayMs: 80,
  autoCollapseSec: 0,
  leftClickAction: 'expand',
  rightClickAction: 'hub',
  swipeTracks: true,
  scrollAction: 'volume',
  idleContent: 'cat',
  idleLayout: 'edges',
  kaomojiChoice: 'smile',
  reactiveCompanions: true,
  dayProgressBar: false,
  customIdleText: 'En mode flow',
  countdownLabel: 'Pause',
  countdownTargetIso: '',
  weatherCity: 'Paris',
  enableWeather: false,
  enableSystemIdle: false,
  clockFormat: '24h',
  showSeconds: false,
  compactShowTitle: false, // Règle absolue musique : pochette gauche, ondes droite, rien d'autre
  mediaIndicator: 'equalizer',
  defaultTab: 'media',
  hideClockOnBar: true,
  hideOnFullscreen: true,
  hideSharing: true,
  lockScreenPill: true,

  // Fonctions avancées & activités
  adaptiveAlbumColor: true,
  privacyIndicators: true,
  liveActivities: true,
  enableDualActivity: true,

  // Alertes & heures silencieuses
  alertDurationSec: 4,
  alertPriority: 'all',
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  enableNetworkAlert: true,
  enableVpnAlert: true,
  enableBtAlert: true,
  enableCapsLockAlert: true,
  enableUpdatesAlert: false,
  enableTempAlert: false,
  enableMemAlert: false,
  enableDownloadAlert: false,
  enableCommandAlert: true,
  commandMinSeconds: 10,
  enableDndAlert: true,
  enableScreenshotAction: true,
  enableUsbAlert: true,
  actionDurationSec: 6,
  enableCalendarAlert: true,
  calendarLeadMinutes: 10,
  enableColorPickerToast: true,
  smartBatteryAlert: true,
  batteryChargeLimitPct: 80,
  batteryDischargeLowPct: 20,

  // Surveillance opt-in (vide / sobre par défaut)
  monitoredSites: '',
  healthIntervalMinutes: 5,
  diskThreshold: 10,

  // Règles automatiques
  autoRuleNight: false,
  autoRuleNightProfile: 'focus',
  autoRuleBattery: false,
  autoRuleBatteryPct: 25,
  autoRuleBatteryProfile: 'minimal',
  autoRuleFullscreenHide: true,

  // Minuteur
  defaultTimerMin: 5,

  // Cible & aperçu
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
    description: 'SF Pro sur macOS, repli soigné vers Adwaita Sans sous Fedora.',
    cssStack: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Adwaita Sans", sans-serif',
    sampleTitle: 'Lumière d’hiver · 09:41',
  },
  inter: {
    label: 'Inter',
    badge: 'RPM Fedora',
    description: 'Géométrie très proche de San Francisco, très lisible en petite taille.',
    cssStack: '"Inter", "Adwaita Sans", "Cantarell", sans-serif',
    sampleTitle: 'Lumière d’hiver · 09:41',
  },
  'sf-rounded': {
    label: 'SF Rounded',
    badge: 'Doux',
    description: 'Terminaisons arrondies chaleureuses pour les compagnons et widgets.',
    cssStack: '"SF Pro Rounded", "Nunito", "Adwaita Sans", sans-serif',
    sampleTitle: 'Lumière d’hiver · 09:41',
  },
  adwaita: {
    label: 'Adwaita Sans',
    badge: 'Natif GNOME',
    description: 'Police système officielle de Fedora 44 / GNOME 50.',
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

export const KAOMOJI_OPTIONS: Record<KaomojiId, { label: string; face: string }> = {
  smile: { label: 'Souriant', face: '(•‿•)' },
  bear: { label: 'Ourson', face: '(ᵔᴥᵔ)' },
  calm: { label: 'Zen', face: '(˘︶˘)' },
  wink: { label: 'Clin d’œil', face: '(•̀ᴗ•́)و' },
  music: { label: 'Mélomane', face: '(♪‿♪)' },
  sleep: { label: 'Dodo', face: '(– ‿ –)' },
};

export const IDLE_MODE_OPTIONS: Array<{
  id: IdleContentMode;
  label: string;
  shortLabel: string;
  group: 'Compagnons' | 'Vivants' | 'Infos' | 'Sobre';
  description: string;
  optIn?: boolean;
}> = [
  { id: 'cat', label: 'Chat endormi', shortLabel: 'Chat', group: 'Compagnons', description: 'Oreilles pointues et yeux qui clignent doucement' },
  { id: 'eyes', label: 'Yeux curieux', shortLabel: 'Yeux', group: 'Compagnons', description: 'Deux yeux qui suivent le curseur et clignent' },
  { id: 'mochi', label: 'Mochi rebondissant', shortLabel: 'Mochi', group: 'Compagnons', description: 'Petite bouille ronde qui respire au calme' },
  { id: 'kaomoji', label: 'Humeur kawaii', shortLabel: 'Kawaii', group: 'Compagnons', description: 'Expression fixe minimaliste et attachante' },
  { id: 'orbit', label: 'Orbite mini', shortLabel: 'Orbite', group: 'Compagnons', description: 'Micro-satellite tournant lentement en boucle' },
  { id: 'tux', label: 'Pingouin Tux', shortLabel: 'Tux', group: 'Compagnons', description: 'Petit Linux minimaliste qui cligne des yeux et bascule' },
  { id: 'cloud', label: 'Nuage flottant', shortLabel: 'Nuage', group: 'Compagnons', description: 'Nuage calme avec petit soleil discret le jour' },
  { id: 'hourglass', label: 'Sablier zen', shortLabel: 'Sablier', group: 'Compagnons', description: 'Sable qui s’écoule puis se retourne doucement' },
  { id: 'plant', label: 'Mini-plante', shortLabel: 'Plante', group: 'Compagnons', description: 'Pousse au fil de vos sessions Focus terminées' },
  { id: 'ambient', label: 'Présence', shortLabel: 'Présence', group: 'Vivants', description: 'Lentille optique et onde douce latérale' },
  { id: 'pulse', label: 'Pouls', shortLabel: 'Pouls', group: 'Vivants', description: 'Halo central qui respire en rythme lent' },
  { id: 'aurora', label: 'Aurore', shortLabel: 'Aurore', group: 'Vivants', description: 'Ruban dégradé subtil style macOS' },
  { id: 'stereo', label: 'Stéréo', shortLabel: 'Stéréo', group: 'Vivants', description: 'Mini-barres symétriques toujours sereines' },
  { id: 'wave', label: 'Onde', shortLabel: 'Onde', group: 'Vivants', description: 'Signal sinusoïdal fluide centré' },
  { id: 'dot', label: 'Orbe', shortLabel: 'Orbe', group: 'Vivants', description: 'Lentille sombre unique inspirée iPhone' },
  { id: 'clock', label: 'Heure', shortLabel: 'Heure', group: 'Infos', description: 'Heure nette en chiffres tabulaires' },
  { id: 'binary-clock', label: 'Horloge binaire', shortLabel: 'Binaire', group: 'Infos', description: 'Quatre colonnes de points discrets HH:MM' },
  { id: 'day-progress', label: 'Avancement jour', shortLabel: 'Journée', group: 'Infos', description: 'Barre fine et % écoulé de 00:00 à 24:00' },
  { id: 'date', label: 'Date & heure', shortLabel: 'Date', group: 'Infos', description: 'Jour court et heure côte à côte' },
  { id: 'battery', label: 'Batterie', shortLabel: 'Batterie', group: 'Infos', description: 'Anneau de niveau et pourcentage exact' },
  { id: 'countdown', label: 'Compte à rebours', shortLabel: 'Rebours', group: 'Infos', description: 'Jours ou heures avant votre échéance' },
  { id: 'custom-text', label: 'Texte libre', shortLabel: 'Texte', group: 'Infos', description: 'Votre mot court ou devise personnelle' },
  { id: 'weather', label: 'Météo', shortLabel: 'Météo', group: 'Infos', description: 'Température locale (réseau requis)', optIn: true },
  { id: 'cpu', label: 'Processeur', shortLabel: 'CPU', group: 'Infos', description: 'Charge /proc/stat (optionnel)', optIn: true },
  { id: 'memory', label: 'Mémoire', shortLabel: 'RAM', group: 'Infos', description: 'Occupation /proc/meminfo (optionnel)', optIn: true },
  { id: 'sites', label: 'Mes sites', shortLabel: 'Sites', group: 'Infos', description: 'État des URLs surveillées (optionnel)', optIn: true },
  { id: 'minimal', label: 'Noir pur', shortLabel: 'Noir', group: 'Sobre', description: 'Silence visuel intégral façon encoche matérielle' },
];

export const SURFACE_COLORS = [
  { label: 'Noir OLED', value: '#000000' },
  { label: 'Graphite', value: '#0B0B0D' },
  { label: 'Titane sombre', value: '#141418' },
];

export const TIMER_PRESET_MINUTES = [1, 5, 10, 15, 25, 45];

export const PROFILE_DEFINITIONS: Record<
  Exclude<ExtensionPresetId, 'custom'>,
  { label: string; summary: string; patch: Partial<IslandConfig> }
> = {
  apple: {
    label: 'Apple',
    summary: 'Encoche noire OLED fondue, géométrie concentrique, lecture musicale ultra pure.',
    patch: {
      activeProfile: 'apple',
      mode: 'notch',
      nativeMode: true,
      barColor: '#000000',
      compactWidth: 152,
      compactHeight: 30,
      expandedWidth: 400,
      cornerRadius: 18,
      cardRadius: 40,
      earSize: 12,
      topOffset: 0,
      topDistance: -1,
      surfaceOpacity: 100,
      surfaceColor: '#000000',
      specularBorder: false,
      waveColor: 'auto',
      fontFamily: 'sf-pro',
      fontScale: 100,
      fontWeight: 'medium',
      letterSpacing: 'tight',
      animationPreset: 'macbook',
      animationDurationMs: 420,
      bounceStrength: 55,
      reduceMotion: false,
      idleContent: 'cat',
      compactShowTitle: false,
      hideClockOnBar: true,
      alertPriority: 'all',
    },
  },
  minimal: {
    label: 'Minimal',
    summary: 'Pilule discrète et silencieuse pour écrans 13–14 pouces, zéro distraction.',
    patch: {
      activeProfile: 'minimal',
      mode: 'pill',
      nativeMode: false,
      compactWidth: 136,
      compactHeight: 28,
      expandedWidth: 372,
      cornerRadius: 20,
      cardRadius: 28,
      earSize: 0,
      topOffset: 6,
      surfaceOpacity: 94,
      surfaceColor: '#0B0B0D',
      specularBorder: true,
      borderOpacity: 14,
      waveColor: '#FFFFFF',
      fontFamily: 'adwaita',
      fontScale: 96,
      fontWeight: 'medium',
      animationPreset: 'crisp',
      animationDurationMs: 280,
      bounceStrength: 20,
      idleContent: 'dot',
      compactShowTitle: false,
      alertPriority: 'important',
      expandOnHover: false,
      autoCollapseSec: 6,
    },
  },
  developer: {
    label: 'Développeur',
    summary: 'Suivi discret des commandes bash, batterie, sites et alertes système utiles.',
    patch: {
      activeProfile: 'developer',
      mode: 'notch',
      nativeMode: true,
      barColor: '#0B0B0D',
      compactWidth: 176,
      compactHeight: 30,
      expandedWidth: 428,
      cornerRadius: 16,
      cardRadius: 26,
      earSize: 10,
      surfaceOpacity: 100,
      surfaceColor: '#0B0B0D',
      specularBorder: true,
      borderOpacity: 12,
      waveColor: '#30D158',
      accentColor: '#30D158',
      fontFamily: 'inter',
      fontScale: 98,
      fontWeight: 'semibold',
      animationPreset: 'crisp',
      animationDurationMs: 260,
      bounceStrength: 15,
      idleContent: 'eyes',
      compactShowTitle: false,
      enableCommandAlert: true,
      commandMinSeconds: 8,
      enableVpnAlert: true,
      enableNetworkAlert: true,
      enableCapsLockAlert: true,
      alertPriority: 'all',
    },
  },
  focus: {
    label: 'Concentration',
    summary: 'Calme absolu : heures silencieuses, animations douces et compagnon zen.',
    patch: {
      activeProfile: 'focus',
      mode: 'notch',
      nativeMode: true,
      barColor: '#000000',
      compactWidth: 140,
      compactHeight: 28,
      expandedWidth: 388,
      cornerRadius: 18,
      cardRadius: 36,
      earSize: 12,
      surfaceOpacity: 100,
      surfaceColor: '#000000',
      specularBorder: false,
      waveColor: '#FF9F0A',
      accentColor: '#FF9F0A',
      fontFamily: 'sf-rounded',
      fontScale: 100,
      fontWeight: 'regular',
      animationPreset: 'silk',
      animationDurationMs: 520,
      bounceStrength: 10,
      idleContent: 'mochi',
      compactShowTitle: false,
      alertPriority: 'minimal',
      quietHoursEnabled: true,
      quietHoursStart: '21:00',
      quietHoursEnd: '08:00',
      expandOnHover: false,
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

const VALID_IDLE = new Set<string>(IDLE_MODE_OPTIONS.map((i) => i.id));
const VALID_PROFILES = new Set<string>(['apple', 'minimal', 'developer', 'focus', 'custom']);
const VALID_KAOMOJI = new Set<string>(Object.keys(KAOMOJI_OPTIONS));

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeHexColor(hex: string, fallback = '#0A84FF'): string {
  const cleaned = String(hex ?? '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned.toUpperCase() : fallback;
}

export function sanitizeWaveColor(val: string | undefined): string {
  if (!val || val === 'auto') return 'auto';
  return sanitizeHexColor(val, 'auto');
}

export function sanitizeBarColor(val: string | undefined): string {
  if (val === '#0B0B0D' || val === 'rgba(0,0,0,0.86)' || val === '#000000') return val;
  return '#000000';
}

export function sanitizeTimeHHMM(val: string | undefined, fallback: string): string {
  return typeof val === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(val) ? val : fallback;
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

export function getDynamicEasing(preset: AnimationPreset, bounceStrength: number): string {
  const base = ANIMATION_CURVES[preset];
  if (preset === 'silk') return base.cssEasing;
  const b = Math.max(0, Math.min(100, bounceStrength)) / 100;
  const overshoot = preset === 'macbook' ? 1 + 0.34 * b : 1 + 0.14 * b;
  return `cubic-bezier(0.2, ${overshoot.toFixed(2)}, 0.34, 1)`;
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
  const iconSet: IconSetId =
    raw.iconSet === 'adwaita' || raw.iconSet === 'minimal' ? raw.iconSet : 'sf';
  const waveSpeed: WaveSpeedId =
    raw.waveSpeed === 'calm' || raw.waveSpeed === 'lively' ? raw.waveSpeed : 'normal';
  const leftClickAction: LeftClickActionId =
    raw.leftClickAction === 'play-pause' ||
    raw.leftClickAction === 'timer' ||
    raw.leftClickAction === 'hub'
      ? raw.leftClickAction
      : 'expand';
  const rightClickAction: RightClickActionId =
    raw.rightClickAction === 'shelf' ||
    raw.rightClickAction === 'timer' ||
    raw.rightClickAction === 'audio'
      ? raw.rightClickAction
      : 'hub';
  const scrollAction: ScrollActionId =
    raw.scrollAction === 'brightness' ||
    raw.scrollAction === 'track' ||
    raw.scrollAction === 'none'
      ? raw.scrollAction
      : 'volume';
  const alertPriority: AlertPriorityId =
    raw.alertPriority === 'important' || raw.alertPriority === 'minimal'
      ? raw.alertPriority
      : 'all';
  const idleContent: IdleContentMode = VALID_IDLE.has(raw.idleContent ?? '')
    ? (raw.idleContent as IdleContentMode)
    : DEFAULT_CONFIG.idleContent;
  const idleLayout: IdleLayoutMode = raw.idleLayout === 'center' ? 'center' : 'edges';
  const activeProfile: ExtensionPresetId = VALID_PROFILES.has(raw.activeProfile ?? '')
    ? (raw.activeProfile as ExtensionPresetId)
    : 'apple';
  const kaomojiChoice: KaomojiId = VALID_KAOMOJI.has(raw.kaomojiChoice ?? '')
    ? (raw.kaomojiChoice as KaomojiId)
    : 'smile';
  const clockFormat: ClockFormat = raw.clockFormat === '12h' ? '12h' : '24h';
  const mediaIndicator: MediaIndicatorMode =
    raw.mediaIndicator === 'art-only' || raw.mediaIndicator === 'minimal'
      ? raw.mediaIndicator
      : 'equalizer';
  const defaultTab: DefaultTabId = raw.defaultTab === 'timer' ? 'timer' : 'media';

  const defaultTimerMin = TIMER_PRESET_MINUTES.includes(raw.defaultTimerMin ?? 5)
    ? (raw.defaultTimerMin as number)
    : DEFAULT_CONFIG.defaultTimerMin;

  const autoRuleNightProfile: ExtensionPresetId = VALID_PROFILES.has(raw.autoRuleNightProfile ?? '')
    ? (raw.autoRuleNightProfile as ExtensionPresetId)
    : 'focus';
  const autoRuleBatteryProfile: ExtensionPresetId = VALID_PROFILES.has(raw.autoRuleBatteryProfile ?? '')
    ? (raw.autoRuleBatteryProfile as ExtensionPresetId)
    : 'minimal';

  return {
    activeProfile,

    mode,
    nativeMode: Boolean(raw.nativeMode ?? DEFAULT_CONFIG.nativeMode),
    barColor: sanitizeBarColor(raw.barColor),
    compactWidth: clamp(raw.compactWidth ?? DEFAULT_CONFIG.compactWidth, 50, 280),
    compactHeight: clamp(raw.compactHeight ?? DEFAULT_CONFIG.compactHeight, 24, 44),
    compactInnerHeight: clamp(raw.compactInnerHeight ?? DEFAULT_CONFIG.compactInnerHeight, 16, 40),
    expandedWidth: clamp(raw.expandedWidth ?? DEFAULT_CONFIG.expandedWidth, 360, 480),
    cornerRadius: clamp(raw.cornerRadius ?? DEFAULT_CONFIG.cornerRadius, 10, 28),
    cardRadius: clamp(raw.cardRadius ?? DEFAULT_CONFIG.cardRadius, 16, 44),
    earSize: mode === 'notch' ? clamp(raw.earSize ?? DEFAULT_CONFIG.earSize, 0, 18) : 0,
    topOffset: mode === 'notch' ? 0 : clamp(raw.topOffset ?? 6, 0, 16),
    topDistance: clamp(raw.topDistance ?? DEFAULT_CONFIG.topDistance, -1, 40),
    horizontalOffset: clamp(raw.horizontalOffset ?? 0, -300, 300),
    monitorIndex: clamp(raw.monitorIndex ?? DEFAULT_CONFIG.monitorIndex, -1, 7),

    surfaceOpacity: clamp(raw.surfaceOpacity ?? DEFAULT_CONFIG.surfaceOpacity, 70, 100),
    surfaceColor: sanitizeHexColor(raw.surfaceColor ?? DEFAULT_CONFIG.surfaceColor, '#000000'),
    specularBorder: Boolean(raw.specularBorder ?? DEFAULT_CONFIG.specularBorder),
    borderOpacity: clamp(raw.borderOpacity ?? DEFAULT_CONFIG.borderOpacity, 0, 40),
    accentColor: sanitizeHexColor(raw.accentColor ?? DEFAULT_CONFIG.accentColor),
    waveColor: sanitizeWaveColor(raw.waveColor),
    iconSet,

    animateEqualizer: Boolean(raw.animateEqualizer ?? DEFAULT_CONFIG.animateEqualizer),
    waveCount: clamp(raw.waveCount ?? DEFAULT_CONFIG.waveCount, 3, 9),
    waveThickness: clamp(raw.waveThickness ?? DEFAULT_CONFIG.waveThickness, 2, 5),
    waveHeight: clamp(raw.waveHeight ?? DEFAULT_CONFIG.waveHeight, 8, 28),
    waveSpacing: clamp(raw.waveSpacing ?? DEFAULT_CONFIG.waveSpacing, 2, 6),
    waveSpeed,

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
    bounceStrength: clamp(raw.bounceStrength ?? DEFAULT_CONFIG.bounceStrength, 0, 100),
    reduceMotion: Boolean(raw.reduceMotion ?? DEFAULT_CONFIG.reduceMotion),

    expandOnHover: Boolean(raw.expandOnHover ?? DEFAULT_CONFIG.expandOnHover),
    hoverDelayMs: clamp(raw.hoverDelayMs ?? DEFAULT_CONFIG.hoverDelayMs, 0, 500),
    autoCollapseSec: clamp(raw.autoCollapseSec ?? DEFAULT_CONFIG.autoCollapseSec, 0, 15),
    leftClickAction,
    rightClickAction,
    swipeTracks: Boolean(raw.swipeTracks ?? DEFAULT_CONFIG.swipeTracks),
    scrollAction,
    idleContent,
    idleLayout,
    kaomojiChoice,
    reactiveCompanions: Boolean(raw.reactiveCompanions ?? DEFAULT_CONFIG.reactiveCompanions),
    dayProgressBar: Boolean(raw.dayProgressBar ?? DEFAULT_CONFIG.dayProgressBar),
    customIdleText: String(raw.customIdleText ?? DEFAULT_CONFIG.customIdleText).slice(0, 28),
    countdownLabel: String(raw.countdownLabel ?? DEFAULT_CONFIG.countdownLabel).slice(0, 18),
    countdownTargetIso: String(raw.countdownTargetIso ?? '').slice(0, 32),
    weatherCity: String(raw.weatherCity ?? DEFAULT_CONFIG.weatherCity).slice(0, 32),
    enableWeather: Boolean(raw.enableWeather ?? DEFAULT_CONFIG.enableWeather),
    enableSystemIdle: Boolean(raw.enableSystemIdle ?? DEFAULT_CONFIG.enableSystemIdle),
    clockFormat,
    showSeconds: Boolean(raw.showSeconds ?? DEFAULT_CONFIG.showSeconds),
    compactShowTitle: Boolean(raw.compactShowTitle ?? DEFAULT_CONFIG.compactShowTitle),
    mediaIndicator,
    defaultTab,
    hideClockOnBar: Boolean(raw.hideClockOnBar ?? DEFAULT_CONFIG.hideClockOnBar),
    hideOnFullscreen: Boolean(raw.hideOnFullscreen ?? DEFAULT_CONFIG.hideOnFullscreen),
    hideSharing: Boolean(raw.hideSharing ?? DEFAULT_CONFIG.hideSharing),
    lockScreenPill: Boolean(raw.lockScreenPill ?? DEFAULT_CONFIG.lockScreenPill),

    adaptiveAlbumColor: Boolean(raw.adaptiveAlbumColor ?? DEFAULT_CONFIG.adaptiveAlbumColor),
    privacyIndicators: Boolean(raw.privacyIndicators ?? DEFAULT_CONFIG.privacyIndicators),
    liveActivities: Boolean(raw.liveActivities ?? DEFAULT_CONFIG.liveActivities),
    enableDualActivity: Boolean(raw.enableDualActivity ?? DEFAULT_CONFIG.enableDualActivity),

    alertDurationSec: clamp(raw.alertDurationSec ?? DEFAULT_CONFIG.alertDurationSec, 2, 15),
    alertPriority,
    quietHoursEnabled: Boolean(raw.quietHoursEnabled ?? DEFAULT_CONFIG.quietHoursEnabled),
    quietHoursStart: sanitizeTimeHHMM(raw.quietHoursStart, DEFAULT_CONFIG.quietHoursStart),
    quietHoursEnd: sanitizeTimeHHMM(raw.quietHoursEnd, DEFAULT_CONFIG.quietHoursEnd),
    enableNetworkAlert: Boolean(raw.enableNetworkAlert ?? DEFAULT_CONFIG.enableNetworkAlert),
    enableVpnAlert: Boolean(raw.enableVpnAlert ?? DEFAULT_CONFIG.enableVpnAlert),
    enableBtAlert: Boolean(raw.enableBtAlert ?? DEFAULT_CONFIG.enableBtAlert),
    enableCapsLockAlert: Boolean(raw.enableCapsLockAlert ?? DEFAULT_CONFIG.enableCapsLockAlert),
    enableUpdatesAlert: Boolean(raw.enableUpdatesAlert ?? DEFAULT_CONFIG.enableUpdatesAlert),
    enableTempAlert: Boolean(raw.enableTempAlert ?? DEFAULT_CONFIG.enableTempAlert),
    enableMemAlert: Boolean(raw.enableMemAlert ?? DEFAULT_CONFIG.enableMemAlert),
    enableDownloadAlert: Boolean(raw.enableDownloadAlert ?? DEFAULT_CONFIG.enableDownloadAlert),
    enableCommandAlert: Boolean(raw.enableCommandAlert ?? DEFAULT_CONFIG.enableCommandAlert),
    commandMinSeconds: clamp(raw.commandMinSeconds ?? DEFAULT_CONFIG.commandMinSeconds, 3, 600),
    enableDndAlert: Boolean(raw.enableDndAlert ?? DEFAULT_CONFIG.enableDndAlert),
    enableScreenshotAction: Boolean(raw.enableScreenshotAction ?? DEFAULT_CONFIG.enableScreenshotAction),
    enableUsbAlert: Boolean(raw.enableUsbAlert ?? DEFAULT_CONFIG.enableUsbAlert),
    actionDurationSec: clamp(raw.actionDurationSec ?? DEFAULT_CONFIG.actionDurationSec, 3, 30),
    enableCalendarAlert: Boolean(raw.enableCalendarAlert ?? DEFAULT_CONFIG.enableCalendarAlert),
    calendarLeadMinutes: clamp(raw.calendarLeadMinutes ?? DEFAULT_CONFIG.calendarLeadMinutes, 1, 60),
    enableColorPickerToast: Boolean(raw.enableColorPickerToast ?? DEFAULT_CONFIG.enableColorPickerToast),
    smartBatteryAlert: Boolean(raw.smartBatteryAlert ?? DEFAULT_CONFIG.smartBatteryAlert),
    batteryChargeLimitPct: clamp(
      raw.batteryChargeLimitPct ?? DEFAULT_CONFIG.batteryChargeLimitPct,
      60,
      95
    ),
    batteryDischargeLowPct: clamp(
      raw.batteryDischargeLowPct ?? DEFAULT_CONFIG.batteryDischargeLowPct,
      10,
      35
    ),

    monitoredSites: String(raw.monitoredSites ?? '').slice(0, 500),
    healthIntervalMinutes: clamp(raw.healthIntervalMinutes ?? DEFAULT_CONFIG.healthIntervalMinutes, 1, 60),
    diskThreshold: clamp(raw.diskThreshold ?? DEFAULT_CONFIG.diskThreshold, 0, 50),

    autoRuleNight: Boolean(raw.autoRuleNight ?? DEFAULT_CONFIG.autoRuleNight),
    autoRuleNightProfile,
    autoRuleBattery: Boolean(raw.autoRuleBattery ?? DEFAULT_CONFIG.autoRuleBattery),
    autoRuleBatteryPct: clamp(raw.autoRuleBatteryPct ?? DEFAULT_CONFIG.autoRuleBatteryPct, 5, 50),
    autoRuleBatteryProfile,
    autoRuleFullscreenHide: Boolean(raw.autoRuleFullscreenHide ?? DEFAULT_CONFIG.autoRuleFullscreenHide),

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

export function getSectionResetPatch(section: ConfigSectionId): Partial<IslandConfig> {
  switch (section) {
    case 'geometry':
      return {
        mode: DEFAULT_CONFIG.mode,
        nativeMode: DEFAULT_CONFIG.nativeMode,
        barColor: DEFAULT_CONFIG.barColor,
        compactWidth: DEFAULT_CONFIG.compactWidth,
        compactHeight: DEFAULT_CONFIG.compactHeight,
        compactInnerHeight: DEFAULT_CONFIG.compactInnerHeight,
        expandedWidth: DEFAULT_CONFIG.expandedWidth,
        cornerRadius: DEFAULT_CONFIG.cornerRadius,
        cardRadius: DEFAULT_CONFIG.cardRadius,
        earSize: DEFAULT_CONFIG.earSize,
        topDistance: DEFAULT_CONFIG.topDistance,
        horizontalOffset: DEFAULT_CONFIG.horizontalOffset,
        monitorIndex: DEFAULT_CONFIG.monitorIndex,
      };
    case 'appearance':
      return {
        surfaceColor: DEFAULT_CONFIG.surfaceColor,
        surfaceOpacity: DEFAULT_CONFIG.surfaceOpacity,
        specularBorder: DEFAULT_CONFIG.specularBorder,
        borderOpacity: DEFAULT_CONFIG.borderOpacity,
        accentColor: DEFAULT_CONFIG.accentColor,
        waveColor: DEFAULT_CONFIG.waveColor,
        iconSet: DEFAULT_CONFIG.iconSet,
        adaptiveAlbumColor: DEFAULT_CONFIG.adaptiveAlbumColor,
      };
    case 'waves':
      return {
        animateEqualizer: DEFAULT_CONFIG.animateEqualizer,
        waveCount: DEFAULT_CONFIG.waveCount,
        waveThickness: DEFAULT_CONFIG.waveThickness,
        waveHeight: DEFAULT_CONFIG.waveHeight,
        waveSpacing: DEFAULT_CONFIG.waveSpacing,
        waveSpeed: DEFAULT_CONFIG.waveSpeed,
      };
    case 'idle':
      return {
        idleContent: DEFAULT_CONFIG.idleContent,
        idleLayout: DEFAULT_CONFIG.idleLayout,
        kaomojiChoice: DEFAULT_CONFIG.kaomojiChoice,
        reactiveCompanions: DEFAULT_CONFIG.reactiveCompanions,
        dayProgressBar: DEFAULT_CONFIG.dayProgressBar,
        customIdleText: DEFAULT_CONFIG.customIdleText,
        countdownLabel: DEFAULT_CONFIG.countdownLabel,
        countdownTargetIso: DEFAULT_CONFIG.countdownTargetIso,
        weatherCity: DEFAULT_CONFIG.weatherCity,
        enableWeather: DEFAULT_CONFIG.enableWeather,
        enableSystemIdle: DEFAULT_CONFIG.enableSystemIdle,
        clockFormat: DEFAULT_CONFIG.clockFormat,
        showSeconds: DEFAULT_CONFIG.showSeconds,
      };
    case 'typography':
      return {
        fontFamily: DEFAULT_CONFIG.fontFamily,
        fontScale: DEFAULT_CONFIG.fontScale,
        fontWeight: DEFAULT_CONFIG.fontWeight,
        letterSpacing: DEFAULT_CONFIG.letterSpacing,
        tabularNums: DEFAULT_CONFIG.tabularNums,
      };
    case 'animations':
      return {
        animationPreset: DEFAULT_CONFIG.animationPreset,
        animationDurationMs: DEFAULT_CONFIG.animationDurationMs,
        bounceStrength: DEFAULT_CONFIG.bounceStrength,
        reduceMotion: DEFAULT_CONFIG.reduceMotion,
      };
    case 'behavior':
      return {
        expandOnHover: DEFAULT_CONFIG.expandOnHover,
        hoverDelayMs: DEFAULT_CONFIG.hoverDelayMs,
        autoCollapseSec: DEFAULT_CONFIG.autoCollapseSec,
        leftClickAction: DEFAULT_CONFIG.leftClickAction,
        rightClickAction: DEFAULT_CONFIG.rightClickAction,
        swipeTracks: DEFAULT_CONFIG.swipeTracks,
        scrollAction: DEFAULT_CONFIG.scrollAction,
        hideClockOnBar: DEFAULT_CONFIG.hideClockOnBar,
        hideOnFullscreen: DEFAULT_CONFIG.hideOnFullscreen,
        hideSharing: DEFAULT_CONFIG.hideSharing,
        lockScreenPill: DEFAULT_CONFIG.lockScreenPill,
        compactShowTitle: false,
      };
    case 'alerts':
      return {
        alertDurationSec: DEFAULT_CONFIG.alertDurationSec,
        alertPriority: DEFAULT_CONFIG.alertPriority,
        quietHoursEnabled: DEFAULT_CONFIG.quietHoursEnabled,
        quietHoursStart: DEFAULT_CONFIG.quietHoursStart,
        quietHoursEnd: DEFAULT_CONFIG.quietHoursEnd,
        enableNetworkAlert: DEFAULT_CONFIG.enableNetworkAlert,
        enableVpnAlert: DEFAULT_CONFIG.enableVpnAlert,
        enableBtAlert: DEFAULT_CONFIG.enableBtAlert,
        enableCapsLockAlert: DEFAULT_CONFIG.enableCapsLockAlert,
        enableUpdatesAlert: DEFAULT_CONFIG.enableUpdatesAlert,
        enableTempAlert: DEFAULT_CONFIG.enableTempAlert,
        enableMemAlert: DEFAULT_CONFIG.enableMemAlert,
        enableDownloadAlert: DEFAULT_CONFIG.enableDownloadAlert,
        enableCommandAlert: DEFAULT_CONFIG.enableCommandAlert,
        commandMinSeconds: DEFAULT_CONFIG.commandMinSeconds,
        enableDndAlert: DEFAULT_CONFIG.enableDndAlert,
        enableScreenshotAction: DEFAULT_CONFIG.enableScreenshotAction,
        enableUsbAlert: DEFAULT_CONFIG.enableUsbAlert,
        actionDurationSec: DEFAULT_CONFIG.actionDurationSec,
        enableCalendarAlert: DEFAULT_CONFIG.enableCalendarAlert,
        calendarLeadMinutes: DEFAULT_CONFIG.calendarLeadMinutes,
        enableColorPickerToast: DEFAULT_CONFIG.enableColorPickerToast,
        smartBatteryAlert: DEFAULT_CONFIG.smartBatteryAlert,
        batteryChargeLimitPct: DEFAULT_CONFIG.batteryChargeLimitPct,
        batteryDischargeLowPct: DEFAULT_CONFIG.batteryDischargeLowPct,
      };
    case 'rules':
      return {
        autoRuleNight: DEFAULT_CONFIG.autoRuleNight,
        autoRuleNightProfile: DEFAULT_CONFIG.autoRuleNightProfile,
        autoRuleBattery: DEFAULT_CONFIG.autoRuleBattery,
        autoRuleBatteryPct: DEFAULT_CONFIG.autoRuleBatteryPct,
        autoRuleBatteryProfile: DEFAULT_CONFIG.autoRuleBatteryProfile,
        autoRuleFullscreenHide: DEFAULT_CONFIG.autoRuleFullscreenHide,
        monitoredSites: DEFAULT_CONFIG.monitoredSites,
        healthIntervalMinutes: DEFAULT_CONFIG.healthIntervalMinutes,
        diskThreshold: DEFAULT_CONFIG.diskThreshold,
      };
    case 'modules':
      return {
        modules: { ...DEFAULT_CONFIG.modules },
        enableDualActivity: DEFAULT_CONFIG.enableDualActivity,
        privacyIndicators: DEFAULT_CONFIG.privacyIndicators,
        liveActivities: DEFAULT_CONFIG.liveActivities,
        defaultTimerMin: DEFAULT_CONFIG.defaultTimerMin,
        defaultTab: DEFAULT_CONFIG.defaultTab,
      };
  }
}

export function encodeConfigShareHash(config: IslandConfig): string {
  try {
    const json = JSON.stringify(config);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeConfigShareHash(encoded: string): IslandConfig | null {
  try {
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<IslandConfig>;
    if (!parsed || typeof parsed !== 'object') return null;
    return sanitizeConfig(parsed);
  } catch {
    return null;
  }
}

const CUSTOM_PROFILES_KEY = 'ilot-custom-profiles-v14';

export function loadCustomProfiles(): CustomProfile[] {
  try {
    const parsed = JSON.parse(globalThis.localStorage?.getItem(CUSTOM_PROFILES_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string' && p.config && typeof p.config === 'object')
      .slice(0, 12);
  } catch {
    return [];
  }
}

export function saveCustomProfiles(profiles: CustomProfile[]): void {
  try {
    globalThis.localStorage?.setItem(CUSTOM_PROFILES_KEY, JSON.stringify(profiles.slice(0, 12)));
  } catch {
    /* ignore */
  }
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

export function formatCountdownShort(targetIso: string, label: string, nowMs = Date.now()): string {
  if (!targetIso) return `${label || 'J-?'}`;
  const target = Date.parse(targetIso);
  if (!Number.isFinite(target)) return label || 'Échéance';
  const diffSec = Math.max(0, Math.floor((target - nowMs) / 1000));
  if (diffSec === 0) return `${label || 'Maintenant'}`;
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const prefix = label ? `${label} ` : '';
  if (days > 0) return `${prefix}${days}j ${hours}h`;
  if (hours > 0) return `${prefix}${hours}h ${String(mins).padStart(2, '0')}`;
  return `${prefix}${mins}m`;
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

export function isQuietHoursActive(
  enabled: boolean,
  startHHMM: string,
  endHHMM: string,
  date = new Date()
): boolean {
  if (!enabled) return false;
  const [sh, sm] = startHHMM.split(':').map(Number);
  const [eh, em] = endHHMM.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => !Number.isFinite(n))) return false;
  const nowMin = date.getHours() * 60 + date.getMinutes();
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  if (startMin === endMin) return false;
  return startMin < endMin
    ? nowMin >= startMin && nowMin < endMin
    : nowMin >= startMin || nowMin < endMin;
}
