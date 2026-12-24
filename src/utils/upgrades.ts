// Enveloppe Vite : charge les fichiers bruts de src/extension/ et délègue à upgradeCore.ts
import type { GeneratedFile, IslandConfig } from '../types/island';
import extensionJs from '../extension/extension.js?raw';
import prefsJs from '../extension/prefs.js?raw';
import upgradesCss from '../extension/upgrades.css?raw';
import keysXml from '../extension/keys.xml?raw';
import activitiesJs from '../extension/activities.js?raw';
import lockJs from '../extension/lock.js?raw';
import shellHook from '../extension/ilot-shell.sh?raw';
import { applyExtensionUpgrades } from './upgradeCore';

const rawIcons = import.meta.glob('../extension/icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const icons: Record<string, string> = Object.fromEntries(
  Object.entries(rawIcons).map(([path, content]) => [path.split('/').pop() ?? path, content])
);

export function generateAllExtensionFiles(config: IslandConfig): GeneratedFile[] {
  return applyExtensionUpgrades(config, {
    extensionJs,
    prefsJs,
    upgradesCss,
    keysXml,
    activitiesJs,
    lockJs,
    shellHook,
    icons,
  });
}
