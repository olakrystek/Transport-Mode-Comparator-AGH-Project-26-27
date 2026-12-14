import {
  SensitivityRow,
  formatNum,
} from '../utils/calculations';

interface SensitivitySectionProps {
  rows: SensitivityRow[];
}

export function SensitivitySection({ rows }: SensitivitySectionProps) {
  return (
    <section
      id="wrazliwosc"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            04. Analiza wrażliwości
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Porównanie rekomendacji przy różnych priorytetach oraz zmianie stawki głównej o ±20 p.p.
          </p>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Przy pozostałych parametrach bez zmian
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2.5 pr-4 font-semibold uppercase tracking-wide">
                Scenariusz
              </th>
              <th className="px-3 py-2.5 font-semibold uppercase tracking-wide">
                Rekomendacja
              </th>
              <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide">
                Koszt [€]
              </th>
              <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide">
                Czas [dni]
              </th>
              <th className="py-2.5 pl-3 text-right font-semibold uppercase tracking-wide">
                Odjazdy/tydz.
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                  {row.label}
                </td>
                <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                  {row.recommendedName}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-800 tabular-nums dark:text-slate-200">
                  {row.costEur !== null ? formatNum(row.costEur, 2) : '—'}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-800 tabular-nums dark:text-slate-200">
                  {row.timeDays !== null ? formatNum(row.timeDays, 2) : '—'}
                </td>
                <td className="py-2.5 pl-3 text-right font-mono text-slate-800 tabular-nums dark:text-slate-200">
                  {row.weeklyDepartures !== null ? row.weeklyDepartures : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
