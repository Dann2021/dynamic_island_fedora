export type IslandMode = 'notch' | 'pill';

export type AnimationPreset = 'macbook' | 'silk' | 'crisp';

export type WallpaperId = 'aurora' | 'fedora' | 'titanium';

export type IslandState =
  | 'idle'
  | 'media'
  | 'timer'
  | 'notification'
  | 'osd'
  | 'shelf';

export type GnomeVersion = '45' | '46' | '47' | '48' | '49' | '50';

export type ExtensionPresetId = 'macbook-pro' | 'minimal' | 'studio';

export type FontFamilyId = 'sf-pro' | 'inter' | 'sf-rounded' | 'adwaita';

export type FontWeightId = 'regular' | 'medium' | 'semibold';

export type LetterSpacingId = 'tight' | 'normal' | 'relaxed';

export type IdleContentMode = 'ambient' | 'wave' | 'dot' | 'clock' | 'minimal';

export type ClockFormat = '24h' | '12h';

export type MediaIndicatorMode = 'equalizer' | 'art-only' | 'minimal';

export type DefaultTabId = 'media' | 'timer';

export interface IslandModules {
  media: boolean;
  notifications: boolean;
  timer: boolean;
  osd: boolean;
  shelf: boolean;
}

export interface IslandConfig {
  // Apparence & géométrie
  mode: IslandMode;
  compactWidth: number;
  compactHeight: number;
  expandedWidth: number;
  cornerRadius: number;
  earSize: number;
  topOffset: number;
  horizontalOffset: number;
  surfaceOpacity: number;
  surfaceColor: string;
  specularBorder: boolean;
  accentColor: string;

  // Typographie Apple
  fontFamily: FontFamilyId;
  fontScale: number;
  fontWeight: FontWeightId;
  letterSpacing: LetterSpacingId;
  tabularNums: boolean;

  // Animation
  animationPreset: AnimationPreset;
  animationDurationMs: number;
  animateEqualizer: boolean;

  // Comportement & affichage
  expandOnHover: boolean;
  hoverDelayMs: number;
  autoCollapseSec: number;
  idleContent: IdleContentMode;
  clockFormat: ClockFormat;
  showSeconds: boolean;
  compactShowTitle: boolean;
  mediaIndicator: MediaIndicatorMode;
  defaultTab: DefaultTabId;
  hideClockOnBar: boolean;
  hideOnFullscreen: boolean;

  // Fonctions avancées v12
  adaptiveAlbumColor: boolean;
  privacyIndicators: boolean;
  liveActivities: boolean;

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
  language: 'javascript' | 'css' | 'json' | 'xml' | 'bash';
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
