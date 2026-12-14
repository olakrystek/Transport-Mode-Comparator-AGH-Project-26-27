import { Download } from 'lucide-react';
import {
  ComparatorSummary,
  formatNum,
} from '../utils/calculations';

interface RankingTableProps {
  summary: ComparatorSummary;
  onExportCsv: () => void;
}

export function RankingTable({ summary, onExportCsv }: RankingTableProps) {
  return (
    <section
      id="ranking"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            03. Ranking wariantów
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Wynik 0–100 pkt; wyższy oznacza korzystniejszy wariant. Ograniczenia są sprawdzane przed wyborem.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-600 whitespace-nowrap shrink-0 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Eksport wyników CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2.5 pr-4 font-semibold uppercase tracking-wide">
                Gałąź
              </th>
              <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide">
                Koszt [€]
              </th>
              <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide">
                Czas [dni]
              </th>
              <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide">
                Odjazdy/tydz.
              </th>
              <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide">
                Punkty
              </th>
              <th className="py-2.5 pl-4 font-semibold uppercase tracking-wide">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {summary.results.map((r) => {
              const isWinner = summary.recommended?.id === r.id;
              return (
                <tr
                  key={r.id}
                  className={
                    isWinner
                      ? 'bg-teal-50/70 dark:bg-teal-950/30'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                  }
                >
                  <td className={`py-3 pr-4 font-semibold ${r.meta.textClass}`}>
                    {r.meta.name}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-slate-800 tabular-nums dark:text-slate-200">
                    {formatNum(r.costEur, 2)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-slate-800 tabular-nums dark:text-slate-200">
                    {formatNum(r.timeDays, 2)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-slate-800 tabular-nums dark:text-slate-200">
                    {r.weeklyDepartures}
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {formatNum(r.score, 1)}
                  </td>
                  <td className="py-3 pl-4">
                    {isWinner ? (
                      <span className="font-semibold text-teal-700 dark:text-teal-400">
                        Rekomendowany
                      </span>
                    ) : r.isFeasible ? (
                      <span className="text-slate-600 dark:text-slate-400">
                        Dopuszczalny
                      </span>
                    ) : (
                      <span className="text-rose-700 dark:text-rose-400">
                        {r.failedReasons.join(', ')}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
