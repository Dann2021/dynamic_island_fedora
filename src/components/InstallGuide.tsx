import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { EXTENSION_UUID } from '../utils/extensionGenerator';

interface InstallGuideProps {
  onDownloadZip: () => void;
}

const COMMANDS = [
  {
    id: 'unzip',
    title: '1. Extraire l’archive téléchargée',
    code: `unzip -o ~/Téléchargements/${EXTENSION_UUID}-v15.zip -d /tmp/ilot-v15 && cd /tmp/ilot-v15`,
  },
  {
    id: 'install',
    title: '2. Installer et compiler le schéma GSettings',
    code: `chmod +x install.sh uninstall.sh ilot-shell.sh && ./install.sh`,
  },
  {
    id: 'enable',
    title: '3. Activer l’extension sous Fedora 44 / GNOME 50',
    code: `gnome-extensions enable ${EXTENSION_UUID}\ngnome-extensions prefs ${EXTENSION_UUID}`,
  },
  {
    id: 'logs',
    title: '4. Dépannage : lire les journaux en cas de souci',
    code: `journalctl --user -b -o cat /usr/bin/gnome-shell | grep -i ilot`,
  },
];

const LIMITATIONS: Array<[string, string, string]> = [
  ['Volume par application', 'Partiel', 'Ouvre les paramètres sonores GNOME (pavucontrol / wpctl) depuis le hub clic droit, sans surcharger le lecteur musical.'],
  ['Fin de git push / déploiement', 'Hook bash', 'Requiert le hook ilot-shell.sh sourcé dans ~/.bashrc (adaptable manuellement pour zsh/fish).'],
  ['Progression des téléchargements', 'Selon l’appli', 'Visible uniquement si le navigateur ou l’application expose un signal freedesktop standard.'],
  ['Météo / santé de sites', 'Opt-in', 'Désactivés par défaut ; nécessitent curl et une connexion sortante.'],
  ['CPU / Mémoire / Température', 'Opt-in', 'Lecture locale /proc et /sys/class/thermal uniquement si vous activez l’option.'],
  ['Mises à jour Fedora', 'Opt-in', 'Désactivé par défaut pour éviter de lancer dnf en tâche de fond.'],
  ['Tests GNOME 50 / Wayland réels', 'À tester en local', 'Ce studio en ligne ne dispose ni de glib-compile-schemas ni d’une session GNOME Shell 50 Wayland réelle.'],
];

export function InstallGuide({ onDownloadZip }: InstallGuideProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-5 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-semibold tracking-tight text-white">
            Installation sur Fedora GNOME 50
          </h1>
          <p className="mt-1.5 text-sm text-white/55">
            Décompressez, exécutez <span className="font-mono text-white/80">install.sh</span>, puis reconnectez votre session Wayland si nécessaire.
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#08090C] hover:bg-white/90"
        >
          <Download className="h-4 w-4" />
          <span>Télécharger v15 (.zip)</span>
        </button>
      </div>

      <div className="space-y-4">
        {COMMANDS.map((cmd) => (
          <div key={cmd.id} className="rounded-2xl border border-white/[0.08] bg-[#0E1015] p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-white">{cmd.title}</h2>
              <button
                type="button"
                onClick={() => copy(cmd.id, cmd.code)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-2.5 py-1 text-xs text-white/75 hover:bg-white/[0.12] hover:text-white"
              >
                {copiedId === cmd.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedId === cmd.id ? 'Copié' : 'Copier'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl bg-black/50 p-3 font-mono text-[12px] text-white/85">
              <code>{cmd.code}</code>
            </pre>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
          Limites connues sous GNOME / Wayland
        </h2>
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1015]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-white/45">
              <tr>
                <th className="px-4 py-2.5 font-medium">Fonction</th>
                <th className="px-4 py-2.5 font-medium">Statut</th>
                <th className="px-4 py-2.5 font-medium">Détail honnête</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/75">
              {LIMITATIONS.map(([feat, status, detail]) => (
                <tr key={feat}>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-white/90">{feat}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-amber-300/90">{status}</td>
                  <td className="px-4 py-3 text-white/60">{detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
