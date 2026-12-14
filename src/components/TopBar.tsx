import { Download, Moon, Sun } from 'lucide-react';

interface TopBarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onExportCsv: () => void;
}

export function TopBar({
  isDark,
  onToggleTheme,
  onExportCsv,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-teal-900/20 bg-teal-950 text-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Strefa 1: Jednowierszowa nazwa */}
        <a
          href="#top"
          className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 rounded-sm"
        >
          Transport Mode Comparator
        </a>

        {/* Strefa 2: Czyste linki nawigacyjne do sekcji */}
        <nav
          aria-label="Nawigacja po sekcjach"
          className="hidden items-center gap-6 text-sm font-medium text-teal-100/90 md:flex"
        >
          <a
            href="#rekomendacja"
            className="transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Rekomendacja
          </a>
          <a
            href="#mapa-tras"
            className="transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Mapa tras
          </a>
          <a
            href="#ranking"
            className="transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Ranking
          </a>
          <a
            href="#wrazliwosc"
            className="transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Wrażliwość
          </a>
          <a
            href="#metodyka"
            className="transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Metodyka
          </a>
        </nav>

        {/* Strefa 3: Eksport CSV oraz przełącznik motywu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Eksport CSV</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw'}
            title={isDark ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-teal-800 bg-teal-900/60 text-teal-100 transition-colors hover:bg-teal-800 hover:text-white shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 dark:border-slate-700 dark:bg-slate-800"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
