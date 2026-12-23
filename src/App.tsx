import { Check, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CodeInspector } from './components/CodeInspector';
import { Configurator } from './components/Configurator';
import { DesktopPreview } from './components/DesktopPreview';
import { Header } from './components/Header';
import { InstallGuide } from './components/InstallGuide';
import type { ExtensionPresetId, IslandConfig, IslandModules, WallpaperId } from './types/island';
import { DEFAULT_CONFIG, PRESET_CONFIGS, sanitizeConfig } from './utils/configValidation';
import { EXTENSION_UUID } from './utils/extensionGenerator';
import { downloadExtensionZip } from './utils/zipDownload';

const STORAGE_KEY = 'ilot-fedora-gnome-config-v4';

function loadInitialConfig(): IslandConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return sanitizeConfig(JSON.parse(raw) as Partial<IslandConfig>);
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function App() {
  const [config, setConfig] = useState<IslandConfig>(loadInitialConfig);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Storage unavailable
    }
  }, [config]);

  const handlePatchConfig = (patch: Partial<IslandConfig>) => {
    setConfig((prev) => sanitizeConfig({ ...prev, ...patch }));
  };

  const handleToggleModule = (key: keyof IslandModules) => {
    setConfig((prev) =>
      sanitizeConfig({
        ...prev,
        modules: {
          ...prev.modules,
          [key]: !prev.modules[key],
        },
      })
    );
  };

  const handleApplyPreset = (presetId: ExtensionPresetId) => {
    const preset = PRESET_CONFIGS[presetId];
    setConfig((prev) =>
      sanitizeConfig({
        ...prev,
        ...preset.patch,
        modules: preset.patch.modules ?? prev.modules,
      })
    );
  };

  const handleChangeWallpaper = (wallpaper: WallpaperId) => {
    setConfig((prev) => ({ ...prev, wallpaper }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadNotice(null);
    try {
      const filename = await downloadExtensionZip(config);
      setDownloadNotice(`Archive ${filename} prête dans vos téléchargements.`);
      window.setTimeout(() => setDownloadNotice(null), 5000);
    } catch {
      setDownloadNotice('Impossible de créer l’archive ZIP sur ce navigateur.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070708] text-[#F5F5F7]">
      <Header onDownload={handleDownload} isDownloading={isDownloading} />

      <main>
        {/* Hero & Live Interactive MacBook Pro / Fedora Preview */}
        <section id="apercu" className="pt-10 pb-20 sm:pt-12 sm:pb-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center mb-9 sm:mb-10">
              <p className="text-xs font-medium text-[#98989D] mb-3">
                Extension GNOME Shell {config.gnomeVersion} · Fedora Workstation · Wayland
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-semibold tracking-tight leading-[1.08] text-[#F5F5F7] [text-wrap:balance]">
                L’élégance du MacBook Pro, sur votre bureau Fedora.
              </h1>
              <p className="mt-4 text-base text-[#98989D] leading-relaxed [text-wrap:balance]">
                Testez les animations fluides ci-dessous, ajustez la forme et les modules, puis téléchargez votre extension GNOME prête à installer.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0A84FF] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#1E8FFF] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{isDownloading ? 'Préparation…' : 'Télécharger pour Fedora'}</span>
                </button>
                <a
                  href="#personnaliser"
                  className="inline-flex items-center rounded-full px-6 py-3 text-sm font-medium text-[#D1D1D6] ring-1 ring-white/[0.14] hover:bg-white/[0.06] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
                >
                  Personnaliser
                </a>
              </div>

              {downloadNotice && (
                <p
                  role="status"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#30D158]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{downloadNotice}</span>
                </p>
              )}
            </div>

            <DesktopPreview config={config} onChangeWallpaper={handleChangeWallpaper} />

            {/* Clean inline metadata row (no pills, no nested cards) */}
            <div className="mt-10 grid grid-cols-1 gap-6 border-t border-white/[0.07] pt-8 sm:grid-cols-3">
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F5F7]">
                  Animations sur ressort
                </p>
                <p className="mt-1 text-sm text-[#98989D] leading-relaxed">
                  Courbes Clutter natives calibrées pour des ouvertures et fermetures fluides à 60 ou 120 Hz.
                </p>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F5F7]">
                  Intégration MPRIS &amp; D-Bus
                </p>
                <p className="mt-1 text-sm text-[#98989D] leading-relaxed">
                  Pilote automatiquement Spotify, Firefox, VLC ou Rhythmbox sans configuration supplémentaire.
                </p>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F5F7]">
                  Préférences Libadwaita
                </p>
                <p className="mt-1 text-sm text-[#98989D] leading-relaxed">
                  Modifiez les dimensions et les modules à tout moment depuis l’application Extensions de Fedora.
                </p>
              </div>
            </div>
          </div>
        </section>

        <Configurator
          config={config}
          onChange={handlePatchConfig}
          onToggleModule={handleToggleModule}
          onApplyPreset={handleApplyPreset}
          onReset={handleReset}
        />

        <CodeInspector
          config={config}
          onDownload={handleDownload}
          isDownloading={isDownloading}
        />

        <InstallGuide onDownload={handleDownload} isDownloading={isDownloading} />
      </main>

      <footer className="border-t border-white/[0.07] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8 text-xs text-[#8E8E93]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-[#F5F5F7]">Îlot</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{EXTENSION_UUID}</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#apercu" className="hover:text-[#F5F5F7] transition-colors">Aperçu</a>
            <a href="#personnaliser" className="hover:text-[#F5F5F7] transition-colors">Personnaliser</a>
            <a href="#fichiers" className="hover:text-[#F5F5F7] transition-colors">Fichiers</a>
            <a href="#installation" className="hover:text-[#F5F5F7] transition-colors">Installation</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
