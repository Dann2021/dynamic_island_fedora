import { useMemo, useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import type { IslandConfig } from '../types/island';
import { generateAllExtensionFiles } from '../utils/upgrades';

interface CodeInspectorProps {
  config: IslandConfig;
}

export function CodeInspector({ config }: CodeInspectorProps) {
  const files = useMemo(() => generateAllExtensionFiles(config), [config]);
  const [selectedPath, setSelectedPath] = useState(files[0]?.path ?? 'extension.js');
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-semibold tracking-tight text-white">
            Fichiers générés · Îlot v14
          </h1>
          <p className="mt-1 text-sm text-white/55">
            {files.length} fichiers prêts pour Fedora 44 / GNOME Shell 50 (incluant activities.js, lock.js, ilot-shell.sh et les 18 icônes SVG).
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/15"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copié' : 'Copier ce fichier'}</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="ilot-scroll max-h-[70vh] space-y-1 overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#0E1015] p-2.5">
          {files.map((file) => {
            const active = activeFile?.path === file.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                  active ? 'bg-white/12 font-medium text-white' : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="truncate font-mono">{file.path}</span>
              </button>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D12]">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 text-xs text-white/60">
            <span className="font-mono text-white/90">{activeFile?.path}</span>
            <span className="hidden truncate pl-4 sm:inline">{activeFile?.description}</span>
          </div>
          <pre className="ilot-scroll max-h-[68vh] overflow-auto p-4 font-mono text-[12px] leading-relaxed text-white/82">
            <code>{activeFile?.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
