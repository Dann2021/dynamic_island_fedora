// Îlot v15 — Dynamic Island fidèle au design Apple pour GNOME Shell 50
// UUID : ilot@fedora-desktop · Compatible GNOME 45–51 (Wayland & X11)
// Musique pure (pochette + ondes), compagnons réactifs (nuit/soleil/survol),
// Tux, nuage, sablier, plante Focus, horloge binaire, progression du jour et alerte batterie intelligente.

import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Pango from 'gi://Pango';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as DND from 'resource:///org/gnome/shell/ui/dnd.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Activities} from './activities.js';
import {LockPill} from './lock.js';

const ANIM_MODE = Clutter.AnimationMode.EASE_OUT_BACK;
const IS_NOTCH_MODE = true;
const EAR_SIZE = 12;
const SURFACE_RGB = [0, 0, 0];
const ACCENT_RGB = [0.039, 0.518, 1];
const DEFAULT_WIDTH = 152;
const DEFAULT_EXPANDED_WIDTH = 400;
const DEFAULT_HEIGHT = 30;
const DEFAULT_INNER_HEIGHT = 26;
const DEFAULT_HORIZONTAL_OFFSET = 0;
const DEFAULT_DURATION_MS = 420;
const DEFAULT_HOVER_DELAY_MS = 80;
const DEFAULT_AUTO_COLLAPSE_SEC = 0;
const TOP_OFFSET = 0;
const DEFAULT_EXPAND_ON_HOVER = true;
const DEFAULT_HIDE_CLOCK = true;
const DEFAULT_HIDE_FULLSCREEN = true;
const DEFAULT_IDLE_CONTENT = 'cat';
const DEFAULT_IDLE_LAYOUT = 'edges';
const DEFAULT_CLOCK_FORMAT = '24h';
const DEFAULT_SHOW_SECONDS = false;
const DEFAULT_COMPACT_SHOW_TITLE = false;
const DEFAULT_MEDIA_INDICATOR = 'equalizer';
const DEFAULT_ANIMATE_EQ = true;
const DEFAULT_TIMER_MIN = 5;
const DEFAULT_ENABLE_NOTIFICATIONS = true;
const DEFAULT_ENABLE_OSD = true;
const DEFAULT_ENABLE_SHELF = true;
const DEFAULT_ADAPTIVE_COLOR = true;
const DEFAULT_PRIVACY_BT = true;
const DEFAULT_LIVE_ACTIVITIES = true;
const ENABLED_TABS = ["media","timer"];
const MAX_NOTIF_HISTORY = 5;
const MAX_SHELF_ITEMS = 8;
const KAOMOJI_MAP = {
    smile: '(•‿•)',
    bear: '(ᵔᴥᵔ)',
    calm: '(˘︶˘)',
    wink: '(•̀ᴗ•́)و',
    music: '(♪‿♪)',
    sleep: '(– ‿ –)',
};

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
        this._destroyed = false;
        this._originalClockVisible = null;
        this._clockOriginalStates = [];
        this._clockVisSignals = [];
        this._clockVisSignalId = null;
        this._centerBoxChildId = null;
        this._applyingClockVis = false;
        this._panelHeightChangedId = null;
        this._iconSignals = [];
        this._leftEar = null;
        this._rightEar = null;
        this._wavePhase = 0;
        this._idlePhase = 0;
        this._idleTick = 0;

        // État Média (MPRIS) & couleur adaptative
        this._mprisBusName = null;
        this._isPlaying = false;
        this._trackTitle = '';
        this._trackId = '';
        this._trackLengthUs = 0;
        this._trackPositionUs = 0;
        this._progressRatio = 0;
        this._currentArtUrl = '';
        this._albumRgb = null;
        this._coverTmpPath = GLib.build_filenamev([GLib.get_tmp_dir(), 'ilot-cover.img']);

        // État Minuteur & cycle Pomodoro (4 sessions Focus / Pause)
        this._timerDurationSec = this._getInt('default-timer-min', DEFAULT_TIMER_MIN) * 60;
        this._timerRemainingSec = this._timerDurationSec;
        this._timerRunning = false;
        this._pomoMode = 'focus';
        this._pomoSession = 1;
        this._pomoCompletedCount = 0;
        this._compactHovered = false;

        // État Notifications GNOME en direct (pile de 5)
        this._notifTimerId = null;
        this._notifSources = new Map();
        this._traySignals = [];
        this._notifHistory = [];
        this._notifIndex = 0;
        this._activeNotif = null;
        this._notifBannerActive = false;
        this._notifUnread = false;

        // État OSD Volume / Luminosité
        this._osdTimerId = null;
        this._osdActive = false;
        this._osdIcon = 'audio-volume-high-symbolic';
        this._osdLevel = 0;
        this._origOsdShow = null;
        this._origOsdShowOne = null;

        // État Confidentialité micro / caméra & Bluetooth
        this._micActive = false;
        this._camActive = false;
        this._btSubId = null;
        this._toastTimerId = null;
        this._toastActive = false;
        this._toastKind = 'bt';
        this._toastIcon = 'audio-headphones-symbolic';
        this._toastLabel = '';
        this._toastSub = '';

        // État Activités en direct (Capture écran + Batterie UPower)
        this._screencastActive = false;
        this._screencastSec = 0;
        this._screencastSignalId = null;
        this._upowerProxy = null;
        this._upowerSignalId = null;
        this._lastBatteryState = -1;
        this._lowBatteryAlerted = false;
        this._highBatteryAlerted = false;

        // État Étagère de fichiers (AirDrop / DropZone)
        this._shelfPath = GLib.build_filenamev([GLib.get_user_cache_dir(), 'ilot-shelf.json']);
        this._shelfItems = this._loadShelf();

        this._buildUi();

        Main.layoutManager.addTopChrome(this._root, {
            affectsStruts: false,
            trackFullscreen: this._getBool('hide-fullscreen', DEFAULT_HIDE_FULLSCREEN),
        });

        const parent = this._root.get_parent();
        if (parent && Main.layoutManager.panelBox?.get_parent?.() === parent)
            parent.set_child_above_sibling(this._root, Main.layoutManager.panelBox);

        this._watchClockContainer();
        this._syncClockVisibility();
        const postEnableClockId = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
            this._oneShotTimers = this._oneShotTimers.filter(id => id !== postEnableClockId);
            if (this._destroyed) return GLib.SOURCE_REMOVE;
            this._watchClockContainer();
            this._syncClockVisibility();
            this._syncCompactContent();
            this._reposition(false);
            return GLib.SOURCE_REMOVE;
        });
        this._oneShotTimers.push(postEnableClockId);
        // Re-vérification tardive si d'autres extensions (ex: Classic/apps-menu) réaffichent l'horloge
        const lateClockId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1200, () => {
            this._oneShotTimers = this._oneShotTimers.filter(id => id !== lateClockId);
            if (this._destroyed) return GLib.SOURCE_REMOVE;
            this._watchClockContainer();
            this._syncClockVisibility();
            this._syncCompactContent();
            this._reposition(false);
            return GLib.SOURCE_REMOVE;
        });
        this._oneShotTimers.push(lateClockId);

        this._setActiveTab(this._activeTab);
        this._syncCompactContent();
        this._reposition(false);
        this._root.show();
        this._refreshInputRegion();

        this._startMainLoop();
        this._startWaveLoop();
        this._discoverMprisPlayer();
        this._initNotificationListener();
        this._initOsdWrapper();
        this._initBluetoothListener();
        this._initLiveActivities();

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
                this._applyAdaptiveColors();
                this._syncClockVisibility();
                this._syncCompactContent();
                this._reposition(false);
                this._refreshInputRegion();
            });
        }
        this._availableIcons = this._scanLocalIcons();
        this._remoteHandles = [];
        this._bubbleClickId = null;
        this._prevCpu = null;
        this._modernizeIcons(this._root);
        this._activities = new Activities(this);
        this._lockPill = new LockPill(this);
        this._signals.push([Main.sessionMode,
            Main.sessionMode.connect('updated', () => {
                this._syncPanel();
                this._watchClockContainer();
                this._syncClockVisibility();
                this._reposition(false);
            })]);
        this._reposition(false);
        this._watchScreen();
        this._applyAdaptiveColors();
    }

    _pickInitialTab() {
        const pref = this._getString('default-tab', 'media');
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
            if (w <= 0 || h <= 0) {
                cr.$dispose();
                return;
            }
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

    _buildIdleLens(size = 20) {
        const lens = new St.DrawingArea({
            style_class: 'ilot-idle-lens',
            width: size + 44,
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
            const phase = this._idlePhase || 0;
            const pulse = 0.5 + 0.5 * Math.sin(phase);
            const mode = this._getString('idle-content', DEFAULT_IDLE_CONTENT);
            const adaptive = this._albumRgb && this._getBool('enable-adaptive-color', DEFAULT_ADAPTIVE_COLOR);
            const haloRgb = adaptive ? this._albumRgb : ACCENT_RGB;
            const blink = Math.sin(phase * 0.45) > 0.96 ? 0.15 : 1.0;

            const reactive = this._getBool('reactive-companions', true);
            const now = new Date();
            const hour = now.getHours();
            const isNight = reactive && (hour >= 22 || hour < 7 || this._isQuietHours());
            const isDaySun = reactive && !isNight && hour >= 9 && hour < 18;
            const isHover = reactive && Boolean(this._compactHovered);

            const drawZzz = (zx, zy) => {
                cr.setSourceRGBA(0.75, 0.85, 1.0, 0.6 + 0.35 * pulse);
                cr.setLineWidth(1.0);
                // Petit z
                cr.moveTo(zx, zy);
                cr.lineTo(zx + 3.2, zy);
                cr.lineTo(zx, zy + 3.2);
                cr.lineTo(zx + 3.2, zy + 3.2);
                cr.stroke();
                // Grand Z décalé
                const drift = Math.sin(phase * 0.9) * 1.1;
                cr.moveTo(zx + 4.5, zy - 3.8 + drift);
                cr.lineTo(zx + 8.3, zy - 3.8 + drift);
                cr.lineTo(zx + 4.5, zy - 0.1 + drift);
                cr.lineTo(zx + 8.3, zy - 0.1 + drift);
                cr.stroke();
            };

            const drawShades = (sx, sy, span) => {
                cr.setSourceRGBA(0.05, 0.06, 0.08, 0.96);
                cr.rectangle(sx - span - 2.6, sy - 1.5, 4.8, 3.1);
                cr.rectangle(sx + span - 2.2, sy - 1.5, 4.8, 3.1);
                cr.fill();
                cr.setLineWidth(1.0);
                cr.moveTo(sx - span + 2.0, sy - 0.4);
                cr.lineTo(sx + span - 2.0, sy - 0.4);
                cr.stroke();
                cr.setSourceRGBA(1, 1, 1, 0.35);
                cr.moveTo(sx - span - 1.5, sy - 0.8);
                cr.lineTo(sx - span - 0.2, sy + 0.6);
                cr.stroke();
            };

            const drawHeadphonesBadge = () => {
                if (!reactive || !this._isPlaying) return;
                cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.95);
                cr.setLineWidth(1.2);
                cr.arc(w - 6, cy + 1, 3.2, Math.PI, 0);
                cr.stroke();
                cr.rectangle(w - 9.8, cy + 1, 1.8, 3.2);
                cr.rectangle(w - 4.0, cy + 1, 1.8, 3.2);
                cr.fill();
            };

            if (mode === 'cat') {
                // Chat réactif (nuit zZ / soleil lunettes / survol clin d'œil)
                cr.setSourceRGBA(0.96, 0.96, 0.98, 0.94);
                cr.moveTo(cx - 10, cy - 1);
                cr.lineTo(cx - 11, cy - 8);
                cr.lineTo(cx - 4, cy - 5);
                cr.closePath();
                cr.fill();
                cr.moveTo(cx + 10, cy - 1);
                cr.lineTo(cx + 11, cy - 8);
                cr.lineTo(cx + 4, cy - 5);
                cr.closePath();
                cr.fill();
                cr.arc(cx, cy + 1, 8.2, 0, Math.PI * 2);
                cr.fill();
                if (isHover) {
                    cr.setSourceRGBA(1, 0.52, 0.68, 0.45);
                    cr.arc(cx - 5.2, cy + 2.5, 1.6, 0, Math.PI * 2);
                    cr.arc(cx + 5.2, cy + 2.5, 1.6, 0, Math.PI * 2);
                    cr.fill();
                }
                if (isDaySun && !isHover) {
                    drawShades(cx, cy + 0.3, 3.4);
                } else if (isNight && !isHover) {
                    cr.setSourceRGBA(0.1, 0.1, 0.14, 0.95);
                    cr.setLineWidth(1.1);
                    cr.arc(cx - 3.2, cy + 0.8, 1.5, Math.PI * 0.15, Math.PI * 0.85);
                    cr.stroke();
                    cr.arc(cx + 3.2, cy + 0.8, 1.5, Math.PI * 0.15, Math.PI * 0.85);
                    cr.stroke();
                    drawZzz(cx + 9.5, cy - 2.5);
                } else {
                    cr.setSourceRGBA(0, 0, 0, 0.95);
                    cr.save();
                    cr.translate(cx - 3.2, cy + 0.5);
                    cr.scale(1, blink);
                    cr.arc(0, 0, 1.35, 0, Math.PI * 2);
                    cr.fill();
                    cr.restore();
                    if (isHover) {
                        cr.setLineWidth(1.2);
                        cr.moveTo(cx + 1.8, cy + 0.6);
                        cr.lineTo(cx + 4.6, cy + 0.2);
                        cr.stroke();
                    } else {
                        cr.save();
                        cr.translate(cx + 3.2, cy + 0.5);
                        cr.scale(1, blink);
                        cr.arc(0, 0, 1.35, 0, Math.PI * 2);
                        cr.fill();
                        cr.restore();
                    }
                }
                cr.setSourceRGBA(1, 0.55, 0.68, 0.9);
                cr.arc(cx, cy + 3.1, 1.05, 0, Math.PI * 2);
                cr.fill();
                drawHeadphonesBadge();
            } else if (mode === 'eyes') {
                const lookX = Math.sin(phase * 0.55) * 1.8;
                const lookY = Math.cos(phase * 0.35) * 0.9;
                for (const dx of [-6.5, 6.5]) {
                    cr.save();
                    cr.translate(cx + dx, cy);
                    cr.scale(1, isHover && dx > 0 ? 0.22 : blink);
                    cr.setSourceRGBA(0.97, 0.97, 0.99, 0.95);
                    cr.arc(0, 0, 4.6, 0, Math.PI * 2);
                    cr.fill();
                    cr.setSourceRGBA(0.06, 0.06, 0.08, 1);
                    cr.arc(lookX, lookY, 2.2, 0, Math.PI * 2);
                    cr.fill();
                    cr.setSourceRGBA(1, 1, 1, 0.85);
                    cr.arc(lookX - 0.8, lookY - 0.8, 0.7, 0, Math.PI * 2);
                    cr.fill();
                    cr.restore();
                }
                drawHeadphonesBadge();
            } else if (mode === 'mochi') {
                const bounce = Math.sin(phase * 1.1) * (isNight ? 0.6 : 1.4);
                const sx = 1 + Math.sin(phase * 1.1) * (isNight ? 0.03 : 0.06);
                const sy = 1 - Math.sin(phase * 1.1) * (isNight ? 0.02 : 0.05);
                cr.save();
                cr.translate(cx, cy + 0.5 + bounce);
                cr.scale(sx, sy);
                cr.setSourceRGBA(0.98, 0.94, 0.9, 0.95);
                cr.arc(0, 0, 7.6, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(1, 0.55, 0.65, isHover ? 0.72 : 0.45);
                cr.arc(-4.2, 1.4, isHover ? 1.9 : 1.6, 0, Math.PI * 2);
                cr.arc(4.2, 1.4, isHover ? 1.9 : 1.6, 0, Math.PI * 2);
                cr.fill();
                if (isDaySun && !isHover) {
                    drawShades(0, -1.0, 2.8);
                } else if (isNight && !isHover) {
                    cr.setSourceRGBA(0.12, 0.12, 0.14, 0.95);
                    cr.setLineWidth(1.0);
                    cr.moveTo(-3.9, -0.8);
                    cr.lineTo(-1.3, -0.8);
                    cr.moveTo(1.3, -0.8);
                    cr.lineTo(3.9, -0.8);
                    cr.stroke();
                } else {
                    cr.setSourceRGBA(0.12, 0.12, 0.14, 0.95);
                    cr.arc(-2.6, -0.8, 1.1, 0, Math.PI * 2);
                    cr.fill();
                    if (isHover) {
                        cr.setLineWidth(1.1);
                        cr.moveTo(1.5, -0.7);
                        cr.lineTo(3.8, -1.0);
                        cr.stroke();
                    } else {
                        cr.arc(2.6, -0.8, 1.1, 0, Math.PI * 2);
                        cr.fill();
                    }
                }
                cr.restore();
                if (isNight && !isHover) drawZzz(cx + 8.5, cy - 2.8);
                drawHeadphonesBadge();
            } else if (mode === 'tux') {
                // Pingouin Tux minimaliste qui cligne et bascule doucement
                const tilt = Math.sin(phase * 0.95) * (isHover ? 0.18 : 0.09);
                cr.save();
                cr.translate(cx, cy + 0.5);
                cr.rotate(tilt);
                // Pieds orange
                cr.setSourceRGBA(1.0, 0.62, 0.04, 0.95);
                cr.arc(-3.6, 6.2, 1.9, 0, Math.PI * 2);
                cr.arc(3.6, 6.2, 1.9, 0, Math.PI * 2);
                cr.fill();
                // Corps
                cr.setSourceRGBA(0.16, 0.18, 0.22, 0.98);
                cr.arc(0, 1.5, 6.5, 0, Math.PI * 2);
                cr.fill();
                cr.arc(0, -3.5, 4.6, 0, Math.PI * 2);
                cr.fill();
                // Ventre blanc
                cr.setSourceRGBA(0.97, 0.97, 0.99, 0.96);
                cr.arc(0, 2.0, 4.4, 0, Math.PI * 2);
                cr.fill();
                // Yeux
                cr.setSourceRGBA(1, 1, 1, 0.96);
                cr.save();
                cr.translate(-1.8, -4.1);
                cr.scale(1, blink);
                cr.arc(0, 0, 1.35, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(0.05, 0.05, 0.08, 1);
                cr.arc(0.2, 0, 0.7, 0, Math.PI * 2);
                cr.fill();
                cr.restore();
                cr.setSourceRGBA(1, 1, 1, 0.96);
                cr.save();
                cr.translate(1.8, -4.1);
                cr.scale(1, isHover ? 0.2 : blink);
                cr.arc(0, 0, 1.35, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(0.05, 0.05, 0.08, 1);
                cr.arc(-0.2, 0, 0.7, 0, Math.PI * 2);
                cr.fill();
                cr.restore();
                // Bec orange
                cr.setSourceRGBA(1.0, 0.62, 0.04, 0.98);
                cr.moveTo(-2.1, -2.0);
                cr.lineTo(2.1, -2.0);
                cr.lineTo(0, -0.3);
                cr.closePath();
                cr.fill();
                cr.restore();
                drawHeadphonesBadge();
            } else if (mode === 'cloud') {
                // Nuage flottant avec soleil discret le jour (lune la nuit)
                const drift = Math.sin(phase * 0.65) * 2.2;
                if (isNight) {
                    cr.setSourceRGBA(0.85, 0.9, 1.0, 0.85);
                    cr.arc(cx + 6.5, cy - 2.6, 3.6, 0, Math.PI * 2);
                    cr.fill();
                    cr.setSourceRGBA(0, 0, 0, 1);
                    cr.arc(cx + 8.0, cy - 3.4, 3.1, 0, Math.PI * 2);
                    cr.fill();
                } else {
                    cr.setSourceRGBA(1.0, 0.76, 0.14, 0.92);
                    cr.arc(cx + 6.2, cy - 2.5, 3.6, 0, Math.PI * 2);
                    cr.fill();
                }
                cr.save();
                cr.translate(drift, 0);
                cr.setSourceRGBA(0.95, 0.97, 1.0, 0.96);
                cr.arc(cx - 5.2, cy + 2.0, 3.8, 0, Math.PI * 2);
                cr.arc(cx - 0.5, cy - 0.4, 5.0, 0, Math.PI * 2);
                cr.arc(cx + 4.8, cy + 2.0, 3.6, 0, Math.PI * 2);
                cr.rectangle(cx - 5.4, cy + 1.8, 10.4, 4.0);
                cr.fill();
                cr.restore();
                drawHeadphonesBadge();
            } else if (mode === 'hourglass') {
                // Sablier zen qui s'écoule puis se retourne doucement
                const cycle = (phase * 0.16) % 1.0;
                const flip = cycle > 0.9 ? ((cycle - 0.9) / 0.1) * Math.PI : 0;
                const progress = Math.min(1, cycle / 0.9);
                cr.save();
                cr.translate(cx, cy);
                cr.rotate(flip);
                // Verre haut/bas
                cr.setLineWidth(1.2);
                cr.setSourceRGBA(0.92, 0.94, 0.98, 0.78);
                cr.moveTo(-4.8, -6.4);
                cr.lineTo(4.8, -6.4);
                cr.lineTo(0.8, 0);
                cr.lineTo(4.8, 6.4);
                cr.lineTo(-4.8, 6.4);
                cr.lineTo(-0.8, 0);
                cr.closePath();
                cr.stroke();
                // Sable haut (diminue)
                const topH = Math.max(0.4, (1 - progress) * 5.0);
                cr.setSourceRGBA(1.0, 0.68, 0.2, 0.92);
                cr.moveTo(-topH * 0.78, -topH);
                cr.lineTo(topH * 0.78, -topH);
                cr.lineTo(0, -0.5);
                cr.closePath();
                cr.fill();
                // Sable bas (augmente)
                const botH = Math.max(0.5, progress * 5.0);
                cr.moveTo(-4.0, 5.8);
                cr.lineTo(4.0, 5.8);
                cr.lineTo(0, 5.8 - botH);
                cr.closePath();
                cr.fill();
                // Filet de sable
                if (progress < 0.98) {
                    cr.setLineWidth(0.9);
                    cr.moveTo(0, -0.3);
                    cr.lineTo(0, 5.8 - botH);
                    cr.stroke();
                }
                cr.restore();
            } else if (mode === 'plant') {
                // Mini-plante qui pousse avec les sessions Focus terminées (0..4)
                const stage = Math.min(4, (this._pomoCompletedCount || 0) % 5);
                const sway = Math.sin(phase * 0.9) * (stage >= 2 ? 0.08 : 0.03);
                // Pot
                cr.setSourceRGBA(0.84, 0.45, 0.28, 0.95);
                cr.moveTo(cx - 4.2, cy + 2.4);
                cr.lineTo(cx + 4.2, cy + 2.4);
                cr.lineTo(cx + 3.0, cy + 7.2);
                cr.lineTo(cx - 3.0, cy + 7.2);
                cr.closePath();
                cr.fill();
                // Rebord du pot
                cr.setSourceRGBA(0.92, 0.54, 0.36, 0.96);
                cr.rectangle(cx - 4.8, cy + 1.4, 9.6, 1.4);
                cr.fill();
                // Plante selon stade
                cr.save();
                cr.translate(cx, cy + 1.5);
                cr.rotate(sway);
                if (stage === 0) {
                    cr.setSourceRGBA(0.68, 0.52, 0.28, 0.95);
                    cr.arc(0, -0.8, 1.5, 0, Math.PI * 2);
                    cr.fill();
                } else {
                    const stemH = stage === 1 ? 3.8 : stage === 2 ? 5.6 : stage === 3 ? 7.2 : 8.2;
                    cr.setLineWidth(1.4);
                    cr.setSourceRGBA(0.19, 0.82, 0.35, 0.95);
                    cr.moveTo(0, 0);
                    cr.lineTo(0, -stemH);
                    cr.stroke();
                    // Feuilles basses
                    cr.arc(-2.6, -stemH * 0.65, 2.0, 0, Math.PI * 2);
                    cr.arc(2.6, -stemH * 0.65, 2.0, 0, Math.PI * 2);
                    cr.fill();
                    if (stage >= 3) {
                        cr.setSourceRGBA(0.32, 0.9, 0.45, 0.92);
                        cr.arc(-2.0, -stemH * 0.95, 1.6, 0, Math.PI * 2);
                        cr.arc(2.0, -stemH * 0.95, 1.6, 0, Math.PI * 2);
                        cr.fill();
                    }
                    if (stage >= 4) {
                        cr.setSourceRGBA(1.0, 0.45, 0.68, 0.96);
                        cr.arc(0, -stemH - 1.4, 2.2, 0, Math.PI * 2);
                        cr.fill();
                        cr.setSourceRGBA(1.0, 0.88, 0.22, 0.98);
                        cr.arc(0, -stemH - 1.4, 0.9, 0, Math.PI * 2);
                        cr.fill();
                    }
                }
                cr.restore();
            } else if (mode === 'binary-clock') {
                // Horloge binaire (4 colonnes : H1 H2 M1 M2)
                const hh = now.getHours();
                const mm = now.getMinutes();
                const cols = [
                    [Math.floor(hh / 10), 2],
                    [hh % 10, 4],
                    [Math.floor(mm / 10), 3],
                    [mm % 10, 4],
                ];
                const colGap = 7.5;
                const startX = cx - colGap * 1.5;
                for (let c = 0; c < cols.length; c++) {
                    const [val, bits] = cols[c];
                    const x = startX + c * colGap;
                    for (let b = 0; b < bits; b++) {
                        const on = (val >> b) & 1;
                        const y = cy + 5.2 - b * 3.4;
                        if (on)
                            cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.98);
                        else
                            cr.setSourceRGBA(1, 1, 1, 0.18);
                        cr.arc(x, y, on ? 1.35 : 1.15, 0, Math.PI * 2);
                        cr.fill();
                    }
                }
            } else if (mode === 'day-progress') {
                // Barre de progression de la journée (00:00 -> 24:00)
                const frac = (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400;
                const barW = Math.min(w - 14, 42);
                const barH = 4;
                const x0 = cx - barW / 2;
                const y0 = cy - barH / 2;
                cr.setSourceRGBA(1, 1, 1, 0.18);
                cr.rectangle(x0, y0, barW, barH);
                cr.fill();
                cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.95);
                cr.rectangle(x0, y0, Math.max(2, barW * frac), barH);
                cr.fill();
                cr.setSourceRGBA(1, 1, 1, 0.92);
                cr.arc(x0 + Math.max(2, barW * frac), cy, 2.2, 0, Math.PI * 2);
                cr.fill();
            } else if (mode === 'orbit') {
                cr.setLineWidth(1);
                cr.setSourceRGBA(1, 1, 1, 0.22);
                cr.arc(cx, cy, 7.4, 0, Math.PI * 2);
                cr.stroke();
                cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.95);
                cr.arc(cx, cy, 3.0, 0, Math.PI * 2);
                cr.fill();
                const ox = cx + Math.cos(phase * 1.3) * 7.4;
                const oy = cy + Math.sin(phase * 1.3) * 7.4;
                cr.setSourceRGBA(1, 1, 1, 0.95);
                cr.arc(ox, oy, 1.8, 0, Math.PI * 2);
                cr.fill();
            } else if (mode === 'pulse') {
                const r = 4.2 + pulse * 3.8;
                cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.2 + (1 - pulse) * 0.25);
                cr.arc(cx, cy, r + 2, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.9);
                cr.arc(cx, cy, 3.4 + pulse * 1.2, 0, Math.PI * 2);
                cr.fill();
            } else if (mode === 'aurora') {
                const rx = 18;
                const shift = Math.sin(phase * 0.8) * 4;
                cr.setSourceRGBA(0.04, 0.52, 1.0, 0.55);
                cr.arc(cx - 6 + shift, cy, 5.2, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(0.75, 0.35, 0.95, 0.5);
                cr.arc(cx + shift * 0.3, cy, 5.4, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(0.19, 0.82, 0.35, 0.45);
                cr.arc(cx + 6 - shift, cy, Math.min(5.0, rx * 0.3), 0, Math.PI * 2);
                cr.fill();
            } else {
                // Lentille optique MacBook Pro (ambient / dot)
                const baseR = Math.min(cx, cy, 8);
                cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.18 + pulse * 0.24);
                cr.arc(cx, cy, baseR, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(0.055, 0.067, 0.094, 1);
                cr.arc(cx, cy, Math.max(2, baseR - 1.5), 0, Math.PI * 2);
                cr.fill();
                cr.setLineWidth(1);
                cr.setSourceRGBA(1, 1, 1, 0.16);
                cr.arc(cx, cy, Math.max(2, baseR - 1.5), 0, Math.PI * 2);
                cr.stroke();
                const coreR = Math.max(2.2, (baseR - 4.0) * (0.86 + pulse * 0.22));
                cr.setSourceRGBA(haloRgb[0], haloRgb[1], haloRgb[2], 0.78 + pulse * 0.22);
                cr.arc(cx, cy, coreR, 0, Math.PI * 2);
                cr.fill();
                cr.setSourceRGBA(0.92, 0.96, 1.0, 0.65 + pulse * 0.25);
                cr.arc(cx - coreR * 0.28, cy - coreR * 0.28, Math.max(0.8, coreR * 0.34), 0, Math.PI * 2);
                cr.fill();
            }

            cr.$dispose();
        });
        return lens;
    }

    _buildIdleWave(count = 5) {
        const box = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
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
            orientation: Clutter.Orientation.HORIZONTAL,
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
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-root',
            y_align: Clutter.ActorAlign.START,
            reactive: true,
        });

        const earSize = this._getInt('ear-size', EAR_SIZE);
        if (IS_NOTCH_MODE && earSize > 0) {
            this._leftEar = this._createNotchEar(true);
            this._root.add_child(this._leftEar);
        }

        this._capsule = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-capsule',
            y_align: Clutter.ActorAlign.START,
            reactive: true,
            track_hover: true,
            width: this._getInt('compact-width', DEFAULT_WIDTH),
        });
        this._root.add_child(this._capsule);

        if (IS_NOTCH_MODE && earSize > 0) {
            this._rightEar = this._createNotchEar(false);
            this._root.add_child(this._rightEar);
        }

        // ── Rangée compacte encapsulée dans un St.Button dédié ───────────
        this._compactRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-compact-row',
            y_align: Clutter.ActorAlign.CENTER,
            x_align: Clutter.ActorAlign.FILL,
            x_expand: true,
            height: this._getCompactInnerHeight(),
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

        // Éléments compacts v12 : OSD volume/luminosité, enregistrement, toast Bluetooth/batterie, points confidentialité
        this._compactOsdIcon = new St.Icon({
            icon_name: 'audio-volume-high-symbolic',
            icon_size: 13,
            style_class: 'ilot-compact-osd-icon',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactOsdBar = new St.DrawingArea({
            style_class: 'ilot-osd-bar',
            width: 84,
            height: 10,
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactOsdBar.connect('repaint', area => {
            const cr = area.get_context();
            const [w, h] = area.get_surface_size();
            const barH = 5;
            const r = barH / 2;
            const cy = h / 2;
            const lvl = Math.max(0, Math.min(1, this._osdLevel || 0));
            cr.setLineCap(1);
            cr.setLineWidth(barH);
            cr.setSourceRGBA(1, 1, 1, 0.22);
            cr.moveTo(r, cy);
            cr.lineTo(Math.max(r, w - r), cy);
            cr.stroke();
            if (lvl > 0.01) {
                cr.setSourceRGBA(0.96, 0.96, 0.97, 0.98);
                cr.moveTo(r, cy);
                cr.lineTo(Math.max(r, Math.min(w - r, w * lvl - r)), cy);
                cr.stroke();
            }
            cr.$dispose();
        });
        this._compactOsdLabel = new St.Label({
            text: '',
            style_class: 'ilot-compact-osd-label',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });

        this._compactRecDot = new St.Widget({
            style_class: 'ilot-rec-dot',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactRecLabel = new St.Label({
            text: '00:00',
            style_class: 'ilot-compact-rec-label',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });

        this._compactToastIcon = new St.Icon({
            icon_name: 'audio-headphones-symbolic',
            icon_size: 13,
            style_class: 'ilot-toast-icon-bt',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactToastLabel = new St.Label({
            text: '',
            style_class: 'ilot-toast-label',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._compactToastLabel.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        this._compactToastSub = new St.Label({
            text: '',
            style_class: 'ilot-toast-sub',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });

        this._privacyMicDot = new St.Widget({
            style_class: 'ilot-privacy-dot-mic',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });
        this._privacyCamDot = new St.Widget({
            style_class: 'ilot-privacy-dot-cam',
            y_align: Clutter.ActorAlign.CENTER,
            visible: false,
        });

        this._compactRow.add_child(this._compactOsdIcon);
        this._compactRow.add_child(this._compactOsdBar);
        this._compactRow.add_child(this._compactOsdLabel);
        this._compactRow.add_child(this._compactToastIcon);
        this._compactRow.add_child(this._compactToastLabel);
        this._compactRow.add_child(this._compactToastSub);
        this._compactRow.add_child(this._compactRecDot);
        this._compactRow.add_child(this._compactNotifIcon);
        this._compactRow.add_child(this._compactNotifLabel);
        this._compactRow.add_child(this._idleLens);
        this._compactRow.add_child(this._compactClock);
        this._compactRow.add_child(this._compactTimer);
        this._compactRow.add_child(this._compactSpacer);
        this._compactRow.add_child(this._idleWaveBox);
        this._compactRow.add_child(this._idleCenterWaveBox);
        this._compactRow.add_child(this._compactArt);
        this._mediaSpacer = new St.Widget({x_expand: true, visible: false});
        this._compactRow.add_child(this._mediaSpacer);
        this._compactRow.add_child(this._compactTitle);
        this._compactRow.add_child(this._compactRecLabel);
        this._compactRow.add_child(this._compactWaveBox);
        this._compactRow.add_child(this._privacyMicDot);
        this._compactRow.add_child(this._privacyCamDot);
        this._compactRow.add_child(this._compactNotifDot);

        this._compactTrigger = new St.Button({
            style_class: 'ilot-compact-trigger',
            reactive: true,
            track_hover: true,
            can_focus: true,
            x_expand: true,
            x_align: Clutter.ActorAlign.FILL,
            y_align: Clutter.ActorAlign.CENTER,
            height: this._getCompactHeight(),
            child: this._compactRow,
        });
        this._signals.push([
            this._compactTrigger,
            this._compactTrigger.connect('clicked', () => {
                const action = this._getString('left-click-action', 'expand');
                if (action === 'play-pause' && this._mprisBusName && this._trackTitle) {
                    this._sendMprisCommand('PlayPause');
                    return;
                }
                if (action === 'timer' && this._views.timer) {
                    this._setActiveTab('timer');
                    this._setExpanded(true);
                    return;
                }
                if (action === 'hub' && this._views.calendar) {
                    this._setActiveTab('calendar');
                    this._setExpanded(true);
                    return;
                }
                this._pickView();
                this._setExpanded(true);
            }),
        ]);
        this._signals.push([
            this._compactTrigger,
            this._compactTrigger.connect('enter-event', () => {
                this._compactHovered = true;
                if (this._idleLens) this._idleLens.queue_repaint();
                return Clutter.EVENT_PROPAGATE;
            }),
        ]);
        this._signals.push([
            this._compactTrigger,
            this._compactTrigger.connect('leave-event', () => {
                this._compactHovered = false;
                if (this._idleLens) this._idleLens.queue_repaint();
                return Clutter.EVENT_PROPAGATE;
            }),
        ]);
        this._capsule.add_child(this._compactTrigger);

        // Barre optionnelle très fine (2 px) de progression de la journée au repos
        this._dayProgressStrip = new St.DrawingArea({
            height: 2,
            x_expand: true,
            visible: false,
            reactive: false,
        });
        this._dayProgressStrip.connect('repaint', area => {
            const cr = area.get_context();
            const [w, h] = area.get_surface_size();
            if (w <= 0 || h <= 0) {
                cr.$dispose();
                return;
            }
            const d = new Date();
            const frac = (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) / 86400;
            cr.setSourceRGBA(1, 1, 1, 0.12);
            cr.rectangle(0, 0, w, h);
            cr.fill();
            const rgb = this._albumRgb && this._getBool('enable-adaptive-color', DEFAULT_ADAPTIVE_COLOR)
                ? this._albumRgb
                : ACCENT_RGB;
            cr.setSourceRGBA(rgb[0], rgb[1], rgb[2], 0.9);
            cr.rectangle(0, 0, Math.max(2, w * frac), h);
            cr.fill();
            cr.$dispose();
        });
        this._capsule.add_child(this._dayProgressStrip);

        this._signals.push([
            this._capsule,
            this._capsule.connect('button-press-event', (_a, event) => {
                if (event.get_button() !== 3) return Clutter.EVENT_PROPAGATE;
                const action = this._getString('right-click-action', 'hub');
                const targetTab = action === 'shelf' ? 'shelf'
                    : action === 'timer' ? 'timer'
                        : 'calendar';
                this._setActiveTab(targetTab);
                this._setExpanded(true);
                return Clutter.EVENT_STOP;
            }),
        ]);

        // Support glisser-déposer (Nautilus URIs) vers l'étagère de fichiers
        this._capsule._delegate = {
            handleDragOver: (_source, actor, _x, _y, _time) => {
                if (!this._getBool('enable-shelf', DEFAULT_ENABLE_SHELF))
                    return DND.DragMotionResult.NO_DROP;
                const uris = this._extractUrisFromDrop(_source, actor);
                if (uris.length > 0) {
                    this._capsule.add_style_class_name('ilot-capsule-drop');
                    return DND.DragMotionResult.COPY_DROP;
                }
                return DND.DragMotionResult.NO_DROP;
            },
            acceptDrop: (source, actor, _x, _y, _time) => {
                this._capsule.remove_style_class_name('ilot-capsule-drop');
                if (!this._getBool('enable-shelf', DEFAULT_ENABLE_SHELF))
                    return false;
                const uris = this._extractUrisFromDrop(source, actor);
                if (uris.length === 0) return false;
                for (const uri of uris)
                    this._addShelfItem(uri);
                this._setActiveTab('shelf');
                this._setExpanded(true);
                return true;
            },
        };

        // Molette de souris sur l'îlot pour régler le volume système (wpctl)
        this._signals.push([
            this._capsule,
            this._capsule.connect('scroll-event', (_actor, event) => {
                const side = event.get_scroll_direction();
                if (this._getBool('swipe-tracks', true) && this._mprisBusName &&
                    (side === Clutter.ScrollDirection.LEFT || side === Clutter.ScrollDirection.RIGHT)) {
                    const now = GLib.get_monotonic_time();
                    if (now - (this._lastSwipe || 0) > 600000) {
                        this._lastSwipe = now;
                        Gio.DBus.session.call(this._mprisBusName, '/org/mpris/MediaPlayer2',
                            'org.mpris.MediaPlayer2.Player',
                            side === Clutter.ScrollDirection.LEFT ? 'Next' : 'Previous',
                            null, null, Gio.DBusCallFlags.NONE, -1, null, null);
                    }
                    return Clutter.EVENT_STOP;
                }
                const scrollAction = this._getString('scroll-action', 'volume');
                if (scrollAction === 'none')
                    return Clutter.EVENT_PROPAGATE;
                const dir = event.get_scroll_direction();
                if (scrollAction === 'track' && this._mprisBusName) {
                    if (dir === Clutter.ScrollDirection.UP) {
                        this._sendMprisCommand('Previous');
                        return Clutter.EVENT_STOP;
                    }
                    if (dir === Clutter.ScrollDirection.DOWN) {
                        this._sendMprisCommand('Next');
                        return Clutter.EVENT_STOP;
                    }
                }
                if (!this._getBool('enable-osd', DEFAULT_ENABLE_OSD))
                    return Clutter.EVENT_PROPAGATE;
                if (dir === Clutter.ScrollDirection.UP) {
                    this._adjustVolume(true);
                    return Clutter.EVENT_STOP;
                }
                if (dir === Clutter.ScrollDirection.DOWN) {
                    this._adjustVolume(false);
                    return Clutter.EVENT_STOP;
                }
                return Clutter.EVENT_PROPAGATE;
            }),
        ]);

        // ── Contenu déplié pur Apple — ZERO barre d'onglets en haut ─────
        this._drawer = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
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
        this._views.shelf = this._buildShelfView();
        this._drawer.add_child(this._views.shelf);
        this._views.calendar = this._buildCalendarView();
        this._drawer.add_child(this._views.calendar);

        // Ouverture au survol via notify::hover
        this._signals.push([
            this._capsule,
            this._capsule.connect('notify::hover', () => {
                if (this._capsule.hover && !this._expanded && this._getBool('expand-on-hover', DEFAULT_EXPAND_ON_HOVER)) {
                    this._clearHoverTimer();
                    const delay = this._getInt('hover-delay-ms', DEFAULT_HOVER_DELAY_MS);
                    if (delay <= 0) {
                        { this._pickView(); this._setExpanded(true); }
                    } else {
                        this._hoverTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, delay, () => {
                            this._hoverTimerId = null;
                            if (this._capsule?.hover && !this._expanded)
                                { this._pickView(); this._setExpanded(true); }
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
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-view',
            x_expand: true,
        });

        // Ligne 1 : pochette 52px · titre/artiste · onde audio 6 barres centrée
        const topRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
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
            orientation: Clutter.Orientation.VERTICAL,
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
            orientation: Clutter.Orientation.HORIZONTAL,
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
            height: 14,
            reactive: true,
        });
        this._signals.push([
            this._progressBar,
            this._progressBar.connect('button-press-event', (area, event) => {
                if (this._trackLengthUs <= 0) return Clutter.EVENT_PROPAGATE;
                try {
                    const [ex] = event.get_coords();
                    const [ax] = area.get_transformed_position();
                    const [aw] = area.get_transformed_size();
                    if (aw > 0) {
                        const ratio = Math.max(0, Math.min(1, (ex - ax) / aw));
                        this._seekToRatio(ratio);
                        return Clutter.EVENT_STOP;
                    }
                } catch (_e) {
                    // Ignore
                }
                return Clutter.EVENT_PROPAGATE;
            }),
        ]);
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

            // Remplissage teinté subtilement par la pochette si activé
            if (fillW > barH) {
                const adaptive = this._albumRgb && this._getBool('enable-adaptive-color', DEFAULT_ADAPTIVE_COLOR);
                if (adaptive)
                    cr.setSourceRGBA(this._albumRgb[0], this._albumRgb[1], this._albumRgb[2], 0.96);
                else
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
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const leftSpacer = new St.Widget({ x_expand: true });

        const transportCenter = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-transport-center',
            y_align: Clutter.ActorAlign.CENTER,
        });

        const prevBtn = this._makeIconButton('media-skip-backward-symbolic', 26, 'ilot-transport-btn', () => {
            this._outsideTicks = 0;
            this._sendMprisCommand('Previous');
        });
        this._playIcon = new St.Icon({
            icon_name: 'media-playback-start-symbolic',
            icon_size: 34,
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
        const nextBtn = this._makeIconButton('media-skip-forward-symbolic', 26, 'ilot-transport-btn', () => {
            this._outsideTicks = 0;
            this._sendMprisCommand('Next');
        });

        transportCenter.add_child(prevBtn);
        transportCenter.add_child(playBtn);
        transportCenter.add_child(nextBtn);

        const rightSpacer = new St.Widget({ x_expand: true });

        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(transportCenter);
        bottomRow.add_child(rightSpacer);
        view.add_child(bottomRow);

        return view;
    }

    _buildTimerView() {
        const view = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-view',
            x_expand: true,
        });

        const mainRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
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
            orientation: Clutter.Orientation.VERTICAL,
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._timerDigits = new St.Label({
            text: this._formatSeconds(this._timerRemainingSec),
            style_class: 'ilot-timer-digits',
        });
        const pomoRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-pomo-row',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._timerSub = new St.Label({
            text: 'Prêt',
            style_class: 'ilot-timer-sub',
        });
        this._pomoDots = [];
        for (let i = 0; i < 4; i++) {
            const dot = new St.Widget({
                style_class: i === 0 ? 'ilot-pomo-dot ilot-pomo-dot-active' : 'ilot-pomo-dot',
                y_align: Clutter.ActorAlign.CENTER,
            });
            this._pomoDots.push(dot);
            pomoRow.add_child(dot);
        }
        pomoRow.add_child(this._timerSub);
        textCol.add_child(this._timerDigits);
        textCol.add_child(pomoRow);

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
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const closeBtn = this._makeIconButton('window-close-symbolic', 13, 'ilot-subtle-btn', () => {
            this._setExpanded(false);
        });

        const leftSpacer = new St.Widget({ x_expand: true });

        const presetsRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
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

        const pomoToggleBtn = new St.Button({
            label: 'Focus 25m',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._pomoToggleBtn = pomoToggleBtn;
        this._signals.push([
            pomoToggleBtn,
            pomoToggleBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._togglePomodoroMode();
            }),
        ]);

        const toMediaBtn = ENABLED_TABS.includes('media')
            ? this._makeIconButton('audio-x-generic-symbolic', 15, 'ilot-switch-btn', () => {
                this._outsideTicks = 0;
                this._setActiveTab('media');
            })
            : new St.Widget({ width: 30 });

        bottomRow.add_child(closeBtn);
        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(presetsRow);
        bottomRow.add_child(pomoToggleBtn);
        bottomRow.add_child(rightSpacer);
        bottomRow.add_child(toMediaBtn);
        view.add_child(bottomRow);

        this._syncPresetHighlight();
        return view;
    }

    _buildNotifView() {
        const view = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-view',
            x_expand: true,
        });

        const topRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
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
            orientation: Clutter.Orientation.VERTICAL,
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const headerRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-notif-header-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._notifAppLabel = new St.Label({
            text: 'Notification',
            style_class: 'ilot-notif-app',
            x_expand: true,
        });
        this._notifAppLabel.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        this._notifCountLabel = new St.Label({
            text: '0 / 0',
            style_class: 'ilot-notif-count',
            y_align: Clutter.ActorAlign.CENTER,
        });
        headerRow.add_child(this._notifAppLabel);
        headerRow.add_child(this._notifCountLabel);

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

        textCol.add_child(headerRow);
        textCol.add_child(this._notifTitleLabel);
        textCol.add_child(this._notifBodyLabel);

        topRow.add_child(iconBox);
        topRow.add_child(textCol);
        view.add_child(topRow);

        const bottomRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const closeBtn = this._makeIconButton('window-close-symbolic', 13, 'ilot-subtle-btn', () => {
            this._setExpanded(false);
        });

        const prevNotifBtn = this._makeIconButton('go-previous-symbolic', 13, 'ilot-mini-btn', () => {
            this._outsideTicks = 0;
            this._stepNotif(-1);
        });
        const nextNotifBtn = this._makeIconButton('go-next-symbolic', 13, 'ilot-mini-btn', () => {
            this._outsideTicks = 0;
            this._stepNotif(1);
        });

        const leftSpacer = new St.Widget({ x_expand: true });

        const openNotifBtn = new St.Button({
            label: 'Ouvrir',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            openNotifBtn,
            openNotifBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._openCurrentNotification();
            }),
        ]);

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
        bottomRow.add_child(prevNotifBtn);
        bottomRow.add_child(nextNotifBtn);
        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(openNotifBtn);
        bottomRow.add_child(clearBtn);
        bottomRow.add_child(rightSpacer);
        bottomRow.add_child(toMediaBtn);
        view.add_child(bottomRow);

        return view;
    }

    _buildShelfView() {
        const view = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-view',
            x_expand: true,
        });

        this._shelfList = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-shelf-list',
            x_expand: true,
        });
        view.add_child(this._shelfList);

        const bottomRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const closeBtn = this._makeIconButton('window-close-symbolic', 13, 'ilot-subtle-btn', () => {
            this._setExpanded(false);
        });
        const leftSpacer = new St.Widget({ x_expand: true });

        const pasteBtn = new St.Button({
            label: 'Coller',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            pasteBtn,
            pasteBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._pasteToShelf();
            }),
        ]);

        const clearShelfBtn = new St.Button({
            label: 'Vider',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            clearShelfBtn,
            clearShelfBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._shelfItems = [];
                this._saveShelf();
                this._renderShelf();
            }),
        ]);

        const rightSpacer = new St.Widget({ x_expand: true });
        const toMediaBtn = this._makeIconButton('audio-x-generic-symbolic', 15, 'ilot-switch-btn', () => {
            this._outsideTicks = 0;
            this._setActiveTab('media');
        });

        bottomRow.add_child(closeBtn);
        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(pasteBtn);
        bottomRow.add_child(clearShelfBtn);
        bottomRow.add_child(rightSpacer);
        bottomRow.add_child(toMediaBtn);
        view.add_child(bottomRow);

        this._renderShelf();
        return view;
    }

    _buildCalendarView() {
        const view = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-view',
            x_expand: true,
        });

        this._calTimeLabel = new St.Label({
            text: this._formatNow(),
            style_class: 'ilot-cal-time',
        });
        this._calDateLabel = new St.Label({
            text: this._formatFrenchDate(),
            style_class: 'ilot-cal-date',
        });
        view.add_child(this._calTimeLabel);
        view.add_child(this._calDateLabel);

        const actionsRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-actions-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const calBtn = new St.Button({
            label: 'Ouvrir l’agenda GNOME',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            calBtn,
            calBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                try {
                    if (typeof Main.panel.toggleCalendar === 'function')
                        Main.panel.toggleCalendar();
                    else
                        Main.panel.statusArea?.dateMenu?.menu?.toggle?.();
                } catch (_e) {
                    // Ignore
                }
            }),
        ]);

        const micBtn = new St.Button({
            label: 'Micro',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            micBtn,
            micBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._toggleMicMute();
            }),
        ]);

        const stopRecBtn = new St.Button({
            label: 'Stop capture',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
            visible: false,
        });
        this._stopRecBtn = stopRecBtn;
        this._signals.push([
            stopRecBtn,
            stopRecBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                this._stopScreencast();
            }),
        ]);

        const audioBtn = new St.Button({
            label: 'Son',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            audioBtn,
            audioBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                try {
                    Gio.Subprocess.new(['gnome-control-center', 'sound'], Gio.SubprocessFlags.NONE);
                } catch (_e) {
                    // Paramètres audio non disponibles
                }
                this._setExpanded(false);
            }),
        ]);

        const colorBtn = new St.Button({
            label: 'Couleur',
            style_class: 'ilot-preset-btn',
            reactive: true,
            track_hover: true,
            can_focus: true,
        });
        this._signals.push([
            colorBtn,
            colorBtn.connect('clicked', () => {
                this._outsideTicks = 0;
                try {
                    const waveHex = this._getString('wave-color', 'auto');
                    const picked = waveHex === 'auto' ? '#0A84FF' : waveHex;
                    St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, picked);
                    if (this._getBool('enable-color-picker-toast', true))
                        this._showToast('charge', 'object-select-symbolic', 'Copié', picked);
                } catch (_e) {
                    // Presse-papiers indisponible
                }
                this._setExpanded(false);
            }),
        ]);

        actionsRow.add_child(calBtn);
        actionsRow.add_child(micBtn);
        actionsRow.add_child(audioBtn);
        actionsRow.add_child(colorBtn);
        actionsRow.add_child(stopRecBtn);
        view.add_child(actionsRow);

        this._historyBox = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'ilot-history-box',
            x_expand: true,
        });
        view.add_child(this._historyBox);

        const bottomRow = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-bottom-row',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        const closeBtn = this._makeIconButton('window-close-symbolic', 13, 'ilot-subtle-btn', () => {
            this._setExpanded(false);
        });
        const leftSpacer = new St.Widget({ x_expand: true });
        const shelfBtn = this._makeIconButton('folder-download-symbolic', 14, 'ilot-switch-btn', () => {
            this._outsideTicks = 0;
            this._setActiveTab('shelf');
        });
        const toMediaBtn = this._makeIconButton('audio-x-generic-symbolic', 15, 'ilot-switch-btn', () => {
            this._outsideTicks = 0;
            this._setActiveTab('media');
        });
        bottomRow.add_child(closeBtn);
        bottomRow.add_child(leftSpacer);
        bottomRow.add_child(this._makeIconButton('alarm-symbolic', 15, 'ilot-switch-btn', () => {
            this._outsideTicks = 0;
            this._setActiveTab('timer');
        }));
        bottomRow.add_child(shelfBtn);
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
        const resolved = this._views?.[tabId] ? tabId : this._pickInitialTab();
        this._activeTab = resolved;
        for (const [id, view] of Object.entries(this._views)) {
            if (id === resolved) view.show();
            else view.hide();
        }
        tabId = resolved;
        if (tabId === 'media') {
            this._discoverMprisPlayer();
            if (this._progressBar) this._progressBar.queue_repaint();
        }
        if (tabId === 'timer' && this._timerRing) this._timerRing.queue_repaint();
        if (tabId === 'shelf') this._renderShelf();
        if (tabId === 'calendar') {
            if (this._calTimeLabel) this._calTimeLabel.set_text(this._formatNow());
            if (this._calDateLabel) this._calDateLabel.set_text(this._formatFrenchDate());
            if (this._stopRecBtn) this._stopRecBtn.visible = this._screencastActive;
            if (this._historyBox) {
                this._historyBox.destroy_all_children();
                const items = (this._activities?.getHistory?.() ?? []).slice(0, 3);
                for (const item of items) {
                    const row = new St.BoxLayout({
                        orientation: Clutter.Orientation.HORIZONTAL,
                        style_class: 'ilot-history-row',
                        x_expand: true,
                    });
                    const lbl = new St.Label({
                        text: item.sub ? `${item.title} · ${item.sub}` : item.title,
                        style_class: 'ilot-history-title',
                        x_expand: true,
                    });
                    const tm = new St.Label({
                        text: item.time || '',
                        style_class: 'ilot-history-time',
                    });
                    row.add_child(lbl);
                    row.add_child(tm);
                    this._historyBox.add_child(row);
                }
            }
        }
    }

    _isNative() {
        return this._getBool('native-mode', true);
    }

    _sanitizeBarColor(val) {
        if (val === '#0B0B0D' || val === 'rgba(0,0,0,0.86)' || val === '#000000')
            return val;
        return /^#[0-9a-fA-F]{6}$/.test(String(val || '')) ? String(val) : '#000000';
    }

    // Barre noire en mode intégré, mise à jour live de la couleur et restauration propre à la désactivation
    _syncPanel(on = this._isNative() && !Main.sessionMode.isLocked) {
        if (!Main.panel) return;
        if (on) {
            if (this._panelStyle === undefined)
                this._panelStyle = Main.panel.get_style();
            const bg = this._sanitizeBarColor(this._getString('bar-color', '#000000'));
            Main.panel.set_style(`background-color: ${bg};`);
        } else if (this._panelStyle !== undefined) {
            Main.panel.set_style(this._panelStyle);
            this._panelStyle = undefined;
        }
    }

    _isQuietHours() {
        if (!this._getBool('quiet-hours-enabled', false)) return false;
        try {
            const start = this._getString('quiet-hours-start', '22:00');
            const end = this._getString('quiet-hours-end', '07:00');
            const [sh, sm] = start.split(':').map(Number);
            const [eh, em] = end.split(':').map(Number);
            const d = new Date();
            const nowMin = d.getHours() * 60 + d.getMinutes();
            const sMin = sh * 60 + sm;
            const eMin = eh * 60 + em;
            if (sMin === eMin) return false;
            return sMin < eMin ? (nowMin >= sMin && nowMin < eMin) : (nowMin >= sMin || nowMin < eMin);
        } catch (_e) {
            return false;
        }
    }

    _getCompactHeight() {
        const bar = Main.layoutManager.panelBox?.height || 0;
        const desired = this._getInt('compact-height', DEFAULT_HEIGHT);
        if (this._isNative() && bar >= 24) {
            return Math.min(Math.max(desired, bar), bar);
        }
        if (bar >= 24) {
            return IS_NOTCH_MODE
                ? Math.min(desired, bar)
                : Math.min(desired, Math.max(22, bar - 4));
        }
        return desired;
    }

    _getCompactInnerHeight() {
        const outerH = this._getCompactHeight();
        const rawInner = this._getInt('compact-inner-height', DEFAULT_INNER_HEIGHT);
        return Math.max(16, Math.min(outerH, rawInner));
    }

    _syncCompactContent() {
        this._mediaSpacer?.hide();
        if (!this._compactTrigger || !this._capsule) return;
        const compactWidth = this._getInt('compact-width', DEFAULT_WIDTH);
        const compactHeight = this._getCompactHeight();
        const hasMedia = this._mprisBusName !== null && this._trackTitle !== '';
        const showStrip = !this._expanded && !hasMedia && this._getBool('day-progress-bar', false);
        const maxInner = showStrip ? Math.max(16, compactHeight - 2) : compactHeight;
        const innerHeight = Math.max(16, Math.min(maxInner, this._getCompactInnerHeight()));
        this._compactTrigger.set_height(maxInner);
        this._compactRow.set_height(innerHeight);
        this._compactTrigger.x_align = Clutter.ActorAlign.FILL;

        if (this._idleWaveBox) {
            const waveMaxH = Math.max(8, Math.min(18, innerHeight - 6));
            this._idleWaveBox.set_height(waveMaxH);
        }
        if (this._idleCenterWaveBox) {
            const waveMaxH = Math.max(8, Math.min(18, innerHeight - 6));
            this._idleCenterWaveBox.set_height(waveMaxH);
        }

        if (compactWidth < 84) {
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

        const idleMode = this._getString('idle-content', DEFAULT_IDLE_CONTENT);
        const idleEdges = this._getString('idle-layout', DEFAULT_IDLE_LAYOUT) !== 'center';
        const mediaInd = this._getString('media-indicator', DEFAULT_MEDIA_INDICATOR);
        const showTitle = this._getBool('compact-show-title', DEFAULT_COMPACT_SHOW_TITLE);
        const showPrivacy = this._getBool('enable-privacy-bt', DEFAULT_PRIVACY_BT);
        let showingMedia = false;

        this._compactOsdIcon.hide();
        this._compactOsdBar.hide();
        this._compactOsdLabel.hide();
        this._compactToastIcon.hide();
        this._compactToastLabel.hide();
        this._compactToastSub.hide();
        this._compactRecDot.hide();
        this._compactRecLabel.hide();
        this._compactNotifIcon.hide();
        this._compactNotifLabel.hide();
        this._compactNotifDot.hide();
        this._privacyMicDot.hide();
        this._privacyCamDot.hide();
        this._idleLens.hide();
        this._compactSpacer.hide();
        this._idleWaveBox.hide();
        this._idleCenterWaveBox.hide();
        this._compactArt.hide();
        this._compactTitle.hide();
        this._compactClock.hide();
        this._compactTimer.hide();
        this._compactWaveBox.hide();

        if (this._osdActive) {
            this._compactRow.x_align = Clutter.ActorAlign.FILL;
            this._compactOsdIcon.icon_name = this._osdIcon;
            this._compactOsdIcon.show();
            this._compactOsdBar.show();
            this._compactOsdBar.queue_repaint();
            this._compactOsdLabel.set_text(Math.round(this._osdLevel * 100) + '%');
            this._compactOsdLabel.show();
        } else if (this._toastActive) {
            this._compactRow.x_align = Clutter.ActorAlign.FILL;
            this._compactToastIcon.icon_name = this._toastIcon;
            this._compactToastIcon.style_class =
                this._toastKind === 'warn'
                    ? 'ilot-toast-icon-warn'
                    : this._toastKind === 'charge'
                        ? 'ilot-toast-icon'
                        : 'ilot-toast-icon-bt';
            this._compactToastIcon.show();
            this._compactToastLabel.set_text(this._toastLabel);
            this._compactToastLabel.show();
            if (this._toastSub) {
                this._compactToastSub.set_text(this._toastSub);
                this._compactToastSub.show();
            }
        } else if (this._notifBannerActive && this._activeNotif) {
            this._compactRow.x_align = Clutter.ActorAlign.FILL;
            this._compactNotifIcon.show();
            this._compactNotifLabel.set_text(this._activeNotif.title);
            this._compactNotifLabel.show();
            this._compactNotifDot.show();
        } else if (this._screencastActive && this._getBool('enable-live-activities', DEFAULT_LIVE_ACTIVITIES) && !this._dualMedia(hasMedia)) {
            this._compactRow.x_align = Clutter.ActorAlign.FILL;
            this._compactRecDot.show();
            this._compactSpacer.show();
            this._compactRecLabel.set_text(this._formatSeconds(this._screencastSec));
            this._compactRecLabel.show();
        } else if (this._timerRunning && !this._dualMedia(hasMedia)) {
            this._compactRow.x_align = Clutter.ActorAlign.CENTER;
            this._compactTimer.set_text(this._formatSeconds(this._timerRemainingSec));
            this._compactTimer.show();
            if (this._notifUnread) this._compactNotifDot.show();
        } else if (hasMedia && compactWidth >= 76) {
            // Règle absolue Musique : pochette gauche + ondes droite, zéro point/icône parasite
            showingMedia = true;
            this._compactRow.x_align = Clutter.ActorAlign.FILL;
            if (mediaInd !== 'minimal') this._compactArt.show();
            if (showTitle && this._trackTitle && compactWidth >= 108) {
                this._compactTitle.set_text(this._trackTitle);
                this._compactTitle.show();
            } else {
                this._mediaSpacer.show();
            }
            if (mediaInd === 'equalizer') this._compactWaveBox.show();
        } else if (hasMedia && compactWidth < 76) {
            showingMedia = true;
            this._compactRow.x_align = Clutter.ActorAlign.CENTER;
            if (mediaInd === 'equalizer') this._compactWaveBox.show();
            else this._compactArt.show();
        } else {
            if (['date', 'battery', 'kaomoji', 'custom-text', 'countdown', 'cpu', 'memory', 'sites', 'weather'].includes(idleMode)) {
                this._compactClock.set_text(this._idleText(idleMode));
                this._compactClock.show();
                if (idleEdges && compactWidth >= 112) {
                    this._compactRow.x_align = Clutter.ActorAlign.FILL;
                    this._compactSpacer.show();
                    this._idleWaveBox.show();
                    if (this._notifUnread && compactWidth >= 128) this._compactNotifDot.show();
                } else {
                    this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                    if (this._notifUnread) this._compactNotifDot.show();
                }
            } else if (['cat', 'eyes', 'mochi', 'tux', 'cloud', 'hourglass', 'plant', 'binary-clock', 'day-progress', 'orbit', 'pulse', 'aurora', 'dot'].includes(idleMode)) {
                this._idleLens.show();
                this._idleLens.queue_repaint();
                if (idleEdges && compactWidth >= 82) {
                    this._compactRow.x_align = Clutter.ActorAlign.FILL;
                    this._compactSpacer.show();
                    this._idleWaveBox.show();
                    if (this._notifUnread && compactWidth >= 104) this._compactNotifDot.show();
                } else {
                    this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                    if (this._notifUnread && compactWidth >= 68) this._compactNotifDot.show();
                }
            } else if (idleMode === 'ambient') {
                // Toujours garder les ondes visibles en mode ambient (jamais remplacées par le point bleu)
                this._idleLens.show();
                this._idleLens.queue_repaint();
                if (compactWidth >= 68) {
                    this._compactRow.x_align = Clutter.ActorAlign.FILL;
                    this._compactSpacer.show();
                    this._idleWaveBox.show();
                    if (this._notifUnread && compactWidth >= 104) this._compactNotifDot.show();
                } else {
                    this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                    if (this._notifUnread) this._compactNotifDot.show();
                }
            } else if (idleMode === 'wave' || idleMode === 'stereo') {
                this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                this._idleCenterWaveBox.show();
                if (this._notifUnread && compactWidth >= 76) this._compactNotifDot.show();
            } else if (idleMode === 'clock' && compactWidth >= 60) {
                this._compactClock.set_text(this._formatNow());
                this._compactClock.show();
                if (idleEdges && compactWidth >= 100) {
                    this._compactRow.x_align = Clutter.ActorAlign.FILL;
                    this._compactSpacer.show();
                    this._idleWaveBox.show();
                    if (this._notifUnread && compactWidth >= 118) this._compactNotifDot.show();
                } else {
                    this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                    if (this._notifUnread) this._compactNotifDot.show();
                }
            } else {
                this._compactRow.x_align = Clutter.ActorAlign.CENTER;
                if (this._notifUnread && idleMode !== 'minimal') this._compactNotifDot.show();
            }
        }

        if (this._dayProgressStrip) {
            this._dayProgressStrip.visible = showStrip;
            if (showStrip) this._dayProgressStrip.queue_repaint();
        }

        if (showPrivacy && !showingMedia && !this._osdActive && !this._toastActive) {
            if (this._micActive) this._privacyMicDot.show();
            if (this._camActive) this._privacyCamDot.show();
        }
        this._syncBubble();
    }

    _getTargetGeometry(open) {
        const monitor = this._monitor();
        const compactWidth = this._getInt('compact-width', DEFAULT_WIDTH);
        const expandedWidth = Math.max(360, this._getInt('expanded-width', DEFAULT_EXPANDED_WIDTH));
        const hOffset = this._getInt('horizontal-offset', DEFAULT_HORIZONTAL_OFFSET);
        const earSize = (this._isNative() && IS_NOTCH_MODE) ? this._getInt('ear-size', EAR_SIZE) : 0;
        const wideToast = this._toastActive || (this._notifBannerActive && this._activeNotif);
        const wideAlert = this._osdActive || wideToast;
        const alertWidth = wideToast
            ? Math.max(compactWidth, 276)
            : wideAlert
                ? Math.max(compactWidth, 232)
                : compactWidth;
        const capsuleWidth = open ? expandedWidth : alertWidth;
        const totalWidth = capsuleWidth + earSize * 2;
        const panelH = Main.layoutManager.panelBox?.height || 0;
        let offsetY = IS_NOTCH_MODE ? 0 : TOP_OFFSET;
        if (!IS_NOTCH_MODE && !open && panelH >= 24) {
            const pillH = this._getCompactHeight();
            offsetY = Math.max(0, Math.round((panelH - pillH) / 2));
        }
        const distance = this._getInt('top-distance', -1);
        if (distance >= 0) offsetY = distance;
        if (this._isNative()) offsetY = 0;
        if (!monitor) return { capsuleWidth, x: hOffset, y: offsetY };
        const x = monitor.x + Math.round((monitor.width - totalWidth) / 2) + hOffset;
        const y = monitor.y + offsetY;
        return { capsuleWidth, x, y };
    }

    _monitor() {
        const index = this._getInt('monitor-index', -1);
        return Main.layoutManager.monitors[index] ?? Main.layoutManager.primaryMonitor;
    }

    _isHidden() {
        return (this._getBool('hide-fullscreen', true) && !!this._monitor()?.inFullscreen) ||
            (this._getBool('hide-sharing', true) && this._sharing > 0);
    }

    _syncVisibility() {
        if (this._root) this._root.visible = !this._isHidden();
        if (this._isHidden()) this._bubble?.hide();
    }

    _watchScreen() {
        this._sharing = 0;
        this._signals.push([global.display,
            global.display.connect('in-fullscreen-changed', () => this._syncVisibility())]);
        const remote = global.backend.get_remote_access_controller?.();
        if (!remote) return;
        this._signals.push([remote, remote.connect('new-handle', (_c, handle) => {
            if (handle.is_recording) return;
            this._sharing++;
            this._syncVisibility();
            const stoppedId = handle.connect('stopped', () => {
                this._sharing = Math.max(0, this._sharing - 1);
                this._syncVisibility();
                this._remoteHandles = (this._remoteHandles || []).filter(([h]) => h !== handle);
            });
            if (!this._remoteHandles) this._remoteHandles = [];
            this._remoteHandles.push([handle, stoppedId]);
        })]);
    }

    _dualMedia(hasMedia) {
        return hasMedia && this._getBool('enable-dual-activity', true);
    }

    // Quelle activité affiche la bulle à côté de la pilule ?
    _secondActivity() {
        if (this._expanded || this._osdActive || this._toastActive || this._notifBannerActive ||
            !this._getBool('enable-dual-activity', true)) return null;
        const hasMedia = this._mprisBusName !== null && this._trackTitle !== '';
        const recording = this._screencastActive &&
            this._getBool('enable-live-activities', DEFAULT_LIVE_ACTIVITIES);
        if (hasMedia && recording) return 'record';
        if (this._timerRunning && (hasMedia || recording)) return 'timer';
        return null;
    }

    _syncBubble() {
        if (!this._root || !this._capsule) return;
        const kind = this._secondActivity();
        if (!this._bubble) {
            if (!kind) return;
            this._ring = new St.DrawingArea({x_expand: true, y_expand: true});
            this._ring.connect('repaint', area => {
                const cr = area.get_context();
                const [w, h] = area.get_surface_size();
                const r = Math.min(w, h) * 0.28;
                if (this._bubbleKind === 'record') {
                    cr.setSourceRGBA(1, 0.27, 0.23, 1);
                    cr.arc(w / 2, h / 2, r * 0.7, 0, 2 * Math.PI);
                    cr.fill();
                } else {
                    const left = this._timerRemainingSec / Math.max(1, this._timerDurationSec);
                    cr.setLineWidth(r * 0.36);
                    cr.setSourceRGBA(1, 0.62, 0.04, 0.25);
                    cr.arc(w / 2, h / 2, r, 0, 2 * Math.PI);
                    cr.stroke();
                    cr.setSourceRGBA(1, 0.62, 0.04, 1);
                    cr.arc(w / 2, h / 2, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * left);
                    cr.stroke();
                }
                cr.$dispose();
            });
            this._bubble = new St.Button({style_class: 'ilot-bubble', child: this._ring, visible: false});
            this._bubbleClickId = this._bubble.connect('clicked', () => {
                if (this._bubbleKind !== 'timer') return;
                this._setExpanded(true);
                this._setActiveTab('timer');
            });
            Main.layoutManager.addTopChrome(this._bubble, {trackFullscreen: true});
        }
        if (!kind || this._isHidden()) {
            this._bubble.hide();
            return;
        }
        this._bubbleKind = kind;
        const {capsuleWidth, x, y} = this._getTargetGeometry(false);
        const gap = this._isNative() ? 3 : 0;
        const size = this._getCompactHeight() - gap * 2;
        this._bubble.set_size(size, size);
        this._bubble.set_position(x + capsuleWidth + 8, y + gap);
        this._bubble.show();
        this._ring.queue_repaint();
    }

    _scanLocalIcons() {
        const set = new Set();
        try {
            const dir = Gio.File.new_for_path(`${this.path}/icons`);
            if (!dir.query_exists(null)) return set;
            const en = dir.enumerate_children('standard::name', Gio.FileQueryInfoFlags.NONE, null);
            let info;
            while ((info = en.next_file(null)) !== null) {
                const name = info.get_name();
                if (name.endsWith('.svg')) set.add(name.slice(0, -4));
            }
            en.close(null);
        } catch (_e) {
            // Repli sur les icônes système
        }
        return set;
    }

    // Remplace les icônes système via le cache mémoire (zéro accès disque répété)
    _modernizeIcons(actor) {
        if (!actor) return;
        if (actor instanceof St.Icon) {
            const swap = () => {
                const name = actor.icon_name;
                if (!name || !this._availableIcons?.has(name)) return;
                actor.gicon = new Gio.FileIcon({
                    file: Gio.File.new_for_path(`${this.path}/icons/${name}.svg`),
                });
            };
            if (!actor._ilotHooked) {
                actor._ilotHooked = true;
                const sigId = actor.connect('notify::icon-name', swap);
                if (!this._iconSignals) this._iconSignals = [];
                this._iconSignals.push([actor, sigId]);
            }
            swap();
        }
        actor.get_children().forEach(child => this._modernizeIcons(child));
    }

    _reposition(animate) {
        if (!this._root || !this._capsule) return;
        const native = this._isNative();
        const showEars = native && IS_NOTCH_MODE && this._getInt('ear-size', EAR_SIZE) > 0;
        if (this._leftEar) this._leftEar.visible = showEars;
        if (this._rightEar) this._rightEar.visible = showEars;
        const radius = this._getInt('card-radius', 40);
        const compactH = this._getCompactHeight();
        const bottom = this._expanded ? Math.min(radius, 32) : Math.min(18, Math.round(compactH / 2));
        const innerH = this._getCompactInnerHeight();
        const vPad = Math.max(0, Math.floor((compactH - innerH) / 2));
        this._capsule.set_style(native
            ? (this._expanded
                ? `border-radius: 0 0 ${bottom}px ${bottom}px; border: none;`
                : `border-radius: 0 0 ${bottom}px ${bottom}px; border: none; padding-top: ${vPad}px; padding-bottom: ${vPad}px; min-height: 0; height: ${compactH}px;`)
            : this._expanded ? `border-radius: ${radius}px;` : `min-height: 0; padding-top: ${vPad}px; padding-bottom: ${vPad}px; height: ${compactH}px;`);
        this._syncPanel();
        this._syncVisibility();
        this._syncBubble();
        this._syncCompactContent();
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

    _pickView() {
        const hasMedia = this._mprisBusName !== null && this._trackTitle !== '';
        if (this._timerRunning && this._views.timer) {
            this._setActiveTab('timer');
        } else if (hasMedia && this._views.media) {
            this._setActiveTab('media');
        } else if (this._views.calendar) {
            this._setActiveTab('calendar');
        } else {
            this._setActiveTab(this._pickInitialTab());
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

    _togglePomodoroMode() {
        this._pomoMode = this._pomoMode === 'focus' ? 'break' : 'focus';
        const sec = this._pomoMode === 'focus' ? 1500 : 300;
        this._startTimerPreset(sec);
        if (this._pomoToggleBtn)
            this._pomoToggleBtn.set_label(this._pomoMode === 'focus' ? 'Focus 25m' : 'Pause 5m');
    }

    _updateTimerUi() {
        if (this._timerDigits)
            this._timerDigits.set_text(this._formatSeconds(this._timerRemainingSec));
        if (this._timerSub) {
            const modeText = this._pomoMode === 'break' ? 'Pause' : 'Focus';
            const prefix = this._getBool('enable-live-activities', DEFAULT_LIVE_ACTIVITIES)
                ? modeText + ' ' + this._pomoSession + '/4 · '
                : '';
            this._timerSub.set_text(prefix + (this._timerRunning ? 'En cours' : 'En pause'));
        }
        if (this._pomoDots) {
            for (let i = 0; i < this._pomoDots.length; i++) {
                if (i < this._pomoSession)
                    this._pomoDots[i].add_style_class_name('ilot-pomo-dot-active');
                else
                    this._pomoDots[i].remove_style_class_name('ilot-pomo-dot-active');
            }
        }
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

    _idleText(mode) {
        const now = this._formatNow();
        if (mode === 'date') {
            let day = '';
            try {
                day = (GLib.DateTime.new_now_local().format('%a %e') || '').replace(/\s+/g, ' ').trim();
            } catch (_e) {
                day = '';
            }
            if (!day) {
                day = new Date().toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric'}).replace('.', '');
            }
            return `${day.charAt(0).toUpperCase()}${day.slice(1)} · ${now}`;
        }
        if (mode === 'kaomoji') {
            const key = this._getString('kaomoji-choice', 'smile');
            return KAOMOJI_MAP[key] || KAOMOJI_MAP.smile;
        }
        if (mode === 'custom-text') {
            return (this._getString('custom-idle-text', 'En mode flow') || 'Îlot').slice(0, 26);
        }
        if (mode === 'countdown') {
            const label = this._getString('countdown-label', 'Pause');
            const target = this._getString('countdown-target-iso', '');
            if (!target) return label || 'Pause';
            const ms = Date.parse(target);
            if (!Number.isFinite(ms)) return label || 'Échéance';
            const diff = Math.max(0, Math.floor((ms - Date.now()) / 1000));
            const days = Math.floor(diff / 86400);
            const hours = Math.floor((diff % 86400) / 3600);
            const mins = Math.floor((diff % 3600) / 60);
            if (days > 0) return `${label} ${days}j ${hours}h`;
            if (hours > 0) return `${label} ${hours}h${String(mins).padStart(2, '0')}`;
            return `${label} ${mins}m`;
        }
        if (mode === 'weather') {
            const city = this._getString('weather-city', 'Paris');
            return this._getBool('enable-weather', false) ? (city || 'Météo') : 'Météo off';
        }
        if (mode === 'cpu' && this._getBool('enable-system-idle', false)) {
            return `CPU ${this._readCpuPct()}%`;
        }
        if (mode === 'memory' && this._getBool('enable-system-idle', false)) {
            return `RAM ${this._readMemPct()}%`;
        }
        if (mode === 'sites') {
            const down = this._activities?._down?.size ?? 0;
            return down > 0 ? `${down} site(s) HS` : 'Sites OK';
        }
        const get = k => this._upowerProxy?.get_cached_property(k)?.unpack();
        if (mode === 'battery' && get('IsPresent'))
            return `${get('State') === 1 ? 'En charge' : 'Batterie'} ${Math.round(get('Percentage'))}%`;
        return now;
    }

    _readCpuPct() {
        try {
            const [ok, bytes] = GLib.file_get_contents('/proc/stat');
            if (!ok) return 0;
            const first = new TextDecoder().decode(bytes).split('\n')[0] || '';
            const parts = first.trim().split(/\s+/).slice(1).map(Number);
            const idle = (parts[3] || 0) + (parts[4] || 0);
            const total = parts.reduce((a, b) => a + b, 0);
            if (!this._prevCpu) {
                this._prevCpu = {idle, total};
                return 0;
            }
            const dt = total - this._prevCpu.total;
            const di = idle - this._prevCpu.idle;
            this._prevCpu = {idle, total};
            return dt > 0 ? Math.max(0, Math.min(100, Math.round((1 - di / dt) * 100))) : 0;
        } catch (_e) {
            return 0;
        }
    }

    _readMemPct() {
        try {
            const [ok, bytes] = GLib.file_get_contents('/proc/meminfo');
            if (!ok) return 0;
            const text = new TextDecoder().decode(bytes);
            const total = Number(text.match(/^MemTotal:\s+(\d+)/m)?.[1] || 0);
            const avail = Number(text.match(/^MemAvailable:\s+(\d+)/m)?.[1] || 0);
            return total > 0 ? Math.round(((total - avail) / total) * 100) : 0;
        } catch (_e) {
            return 0;
        }
    }

    _formatFrenchDate() {
        try {
            const out = GLib.DateTime.new_now_local().format('%A %e %B %Y');
            if (out) return out.charAt(0).toUpperCase() + out.slice(1);
        } catch (_e) {
            // Repli JS
        }
        return new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    }

    _startMainLoop() {
        const id = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
            const nowStr = this._formatNow();
            if (this._compactClock)
            {
                const mode = this._getString('idle-content', DEFAULT_IDLE_CONTENT);
                const text = this._idleText(mode);
                if (this._compactClock.text !== text) {
                    this._compactClock.set_text(text);
                    this._compactClock.opacity = 0;
                    this._compactClock.ease({opacity: 255, duration: 350});
                }
            }
            if (this._calTimeLabel && this._expanded && this._activeTab === 'calendar')
                this._calTimeLabel.set_text(nowStr);

            if (this._screencastActive) {
                this._screencastSec += 1;
                if (!this._expanded && this._compactRecLabel)
                    this._compactRecLabel.set_text(this._formatSeconds(this._screencastSec));
            }

            this._pollPrivacyIndicators();
            this._syncBubble();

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
                    if (this._getBool('enable-live-activities', DEFAULT_LIVE_ACTIVITIES)) {
                        if (this._pomoMode === 'focus') {
                            this._pomoCompletedCount = (this._pomoCompletedCount || 0) + 1;
                            this._pomoMode = 'break';
                            this._timerDurationSec = 300;
                        } else {
                            this._pomoMode = 'focus';
                            this._pomoSession = (this._pomoSession % 4) + 1;
                            this._timerDurationSec = 1500;
                        }
                        this._timerRemainingSec = this._timerDurationSec;
                        if (this._pomoToggleBtn)
                            this._pomoToggleBtn.set_label(this._pomoMode === 'focus' ? 'Focus 25m' : 'Pause 5m');
                    }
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
            const reduceMotion = this._getBool('reduce-motion', false);
            const animEnabled = this._getBool('animate-equalizer', DEFAULT_ANIMATE_EQ) && !reduceMotion;
            const speedMode = this._getString('wave-speed', 'normal');
            const phaseStep = speedMode === 'calm' ? 0.34 : speedMode === 'lively' ? 0.85 : 0.58;
            const maxWaveH = this._getInt('wave-height', 20);

            if (this._isPlaying && animEnabled) {
                this._wavePhase += phaseStep;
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
                    animateHarmonic(this._waveBars, Math.min(28, maxWaveH));
                else if (!this._expanded)
                    animateHarmonic(this._compactWaveBars, 13);
            }

            this._idleTick = (this._idleTick + 1) % 2;
            if (!reduceMotion && !this._expanded && !this._isPlaying && !this._timerRunning && this._idleTick === 0) {
                const idleMode = this._getString('idle-content', DEFAULT_IDLE_CONTENT);
                if (['ambient', 'dot', 'cat', 'eyes', 'mochi', 'tux', 'cloud', 'hourglass', 'plant', 'binary-clock', 'day-progress', 'orbit', 'pulse', 'aurora'].includes(idleMode)) {
                    this._idlePhase += 0.34;
                    if (this._idleLens) this._idleLens.queue_repaint();
                }
                if (this._dayProgressStrip?.visible)
                    this._dayProgressStrip.queue_repaint();
                const maxIdleBarH = Math.max(6, Math.min(16, this._getCompactInnerHeight() - 8));
                const animateIdleBars = bars => {
                    if (!bars) return;
                    for (let i = 0; i < bars.length; i++) {
                        const wave = 0.5 + 0.5 * Math.sin(this._idlePhase + i * 0.72);
                        const h = Math.round(3 + wave * Math.max(4, maxIdleBarH - 3));
                        bars[i].ease({
                            height: h,
                            opacity: Math.round(135 + wave * 115),
                            duration: 260,
                            mode: Clutter.AnimationMode.EASE_IN_OUT_SINE,
                        });
                    }
                };
                if (this._idleWaveBox?.visible) animateIdleBars(this._idleWaveBars);
                if (this._idleCenterWaveBox?.visible) animateIdleBars(this._idleCenterWaveBars);
            }

            return GLib.SOURCE_CONTINUE;
        });
        this._timers.push(id);
    }

    _getClockActors() {
        const dateMenu = Main.panel?.statusArea?.dateMenu;
        const actors = [];
        const add = a => {
            if (a && !actors.includes(a) && typeof a.hide === 'function')
                actors.push(a);
        };
        if (dateMenu) {
            add(dateMenu.container);
            add(dateMenu);
            add(dateMenu._clockDisplay);
            add(dateMenu.get_parent?.());
        }
        const centerBox = Main.panel?._centerBox;
        if (centerBox && typeof centerBox.get_children === 'function') {
            for (const child of centerBox.get_children()) {
                if (child === dateMenu || child === dateMenu?.container || child.contains?.(dateMenu))
                    add(child);
            }
        }
        return actors;
    }

    _watchClockContainer() {
        const actors = this._getClockActors();
        for (const [actor, id] of this._clockVisSignals) {
            try {
                actor.disconnect(id);
            } catch (_e) {
                // Ignore
            }
        }
        this._clockVisSignals = [];

        for (const actor of actors) {
            if (!this._clockOriginalStates.some(([a]) => a === actor)) {
                this._clockOriginalStates.push([
                    actor,
                    actor.visible,
                    actor.opacity,
                    actor.reactive,
                ]);
            }
            if (this._originalClockVisible === null)
                this._originalClockVisible = actor.visible;
            try {
                const id = actor.connect('notify::visible', () => {
                    if (this._applyingClockVis || this._destroyed) return;
                    if (this._getBool('hide-default-clock', DEFAULT_HIDE_CLOCK) && actor.visible)
                        this._syncClockVisibility();
                });
                this._clockVisSignals.push([actor, id]);
            } catch (_e) {
                // Ignore
            }
        }

        const centerBox = Main.panel?._centerBox;
        if (centerBox && !this._centerBoxChildId) {
            try {
                this._centerBoxChildId = centerBox.connect('child-added', () => {
                    if (this._destroyed) return;
                    this._watchClockContainer();
                    this._syncClockVisibility();
                });
            } catch (_e) {
                this._centerBoxChildId = null;
            }
        }
    }

    _syncClockVisibility() {
        const actors = this._getClockActors();
        if (actors.length === 0) return;
        for (const actor of actors) {
            if (!this._clockOriginalStates.some(([a]) => a === actor)) {
                this._clockOriginalStates.push([
                    actor,
                    actor.visible,
                    actor.opacity,
                    actor.reactive,
                ]);
            }
        }
        const hideDefault = this._getBool('hide-default-clock', DEFAULT_HIDE_CLOCK);
        this._applyingClockVis = true;
        try {
            if (hideDefault) {
                for (const actor of actors) {
                    try {
                        actor.add_style_class_name?.('ilot-clock-hidden');
                        actor.reactive = false;
                        actor.opacity = 0;
                        actor.hide();
                        actor.visible = false;
                    } catch (_e) {
                        // Ignore
                    }
                }
            } else {
                for (const [actor, origVisible, origOpacity, origReactive] of this._clockOriginalStates) {
                    try {
                        actor.remove_style_class_name?.('ilot-clock-hidden');
                        actor.reactive = origReactive ?? true;
                        actor.opacity = origOpacity ?? 255;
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

        const entry = { app, title, body, source, notification };
        this._notifHistory.unshift(entry);
        if (this._notifHistory.length > MAX_NOTIF_HISTORY)
            this._notifHistory.length = MAX_NOTIF_HISTORY;
        this._notifIndex = 0;
        this._activeNotif = entry;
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

    _stepNotif(delta) {
        if (this._notifHistory.length === 0) return;
        this._notifIndex = (this._notifIndex + delta + this._notifHistory.length) % this._notifHistory.length;
        this._activeNotif = this._notifHistory[this._notifIndex];
        this._updateNotifUi();
    }

    _openCurrentNotification() {
        const entry = this._activeNotif;
        if (!entry) return;
        try {
            if (typeof entry.notification?.activate === 'function')
                entry.notification.activate();
            else if (typeof entry.source?.open === 'function')
                entry.source.open();
        } catch (_e) {
            // Ignore
        }
        this._clearNotification();
    }

    _updateNotifUi() {
        const count = this._notifHistory.length;
        if (this._notifCountLabel)
            this._notifCountLabel.set_text(count > 0 ? (this._notifIndex + 1) + ' / ' + count : '0 / 0');
        if (!this._activeNotif) {
            if (this._notifAppLabel) this._notifAppLabel.set_text('Notification');
            if (this._notifTitleLabel) this._notifTitleLabel.set_text('Aucune notification');
            if (this._notifBodyLabel) this._notifBodyLabel.set_text('');
            return;
        }
        if (this._notifAppLabel) this._notifAppLabel.set_text(this._activeNotif.app);
        if (this._notifTitleLabel) this._notifTitleLabel.set_text(this._activeNotif.title);
        if (this._notifBodyLabel) {
            this._notifBodyLabel.set_text(this._activeNotif.body || 'Nouvelle alerte reçue.');
        }
    }

    _clearNotification() {
        this._clearNotifTimer();
        if (this._notifHistory.length > 0) {
            this._notifHistory.splice(this._notifIndex, 1);
            if (this._notifIndex >= this._notifHistory.length)
                this._notifIndex = Math.max(0, this._notifHistory.length - 1);
        }
        this._activeNotif = this._notifHistory[this._notifIndex] || null;
        this._notifUnread = this._notifHistory.length > 0;
        this._notifBannerActive = false;
        this._updateNotifUi();
        this._syncCompactContent();
        if (this._expanded && !this._activeNotif) {
            const fallbackTab = this._pickInitialTab();
            this._setActiveTab(fallbackTab);
        } else if (!this._expanded) {
            this._reposition(true);
        }
    }

    // ── v12 : OSD Volume & Luminosité + molette ──────────────────────────
    _initOsdWrapper() {
        if (!Main.osdWindowManager) return;
        try {
            if (typeof Main.osdWindowManager.show === 'function' && !this._origOsdShow) {
                this._origOsdShow = Main.osdWindowManager.show.bind(Main.osdWindowManager);
                Main.osdWindowManager.show = (monitorIndex, icon, label, level, maxLevel) => {
                    if (
                        this._getBool('enable-osd', DEFAULT_ENABLE_OSD) &&
                        level !== undefined &&
                        level !== null
                    ) {
                        const iconName = icon?.to_string?.() || 'audio-volume-high-symbolic';
                        const ratio = maxLevel ? level / maxLevel : level;
                        this._showOsd(iconName, ratio);
                        return;
                    }
                    return this._origOsdShow(monitorIndex, icon, label, level, maxLevel);
                };
            }
            if (typeof Main.osdWindowManager.showOne === 'function' && !this._origOsdShowOne) {
                this._origOsdShowOne = Main.osdWindowManager.showOne.bind(Main.osdWindowManager);
                Main.osdWindowManager.showOne = (monitorIndex, icon, label, level, maxLevel) => {
                    if (
                        this._getBool('enable-osd', DEFAULT_ENABLE_OSD) &&
                        level !== undefined &&
                        level !== null
                    ) {
                        const iconName = icon?.to_string?.() || 'display-brightness-symbolic';
                        const ratio = maxLevel ? level / maxLevel : level;
                        this._showOsd(iconName, ratio);
                        return;
                    }
                    return this._origOsdShowOne(monitorIndex, icon, label, level, maxLevel);
                };
            }
        } catch (_e) {
            // Repli silencieux sur l'OSD natif
        }
    }

    _showOsd(iconName, level) {
        this._osdIcon = iconName || 'audio-volume-high-symbolic';
        this._osdLevel = Math.max(0, Math.min(1, Number(level) || 0));
        this._osdActive = true;
        if (this._osdTimerId) {
            GLib.Source.remove(this._osdTimerId);
            this._osdTimerId = null;
        }
        if (!this._expanded) {
            this._syncCompactContent();
            this._reposition(true);
        }
        this._osdTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 2000, () => {
            this._osdTimerId = null;
            this._osdActive = false;
            if (!this._expanded) {
                this._syncCompactContent();
                this._reposition(true);
            }
            return GLib.SOURCE_REMOVE;
        });
    }

    _adjustVolume(up) {
        try {
            Gio.Subprocess.new(
                ['wpctl', 'set-volume', '-l', '1.0', '@DEFAULT_AUDIO_SINK@', up ? '5%+' : '5%-'],
                Gio.SubprocessFlags.NONE
            );
            this._osdLevel = Math.max(0, Math.min(1, this._osdLevel + (up ? 0.05 : -0.05)));
            this._showOsd(up ? 'audio-volume-high-symbolic' : 'audio-volume-medium-symbolic', this._osdLevel);
        } catch (_e) {
            // wpctl indisponible
        }
    }

    _toggleMicMute() {
        try {
            Gio.Subprocess.new(
                ['wpctl', 'set-mute', '@DEFAULT_AUDIO_SOURCE@', 'toggle'],
                Gio.SubprocessFlags.NONE
            );
            this._showToast('bt', 'microphone-sensitivity-muted-symbolic', 'Micro basculé', '');
        } catch (_e) {
            // wpctl indisponible
        }
    }

    _openAudioOutputMenu() {
        try {
            Main.panel.statusArea.quickSettings?.menu?.open?.();
        } catch (_e) {
            // Ignore
        }
    }

    // ── v12 : Confidentialité micro/caméra & Bluetooth (AirPods-style) ───
    _pollPrivacyIndicators() {
        if (!this._getBool('enable-privacy-bt', DEFAULT_PRIVACY_BT)) return;
        let mic = false;
        let cam = false;
        try {
            const qs = Main.panel.statusArea?.quickSettings;
            mic = Boolean(qs?._system?._micIndicator?.visible || qs?._privacy?._micIndicator?.visible);
            cam = Boolean(qs?._system?._cameraIndicator?.visible || qs?._privacy?._cameraIndicator?.visible);
        } catch (_e) {
            // Ignore
        }
        if (mic !== this._micActive || cam !== this._camActive) {
            this._micActive = mic;
            this._camActive = cam;
            if (!this._expanded) this._syncCompactContent();
        }
    }

    _showToast(kind, iconName, label, sub) {
        this._toastKind = kind;
        this._toastIcon = iconName;
        this._toastLabel = label;
        this._toastSub = sub || '';
        this._toastActive = true;
        if (this._toastTimerId) {
            GLib.Source.remove(this._toastTimerId);
            this._toastTimerId = null;
        }
        if (!this._expanded) {
            this._syncCompactContent();
            this._reposition(true);
        }
        this._toastTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 4000, () => {
            this._toastTimerId = null;
            this._toastActive = false;
            if (!this._expanded) {
                this._syncCompactContent();
                this._reposition(true);
            }
            return GLib.SOURCE_REMOVE;
        });
    }

    _initBluetoothListener() {
        try {
            this._btSubId = Gio.DBus.system.signal_subscribe(
                'org.bluez',
                'org.freedesktop.DBus.Properties',
                'PropertiesChanged',
                null,
                null,
                Gio.DBusSignalFlags.NONE,
                (_conn, _sender, objectPath, _iface, _signal, params) => {
                    if (this._destroyed || !this._getBool('enable-privacy-bt', DEFAULT_PRIVACY_BT)) return;
                    try {
                        const [changedIface, changedProps] = params.deep_unpack();
                        if (changedIface !== 'org.bluez.Device1') return;
                        const connVal = changedProps?.Connected?.unpack?.();
                        if (connVal === true)
                            this._readBluezDeviceToast(objectPath);
                    } catch (_e) {
                        // Ignore
                    }
                }
            );
        } catch (_e) {
            this._btSubId = null;
        }
    }

    _readBluezDeviceToast(objectPath) {
        try {
            const devProxy = Gio.DBusProxy.new_for_bus_sync(
                Gio.BusType.SYSTEM,
                Gio.DBusProxyFlags.NONE,
                null,
                'org.bluez',
                objectPath,
                'org.freedesktop.DBus.Properties',
                null
            );
            let name = 'Appareil Bluetooth';
            try {
                const aliasVar = devProxy.call_sync(
                    'Get',
                    GLib.Variant.new('(ss)', ['org.bluez.Device1', 'Alias']),
                    Gio.DBusCallFlags.NONE,
                    -1,
                    null
                );
                name = String(aliasVar.get_child_value(0).get_variant().unpack?.() || name);
            } catch (_e) {
                // Conserve le nom par défaut
            }
            let pctText = '';
            try {
                const batVar = devProxy.call_sync(
                    'Get',
                    GLib.Variant.new('(ss)', ['org.bluez.Battery1', 'Percentage']),
                    Gio.DBusCallFlags.NONE,
                    -1,
                    null
                );
                const pct = batVar.get_child_value(0).get_variant().unpack?.();
                if (typeof pct === 'number') pctText = pct + '%';
            } catch (_e) {
                pctText = '';
            }
            this._showToast('bt', 'audio-headphones-symbolic', name, pctText);
        } catch (_e) {
            // Ignore
        }
    }

    // ── v12 : Activités en direct (Capture écran + Batterie UPower) ──────
    _initLiveActivities() {
        // Capture / enregistrement d'écran GNOME
        try {
            if (Main.screenshotUI && typeof Main.screenshotUI.connect === 'function') {
                this._screencastActive = Boolean(Main.screenshotUI.screencast_in_progress);
                this._screencastSignalId = Main.screenshotUI.connect(
                    'notify::screencast-in-progress',
                    () => {
                        const active = Boolean(Main.screenshotUI.screencast_in_progress);
                        this._screencastActive = active;
                        if (active) this._screencastSec = 0;
                        if (this._stopRecBtn) this._stopRecBtn.visible = active;
                        this._syncCompactContent();
                    }
                );
            }
        } catch (_e) {
            this._screencastSignalId = null;
        }

        // Batterie UPower DisplayDevice
        try {
            this._upowerProxy = Gio.DBusProxy.new_for_bus_sync(
                Gio.BusType.SYSTEM,
                Gio.DBusProxyFlags.NONE,
                null,
                'org.freedesktop.UPower',
                '/org/freedesktop/UPower/devices/DisplayDevice',
                'org.freedesktop.UPower.Device',
                null
            );
            this._upowerSignalId = this._upowerProxy.connect('g-properties-changed', () => {
                if (!this._getBool('enable-live-activities', DEFAULT_LIVE_ACTIVITIES)) return;
                this._checkBatteryLiveActivity();
            });
            const initState = this._upowerProxy.get_cached_property('State')?.unpack?.();
            if (typeof initState === 'number') this._lastBatteryState = initState;
        } catch (_e) {
            this._upowerProxy = null;
            this._upowerSignalId = null;
        }
    }

    _checkBatteryLiveActivity() {
        if (!this._upowerProxy || this._destroyed) return;
        try {
            const isPresent = Boolean(this._upowerProxy.get_cached_property('IsPresent')?.unpack?.());
            if (!isPresent) return;
            const state = this._upowerProxy.get_cached_property('State')?.unpack?.();
            const pct = Math.round(Number(this._upowerProxy.get_cached_property('Percentage')?.unpack?.() || 0));
            const smart = this._getBool('smart-battery-alert', true);
            const chargeLimit = Math.max(60, Math.min(95, this._getInt('battery-charge-limit', 80)));
            const lowLimit = Math.max(10, Math.min(35, this._getInt('battery-discharge-low', 20)));
            const chargingOrFull = state === 1 || state === 4;

            if (smart && chargingOrFull && pct >= chargeLimit && !this._highBatteryAlerted) {
                this._highBatteryAlerted = true;
                this._lowBatteryAlerted = false;
                this._showToast('charge', 'battery-full-charged-symbolic', 'Charge à ' + pct + ' %', 'Débranchez');
            } else if (state === 1 && this._lastBatteryState !== 1) {
                this._lowBatteryAlerted = false;
                this._showToast('charge', 'battery-good-charging-symbolic', 'En charge', pct + ' %');
            } else if (smart && state === 2 && pct > 0 && pct <= lowLimit && !this._lowBatteryAlerted) {
                this._lowBatteryAlerted = true;
                this._highBatteryAlerted = false;
                this._showToast('warn', 'battery-caution-symbolic', 'Batterie à ' + pct + ' %', 'Chargeur');
            }

            if (pct <= chargeLimit - 5 || state === 2)
                this._highBatteryAlerted = false;
            if (pct >= lowLimit + 5 || chargingOrFull)
                this._lowBatteryAlerted = false;

            if (typeof state === 'number') this._lastBatteryState = state;
        } catch (_e) {
            // Ignore
        }
    }

    _stopScreencast() {
        try {
            if (typeof Main.screenshotUI?.stopScreencast === 'function')
                Main.screenshotUI.stopScreencast();
        } catch (_e) {
            // Ignore
        }
    }

    // ── v12 : Étagère de fichiers (AirDrop / DropZone) ───────────────────
    _extractUrisFromDrop(source, actor) {
        const candidates = [
            source?._delegate?.uris,
            source?._delegate?.fileUris,
            actor?._delegate?.uris,
            source?.uris,
        ];
        for (const c of candidates) {
            if (Array.isArray(c) && c.length > 0)
                return c.filter(u => typeof u === 'string' && u.length > 0);
        }
        const raw = source?._delegate?.getUri?.() || source?.uri;
        if (typeof raw === 'string' && raw.length > 0) return [raw];
        return [];
    }

    _loadShelf() {
        try {
            const [ok, bytes] = GLib.file_get_contents(this._shelfPath);
            if (!ok) return [];
            const txt = new TextDecoder().decode(bytes);
            const arr = JSON.parse(txt);
            return Array.isArray(arr) ? arr.slice(0, MAX_SHELF_ITEMS) : [];
        } catch (_e) {
            return [];
        }
    }

    _saveShelf() {
        try {
            const dir = GLib.get_user_cache_dir();
            GLib.mkdir_with_parents(dir, 0o755);
            GLib.file_set_contents(this._shelfPath, JSON.stringify(this._shelfItems.slice(0, MAX_SHELF_ITEMS)));
        } catch (_e) {
            // Ignore
        }
    }

    _addShelfItem(uri) {
        const clean = String(uri || '').trim();
        if (!clean) return;
        const name = clean.split('/').filter(Boolean).pop() || clean;
        this._shelfItems = [
            { name: decodeURIComponent(name), uri: clean },
            ...this._shelfItems.filter(it => it.uri !== clean),
        ].slice(0, MAX_SHELF_ITEMS);
        this._saveShelf();
        this._renderShelf();
    }

    _pasteToShelf() {
        try {
            St.Clipboard.get_default().get_text(St.ClipboardType.CLIPBOARD, (_clip, text) => {
                if (this._destroyed) return;
                const t = String(text || '').trim();
                if (!t) return;
                const lines = t.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
                for (const line of lines.slice(0, MAX_SHELF_ITEMS))
                    this._addShelfItem(line);
            });
        } catch (_e) {
            // Ignore
        }
    }

    _renderShelf() {
        if (!this._shelfList) return;
        this._shelfList.destroy_all_children();
        if (this._shelfItems.length === 0) {
            this._shelfList.add_child(new St.Label({
                text: 'Glissez un fichier ici ou cliquez sur Coller.',
                style_class: 'ilot-shelf-empty',
            }));
            return;
        }
        for (const item of this._shelfItems.slice(0, 4)) {
            const row = new St.BoxLayout({
                orientation: Clutter.Orientation.HORIZONTAL,
                style_class: 'ilot-shelf-row',
                x_expand: true,
                y_align: Clutter.ActorAlign.CENTER,
            });
            const nameLbl = new St.Label({
                text: item.name,
                style_class: 'ilot-shelf-name',
                x_expand: true,
                y_align: Clutter.ActorAlign.CENTER,
            });
            nameLbl.clutter_text.ellipsize = Pango.EllipsizeMode.MIDDLE;
            const openBtn = new St.Button({
                label: 'Ouvrir',
                style_class: 'ilot-preset-btn',
                reactive: true,
                track_hover: true,
                can_focus: true,
            });
            openBtn.connect('clicked', () => {
                try {
                    Gio.AppInfo.launch_default_for_uri(item.uri, null);
                } catch (_e) {
                    // Ignore
                }
            });
            const rmBtn = new St.Button({
                style_class: 'ilot-mini-btn',
                reactive: true,
                track_hover: true,
                can_focus: true,
                child: new St.Icon({
                    icon_name: 'edit-delete-symbolic',
                    icon_size: 12,
                }),
            });
            rmBtn.connect('clicked', () => {
                this._shelfItems = this._shelfItems.filter(it => it.uri !== item.uri);
                this._saveShelf();
                this._renderShelf();
            });
            row.add_child(nameLbl);
            row.add_child(openBtn);
            row.add_child(rmBtn);
            this._shelfList.add_child(row);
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
                    if (this._destroyed) return;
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
            const trackId = map['mpris:trackid']?.unpack?.() || '';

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
            this._trackId = String(trackId || '');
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

    _seekToRatio(ratio) {
        if (!this._mprisBusName || this._trackLengthUs <= 0) return;
        const targetUs = Math.round(this._trackLengthUs * ratio);
        const deltaUs = targetUs - this._trackPositionUs;
        this._trackPositionUs = targetUs;
        this._updateMediaProgress();
        try {
            if (this._trackId && this._trackId.startsWith('/')) {
                Gio.DBus.session.call(
                    this._mprisBusName,
                    '/org/mpris/MediaPlayer2',
                    'org.mpris.MediaPlayer2.Player',
                    'SetPosition',
                    GLib.Variant.new('(ox)', [this._trackId, targetUs]),
                    null,
                    Gio.DBusCallFlags.NONE,
                    -1,
                    null,
                    null
                );
            } else {
                Gio.DBus.session.call(
                    this._mprisBusName,
                    '/org/mpris/MediaPlayer2',
                    'org.mpris.MediaPlayer2.Player',
                    'Seek',
                    GLib.Variant.new('(x)', [deltaUs]),
                    null,
                    Gio.DBusCallFlags.NONE,
                    -1,
                    null,
                    null
                );
            }
        } catch (_e) {
            // Lecteur ne supportant pas le seek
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

    async _extractAlbumColor(filePath) {
        if (!filePath) return;
        try {
            const { default: GdkPixbuf } = await import('gi://GdkPixbuf');
            const pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_scale(filePath, 16, 16, false);
            const pixels = pixbuf.get_pixels();
            const nCh = pixbuf.get_n_channels();
            let bestR = 180, bestG = 170, bestB = 255, bestScore = -1;
            for (let i = 0; i + 2 < pixels.length; i += nCh) {
                const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
                const max = Math.max(r, g, b);
                const min = Math.min(r, g, b);
                const sat = max > 0 ? (max - min) / max : 0;
                const score = sat * (max / 255);
                if (max > 60 && score > bestScore) {
                    bestScore = score;
                    bestR = Math.min(255, Math.round(r * 1.15));
                    bestG = Math.min(255, Math.round(g * 1.15));
                    bestB = Math.min(255, Math.round(b * 1.15));
                }
            }
            this._albumRgb = [bestR / 255, bestG / 255, bestB / 255];
            this._applyAdaptiveColors();
        } catch (_e) {
            this._albumRgb = null;
        }
    }

    _applyAdaptiveColors() {
        const enabled = this._albumRgb && this._getBool('enable-adaptive-color', DEFAULT_ADAPTIVE_COLOR);
        const chosen = this._getString('wave-color', 'auto');
        const cssColor = chosen !== 'auto' ? chosen : enabled
            ? 'rgb(' + Math.round(this._albumRgb[0] * 255) + ',' + Math.round(this._albumRgb[1] * 255) + ',' + Math.round(this._albumRgb[2] * 255) + ')'
            : '#b4aaff';
        const style = 'background-color: ' + cssColor + ';';
        for (const bar of (this._waveBars || [])) bar.set_style(style);
        for (const bar of (this._compactWaveBars || [])) bar.set_style(style);
        if (this._idleLens) this._idleLens.queue_repaint();
        if (this._progressBar) this._progressBar.queue_repaint();
    }

    _loadAlbumArt(artUrl) {
        if (!artUrl || artUrl === this._currentArtUrl) return;
        this._currentArtUrl = artUrl;

        const applyUri = (uri, localPath) => {
            const css = 'background-image: url("' + uri.replace(/"/g, '') + '");';
            if (this._albumArt) {
                this._albumArt.set_child(null);
                this._albumArt.set_style(css);
            }
            if (this._compactArt) {
                this._compactArt.set_child(null);
                this._compactArt.set_style(css);
            }
            if (localPath && this._getBool('enable-adaptive-color', DEFAULT_ADAPTIVE_COLOR))
                this._extractAlbumColor(localPath);
        };

        if (artUrl.startsWith('file://')) {
            const localPath = decodeURIComponent(artUrl.slice(7));
            applyUri(artUrl, localPath);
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
                        if (this._destroyed) return;
                        try {
                            file.copy_finish(res);
                            applyUri('file://' + this._coverTmpPath, this._coverTmpPath);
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
        this._trackId = '';
        this._trackLengthUs = 0;
        this._trackPositionUs = 0;
        this._progressRatio = 0;
        this._albumRgb = null;
        this._applyAdaptiveColors();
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
                if (!this._destroyed && this._mprisBusName)
                    this._readMprisState(this._mprisBusName);
                return GLib.SOURCE_REMOVE;
            });
            this._oneShotTimers.push(refreshId);
        } catch (_e) {
            // Aucun lecteur MPRIS disponible
        }
    }

    disable() {
        this._destroyed = true;
        this._clearHoverTimer();
        this._stopPointerWatch();
        this._clearNotifTimer();
        this._syncPanel(false);
        this._lockPill?.destroy();
        this._lockPill = null;
        this._activities?.destroy();
        this._activities = null;
        if (this._remoteHandles) {
            for (const [handle, sigId] of this._remoteHandles) {
                try {
                    handle.disconnect(sigId);
                } catch (_e) {
                    // Déjà fermé
                }
            }
            this._remoteHandles = [];
        }
        if (this._bubble) {
            if (this._bubbleClickId) {
                try {
                    this._bubble.disconnect(this._bubbleClickId);
                } catch (_e) {
                    // Ignore
                }
                this._bubbleClickId = null;
            }
            try {
                Main.layoutManager.removeChrome(this._bubble);
            } catch (_e) {
                // Déjà retiré
            }
            this._bubble.destroy();
        }
        this._bubble = this._ring = null;
        this._availableIcons = null;

        if (this._osdTimerId) {
            GLib.Source.remove(this._osdTimerId);
            this._osdTimerId = null;
        }
        if (this._toastTimerId) {
            GLib.Source.remove(this._toastTimerId);
            this._toastTimerId = null;
        }

        // Restauration propre du wrapper OSD GNOME
        if (Main.osdWindowManager) {
            if (this._origOsdShow) {
                Main.osdWindowManager.show = this._origOsdShow;
                this._origOsdShow = null;
            }
            if (this._origOsdShowOne) {
                Main.osdWindowManager.showOne = this._origOsdShowOne;
                this._origOsdShowOne = null;
            }
        }

        // Désabonnement Bluetooth D-Bus
        if (this._btSubId !== null) {
            try {
                Gio.DBus.system.signal_unsubscribe(this._btSubId);
            } catch (_e) {
                // Ignore
            }
            this._btSubId = null;
        }

        // Déconnexion Screencast & UPower
        if (this._screencastSignalId && Main.screenshotUI) {
            try {
                Main.screenshotUI.disconnect(this._screencastSignalId);
            } catch (_e) {
                // Ignore
            }
            this._screencastSignalId = null;
        }
        if (this._upowerSignalId && this._upowerProxy) {
            try {
                this._upowerProxy.disconnect(this._upowerSignalId);
            } catch (_e) {
                // Ignore
            }
            this._upowerSignalId = null;
        }
        this._upowerProxy = null;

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

        if (this._iconSignals) {
            for (const [actor, id] of this._iconSignals) {
                try {
                    actor.disconnect(id);
                } catch (_e) {
                    // Déjà détruit
                }
            }
            this._iconSignals = [];
        }

        if (this._centerBoxChildId && Main.panel?._centerBox) {
            try {
                Main.panel._centerBox.disconnect(this._centerBoxChildId);
            } catch (_e) {
                // Ignore
            }
            this._centerBoxChildId = null;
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
                for (const [actor, origVisible, origOpacity, origReactive] of this._clockOriginalStates) {
                    try {
                        actor.remove_style_class_name?.('ilot-clock-hidden');
                        actor.reactive = origReactive ?? true;
                        actor.opacity = origOpacity ?? 255;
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

        if (this._capsule) {
            this._capsule._delegate = null;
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
        this._dayProgressStrip = null;
        this._settings = null;
    }
}
