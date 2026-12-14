import {
  MODE_META,
  MODE_ORDER,
  ModeMeta,
  ModeParameters,
  TransportModeId,
} from '../data/logisticsModel';

export interface DecisionWeights {
  cost: number;
  time: number;
  availability: number;
}

export interface ComparatorInput {
  weightTons: number;
  maxDays: number;
  budgetEur: number;
  minDepartures: number;
  weights: DecisionWeights;
  rateChangePercent: number;
  rateChangeTarget: 'all' | TransportModeId;
  modeParams: Record<TransportModeId, ModeParameters>;
}

export interface ModeResult {
  id: TransportModeId;
  meta: ModeMeta;
  params: ModeParameters;
  costEur: number;
  timeDays: number;
  weeklyDepartures: number;
  score: number;
  /** Czy wariant jest technicznie dostępny dla danej masy i odjazdów > 0 */
  isTechnicallyAvailable: boolean;
  /** Czy spełnia wszystkie ograniczenia użytkownika */
  isFeasible: boolean;
  failedReasons: string[];
  rank: number;
}

export interface ComparatorSummary {
  results: ModeResult[];
  recommended: ModeResult | null;
  cheapestFeasible: ModeResult | null;
  fastestFeasible: ModeResult | null;
  mostAvailableFeasible: ModeResult | null;
  feasibleCount: number;
  maxCostAll: number;
  maxTimeAll: number;
  maxDeparturesAll: number;
}

export interface SensitivityRow {
  id: string;
  label: string;
  recommendedName: string;
  costEur: number | null;
  timeDays: number | null;
  weeklyDepartures: number | null;
}

/**
 * Równoważy trzy wagi decyzyjne tak, aby ich suma wynosiła dokładnie 100%.
 */
export function rebalanceWeights(
  current: DecisionWeights,
  changedKey: keyof DecisionWeights,
  newValue: number
): DecisionWeights {
  const clamped = Math.max(0, Math.min(100, Math.round(newValue)));
  const remaining = 100 - clamped;
  const otherKeys = (['cost', 'time', 'availability'] as const).filter(
    (k) => k !== changedKey
  );
  const [firstKey, secondKey] = otherKeys;
  const currentOtherSum = current[firstKey] + current[secondKey];

  let firstVal: number;
  let secondVal: number;

  if (currentOtherSum === 0) {
    firstVal = Math.floor(remaining / 2);
    secondVal = remaining - firstVal;
  } else {
    firstVal = Math.round((current[firstKey] / currentOtherSum) * remaining);
    secondVal = remaining - firstVal;
  }

  return {
    ...current,
    [changedKey]: clamped,
    [firstKey]: firstVal,
    [secondKey]: secondVal,
  };
}

export function evaluateComparator(input: ComparatorInput): ComparatorSummary {
  const {
    weightTons,
    maxDays,
    budgetEur,
    minDepartures,
    weights,
    rateChangePercent,
    rateChangeTarget,
    modeParams,
  } = input;

  const rawList = MODE_ORDER.map((modeId) => {
    const p = modeParams[modeId];
    const appliesMultiplier =
      rateChangeTarget === 'all' || rateChangeTarget === modeId;
    const multiplier = appliesMultiplier ? 1 + rateChangePercent / 100 : 1;

    // C = koszt stały + masa × (odległość główna × stawka × mnożnik + odległość dowozowa × 0,10)
    const costEur =
      p.fixedCostEur +
      weightTons *
        (p.mainKm * p.ratePerTkm * multiplier + p.deliveryKm * 0.1);

    // T = (odległość główna / prędkość + dowóz / 45 + obsługa + 84 / częstotliwość) / 24
    const waitHours = p.weeklyDepartures > 0 ? 84 / p.weeklyDepartures : 9999;
    const timeDays =
      (p.mainKm / p.speedKmh +
        p.deliveryKm / 45 +
        p.handlingHours +
        waitHours) /
      24;

    const isTechnicallyAvailable =
      p.weeklyDepartures > 0 && weightTons <= p.maxWeightTons;

    const failedReasons: string[] = [];
    if (weightTons > p.maxWeightTons) {
      failedReasons.push(`limit ${p.maxWeightTons} t`);
    }
    if (p.weeklyDepartures <= 0) {
      failedReasons.push('brak połączeń');
    } else if (minDepartures > 0 && p.weeklyDepartures < minDepartures) {
      failedReasons.push('częstotliwość');
    }
    if (maxDays > 0 && timeDays > maxDays) {
      failedReasons.push('termin');
    }
    if (budgetEur > 0 && costEur > budgetEur) {
      failedReasons.push('budżet');
    }

    return {
      id: modeId,
      meta: MODE_META[modeId],
      params: p,
      costEur,
      timeDays,
      weeklyDepartures: p.weeklyDepartures,
      isTechnicallyAvailable,
      isFeasible: failedReasons.length === 0,
      failedReasons,
    };
  });

  // Punkty odniesienia wyznaczane z wariantów technicznie dostępnych dla masy ładunku
  const refPool = rawList.filter((r) => r.isTechnicallyAvailable);
  const referenceSource = refPool.length > 0 ? refPool : rawList;

  const cMin = Math.min(...referenceSource.map((r) => r.costEur));
  const tMin = Math.min(...referenceSource.map((r) => r.timeDays));
  const fMax = Math.max(...referenceSource.map((r) => r.weeklyDepartures), 1);

  const wC = weights.cost / 100;
  const wT = weights.time / 100;
  const wA = weights.availability / 100;

  const withScores = rawList.map((r) => {
    const score =
      r.weeklyDepartures <= 0
        ? 0
        : 100 *
          (wC * (cMin / r.costEur) +
            wT * (tMin / r.timeDays) +
            wA * (r.weeklyDepartures / fMax));
    return {
      ...r,
      score,
    };
  });

  // Ranking: najpierw dopuszczalne malejąco po punktach, potem niedopuszczalne malejąco po punktach
  const sorted = [...withScores].sort((a, b) => {
    if (a.isFeasible !== b.isFeasible) return a.isFeasible ? -1 : 1;
    return b.score - a.score;
  });

  const results: ModeResult[] = sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const feasible = results.filter((r) => r.isFeasible);
  const recommended = feasible.length > 0 ? feasible[0] : null;
  const cheapestFeasible =
    feasible.length > 0
      ? [...feasible].sort((a, b) => a.costEur - b.costEur)[0]
      : null;
  const fastestFeasible =
    feasible.length > 0
      ? [...feasible].sort((a, b) => a.timeDays - b.timeDays)[0]
      : null;
  const mostAvailableFeasible =
    feasible.length > 0
      ? [...feasible].sort((a, b) => b.weeklyDepartures - a.weeklyDepartures)[0]
      : null;

  return {
    results,
    recommended,
    cheapestFeasible,
    fastestFeasible,
    mostAvailableFeasible,
    feasibleCount: feasible.length,
    maxCostAll: Math.max(...results.map((r) => r.costEur), 1),
    maxTimeAll: Math.max(...results.map((r) => r.timeDays), 1),
    maxDeparturesAll: Math.max(...results.map((r) => r.weeklyDepartures), 1),
  };
}

export function computeSensitivityRows(
  baseInput: ComparatorInput
): SensitivityRow[] {
  const cases: { id: string; label: string; override: Partial<ComparatorInput> }[] = [
    { id: 'current', label: 'Bieżący', override: {} },
    {
      id: 'cost-prio',
      label: 'Priorytet kosztu',
      override: { weights: { cost: 70, time: 20, availability: 10 } },
    },
    {
      id: 'time-prio',
      label: 'Priorytet czasu',
      override: { weights: { cost: 20, time: 70, availability: 10 } },
    },
    {
      id: 'avail-prio',
      label: 'Priorytet dostępności',
      override: { weights: { cost: 20, time: 20, availability: 60 } },
    },
    {
      id: 'rate-down',
      label: 'Stawka −20 p.p.',
      override: {
        rateChangePercent: baseInput.rateChangePercent - 20,
      },
    },
    {
      id: 'rate-up',
      label: 'Stawka +20 p.p.',
      override: {
        rateChangePercent: baseInput.rateChangePercent + 20,
      },
    },
  ];

  return cases.map((c) => {
    const sim = evaluateComparator({ ...baseInput, ...c.override });
    const rec = sim.recommended;
    return {
      id: c.id,
      label: c.label,
      recommendedName: rec ? rec.meta.name : 'Brak wariantu',
      costEur: rec ? rec.costEur : null,
      timeDays: rec ? rec.timeDays : null,
      weeklyDepartures: rec ? rec.weeklyDepartures : null,
    };
  });
}

export function formatEur(value: number, decimals = 2): string {
  return (
    new Intl.NumberFormat('pl-PL', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value) + ' €'
  );
}

export function formatNum(value: number, decimals = 2): string {
  return new Intl.NumberFormat('pl-PL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
