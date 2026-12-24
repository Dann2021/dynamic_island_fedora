import { Download, Loader2 } from 'lucide-react';

export type StudioView = 'studio' | 'files' | 'guide';

interface HeaderProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

const NAV_ITEMS: Array<{ id: StudioView; label: string }> = [
  { id: 'studio', label: 'Studio en direct' },
  { id: 'files', label: 'Fichiers générés' },
  { id: 'guide', label: 'Installation & Guide' },
];

export function Header({
  activeView,
  onSelectView,
  onDownloadZip,
  isDownloading,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-white/[0.08] bg-[#08090C]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-5 w-9 items-center justify-center rounded-full bg-black ring-1 ring-white/20"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF]" />
          </span>
          <span className="font-[var(--font-display)] text-[15px] font-semibold tracking-tight text-white">
            Îlot
          </span>
          <span className="hidden text-xs text-white/40 sm:inline">v14 · Fedora GNOME 50</span>
        </button>

        <nav
          aria-label="Navigation principale"
          className="flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-white/55 hover:bg-white/[0.05] hover:text-white/90'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#08090C] transition hover:bg-white/90 disabled:opacity-60"
        >
          {isDownloading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>Télécharger (.zip)</span>
        </button>
      </div>
    </header>
  );
}
