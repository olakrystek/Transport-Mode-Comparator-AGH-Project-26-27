import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import {
  MODE_META,
  MODE_ORDER,
  ModeParameters,
  TransportModeId,
} from '../data/logisticsModel';

interface EditableDataSectionProps {
  modeParams: Record<TransportModeId, ModeParameters>;
  onUpdateParam: (
    modeId: TransportModeId,
    field: keyof ModeParameters,
    value: number
  ) => void;
  onResetRouteParams: () => void;
}

export function EditableDataSection({
  modeParams,
  onUpdateParam,
  onResetRouteParams,
}: EditableDataSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  const fields: {
    key: keyof ModeParameters;
    label: string;
    step: number;
    min: number;
  }[] = [
    { key: 'mainKm', label: 'Główna [km]', step: 50, min: 1 },
    { key: 'deliveryKm', label: 'Dowóz [km]', step: 10, min: 0 },
    { key: 'speedKmh', label: 'Prędkość [km/h]', step: 1, min: 1 },
    { key: 'ratePerTkm', label: 'Stawka [€/t·km]', step: 0.005, min: 0 },
    { key: 'fixedCostEur', label: 'Stałe [€]', step: 10, min: 0 },
    { key: 'handlingHours', label: 'Obsługa [h]', step: 1, min: 0 },
    { key: 'weeklyDepartures', label: 'Odjazdy/tydz.', step: 1, min: 0 },
    { key: 'maxWeightTons', label: 'Limit [t]', step: 1, min: 1 },
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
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
            05. Edytowalne dane wejściowe i założenia
          </span>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {isOpen ? 'Zwiń' : 'Rozwiń edycję parametrów'}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-slate-200 px-5 pb-5 pt-4 dark:border-slate-800">
          <p className="mb-4 text-xs text-slate-600 dark:text-slate-400">
            Wszystkie parametry są założeniami symulacyjnymi. Odległość główna i dowozowa stanowią szacunki dla relacji. Zmiany dotyczą aktualnej trasy.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold uppercase tracking-wide">
                    Gałąź
                  </th>
                  {fields.map((f) => (
                    <th
                      key={f.key}
                      className="px-1.5 py-2 font-semibold uppercase tracking-wide whitespace-nowrap"
                    >
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {MODE_ORDER.map((modeId) => {
                  const p = modeParams[modeId];
                  return (
                    <tr key={modeId}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                        {MODE_META[modeId].name}
                      </td>
                      {fields.map((f) => (
                        <td key={f.key} className="px-1.5 py-2">
                          <input
                            type="number"
                            min={f.min}
                            step={f.step}
                            value={p[f.key]}
                            aria-label={`${MODE_META[modeId].name} — ${f.label}`}
                            onChange={(e) =>
                              onUpdateParam(
                                modeId,
                                f.key,
                                Math.max(f.min, Number(e.target.value) || 0)
                              )
                            }
                            className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onResetRouteParams}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Przywróć dane relacji</span>
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              0 odjazdów = brak usługi w modelu. Dowóz: 0,10 €/t·km i 45 km/h; koszt stały obejmuje obsługę terminalową.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
