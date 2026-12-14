import { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { BIBLIOGRAPHY_SOURCES } from '../data/logisticsModel';

export function MethodologySection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      id="metodyka"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-xl"
      >
        <div className="flex items-center gap-2">
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
          )}
          <span className="text-base font-bold text-slate-900 dark:text-slate-100">
            06. Metodyka obliczeń i źródła danych
          </span>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {isOpen ? 'Zwiń' : 'Wzory WSM i bibliografia'}
        </span>
      </button>

      {isOpen && (
        <div className="space-y-5 border-t border-slate-200 px-5 pb-5 pt-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
          <div className="space-y-2.5">
            <p>
              <strong>Koszt całkowity (C):</strong>{' '}
              <span className="font-mono">
                C = koszt stały + masa × (odległość główna × stawka × mnożnik scenariusza + odległość dowozowa × 0,10)
              </span>
            </p>
            <p>
              <strong>Czas door-to-door (T):</strong>{' '}
              <span className="font-mono">
                T = (odległość główna / prędkość + dowóz / 45 + obsługa + 84 / częstotliwość) / 24
              </span>
              . Oczekiwanie 84/f odpowiada połowie odstępu między równomiernymi odjazdami w tygodniu (168 h / 2f).
            </p>
            <p>
              <strong>Ocena wielokryterialna (WSM):</strong>{' '}
              <span className="font-mono">
                S = 100 × (wC × Cmin/C + wT × Tmin/T + wA × f/fmax)
              </span>
              . Punkty odniesienia wyznaczane są z wariantów dostępnych technicznie dla masy ładunku. Wagi sumują się do 100%.
            </p>
            <p>
              <strong>Ograniczenia:</strong>{' '}
              masa ≤ limit ładowności, częstotliwość &gt; 0 i ≥ minimum, czas ≤ maksymalny termin, koszt ≤ budżet (jeśli ustawiony).
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="mb-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Źródła danych i bibliografia projektu
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {BIBLIOGRAPHY_SOURCES.map((src) => (
                <div
                  key={src.id}
                  className="flex flex-col justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {src.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {src.publisher} — {src.note}
                    </div>
                  </div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline dark:text-teal-400"
                  >
                    <span>Otwórz źródło</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
