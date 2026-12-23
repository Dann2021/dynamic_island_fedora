import type { GeneratedFile, IslandConfig } from '../types/island';
import {
  ANIMATION_CURVES,
  FONT_FAMILIES,
  FONT_WEIGHT_OPTIONS,
  LETTER_SPACING_OPTIONS,
  hexToRgbNormalized,
  hexToRgba,
  sanitizeConfig,
} from './configValidation';

export const EXTENSION_UUID = 'ilot@fedora-desktop';
export const EXTENSION_SCHEMA_ID = 'org.gnome.shell.extensions.ilot';
export const EXTENSION_SCHEMA_PATH = '/org/gnome/shell/extensions/ilot/';

export function getSupportedShellVersions(selected: IslandConfig['gnomeVersion']): string[] {
  const base = ['45', '46', '47', '48', '49', '50'];
  if (!base.includes(selected)) return [...base, selected];
  return base;
}

export function generateMetadataJson(rawConfig: IslandConfig): string {
  const config = sanitizeConfig(rawConfig);
  const metadata = {
    name: 'Îlot — Dynamic Island',
    description:
      'Dynamic Island fidèle au design Apple (v11) pour GNOME Shell sur Fedora : masquage fiable et par défaut de l’horloge GNOME, ajustement exact à la hauteur de la barre supérieure, notifications entrantes en direct, veille vivante optique et 6 barres audio centrées.',
    uuid: EXTENSION_UUID,
    'settings-schema': EXTENSION_SCHEMA_ID,
    'shell-version': getSupportedShellVersions(config.gnomeVersion),
    version: 11,
    url: 'https://github.com/fedora-desktop/ilot-gnome-extension',
  };
  return JSON.stringify(metadata, null, 2);
}

export function generateStylesheetCss(rawConfig: IslandConfig): string {
  const config = sanitizeConfig(rawConfig);
  const isNotch = config.mode === 'notch';
  const alpha = isNotch ? 1 : config.surfaceOpacity / 100;
  const bg = isNotch ? config.surfaceColor : hexToRgba(config.surfaceColor, alpha);
  const compactRadius = isNotch
    ? `0px 0px ${Math.min(config.cornerRadius, 22)}px ${Math.min(config.cornerRadius, 22)}px`
    : `${config.cornerRadius}px`;
  const expandedRadius = isNotch ? '0px 0px 36px 36px' : '36px';
  const borderCss = isNotch
    ? 'none'
    : config.specularBorder
      ? '1px solid rgba(255, 255, 255, 0.10)'
      : 'none';

  const fontMeta = FONT_FAMILIES[config.fontFamily];
  const weightMeta = FONT_WEIGHT_OPTIONS[config.fontWeight];
  const spacingMeta = LETTER_SPACING_OPTIONS[config.letterSpacing];
  const scale = (px: number) => `${Math.max(9, Math.round(px * (config.fontScale / 100)))}px`;
  const tnumCss = config.tabularNums ? '\n  font-feature-settings: "tnum";' : '';

  return `/* Îlot v11 — Dynamic Island fidèle au design Apple pour GNOME Shell ${config.gnomeVersion}
 * Surface ${config.surfaceColor} sans box-shadow pour éviter tout halo rectangulaire sous Wayland.
 * Police recommandée sous Fedora : sudo dnf install -y rsms-inter-fonts
 */

.ilot-root {
  background-color: transparent;
  border: none;
  box-shadow: none;
  padding: 0;
  margin: 0;
}

.ilot-ear {
  background-color: transparent;
  border: none;
  box-shadow: none;
}

.ilot-capsule {
  background-color: ${bg};
  border: ${borderCss};
  border-radius: ${compactRadius};
  box-shadow: none;
  padding: 0 10px;
  margin: 0;
  min-height: 0;
  color: #f5f5f7;
  font-family: ${fontMeta.cssStack};
  font-weight: ${weightMeta.body};
  letter-spacing: ${spacingMeta.px}px;
}

.ilot-capsule-narrow {
  padding: 0 6px;
}

.ilot-capsule-expanded {
  border-radius: ${expandedRadius};
  padding: 16px 20px 18px 20px;
  box-shadow: none;
}

/* Bouton compact transparent couvrant la pilule repliée */
.ilot-compact-trigger {
  background-color: transparent;
  border: none;
  box-shadow: none;
  padding: 0;
  margin: 0;
  min-height: 0;
}

.ilot-compact-trigger:hover,
.ilot-compact-trigger:focus,
.ilot-compact-trigger:active {
  background-color: transparent;
  border: none;
  box-shadow: none;
}

.ilot-compact-row {
  spacing: 8px;
}

.ilot-compact-clock {
  font-size: ${scale(12)};
  font-weight: ${weightMeta.clock};
  color: #f5f5f7;${tnumCss}
  letter-spacing: ${spacingMeta.px}px;
}

.ilot-compact-clock-narrow {
  font-size: ${scale(10)};
}

.ilot-compact-dot {
  width: 7px;
  height: 7px;
  border-radius: 99px;
  background-color: ${config.accentColor};
}

.ilot-compact-title {
  font-size: ${scale(11.5)};
  font-weight: ${weightMeta.body};
  color: #f5f5f7;
}

.ilot-compact-art {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.12);
  background-size: cover;
  background-position: center;
}

.ilot-compact-timer {
  font-size: ${scale(12)};
  font-weight: ${weightMeta.clock};
  color: #ff9f0a;${tnumCss}
}

/* Veille vivante style Apple (lentille optique + onde ambiante douce) */
.ilot-idle-lens {
  background-color: transparent;
  border: none;
  box-shadow: none;
}

.ilot-idle-wave-box {
  spacing: 2.5px;
}

.ilot-idle-bar {
  width: 2px;
  border-radius: 99px;
  background-color: rgba(199, 193, 248, 0.85);
}

.ilot-idle-bar-alt {
  width: 2px;
  border-radius: 99px;
  background-color: ${config.accentColor};
}

/* Onde audio centrée 6 barres style Apple Dynamic Island */
.ilot-wave-box {
  spacing: 3px;
}

.ilot-wave-bar {
  width: 2px;
  border-radius: 99px;
  background-color: #b4aaff;
}

.ilot-wave-bar-lg {
  width: 3px;
  border-radius: 99px;
  background-color: #b4aaff;
}

/* Contenu déplié — pur, sans barre d'onglets */
.ilot-drawer {
  spacing: 12px;
}

.ilot-view {
  spacing: 12px;
}

/* Vue Média — reproduction fidèle d'Apple Dynamic Island */
.ilot-media-top {
  spacing: 14px;
}

.ilot-album-art {
  width: 54px;
  height: 54px;
  border-radius: 13px;
  background-color: rgba(255, 255, 255, 0.11);
  background-size: cover;
  background-position: center;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: none;
}

.ilot-album-icon {
  color: #f5f5f7;
}

.ilot-track-title {
  font-size: ${scale(15)};
  font-weight: 600;
  color: #ffffff;
}

.ilot-track-artist {
  font-size: ${scale(13)};
  font-weight: 400;
  color: #8e8e93;
}

.ilot-progress-row {
  spacing: 10px;
}

.ilot-time-label {
  font-size: ${scale(11)};
  font-weight: ${weightMeta.body};
  color: #8e8e93;${tnumCss}
}

.ilot-progress-area {
  background-color: transparent;
  border: none;
  box-shadow: none;
}

.ilot-bottom-row {
  spacing: 8px;
}

.ilot-transport-center {
  spacing: 22px;
}

/* Commandes blanches pures directement sur noir, zéro cercle blanc */
.ilot-transport-btn {
  width: 38px;
  height: 38px;
  border-radius: 99px;
  background-color: transparent;
  color: #ffffff;
  border: none;
  box-shadow: none;
}

.ilot-transport-btn:hover {
  background-color: rgba(255, 255, 255, 0.11);
}

.ilot-play-glyph-btn {
  width: 42px;
  height: 42px;
  border-radius: 99px;
  background-color: transparent;
  color: #ffffff;
  border: none;
  box-shadow: none;
}

.ilot-play-glyph-btn:hover {
  background-color: rgba(255, 255, 255, 0.11);
}

/* Boutons latéraux discrets (fermer à gauche / minuteur ou média à droite) */
.ilot-subtle-btn {
  width: 30px;
  height: 30px;
  border-radius: 99px;
  background-color: transparent;
  color: #636366;
  border: none;
  box-shadow: none;
  padding: 0;
}

.ilot-subtle-btn:hover {
  background-color: rgba(255, 255, 255, 0.10);
  color: #ffffff;
}

.ilot-switch-btn {
  width: 30px;
  height: 30px;
  border-radius: 99px;
  background-color: transparent;
  color: #8e8e93;
  border: none;
  box-shadow: none;
  padding: 0;
}

.ilot-switch-btn:hover {
  background-color: rgba(255, 255, 255, 0.10);
  color: #ffffff;
}

/* Vue Minuteur — Live Activity */
.ilot-timer-main {
  spacing: 14px;
}

.ilot-timer-digits {
  font-size: ${scale(28)};
  font-weight: ${weightMeta.clock};
  color: #ff9f0a;${tnumCss}
}

.ilot-timer-sub {
  font-size: ${scale(11.5)};
  color: #8e8e93;
}

.ilot-amber-btn {
  width: 38px;
  height: 38px;
  border-radius: 99px;
  background-color: rgba(255, 159, 10, 0.22);
  color: #ff9f0a;
  border: none;
  box-shadow: none;
}

.ilot-amber-btn:hover {
  background-color: rgba(255, 159, 10, 0.34);
}

.ilot-sub-circle-btn {
  width: 38px;
  height: 38px;
  border-radius: 99px;
  background-color: rgba(255, 255, 255, 0.10);
  color: #d1d1d6;
  border: none;
  box-shadow: none;
}

.ilot-sub-circle-btn:hover {
  background-color: rgba(255, 255, 255, 0.20);
  color: #ffffff;
}

.ilot-presets-row {
  spacing: 6px;
}

.ilot-preset-btn {
  border-radius: 99px;
  padding: 4px 10px;
  background-color: rgba(255, 255, 255, 0.08);
  color: #d1d1d6;
  font-size: ${scale(11)};
  font-weight: ${weightMeta.body};
  border: none;
  box-shadow: none;
}

.ilot-preset-btn:hover {
  background-color: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

.ilot-preset-btn-active {
  background-color: rgba(255, 159, 10, 0.22);
  color: #ff9f0a;
}

/* Signalement des notifications GNOME en direct */
.ilot-compact-notif-icon {
  color: ${config.accentColor};
}

.ilot-compact-notif-label {
  font-size: ${scale(11.5)};
  font-weight: 600;
  color: #f5f5f7;
}

.ilot-compact-notif-dot {
  width: 6px;
  height: 6px;
  border-radius: 99px;
  background-color: ${config.accentColor};
}

.ilot-notif-top {
  spacing: 13px;
}

.ilot-notif-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background-color: rgba(255, 255, 255, 0.11);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: none;
}

.ilot-notif-icon {
  color: ${config.accentColor};
}

.ilot-notif-app {
  font-size: ${scale(10.5)};
  font-weight: 600;
  color: ${config.accentColor};
}

.ilot-notif-title {
  font-size: ${scale(14)};
  font-weight: 600;
  color: #ffffff;
}

.ilot-notif-body {
  font-size: ${scale(12)};
  font-weight: 400;
  color: #a1a1a6;
}
`;
}

export function generateGSchemaXml(rawConfig: IslandConfig): string {
  const config = sanitizeConfig(rawConfig);
  return `<?xml version="1.0" encoding="UTF-8"?>
<schemalist gettext-domain="ilot">
  <schema id="${EXTENSION_SCHEMA_ID}" path="${EXTENSION_SCHEMA_PATH}">
    <key name="island-mode" type="s">
      <default>'${config.mode}'</default>
      <summary>Mode d'affichage</summary>
      <description>Encoche collée au bord ('notch') ou pilule flottante ('pill').</description>
    </key>
    <key name="compact-width" type="i">
      <default>${config.compactWidth}</default>
      <range min="50" max="280"/>
      <summary>Largeur compacte en pixels (50 à 280)</summary>
    </key>
    <key name="compact-height" type="i">
      <default>${config.compactHeight}</default>
      <range min="26" max="44"/>
      <summary>Hauteur compacte en pixels</summary>
    </key>
    <key name="expanded-width" type="i">
      <default>${config.expandedWidth}</default>
      <range min="360" max="480"/>
      <summary>Largeur déployée en pixels</summary>
    </key>
    <key name="corner-radius" type="i">
      <default>${config.cornerRadius}</default>
      <range min="10" max="28"/>
      <summary>Rayon des angles</summary>
    </key>
    <key name="ear-size" type="i">
      <default>${config.earSize}</default>
      <range min="0" max="18"/>
      <summary>Courbure des oreilles concaves (mode encoche)</summary>
    </key>
    <key name="horizontal-offset" type="i">
      <default>${config.horizontalOffset}</default>
      <range min="-300" max="300"/>
      <summary>Décalage horizontal par rapport au centre</summary>
    </key>
    <key name="animation-duration" type="i">
      <default>${config.animationDurationMs}</default>
      <range min="180" max="700"/>
      <summary>Durée d'animation en millisecondes</summary>
    </key>
    <key name="hover-delay-ms" type="i">
      <default>${config.hoverDelayMs}</default>
      <range min="0" max="500"/>
      <summary>Délai avant ouverture au survol (ms)</summary>
    </key>
    <key name="auto-collapse-sec" type="i">
      <default>${config.autoCollapseSec}</default>
      <range min="0" max="15"/>
      <summary>Fermeture automatique après sortie de souris (0 = immédiate douce)</summary>
    </key>
    <key name="idle-content" type="s">
      <default>'${config.idleContent}'</default>
      <summary>Contenu affiché au repos ('ambient', 'wave', 'dot', 'clock', 'minimal')</summary>
    </key>
    <key name="clock-format" type="s">
      <default>'${config.clockFormat}'</default>
      <summary>Format d'heure ('24h' ou '12h')</summary>
    </key>
    <key name="show-seconds" type="b">
      <default>${config.showSeconds}</default>
      <summary>Afficher les secondes dans l'horloge</summary>
    </key>
    <key name="compact-show-title" type="b">
      <default>${config.compactShowTitle}</default>
      <summary>Afficher le titre du média en barre compacte</summary>
    </key>
    <key name="media-indicator" type="s">
      <default>'${config.mediaIndicator}'</default>
      <summary>Style de l'indicateur média compact ('equalizer', 'art-only', 'minimal')</summary>
    </key>
    <key name="default-tab" type="s">
      <default>'${config.defaultTab}'</default>
      <summary>Vue affichée par défaut à l'ouverture ('media' ou 'timer')</summary>
    </key>
    <key name="animate-equalizer" type="b">
      <default>${config.animateEqualizer}</default>
      <summary>Animer l'onde audio pendant la lecture</summary>
    </key>
    <key name="default-timer-min" type="i">
      <default>${config.defaultTimerMin}</default>
      <range min="1" max="60"/>
      <summary>Durée par défaut du minuteur en minutes</summary>
    </key>
    <key name="expand-on-hover" type="b">
      <default>${config.expandOnHover}</default>
      <summary>Ouvrir au survol de la souris</summary>
    </key>
    <key name="hide-default-clock" type="b">
      <default>${config.hideClockOnBar}</default>
      <summary>Masquer l'horloge native de la barre supérieure GNOME</summary>
    </key>
    <key name="hide-on-fullscreen" type="b">
      <default>${config.hideOnFullscreen}</default>
      <summary>Masquer l'îlot en plein écran</summary>
    </key>
    <key name="enable-media" type="b">
      <default>${config.modules.media}</default>
      <summary>Module lecteur média MPRIS</summary>
    </key>
    <key name="enable-timer" type="b">
      <default>${config.modules.timer}</default>
      <summary>Module minuteur</summary>
    </key>
    <key name="enable-notifications" type="b">
      <default>${config.modules.notifications}</default>
      <summary>Module aperçu des notifications</summary>
    </key>
  </schema>
</schemalist>
`;
}

export function generateExtensionJs(rawConfig: IslandConfig): string {
  const config = sanitizeConfig(rawConfig);
  const curve = ANIMATION_CURVES[config.animationPreset];
  const useOrientationApi = parseInt(config.gnomeVersion, 10) >= 48;
  const boxVertical = useOrientationApi
    ? 'orientation: Clutter.Orientation.VERTICAL'
    : 'vertical: true';
  const boxHorizontal = useOrientationApi
    ? 'orientation: Clutter.Orientation.HORIZONTAL'
    : 'vertical: false';
  const isNotch = config.mode === 'notch';
  const topOffset = isNotch ? 0 : config.topOffset;
  const earSize = isNotch ? config.earSize : 0;
  const [surfR, surfG, surfB] = hexToRgbNormalized(config.surfaceColor);
  const [accR, accG, accB] = hexToRgbNormalized(config.accentColor);

  const enabledTabs: string[] = [];
  if (config.modules.media) enabledTabs.push('media');
  if (config.modules.timer) enabledTabs.push('timer');
  if (enabledTabs.length === 0) enabledTabs.push('media');

  const defaultTab = enabledTabs.includes(config.defaultTab) ? config.defaultTab : enabledTabs[0];

  return `// Îlot v11 — Dynamic Island fidèle au design Apple pour GNOME Shell ${config.gnomeVersion}
// UUID : ${EXTENSION_UUID} · Compatible GNOME 45–50 (Wayland & X11)
// Design v11 : Horloge GNOME masquée proprement par défaut, ajustement exact à la hauteur
// de la barre supérieure, notifications entrantes en direct, pochette + 6 barres espacées.

import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Pango from 'gi://Pango';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const ANIM_MODE = ${curve.clutterMode};
const IS_NOTCH_MODE = ${isNotch};
const EAR_SIZE = ${earSize};
const SURFACE_RGB = [${surfR}, ${surfG}, ${surfB}];
const ACCENT_RGB = [${accR}, ${accG}, ${accB}];
const DEFAULT_WIDTH = ${config.compactWidth};
const DEFAULT_EXPANDED_WIDTH = ${config.expandedWidth};
const DEFAULT_HEIGHT = ${config.compactHeight};
const DEFAULT_HORIZONTAL_OFFSET = ${config.horizontalOffset};
const DEFAULT_DURATION_MS = ${config.animationDurationMs};
const DEFAULT_HOVER_DELAY_MS = ${config.hoverDelayMs};
const DEFAULT_AUTO_COLLAPSE_SEC = ${config.autoCollapseSec};
const TOP_OFFSET = ${topOffset};
const DEFAULT_EXPAND_ON_HOVER = ${config.expandOnHover};
const DEFAULT_HIDE_CLOCK = ${config.hideClockOnBar};
const DEFAULT_HIDE_FULLSCREEN = ${config.hideOnFullscreen};
const DEFAULT_IDLE_CONTENT = '${config.idleContent}';
const DEFAULT_CLOCK_FORMAT = '${config.clockFormat}';
const DEFAULT_SHOW_SECONDS = ${config.showSeconds};
const DEFAULT_COMPACT_SHOW_TITLE = ${config.compactShowTitle};
const DEFAULT_MEDIA_INDICATOR = '${config.mediaIndicator}';
const DEFAULT_ANIMATE_EQ = ${config.animateEqualizer};
const DEFAULT_TIMER_MIN = ${config.defaultTimerMin};
const DEFAULT_ENABLE_NOTIFICATIONS = ${config.modules.notifications};
const ENABLED_TABS = ${JSON.stringify(enabledTabs)};

export default class IlotExtension extends Extension {
    enable() {
        try {
            this._settings = this.getSettings();
        } catch (_e) {
            this._settings = null;
        }

        this._expanded = false;
        this._activeTab = this._pickInitialTab();
        this._timers = [];
        this._oneShotTimers = [];
        this._signals = [];
        this._hoverTimerId = null;
        this._pointerWatchId = null;
        this._outsideTicks = 0;
        this._originalClockVisible = null;
        this._clockOriginalStates = [];
        this._clockVisSignals = [];
        this._clockVisSignalId = null;
        this._applyingClockVis = false;
        this._panelHeightChangedId = null;
        this._wavePhase = 0;
        this._idlePhase = 0;
        this._idleTick = 0;

        // État Média (MPRIS)
        this._mprisBusName = null;
        this._isPlaying = false;
        this._trackTitle = '';
        this._trackLengthUs = 0;
        this._trackPositionUs = 0;
        this._progressRatio = 0;
        this._currentArtUrl = '';
        this._coverTmpPath = GLib.build_filenamev([GLib.get_tmp_dir(), 'ilot-cover.img']);

        // État Minuteur
        this._timerDurationSec = this._getInt('default-timer-min', DEFAULT_TIMER_MIN) * 60;
        this._timerRemainingSec = this._timerDurationSec;
        this._timerRunning = false;

        // État Notifications GNOME en direct
        this._notifTimerId = null;
        this._notifSources = new Map();
        this._traySignals = [];
        this._activeNotif = null;
        this._notifBannerActive = false;
        this._notifUnread = false;

        this._buildUi();

        Main.layoutManager.addTopChrome(this._root, {
            affectsStruts: false,
            trackFullscreen: this._getBool('hide-on-fullscreen', DEFAULT_HIDE_FULLSCREEN),
        });

        const parent = this._root.get_parent();
        if (parent && Main.layoutManager.panelBox?.get_parent?.() === parent)
            parent.set_child_above_sibling(this._root, Main.layoutManager.panelBox);

        this._watchClockContainer();
        this._syncClockVisibility();
        const postEnableClockId = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
            this._oneShotTimers = this._oneShotTimers.filter(id => id !== postEnableClockId);
            this._watchClockContainer();
            this._syncClockVisibility();
            this._syncCompactContent();
            this._reposition(false);
            return GLib.SOURCE_REMOVE;
        });
        this._oneShotTimers.push(postEnableClockId);

        this._setActiveTab(this._activeTab);
        this._syncCompactContent();
        this._reposition(false);
        this._root.show();
        this._refreshInputRegion();

        this._startMainLoop();
        this._startWaveLoop();
        this._discoverMprisPlayer();
        this._initNotificationListener();

        this._monitorsChangedId = Main.layoutManager.connect(
            'monitors-changed',
            () => this._reposition(false)
        );
        if (Main.layoutManager.panelBox) {
            this._panelHeightChangedId = Main.layoutManager.panelBox.connect(
                'notify::height',
                () => {
                    this._syncCompactContent();
                    this._reposition(false);
                }
            );
        }

        if (this._settings) {
            this._settingsChangedId = this._settings.connect('changed', () => {
                this._syncClockVisibility();
                this._syncCompactContent();
                this._reposition(false);
                this._refreshInputRegion();
            });
        }
    }

    _pickInitialTab() {
        const pref = this._getString('default-tab', '${defaultTab}');
        return ENABLED_TABS.includes(pref) ? pref : ENABLED_TABS[0];
    }

    _getBool(key, fallback) {
        try {
            return this._settings ? this._settings.get_boolean(key) : fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _getInt(key, fallback) {
        try {
            return this._settings ? this._settings.get_int(key) : fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _getString(key, fallback) {
        try {
            return this._settings ? this._settings.get_string(key) : fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _refreshInputRegion() {
        try {
            if (typeof Main.layoutManager._queueUpdateRegions === 'function')
                Main.layoutManager._queueUpdateRegions();
        } catch (_e) {
            // Ignore
        }
    }

    _createNotchEar(isLeft) {
        const size = this._getInt('ear-size', EAR_SIZE);
        const ear = new St.DrawingArea({
            style_class: 'ilot-ear',
            width: size,
            height: size,
            y_align: Clutter.ActorAlign.START,
            reactive: false,
        });
        ear.connect('repaint', area => {
            const cr = area.get_context();
            const [w, h] = area.get_surface_size();
            cr.setSourceRGBA(SURFACE_RGB[0], SURFACE_RGB[1], SURFACE_RGB[2], 1);
            if (isLeft) {
                cr.moveTo(0, 0);
                cr.lineTo(w, 0);
                cr.lineTo(w, h);
                cr.arcNegative(0, h, h, 0, -Math.PI / 2);
            } else {
                cr.moveTo(w, 0);
                cr.lineTo(0, 0);
                cr.lineTo(0, h);
                cr.arc(w, h, h, Math.PI, -Math.PI / 2);
            }
            cr.closePath();
            cr.fill();
            cr.$dispose();
        });
        return ear;
    }

    _buildIdleLens(size = 16) {
        const lens = new St.DrawingArea({
            style_class: 'ilot-idle-lens',
            width: size,
            height: size,
            y_align: Clutter.ActorAlign.CENTER,
            x_align: Clutter.ActorAlign.CENTER,
            reactive: false,
        });
        lens.connect('repaint', area => {
            const cr = area.get_context();
            const [w, h] = area.get_surface_size();
            const cx = w / 2;
            const cy = h / 2;
            const pulse = 0.5 + 0.5 * Math.sin(this._idlePhase || 0);

            // Halo ambiant doux
            cr.setSourceRGBA(ACCENT_RGB[0], ACCENT_RGB[1], ACCENT_RGB[2], 0.16 + pulse * 0.22);
            cr.arc(cx, cy, Math.min(cx, cy), 0, Math.PI * 2);
            cr.fill();

            // Boîtier verre obsidienne façon capteur MacBook Pro
            cr.setSourceRGBA(0.055, 0.067, 0.094, 1);
            cr.arc(cx, cy, Math.min(cx, cy) - 1.5, 0, Math.PI * 2);
            cr.fill();

            cr.setLineWidth(1);
            cr.setSourceRGBA(1, 1, 1, 0.16);
            cr.arc(cx, cy, Math.min(cx, cy) - 1.5, 0, Math.PI * 2);
            cr.stroke();

            // Iris lumineux pulsant
            const coreR = Math.max(2.2, (Math.min(cx, cy) - 4.2) * (0.86 + pulse * 0.22));
            cr.setSourceRGBA(ACCENT_RGB[0], ACCENT_RGB[1], ACCENT_RGB[2], 0.78 + pulse * 0.22);
            cr.arc(cx, cy, coreR, 0, Math.PI * 2);
            cr.fill();

            // Reflet spéculaire Apple
            cr.setSourceRGBA(0.92, 0.96, 1.0, 0.65 + pulse * 0.25);
            cr.arc(cx - coreR * 0.28, cy - coreR * 0.28, Math.max(0.8, coreR * 0.34), 0, Math.PI * 2);
            cr.fill();

            cr.$dispose();
        });
        return lens;
    }

    _buildIdleWave(count = 5) {
        const box = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-idle-wave-box',
            y_align: Clutter.ActorAlign.CENTER,
            x_align: Clutter.ActorAlign.CENTER,
            height: 16,
        });
        const bars = [];
        const baseHeights = count === 7
            ? [5, 9, 13, 15, 11, 8, 5]
            : [5, 9, 13, 9, 5];
        for (let i = 0; i < count; i++) {
            const bar = new St.Widget({
                style_class: i % 2 === 0 ? 'ilot-idle-bar' : 'ilot-idle-bar-alt',
                height: baseHeights[i] || 6,
                y_align: Clutter.ActorAlign.CENTER,
                opacity: 195,
            });
            bars.push(bar);
            box.add_child(bar);
        }
        return { box, bars };
    }

    _buildWaveform(large = false) {
        const box = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-wave-box',
            y_align: Clutter.ActorAlign.CENTER,
            height: large ? 24 : 14,
        });
        const bars = [];
        const initHeights = large ? [6, 13, 21, 12, 17, 8] : [4, 8, 12, 7, 10, 4];
        for (const h of initHeights) {
            const bar = new St.Widget({
                style_class: large ? 'ilot-wave-bar-lg' : 'ilot-wave-bar',
                height: h,
                y_align: Clutter.ActorAlign.CENTER,
            });
            bars.push(bar);
            box.add_child(bar);
        }
        return { box, bars };
    }

    _buildUi() {
        this._root = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-root',
            reactive: true,
        });

        const earSize = this._getInt('ear-size', EAR_SIZE);
        if (IS_NOTCH_MODE && earSize > 0)
            this._root.add_child(this._createNotchEar(true));

        this._capsule = new St.BoxLayout({
            ${boxVertical},
            style_class: 'ilot-capsule',
            reactive: true,
            track_hover: true,
            width: this._getInt('compact-width', DEFAULT_WIDTH),
        });
        this._root.add_child(this._capsule);

        if (IS_NOTCH_MODE && earSize > 0)
            this._root.add_child(this._createNotchEar(false));

        // ── Rangée compacte encapsulée dans un St.Button dédié ───────────
        this._compactRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-compact-row',
            y_align: Clutter.ActorAlign.CENTER,
            x_align: Clutter.ActorAlign.CENTER,
            x_expand: true,
            height: this._getCompactHeight(),
        });

        this._idleLens = this._buildIdleLens(16);
        this._idleLens.hide();

        this._compactSpacer = new St.Widget({ x_expand: true });
        this._compactSpacer.hide();

        const idleWave = this._buildIdleWave(5);
        this._idleWaveBox = idleWave.box;
        this._idleWaveBars = idleWave.bars;
        this._idleWaveBox.hide();

        const idleCenterWave = this._buildIdleWave(7);
        this._idleCenterWaveBox = idleCenterWave.box;
        this._idleCenterWaveBars = idleCenterWave.bars;
        this._idleCenterWaveBox.hide();

        this._compactArt = new St.Bin({
            style_class: 'ilot-compact-art',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
            child: new St.Icon({
                icon_name: 'audio-x-generic-symbolic',
                icon_size: 11,
                style_class: 'ilot-album-icon',
            }),
        });

        this._compactTitle = new St.Label({
            text: '',
            style_class: 'ilot-compact-title',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactTitle.clutter_text.ellipsize = Pango.EllipsizeMode.END;

        this._compactClock = new St.Label({
            text: this._formatNow(),
            style_class: 'ilot-compact-clock',
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactClock.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;

        this._compactTimer = new St.Label({
            text: '',
            style_class: 'ilot-compact-timer',
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });

        this._compactNotifIcon = new St.Icon({
            icon_name: 'preferences-system-notifications-symbolic',
            icon_size: 13,
            style_class: 'ilot-compact-notif-icon',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });

        this._compactNotifLabel = new St.Label({
            text: '',
            style_class: 'ilot-compact-notif-label',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactNotifLabel.clutter_text.ellipsize = Pango.EllipsizeMode.END;

        this._compactNotifDot = new St.Widget({
            style_class: 'ilot-compact-notif-dot',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });

        const compactWave = this._buildWaveform(false);
        this._compactWaveBox = compactWave.box;
        this._compactWaveBars = compactWave.bars;
        this._compactWaveBox.hide();

        this._compactRow.add_child(this._compactNotifIcon);
        this._compactRow.add_child(this._compactNotifLabel);
        this._compactRow.add_child(this._idleLens);
        this._compactRow.add_child(this._compactSpacer);
        this._compactRow.add_child(this._idleWaveBox);
        this._compactRow.add_child(this._idleCenterWaveBox);
        this._compactRow.add_child(this._compactArt);
        this._compactRow.add_child(this._compactTitle);
        this._compactRow.add_child(this._compactClock);
        this._compactRow.add_child(this._compactTimer);
        this._compactRow.add_child(this._compactWaveBox);
        this._compactRow.add_child(this._compactNotifDot);

        this._compactTrigger = new St.Button({
            style_class: 'ilot-compact-trigger',
            reactive: true,
            track_hover: true,
            can_focus: true,
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            height: this._getCompactHeight(),
            child: this._compactRow,
        });
        this._signals.push([
            this._compactTrigger,
            this._compactTrigger.connect('clicked', () => this._setExpanded(true)),
        ]);
        this._capsule.add_child(this._compactTrigger);

        // ── Contenu déplié pur Apple — ZERO barre d'onglets en haut ─────
        this._drawer = new St.BoxLayout({
            ${boxVertical},
            style_class: 'ilot-drawer',
            x_expand: true,
            reactive: true,
            visible: false,
            opacity: 0,
        });
        this._capsule.add_child(this._drawer);

        this._views = {};
        if (ENABLED_TABS.includes('media')) {
            this._views.media = this._buildMediaView();
            this._drawer.add_child(this._views.media);
        }
        if (ENABLED_TABS.includes('timer')) {
            this._views.timer = this._buildTimerView();
            this._drawer.add_child(this._views.timer);
        }
        this._views.notification = this._buildNotifView();
        this._drawer.add_child(this._views.notification);

        // Ouverture au survol via notify::hover
        this._signals.push([
            this._capsule,
            this._capsule.connect('notify::hover', () => {
                if (this._capsule.hover && !this._expanded && this._getBool('expand-on-hover', DEFAULT_EXPAND_ON_HOVER)) {
                    this._clearHoverTimer();
                    const delay = this._getInt('hover-delay-ms', DEFAULT_HOVER_DELAY_MS);
                    if (delay <= 0) {
                        this._setExpanded(true);
                    } else {
                        this._hoverTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, delay, () => {
                            this._hoverTimerId = null;
                            if (this._capsule?.hover && !this._expanded)
                                this._setExpanded(true);
                            return GLib.SOURCE_REMOVE;
                        });
                    }
                } else if (!this._capsule.hover && !this._expanded) {
                    this._clearHoverTimer();
                }
            }),
        ]);
    }

    _clearHoverTimer() {
        if (this._hoverTimerId) {
            GLib.Source.remove(this._hoverTimerId);
            this._hoverTimerId = null;
        }
    }

    _stopPointerWatch() {
        if (this._pointerWatchId) {
            GLib.Source.remove(this._pointerWatchId);
            this._pointerWatchId = null;
        }
        this._outsideTicks = 0;
    }

    _startPointerWatch() {
        this._stopPointerWatch();
        this._pointerWatchId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 120, () => {
            if (!this._expanded || !this._capsule) {
                this._pointerWatchId = null;
                return GLib.SOURCE_REMOVE;
            }
            try {
                const [px, py] = global.get_pointer();
                const [ax, ay] = this._capsule.get_transformed_position();
                const [aw, ah] = this._capsule.get_transformed_size();
                const inside =
                    px >= ax - 14 &&
                    px <= ax + aw + 14 &&
                    py >= ay - 10 &&
                    py <= ay + ah + 14;
                if (inside) {
                    this._outsideTicks = 0;
                } else {
                    this._outsideTicks += 1;
                    const autoSec = this._getInt('auto-collapse-sec', DEFAULT_AUTO_COLLAPSE_SEC);
                    const waitMs = autoSec > 0 ? autoSec * 1000 : 280;
                    const neededTicks = Math.max(2, Math.round(waitMs / 120));
                    if (this._outsideTicks >= neededTicks) {
                        this._pointerWatchId = null;
                        this._setExpanded(false);
                        return GLib.SOURCE_REMOVE;
                    }
                }
            } catch (_e) {
                // Continue safely
            }
            return GLib.SOURCE_CONTINUE;
        });
    }

    _buildMediaView() {
        const view = new St.BoxLayout({
            ${boxVertical},
            style_class: 'ilot-view',
            x_expand: true,
        });

        // Ligne 1 : pochette 52px · titre/artiste · onde audio 6 barres centrée
        const topRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-media-top',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._albumArt = new St.Bin({
            style_class: 'ilot-album-art',
            y_align: Clutter.ActorAlign.CENTER,
            child: new St.Icon({
                icon_name: 'audio-x-generic-symbolic',
                icon_size: 26,
                style_class: 'ilot-album-icon',
            }),
        });

        const metaBox = new St.BoxLayout({
            ${boxVertical},
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._mediaTitle = new St.Label({
            text: 'Aucun média',
            style_class: 'ilot-track-title',
        });
        this._mediaTitle.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        this._mediaArtist = new St.Label({
            text: 'Lancez Spotify, Firefox ou VLC',
            style_class: 'ilot-track-artist',
        });
        this._mediaArtist.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        metaBox.add_child(this._mediaTitle);
        metaBox.add_child(this._mediaArtist);

        const largeWave = this._buildWaveform(true);
        this._waveBars = largeWave.bars;

        topRow.add_child(this._albumArt);
        topRow.add_child(metaBox);
        topRow.add_child(largeWave.box);
        view.add_child(topRow);

        // Ligne 2 : temps écoulé · barre pilule 6 px sans curseur (Cairo pur) · temps restant négatif
        const progRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-progress-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._elapsedLabel = new St.Label({
            text: '0:00',
            style_class: 'ilot-time-label',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._elapsedLabel.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;

        this._progressBar = new St.DrawingArea({
            style_class: 'ilot-progress-area',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            height: 12,
        });
        this._progressBar.connect('repaint', area => {
            const cr = area.get_context();
            const [w, h] = area.get_surface_size();
            const barH = 6;
            const r = barH / 2;
            const cy = h / 2;
            const ratio = Math.max(0, Math.min(1, this._progressRatio || 0));
            const fillW = Math.round(w * ratio);

            // Piste translucide arrondie (style Apple Music Dynamic Island)
            cr.setLineCap(1);
            cr.setLineWidth(barH);
            cr.setSourceRGBA(1, 1, 1, 0.22);
            cr.moveTo(r, cy);
            cr.lineTo(Math.max(r, w - r), cy);
            cr.stroke();

            // Remplissage clair sans bouton rond
            if (fillW > barH) {
                cr.setSourceRGBA(0.90, 0.90, 0.92, 0.96);
                cr.moveTo(r, cy);
                cr.lineTo(Math.min(w - r, Math.max(r, fillW - r)), cy);
                cr.stroke();
            }
            cr.$dispose();
        });

        this._remainingLabel = new St.Label({
            text: '-0:00',
            style_class: 'ilot-time-label',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._remainingLabel.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;

        progRow.add_child(this._elapsedLabel);
        progRow.add_child(this._progressBar);
        progRow.add_child(this._remainingLabel);
        view.add_child(progRow);

        // Ligne 3 : fermeture discrète · commandes blanches pures · bascule minuteur (miroir de l'icône AirPlay)
        const bottomRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const closeBtn = this._makeIconButton('window-close-symbolic', 13, 'ilot-subtle-btn', () => {
            this._setExpanded(false);
        });

        const leftSpacer = new St.Widget({ x_expand: true });

        const transportCenter = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-transport-center',
            y_align: Clutter.ActorAlign.CENTER,
        });

        const prevBtn = this._makeIconButton('media-skip-backward-symbolic', 22, 'ilot-transport-btn', () => {
            this._outsideTicks = 0;
            this._sendMprisCommand('Previous');
        });
        this._playIcon = new St.Icon({
            icon_name: 'media-playback-start-symbolic',
            icon_size: 28,
        });
        const playBtn = new St.Button({
            style_class: 'ilot-play-glyph-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
            child: this._playIcon,
        });
        this._signals.push([
            playBtn,
            playBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._sendMprisCommand('PlayPause');
            }),
        ]);
        const nextBtn = this._makeIconButton('media-skip-forward-symbolic', 22, 'ilot-transport-btn', () => {
            this._outsideTicks = 0;
            this._sendMprisCommand('Next');
        });

        transportCenter.add_child(prevBtn);
        transportCenter.add_child(playBtn);
        transportCenter.add_child(nextBtn);

        const rightSpacer = new St.Widget({ x_expand: true });

        const toTimerBtn = ENABLED_TABS.includes('timer')
            ? this._makeIconButton('alarm-symbolic', 15, 'ilot-switch-btn', () => {
                this._outsideTicks = 0;
                this._setActiveTab('timer');
            })
            : new St.Widget({ width: 30 });

        bottomRow.add_child(closeBtn);
        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(transportCenter);
        bottomRow.add_child(rightSpacer);
        bottomRow.add_child(toTimerBtn);
        view.add_child(bottomRow);

        return view;
    }

    _buildTimerView() {
        const view = new St.BoxLayout({
            ${boxVertical},
            style_class: 'ilot-view',
            x_expand: true,
        });

        const mainRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-timer-main',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._timerRing = new St.DrawingArea({
            width: 52,
            height: 52,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._timerRing.connect('repaint', area => {
            const cr = area.get_context();
            const [w, h] = area.get_surface_size();
            const cx = w / 2;
            const cy = h / 2;
            const r = Math.min(cx, cy) - 4;
            cr.setLineWidth(4);
            cr.setSourceRGBA(1, 1, 1, 0.14);
            cr.arc(cx, cy, r, 0, Math.PI * 2);
            cr.stroke();

            const ratio = this._timerDurationSec > 0
                ? Math.max(0, Math.min(1, this._timerRemainingSec / this._timerDurationSec))
                : 0;
            if (ratio > 0) {
                cr.setLineCap(1);
                cr.setSourceRGBA(1.0, 0.624, 0.039, 1);
                cr.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
                cr.stroke();
            }
            cr.$dispose();
        });

        const textCol = new St.BoxLayout({
            ${boxVertical},
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._timerDigits = new St.Label({
            text: this._formatSeconds(this._timerRemainingSec),
            style_class: 'ilot-timer-digits',
        });
        this._timerSub = new St.Label({
            text: 'Prêt',
            style_class: 'ilot-timer-sub',
        });
        textCol.add_child(this._timerDigits);
        textCol.add_child(this._timerSub);

        this._timerPlayIcon = new St.Icon({
            icon_name: 'media-playback-start-symbolic',
            icon_size: 16,
        });
        const toggleBtn = new St.Button({
            style_class: 'ilot-amber-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
            child: this._timerPlayIcon,
        });
        this._signals.push([
            toggleBtn,
            toggleBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._toggleTimer();
            }),
        ]);

        const resetBtn = this._makeIconButton('view-refresh-symbolic', 15, 'ilot-sub-circle-btn', () => {
            this._outsideTicks = 0;
            this._resetTimer();
        });

        mainRow.add_child(this._timerRing);
        mainRow.add_child(textCol);
        mainRow.add_child(toggleBtn);
        mainRow.add_child(resetBtn);
        view.add_child(mainRow);

        const bottomRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const closeBtn = this._makeIconButton('window-close-symbolic', 13, 'ilot-subtle-btn', () => {
            this._setExpanded(false);
        });

        const leftSpacer = new St.Widget({ x_expand: true });

        const presetsRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-presets-row',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._presetButtons = {};
        for (const p of [
            { label: '1 min', sec: 60 },
            { label: '5 min', sec: 300 },
            { label: '15 min', sec: 900 },
            { label: '25 min', sec: 1500 },
        ]) {
            const pBtn = new St.Button({
                label: p.label,
                style_class: 'ilot-preset-btn',
                reactive: true,
                track_hover: true,
                can_focus: true,
            });
            this._signals.push([
                pBtn,
                pBtn.connect('clicked', () => {
                    this._outsideTicks = 0;
                    this._startTimerPreset(p.sec);
                }),
            ]);
            this._presetButtons[p.sec] = pBtn;
            presetsRow.add_child(pBtn);
        }

        const rightSpacer = new St.Widget({ x_expand: true });

        const toMediaBtn = ENABLED_TABS.includes('media')
            ? this._makeIconButton('audio-x-generic-symbolic', 15, 'ilot-switch-btn', () => {
                this._outsideTicks = 0;
                this._setActiveTab('media');
            })
            : new St.Widget({ width: 30 });

        bottomRow.add_child(closeBtn);
        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(presetsRow);
        bottomRow.add_child(rightSpacer);
        bottomRow.add_child(toMediaBtn);
        view.add_child(bottomRow);

        this._syncPresetHighlight();
        return view;
    }

    _buildNotifView() {
        const view = new St.BoxLayout({
            ${boxVertical},
            style_class: 'ilot-view',
            x_expand: true,
        });

        const topRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-notif-top',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const iconBox = new St.Bin({
            style_class: 'ilot-notif-icon-box',
            y_align: Clutter.ActorAlign.CENTER,
            child: new St.Icon({
                icon_name: 'preferences-system-notifications-symbolic',
                icon_size: 21,
                style_class: 'ilot-notif-icon',
            }),
        });

        const textCol = new St.BoxLayout({
            ${boxVertical},
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._notifAppLabel = new St.Label({
            text: 'Notification',
            style_class: 'ilot-notif-app',
        });
        this._notifAppLabel.clutter_text.ellipsize = Pango.EllipsizeMode.END;

        this._notifTitleLabel = new St.Label({
            text: 'Aucune notification',
            style_class: 'ilot-notif-title',
        });
        this._notifTitleLabel.clutter_text.ellipsize = Pango.EllipsizeMode.END;

        this._notifBodyLabel = new St.Label({
            text: '',
            style_class: 'ilot-notif-body',
        });
        this._notifBodyLabel.clutter_text.line_wrap = true;
        this._notifBodyLabel.clutter_text.ellipsize = Pango.EllipsizeMode.END;

        textCol.add_child(this._notifAppLabel);
        textCol.add_child(this._notifTitleLabel);
        textCol.add_child(this._notifBodyLabel);

        topRow.add_child(iconBox);
        topRow.add_child(textCol);
        view.add_child(topRow);

        const bottomRow = new St.BoxLayout({
            ${boxHorizontal},
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const closeBtn = this._makeIconButton('window-close-symbolic', 13, 'ilot-subtle-btn', () => {
            this._setExpanded(false);
        });

        const leftSpacer = new St.Widget({ x_expand: true });

        const clearBtn = new St.Button({
            label: 'Effacer',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            clearBtn,
            clearBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._clearNotification();
            }),
        ]);

        const rightSpacer = new St.Widget({ x_expand: true });

        const toMediaBtn = ENABLED_TABS.includes('media')
            ? this._makeIconButton('audio-x-generic-symbolic', 15, 'ilot-switch-btn', () => {
                this._outsideTicks = 0;
                this._notifUnread = false;
                this._setActiveTab('media');
            })
            : new St.Widget({ width: 30 });

        bottomRow.add_child(closeBtn);
        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(clearBtn);
        bottomRow.add_child(rightSpacer);
        bottomRow.add_child(toMediaBtn);
        view.add_child(bottomRow);

        return view;
    }

    _syncPresetHighlight() {
        if (!this._presetButtons) return;
        for (const [secStr, btn] of Object.entries(this._presetButtons)) {
            if (Number(secStr) === this._timerDurationSec)
                btn.add_style_class_name('ilot-preset-btn-active');
            else
                btn.remove_style_class_name('ilot-preset-btn-active');
        }
    }

    _makeIconButton(iconName, iconSize, styleClass, onClick) {
        const btn = new St.Button({
            style_class: styleClass,
            reactive: true,
            track_hover: true,
            can_focus: true,
            child: new St.Icon({
                icon_name: iconName,
                icon_size: iconSize,
            }),
        });
        this._signals.push([btn, btn.connect('clicked', onClick)]);
        return btn;
    }

    _setActiveTab(tabId) {
        this._activeTab = tabId;
        for (const [id, view] of Object.entries(this._views)) {
            if (id === tabId) view.show();
            else view.hide();
        }
        if (tabId === 'media') {
            this._discoverMprisPlayer();
            if (this._progressBar) this._progressBar.queue_repaint();
        }
        if (tabId === 'timer' && this._timerRing) this._timerRing.queue_repaint();
    }

    _getCompactHeight() {
        const desired = this._getInt('compact-height', DEFAULT_HEIGHT);
        const panelH = Main.layoutManager.panelBox?.height || 0;
        if (panelH >= 24) {
            return IS_NOTCH_MODE
                ? Math.min(desired, panelH)
                : Math.min(desired, Math.max(22, panelH - 4));
        }
        return desired;
    }

    _syncCompactContent() {
        if (!this._compactTrigger || !this._capsule) return;
        const compactWidth = this._getInt('compact-width', DEFAULT_WIDTH);
        const compactHeight = this._getCompactHeight();
        this._compactTrigger.set_height(compactHeight);
        this._compactRow.set_height(compactHeight);

        if (compactWidth < 96) {
            this._capsule.add_style_class_name('ilot-capsule-narrow');
            this._compactClock.add_style_class_name('ilot-compact-clock-narrow');
        } else {
            this._capsule.remove_style_class_name('ilot-capsule-narrow');
            this._compactClock.remove_style_class_name('ilot-compact-clock-narrow');
        }

        if (this._expanded) {
            this._compactTrigger.hide();
            return;
        }
        this._compactTrigger.show();

        const hasMedia = this._mprisBusName !== null && this._isPlaying;
        const idleMode = this._getString('idle-content', DEFAULT_IDLE_CONTENT);
        const mediaInd = this._getString('media-indicator', DEFAULT_MEDIA_INDICATOR);
        const showTitle = this._getBool('compact-show-title', DEFAULT_COMPACT_SHOW_TITLE);

        this._compactNotifIcon.hide();
        this._compactNotifLabel.hide();
        this._compactNotifDot.hide();
        this._idleLens.hide();
        this._compactSpacer.hide();
        this._idleWaveBox.hide();
        this._idleCenterWaveBox.hide();
        this._compactArt.hide();
        this._compactTitle.hide();
        this._compactClock.hide();
        this._compactTimer.hide();
        this._compactWaveBox.hide();

        if (this._notifBannerActive && this._activeNotif) {
            this._compactRow.x_align = Clutter.ActorAlign.FILL;
            this._compactNotifIcon.show();
            this._compactNotifLabel.set_text(this._activeNotif.title);
            this._compactNotifLabel.show();
            this._compactNotifDot.show();
        } else if (this._timerRunning) {
            this._compactRow.x_align = Clutter.ActorAlign.CENTER;
            this._compactTimer.set_text(this._formatSeconds(this._timerRemainingSec));
            this._compactTimer.show();
            if (this._notifUnread) this._compactNotifDot.show();
        } else if (hasMedia && compactWidth >= 84) {
            this._compactRow.x_align = Clutter.ActorAlign.FILL;
            if (mediaInd !== 'minimal') this._compactArt.show();
            if (showTitle && this._trackTitle && compactWidth >= 140) {
                this._compactTitle.set_text(this._trackTitle);
                this._compactTitle.show();
            } else {
                this._compactSpacer.show();
            }
            if (mediaInd === 'equalizer') this._compactWaveBox.show();
            if (this._notifUnread) this._compactNotifDot.show();
        } else {
            if (idleMode === 'ambient') {
                this._idleLens.show();
                if (compactWidth >= 84) {
                    this._compactRow.x_align = Clutter.ActorAlign.FILL;
                    this._compactSpacer.show();
                    if (this._notifUnread) this._compactNotifDot.show();
                    else this._idleWaveBox.show();
                } else {
                    this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                    if (this._notifUnread) this._compactNotifDot.show();
                }
            } else if (idleMode === 'wave') {
                this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                this._idleCenterWaveBox.show();
                if (this._notifUnread) this._compactNotifDot.show();
            } else if (idleMode === 'clock' && compactWidth >= 68) {
                this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                this._compactClock.set_text(this._formatNow());
                this._compactClock.show();
                if (this._notifUnread) this._compactNotifDot.show();
            } else if (idleMode === 'dot' || (idleMode === 'clock' && compactWidth < 68)) {
                this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                this._idleLens.show();
                if (this._notifUnread) this._compactNotifDot.show();
            } else {
                this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                if (this._notifUnread) this._compactNotifDot.show();
            }
        }
    }

    _getTargetGeometry(open) {
        const monitor = Main.layoutManager.primaryMonitor;
        const compactWidth = this._getInt('compact-width', DEFAULT_WIDTH);
        const expandedWidth = Math.max(360, this._getInt('expanded-width', DEFAULT_EXPANDED_WIDTH));
        const hOffset = this._getInt('horizontal-offset', DEFAULT_HORIZONTAL_OFFSET);
        const earSize = IS_NOTCH_MODE ? this._getInt('ear-size', EAR_SIZE) : 0;
        const alertWidth = this._notifBannerActive && this._activeNotif ? Math.max(compactWidth, 232) : compactWidth;
        const capsuleWidth = open ? expandedWidth : alertWidth;
        const totalWidth = capsuleWidth + earSize * 2;
        const panelH = Main.layoutManager.panelBox?.height || 0;
        let offsetY = IS_NOTCH_MODE ? 0 : TOP_OFFSET;
        if (!IS_NOTCH_MODE && !open && panelH >= 24) {
            const pillH = this._getCompactHeight();
            offsetY = Math.max(0, Math.round((panelH - pillH) / 2));
        }
        if (!monitor) return { capsuleWidth, x: hOffset, y: offsetY };
        const x = monitor.x + Math.round((monitor.width - totalWidth) / 2) + hOffset;
        const y = monitor.y + offsetY;
        return { capsuleWidth, x, y };
    }

    _reposition(animate) {
        if (!this._root || !this._capsule) return;
        const { capsuleWidth, x, y } = this._getTargetGeometry(this._expanded);
        this._capsule.remove_all_transitions();
        this._root.remove_all_transitions();

        if (animate) {
            const duration = this._getInt('animation-duration', DEFAULT_DURATION_MS);
            this._capsule.ease({
                width: capsuleWidth,
                duration,
                mode: ANIM_MODE,
                onComplete: () => {
                    this._refreshInputRegion();
                    if (this._progressBar) this._progressBar.queue_repaint();
                },
            });
            this._root.ease({
                x,
                y,
                duration,
                mode: ANIM_MODE,
            });
        } else {
            this._capsule.set_width(capsuleWidth);
            this._root.set_position(x, y);
            this._refreshInputRegion();
            if (this._progressBar) this._progressBar.queue_repaint();
        }
    }

    _setExpanded(open) {
        if (this._expanded === open) return;
        this._expanded = open;
        this._clearHoverTimer();
        const duration = this._getInt('animation-duration', DEFAULT_DURATION_MS);

        this._drawer.remove_all_transitions();

        if (open) {
            this._capsule.add_style_class_name('ilot-capsule-expanded');
            this._compactTrigger.hide();
            this._drawer.show();
            this._drawer.reactive = true;
            if (this._notifUnread && this._activeNotif && this._views.notification) {
                this._updateNotifUi();
                this._setActiveTab('notification');
            } else {
                this._discoverMprisPlayer();
            }
            if (this._progressBar) this._progressBar.queue_repaint();
            this._drawer.ease({
                opacity: 255,
                duration: Math.round(duration * 0.65),
                mode: Clutter.AnimationMode.EASE_OUT_QUAD,
                onComplete: () => {
                    this._refreshInputRegion();
                    if (this._progressBar) this._progressBar.queue_repaint();
                },
            });
            this._refreshInputRegion();
            this._startPointerWatch();
        } else {
            this._stopPointerWatch();
            this._capsule.remove_style_class_name('ilot-capsule-expanded');
            this._drawer.reactive = false;
            this._drawer.ease({
                opacity: 0,
                duration: Math.round(duration * 0.35),
                mode: Clutter.AnimationMode.EASE_OUT_QUAD,
                onComplete: () => {
                    if (!this._expanded && this._drawer) {
                        this._drawer.hide();
                        this._syncCompactContent();
                        this._refreshInputRegion();
                    }
                },
            });
        }

        this._reposition(true);
    }

    _startTimerPreset(seconds) {
        this._timerDurationSec = seconds;
        this._timerRemainingSec = seconds;
        this._timerRunning = true;
        this._syncPresetHighlight();
        this._updateTimerUi();
    }

    _toggleTimer() {
        if (this._timerRemainingSec === 0)
            this._timerRemainingSec = this._timerDurationSec;
        this._timerRunning = !this._timerRunning;
        this._updateTimerUi();
    }

    _resetTimer() {
        this._timerRunning = false;
        this._timerRemainingSec = this._timerDurationSec;
        this._updateTimerUi();
    }

    _updateTimerUi() {
        if (this._timerDigits)
            this._timerDigits.set_text(this._formatSeconds(this._timerRemainingSec));
        if (this._timerSub)
            this._timerSub.set_text(this._timerRunning ? 'Décompte en cours' : 'En pause');
        if (this._timerPlayIcon) {
            this._timerPlayIcon.icon_name = this._timerRunning
                ? 'media-playback-pause-symbolic'
                : 'media-playback-start-symbolic';
        }
        if (this._timerRing)
            this._timerRing.queue_repaint();
        this._syncCompactContent();
    }

    _formatSeconds(total) {
        const s = Math.max(0, Math.floor(total));
        const m = Math.floor(s / 60);
        return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }

    _formatAppleTime(total) {
        const s = Math.max(0, Math.floor(total));
        return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }

    _formatNow() {
        const fmt = this._getString('clock-format', DEFAULT_CLOCK_FORMAT);
        const showSec = this._getBool('show-seconds', DEFAULT_SHOW_SECONDS);
        try {
            const pattern = fmt === '12h'
                ? (showSec ? '%I:%M:%S %p' : '%I:%M %p')
                : (showSec ? '%H:%M:%S' : '%H:%M');
            const out = GLib.DateTime.new_now_local().format(pattern);
            if (out) return out;
        } catch (_e) {
            // Repli JS sûr
        }
        const d = new Date();
        let h = d.getHours();
        const m = String(d.getMinutes()).padStart(2, '0');
        const s = String(d.getSeconds()).padStart(2, '0');
        if (fmt === '12h') {
            const suf = h >= 12 ? ' PM' : ' AM';
            h = h % 12 || 12;
            return h + ':' + m + (showSec ? ':' + s : '') + suf;
        }
        return String(h).padStart(2, '0') + ':' + m + (showSec ? ':' + s : '');
    }

    _startMainLoop() {
        const id = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
            if (this._compactClock)
                this._compactClock.set_text(this._formatNow());

            if (this._isPlaying && this._trackLengthUs > 0) {
                this._trackPositionUs = Math.min(
                    this._trackLengthUs,
                    this._trackPositionUs + 1_000_000
                );
                this._updateMediaProgress();
            }

            if (this._timerRunning && this._timerRemainingSec > 0) {
                this._timerRemainingSec -= 1;
                this._updateTimerUi();
                if (this._timerRemainingSec === 0) {
                    this._timerRunning = false;
                    this._updateTimerUi();
                    Main.notify('Îlot — Minuteur terminé', 'Votre décompte est arrivé à échéance.');
                }
            }

            return GLib.SOURCE_CONTINUE;
        });
        this._timers.push(id);
    }

    _startWaveLoop() {
        const id = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 140, () => {
            const animEnabled = this._getBool('animate-equalizer', DEFAULT_ANIMATE_EQ);

            // Onde musicale harmonique fluide en temps réel pendant la lecture MPRIS
            if (this._isPlaying && animEnabled) {
                this._wavePhase += 0.58;
                const animateHarmonic = (bars, maxH) => {
                    if (!bars) return;
                    const len = bars.length;
                    for (let i = 0; i < len; i++) {
                        const s1 = Math.sin(this._wavePhase + i * 0.92);
                        const s2 = Math.sin(this._wavePhase * 1.65 - i * 1.35);
                        const norm = Math.max(0, Math.min(1, 0.5 + 0.34 * s1 + 0.22 * s2));
                        const targetH = Math.max(4, Math.round(4 + norm * (maxH - 4)));
                        bars[i].ease({
                            height: targetH,
                            duration: 135,
                            mode: Clutter.AnimationMode.EASE_IN_OUT_SINE,
                        });
                    }
                };
                if (this._expanded && this._activeTab === 'media')
                    animateHarmonic(this._waveBars, 23);
                else if (!this._expanded)
                    animateHarmonic(this._compactWaveBars, 13);
            }

            // Veille vivante calme (lentille optique + onde ambiante douce) quand rien ne joue
            this._idleTick = (this._idleTick + 1) % 2;
            if (!this._expanded && !this._isPlaying && !this._timerRunning && this._idleTick === 0) {
                const idleMode = this._getString('idle-content', DEFAULT_IDLE_CONTENT);
                if (idleMode === 'ambient' || idleMode === 'dot') {
                    this._idlePhase += 0.34;
                    if (this._idleLens) this._idleLens.queue_repaint();
                }
                if (idleMode === 'ambient' || idleMode === 'wave') {
                    const targetBars = idleMode === 'wave' ? this._idleCenterWaveBars : this._idleWaveBars;
                    if (targetBars) {
                        for (let i = 0; i < targetBars.length; i++) {
                            const wave = 0.5 + 0.5 * Math.sin(this._idlePhase + i * 0.72);
                            const h = Math.round(4 + wave * 10);
                            targetBars[i].ease({
                                height: h,
                                opacity: Math.round(135 + wave * 115),
                                duration: 260,
                                mode: Clutter.AnimationMode.EASE_IN_OUT_SINE,
                            });
                        }
                    }
                }
            }

            return GLib.SOURCE_CONTINUE;
        });
        this._timers.push(id);
    }

    _getClockActors() {
        const dateMenu = Main.panel.statusArea?.dateMenu;
        if (!dateMenu) return [];
        const actors = [];
        if (dateMenu.container) actors.push(dateMenu.container);
        if (dateMenu !== dateMenu.container && typeof dateMenu.hide === 'function')
            actors.push(dateMenu);
        if (dateMenu._clockDisplay && typeof dateMenu._clockDisplay.hide === 'function')
            actors.push(dateMenu._clockDisplay);
        return actors;
    }

    _watchClockContainer() {
        const actors = this._getClockActors();
        if (actors.length === 0) return;

        for (const [actor, id] of this._clockVisSignals) {
            try {
                actor.disconnect(id);
            } catch (_e) {
                // Ignore
            }
        }
        this._clockVisSignals = [];

        if (this._clockOriginalStates.length === 0) {
            this._clockOriginalStates = actors.map(actor => [actor, actor.visible]);
            this._originalClockVisible = actors[0].visible;
        }

        for (const actor of actors) {
            try {
                const id = actor.connect('notify::visible', () => {
                    if (this._applyingClockVis) return;
                    if (this._getBool('hide-default-clock', DEFAULT_HIDE_CLOCK) && actor.visible)
                        this._syncClockVisibility();
                });
                this._clockVisSignals.push([actor, id]);
            } catch (_e) {
                // Ignore
            }
        }
    }

    _syncClockVisibility() {
        const actors = this._getClockActors();
        if (actors.length === 0) return;
        if (this._clockOriginalStates.length === 0) {
            this._clockOriginalStates = actors.map(actor => [actor, actor.visible]);
            this._originalClockVisible = actors[0].visible;
        }
        const hideDefault = this._getBool('hide-default-clock', DEFAULT_HIDE_CLOCK);
        this._applyingClockVis = true;
        try {
            if (hideDefault) {
                for (const actor of actors) {
                    actor.hide();
                    actor.visible = false;
                }
            } else {
                for (const [actor, origVisible] of this._clockOriginalStates) {
                    try {
                        actor.visible = origVisible;
                    } catch (_e) {
                        // Ignore
                    }
                }
            }
        } finally {
            this._applyingClockVis = false;
        }
    }

    _clearNotifTimer() {
        if (this._notifTimerId) {
            GLib.Source.remove(this._notifTimerId);
            this._notifTimerId = null;
        }
    }

    _initNotificationListener() {
        if (!Main.messageTray) return;
        try {
            const existing = Main.messageTray.getSources?.() || [];
            for (const src of existing)
                this._watchNotificationSource(src);

            this._traySignals.push(
                Main.messageTray.connect('source-added', (_tray, source) => {
                    this._watchNotificationSource(source);
                })
            );
            this._traySignals.push(
                Main.messageTray.connect('source-removed', (_tray, source) => {
                    this._unwatchNotificationSource(source);
                })
            );
        } catch (_e) {
            // API MessageTray indisponible
        }
    }

    _watchNotificationSource(source) {
        if (!source || this._notifSources.has(source)) return;
        try {
            const addedId = source.connect('notification-added', (_src, notification) => {
                this._onNotificationAdded(source, notification);
            });
            const destroyId = source.connect('destroy', () => {
                this._unwatchNotificationSource(source);
            });
            this._notifSources.set(source, [addedId, destroyId]);
        } catch (_e) {
            // Source non compatible
        }
    }

    _unwatchNotificationSource(source) {
        const ids = this._notifSources.get(source);
        if (!ids) return;
        for (const id of ids) {
            try {
                source.disconnect(id);
            } catch (_e) {
                // Déjà détruit
            }
        }
        this._notifSources.delete(source);
    }

    _onNotificationAdded(source, notification) {
        if (!this._getBool('enable-notifications', DEFAULT_ENABLE_NOTIFICATIONS)) return;
        const app = String(source?.title || 'Système');
        const title = String(notification?.title || app);
        if (title.startsWith('Îlot —')) return;
        const body = String(notification?.body || notification?.bannerBodyText || '');

        this._activeNotif = { app, title, body };
        this._notifUnread = true;
        this._notifBannerActive = true;
        this._updateNotifUi();
        this._clearNotifTimer();

        if (this._expanded) {
            this._setActiveTab('notification');
        } else {
            this._syncCompactContent();
            this._reposition(true);
        }

        this._notifTimerId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 6, () => {
            this._notifTimerId = null;
            this._notifBannerActive = false;
            if (!this._expanded) {
                this._syncCompactContent();
                this._reposition(true);
            }
            return GLib.SOURCE_REMOVE;
        });
    }

    _updateNotifUi() {
        if (!this._activeNotif) return;
        if (this._notifAppLabel) this._notifAppLabel.set_text(this._activeNotif.app);
        if (this._notifTitleLabel) this._notifTitleLabel.set_text(this._activeNotif.title);
        if (this._notifBodyLabel) {
            this._notifBodyLabel.set_text(this._activeNotif.body || 'Nouvelle alerte reçue.');
        }
    }

    _clearNotification() {
        this._clearNotifTimer();
        this._notifUnread = false;
        this._notifBannerActive = false;
        this._activeNotif = null;
        this._syncCompactContent();
        if (this._expanded) {
            const fallbackTab = this._pickInitialTab();
            this._setActiveTab(fallbackTab);
        } else {
            this._reposition(true);
        }
    }

    _discoverMprisPlayer() {
        try {
            Gio.DBus.session.call(
                'org.freedesktop.DBus',
                '/org/freedesktop/DBus',
                'org.freedesktop.DBus',
                'ListNames',
                null,
                null,
                Gio.DBusCallFlags.NONE,
                -1,
                null,
                (conn, res) => {
                    try {
                        const result = conn.call_finish(res);
                        const [names] = result.deep_unpack();
                        const player = names.find(n => n.startsWith('org.mpris.MediaPlayer2.'));
                        if (player) {
                            this._mprisBusName = player;
                            this._readMprisState(player);
                        } else {
                            this._mprisBusName = null;
                            this._isPlaying = false;
                            this._setMediaFallback();
                        }
                    } catch (_e) {
                        this._setMediaFallback();
                    }
                }
            );
        } catch (_e) {
            this._setMediaFallback();
        }
    }

    _readMprisState(busName) {
        try {
            const proxy = Gio.DBusProxy.new_for_bus_sync(
                Gio.BusType.SESSION,
                Gio.DBusProxyFlags.NONE,
                null,
                busName,
                '/org/mpris/MediaPlayer2',
                'org.freedesktop.DBus.Properties',
                null
            );

            const statusVar = proxy.call_sync(
                'Get',
                GLib.Variant.new('(ss)', ['org.mpris.MediaPlayer2.Player', 'PlaybackStatus']),
                Gio.DBusCallFlags.NONE,
                -1,
                null
            );
            const status = statusVar.get_child_value(0).get_variant().unpack?.() || 'Stopped';
            this._isPlaying = status === 'Playing';

            const metaVar = proxy.call_sync(
                'Get',
                GLib.Variant.new('(ss)', ['org.mpris.MediaPlayer2.Player', 'Metadata']),
                Gio.DBusCallFlags.NONE,
                -1,
                null
            );
            const map = metaVar.get_child_value(0).get_variant().deep_unpack();
            const title = map['xesam:title']?.unpack?.() || 'Lecture en cours';
            const artists = map['xesam:artist']?.deep_unpack?.();
            const artist = Array.isArray(artists) && artists.length > 0 ? artists[0] : 'MPRIS';
            const lengthUs = Number(map['mpris:length']?.unpack?.() || 0);
            const artUrl = map['mpris:artUrl']?.unpack?.() || '';

            let posUs = 0;
            try {
                const posVar = proxy.call_sync(
                    'Get',
                    GLib.Variant.new('(ss)', ['org.mpris.MediaPlayer2.Player', 'Position']),
                    Gio.DBusCallFlags.NONE,
                    -1,
                    null
                );
                posUs = Number(posVar.get_child_value(0).get_variant().unpack?.() || 0);
            } catch (_e) {
                posUs = 0;
            }

            this._trackTitle = title;
            this._trackLengthUs = lengthUs;
            this._trackPositionUs = posUs;

            if (this._mediaTitle) this._mediaTitle.set_text(title);
            if (this._mediaArtist) this._mediaArtist.set_text(artist);
            if (this._playIcon) {
                this._playIcon.icon_name = this._isPlaying
                    ? 'media-playback-pause-symbolic'
                    : 'media-playback-start-symbolic';
            }

            this._updateMediaProgress();
            this._loadAlbumArt(artUrl);
            this._syncCompactContent();
        } catch (_e) {
            this._setMediaFallback();
        }
    }

    _updateMediaProgress() {
        const curSec = Math.floor(this._trackPositionUs / 1_000_000);
        const totSec = Math.floor(this._trackLengthUs / 1_000_000);
        const remSec = Math.max(0, totSec - curSec);
        if (this._elapsedLabel) this._elapsedLabel.set_text(this._formatAppleTime(curSec));
        if (this._remainingLabel) this._remainingLabel.set_text('-' + this._formatAppleTime(remSec));
        this._progressRatio = totSec > 0 ? Math.max(0, Math.min(1, curSec / totSec)) : 0;
        if (this._progressBar) this._progressBar.queue_repaint();
    }

    _loadAlbumArt(artUrl) {
        if (!artUrl || artUrl === this._currentArtUrl) return;
        this._currentArtUrl = artUrl;

        const applyUri = uri => {
            const css = 'background-image: url("' + uri.replace(/"/g, '') + '");';
            if (this._albumArt) {
                this._albumArt.set_child(null);
                this._albumArt.set_style(css);
            }
            if (this._compactArt) {
                this._compactArt.set_child(null);
                this._compactArt.set_style(css);
            }
        };

        if (artUrl.startsWith('file://')) {
            applyUri(artUrl);
            return;
        }

        if (artUrl.startsWith('http://') || artUrl.startsWith('https://')) {
            try {
                const src = Gio.File.new_for_uri(artUrl);
                const dst = Gio.File.new_for_path(this._coverTmpPath);
                src.copy_async(
                    dst,
                    Gio.FileCopyFlags.OVERWRITE,
                    GLib.PRIORITY_LOW,
                    null,
                    null,
                    (file, res) => {
                        try {
                            file.copy_finish(res);
                            applyUri('file://' + this._coverTmpPath);
                        } catch (_e) {
                            // Conserve l'icône par défaut
                        }
                    }
                );
            } catch (_e) {
                // Conserve l'icône par défaut
            }
        }
    }

    _setMediaFallback() {
        this._trackTitle = '';
        this._trackLengthUs = 0;
        this._trackPositionUs = 0;
        this._progressRatio = 0;
        if (this._mediaTitle) this._mediaTitle.set_text('Aucun média');
        if (this._mediaArtist) this._mediaArtist.set_text('Lancez Spotify, Firefox ou VLC');
        if (this._playIcon) this._playIcon.icon_name = 'media-playback-start-symbolic';
        if (this._elapsedLabel) this._elapsedLabel.set_text('0:00');
        if (this._remainingLabel) this._remainingLabel.set_text('-0:00');
        if (this._progressBar) this._progressBar.queue_repaint();
        this._syncCompactContent();
    }

    _sendMprisCommand(method) {
        if (!this._mprisBusName) return;
        try {
            Gio.DBus.session.call(
                this._mprisBusName,
                '/org/mpris/MediaPlayer2',
                'org.mpris.MediaPlayer2.Player',
                method,
                null,
                null,
                Gio.DBusCallFlags.NONE,
                -1,
                null,
                null
            );
            const refreshId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 250, () => {
                this._oneShotTimers = this._oneShotTimers.filter(id => id !== refreshId);
                if (this._mprisBusName)
                    this._readMprisState(this._mprisBusName);
                return GLib.SOURCE_REMOVE;
            });
            this._oneShotTimers.push(refreshId);
        } catch (_e) {
            // Aucun lecteur MPRIS disponible
        }
    }

    disable() {
        this._clearHoverTimer();
        this._stopPointerWatch();
        this._clearNotifTimer();

        for (const id of this._timers)
            GLib.Source.remove(id);
        this._timers = [];

        for (const id of this._oneShotTimers)
            GLib.Source.remove(id);
        this._oneShotTimers = [];

        for (const [actor, id] of this._signals) {
            try {
                actor.disconnect(id);
            } catch (_e) {
                // Déjà détruit
            }
        }
        this._signals = [];

        if (Main.messageTray && this._traySignals) {
            for (const id of this._traySignals) {
                try {
                    Main.messageTray.disconnect(id);
                } catch (_e) {
                    // Déjà détruit
                }
            }
        }
        this._traySignals = [];

        if (this._notifSources) {
            for (const source of Array.from(this._notifSources.keys()))
                this._unwatchNotificationSource(source);
            this._notifSources.clear();
        }

        if (this._monitorsChangedId) {
            Main.layoutManager.disconnect(this._monitorsChangedId);
            this._monitorsChangedId = null;
        }
        if (this._panelHeightChangedId && Main.layoutManager.panelBox) {
            try {
                Main.layoutManager.panelBox.disconnect(this._panelHeightChangedId);
            } catch (_e) {
                // Ignore
            }
            this._panelHeightChangedId = null;
        }
        if (this._settingsChangedId && this._settings) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
        }

        if (this._clockVisSignals) {
            for (const [actor, id] of this._clockVisSignals) {
                try {
                    actor.disconnect(id);
                } catch (_e) {
                    // Ignore
                }
            }
            this._clockVisSignals = [];
        }
        if (this._clockOriginalStates && this._clockOriginalStates.length > 0) {
            this._applyingClockVis = true;
            try {
                for (const [actor, origVisible] of this._clockOriginalStates) {
                    try {
                        actor.visible = origVisible;
                    } catch (_e) {
                        // Ignore
                    }
                }
            } finally {
                this._applyingClockVis = false;
            }
            this._clockOriginalStates = [];
        }

        if (this._root) {
            try {
                Main.layoutManager.removeChrome(this._root);
            } catch (_e) {
                // Déjà retiré
            }
            this._root.destroy();
            this._root = null;
        }
        this._capsule = null;
        this._drawer = null;
        this._compactTrigger = null;
        this._progressBar = null;
        this._idleLens = null;
        this._settings = null;
    }
}
`;
}

export function generatePrefsJs(): string {
  return `// Préférences GTK4 / Libadwaita pour Îlot v11 (Fedora GNOME Extensions)

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class IlotPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        // ── Page 1 : Apparence ────────────────────────────────────────────
        const appearancePage = new Adw.PreferencesPage({
            title: 'Apparence',
            icon_name: 'preferences-desktop-display-symbolic',
        });
        window.add(appearancePage);

        const geometryGroup = new Adw.PreferencesGroup({
            title: 'Géométrie de l\\'îlot',
            description: 'Ajustez les dimensions (largeur compacte dès 50 px) et l\\'alignement.',
        });
        appearancePage.add(geometryGroup);

        const bindSpin = (group, key, title, lower, upper, step) => {
            const row = new Adw.SpinRow({
                title,
                adjustment: new Gtk.Adjustment({ lower, upper, step_increment: step }),
            });
            settings.bind(key, row, 'value', Gio.SettingsBindFlags.DEFAULT);
            group.add(row);
        };

        bindSpin(geometryGroup, 'compact-width', 'Largeur compacte (px)', 50, 280, 2);
        bindSpin(geometryGroup, 'compact-height', 'Hauteur compacte (px)', 26, 44, 1);
        bindSpin(geometryGroup, 'expanded-width', 'Largeur déployée (px)', 360, 480, 4);
        bindSpin(geometryGroup, 'ear-size', 'Courbure des oreilles (px)', 0, 18, 1);
        bindSpin(geometryGroup, 'horizontal-offset', 'Décalage horizontal (px)', -300, 300, 5);
        bindSpin(geometryGroup, 'animation-duration', 'Durée d\\'animation (ms)', 180, 700, 20);

        // ── Page 2 : Comportement ─────────────────────────────────────────
        const behaviorPage = new Adw.PreferencesPage({
            title: 'Comportement',
            icon_name: 'preferences-system-symbolic',
        });
        window.add(behaviorPage);

        const interactGroup = new Adw.PreferencesGroup({
            title: 'Veille, interactions et horloge',
        });
        behaviorPage.add(interactGroup);

        const idleValues = ['ambient', 'wave', 'dot', 'clock', 'minimal'];
        const idleLabels = ['Présence vivante (lentille + onde)', 'Onde douce', 'Orbe lumineux', 'Horloge', 'Minimal (noir pur)'];
        const idleRow = new Adw.ComboRow({
            title: 'Contenu au repos',
            subtitle: 'Affichage captivant lorsqu\\'aucune activité n\\'est en cours.',
            model: Gtk.StringList.new(idleLabels),
        });
        const currentIdle = settings.get_string('idle-content');
        idleRow.selected = Math.max(0, idleValues.indexOf(currentIdle));
        idleRow.connect('notify::selected', () => {
            const val = idleValues[idleRow.selected] ?? 'ambient';
            settings.set_string('idle-content', val);
        });
        interactGroup.add(idleRow);

        const bindToggle = (group, key, title, subtitle) => {
            const row = new Adw.SwitchRow({ title, subtitle });
            settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
            group.add(row);
        };

        bindToggle(interactGroup, 'expand-on-hover', 'Ouvrir au survol', 'Déplie l\\'îlot lorsque le curseur passe dessus.');
        bindSpin(interactGroup, 'hover-delay-ms', 'Délai au survol (ms)', 0, 500, 20);
        bindSpin(interactGroup, 'auto-collapse-sec', 'Fermeture auto (s, 0 = rapide)', 0, 15, 1);
        bindToggle(interactGroup, 'hide-default-clock', 'Masquer l\\'horloge GNOME', 'Recommandé quand l\\'îlot est centré : évite que la date et l\\'heure dépassent derrière.');
        bindToggle(interactGroup, 'show-seconds', 'Afficher les secondes', 'Ajoute les secondes à l\\'horloge.');
        bindToggle(interactGroup, 'compact-show-title', 'Titre média compact', 'Affiche le nom du morceau en mode replié.');
        bindToggle(interactGroup, 'animate-equalizer', 'Onde audio animée', 'Animation harmonique des 6 barres audio MPRIS.');

        // ── Page 3 : Modules ──────────────────────────────────────────────
        const modulesPage = new Adw.PreferencesPage({
            title: 'Modules',
            icon_name: 'application-x-addon-symbolic',
        });
        window.add(modulesPage);

        const modulesGroup = new Adw.PreferencesGroup({
            title: 'Modules actifs',
        });
        modulesPage.add(modulesGroup);

        bindToggle(modulesGroup, 'enable-media', 'Lecteur média MPRIS', 'Spotify, Firefox, VLC, Rhythmbox');
        bindToggle(modulesGroup, 'enable-timer', 'Minuteur rapide', 'Anneau ambre et alerte GNOME');
        bindToggle(modulesGroup, 'enable-notifications', 'Notifications en direct', 'Signale les notifications GNOME entrantes dans l\\'îlot');
    }
}
`;
}

export function generateInstallScript(rawConfig?: IslandConfig): string {
  const hideClock = rawConfig ? sanitizeConfig(rawConfig).hideClockOnBar : true;
  return `#!/usr/bin/env bash
set -euo pipefail

UUID="${EXTENSION_UUID}"
TARGET_DIR="\${HOME}/.local/share/gnome-shell/extensions/\${UUID}"
SCRIPT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"

echo "Installation de Îlot v11 (\${UUID})..."
if command -v gnome-shell >/dev/null 2>&1; then
  echo "Version détectée : $(gnome-shell --version)"
else
  echo "Erreur : gnome-shell est introuvable sur ce système."
  exit 1
fi

if ! command -v glib-compile-schemas >/dev/null 2>&1; then
  echo "Installation requise : sudo dnf install -y glib2-devel"
  exit 1
fi

rm -rf "\${TARGET_DIR}"
mkdir -p "\${TARGET_DIR}/schemas"
cp "\${SCRIPT_DIR}/metadata.json" "\${TARGET_DIR}/"
cp "\${SCRIPT_DIR}/extension.js" "\${TARGET_DIR}/"
cp "\${SCRIPT_DIR}/prefs.js" "\${TARGET_DIR}/"
cp "\${SCRIPT_DIR}/stylesheet.css" "\${TARGET_DIR}/"
cp "\${SCRIPT_DIR}/schemas/${EXTENSION_SCHEMA_ID}.gschema.xml" "\${TARGET_DIR}/schemas/"

echo "Compilation des schémas GSettings..."
glib-compile-schemas "\${TARGET_DIR}/schemas"

if command -v gsettings >/dev/null 2>&1; then
  gsettings --schemadir "\${TARGET_DIR}/schemas" set ${EXTENSION_SCHEMA_ID} hide-default-clock ${hideClock} || true
fi

echo "Activation de l'extension..."
if command -v gnome-extensions >/dev/null 2>&1; then
  gnome-extensions enable "\${UUID}" || true
fi

echo ""
echo "Installation terminée dans : \${TARGET_DIR}"
echo "Astuce police style Apple : sudo dnf install -y rsms-inter-fonts"
if [ "\${XDG_SESSION_TYPE:-}" = "wayland" ]; then
  echo "Sur Fedora Wayland : déconnectez-vous puis reconnectez-vous pour charger Îlot v11."
  echo "Vérification après reconnexion : gnome-extensions info \${UUID}"
else
  echo "Sur X11 : appuyez sur Alt+F2, tapez 'r', puis Entrée."
fi
`;
}

export function generateUninstallScript(): string {
  return `#!/usr/bin/env bash
set -euo pipefail

UUID="${EXTENSION_UUID}"
TARGET_DIR="\${HOME}/.local/share/gnome-shell/extensions/\${UUID}"

if command -v gnome-extensions >/dev/null 2>&1; then
  gnome-extensions disable "\${UUID}" || true
fi

rm -rf "\${TARGET_DIR}"
echo "Îlot (\${UUID}) a été désinstallé."
`;
}

export function generateAllExtensionFiles(config: IslandConfig): GeneratedFile[] {
  return [
    {
      path: 'extension.js',
      filename: 'extension.js',
      language: 'javascript',
      description: 'Cœur ESM v11 : horloge GNOME masquée par défaut (dateMenu + _clockDisplay), hauteur calée sur la barre, notifications en direct et barres audio espacées.',
      content: generateExtensionJs(config),
    },
    {
      path: 'stylesheet.css',
      filename: 'stylesheet.css',
      language: 'css',
      description: 'Feuille de style Apple v11 (hauteur exacte sans dépassement, squircle 36 px, notifications, veille vivante, zéro box-shadow).',
      content: generateStylesheetCss(config),
    },
    {
      path: 'metadata.json',
      filename: 'metadata.json',
      language: 'json',
      description: 'Manifeste GNOME Shell 45 à 50 (Fedora 39 à 44) — v11.',
      content: generateMetadataJson(config),
    },
    {
      path: 'prefs.js',
      filename: 'prefs.js',
      language: 'javascript',
      description: 'Fenêtre de préférences native GTK4 / Libadwaita v11 (horloge, veille, notifications, largeurs 50–280 / 360–480 px).',
      content: generatePrefsJs(),
    },
    {
      path: `schemas/${EXTENSION_SCHEMA_ID}.gschema.xml`,
      filename: `${EXTENSION_SCHEMA_ID}.gschema.xml`,
      language: 'xml',
      description: 'Schéma GSettings v11 (horloge masquée par défaut, veille vivante, Média, Minuteur & Notifications).',
      content: generateGSchemaXml(config),
    },
    {
      path: 'install.sh',
      filename: 'install.sh',
      language: 'bash',
      description: 'Script d’installation propre v11 (applique le masquage d’horloge lors d’une mise à jour).',
      content: generateInstallScript(config),
    },
    {
      path: 'uninstall.sh',
      filename: 'uninstall.sh',
      language: 'bash',
      description: 'Script de désinstallation propre.',
      content: generateUninstallScript(),
    },
  ];
}

export function getFedoraInstallCommand(): string {
  return `rm -rf /tmp/ilot && mkdir -p /tmp/ilot && unzip -o ~/Téléchargements/${EXTENSION_UUID}.zip -d /tmp/ilot && bash /tmp/ilot/install.sh`;
}
