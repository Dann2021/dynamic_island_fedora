// Logique pure de fusion v15 (testable sous Node.js sans import.meta.glob ni ?raw)
import type { GeneratedFile, IslandConfig } from '../types/island';
import {
  EXTRA_OPTIONS,
  deduplicateSchemaXml,
  extraSchemaKeys,
  extrasFromConfig,
} from './extraOptions';
import { generateAllExtensionFiles as generateBase } from './extensionGenerator';

export interface ExtensionAssetBundle {
  extensionJs: string;
  prefsJs: string;
  upgradesCss: string;
  keysXml: string;
  activitiesJs: string;
  lockJs: string;
  shellHook: string;
  icons: Record<string, string>;
}

// Réglages qui possèdent déjà une ligne dédiée dans les pages principales de prefs.js
const HAS_PRIMARY_ROW =
  /^(native-mode|compact-inner-height|idle-layout|top-distance|card-radius|wave-color|wave-speed|reduce-motion|monitor-index|hide-fullscreen|hide-sharing|lock-screen-pill|swipe-tracks|enable-dual-activity|custom-idle-text|style-preset|reactive-companions|day-progress-bar|smart-battery-alert|battery-charge-limit|battery-discharge-low)$/;

const EXTRA_COPY_SNIPPET = `mkdir -p "\${TARGET_DIR}/icons"
cp -r "\${SCRIPT_DIR}/icons/." "\${TARGET_DIR}/icons/"
cp "\${SCRIPT_DIR}/activities.js" "\${SCRIPT_DIR}/lock.js" "\${SCRIPT_DIR}/ilot-shell.sh" "\${TARGET_DIR}/"
chmod +x "\${TARGET_DIR}/ilot-shell.sh"
if [ -f "\${HOME}/.bashrc" ] && ! grep -qs "ilot-shell.sh" "\${HOME}/.bashrc"; then
  printf '\\n# Hook Îlot (fin de commande longue)\\n[ -f "%s/ilot-shell.sh" ] && . "%s/ilot-shell.sh"\\n' "\${TARGET_DIR}" "\${TARGET_DIR}" >> "\${HOME}/.bashrc"
fi
`;

const EXTRA_UNINSTALL_NOTE = `if [ -f "\${HOME}/.bashrc" ] && grep -qs "ilot-shell.sh" "\${HOME}/.bashrc"; then
  echo "Note : pensez à retirer la ligne ilot-shell.sh de ~/.bashrc si vous ne la souhaitez plus."
fi
`;

export function applyExtensionUpgrades(
  config: IslandConfig,
  assets: ExtensionAssetBundle
): GeneratedFile[] {
  const base = generateBase(config);
  const extras = extrasFromConfig(config);
  const rowsJson = JSON.stringify(
    EXTRA_OPTIONS.filter((o) => !HAS_PRIMARY_ROW.test(o.key)).map((o) => [
      o.key,
      o.label,
      typeof o.value === 'boolean' ? 'b' : typeof o.value === 'number' ? 'i' : 's',
      o.min ?? 0,
      o.max ?? 0,
    ])
  );

  const files = base.map((file): GeneratedFile => {
    let content = file.content;

    let description = file.description;
    if (file.filename === 'extension.js') {
      // Conserve les constantes géométriques et modules calculés à partir du configurateur
      content = assets.extensionJs.replace(/^const ([A-Z_]+) = .*;$/gm, (line, name) =>
        file.content.match(new RegExp(`^const ${name} = .*;$`, 'm'))?.[0] ?? line
      );
      description = 'Cœur ESM v15 : musique pure, compagnons réactifs (chat, yeux, mochi, tux, nuage, sablier, plante), horloge binaire, progression du jour et batterie intelligente.';
    } else if (file.filename === 'prefs.js') {
      content = assets.prefsJs.replace('__EXTRA_ROWS__', () => rowsJson);
      description = 'Préférences GTK4 / Libadwaita v15 alignées sur le schéma GSettings (93 clés uniques).';
    } else if (file.filename === 'stylesheet.css') {
      content = `${content}\n\n${assets.upgradesCss}`;
      description = 'Feuille de style unifiée v15 (aucun halo box-shadow sous Wayland, pilule verrouillée et hub).';
    } else if (file.filename.endsWith('.gschema.xml')) {
      const injected = `${assets.keysXml}\n${extraSchemaKeys(extras)}`;
      // Remplace toute ancienne clé hide-on-fullscreen et déduplique strictement
      content = content.replace(/^[ \t]*<key\s+name="hide-on-fullscreen"[\s\S]*?<\/key>[ \t]*\n?/gm, '');
      content = content.replace('</schema>', () => `${injected}  </schema>`);
      content = deduplicateSchemaXml(content);
      description = 'Schéma GSettings v15 dédupliqué et prêt pour glib-compile-schemas --strict.';
    } else if (file.filename === 'install.sh') {
      content = content.replace('cp "${SCRIPT_DIR}/metadata.json"', (m) => `${EXTRA_COPY_SNIPPET}${m}`);
      description = 'Installateur Fedora v15 (copie les modules, icônes SVG et le hook bash idempotent).';
    } else if (file.filename === 'uninstall.sh') {
      content = `${content.trimEnd()}\n\n${EXTRA_UNINSTALL_NOTE}`;
      description = 'Désinstallateur propre avec rappel pour ~/.bashrc.';
    } else if (file.filename === 'metadata.json') {
      const meta = JSON.parse(content) as Record<string, unknown>;
      const shellVersions = Array.isArray(meta['shell-version'])
        ? (meta['shell-version'] as string[])
        : ['50'];
      meta['version'] = 15;
      meta['session-modes'] = ['user', 'unlock-dialog'];
      meta['shell-version'] = [...new Set([...shellVersions, '50', '51'])];
      meta['description'] =
        'Dynamic Island inspiré d’Apple pour Fedora GNOME 50 : musique pure, compagnons réactifs (nuit/soleil/survol), Tux, nuage, sablier, plante Focus, horloge binaire et alerte batterie intelligente.';
      content = JSON.stringify(meta, null, 2);
      description = 'Métadonnées GNOME Shell 45–51 avec session-modes unlock-dialog (v15).';
    }

    return { ...file, description, content };
  });

  const makeExtra = (
    path: string,
    content: string,
    language: GeneratedFile['language'],
    description: string
  ): GeneratedFile => ({
    path,
    filename: path.split('/').pop() ?? path,
    language,
    description,
    content,
  });

  const iconEntries = Object.entries(assets.icons)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, svg]) =>
      makeExtra(`icons/${name}`, svg, 'svg', `Icône vectorielle symbolique ${name}`)
    );

  return [
    ...files,
    makeExtra(
      'activities.js',
      assets.activitiesJs,
      'javascript',
      'Alertes fin de commande, Ne pas déranger, capture, USB, réseau, Majuscules, agenda, sites et disque.'
    ),
    makeExtra(
      'lock.js',
      assets.lockJs,
      'javascript',
      'Pilule sobre pour l’écran verrouillé (heure uniquement, aucune donnée privée).'
    ),
    makeExtra(
      'ilot-shell.sh',
      assets.shellHook,
      'bash',
      'Hook bash idempotent signalant la fin des commandes longues (git push, build, deploy).'
    ),
    ...iconEntries,
  ];
}
