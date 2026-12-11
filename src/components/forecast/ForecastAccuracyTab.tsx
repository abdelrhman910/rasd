import React, { useMemo, useState } from 'react';
import { ChevronDown, Info, Star, X } from 'lucide-react';
import { Language } from '../../types/spatia';
import {
  AccuracyMetricKey,
  AccuracyModelKey,
  EvalSetId,
  GrowthDashboardData,
} from '../../types/growthForecast';
import { FORECAST_COPY, tr } from '../../data/growthForecastI18n';
import {
  ACCURACY_TABLE_COLUMNS,
  buildWhatThisMeansSummary,
  computeAccuracyMeans,
  getBestModelsByColumn,
} from '../../utils/growthForecastHelpers';

interface ForecastAccuracyTabProps {
  data: GrowthDashboardData;
  lang: Language;
}

const KEY_COLUMNS: AccuracyMetricKey[] = ['F1', 'Precision', 'Recall', 'count_error'];

function getF1Tier(f1: number | null): 'low' | 'medium' | 'high' {
  if (f1 === null || f1 < 0.3) return 'low';
  if (f1 <= 0.6) return 'medium';
  return 'high';
}

function formatMetricValue(key: AccuracyMetricKey, val: number | null): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '-';
  if (key === 'count_error') {
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(1)}`;
  }
  if (key === 'growth_pct_error') {
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(2)}%`;
  }
  if (key === 'type_count_MAE') {
    return val.toFixed(2);
  }
  return val.toFixed(3);
}

export const ForecastAccuracyTab: React.FC<ForecastAccuracyTabProps> = ({
  data,
  lang,
}) => {
  const [evalSet, setEvalSet] = useState<EvalSetId>('backtest_R8_one_step');
  const [showAllMetrics, setShowAllMetrics] = useState(false);
  const [showPerYear, setShowPerYear] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [activeMetricHelp, setActiveMetricHelp] = useState<AccuracyMetricKey | null>(null);
  const [selectedModel, setSelectedModel] = useState<AccuracyModelKey>('Hybrid');

  const visibleColumns = showAllMetrics ? ACCURACY_TABLE_COLUMNS : KEY_COLUMNS;

  const rawRows = useMemo(() => data.accuracy[evalSet] ?? [], [data, evalSet]);
  const availableYears = useMemo(
    () => Array.from(new Set(rawRows.map((r) => r.year))).sort((a, b) => a - b),
    [rawRows]
  );

  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] ?? 2025);
  const activeTestYear = availableYears.includes(selectedYear)
    ? selectedYear
    : availableYears[0];

  const meanRows = useMemo(
    () => computeAccuracyMeans(rawRows, data.accuracy.models),
    [rawRows, data.accuracy.models]
  );

  const bestByCol = useMemo(
    () =>
      getBestModelsByColumn(
        meanRows,
        data.accuracy.higher_is_better,
        data.accuracy.lower_is_better_abs
      ),
    [meanRows, data.accuracy.higher_is_better, data.accuracy.lower_is_better_abs]
  );

  const whatThisMeans = useMemo(
    () => buildWhatThisMeansSummary(meanRows, evalSet, lang),
    [meanRows, evalSet, lang]
  );

  const comparisonRow = useMemo(
    () =>
      rawRows.find(
        (r) => r.model === selectedModel && r.year === activeTestYear
      ) ?? null,
    [rawRows, selectedModel, activeTestYear]
  );

  const maxTypeCount = useMemo(() => {
    if (!comparisonRow) return 5;
    const vals = data.types.flatMap((t) => [
      comparisonRow.actual_by_type[t.key] ?? 0,
      comparisonRow.predicted_by_type[t.key] ?? 0,
    ]);
    return Math.max(...vals, 5);
  }, [comparisonRow, data.types]);

  return (
    <div className="space-y-4">
      {/* 1. Test Period & Honest Takeaway Header */}
      <section className="p-4 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04]">
          {(
            [
              'validation_R7',
              'backtest_R8_one_step',
              'backtest_R8_recursive',
            ] as EvalSetId[]
          ).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setEvalSet(id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold text-start sm:text-center transition-colors ${
                evalSet === id
                  ? 'bg-slate-900 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tr(FORECAST_COPY.accuracyTab.evalSets[id].short, lang)}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          {tr(FORECAST_COPY.accuracyTab.evalSets[evalSet].explain, lang)}
        </p>

        <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 space-y-1">
          <h3 className="text-xs font-bold uppercase tracking-wide text-cyan-800 dark:text-cyan-300">
            {tr(FORECAST_COPY.accuracyTab.whatThisMeansTitle, lang)}
          </h3>
          <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
            {whatThisMeans}
          </p>
        </div>
      </section>

      {/* 2. Model Comparison Cards (Visual Leaderboard) */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white px-0.5">
          {tr(FORECAST_COPY.accuracyTab.leaderboardTitle, lang)}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {meanRows.map((row) => {
            const f1 = row.metrics.F1 ?? 0;
            const tier = getF1Tier(f1);
            const isHybrid = row.model === 'Hybrid';
            const isBestF1 = bestByCol.F1?.has(row.model);

            const badgeCls =
              tier === 'high'
                ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/15'
                : tier === 'medium'
                ? 'text-amber-700 dark:text-amber-300 bg-amber-500/15'
                : 'text-rose-700 dark:text-rose-300 bg-rose-500/15';

            return (
              <div
                key={`card-${row.model}`}
                className={`p-3.5 rounded-2xl border space-y-2.5 ${
                  isHybrid
                    ? 'bg-cyan-50/40 dark:bg-cyan-950/15 border-cyan-500/40'
                    : 'bg-white dark:bg-[#090f1a] border-slate-200 dark:border-white/[0.08]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{tr(FORECAST_COPY.accuracyTab.modelNames[row.model], lang)}</span>
                      {isHybrid && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 text-[10px] font-bold">
                          <Star className="w-2.5 h-2.5" />
                          {tr(FORECAST_COPY.accuracyTab.usedForForecast, lang)}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {lang === 'ar'
                        ? FORECAST_COPY.accuracyTab.modelHelpAr[row.model]
                        : data.accuracy.model_help[row.model]}
                    </p>
                  </div>
                </div>

                {/* F1 Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      F1
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${badgeCls}`}>
                        {tr(FORECAST_COPY.accuracyTab.statusTiers[tier], lang)}
                      </span>
                      <span
                        className={`font-mono-tabular font-bold text-sm ${
                          isBestF1
                            ? 'text-emerald-600 dark:text-emerald-300'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {f1.toFixed(3)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isHybrid ? 'bg-cyan-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${Math.max(f1 * 100, 2)}%` }}
                    />
                  </div>
                </div>

                {/* 3 Companion Key Metrics */}
                <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] grid grid-cols-3 gap-1 text-[11px]">
                  <div>
                    <span className="block text-slate-400">Prec.</span>
                    <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                      {formatMetricValue('Precision', row.metrics.Precision)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Recall</span>
                    <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                      {formatMetricValue('Recall', row.metrics.Recall)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Count err.</span>
                    <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                      {formatMetricValue('count_error', row.metrics.count_error)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Predicted vs Actual by Type */}
      <section className="p-4 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {tr(FORECAST_COPY.accuracyTab.predVsActualTitle, lang)}
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={activeTestYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              aria-label={tr(FORECAST_COPY.accuracyTab.testYear, lang)}
              className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-xs font-mono-tabular font-semibold text-slate-900 dark:text-white"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as AccuracyModelKey)}
              aria-label={tr(FORECAST_COPY.accuracyTab.model, lang)}
              className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-900 dark:text-white"
            >
              {data.accuracy.models.map((m) => (
                <option key={m} value={m}>
                  {tr(FORECAST_COPY.accuracyTab.modelNames[m], lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {comparisonRow && (
          <>
            <p className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] text-xs font-medium text-slate-800 dark:text-slate-200">
              {lang === 'ar'
                ? `توقّع ${comparisonRow.predicted_buildings} مبنى جديد، والفعلي ${comparisonRow.actual_buildings}، وتطابق الموقع الدقيق في ${comparisonRow.lot_hits}.`
                : `Predicted ${comparisonRow.predicted_buildings} new buildings, actual ${comparisonRow.actual_buildings}, located exactly ${comparisonRow.lot_hits}.`}
            </p>

            <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-blue-500" />
                {tr(FORECAST_COPY.accuracyTab.actual, lang)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" />
                {tr(FORECAST_COPY.accuracyTab.predicted, lang)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
              {data.types.map((t) => {
                const act = comparisonRow.actual_by_type[t.key] ?? 0;
                const pred = comparisonRow.predicted_by_type[t.key] ?? 0;
                return (
                  <div key={`pva-${t.key}`} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        <span
                          className="w-2.5 h-2.5 rounded-xs"
                          style={{ backgroundColor: t.color }}
                        />
                        {tr(FORECAST_COPY.buildingTypes[t.key], lang)}
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                        {act} vs <strong className="text-slate-900 dark:text-white">{pred}</strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${(act / maxTypeCount) * 100}%` }}
                        />
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-cyan-500"
                          style={{ width: `${(pred / maxTypeCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* 4. Collapsible Full Technical Scorecard Table */}
      <section className="rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] overflow-hidden">
        <div className="p-3.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setTableOpen((v) => !v)}
            className="min-h-[38px] flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform ${tableOpen ? 'rotate-180' : ''}`}
            />
            <span>{tr(FORECAST_COPY.accuracyTab.fullTableToggle, lang)}</span>
          </button>

          {tableOpen && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAllMetrics((v) => !v)}
                className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-cyan-700 dark:text-cyan-400"
              >
                {showAllMetrics
                  ? tr(FORECAST_COPY.accuracyTab.keyMetricsOnly, lang)
                  : tr(FORECAST_COPY.accuracyTab.showAllMetrics, lang)}
              </button>
              <button
                type="button"
                onClick={() => setShowPerYear((v) => !v)}
                className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {showPerYear
                  ? tr(FORECAST_COPY.accuracyTab.collapseYears, lang)
                  : tr(FORECAST_COPY.accuracyTab.expandYears, lang)}
              </button>
            </div>
          )}
        </div>

        {tableOpen && (
          <div className="border-t border-slate-100 dark:border-white/[0.06]">
            {activeMetricHelp && (
              <div className="px-4 py-2.5 bg-amber-500/10 border-b border-amber-500/25 flex items-start justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-amber-900 dark:text-amber-200">
                    {tr(FORECAST_COPY.accuracyTab.metricLabels[activeMetricHelp], lang)}:{' '}
                  </span>
                  <span className="text-amber-900/90 dark:text-amber-100/90">
                    {lang === 'ar'
                      ? FORECAST_COPY.accuracyTab.metricHelpAr[activeMetricHelp]
                      : data.accuracy.metric_help[activeMetricHelp]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMetricHelp(null)}
                  className="text-amber-700 dark:text-amber-300 p-1"
                  aria-label={tr(FORECAST_COPY.close, lang)}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02]">
                    <th className="py-2.5 px-3 text-start font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {tr(FORECAST_COPY.accuracyTab.model, lang)}
                    </th>
                    {visibleColumns.map((col) => (
                      <th key={col} className="py-2 px-2.5 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMetricHelp((prev) => (prev === col ? null : col))
                          }
                          className={`inline-flex items-center gap-1 font-semibold hover:text-cyan-600 dark:hover:text-cyan-400 ${
                            activeMetricHelp === col
                              ? 'text-cyan-600 dark:text-cyan-400 underline'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <span>{tr(FORECAST_COPY.accuracyTab.metricLabels[col], lang)}</span>
                          <Info className="w-3 h-3 opacity-60" />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {meanRows.map((row) => (
                    <React.Fragment key={row.model}>
                      <tr className={row.model === 'Hybrid' ? 'bg-cyan-500/5' : ''}>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {tr(FORECAST_COPY.accuracyTab.modelNames[row.model], lang)}
                        </td>
                        {visibleColumns.map((col) => {
                          const isBest = bestByCol[col]?.has(row.model);
                          return (
                            <td
                              key={`${row.model}-${col}`}
                              className={`py-2.5 px-2.5 text-end font-mono-tabular whitespace-nowrap ${
                                isBest
                                  ? 'font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {formatMetricValue(col, row.metrics[col])}
                            </td>
                          );
                        })}
                      </tr>

                      {showPerYear &&
                        row.yearlyRows.map((yr) => (
                          <tr
                            key={`${row.model}-${yr.year}`}
                            className="bg-slate-50/70 dark:bg-white/[0.02] text-[11px]"
                          >
                            <td className="py-1.5 px-3 ps-6 font-mono-tabular text-slate-500 dark:text-slate-400">
                              ↳ {yr.year}
                              {yr.horizon_years ? ` (H+${yr.horizon_years})` : ''}
                            </td>
                            {visibleColumns.map((col) => (
                              <td
                                key={`${row.model}-${yr.year}-${col}`}
                                className="py-1.5 px-2.5 text-end font-mono-tabular text-slate-600 dark:text-slate-400 whitespace-nowrap"
                              >
                                {formatMetricValue(col, yr[col])}
                              </td>
                            ))}
                          </tr>
                        ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
