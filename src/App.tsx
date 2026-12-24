import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Info } from 'lucide-react';
import { CodeInspector } from './components/CodeInspector';
import { Configurator } from './components/Configurator';
import { DesktopPreview } from './components/DesktopPreview';
import { Header, type StudioView } from './components/Header';
import { InstallGuide } from './components/InstallGuide';
import type {
  ConfigSectionId,
  CustomProfile,
  DemoTrack,
  IslandConfig,
  IslandState,
  ShelfFile,
  SimulatedAlert,
} from './types/island';
import {
  DEFAULT_CONFIG,
  decodeConfigShareHash,
  encodeConfigShareHash,
  getSectionResetPatch,
  loadCustomProfiles,
  sanitizeConfig,
  saveCustomProfiles,
} from './utils/configValidation';
import { downloadExtensionZip } from './utils/zipDownload';

const CONFIG_STORAGE_KEY = 'ilot-studio-config-v14';

const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 'midnight',
    title: 'Nuit sur Fedora',
    artist: 'Studio Nord',
    album: 'Aurore Boréale',
    durationSec: 224,
    source: 'Spotify',
  },
  {
    id: 'glass',
    title: 'Verre & Titane',
    artist: 'Camille Laurent',
    album: 'Minimal Sessions',
    durationSec: 198,
    source: 'Firefox',
  },
  {
    id: 'drift',
    title: 'Ligne d’horizon',
    artist: 'Solstice',
    album: 'Calme du soir',
    durationSec: 251,
    source: 'VLC',
  },
];

const INITIAL_SHELF: ShelfFile[] = [
  { id: '1', name: 'capture-fedora-50.png', sizeLabel: '1,4 Mo', kind: 'image' },
  { id: '2', name: 'notes-projet.md', sizeLabel: '18 Ko', kind: 'doc' },
  { id: '3', name: 'ilot-config.json', sizeLabel: '4 Ko', kind: 'code' },
];

const INITIAL_ALERTS: SimulatedAlert[] = [
  {
    id: 'a1',
    kind: 'command',
    title: 'npm run build : terminé',
    subtitle: '12 s',
    time: '14:22',
  },
  {
    id: 'a2',
    kind: 'bluetooth',
    title: 'AirPods Pro',
    subtitle: 'Connectés · 92 %',
    time: '14:08',
  },
];

function loadInitialConfig(): IslandConfig {
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#cfg=')) {
      const decoded = decodeConfigShareHash(hash.slice(5));
      if (decoded) return decoded;
    }
    const stored = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (stored) return sanitizeConfig(JSON.parse(stored));
  } catch {
    /* ignore */
  }
  return DEFAULT_CONFIG;
}

export function App() {
  const [view, setView] = useState<StudioView>('studio');
  const [config, setConfig] = useState<IslandConfig>(loadInitialConfig);
  const [history, setHistory] = useState<{ past: IslandConfig[]; future: IslandConfig[] }>({
    past: [],
    future: [],
  });
  const [customProfiles, setCustomProfiles] = useState<CustomProfile[]>(loadCustomProfiles);
  const [focusMode, setFocusMode] = useState(false);

  const [activeState, setActiveState] = useState<IslandState>('idle');
  const [expanded, setExpanded] = useState(false);
  const [companionMoodOverride, setCompanionMoodOverride] = useState<'auto' | 'day' | 'night' | 'hover'>('auto');
  const [focusSessionsCompleted, setFocusSessionsCompleted] = useState(2);

  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [trackPosSec, setTrackPosSec] = useState(86);

  const [timerDurationSec, setTimerDurationSec] = useState(DEFAULT_CONFIG.defaultTimerMin * 60);
  const [timerRemainingSec, setTimerRemainingSec] = useState(DEFAULT_CONFIG.defaultTimerMin * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [stopwatchSec, setStopwatchSec] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);

  const [osdKind] = useState<'volume' | 'brightness'>('volume');
  const [osdLevel, setOsdLevel] = useState(68);

  const [shelfFiles, setShelfFiles] = useState<ShelfFile[]>(INITIAL_SHELF);
  const [alertHistory, setAlertHistory] = useState<SimulatedAlert[]>(INITIAL_ALERTS);
  const [activeAlert, setActiveAlert] = useState<SimulatedAlert | null>(null);
  const [toast, setToast] = useState<{ message: string; ok?: boolean } | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const alertTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const currentTrack = DEMO_TRACKS[trackIndex];

  const notify = useCallback((message: string, ok = true) => {
    setToast({ message, ok });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      /* ignore */
    }
  }, [config]);

  const configRef = useRef(config);
  configRef.current = config;
  const timerRemainingRef = useRef(timerRemainingSec);
  timerRemainingRef.current = timerRemainingSec;

  useEffect(() => {
    const id = window.setInterval(() => {
      if (isPlaying) {
        setTrackPosSec((p) => (p + 1 >= currentTrack.durationSec ? 0 : p + 1));
      }
      if (timerRunning) {
        if (timerRemainingRef.current <= 1) {
          setTimerRunning(false);
          setTimerRemainingSec(0);
          setFocusSessionsCompleted((n) => n + 1);
          notify('Minuteur terminé ! Votre plante a poussé.');
        } else {
          setTimerRemainingSec((t) => Math.max(0, t - 1));
        }
      }
      if (stopwatchRunning) {
        setStopwatchSec((s) => s + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [currentTrack.durationSec, isPlaying, notify, stopwatchRunning, timerRunning]);

  useEffect(() => {
    return () => {
      if (alertTimerRef.current) window.clearTimeout(alertTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const updateConfig = useCallback((patch: Partial<IslandConfig>) => {
    const prev = configRef.current;
    const next = sanitizeConfig({
      ...prev,
      ...patch,
      activeProfile: patch.activeProfile ?? 'custom',
    });
    configRef.current = next;
    setConfig(next);
    setHistory((h) => ({
      past: [...h.past.slice(-24), prev],
      future: [],
    }));
  }, []);

  const handleUndo = () => {
    if (history.past.length === 0) return;
    const previous = history.past[history.past.length - 1];
    const current = configRef.current;
    configRef.current = previous;
    setConfig(previous);
    setHistory({
      past: history.past.slice(0, -1),
      future: [current, ...history.future.slice(0, 24)],
    });
  };

  const handleRedo = () => {
    if (history.future.length === 0) return;
    const next = history.future[0];
    const current = configRef.current;
    configRef.current = next;
    setConfig(next);
    setHistory({
      past: [...history.past.slice(-24), current],
      future: history.future.slice(1),
    });
  };

  const handleResetSection = (section: ConfigSectionId) => {
    updateConfig(getSectionResetPatch(section));
    notify('Section réinitialisée.');
  };

  const handleResetAll = () => {
    setHistory((h) => ({ past: [...h.past.slice(-24), config], future: [] }));
    setConfig(DEFAULT_CONFIG);
    notify('Configuration remise par défaut.');
  };

  const handleSaveCustomProfile = (name: string) => {
    const profile: CustomProfile = {
      id: `p-${Date.now()}`,
      name,
      config: { ...config, activeProfile: 'custom' },
    };
    const next = [...customProfiles, profile].slice(-12);
    setCustomProfiles(next);
    saveCustomProfiles(next);
    notify(`Profil « ${name} » enregistré.`);
  };

  const handleApplyCustomProfile = (profile: CustomProfile) => {
    updateConfig(profile.config);
    notify(`Profil « ${profile.name} » appliqué.`);
  };

  const handleDeleteCustomProfile = (id: string) => {
    const next = customProfiles.filter((p) => p.id !== id);
    setCustomProfiles(next);
    saveCustomProfiles(next);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ilot-v15-config.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Configuration JSON exportée.');
  };

  const handleImportJson = (text: string) => {
    try {
      const parsed = JSON.parse(text) as Partial<IslandConfig>;
      if (!parsed || typeof parsed !== 'object') throw new Error('invalid');
      updateConfig(parsed);
      notify('Configuration JSON importée.');
    } catch {
      notify('Fichier JSON invalide.', false);
    }
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeConfigShareHash(config);
    const url = `${window.location.origin}${window.location.pathname}#cfg=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      notify('Lien de partage copié.');
    } catch {
      notify('Impossible de copier le lien.', false);
    }
  };

  const handleDownloadZip = async () => {
    setIsDownloading(true);
    try {
      const filename = await downloadExtensionZip(config);
      notify(`Archive ${filename} prête.`);
    } catch {
      notify('Échec de génération de l’archive.', false);
    } finally {
      setIsDownloading(false);
    }
  };

  const triggerAlert = useCallback(
    (payload: Omit<SimulatedAlert, 'id' | 'time'>) => {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const alert: SimulatedAlert = { ...payload, id: `al-${Date.now()}`, time };
      setAlertHistory((prev) => [alert, ...prev].slice(0, 10));
      setActiveAlert(alert);
      setActiveState('notification');
      setExpanded(false);
      if (alertTimerRef.current) window.clearTimeout(alertTimerRef.current);
      alertTimerRef.current = window.setTimeout(() => {
        setActiveAlert(null);
      }, config.alertDurationSec * 1000);
    },
    [config.alertDurationSec]
  );

  const handleCopyColor = useCallback(
    async (hex: string) => {
      try {
        await navigator.clipboard?.writeText(hex);
      } catch {
        /* ignore */
      }
      if (config.enableColorPickerToast) {
        triggerAlert({ kind: 'copy', title: 'Copié', subtitle: hex });
      }
    },
    [config.enableColorPickerToast, triggerAlert]
  );

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F5F6F8]">
      <Header
        activeView={view}
        onSelectView={setView}
        onDownloadZip={handleDownloadZip}
        isDownloading={isDownloading}
      />

      {view === 'studio' && (
        <main className="mx-auto max-w-[1440px] px-5 py-6 sm:px-6">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="font-[var(--font-display)] text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Studio en direct
              </h1>
              <p className="mt-0.5 text-sm text-white/50">
                Ajustez chaque détail à droite — l’îlot réagit instantanément sur le bureau Fedora.
              </p>
            </div>
            <p className="text-xs text-white/40">
              Clic gauche : ouvrir · Clic droit : hub · Musique toujours épurée
            </p>
          </div>

          <div
            className={
              focusMode
                ? 'flex flex-col gap-6'
                : 'grid items-start gap-6 lg:grid-cols-[minmax(0,1.22fr)_minmax(360px,430px)]'
            }
          >
            <div className={focusMode ? '' : 'lg:sticky lg:top-20'}>
              <DesktopPreview
                config={config}
                activeState={activeState}
                expanded={expanded}
                onExpandedChange={setExpanded}
                onStateChange={setActiveState}
                onWallpaperChange={(wp) => updateConfig({ wallpaper: wp })}
                track={currentTrack}
                isPlaying={isPlaying}
                onTogglePlay={() => setIsPlaying((p) => !p)}
                onPrevTrack={() => {
                  setTrackIndex((i) => (i - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length);
                  setTrackPosSec(0);
                }}
                onNextTrack={() => {
                  setTrackIndex((i) => (i + 1) % DEMO_TRACKS.length);
                  setTrackPosSec(0);
                }}
                trackPosSec={trackPosSec}
                onSeekTrack={setTrackPosSec}
                timerRemainingSec={timerRemainingSec}
                timerDurationSec={timerDurationSec}
                timerRunning={timerRunning}
                onToggleTimer={() => {
                  if (timerRemainingSec === 0) setTimerRemainingSec(timerDurationSec);
                  setTimerRunning((r) => !r);
                }}
                onResetTimer={() => {
                  setTimerRunning(false);
                  setTimerRemainingSec(timerDurationSec);
                }}
                onSelectTimerMin={(min) => {
                  setTimerDurationSec(min * 60);
                  setTimerRemainingSec(min * 60);
                  setTimerRunning(true);
                }}
                stopwatchSec={stopwatchSec}
                stopwatchRunning={stopwatchRunning}
                onToggleStopwatch={() => setStopwatchRunning((r) => !r)}
                onResetStopwatch={() => {
                  setStopwatchRunning(false);
                  setStopwatchSec(0);
                }}
                osdKind={osdKind}
                osdLevel={osdLevel}
                onOsdLevelChange={setOsdLevel}
                shelfFiles={shelfFiles}
                onRemoveShelfFile={(id) => setShelfFiles((list) => list.filter((f) => f.id !== id))}
                onClearShelf={() => setShelfFiles([])}
                alertHistory={alertHistory}
                activeAlert={activeAlert}
                onTriggerAlert={triggerAlert}
                onCopyColor={handleCopyColor}
                focusMode={focusMode}
                onToggleFocusMode={() => setFocusMode((f) => !f)}
                companionMoodOverride={companionMoodOverride}
                focusSessionsCompleted={focusSessionsCompleted}
              />
            </div>

            <Configurator
              config={config}
              onChange={updateConfig}
              onResetSection={handleResetSection}
              onResetAll={handleResetAll}
              canUndo={history.past.length > 0}
              canRedo={history.future.length > 0}
              onUndo={handleUndo}
              onRedo={handleRedo}
              customProfiles={customProfiles}
              onSaveCustomProfile={handleSaveCustomProfile}
              onApplyCustomProfile={handleApplyCustomProfile}
              onDeleteCustomProfile={handleDeleteCustomProfile}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onCopyShareLink={handleCopyShareLink}
              onPreviewState={(st, exp) => {
                setActiveState(st);
                if (typeof exp === 'boolean') setExpanded(exp);
              }}
              companionMoodOverride={companionMoodOverride}
              onCompanionMoodOverride={setCompanionMoodOverride}
              focusSessionsCompleted={focusSessionsCompleted}
              onIncrementFocusSession={() => setFocusSessionsCompleted((n) => n + 1)}
            />
          </div>
        </main>
      )}

      {view === 'files' && <CodeInspector config={config} />}
      {view === 'guide' && <InstallGuide onDownloadZip={handleDownloadZip} />}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#151820]/95 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md"
        >
          {toast.ok !== false ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Info className="h-3.5 w-3.5 text-amber-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
