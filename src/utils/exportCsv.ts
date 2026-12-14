import { RouteDefinition } from '../data/logisticsModel';
import { ComparatorInput, ComparatorSummary } from './calculations';

export function exportComparatorToCsv(
  route: RouteDefinition,
  input: ComparatorInput,
  summary: ComparatorSummary
): void {
  const rows: string[][] = [
    ['TRANSPORT MODE COMPARATOR — EKSPORT WYNIKÓW ANALIZY WSM'],
    ['Relacja door-to-door', route.label],
    ['Masa ładunku [t]', String(input.weightTons)],
    ['Maksymalny czas dostawy [dni]', String(input.maxDays)],
    ['Budżet [EUR]', input.budgetEur > 0 ? String(input.budgetEur) : 'Bez limitu'],
    ['Minimum odjazdów/tydz.', String(input.minDepartures)],
    [
      'Wagi (Koszt / Czas / Dostępność)',
      `${input.weights.cost}% / ${input.weights.time}% / ${input.weights.availability}%`,
    ],
    [
      'Rekomendacja modelu',
      summary.recommended ? summary.recommended.meta.name : 'Brak wariantu dopuszczalnego',
    ],
    [],
    [
      'Pozycja',
      'Gałąź',
      'Koszt [EUR]',
      'Czas [dni]',
      'Odjazdy / tydz.',
      'Punkty WSM',
      'Status',
    ],
  ];

  for (const r of summary.results) {
    rows.push([
      String(r.rank),
      r.meta.name,
      r.costEur.toFixed(2),
      r.timeDays.toFixed(2),
      String(r.weeklyDepartures),
      r.score.toFixed(1),
      r.isFeasible
        ? summary.recommended?.id === r.id
          ? 'Rekomendowany'
          : 'Dopuszczalny'
        : r.failedReasons.join(', '),
    ]);
  }

  const csvContent =
    '\uFEFF' +
    rows
      .map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(';')
      )
      .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `transport-mode-comparator-${route.id}-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
