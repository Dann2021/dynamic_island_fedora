// Îlot v14 — Activités : commandes bash, Ne pas déranger, capture, agenda, USB, réseau/VPN, Majuscules, sites, disque
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const MAX_HISTORY = 10;

export class Activities {
    constructor(ilot) {
        this._ilot = ilot;
        this._links = [];
        this._warned = new Set();
        this._down = new Set();
        this._history = [];
        this._destroyed = false;
        this._actionId = null;
        this._button = null;
        this._diskWarned = false;
        this._memWarned = false;
        this._tempWarned = false;
        this._lastCaps = null;
        this._lastOnline = null;
        this._lastVpn = null;

        // 1. Signal envoyé par ilot-shell.sh (fin de git push, build, deploy...)
        try {
            this._commandId = Gio.DBus.session.signal_subscribe(
                null,
                'org.ilot.Command',
                'Done',
                '/org/ilot',
                null,
                Gio.DBusSignalFlags.NONE,
                (...args) => {
                    if (this._destroyed) return;
                    try {
                        const [name, status, seconds] = args[5].deepUnpack();
                        if (!this._on('enable-command-alert') || seconds < this._num('command-min-seconds', 10))
                            return;
                        const ok = Number(status) === 0;
                        const dur = seconds < 60
                            ? `${seconds} s`
                            : `${Math.floor(seconds / 60)} min`;
                        this._toast(
                            ok ? 'object-select-symbolic' : 'window-close-symbolic',
                            `${String(name || 'commande')} : ${ok ? 'terminé' : 'échec'}`,
                            dur,
                            ok ? 'charge' : 'warn'
                        );
                    } catch (_e) {
                        // Signal malformé ignoré
                    }
                }
            );
        } catch (_e) {
            this._commandId = null;
        }

        // 2. Ne pas déranger (conserve la référence pour éviter la collecte GC)
        try {
            this._notifSettings = new Gio.Settings({
                schema_id: 'org.gnome.desktop.notifications',
            });
            this._link(this._notifSettings, 'changed::show-banners', () => {
                if (!this._on('enable-dnd-alert')) return;
                const quiet = !this._notifSettings.get_boolean('show-banners');
                this._toast(
                    quiet ? 'weather-clear-night-symbolic' : 'preferences-system-notifications-symbolic',
                    'Ne pas déranger',
                    quiet ? 'Activé' : 'Désactivé',
                    'info'
                );
            });
        } catch (_e) {
            this._notifSettings = null;
        }

        // 3. Miniature de capture d'écran
        if (Main.screenshotUI) {
            try {
                this._link(Main.screenshotUI, 'screenshot-taken', (_ui, file) => {
                    if (!this._on('enable-screenshot-action') || !file) return;
                    this._action(new Gio.FileIcon({file}), () => {
                        try {
                            Gio.AppInfo.launch_default_for_uri(file.get_uri(), null);
                        } catch (_e) {
                            // Ignore
                        }
                    });
                });
            } catch (_e) {
                // Signal indisponible sur cette version
            }
        }

        // 4. Clé USB et éjection
        try {
            this._volumes = Gio.VolumeMonitor.get();
            this._link(this._volumes, 'mount-added', (_m, mount) => {
                if (!this._on('enable-usb-alert') || !mount?.can_eject?.()) return;
                const label = mount.get_name() || 'Volume USB';
                this._toast('drive-removable-media-symbolic', label, 'Branché', 'info');
                this._action(Gio.icon_new_for_string('media-eject-symbolic'), () => {
                    mount.eject_with_operation(
                        Gio.MountUnmountFlags.NONE,
                        null,
                        null,
                        (m, res) => {
                            try {
                                m.eject_with_operation_finish(res);
                                this._toast('object-select-symbolic', 'Clé éjectée', label, 'charge');
                            } catch (_e) {
                                this._toast('window-close-symbolic', 'Éjection impossible', label, 'warn');
                            }
                        }
                    );
                });
            });
        } catch (_e) {
            this._volumes = null;
        }

        // 5. Verrouillage majuscules (si exposé par Clutter.Seat / keymap)
        try {
            const seat = Clutter.get_default_backend?.()?.get_default_seat?.();
            this._keymap = seat?.get_keymap?.() ?? null;
            if (this._keymap && typeof this._keymap.get_caps_lock_state === 'function') {
                this._lastCaps = this._keymap.get_caps_lock_state();
                this._link(this._keymap, 'state-changed', () => {
                    if (!this._on('enable-capslock-alert')) return;
                    const active = Boolean(this._keymap.get_caps_lock_state());
                    if (active !== this._lastCaps) {
                        this._lastCaps = active;
                        this._toast(
                            'input-keyboard-symbolic',
                            'Majuscules',
                            active ? 'Verrouillé' : 'Désactivé',
                            'info'
                        );
                    }
                });
            }
        } catch (_e) {
            this._keymap = null;
        }

        // 6. Réseau & VPN (Gio.NetworkMonitor — zéro sous-processus)
        try {
            this._netMonitor = Gio.NetworkMonitor.get_default();
            this._lastOnline = this._netMonitor.get_network_available();
            this._link(this._netMonitor, 'network-changed', (_m, available) => {
                if (!this._on('enable-network-alert')) return;
                if (available !== this._lastOnline) {
                    this._lastOnline = available;
                    this._toast(
                        available ? 'network-wireless-symbolic' : 'network-offline-symbolic',
                        available ? 'Réseau rétabli' : 'Hors ligne',
                        available ? 'Connecté' : 'Connexion perdue',
                        available ? 'charge' : 'warn'
                    );
                }
            });
        } catch (_e) {
            this._netMonitor = null;
        }

        // 7. Surveillance périodique (sites opt-in, disque async, température/mémoire opt-in)
        const intervalMin = Math.max(1, this._num('health-interval-minutes', 5));
        this._healthId = GLib.timeout_add_seconds(
            GLib.PRIORITY_DEFAULT,
            intervalMin * 60,
            () => {
                if (this._destroyed) return GLib.SOURCE_REMOVE;
                this._checkSites();
                this._checkDiskAsync();
                this._checkTempAndMemory();
                return GLib.SOURCE_CONTINUE;
            }
        );

        // 8. Rappels d'agenda (silencieux si interne GNOME change)
        this._calendarId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 60, () => {
            if (this._destroyed) return GLib.SOURCE_REMOVE;
            this._checkCalendar();
            return GLib.SOURCE_CONTINUE;
        });
    }

    getHistory() {
        return this._history.slice(0, MAX_HISTORY);
    }

    _recordHistory(title, sub) {
        let time = '';
        try {
            time = GLib.DateTime.new_now_local().format('%H:%M') || '';
        } catch (_e) {
            time = '';
        }
        this._history.unshift({title, sub: sub || '', time});
        if (this._history.length > MAX_HISTORY) this._history.pop();
    }

    _on(key, fallback = false) {
        try {
            return this._ilot?._getBool(key, fallback) ?? fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _num(key, fallback = 0) {
        try {
            return this._ilot?._getInt(key, fallback) ?? fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _str(key, fallback = '') {
        try {
            return this._ilot?._getString(key, fallback) ?? fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _link(object, signal, callback) {
        if (!object) return;
        this._links.push([object, object.connect(signal, callback)]);
    }

    _toast(icon, label, sub, kind = 'info') {
        this._recordHistory(label, sub);
        if (this._ilot?._isQuietHours?.()) return;
        this._ilot?._showToast?.(kind, icon, label, sub || '');
    }

    _action(gicon, run) {
        this._clearAction();
        const monitor = this._ilot?._monitor?.() ?? Main.layoutManager.primaryMonitor;
        if (this._destroyed || monitor?.inFullscreen) return;
        const size = this._ilot._getCompactHeight();
        const {x, y} = this._ilot._getTargetGeometry(false);
        this._button = new St.Button({
            style_class: 'ilot-bubble',
            child: new St.Icon({gicon, icon_size: Math.max(12, size - 10), style: 'color: white;'}),
            reactive: true,
        });
        this._button.set_size(size, size);
        this._button.set_position(Math.max(4, x - size - 8), y);
        this._button.connect('clicked', () => {
            try {
                run();
            } finally {
                this._clearAction();
            }
        });
        Main.layoutManager.addTopChrome(this._button);
        const dur = Math.max(3, this._num('action-duration-sec', 6));
        this._actionId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, dur, () => {
            this._actionId = null;
            this._clearAction();
            return GLib.SOURCE_REMOVE;
        });
    }

    _clearAction() {
        if (this._actionId) {
            GLib.Source.remove(this._actionId);
            this._actionId = null;
        }
        if (this._button) {
            try {
                Main.layoutManager.removeChrome(this._button);
            } catch (_e) {
                // Déjà retiré
            }
            this._button.destroy();
            this._button = null;
        }
    }

    _checkSites() {
        const raw = this._str('monitored-sites', '');
        const sites = raw
            .split(/[\s,]+/)
            .map(s => s.trim())
            .filter(url => /^https?:\/\/[A-Za-z0-9.-]+/.test(url));
        for (const url of sites) {
            try {
                const curl = Gio.Subprocess.new(
                    ['curl', '-sfL', '--max-time', '12', '-o', '/dev/null', url],
                    Gio.SubprocessFlags.NONE
                );
                curl.wait_async(null, (process, res) => {
                    try {
                        process.wait_finish(res);
                    } catch (_e) {
                        return;
                    }
                    if (this._destroyed) return;
                    const ok = process.get_successful();
                    let host = url;
                    try {
                        host = GLib.Uri.parse(url, GLib.UriFlags.NONE).get_host() || url;
                    } catch (_e) {
                        host = url.split('/')[2] || url;
                    }
                    if (!ok && !this._down.has(url)) {
                        this._down.add(url);
                        this._toast('window-close-symbolic', host, 'Injoignable', 'warn');
                    } else if (ok && this._down.delete(url)) {
                        this._toast('object-select-symbolic', host, 'De retour', 'charge');
                    }
                });
            } catch (_e) {
                // curl absent ou URL invalide : ignorer silencieusement
            }
        }
    }

    _checkDiskAsync() {
        const threshold = this._num('disk-threshold', 10);
        if (threshold <= 0) return;
        try {
            const home = Gio.File.new_for_path(GLib.get_home_dir());
            home.query_filesystem_info_async(
                'filesystem::size,filesystem::free',
                GLib.PRIORITY_LOW,
                null,
                (file, res) => {
                    if (this._destroyed) return;
                    try {
                        const info = file.query_filesystem_info_finish(res);
                        const size = info.get_attribute_uint64('filesystem::size');
                        const free = info.get_attribute_uint64('filesystem::free');
                        if (!size || size <= 0) return;
                        const ratio = free / size;
                        const low = ratio < threshold / 100;
                        if (low && !this._diskWarned) {
                            this._toast(
                                'drive-harddisk-symbolic',
                                'Disque presque plein',
                                `${Math.round(ratio * 100)} % libre`,
                                'warn'
                            );
                        }
                        this._diskWarned = low;
                    } catch (_e) {
                        // Ignore
                    }
                }
            );
        } catch (_e) {
            // Ignore
        }
    }

    _checkTempAndMemory() {
        if (this._on('enable-mem-alert')) {
            try {
                const [ok, bytes] = GLib.file_get_contents('/proc/meminfo');
                if (ok) {
                    const text = new TextDecoder().decode(bytes);
                    const total = Number(text.match(/^MemTotal:\s+(\d+)/m)?.[1] || 0);
                    const avail = Number(text.match(/^MemAvailable:\s+(\d+)/m)?.[1] || 0);
                    if (total > 0) {
                        const usedPct = Math.round(((total - avail) / total) * 100);
                        const high = usedPct >= 88;
                        if (high && !this._memWarned)
                            this._toast('utilities-system-monitor-symbolic', 'Mémoire élevée', `${usedPct} %`, 'warn');
                        this._memWarned = high;
                    }
                }
            } catch (_e) {
                // Ignore
            }
        }
        if (this._on('enable-temp-alert')) {
            try {
                const [ok, bytes] = GLib.file_get_contents('/sys/class/thermal/thermal_zone0/temp');
                if (ok) {
                    const tempC = Math.round(Number(new TextDecoder().decode(bytes).trim()) / 1000);
                    const hot = tempC >= 85;
                    if (hot && !this._tempWarned)
                        this._toast('temperature-symbolic', 'Température élevée', `${tempC} °C`, 'warn');
                    this._tempWarned = hot;
                }
            } catch (_e) {
                // Ignore
            }
        }
    }

    _checkCalendar() {
        if (!this._on('enable-calendar-alert')) return;
        try {
            const source = Main.panel.statusArea?.dateMenu?._calendar?._eventSource;
            if (!source) return;
            const now = new Date();
            const lead = Math.max(1, this._num('calendar-lead-minutes', 10));
            const soon = new Date(now.getTime() + lead * 60000);
            for (const event of source.getEvents(now, soon)) {
                const start = event.date.getTime();
                const key = `${event.summary}:${start}`;
                if (start <= now.getTime() || start > soon.getTime() || this._warned.has(key))
                    continue;
                this._warned.add(key);
                this._toast(
                    'alarm-symbolic',
                    event.summary || 'Rendez-vous',
                    `dans ${Math.ceil((start - now.getTime()) / 60000)} min`,
                    'info'
                );
            }
        } catch (_e) {
            // Interne GNOME modifié : ignorer silencieusement
        }
    }

    destroy() {
        this._destroyed = true;
        if (this._healthId) {
            GLib.Source.remove(this._healthId);
            this._healthId = null;
        }
        if (this._calendarId) {
            GLib.Source.remove(this._calendarId);
            this._calendarId = null;
        }
        if (this._commandId) {
            try {
                Gio.DBus.session.signal_unsubscribe(this._commandId);
            } catch (_e) {
                // Ignore
            }
            this._commandId = null;
        }
        for (const [object, id] of this._links) {
            try {
                object.disconnect(id);
            } catch (_e) {
                // Déjà détruit
            }
        }
        this._links = [];
        this._notifSettings = null;
        this._keymap = null;
        this._netMonitor = null;
        this._volumes = null;
        this._clearAction();
    }
}
