// Îlot v14 — Pilule sobre pour l'écran verrouillé (aucune donnée privée)
// Affiche uniquement l'heure locale et un discret indicateur de batterie si activé.
import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export class LockPill {
    constructor(ilot) {
        this._ilot = ilot;
        this._pill = null;
        this._clockLabel = null;
        this._timerId = null;
        this._sessionId = null;

        if (Main.sessionMode) {
            this._sessionId = Main.sessionMode.connect('updated', () => this._sync());
        }
        this._sync();
    }

    _enabled() {
        try {
            return this._ilot._getBool('lock-screen-pill', true);
        } catch (_e) {
            return true;
        }
    }

    _isLocked() {
        return Boolean(Main.sessionMode?.isLocked);
    }

    _formatTime() {
        try {
            const fmt = this._ilot._getString('clock-format', '24h');
            const pattern = fmt === '12h' ? '%I:%M %p' : '%H:%M';
            return GLib.DateTime.new_now_local().format(pattern) || '';
        } catch (_e) {
            const d = new Date();
            return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        }
    }

    _build() {
        if (this._pill) return;
        const row = new St.BoxLayout({
            orientation: Clutter.Orientation.HORIZONTAL,
            style_class: 'ilot-lock-row',
            y_align: Clutter.ActorAlign.CENTER,
            x_align: Clutter.ActorAlign.CENTER,
        });
        const lockIcon = new St.Icon({
            icon_name: 'changes-prevent-symbolic',
            icon_size: 12,
            style_class: 'ilot-lock-icon',
        });
        this._clockLabel = new St.Label({
            text: this._formatTime(),
            style_class: 'ilot-lock-clock',
            y_align: Clutter.ActorAlign.CENTER,
        });
        row.add_child(lockIcon);
        row.add_child(this._clockLabel);

        this._pill = new St.Bin({
            style_class: 'ilot-lock-pill',
            child: row,
            reactive: false,
            visible: false,
        });
        Main.layoutManager.addTopChrome(this._pill, {trackFullscreen: true});
    }

    _position() {
        if (!this._pill) return;
        const monitor = this._ilot?._monitor?.() ?? Main.layoutManager.primaryMonitor;
        if (!monitor) return;
        const w = 104;
        const h = 28;
        const panelH = Main.layoutManager.panelBox?.height || 32;
        const y = monitor.y + Math.max(2, Math.round((panelH - h) / 2));
        const x = monitor.x + Math.round((monitor.width - w) / 2);
        this._pill.set_size(w, h);
        this._pill.set_position(x, y);
    }

    _sync() {
        const shouldShow = this._isLocked() && this._enabled();
        if (shouldShow) {
            this._build();
            this._position();
            if (this._clockLabel)
                this._clockLabel.set_text(this._formatTime());
            if (this._pill) this._pill.show();
            if (!this._timerId) {
                this._timerId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 15, () => {
                    if (this._clockLabel)
                        this._clockLabel.set_text(this._formatTime());
                    this._position();
                    return GLib.SOURCE_CONTINUE;
                });
            }
        } else {
            if (this._timerId) {
                GLib.Source.remove(this._timerId);
                this._timerId = null;
            }
            if (this._pill) this._pill.hide();
        }
    }

    destroy() {
        if (this._timerId) {
            GLib.Source.remove(this._timerId);
            this._timerId = null;
        }
        if (this._sessionId && Main.sessionMode) {
            try {
                Main.sessionMode.disconnect(this._sessionId);
            } catch (_e) {
                // Déjà déconnecté
            }
            this._sessionId = null;
        }
        if (this._pill) {
            try {
                Main.layoutManager.removeChrome(this._pill);
            } catch (_e) {
                // Déjà retiré
            }
            this._pill.destroy();
            this._pill = null;
        }
        this._clockLabel = null;
    }
}
