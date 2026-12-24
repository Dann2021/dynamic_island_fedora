import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  DEFAULT_CONFIG,
  decodeConfigShareHash,
  encodeConfigShareHash,
  isQuietHoursActive,
  sanitizeConfig,
} from './configValidation';
import { applyExtensionUpgrades, type ExtensionAssetBundle } from './upgradeCore';

function loadAssetsFromDisk(): ExtensionAssetBundle {
  const dir = path.resolve(process.cwd(), 'src/extension');
  const iconsDir = path.join(dir, 'icons');
  const icons: Record<string, string> = {};
  for (const file of fs.readdirSync(iconsDir)) {
    if (file.endsWith('.svg')) {
      icons[file] = fs.readFileSync(path.join(iconsDir, file), 'utf-8');
    }
  }
  return {
    extensionJs: fs.readFileSync(path.join(dir, 'extension.js'), 'utf-8'),
    prefsJs: fs.readFileSync(path.join(dir, 'prefs.js'), 'utf-8'),
    upgradesCss: fs.readFileSync(path.join(dir, 'upgrades.css'), 'utf-8'),
    keysXml: fs.readFileSync(path.join(dir, 'keys.xml'), 'utf-8'),
    activitiesJs: fs.readFileSync(path.join(dir, 'activities.js'), 'utf-8'),
    lockJs: fs.readFileSync(path.join(dir, 'lock.js'), 'utf-8'),
    shellHook: fs.readFileSync(path.join(dir, 'ilot-shell.sh'), 'utf-8'),
    icons,
  };
}

test('DEFAULT_CONFIG enforces pure compact media and valid bounds', () => {
  assert.equal(DEFAULT_CONFIG.compactShowTitle, false);
  assert.ok(DEFAULT_CONFIG.compactWidth >= 50);
  assert.equal(DEFAULT_CONFIG.compactInnerHeight, 26);
  assert.equal(DEFAULT_CONFIG.idleLayout, 'edges');
  assert.equal(DEFAULT_CONFIG.idleContent, 'cat');
  assert.equal(DEFAULT_CONFIG.enableWeather, false);
  assert.equal(DEFAULT_CONFIG.enableSystemIdle, false);
  assert.equal(DEFAULT_CONFIG.monitoredSites, '');
  assert.equal(DEFAULT_CONFIG.reactiveCompanions, true);
  assert.equal(DEFAULT_CONFIG.dayProgressBar, false);
  assert.equal(DEFAULT_CONFIG.smartBatteryAlert, true);
  assert.equal(DEFAULT_CONFIG.batteryChargeLimitPct, 80);
  assert.equal(DEFAULT_CONFIG.batteryDischargeLowPct, 20);
});

test('sanitizeConfig clamps invalid dimensions and supports cute idle modes', () => {
  const cleaned = sanitizeConfig({
    compactWidth: 30,
    compactInnerHeight: 10,
    idleLayout: 'center',
    waveCount: 40,
    idleContent: 'tux',
    barColor: 'invalid-color',
    quietHoursStart: '99:99',
    batteryChargeLimitPct: 120,
    batteryDischargeLowPct: 2,
  });
  assert.equal(cleaned.compactWidth, 50);
  assert.equal(cleaned.compactInnerHeight, 16);
  assert.equal(cleaned.idleLayout, 'center');
  assert.equal(cleaned.waveCount, 9);
  assert.equal(cleaned.idleContent, 'tux');
  assert.equal(cleaned.barColor, '#000000');
  assert.equal(cleaned.quietHoursStart, '22:00');
  assert.equal(cleaned.batteryChargeLimitPct, 95);
  assert.equal(cleaned.batteryDischargeLowPct, 10);
});

test('share hash encode/decode roundtrip preserves config', () => {
  const custom = sanitizeConfig({
    ...DEFAULT_CONFIG,
    idleContent: 'eyes',
    waveColor: '#30D158',
    waveCount: 7,
    customIdleText: 'Salut Fedora',
  });
  const encoded = encodeConfigShareHash(custom);
  const decoded = decodeConfigShareHash(encoded);
  assert.deepEqual(decoded, custom);
});

test('isQuietHoursActive handles daytime and overnight ranges', () => {
  const late = new Date(2026, 0, 1, 23, 30);
  const morning = new Date(2026, 0, 1, 6, 15);
  const noon = new Date(2026, 0, 1, 12, 0);
  assert.equal(isQuietHoursActive(true, '22:00', '07:00', late), true);
  assert.equal(isQuietHoursActive(true, '22:00', '07:00', morning), true);
  assert.equal(isQuietHoursActive(true, '22:00', '07:00', noon), false);
  assert.equal(isQuietHoursActive(false, '22:00', '07:00', late), false);
});

test('v14 generated bundle includes lock.js, activities.js, ilot-shell.sh and 18 icons', () => {
  const files = applyExtensionUpgrades(DEFAULT_CONFIG, loadAssetsFromDisk());
  const paths = new Set(files.map((f) => f.path));
  assert.ok(paths.has('extension.js'));
  assert.ok(paths.has('prefs.js'));
  assert.ok(paths.has('stylesheet.css'));
  assert.ok(paths.has('activities.js'));
  assert.ok(paths.has('lock.js'));
  assert.ok(paths.has('ilot-shell.sh'));
  const iconCount = files.filter((f) => f.path.startsWith('icons/') && f.path.endsWith('.svg')).length;
  assert.equal(iconCount, 18);
});

test('metadata.json targets GNOME 50/51 with unlock-dialog session mode and v15', () => {
  const files = applyExtensionUpgrades(DEFAULT_CONFIG, loadAssetsFromDisk());
  const metaFile = files.find((f) => f.filename === 'metadata.json');
  assert.ok(metaFile);
  const meta = JSON.parse(metaFile.content);
  assert.equal(meta.version, 15);
  assert.deepEqual(meta['session-modes'], ['user', 'unlock-dialog']);
  assert.ok(meta['shell-version'].includes('50'));
  assert.ok(meta['shell-version'].includes('51'));
});

test('generated GSettings XML has zero duplicate keys and includes v15 keys', () => {
  const files = applyExtensionUpgrades(DEFAULT_CONFIG, loadAssetsFromDisk());
  const xmlFile = files.find((f) => f.filename.endsWith('.gschema.xml'));
  assert.ok(xmlFile);
  const names = [...xmlFile.content.matchAll(/<key\s+name="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(names.length, new Set(names).size, 'Duplicate GSettings keys found!');
  assert.ok(names.includes('hide-fullscreen'));
  assert.ok(!names.includes('hide-on-fullscreen'));
  assert.ok(names.includes('wave-speed'));
  assert.ok(names.includes('quiet-hours-enabled'));
  assert.ok(names.includes('lock-screen-pill'));
  assert.ok(names.includes('reactive-companions'));
  assert.ok(names.includes('day-progress-bar'));
  assert.ok(names.includes('smart-battery-alert'));
  assert.ok(names.includes('battery-charge-limit'));
  assert.ok(names.includes('battery-discharge-low'));
});

test('generated extension.js includes v15 companions, smart battery hysteresis, and cleanup', () => {
  const files = applyExtensionUpgrades(DEFAULT_CONFIG, loadAssetsFromDisk());
  const ext = files.find((f) => f.filename === 'extension.js')!.content;
  assert.ok(!ext.includes('affectsInputRegion'));
  assert.ok(!ext.includes('window.alert'));
  assert.ok(ext.includes('_scanLocalIcons'));
  assert.ok(ext.includes('_remoteHandles'));
  assert.ok(ext.includes('_bubbleClickId'));
  assert.ok(ext.includes('this._activities?.destroy()'));
  assert.ok(ext.includes('this._lockPill?.destroy()'));
  assert.ok(ext.includes('this._dayProgressStrip = null'));
  assert.ok(ext.includes('this._highBatteryAlerted'));
  assert.ok(ext.includes('this._pomoCompletedCount'));
  for (const mode of ['cat', 'eyes', 'mochi', 'tux', 'cloud', 'hourglass', 'plant', 'binary-clock', 'day-progress', 'orbit']) {
    assert.ok(ext.includes(`mode === '${mode}'`), `Missing idle mode ${mode} in extension.js`);
  }
});

test('lock.js shows zero private media, notifications, or shelf content', () => {
  const lockJs = fs.readFileSync(path.resolve(process.cwd(), 'src/extension/lock.js'), 'utf-8');
  assert.ok(!lockJs.includes('mpris'));
  assert.ok(!lockJs.includes('notif'));
  assert.ok(!lockJs.includes('shelf'));
  assert.ok(lockJs.includes('destroy()'));
});

test('no generated stylesheet or source uses window.alert or Wayland halo box-shadow: 0 ', () => {
  const cfgContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Configurator.tsx'), 'utf-8');
  const appContent = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
  assert.ok(!cfgContent.includes('window.alert'));
  assert.ok(!appContent.includes('window.alert'));
  const files = applyExtensionUpgrades(DEFAULT_CONFIG, loadAssetsFromDisk());
  const css = files.find((f) => f.filename === 'stylesheet.css')!.content;
  assert.ok(!css.includes('box-shadow: 0 '));
});

test('bugfix regressions: clock hiding, pure media, GJS safety, prefs, and install script', async () => {
  const { generateInstallScript, getFedoraInstallCommand } = await import('./extensionGenerator');
  const files = applyExtensionUpgrades(DEFAULT_CONFIG, loadAssetsFromDisk());
  const ext = files.find((f) => f.filename === 'extension.js')!.content;
  const prefs = files.find((f) => f.filename === 'prefs.js')!.content;
  const css = files.find((f) => f.filename === 'stylesheet.css')!.content;

  // Hardened clock hiding + cleanup
  assert.ok(css.includes('.ilot-clock-hidden'));
  assert.ok(ext.includes('_centerBoxChildId'));
  assert.ok(ext.includes('_iconSignals'));
  assert.ok(ext.includes('this._destroyed'));

  // Absolute Music Rule in compact media branch
  assert.ok(ext.includes('let showingMedia = false;'));
  assert.ok(ext.includes('!showingMedia && !this._osdActive && !this._toastActive'));
  assert.ok(ext.includes('const idleMode = this._getString(\'idle-content\', DEFAULT_IDLE_CONTENT);'));

  // GJS safety & preference wiring
  assert.ok(ext.includes('IsPresent'));
  assert.ok(ext.includes('state === 1 || state === 4'));
  assert.ok(ext.includes("startsWith('/')"));
  assert.ok(ext.includes("left-click-action"));
  assert.ok(ext.includes("right-click-action"));
  assert.ok(ext.includes("scroll-action"));
  assert.ok(ext.includes("this._idleText(idleMode)"));
  assert.ok(ext.includes("'sites', 'weather'"));

  // prefs.js lists sites & weather idle modes
  assert.ok(prefs.includes("['sites'"));
  assert.ok(prefs.includes("['weather'"));

  // install script & command
  const installSh = generateInstallScript();
  assert.ok(installSh.includes("tr -dc '0-9'"));
  assert.ok(installSh.includes('-lt 50'));
  assert.ok(installSh.includes('v15'));
  assert.ok(getFedoraInstallCommand().includes('-v15.zip'));

  // Width 50px, inner height, idle layout edges, and ambient waves never hidden by unread notif
  const xml = files.find((f) => f.filename.endsWith('.gschema.xml'))!.content;
  assert.ok(xml.includes('<range min="50" max="280"/>'));
  assert.ok(xml.includes('name="compact-inner-height"'));
  assert.ok(xml.includes('name="idle-layout"'));
  assert.ok(prefs.includes('compact-inner-height'));
  assert.ok(prefs.includes('idle-layout'));
  assert.ok(ext.includes('_getCompactInnerHeight'));
  assert.ok(ext.includes('this._compactTrigger.x_align = Clutter.ActorAlign.FILL;'));
  assert.ok(!ext.includes('if (this._notifUnread) this._compactNotifDot.show();\n                    else this._idleWaveBox.show();'));
  assert.ok(ext.includes('if (this._idleWaveBox?.visible) animateIdleBars(this._idleWaveBars);'));
});

