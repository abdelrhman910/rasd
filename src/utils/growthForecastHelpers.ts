import { Language } from '../types/spatia';
import {
  AccuracyMetricKey,
  AccuracyModelKey,
  AccuracyRow,
  BuildingTypeKey,
  EvalSetId,
  ForecastScenario,
  GrowthDashboardData,
  MapBuilding,
  YearCounts,
} from '../types/growthForecast';

export const ALL_YEARS = [
  2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030,
] as const;

export const BUILDING_TYPE_KEYS: BuildingTypeKey[] = [
  'residential',
  'commercial',
  'school',
  'university',
  'hospital',
  'hotel',
  'other',
];

export function formatNum(
  val: number | null | undefined,
  decimals = 0
): string {
  if (val === null || val === undefined || !Number.isFinite(val)) {
    return '-';
  }
  return decimals === 0
    ? Math.round(val).toLocaleString('en-US')
    : val.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
}

export function formatSigned(
  val: number | null | undefined,
  decimals = 0,
  suffix = ''
): string {
  if (val === null || val === undefined || !Number.isFinite(val)) {
    return '-';
  }
  const sign = val > 0 ? '+' : '';
  return `${sign}${formatNum(val, decimals)}${suffix}`;
}

export function isForecastYear(data: GrowthDashboardData, year: number): boolean {
  return year >= data.meta.forecast_years[0];
}

export function getVisibleBuildings(
  data: GrowthDashboardData,
  year: number,
  scenario: ForecastScenario
): MapBuilding[] {
  const observed: MapBuilding[] = data.observed_buildings
    .filter((b) => b.year <= year)
    .map((b) => ({ ...b, status: 'observed' as const }));

  if (!isForecastYear(data, year)) {
    return observed;
  }

  const predicted: MapBuilding[] = (data.predicted_buildings[scenario] || [])
    .filter((b) => b.year <= year)
    .map((b) => ({
      ...b,
      status: 'predicted' as const,
    }));

  return [...observed, ...predicted];
}

export function getYearCounts(
  data: GrowthDashboardData,
  year: number,
  scenario: ForecastScenario
): YearCounts | null {
  const yKey = String(year);
  if (isForecastYear(data, year)) {
    return data.counts_forecast[scenario]?.[yKey] ?? null;
  }
  return data.counts_observed_by_year[yKey] ?? null;
}

export interface YearKpiSummary {
  totalBuildings: number;
  deltaTotal: number | null;
  newThisYear: number;
  deltaNewThisYear: number | null;
  newSince2026: number | null;
  growthSince2026Pct: number | null;
  residentialBuildings: number;
  deltaResidential: number | null;
  builtUpAreaM2: number;
  deltaBuiltUpAreaM2: number | null;
}

export function getYearKpis(
  data: GrowthDashboardData,
  year: number,
  scenario: ForecastScenario
): YearKpiSummary {
  const currentCounts = getYearCounts(data, year, scenario);
  const prevYear = year - 1;
  const prevCounts = prevYear >= 2018 ? getYearCounts(data, prevYear, scenario) : null;
  const base2026Counts = data.counts_observed_by_year['2026'];

  const visibleNow = getVisibleBuildings(data, year, scenario);
  const areaNow = visibleNow.reduce((sum, b) => sum + (Number.isFinite(b.area) ? b.area : 0), 0);

  let areaPrev: number | null = null;
  if (prevYear >= 2018) {
    const visiblePrev = getVisibleBuildings(data, prevYear, scenario);
    areaPrev = visiblePrev.reduce((sum, b) => sum + (Number.isFinite(b.area) ? b.area : 0), 0);
  }

  const totalBuildings = currentCounts?.total ?? visibleNow.length;
  const newThisYear = currentCounts?.new ?? 0;
  const residentialBuildings = currentCounts?.total_by_type?.residential ?? 0;

  const newSince2026 =
    year >= 2026 && base2026Counts
      ? totalBuildings - base2026Counts.total
      : null;
  const growthSince2026Pct =
    newSince2026 !== null && base2026Counts && base2026Counts.total > 0
      ? (newSince2026 / base2026Counts.total) * 100
      : null;

  return {
    totalBuildings,
    deltaTotal: prevCounts ? totalBuildings - prevCounts.total : null,
    newThisYear,
    deltaNewThisYear: prevCounts ? newThisYear - prevCounts.new : null,
    newSince2026,
    growthSince2026Pct,
    residentialBuildings,
    deltaResidential: prevCounts
      ? residentialBuildings - prevCounts.total_by_type.residential
      : null,
    builtUpAreaM2: areaNow,
    deltaBuiltUpAreaM2: areaPrev !== null ? areaNow - areaPrev : null,
  };
}

export interface ModelMeanRow {
  model: AccuracyModelKey;
  metrics: Record<AccuracyMetricKey, number | null>;
  yearlyRows: AccuracyRow[];
}

export const ACCURACY_TABLE_COLUMNS: AccuracyMetricKey[] = [
  'F1',
  'Precision',
  'Recall',
  'FoM_IoU',
  'Kappa',
  'lot_recall',
  'matched_type_accuracy',
  'count_error',
  'growth_pct_error',
  'type_count_MAE',
];

export function computeAccuracyMeans(
  rows: AccuracyRow[],
  models: AccuracyModelKey[]
): ModelMeanRow[] {
  return models.map((model) => {
    const modelRows = rows
      .filter((r) => r.model === model)
      .sort((a, b) => a.year - b.year);

    const metrics = {} as Record<AccuracyMetricKey, number | null>;
    for (const key of ACCURACY_TABLE_COLUMNS) {
      const valid = modelRows
        .map((r) => r[key])
        .filter((v): v is number => v !== null && v !== undefined && Number.isFinite(v));

      metrics[key] =
        valid.length > 0
          ? valid.reduce((acc, v) => acc + v, 0) / valid.length
          : null;
    }

    return {
      model,
      metrics,
      yearlyRows: modelRows,
    };
  });
}

export function getBestModelsByColumn(
  meanRows: ModelMeanRow[],
  higherIsBetter: AccuracyMetricKey[],
  lowerIsBetterAbs: AccuracyMetricKey[]
): Record<AccuracyMetricKey, Set<AccuracyModelKey>> {
  const bestMap = {} as Record<AccuracyMetricKey, Set<AccuracyModelKey>>;

  for (const col of ACCURACY_TABLE_COLUMNS) {
    const winners = new Set<AccuracyModelKey>();
    const entries = meanRows
      .map((r) => ({ model: r.model, value: r.metrics[col] }))
      .filter((e): e is { model: AccuracyModelKey; value: number } => e.value !== null);

    if (entries.length === 0) {
      bestMap[col] = winners;
      continue;
    }

    const isLowerAbs = lowerIsBetterAbs.includes(col);
    const isHigher = higherIsBetter.includes(col);

    let bestScore = isLowerAbs
      ? Math.min(...entries.map((e) => Math.abs(e.value)))
      : isHigher
      ? Math.max(...entries.map((e) => e.value))
      : Math.min(...entries.map((e) => e.value));

    const eps = 1e-9;
    for (const e of entries) {
      const candidateScore = isLowerAbs ? Math.abs(e.value) : e.value;
      if (Math.abs(candidateScore - bestScore) <= eps) {
        winners.add(e.model);
      }
    }
    bestMap[col] = winners;
  }

  return bestMap;
}

export function buildWhatThisMeansSummary(
  meanRows: ModelMeanRow[],
  evalSet: EvalSetId,
  lang: Language
): string {
  const validF1 = meanRows
    .map((r) => ({ model: r.model, f1: r.metrics.F1 ?? -1 }))
    .filter((r) => r.f1 >= 0);

  if (validF1.length === 0) return '-';

  const sortedByF1 = [...validF1].sort((a, b) => b.f1 - a.f1);
  const best = sortedByF1[0];
  const hybridRow = meanRows.find((r) => r.model === 'Hybrid');
  const hybridF1 = hybridRow?.metrics.F1 ?? 0;
  const hybridCountErr = hybridRow?.metrics.count_error;
  const hybridAbsCountErr =
    hybridCountErr !== null && hybridCountErr !== undefined
      ? Math.abs(hybridCountErr)
      : null;

  const isRecursive = evalSet === 'backtest_R8_recursive';
  const lowExactLocation = best.f1 < 0.5;

  if (lang === 'ar') {
    const countPhrase =
      hybridAbsCountErr === null
        ? 'خطأ العدد غير متاح'
        : hybridAbsCountErr <= 2
        ? `خطأ إجمالي العدد في النموذج الهجين صغير نسبياً (${formatSigned(hybridCountErr, 1)} مبنى في المتوسط)`
        : `خطأ إجمالي العدد في النموذج الهجين يبلغ ${formatSigned(hybridCountErr, 1)} مبنى في المتوسط`;

    const hybridCompare =
      best.model === 'Hybrid'
        ? `ويتصدّر النموذج الهجين (Hybrid) بمتوسط F1 قدره ${best.f1.toFixed(3)}.`
        : `بينما حقق النموذج الهجين (Hybrid، المستخدم للتوقعات) متوسط F1 قدره ${hybridF1.toFixed(3)} مقابل ${best.f1.toFixed(3)} للأعلى (${best.model}).`;

    const locationNote = lowExactLocation
      ? 'وبما أن أعلى قيمة F1 تقل عن 0.50، فإن دقة التوقع للموقع القطعي بالضبط منخفضة؛ تعامل مع الخرائط كمؤشر لاتجاهات التوسع لا كتنبؤ بقطع أراضٍ بعينها.'
      : 'الدقة المكانية معتدلة في هذه المجموعة، لكنها تبقى مؤشراً إرشادياً.';

    const recNote = isRecursive
      ? ' في الاختبار التراكمي لعامين تتراكم الأخطاء عند البناء على توقعات السنة الأولى.'
      : '';

    return `في هذه المجموعة، يحقق نموذج ${best.model} أعلى متوسط F1 (${best.f1.toFixed(3)})، ${hybridCompare} ${countPhrase}. ${locationNote}${recNote} هذه الأرقام ناتجة عن بيانات تجريبية اصطناعية لاختبار كفاءة المسار البرمجي فقط وليست قياساً ميدانياً حقيقياً.`;
  }

  const hybridCompare =
    best.model === 'Hybrid'
      ? `The Hybrid forecast model leads with a mean F1 of ${best.f1.toFixed(3)}.`
      : `The Hybrid model (used for 2027-2030 forecasts) achieves ${hybridF1.toFixed(3)} mean F1 compared with ${best.f1.toFixed(3)} for ${best.model}.`;

  const countPhrase =
    hybridAbsCountErr === null
      ? 'Total building count error is unavailable.'
      : hybridAbsCountErr <= 2
      ? `Hybrid total yearly count error is small (${formatSigned(hybridCountErr, 1)} buildings on average).`
      : `Hybrid total yearly count error averages ${formatSigned(hybridCountErr, 1)} buildings per year.`;

  const locationNote = lowExactLocation
    ? 'Because the highest F1 is below 0.50, exact-lot location accuracy is low: treat predicted maps as broad growth patterns rather than exact lot-by-lot picks.'
    : 'Exact-lot overlap is moderate here, though predictions still represent broad trends.';

  const recNote = isRecursive
    ? ' Because this is the recursive 2-year horizon, errors from year 1 feed into year 2.'
    : '';

  return `In this evaluation set, ${best.model} has the best mean F1 (${best.f1.toFixed(3)}). ${hybridCompare} ${countPhrase} ${locationNote}${recNote} All figures come from synthetic demonstration data as a pipeline verification check, not a real-world measurement.`;
}

export function generateTrendsCsv(
  data: GrowthDashboardData,
  scenario: ForecastScenario
): string {
  const header = 'year,phase,scenario,existing,new,total,growth_pct_area';
  const rows = ALL_YEARS.map((y) => {
    const isFc = isForecastYear(data, y);
    const counts = getYearCounts(data, y, scenario);
    return [
      y,
      isFc ? 'forecast' : 'observed',
      isFc ? scenario : 'observed',
      counts?.existing ?? '',
      counts?.new ?? '',
      counts?.total ?? '',
      counts?.growth_pct_area ?? '',
    ].join(',');
  });
  return [header, ...rows].join('\n');
}

export function runDataSelfCheck(data: GrowthDashboardData): void {
  const obsChecks: Array<[number, number]> = [
    [2018, 19],
    [2022, 65],
    [2026, 113],
  ];
  for (const [yr, expected] of obsChecks) {
    const actual = data.counts_observed_by_year[String(yr)]?.total;
    if (actual !== expected) {
      console.warn(`[GrowthForecast Self-Check] Observed ${yr} total mismatch: expected ${expected}, got ${actual}`);
    }
  }

  const fcChecks: Record<ForecastScenario, Array<[number, number]>> = {
    base: [[2027, 126], [2028, 139], [2029, 152], [2030, 165]],
    low: [[2027, 123], [2028, 133], [2029, 143], [2030, 153]],
    high: [[2027, 129], [2028, 145], [2029, 161], [2030, 177]],
  };

  for (const scen of ['low', 'base', 'high'] as ForecastScenario[]) {
    for (const [yr, expected] of fcChecks[scen]) {
      const countTotal = data.counts_forecast[scen]?.[String(yr)]?.total;
      const drawnCount = getVisibleBuildings(data, yr, scen).length;
      if (countTotal !== expected) {
        console.warn(`[GrowthForecast Self-Check] Forecast ${scen} ${yr} total mismatch: expected ${expected}, got ${countTotal}`);
      }
      if (drawnCount !== countTotal) {
        console.warn(`[GrowthForecast Self-Check] Drawn buildings (${drawnCount}) != count (${countTotal}) for ${scen} ${yr}`);
      }
    }
  }

  const means = computeAccuracyMeans(data.accuracy.backtest_R8_one_step, data.accuracy.models);
  const expectedF1: Record<AccuracyModelKey, number> = {
    baseline: 0.274,
    CA: 0.181,
    ConvLSTM: 0.157,
    Hybrid: 0.242,
  };
  for (const m of means) {
    const f1 = m.metrics.F1;
    if (f1 === null || Math.abs(f1 - expectedF1[m.model]) > 0.005) {
      console.warn(`[GrowthForecast Self-Check] Mean F1 in backtest_R8_one_step for ${m.model} mismatch: expected ~${expectedF1[m.model]}, got ${f1}`);
    }
  }
}
