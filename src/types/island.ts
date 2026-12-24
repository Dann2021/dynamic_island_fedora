export type IslandMode = 'notch' | 'pill';

export type AnimationPreset = 'macbook' | 'silk' | 'crisp';

export type WallpaperId = 'aurora' | 'fedora' | 'titanium';

export type IslandState =
  | 'idle'
  | 'media'
  | 'timer'
  | 'notification'
  | 'osd'
  | 'shelf'
  | 'hub'
  | 'lock';

export type GnomeVersion = '45' | '46' | '47' | '48' | '49' | '50';

export type ExtensionPresetId = 'apple' | 'minimal' | 'developer' | 'focus' | 'custom';

export type FontFamilyId = 'sf-pro' | 'inter' | 'sf-rounded' | 'adwaita';

export type FontWeightId = 'regular' | 'medium' | 'semibold';

export type LetterSpacingId = 'tight' | 'normal' | 'relaxed';

export type IconSetId = 'sf' | 'adwaita' | 'minimal';

export type WaveSpeedId = 'calm' | 'normal' | 'lively';

export type LeftClickActionId = 'expand' | 'play-pause' | 'timer' | 'hub';

export type RightClickActionId = 'hub' | 'shelf' | 'timer' | 'audio';

export type ScrollActionId = 'volume' | 'brightness' | 'track' | 'none';

export type AlertPriorityId = 'all' | 'important' | 'minimal';

export type KaomojiId = 'smile' | 'bear' | 'calm' | 'wink' | 'music' | 'sleep';

export type IdleContentMode =
  | 'ambient'
  | 'pulse'
  | 'aurora'
  | 'stereo'
  | 'wave'
  | 'dot'
  | 'cat'
  | 'eyes'
  | 'mochi'
  | 'kaomoji'
  | 'orbit'
  | 'tux'
  | 'cloud'
  | 'hourglass'
  | 'plant'
  | 'binary-clock'
  | 'day-progress'
  | 'clock'
  | 'date'
  | 'battery'
  | 'weather'
  | 'countdown'
  | 'custom-text'
  | 'cpu'
  | 'memory'
  | 'sites'
  | 'minimal';

export type ClockFormat = '24h' | '12h';

export type MediaIndicatorMode = 'equalizer' | 'art-only' | 'minimal';

export type DefaultTabId = 'media' | 'timer';

export type IdleLayoutMode = 'edges' | 'center';

export type ConfigSectionId =
  | 'geometry'
  | 'appearance'
  | 'waves'
  | 'idle'
  | 'typography'
  | 'animations'
  | 'behavior'
  | 'alerts'
  | 'rules'
  | 'modules';

export interface IslandModules {
  media: boolean;
  notifications: boolean;
  timer: boolean;
  osd: boolean;
  shelf: boolean;
}

export interface CustomProfile {
  id: string;
  name: string;
  config: Partial<IslandConfig>;
}

export interface IslandConfig {
  // Profil actif
  activeProfile: ExtensionPresetId;

  // Taille & géométrie
  mode: IslandMode;
  nativeMode: boolean;
  barColor: string;
  compactWidth: number;
  compactHeight: number;
  compactInnerHeight: number;
  expandedWidth: number;
  cornerRadius: number;
  cardRadius: number;
  earSize: number;
  topOffset: number;
  topDistance: number;
  horizontalOffset: number;
  monitorIndex: number;

  // Apparence
  surfaceOpacity: number;
  surfaceColor: string;
  specularBorder: boolean;
  borderOpacity: number;
  accentColor: string;
  waveColor: string;
  iconSet: IconSetId;

  // Ondes musicales
  animateEqualizer: boolean;
  waveCount: number;
  waveThickness: number;
  waveHeight: number;
  waveSpacing: number;
  waveSpeed: WaveSpeedId;

  // Typographie
  fontFamily: FontFamilyId;
  fontScale: number;
  fontWeight: FontWeightId;
  letterSpacing: LetterSpacingId;
  tabularNums: boolean;

  // Animations
  animationPreset: AnimationPreset;
  animationDurationMs: number;
  bounceStrength: number;
  reduceMotion: boolean;

  // Comportement & gestes
  expandOnHover: boolean;
  hoverDelayMs: number;
  autoCollapseSec: number;
  leftClickAction: LeftClickActionId;
  rightClickAction: RightClickActionId;
  swipeTracks: boolean;
  scrollAction: ScrollActionId;
  idleContent: IdleContentMode;
  idleLayout: IdleLayoutMode;
  kaomojiChoice: KaomojiId;
  reactiveCompanions: boolean;
  dayProgressBar: boolean;
  customIdleText: string;
  countdownLabel: string;
  countdownTargetIso: string;
  weatherCity: string;
  enableWeather: boolean;
  enableSystemIdle: boolean;
  clockFormat: ClockFormat;
  showSeconds: boolean;
  compactShowTitle: boolean;
  mediaIndicator: MediaIndicatorMode;
  defaultTab: DefaultTabId;
  hideClockOnBar: boolean;
  hideOnFullscreen: boolean;
  hideSharing: boolean;
  lockScreenPill: boolean;

  // Fonctions avancées & activités
  adaptiveAlbumColor: boolean;
  privacyIndicators: boolean;
  liveActivities: boolean;
  enableDualActivity: boolean;

  // Alertes & heures silencieuses
  alertDurationSec: number;
  alertPriority: AlertPriorityId;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  enableNetworkAlert: boolean;
  enableVpnAlert: boolean;
  enableBtAlert: boolean;
  enableCapsLockAlert: boolean;
  enableUpdatesAlert: boolean;
  enableTempAlert: boolean;
  enableMemAlert: boolean;
  enableDownloadAlert: boolean;
  enableCommandAlert: boolean;
  commandMinSeconds: number;
  enableDndAlert: boolean;
  enableScreenshotAction: boolean;
  enableUsbAlert: boolean;
  actionDurationSec: number;
  enableCalendarAlert: boolean;
  calendarLeadMinutes: number;
  enableColorPickerToast: boolean;
  smartBatteryAlert: boolean;
  batteryChargeLimitPct: number;
  batteryDischargeLowPct: number;

  // Surveillance (désactivée par défaut)
  monitoredSites: string;
  healthIntervalMinutes: number;
  diskThreshold: number;

  // Règles automatiques
  autoRuleNight: boolean;
  autoRuleNightProfile: ExtensionPresetId;
  autoRuleBattery: boolean;
  autoRuleBatteryPct: number;
  autoRuleBatteryProfile: ExtensionPresetId;
  autoRuleFullscreenHide: boolean;

  // Minuteur
  defaultTimerMin: number;

  // Cible & aperçu
  gnomeVersion: GnomeVersion;
  wallpaper: WallpaperId;
  modules: IslandModules;
}

export interface ShelfFile {
  id: string;
  name: string;
  sizeLabel: string;
  kind: 'image' | 'doc' | 'archive' | 'code';
}

export interface GeneratedFile {
  path: string;
  filename: string;
  language: 'javascript' | 'css' | 'json' | 'xml' | 'bash' | 'svg';
  description: string;
  content: string;
}

export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  source: string;
}

export interface SimulatedAlert {
  id: string;
  kind:
    | 'command'
    | 'usb'
    | 'dnd'
    | 'bluetooth'
    | 'vpn'
    | 'capslock'
    | 'copy'
    | 'network'
    | 'screenshot'
    | 'battery-high'
    | 'battery-low';
  title: string;
  subtitle: string;
  time: string;
}
