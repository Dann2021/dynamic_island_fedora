// Préférences GTK4 / Libadwaita pour Îlot v15 (Fedora GNOME 50)

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class IlotPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window.set_default_size(640, 680);

        const bindSpin = (group, key, title, lower, upper, step = 1) => {
            const row = new Adw.SpinRow({
                title,
                adjustment: new Gtk.Adjustment({lower, upper, step_increment: step}),
            });
            settings.bind(key, row, 'value', Gio.SettingsBindFlags.DEFAULT);
            group.add(row);
        };

        const bindToggle = (group, key, title, subtitle = '') => {
            const row = new Adw.SwitchRow({title, subtitle});
            settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
            group.add(row);
        };

        const bindCombo = (group, key, title, choices, subtitle = '', onChange = null) => {
            const row = new Adw.ComboRow({
                title,
                subtitle,
                model: Gtk.StringList.new(choices.map(c => c[1])),
            });
            const current = settings.get_string(key);
            row.selected = Math.max(0, choices.findIndex(c => c[0] === current));
            row.connect('notify::selected', () => {
                const value = choices[row.selected]?.[0] ?? choices[0][0];
                settings.set_string(key, value);
                if (onChange) onChange(value);
            });
            group.add(row);
        };

        // ── Page 1 : Apparence ────────────────────────────────────────────
        const appearancePage = new Adw.PreferencesPage({
            title: 'Apparence',
            icon_name: 'preferences-desktop-display-symbolic',
        });
        window.add(appearancePage);

        const geometryGroup = new Adw.PreferencesGroup({
            title: 'Géométrie de l’îlot',
            description: 'Largeur compacte à partir de 50 px, hauteur intérieure, arrondis et position.',
        });
        appearancePage.add(geometryGroup);

        bindSpin(geometryGroup, 'compact-width', 'Largeur compacte (px)', 50, 280, 2);
        bindSpin(geometryGroup, 'compact-height', 'Hauteur compacte (px)', 24, 44, 1);
        bindSpin(geometryGroup, 'compact-inner-height', 'Hauteur intérieure (px)', 16, 40, 1);
        bindSpin(geometryGroup, 'expanded-width', 'Largeur déployée (px)', 360, 480, 4);
        bindSpin(geometryGroup, 'card-radius', 'Arrondi de la carte ouverte (px)', 16, 44, 1);
        bindSpin(geometryGroup, 'ear-size', 'Courbure des oreilles (px)', 0, 18, 1);
        bindSpin(geometryGroup, 'top-distance', 'Distance du haut (-1 = auto)', -1, 40, 1);
        bindSpin(geometryGroup, 'horizontal-offset', 'Décalage horizontal (px)', -300, 300, 5);
        bindSpin(geometryGroup, 'monitor-index', 'Écran (-1 = principal)', -1, 7, 1);

        const styleGroup = new Adw.PreferencesGroup({title: 'Profils et ondes'});
        appearancePage.add(styleGroup);

        const presets = {
            apple: [152, 30, 40, 'cat', 'auto', false],
            minimal: [136, 28, 28, 'dot', '#FFFFFF', false],
            developer: [176, 30, 26, 'eyes', '#30D158', false],
            focus: [140, 28, 36, 'mochi', '#FF9F0A', false],
        };
        bindCombo(styleGroup, 'style-preset', 'Profil prêt à l’emploi', [
            ['custom', 'Personnalisé'],
            ['apple', 'Apple'],
            ['minimal', 'Minimal'],
            ['developer', 'Développeur'],
            ['focus', 'Concentration'],
        ], '', name => {
            const p = presets[name];
            if (!p) return;
            settings.set_int('compact-width', p[0]);
            settings.set_int('compact-height', p[1]);
            settings.set_int('card-radius', p[2]);
            settings.set_string('idle-content', p[3]);
            settings.set_string('wave-color', p[4]);
            settings.set_boolean('compact-show-title', p[5]);
        });
        bindCombo(styleGroup, 'wave-color', 'Couleur des ondes', [
            ['auto', 'Selon la pochette'],
            ['#FFFFFF', 'Blanc pur'],
            ['#30D158', 'Vert menthe'],
            ['#0A84FF', 'Bleu Apple'],
            ['#FF9F0A', 'Ambre'],
            ['#FF375F', 'Corail rose'],
            ['#BF5AF2', 'Indigo'],
        ]);
        bindCombo(styleGroup, 'wave-speed', 'Vitesse des ondes', [
            ['calm', 'Douce'],
            ['normal', 'Normale'],
            ['lively', 'Vive'],
        ]);
        bindToggle(styleGroup, 'native-mode', 'Mode intégré', 'Barre noire continue avec îlot fondu.');
        bindToggle(styleGroup, 'animate-equalizer', 'Ondes musicales animées', 'Animation harmonique en lecture MPRIS.');
        bindToggle(styleGroup, 'reduce-motion', 'Réduire les animations', 'Désactive les rebonds et mouvements continus.');
        bindSpin(styleGroup, 'animation-duration', 'Durée d’animation (ms)', 180, 700, 20);

        // ── Page 2 : Repos & Comportement ─────────────────────────────────
        const behaviorPage = new Adw.PreferencesPage({
            title: 'Comportement',
            icon_name: 'preferences-system-symbolic',
        });
        window.add(behaviorPage);

        const idleGroup = new Adw.PreferencesGroup({
            title: 'Mode repos (un seul élément fixe)',
        });
        behaviorPage.add(idleGroup);

        bindCombo(idleGroup, 'idle-content', 'Contenu au repos', [
            ['cat', 'Chat endormi (mignon)'],
            ['eyes', 'Yeux curieux (mignon)'],
            ['mochi', 'Mochi rebondissant (mignon)'],
            ['kaomoji', 'Humeur kawaii'],
            ['orbit', 'Orbite mini'],
            ['tux', 'Pingouin Tux (mignon)'],
            ['cloud', 'Nuage flottant'],
            ['hourglass', 'Sablier zen'],
            ['plant', 'Mini-plante (Focus)'],
            ['ambient', 'Présence vivante'],
            ['pulse', 'Pouls doux'],
            ['aurora', 'Aurore'],
            ['stereo', 'Stéréo'],
            ['wave', 'Onde centrale'],
            ['dot', 'Orbe'],
            ['clock', 'Heure'],
            ['binary-clock', 'Horloge binaire'],
            ['day-progress', 'Progression de la journée'],
            ['date', 'Date et heure'],
            ['battery', 'Batterie'],
            ['countdown', 'Compte à rebours'],
            ['custom-text', 'Texte libre'],
            ['cpu', 'Processeur (opt-in)'],
            ['memory', 'Mémoire (opt-in)'],
            ['sites', 'État de mes sites (opt-in)'],
            ['weather', 'Météo (opt-in)'],
            ['minimal', 'Noir pur'],
        ], 'Affiché lorsqu’aucune activité n’est en cours.');

        bindCombo(idleGroup, 'idle-layout', 'Disposition au repos', [
            ['edges', 'Extrémités (gauche & droite)'],
            ['center', 'Centré'],
        ], 'Place les éléments et les ondes aux bords gauche et droit de la pilule ou de l’encoche.');
        bindToggle(idleGroup, 'reactive-companions', 'Compagnons réactifs', 'Nuit (zZ), soleil (lunettes), survol (clin d’œil) et casque audio.');
        bindToggle(idleGroup, 'day-progress-bar', 'Barre discrète de la journée', 'Ligne fine de 2 px en bas de l’îlot au repos.');

        const textRow = new Adw.EntryRow({title: 'Texte libre au repos'});
        settings.bind('custom-idle-text', textRow, 'text', Gio.SettingsBindFlags.DEFAULT);
        idleGroup.add(textRow);

        const interactGroup = new Adw.PreferencesGroup({title: 'Interactions et écrans'});
        behaviorPage.add(interactGroup);

        bindToggle(interactGroup, 'expand-on-hover', 'Ouvrir au survol', 'Déplie l’îlot au passage du pointeur.');
        bindSpin(interactGroup, 'hover-delay-ms', 'Délai au survol (ms)', 0, 500, 20);
        bindSpin(interactGroup, 'auto-collapse-sec', 'Fermeture auto (s, 0 = rapide)', 0, 15, 1);
        bindToggle(interactGroup, 'swipe-tracks', 'Balayage horizontal', 'Change de morceau par geste gauche/droite.');
        bindToggle(interactGroup, 'hide-default-clock', 'Masquer l’horloge GNOME', 'Évite la duplication au centre de la barre.');
        bindToggle(interactGroup, 'hide-fullscreen', 'Masquer en plein écran', 'Cache l’îlot pendant les films et jeux.');
        bindToggle(interactGroup, 'hide-sharing', 'Masquer en partage d’écran', 'Confidentialité pendant vos appels.');
        bindToggle(interactGroup, 'lock-screen-pill', 'Pilule écran verrouillé', 'Heure uniquement, aucune donnée privée.');
        bindToggle(interactGroup, 'show-seconds', 'Afficher les secondes');
        bindToggle(interactGroup, 'compact-show-title', 'Titre en mode compact', 'Désactivé par défaut pour une musique épurée.');

        // ── Page 3 : Modules & Alertes ────────────────────────────────────
        const modulesPage = new Adw.PreferencesPage({
            title: 'Modules',
            icon_name: 'application-x-addon-symbolic',
        });
        window.add(modulesPage);

        const modulesGroup = new Adw.PreferencesGroup({title: 'Modules actifs'});
        modulesPage.add(modulesGroup);

        bindToggle(modulesGroup, 'enable-media', 'Lecteur média MPRIS', 'Spotify, Firefox, VLC, Rhythmbox');
        bindToggle(modulesGroup, 'enable-timer', 'Minuteur et Focus', 'Anneau ambre, Pomodoro et alertes');
        bindToggle(modulesGroup, 'enable-notifications', 'Notifications en direct', 'File de 5 alertes GNOME récentes');
        bindToggle(modulesGroup, 'enable-osd', 'Volume et luminosité (OSD)', 'Barres compactes et molette sur l’îlot');
        bindToggle(modulesGroup, 'enable-shelf', 'Étagère de fichiers', 'Glisser-déposer Nautilus et presse-papiers');
        bindToggle(modulesGroup, 'enable-dual-activity', 'Deux activités à la fois', 'Bulle secondaire à droite de la pilule');
        bindToggle(modulesGroup, 'enable-adaptive-color', 'Couleur adaptative de la pochette');
        bindToggle(modulesGroup, 'enable-privacy-bt', 'Confidentialité et Bluetooth', 'Points micro/caméra et casque');
        bindToggle(modulesGroup, 'enable-live-activities', 'Activités en direct', 'Capture, batterie et Pomodoro');

        const batteryGroup = new Adw.PreferencesGroup({
            title: 'Batterie intelligente',
            description: 'Préserve la batterie avec une alerte de charge haute et de décharge basse.',
        });
        modulesPage.add(batteryGroup);
        bindToggle(batteryGroup, 'smart-battery-alert', 'Alertes charge & décharge', 'Déclenchement unique avec hystérésis de 5 %.');
        bindSpin(batteryGroup, 'battery-charge-limit', 'Seuil de charge haute (%)', 60, 95, 1);
        bindSpin(batteryGroup, 'battery-discharge-low', 'Seuil de décharge basse (%)', 10, 35, 1);

        // ── Page 4 : Avancé (injecté par le générateur) ───────────────────
        const advanced = new Adw.PreferencesPage({
            title: 'Avancé',
            icon_name: 'applications-engineering-symbolic',
        });
        window.add(advanced);
        const advancedGroup = new Adw.PreferencesGroup({
            title: 'Options avancées, alertes et surveillance',
        });
        advanced.add(advancedGroup);
        for (const [key, title, type, min, max] of __EXTRA_ROWS__) {
            try {
                const row = type === 'b'
                    ? new Adw.SwitchRow({title})
                    : type === 's'
                        ? new Adw.EntryRow({title})
                        : new Adw.SpinRow({
                            title,
                            adjustment: new Gtk.Adjustment({lower: min, upper: max, step_increment: 1}),
                        });
                settings.bind(
                    key,
                    row,
                    type === 'b' ? 'active' : type === 's' ? 'text' : 'value',
                    Gio.SettingsBindFlags.DEFAULT
                );
                advancedGroup.add(row);
            } catch (_e) {
                // Clé absente : ignorer sans bloquer la fenêtre
            }
        }
    }
}
