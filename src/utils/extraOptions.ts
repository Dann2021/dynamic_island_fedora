// Source unique des options GSettings avancées (site, schéma XML et préférences)
import type { IslandConfig } from '../types/island';

export type ExtraValue = boolean | number | string;

export interface ExtraOption {
  key: string;
  label: string;
  group: string;
  value: ExtraValue;
  min?: number;
  max?: number;
  choices?: [string, string][];
  configKey?: keyof IslandConfig;
}

const o = (
  group: string,
  key: string,
  label: string,
  value: ExtraValue,
  rest: Partial<ExtraOption> = {}
): ExtraOption => ({ group, key, label, value, ...rest });

export const WAVE_COLOR_CHOICES: [string, string][] = [
  ['auto', 'Selon la pochette'],
  ['#FFFFFF', 'Blanc pur'],
  ['#30D158', 'Vert menthe'],
  ['#0A84FF', 'Bleu Apple'],
  ['#FF9F0A', 'Ambre'],
  ['#FF375F', 'Corail rose'],
  ['#BF5AF2', 'Indigo'],
];

export const BAR_COLOR_CHOICES: [string, string][] = [
  ['#000000', 'Noir OLED'],
  ['#0B0B0D', 'Graphite'],
  ['rgba(0,0,0,0.86)', 'Noir translucide'],
];

export const EXTRA_OPTIONS: ExtraOption[] = [
  o('Intégration', 'native-mode', 'Mode intégré (îlot fondu dans la barre)', true, { configKey: 'nativeMode' }),
  o('Intégration', 'compact-inner-height', 'Hauteur intérieure de la pilule ou encoche (px)', 26, { min: 16, max: 40, configKey: 'compactInnerHeight' }),
  o('Intégration', 'bar-color', 'Couleur de la barre en mode intégré', '#000000', {
    choices: BAR_COLOR_CHOICES,
    configKey: 'barColor',
  }),
  o('Intégration', 'top-distance', 'Distance du haut (-1 = auto)', -1, { min: -1, max: 40, configKey: 'topDistance' }),
  o('Intégration', 'card-radius', 'Arrondi de la carte ouverte', 40, { min: 16, max: 44, configKey: 'cardRadius' }),
  o('Intégration', 'wave-color', 'Couleur des ondes', 'auto', { choices: WAVE_COLOR_CHOICES, configKey: 'waveColor' }),
  o('Intégration', 'border-opacity', 'Opacité de la bordure (%)', 10, { min: 0, max: 40, configKey: 'borderOpacity' }),
  o('Intégration', 'icon-set', 'Jeu d’icônes', 'sf', {
    choices: [['sf', 'Apple'], ['adwaita', 'Adwaita'], ['minimal', 'Minimal']],
    configKey: 'iconSet',
  }),
  o('Intégration', 'style-preset', 'Profil actif', 'apple', { configKey: 'activeProfile' }),

  o('Ondes', 'wave-count', 'Nombre de barres', 6, { min: 3, max: 9, configKey: 'waveCount' }),
  o('Ondes', 'wave-thickness', 'Épaisseur des barres (px)', 3, { min: 2, max: 5, configKey: 'waveThickness' }),
  o('Ondes', 'wave-height', 'Hauteur maximale (px)', 18, { min: 8, max: 28, configKey: 'waveHeight' }),
  o('Ondes', 'wave-spacing', 'Espacement des barres (px)', 3, { min: 2, max: 6, configKey: 'waveSpacing' }),
  o('Ondes', 'wave-speed', 'Vitesse des ondes', 'normal', {
    choices: [['calm', 'Douce'], ['normal', 'Normale'], ['lively', 'Vive']],
    configKey: 'waveSpeed',
  }),

  o('Repos', 'idle-layout', 'Disposition au repos', 'edges', {
    choices: [['edges', 'Extrémités'], ['center', 'Centré']],
    configKey: 'idleLayout',
  }),
  o('Repos', 'kaomoji-choice', 'Humeur kawaii', 'smile', { configKey: 'kaomojiChoice' }),
  o('Repos', 'reactive-companions', 'Compagnons réactifs (nuit, soleil, survol, casque)', true, { configKey: 'reactiveCompanions' }),
  o('Repos', 'day-progress-bar', 'Barre discrète de progression de la journée (2 px)', false, { configKey: 'dayProgressBar' }),
  o('Repos', 'custom-idle-text', 'Texte libre au repos', 'En mode flow', { configKey: 'customIdleText' }),
  o('Repos', 'countdown-label', 'Titre du compte à rebours', 'Pause', { configKey: 'countdownLabel' }),
  o('Repos', 'countdown-target-iso', 'Échéance (ISO)', '', { configKey: 'countdownTargetIso' }),
  o('Repos', 'enable-weather', 'Météo locale au repos (opt-in)', false, { configKey: 'enableWeather' }),
  o('Repos', 'weather-city', 'Ville pour la météo', 'Paris', { configKey: 'weatherCity' }),
  o('Repos', 'enable-system-idle', 'Mesures CPU / Mémoire au repos (opt-in)', false, { configKey: 'enableSystemIdle' }),

  o('Animations', 'bounce-strength', 'Intensité du rebond (%)', 55, { min: 0, max: 100, configKey: 'bounceStrength' }),
  o('Animations', 'reduce-motion', 'Réduire les animations', false, { configKey: 'reduceMotion' }),

  o('Écrans', 'monitor-index', 'Écran (-1 = principal)', -1, { min: -1, max: 7, configKey: 'monitorIndex' }),
  o('Écrans', 'hide-fullscreen', 'Masquer en plein écran', true, { configKey: 'hideOnFullscreen' }),
  o('Écrans', 'hide-sharing', 'Masquer pendant un partage d’écran', true, { configKey: 'hideSharing' }),
  o('Écrans', 'lock-screen-pill', 'Pilule sobre sur l’écran verrouillé', true, { configKey: 'lockScreenPill' }),

  o('Gestes', 'swipe-tracks', 'Balayage horizontal : changer de morceau', true, { configKey: 'swipeTracks' }),
  o('Gestes', 'scroll-action', 'Action de la molette', 'volume', {
    choices: [['volume', 'Volume'], ['brightness', 'Luminosité'], ['track', 'Morceau'], ['none', 'Aucune']],
    configKey: 'scrollAction',
  }),
  o('Gestes', 'left-click-action', 'Action clic gauche', 'expand', { configKey: 'leftClickAction' }),
  o('Gestes', 'right-click-action', 'Action clic droit', 'hub', { configKey: 'rightClickAction' }),
  o('Gestes', 'enable-dual-activity', 'Deux activités à la fois', true, { configKey: 'enableDualActivity' }),

  o('Alertes', 'alert-duration-sec', 'Durée des alertes (s)', 4, { min: 2, max: 15, configKey: 'alertDurationSec' }),
  o('Alertes', 'alert-priority', 'Priorité des alertes', 'all', {
    choices: [['all', 'Toutes'], ['important', 'Importantes'], ['minimal', 'Minimales']],
    configKey: 'alertPriority',
  }),
  o('Alertes', 'quiet-hours-enabled', 'Heures silencieuses', false, { configKey: 'quietHoursEnabled' }),
  o('Alertes', 'quiet-hours-start', 'Début des heures silencieuses', '22:00', { configKey: 'quietHoursStart' }),
  o('Alertes', 'quiet-hours-end', 'Fin des heures silencieuses', '07:00', { configKey: 'quietHoursEnd' }),
  o('Alertes', 'enable-command-alert', 'Fin de commande / git push', true, { configKey: 'enableCommandAlert' }),
  o('Alertes', 'command-min-seconds', 'Durée minimale d’une commande (s)', 10, { min: 3, max: 600, configKey: 'commandMinSeconds' }),
  o('Alertes', 'enable-dnd-alert', 'Ne pas déranger', true, { configKey: 'enableDndAlert' }),
  o('Alertes', 'enable-screenshot-action', 'Miniature de capture', true, { configKey: 'enableScreenshotAction' }),
  o('Alertes', 'enable-usb-alert', 'Clé USB et éjection', true, { configKey: 'enableUsbAlert' }),
  o('Alertes', 'action-duration-sec', 'Durée du bouton d’action (s)', 6, { min: 3, max: 30, configKey: 'actionDurationSec' }),
  o('Alertes', 'enable-calendar-alert', 'Rappel de rendez-vous', true, { configKey: 'enableCalendarAlert' }),
  o('Alertes', 'calendar-lead-minutes', 'Rappel avant le rendez-vous (min)', 10, { min: 1, max: 60, configKey: 'calendarLeadMinutes' }),
  o('Alertes', 'enable-network-alert', 'Alertes réseau', true, { configKey: 'enableNetworkAlert' }),
  o('Alertes', 'enable-vpn-alert', 'Alertes VPN', true, { configKey: 'enableVpnAlert' }),
  o('Alertes', 'enable-capslock-alert', 'Alerte verrouillage majuscules', true, { configKey: 'enableCapsLockAlert' }),
  o('Alertes', 'enable-updates-alert', 'Mises à jour Fedora (opt-in)', false, { configKey: 'enableUpdatesAlert' }),
  o('Alertes', 'enable-temp-alert', 'Alerte température (opt-in)', false, { configKey: 'enableTempAlert' }),
  o('Alertes', 'enable-mem-alert', 'Alerte mémoire élevée (opt-in)', false, { configKey: 'enableMemAlert' }),
  o('Alertes', 'enable-download-alert', 'Avancement des téléchargements', false, { configKey: 'enableDownloadAlert' }),
  o('Alertes', 'enable-color-picker-toast', 'Sélecteur de couleur / Copié', true, { configKey: 'enableColorPickerToast' }),
  o('Alertes', 'smart-battery-alert', 'Alerte charge et décharge intelligente', true, { configKey: 'smartBatteryAlert' }),
  o('Alertes', 'battery-charge-limit', 'Seuil d’alerte charge haute (%)', 80, { min: 60, max: 95, configKey: 'batteryChargeLimitPct' }),
  o('Alertes', 'battery-discharge-low', 'Seuil d’alerte décharge basse (%)', 20, { min: 10, max: 35, configKey: 'batteryDischargeLowPct' }),

  o('Surveillance', 'monitored-sites', 'Sites à surveiller (séparés par des virgules)', '', { configKey: 'monitoredSites' }),
  o('Surveillance', 'health-interval-minutes', 'Intervalle de vérification (min)', 5, { min: 1, max: 60, configKey: 'healthIntervalMinutes' }),
  o('Surveillance', 'disk-threshold', 'Alerte disque sous (% libre, 0 = jamais)', 10, { min: 0, max: 50, configKey: 'diskThreshold' }),

  o('Règles', 'auto-rule-night', 'Profil automatique la nuit', false, { configKey: 'autoRuleNight' }),
  o('Règles', 'auto-rule-night-profile', 'Profil nocturne', 'focus', { configKey: 'autoRuleNightProfile' }),
  o('Règles', 'auto-rule-battery', 'Profil sur batterie faible', false, { configKey: 'autoRuleBattery' }),
  o('Règles', 'auto-rule-battery-pct', 'Seuil batterie (%)', 25, { min: 5, max: 50, configKey: 'autoRuleBatteryPct' }),
  o('Règles', 'auto-rule-battery-profile', 'Profil batterie faible', 'minimal', { configKey: 'autoRuleBatteryProfile' }),
];

const STORE = 'ilot-extra-options-v14';

export function cleanExtras(raw: unknown): Record<string, ExtraValue> {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(
    EXTRA_OPTIONS.map((opt) => {
      let v = input[opt.key];
      if (typeof v !== typeof opt.value) v = opt.value;
      if (typeof v === 'number') {
        const min = opt.min ?? -10000;
        const max = opt.max ?? 10000;
        v = Math.round(Math.min(max, Math.max(min, Number.isFinite(v) ? v : (opt.value as number))));
      }
      if (opt.choices && !opt.choices.some(([id]) => id === v)) {
        v = opt.value;
      }
      return [opt.key, v as ExtraValue];
    })
  );
}

export function extrasFromConfig(config: IslandConfig): Record<string, ExtraValue> {
  const raw: Record<string, unknown> = {};
  for (const opt of EXTRA_OPTIONS) {
    if (opt.configKey && opt.configKey in config) {
      raw[opt.key] = config[opt.configKey];
    } else {
      raw[opt.key] = opt.value;
    }
  }
  return cleanExtras(raw);
}

export function loadExtras(): Record<string, ExtraValue> {
  try {
    return cleanExtras(JSON.parse(globalThis.localStorage?.getItem(STORE) ?? '{}'));
  } catch {
    return cleanExtras({});
  }
}

export function saveExtras(values: Record<string, ExtraValue>): void {
  try {
    globalThis.localStorage?.setItem(STORE, JSON.stringify(values));
  } catch {
    /* stockage local indisponible */
  }
}

export function escapeXmlText(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeXmlAttr(s: string): string {
  return escapeXmlText(s).replace(/"/g, '&quot;');
}

function escapeGVariantString(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function extraSchemaKeys(values?: Record<string, ExtraValue>): string {
  const clean = cleanExtras(values ?? loadExtras());
  return EXTRA_OPTIONS.map(({ key, label, min, max }) => {
    const v = clean[key];
    const type = typeof v === 'boolean' ? 'b' : typeof v === 'number' ? 'i' : 's';
    const def = type === 's' ? `'${escapeXmlText(escapeGVariantString(String(v)))}'` : String(v);
    const range = type === 'i' ? `<range min="${min ?? 0}" max="${max ?? 100}"/>` : '';
    return `    <key name="${key}" type="${type}"><default>${def}</default>${range}<summary>${escapeXmlText(label)}</summary></key>\n`;
  }).join('');
}

export function deduplicateSchemaXml(schemaXml: string): string {
  const seen = new Set<string>();
  return schemaXml.replace(
    /^[ \t]*<key\s+name="([^"]+)"[\s\S]*?<\/key>[ \t]*\n?/gm,
    (match, name: string) => {
      if (seen.has(name)) return '';
      seen.add(name);
      return match;
    }
  );
}
