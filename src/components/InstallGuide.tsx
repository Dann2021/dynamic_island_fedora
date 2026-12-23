import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';
import { EXTENSION_UUID, getFedoraInstallCommand } from '../utils/extensionGenerator';

interface InstallGuideProps {
  onDownload: () => void;
  isDownloading: boolean;
}

interface CommandBlockProps {
  id: string;
  label: string;
  command: string;
  copiedId: string | null;
  onCopy: (id: string, text: string) => void;
}

function CommandBlock({ id, label, command, copiedId, onCopy }: CommandBlockProps) {
  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl bg-[#0D0D10] px-4 py-3 ring-1 ring-white/[0.08]">
      <code className="font-mono text-xs sm:text-[12.5px] leading-relaxed text-[#E5E5EA] break-words whitespace-pre-wrap min-w-0">
        {command}
      </code>
      <button
        type="button"
        onClick={() => onCopy(id, command)}
        aria-label={`Copier : ${label}`}
        className="inline-flex self-start sm:self-center items-center gap-1.5 rounded-lg bg-white/[0.08] px-2.5 py-1.5 text-xs font-medium text-[#F5F5F7] hover:bg-white/[0.15] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
      >
        {copiedId === id ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#30D158]" aria-hidden="true" />
            <span>Copié</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copier</span>
          </>
        )}
      </button>
    </div>
  );
}

export function InstallGuide({ onDownload, isDownloading }: InstallGuideProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  const depsCmd = 'sudo dnf install -y glib2-devel unzip gnome-extensions-app rsms-inter-fonts';
  const installCmd = getFedoraInstallCommand();
  const prefsCmd = `gnome-extensions prefs ${EXTENSION_UUID}`;
  const infoCmd = `gnome-extensions info ${EXTENSION_UUID}`;
  const removeCmd = `bash /tmp/ilot/uninstall.sh`;

  return (
    <section id="installation" className="border-t border-white/[0.07] py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="max-w-2xl pb-12">
          <p className="text-xs font-medium text-[#98989D] mb-2">
            Guide Fedora Workstation · Wayland et X11
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F7]">
            Installer Îlot v12 en trois étapes
          </h2>
          <p className="mt-3 text-base text-[#98989D] leading-relaxed">
            L’archive contient vos réglages actuels, le script d’installation automatique et la fenêtre de préférences native Libadwaita.
          </p>
        </div>

        <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
          {/* Step 1 */}
          <div className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                01. Télécharger l’archive
              </h3>
              <p className="mt-1.5 text-sm text-[#98989D] leading-relaxed">
                Récupérez <span className="font-mono text-[#D1D1D6]">{EXTENSION_UUID}.zip</span> dans votre dossier Téléchargements.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col justify-center gap-4">
              <div>
                <button
                  type="button"
                  onClick={onDownload}
                  disabled={isDownloading}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F7] px-5 py-2.5 text-xs font-semibold text-[#070708] hover:bg-white transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isDownloading ? 'Préparation…' : `Télécharger ${EXTENSION_UUID}.zip`}</span>
                </button>
              </div>
              <p className="text-xs text-[#98989D]">
                Prérequis Fedora + police style Apple (<code className="font-mono text-[#D1D1D6]">rsms-inter-fonts</code>) :
              </p>
              <CommandBlock id="deps" label="dépendances Fedora" command={depsCmd} copiedId={copiedId} onCopy={handleCopy} />
            </div>
          </div>

          {/* Step 2 */}
          <div className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                02. Lancer le script d’installation
              </h3>
              <p className="mt-1.5 text-sm text-[#98989D] leading-relaxed">
                Exécutez cette ligne dans le Terminal Fedora. Elle copie les fichiers, compile les schémas GSettings et active l’extension.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col justify-center">
              <CommandBlock id="install" label="commande d'installation" command={installCmd} copiedId={copiedId} onCopy={handleCopy} />
              <p className="mt-3 text-xs text-[#98989D]">
                Si votre dossier est en anglais (<code className="font-mono text-[#D1D1D6]">~/Downloads</code>), remplacez simplement <code className="font-mono text-[#D1D1D6]">Téléchargements</code> par <code className="font-mono text-[#D1D1D6]">Downloads</code>.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                03. Recharger la session GNOME
              </h3>
              <p className="mt-1.5 text-sm text-[#98989D] leading-relaxed">
                Sous Wayland (par défaut sur Fedora), fermez puis rouvrez votre session utilisateur. Sous X11, appuyez sur <span className="font-mono text-[#D1D1D6]">Alt+F2</span>, tapez <span className="font-mono text-[#D1D1D6]">r</span> puis Entrée.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col justify-center">
              <p className="text-xs text-[#98989D]">
                Après reconnexion, vérifiez que l’extension est bien chargée (<code className="font-mono text-[#D1D1D6]">ACTIVE</code>) :
              </p>
              <CommandBlock id="info" label="vérifier l'état de l'extension" command={infoCmd} copiedId={copiedId} onCopy={handleCopy} />
              <p className="mt-4 text-xs text-[#98989D]">
                Pour ajuster l’îlot plus tard depuis l’interface GTK4 / Libadwaita :
              </p>
              <CommandBlock id="prefs" label="ouvrir les préférences" command={prefsCmd} copiedId={copiedId} onCopy={handleCopy} />
              <p className="mt-4 text-xs text-[#98989D]">
                Désinstallation propre à tout moment :
              </p>
              <CommandBlock id="remove" label="désinstaller Îlot" command={removeCmd} copiedId={copiedId} onCopy={handleCopy} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
