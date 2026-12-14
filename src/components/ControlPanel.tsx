import {
  MODE_META,
  MODE_ORDER,
  ROUTES,
  RouteId,
  TEST_SCENARIOS,
  TestScenario,
  TransportModeId,
} from '../data/logisticsModel';
import { DecisionWeights } from '../utils/calculations';

interface ControlPanelProps {
  routeId: RouteId;
  onRouteChange: (id: RouteId) => void;
  weightTons: number;
  onWeightChange: (val: number) => void;
  maxDays: number;
  onMaxDaysChange: (val: number) => void;
  budgetEur: number;
  onBudgetChange: (val: number) => void;
  minDepartures: number;
  onMinDeparturesChange: (val: number) => void;
  weights: DecisionWeights;
  onWeightSliderChange: (key: keyof DecisionWeights, val: number) => void;
  activeScenarioId: string | null;
  onApplyScenario: (scenario: TestScenario) => void;
  rateChangePercent: number;
  onRateChangePercent: (val: number) => void;
  rateChangeTarget: 'all' | TransportModeId;
  onRateChangeTarget: (target: 'all' | TransportModeId) => void;
}

export function ControlPanel({
  routeId,
  onRouteChange,
  weightTons,
  onWeightChange,
  maxDays,
  onMaxDaysChange,
  budgetEur,
  onBudgetChange,
  minDepartures,
  onMinDeparturesChange,
  weights,
  onWeightSliderChange,
  activeScenarioId,
  onApplyScenario,
  rateChangePercent,
  onRateChangePercent,
  rateChangeTarget,
  onRateChangeTarget,
}: ControlPanelProps) {
  const sliderBg = (percent: number) => ({
    background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${percent}%, rgba(148, 163, 184, 0.3) ${percent}%, rgba(148, 163, 184, 0.3) 100%)`,
  });

  return (
    <aside
      aria-label="Parametry decyzji"
      className="w-full shrink-0 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:w-[300px]"
    >
      <div className="space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          01. Parametry decyzji
        </h2>

        {/* Relacja door-to-door */}
        <div>
          <label
            htmlFor="route-select"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Relacja door-to-door
          </label>
          <select
            id="route-select"
            value={routeId}
            onChange={(e) => onRouteChange(e.target.value as RouteId)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {Object.values(ROUTES).map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* Pola liczbowe parametrów przesyłki */}
        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="weight-input"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Masa ładunku [t]
            </label>
            <input
              id="weight-input"
              type="number"
              min={0.5}
              max={100}
              step={0.5}
              value={weightTons}
              onChange={(e) =>
                onWeightChange(Math.max(0.1, Number(e.target.value) || 0.1))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="max-days-input"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Maksymalny czas dostawy [dni]
            </label>
            <input
              id="max-days-input"
              type="number"
              min={0}
              max={90}
              step={1}
              value={maxDays}
              onChange={(e) =>
                onMaxDaysChange(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="budget-input"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Budżet [EUR] (0 = bez limitu)
            </label>
            <input
              id="budget-input"
              type="number"
              min={0}
              max={100000}
              step={100}
              value={budgetEur}
              onChange={(e) =>
                onBudgetChange(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="min-departures-input"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Minimum odjazdów / tydzień
            </label>
            <input
              id="min-departures-input"
              type="number"
              min={0}
              max={30}
              step={1}
              value={minDepartures}
              onChange={(e) =>
                onMinDeparturesChange(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="h-px bg-slate-200 dark:bg-slate-800" />

        {/* Wagi kryteriów */}
        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Wagi kryteriów
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Wagi są automatycznie normalizowane do 100%.
            </p>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="w-cost">Koszt</label>
              <span className="font-mono font-semibold tabular-nums">
                {weights.cost}%
              </span>
            </div>
            <input
              id="w-cost"
              type="range"
              min={0}
              max={100}
              value={weights.cost}
              onChange={(e) =>
                onWeightSliderChange('cost', Number(e.target.value))
              }
              style={sliderBg(weights.cost)}
              className="dss-slider"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="w-time">Czas</label>
              <span className="font-mono font-semibold tabular-nums">
                {weights.time}%
              </span>
            </div>
            <input
              id="w-time"
              type="range"
              min={0}
              max={100}
              value={weights.time}
              onChange={(e) =>
                onWeightSliderChange('time', Number(e.target.value))
              }
              style={sliderBg(weights.time)}
              className="dss-slider"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="w-avail">Dostępność</label>
              <span className="font-mono font-semibold tabular-nums">
                {weights.availability}%
              </span>
            </div>
            <input
              id="w-avail"
              type="range"
              min={0}
              max={100}
              value={weights.availability}
              onChange={(e) =>
                onWeightSliderChange('availability', Number(e.target.value))
              }
              style={sliderBg(weights.availability)}
              className="dss-slider"
            />
          </div>
        </div>

        <div className="h-px bg-slate-200 dark:bg-slate-800" />

        {/* Scenariusze testowe */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Scenariusze testowe
          </h3>
          <div className="flex flex-wrap gap-2">
            {TEST_SCENARIOS.map((sc) => {
              const active = activeScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onApplyScenario(sc)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-slate-200 dark:bg-slate-800" />

        {/* Symulacja zmiany stawki */}
        <div className="space-y-3">
          <div>
            <label
              htmlFor="rate-delta-input"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Zmiana stawki głównej [%]
            </label>
            <input
              id="rate-delta-input"
              type="number"
              min={-50}
              max={100}
              step={5}
              value={rateChangePercent}
              onChange={(e) =>
                onRateChangePercent(Number(e.target.value) || 0)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="rate-target-select"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Gałąź objęta zmianą
            </label>
            <select
              id="rate-target-select"
              value={rateChangeTarget}
              onChange={(e) =>
                onRateChangeTarget(
                  e.target.value as 'all' | TransportModeId
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">Wszystkie</option>
              {MODE_ORDER.map((id) => (
                <option key={id} value={id}>
                  {MODE_META[id].name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-amber-800 dark:border-slate-800 dark:text-amber-300">
          Dane przykładowe, nie oferty przewoźników. Ładunek standardowy, bez ADR i chłodzenia.
        </p>
      </div>
    </aside>
  );
}
