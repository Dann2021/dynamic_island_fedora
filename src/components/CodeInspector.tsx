import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { IslandConfig } from '../types/island';
import { EXTENSION_UUID, generateAllExtensionFiles } from '../utils/extensionGenerator';

interface CodeInspectorProps {
  config: IslandConfig;
  onDownload: () => void;
  isDownloading: boolean;
}

export function CodeInspector({ config, onDownload, isDownloading }: CodeInspectorProps) {
  const files = useMemo(() => generateAllExtensionFiles(config), [config]);
  const [selectedPath, setSelectedPath] = useState(files[0].path);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback ignored cleanly in restricted contexts
    }
  };

  return (
    <section id="fichiers" className="border-t border-white/[0.07] py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-10">
          <div>
            <p className="text-xs font-medium text-[#98989D] mb-2">
              {EXTENSION_UUID} · {files.length} fichiers prêts pour GNOME {config.gnomeVersion}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F7]">
              Code source généré
            </h2>
          </div>

          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-[#0A84FF] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1E8FFF] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDownloading ? 'Création de l’archive…' : 'Télécharger l’archive ZIP'}</span>
          </button>
        </div>

        {/* Single-elevation IDE window */}
        <div className="overflow-hidden rounded-2xl bg-[#0D0D10] ring-1 ring-white/[0.09]">
          {/* File list + Code area */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Sidebar file tree */}
            <div
              role="tablist"
              aria-label="Fichiers de l'extension"
              className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-white/[0.07] bg-[#0B0B0D] p-2 flex lg:flex-col gap-1 overflow-x-auto"
            >
              {files.map((file) => {
                const active = file.path === activeFile.path;
                const displayName = file.filename.endsWith('.gschema.xml')
                  ? 'ilot.gschema.xml'
                  : file.filename;
                return (
                  <button
                    key={file.path}
                    role="tab"
                    type="button"
                    title={file.path}
                    aria-selected={active}
                    onClick={() => setSelectedPath(file.path)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] ${
                      active
                        ? 'bg-white/[0.11] text-[#F5F5F7] font-medium'
                        : 'text-[#98989D] hover:bg-white/[0.05] hover:text-[#D1D1D6]'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                    <span className="font-mono">{displayName}</span>
                  </button>
                );
              })}
            </div>

            {/* Code viewport */}
            <div className="lg:col-span-9 flex flex-col min-w-0">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-medium text-[#F5F5F7] truncate">
                    {activeFile.path}
                  </p>
                  <p className="text-xs text-[#98989D] truncate mt-0.5">
                    {activeFile.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-[#F5F5F7] hover:bg-white/[0.15] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
                >
                  {copiedPath === activeFile.path ? (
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

              <pre className="studio-scroll max-h-[460px] overflow-auto p-5 text-[12.5px] leading-relaxed font-mono text-[#E5E5EA]">
                <code>{activeFile.content}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
