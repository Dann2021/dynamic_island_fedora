import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  clamp,
  formatClock,
  formatFileSize,
  formatSeconds,
  hexToRgbNormalized,
  hexToRgba,
  inferFileKind,
  sanitizeConfig,
  sanitizeHexColor,
} from './configValidation';
import {
  EXTENSION_SCHEMA_ID,
  EXTENSION_UUID,
  generateAllExtensionFiles,
  generateExtensionJs,
  generateGSchemaXml,
  generateInstallScript,
  generateMetadataJson,
  generatePrefsJs,
  generateStylesheetCss,
} from './extensionGenerator';

test('sanitizeConfig allows compactWidth down to 50px, expandedWidth min 360px, and clamps out-of-range values', () => {
  const result = sanitizeConfig({
    mode: 'pill',
    compactWidth: 20,
    compactHeight: 5,
    expandedWidth: 300,
    cornerRadius: 100,
    earSize: 40,
    topOffset: 50,
    horizontalOffset: -900,
    surfaceOpacity: 20,
    surfaceColor: 'bad',
    fontFamily: 'sf-rounded',
    fontScale: 200,
    hoverDelayMs: 999,
    autoCollapseSec: 99,
    defaultTimerMin: 999,
    animationDurationMs: 2000,
    accentColor: 'invalid',
  });

  assert.equal(result.mode, 'pill');
  assert.equal(result.compactWidth, 50);
  assert.equal(result.compactHeight, 26);
  assert.equal(result.expandedWidth, 360);
  assert.equal(result.cornerRadius, 28);
  assert.equal(result.earSize, 0);
  assert.equal(result.topOffset, 16);
  assert.equal(result.horizontalOffset, -300);
  assert.equal(result.surfaceOpacity, 70);
  assert.equal(result.surfaceColor, '#000000');
  assert.equal(result.fontFamily, 'sf-rounded');
  assert.equal(result.fontScale, 120);
  assert.equal(result.hoverDelayMs, 500);
  assert.equal(result.autoCollapseSec, 15);
  assert.equal(result.defaultTimerMin, 5);
  assert.equal(result.animationDurationMs, 700);
  assert.equal(result.accentColor, '#0A84FF');
  assert.equal(DEFAULT_CONFIG.hideClockOnBar, true);
  assert.equal(DEFAULT_CONFIG.idleContent, 'ambient');
});

test('compactWidth accepts 50 and 80 px cleanly', () => {
  assert.equal(sanitizeConfig({ compactWidth: 50 }).compactWidth, 50);
  assert.equal(sanitizeConfig({ compactWidth: 80 }).compactWidth, 80);
});

test('notch mode always enforces topOffset = 0 and keeps valid earSize', () => {
  const result = sanitizeConfig({ mode: 'notch', topOffset: 12, earSize: 15 });
  assert.equal(result.topOffset, 0);
  assert.equal(result.earSize, 15);
});

test('metadata.json is valid JSON v11 containing GNOME Shell 45-50 keys', () => {
  const raw = generateMetadataJson({ ...DEFAULT_CONFIG, gnomeVersion: '50' });
  const parsed = JSON.parse(raw);

  assert.equal(parsed.uuid, EXTENSION_UUID);
  assert.equal(parsed['settings-schema'], EXTENSION_SCHEMA_ID);
  assert.equal(parsed.version, 11);
  assert.ok(Array.isArray(parsed['shell-version']));
  assert.ok(parsed['shell-version'].includes('48'));
  assert.ok(parsed['shell-version'].includes('49'));
  assert.ok(parsed['shell-version'].includes('50'));
});

test('stylesheet.css matches Apple Dynamic Island v11 (ambient idle, notifications, squircle 36px, min-height 0, no tab header, no box-shadow)', () => {
  const css = generateStylesheetCss({
    ...DEFAULT_CONFIG,
    mode: 'pill',
    surfaceColor: '#0B0B0D',
    compactWidth: 80,
    cornerRadius: 24,
    surfaceOpacity: 88,
    accentColor: '#51A2DA',
    fontFamily: 'inter',
    fontScale: 110,
    tabularNums: true,
    topOffset: 8,
  });

  assert.match(css, /rgba\(11, 11, 13, 0\.88\)/);
  assert.match(css, /border-radius:\s*36px;/);
  assert.match(css, /\.ilot-idle-lens/);
  assert.match(css, /\.ilot-idle-wave-box/);
  assert.match(css, /\.ilot-compact-notif-dot/);
  assert.match(css, /\.ilot-notif-title/);
  assert.match(css, /\.ilot-wave-bar-lg/);
  assert.match(css, /\.ilot-play-glyph-btn/);
  assert.match(css, /\.ilot-capsule-narrow/);
  assert.match(css, /\.ilot-progress-area/);
  assert.match(css, /#51A2DA/);
  assert.match(css, /"Inter"/);
  assert.match(css, /font-feature-settings:\s*"tnum"/);
  assert.match(css, /min-height:\s*0;/);
  assert.match(css, /box-shadow:\s*none;/);
  assert.doesNotMatch(css, /box-shadow:\s*0\s+/);
  assert.doesNotMatch(css, /ilot-tabs-row/);
  assert.doesNotMatch(css, /ilot-metric-card/);
  assert.doesNotMatch(css, /ilot-header-clock/);
});

test('extension.js v11 matches Apple Dynamic Island layout, default-hides clock cleanly, fits top panel height, spaces compact media, and signals notifications', () => {
  const js50 = generateExtensionJs({
    ...DEFAULT_CONFIG,
    mode: 'notch',
    gnomeVersion: '50',
    compactWidth: 80,
    expandedWidth: 440,
    earSize: 14,
    horizontalOffset: 25,
    idleContent: 'ambient',
    clockFormat: '24h',
    showSeconds: false,
    hoverDelayMs: 80,
    autoCollapseSec: 0,
    defaultTimerMin: 15,
    modules: {
      ...DEFAULT_CONFIG.modules,
      media: true,
      timer: true,
      notifications: true,
    },
  });

  // Pure Apple layout: ambient idle lens + wave, NO tabs row, NO System monitor, harmonic 6-bar waveform
  assert.doesNotMatch(js50, /ilot-tabs-row/);
  assert.doesNotMatch(js50, /_buildSystemView/);
  assert.doesNotMatch(js50, /PROGRESS_TRACK_WIDTH/);
  assert.match(js50, /const DEFAULT_IDLE_CONTENT = 'ambient'/);
  assert.match(js50, /_buildIdleLens/);
  assert.match(js50, /_buildIdleWave/);
  assert.match(js50, /this\._wavePhase \+= 0\.58/);
  assert.match(js50, /_buildWaveform/);
  assert.match(js50, /\[6, 13, 21, 12, 17, 8\]/);
  assert.match(js50, /_formatAppleTime/);
  assert.match(js50, /_remainingLabel/);
  assert.match(js50, /alarm-symbolic/);
  assert.match(js50, /this\._progressBar = new St\.DrawingArea/);
  assert.match(js50, /Math\.max\(360, this\._getInt\('expanded-width'/);

  // Clock hiding ALWAYS honors user toggle (defaults to true) and hides container + menu + _clockDisplay
  assert.doesNotMatch(js50, /canSafelyHide = hideDefault && idleMode === 'clock'/);
  assert.match(js50, /const DEFAULT_HIDE_CLOCK = true;/);
  assert.match(js50, /_getClockActors\(\)/);
  assert.match(js50, /dateMenu\._clockDisplay/);
  assert.match(js50, /_watchClockContainer\(\)/);
  assert.match(js50, /actor\.hide\(\)/);

  // Compact height fits GNOME top bar cleanly & narrow media spaces art and wave left/right
  assert.match(js50, /_getCompactHeight\(\)/);
  assert.match(js50, /Main\.layoutManager\.panelBox\?\.height/);
  assert.match(js50, /\} else \{\s*this\._compactSpacer\.show\(\);/);

  // Live GNOME notification listener & view
  assert.match(js50, /Main\.messageTray/);
  assert.match(js50, /_initNotificationListener\(\)/);
  assert.match(js50, /notification-added/);
  assert.match(js50, /_buildNotifView\(\)/);
  assert.match(js50, /_clearNotification\(\)/);
  assert.match(js50, /this\._notifSources/);

  // GNOME 50 compatibility & click/hover fixes
  assert.match(js50, /orientation:\s*Clutter\.Orientation\.VERTICAL/);
  assert.match(js50, /Main\.layoutManager\.addTopChrome\(this\._root/);
  assert.doesNotMatch(js50, /affectsInputRegion/);
  assert.doesNotMatch(js50, /this\._capsule\.connect\('button-press-event'/);
  assert.match(js50, /style_class:\s*'ilot-root',\s*reactive:\s*true/);
  assert.match(js50, /this\._compactTrigger = new St\.Button/);
  assert.match(js50, /_refreshInputRegion\(\)/);
  assert.match(js50, /window-close-symbolic/);
  assert.match(js50, /notify::hover/);
  assert.match(js50, /global\.get_pointer\(\)/);
  assert.match(js50, /_startPointerWatch\(\)/);
  assert.match(js50, /ilot-capsule-narrow/);

  const js47 = generateExtensionJs({ ...DEFAULT_CONFIG, gnomeVersion: '47' });
  assert.match(js47, /vertical:\s*true/);
});

test('gschema XML, prefs.js, and install script support v11 without System keys', () => {
  const xml = generateGSchemaXml(DEFAULT_CONFIG);
  assert.match(xml, new RegExp(`id="${EXTENSION_SCHEMA_ID}"`));
  assert.match(xml, /<default>'ambient'<\/default>/);
  assert.match(xml, /<key name="hide-default-clock" type="b">\s*<default>true<\/default>/);
  assert.match(xml, /<range min="50" max="280"\/>/);
  assert.match(xml, /<range min="360" max="480"\/>/);
  assert.doesNotMatch(xml, /enable-system/);

  const prefs = generatePrefsJs();
  assert.match(prefs, /Îlot v11/);
  assert.doesNotMatch(prefs, /Îlot v9/);
  assert.match(prefs, /bindSpin\(geometryGroup, 'compact-width', 'Largeur compacte \(px\)', 50, 280, 2\)/);
  assert.match(prefs, /bindSpin\(geometryGroup, 'expanded-width', 'Largeur déployée \(px\)', 360, 480, 4\)/);
  assert.match(prefs, /Présence vivante/);
  assert.match(prefs, /Notifications en direct/);
  assert.doesNotMatch(prefs, /Uniquement si l\\'îlot affiche l\\'heure/);
  assert.doesNotMatch(prefs, /enable-system/);

  const install = generateInstallScript(DEFAULT_CONFIG);
  assert.match(install, /Îlot v11/);
  assert.match(install, /gsettings --schemadir/);
  assert.match(install, /hide-default-clock true/);
  assert.match(install, /glib-compile-schemas/);
});

test('generateAllExtensionFiles returns all 7 downloadable files', () => {
  const files = generateAllExtensionFiles(DEFAULT_CONFIG);
  assert.equal(files.length, 7);
});

test('helper formatters and color utilities work accurately', () => {
  assert.equal(clamp(NaN, 10, 20), 10);
  assert.equal(sanitizeHexColor('#51a2da'), '#51A2DA');
  assert.equal(hexToRgba('#0A84FF', 0.25), 'rgba(10, 132, 255, 0.25)');
  assert.deepEqual(hexToRgbNormalized('#000000'), [0, 0, 0]);
  assert.deepEqual(hexToRgbNormalized('#FFFFFF'), [1, 1, 1]);
  assert.equal(formatClock(new Date('2026-12-23T09:05:07'), '24h', false), '09:05');
  assert.equal(formatClock(new Date('2026-12-23T09:05:07'), '24h', true), '09:05:07');
  assert.equal(formatClock(new Date('2026-12-23T14:05:07'), '12h', false), '2:05 PM');
  assert.equal(formatSeconds(305), '05:05');
  assert.equal(formatSeconds(-5), '00:00');
  assert.equal(formatFileSize(2048), '2 Ko');
  assert.equal(formatFileSize(2_500_000), '2,4 Mo');
  assert.equal(inferFileKind('photo.png'), 'image');
  assert.equal(inferFileKind('ilot.zip'), 'archive');
  assert.equal(inferFileKind('extension.js'), 'code');
  assert.equal(inferFileKind('notes.pdf'), 'doc');
});
