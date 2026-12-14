import { RouteDefinition } from '../data/logisticsModel';
import {
  ComparatorSummary,
  formatEur,
  formatNum,
} from '../utils/calculations';

interface RecommendationSectionProps {
  route: RouteDefinition;
  weightTons: number;
  maxDays: number;
  summary: ComparatorSummary;
}

export function RecommendationSection({
  route,
  weightTons,
  maxDays,
  summary,
}: RecommendationSectionProps) {
  const {
    recommended,
    cheapestFeasible,
    fastestFeasible,
    mostAvailableFeasible,
    feasibleCount,
    results,
    maxCostAll,
    maxTimeAll,
    maxDeparturesAll,
  } = summary;

  // Zachowaj stałą kolejność gałęzi na wykresach słupkowych (Drogowy, Kolejowy, Morski, Lotniczy)
  const orderedModes = ['road', 'rail', 'sea', 'air']
    .map((id) => results.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <section id="rekomendacja" className="space-y-4">
      {/* Główny baner rekomendacji modelu */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          02. Rekomendacja modelu
        </p>

        {recommended ? (
          <>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {recommended.meta.name} — rekomendowany wariant
            </h1>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              Ocena{' '}
              <span className="font-mono font-semibold tabular-nums">
                {formatNum(recommended.score, 1)}/100 pkt
              </span>
              . Koszt{' '}
              <span className="font-mono font-semibold tabular-nums">
                {formatEur(recommended.costEur)}
              </span>
              , czas{' '}
              <span className="font-mono font-semibold tabular-nums">
                {formatNum(recommended.timeDays, 2)} dni
              </span>
              , dostępność{' '}
              <span className="font-mono font-semibold tabular-nums">
                {recommended.weeklyDepartures} odjazdów/tydz.
              </span>
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-rose-700 dark:text-rose-400">
              Brak wariantu dopuszczalnego
            </h1>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              Żadna gałąź transportu nie spełnia jednocześnie wszystkich zadanych ograniczeń (termin, budżet, masa lub częstotliwość). Złagodź parametry w panelu po lewej stronie.
            </p>
          </>
        )}

        <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {route.label} · {formatNum(weightTons, 1)} t ·{' '}
          {maxDays > 0 ? `termin ${formatNum(maxDays, 1)} dni` : 'bez limitu czasu'} ·{' '}
          {feasibleCount}/4 wariantów dopuszczalnych
        </p>
      </div>

      {/* 3 karty KPI dopuszczalnych wariantów */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Najniższy koszt (dopuszczalne)
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {cheapestFeasible ? formatEur(cheapestFeasible.costEur) : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {cheapestFeasible ? cheapestFeasible.meta.name : 'Brak wariantu'}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Najkrótszy czas (dopuszczalne)
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {fastestFeasible
              ? `${formatNum(fastestFeasible.timeDays, 2)} dni`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {fastestFeasible ? fastestFeasible.meta.name : 'Brak wariantu'}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Najwyższa dostępność (dopuszczalne)
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {mostAvailableFeasible
              ? `${mostAvailableFeasible.weeklyDepartures} /tydz.`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {mostAvailableFeasible
              ? mostAvailableFeasible.meta.name
              : 'Brak wariantu'}
          </p>
        </article>
      </div>

      {/* 3 czytelne wykresy paskowe porównawcze */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Wykres 1: Najniższy koszt [€] */}
        <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Najniższy koszt [€]
          </h3>
          <div className="space-y-3">
            {orderedModes.map((m) => {
              const pct = Math.max(4, (m.costEur / maxCostAll) * 100);
              return (
                <div key={m.id}>
                  <div className="mb-1 flex items-baseline justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">
                      {m.meta.name}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {formatNum(m.costEur, 2)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        m.isFeasible ? m.meta.barClass : m.meta.fadedBarClass
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            Jasny słupek: wariant niedopuszczalny.
          </p>
        </article>

        {/* Wykres 2: Najkrótszy czas [dni] */}
        <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Najkrótszy czas [dni]
          </h3>
          <div className="space-y-3">
            {orderedModes.map((m) => {
              const pct = Math.max(4, (m.timeDays / maxTimeAll) * 100);
              return (
                <div key={m.id}>
                  <div className="mb-1 flex items-baseline justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">
                      {m.meta.name}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {formatNum(m.timeDays, 2)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        m.isFeasible ? m.meta.barClass : m.meta.fadedBarClass
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            Jasny słupek: wariant niedopuszczalny.
          </p>
        </article>

        {/* Wykres 3: Najwyższa dostępność [/tydz.] */}
        <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Najwyższa dostępność [/tydz.]
          </h3>
          <div className="space-y-3">
            {orderedModes.map((m) => {
              const pct = Math.max(
                4,
                (m.weeklyDepartures / maxDeparturesAll) * 100
              );
              return (
                <div key={m.id}>
                  <div className="mb-1 flex items-baseline justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">
                      {m.meta.name}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {m.weeklyDepartures}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        m.isFeasible ? m.meta.barClass : m.meta.fadedBarClass
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            Jasny słupek: wariant niedopuszczalny.
          </p>
        </article>
      </div>
    </section>
  );
}
