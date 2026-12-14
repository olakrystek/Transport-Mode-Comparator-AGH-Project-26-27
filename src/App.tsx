import { useEffect, useMemo, useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { EditableDataSection } from './components/EditableDataSection';
import { MethodologySection } from './components/MethodologySection';
import { RankingTable } from './components/RankingTable';
import { RecommendationSection } from './components/RecommendationSection';
import { RouteMapSection } from './components/RouteMapSection';
import { SensitivitySection } from './components/SensitivitySection';
import { TopBar } from './components/TopBar';
import {
  ModeParameters,
  ROUTES,
  RouteId,
  TestScenario,
  TransportModeId,
} from './data/logisticsModel';
import {
  DecisionWeights,
  computeSensitivityRows,
  evaluateComparator,
  rebalanceWeights,
} from './utils/calculations';
import { exportComparatorToCsv } from './utils/exportCsv';

function cloneDefaultModes(
  routeId: RouteId
): Record<TransportModeId, ModeParameters> {
  const src = ROUTES[routeId].defaultModes;
  return {
    road: { ...src.road },
    rail: { ...src.rail },
    sea: { ...src.sea },
    air: { ...src.air },
  };
}

export default function App() {
  const [routeId, setRouteId] = useState<RouteId>('warsaw-barcelona');
  const [weightTons, setWeightTons] = useState<number>(2);
  const [maxDays, setMaxDays] = useState<number>(3);
  const [budgetEur, setBudgetEur] = useState<number>(0);
  const [minDepartures, setMinDepartures] = useState<number>(5);
  const [weights, setWeights] = useState<DecisionWeights>({
    cost: 20,
    time: 66,
    availability: 14,
  });
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(
    'urgent'
  );
  const [rateChangePercent, setRateChangePercent] = useState<number>(0);
  const [rateChangeTarget, setRateChangeTarget] = useState<
    'all' | TransportModeId
  >('all');

  const [modeParamsByRoute, setModeParamsByRoute] = useState<
    Record<RouteId, Record<TransportModeId, ModeParameters>>
  >(() => ({
    'warsaw-barcelona': cloneDefaultModes('warsaw-barcelona'),
    'warsaw-istanbul': cloneDefaultModes('warsaw-istanbul'),
    'warsaw-shanghai': cloneDefaultModes('warsaw-shanghai'),
    'madrid-warsaw': cloneDefaultModes('madrid-warsaw'),
  }));

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('tsl-dss-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignoruj brak dostępu do localStorage
    }
  }, [isDark]);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  const activeRoute = ROUTES[routeId];
  const activeModeParams = modeParamsByRoute[routeId];

  const comparatorInput = useMemo(
    () => ({
      weightTons,
      maxDays,
      budgetEur,
      minDepartures,
      weights,
      rateChangePercent,
      rateChangeTarget,
      modeParams: activeModeParams,
    }),
    [
      weightTons,
      maxDays,
      budgetEur,
      minDepartures,
      weights,
      rateChangePercent,
      rateChangeTarget,
      activeModeParams,
    ]
  );

  const summary = useMemo(
    () => evaluateComparator(comparatorInput),
    [comparatorInput]
  );

  const sensitivityRows = useMemo(
    () => computeSensitivityRows(comparatorInput),
    [comparatorInput]
  );

  const handleApplyScenario = (sc: TestScenario) => {
    setWeightTons(sc.weightTons);
    setMaxDays(sc.maxDays);
    setBudgetEur(sc.budgetEur);
    setMinDepartures(sc.minDepartures);
    setWeights(sc.weights);
    setActiveScenarioId(sc.id);
  };

  const handleWeightSliderChange = (
    key: keyof DecisionWeights,
    val: number
  ) => {
    setWeights((prev) => rebalanceWeights(prev, key, val));
    setActiveScenarioId(null);
  };

  const handleUpdateModeParam = (
    modeId: TransportModeId,
    field: keyof ModeParameters,
    value: number
  ) => {
    setModeParamsByRoute((prev) => ({
      ...prev,
      [routeId]: {
        ...prev[routeId],
        [modeId]: {
          ...prev[routeId][modeId],
          [field]: value,
        },
      },
    }));
  };

  const handleResetRouteParams = () => {
    setModeParamsByRoute((prev) => ({
      ...prev,
      [routeId]: cloneDefaultModes(routeId),
    }));
  };

  const handleExportCsv = () => {
    exportComparatorToCsv(activeRoute, comparatorInput, summary);
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-slate-100/80 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <TopBar
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onExportCsv={handleExportCsv}
      />

      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-start">
        <ControlPanel
          routeId={routeId}
          onRouteChange={setRouteId}
          weightTons={weightTons}
          onWeightChange={(v) => {
            setWeightTons(v);
            setActiveScenarioId(null);
          }}
          maxDays={maxDays}
          onMaxDaysChange={(v) => {
            setMaxDays(v);
            setActiveScenarioId(null);
          }}
          budgetEur={budgetEur}
          onBudgetChange={(v) => {
            setBudgetEur(v);
            setActiveScenarioId(null);
          }}
          minDepartures={minDepartures}
          onMinDeparturesChange={(v) => {
            setMinDepartures(v);
            setActiveScenarioId(null);
          }}
          weights={weights}
          onWeightSliderChange={handleWeightSliderChange}
          activeScenarioId={activeScenarioId}
          onApplyScenario={handleApplyScenario}
          rateChangePercent={rateChangePercent}
          onRateChangePercent={setRateChangePercent}
          rateChangeTarget={rateChangeTarget}
          onRateChangeTarget={setRateChangeTarget}
        />

        <main className="min-w-0 flex-1 space-y-5">
          <RecommendationSection
            route={activeRoute}
            weightTons={weightTons}
            maxDays={maxDays}
            summary={summary}
          />

          <RouteMapSection
            route={activeRoute}
            summary={summary}
            isDark={isDark}
          />

          <RankingTable summary={summary} onExportCsv={handleExportCsv} />

          <SensitivitySection rows={sensitivityRows} />

          <EditableDataSection
            modeParams={activeModeParams}
            onUpdateParam={handleUpdateModeParam}
            onResetRouteParams={handleResetRouteParams}
          />

          <MethodologySection />
        </main>
      </div>
    </div>
  );
}
