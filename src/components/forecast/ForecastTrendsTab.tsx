import React, { useMemo, useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import { Language } from '../../types/spatia';
import { ForecastScenario, GrowthDashboardData } from '../../types/growthForecast';
import { FORECAST_COPY, tr } from '../../data/growthForecastI18n';
import {
  ALL_YEARS,
  formatNum,
  generateTrendsCsv,
  getYearCounts,
  isForecastYear,
} from '../../utils/growthForecastHelpers';

interface ForecastTrendsTabProps {
  data: GrowthDashboardData;
  lang: Language;
  year: number;
  scenario: ForecastScenario;
}

export const ForecastTrendsTab: React.FC<ForecastTrendsTabProps> = ({
  data,
  lang,
  year,
  scenario,
}) => {
  const [hoverLineYear, setHoverLineYear] = useState<number | null>(null);
  const [hoverStackYear, setHoverStackYear] = useState<number | null>(null);
  const [tableOpen, setTableOpen] = useState<boolean>(false);

  const typeColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const t of data.types) map[t.key] = t.color;
    return map;
  }, [data.types]);

  const seriesRows = useMemo(() => {
    return ALL_YEARS.map((y) => {
      const obs = data.counts_observed_by_year[String(y)];
      const low = data.counts_forecast.low[String(y)];
      const base = data.counts_forecast.base[String(y)];
      const high = data.counts_forecast.high[String(y)];
      const activeCounts = getYearCounts(data, y, scenario);
      return {
        year: y,
        isForecast: isForecastYear(data, y),
        observedTotal: obs?.total ?? null,
        lowTotal: low?.total ?? obs?.total ?? 0,
        baseTotal: base?.total ?? obs?.total ?? 0,
        highTotal: high?.total ?? obs?.total ?? 0,
        activeCounts,
      };
    });
  }, [data, scenario]);

  const maxTotal = useMemo(
    () => Math.max(...seriesRows.map((r) => r.highTotal), 180),
    [seriesRows]
  );
  const maxNew = useMemo(
    () => Math.max(...seriesRows.map((r) => r.activeCounts?.new ?? 0), 16),
    [seriesRows]
  );

  const W = 620;
  const H = 220;
  const padL = 40;
  const padR = 18;
  const padT = 24;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xAt = (idx: number) => padL + (idx / (ALL_YEARS.length - 1)) * plotW;
  const yAtTotal = (v: number) => padT + plotH - (v / maxTotal) * plotH;
  const yAtNew = (v: number) => padT + plotH - (v / maxNew) * plotH;

  const idx2026 = ALL_YEARS.indexOf(2026);
  const obsSlice = seriesRows.slice(0, idx2026 + 1);
  const obsPoints = obsSlice
    .map((r, i) => `${xAt(i)},${yAtTotal(r.observedTotal ?? 0)}`)
    .join(' ');
  const obsAreaPoly = [
    ...obsSlice.map((r, i) => `${xAt(i)},${yAtTotal(r.observedTotal ?? 0)}`),
    `${xAt(idx2026)},${padT + plotH}`,
    `${xAt(0)},${padT + plotH}`,
  ].join(' ');

  const fcSlice = seriesRows.slice(idx2026);
  const fcLowPts = fcSlice
    .map((r, k) => `${xAt(idx2026 + k)},${yAtTotal(r.lowTotal)}`)
    .join(' ');
  const fcBasePts = fcSlice
    .map((r, k) => `${xAt(idx2026 + k)},${yAtTotal(r.baseTotal)}`)
    .join(' ');
  const fcHighPts = fcSlice
    .map((r, k) => `${xAt(idx2026 + k)},${yAtTotal(r.highTotal)}`)
    .join(' ');
  const bandPoly = [
    ...fcSlice.map((r, k) => `${xAt(idx2026 + k)},${yAtTotal(r.highTotal)}`),
    ...[...fcSlice]
      .reverse()
      .map((r, rk) => `${xAt(ALL_YEARS.length - 1 - rk)},${yAtTotal(r.lowTotal)}`),
  ].join(' ');

  const hoveredLineRow =
    hoverLineYear !== null ? seriesRows.find((r) => r.year === hoverLineYear) : null;
  const hoveredStackRow =
    hoverStackYear !== null ? seriesRows.find((r) => r.year === hoverStackYear) : null;

  const selectedCounts = getYearCounts(data, year, scenario);
  const baseline2026 = data.counts_observed_by_year['2026'];

  const handleDownloadCsv = () => {
    const csv = generateTrendsCsv(data, scenario);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `urban_growth_trends_${scenario}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* 1. Hero Growth Trajectory Chart */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {tr(FORECAST_COPY.trendsTab.totalChartTitle, lang)}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tr(FORECAST_COPY.trendsTab.totalChartDesc, lang)}
            </p>
          </div>
          {hoveredLineRow && (
            <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-white dark:bg-white/[0.08] text-xs font-mono-tabular">
              <strong>{hoveredLineRow.year}:</strong>{' '}
              {hoveredLineRow.isForecast
                ? `L ${hoveredLineRow.lowTotal} · B ${hoveredLineRow.baseTotal} · H ${hoveredLineRow.highTotal}`
                : hoveredLineRow.observedTotal}
            </div>
          )}
        </div>

        <div dir="ltr">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
            <defs>
              <linearGradient id="obsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const val = Math.round(maxTotal * frac);
              const yPos = yAtTotal(val);
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={yPos}
                    y2={yPos}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-white/[0.06]"
                    strokeWidth={1}
                  />
                  <text
                    x={padL - 6}
                    y={yPos + 3}
                    textAnchor="end"
                    fontSize={10}
                    className="fill-slate-400 font-mono-tabular"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            <line
              x1={xAt(idx2026)}
              x2={xAt(idx2026)}
              y1={padT}
              y2={padT + plotH}
              stroke="#64748b"
              strokeDasharray="4 3"
              strokeWidth={1.2}
            />
            <text
              x={xAt(idx2026)}
              y={14}
              textAnchor="middle"
              fontSize={10}
              fontWeight={600}
              className="fill-slate-500 dark:fill-slate-300"
            >
              {tr(FORECAST_COPY.trendsTab.observedForecastLabel, lang)}
            </text>

            <polygon points={obsAreaPoly} fill="url(#obsAreaGrad)" />
            <polygon points={bandPoly} fill="#06b6d4" fillOpacity={0.16} />

            <polyline fill="none" stroke="#3b82f6" strokeWidth={2.5} points={obsPoints} />
            <polyline
              fill="none"
              stroke="#94a3b8"
              strokeWidth={1.8}
              strokeDasharray="4 3"
              points={fcLowPts}
            />
            <polyline
              fill="none"
              stroke="#06b6d4"
              strokeWidth={2.5}
              strokeDasharray="5 3"
              points={fcBasePts}
            />
            <polyline
              fill="none"
              stroke="#f59e0b"
              strokeWidth={1.8}
              strokeDasharray="4 3"
              points={fcHighPts}
            />

            {seriesRows.map((r, idx) => {
              const cx = xAt(idx);
              const val = r.isForecast
                ? scenario === 'low'
                  ? r.lowTotal
                  : scenario === 'high'
                  ? r.highTotal
                  : r.baseTotal
                : r.observedTotal ?? 0;
              const isActiveYr = r.year === year || r.year === hoverLineYear;

              return (
                <g
                  key={`pt-${r.year}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverLineYear(r.year)}
                  onMouseLeave={() => setHoverLineYear(null)}
                  onClick={() => setHoverLineYear(r.year)}
                >
                  <circle
                    cx={cx}
                    cy={yAtTotal(val)}
                    r={isActiveYr ? 5.2 : 3}
                    fill={r.isForecast ? '#06b6d4' : '#3b82f6'}
                    stroke="#ffffff"
                    strokeWidth={1.2}
                  />
                  <rect
                    x={cx - plotW / ALL_YEARS.length / 2}
                    y={padT}
                    width={plotW / ALL_YEARS.length}
                    height={plotH + padB}
                    fill="transparent"
                  />
                  <text
                    x={cx}
                    y={H - 10}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={isActiveYr ? 700 : 500}
                    className={`font-mono-tabular ${
                      isActiveYr
                        ? 'fill-cyan-600 dark:fill-cyan-400'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {r.year}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-wrap gap-4 text-[11px] text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-blue-500 inline-block" />
            {tr(FORECAST_COPY.observedWord, lang)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
            {tr(FORECAST_COPY.scenarios.low, lang)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-cyan-500 inline-block" />
            {tr(FORECAST_COPY.scenarios.base, lang)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />
            {tr(FORECAST_COPY.scenarios.high, lang)}
          </span>
        </div>
      </section>

      {/* 2. Side-by-Side Annual Additions & Stacked Type Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="p-4 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {tr(FORECAST_COPY.trendsTab.newBarsTitle, lang)}
          </h3>
          <div dir="ltr">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
              {[0, 0.5, 1].map((frac) => {
                const val = Math.round(maxNew * frac);
                const yPos = yAtNew(val);
                return (
                  <g key={`nb-${frac}`}>
                    <line
                      x1={padL}
                      x2={W - padR}
                      y1={yPos}
                      y2={yPos}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-white/[0.06]"
                    />
                    <text
                      x={padL - 6}
                      y={yPos + 3}
                      textAnchor="end"
                      fontSize={10}
                      className="fill-slate-400 font-mono-tabular"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {seriesRows.map((r, idx) => {
                const val = r.activeCounts?.new ?? 0;
                const barW = (plotW / ALL_YEARS.length) * 0.6;
                const bx = xAt(idx) - barW / 2;
                const bh = (val / maxNew) * plotH;
                const by = padT + plotH - bh;
                return (
                  <g key={`new-${r.year}`}>
                    <rect
                      x={bx}
                      y={by}
                      width={barW}
                      height={bh}
                      rx={4}
                      fill={r.isForecast ? '#06b6d4' : '#3b82f6'}
                      stroke={r.year === year ? '#fbbf24' : 'none'}
                      strokeWidth={2}
                    />
                    <text
                      x={xAt(idx)}
                      y={Math.max(12, by - 5)}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={700}
                      className="fill-slate-700 dark:fill-slate-200 font-mono-tabular"
                    >
                      {val}
                    </text>
                    <text
                      x={xAt(idx)}
                      y={H - 10}
                      textAnchor="middle"
                      fontSize={10}
                      className="fill-slate-500 dark:fill-slate-400 font-mono-tabular"
                    >
                      {r.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <section className="p-4 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-2.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {tr(FORECAST_COPY.trendsTab.stackedChartTitle, lang)}
            </h3>
            {hoveredStackRow?.activeCounts && (
              <span className="text-xs font-mono-tabular font-bold text-cyan-600 dark:text-cyan-400">
                {hoveredStackRow.year}: {hoveredStackRow.activeCounts.total}
              </span>
            )}
          </div>

          <div dir="ltr">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
              {[0, 0.5, 1].map((frac) => {
                const val = Math.round(maxTotal * frac);
                const yPos = yAtTotal(val);
                return (
                  <g key={`sb-${frac}`}>
                    <line
                      x1={padL}
                      x2={W - padR}
                      y1={yPos}
                      y2={yPos}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-white/[0.06]"
                    />
                    <text
                      x={padL - 6}
                      y={yPos + 3}
                      textAnchor="end"
                      fontSize={10}
                      className="fill-slate-400 font-mono-tabular"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {seriesRows.map((r, idx) => {
                const barW = (plotW / ALL_YEARS.length) * 0.64;
                const bx = xAt(idx) - barW / 2;
                let yCursor = padT + plotH;

                return (
                  <g
                    key={`st-${r.year}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverStackYear(r.year)}
                    onMouseLeave={() => setHoverStackYear(null)}
                    onClick={() => setHoverStackYear(r.year)}
                  >
                    {data.types.map((t) => {
                      const cnt = r.activeCounts?.total_by_type?.[t.key] ?? 0;
                      const segH = (cnt / maxTotal) * plotH;
                      yCursor -= segH;
                      return (
                        <rect
                          key={`${r.year}-${t.key}`}
                          x={bx}
                          y={yCursor}
                          width={barW}
                          height={segH}
                          fill={t.color}
                        />
                      );
                    })}
                    {r.year === year && (
                      <rect
                        x={bx - 1}
                        y={yCursor - 1}
                        width={barW + 2}
                        height={padT + plotH - yCursor + 2}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth={1.6}
                      />
                    )}
                    <text
                      x={xAt(idx)}
                      y={H - 10}
                      textAnchor="middle"
                      fontSize={10}
                      className="fill-slate-500 dark:fill-slate-400 font-mono-tabular"
                    >
                      {r.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {hoveredStackRow?.activeCounts && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
              {data.types.map((t) => (
                <span key={t.key} className="inline-flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-xs"
                    style={{ backgroundColor: t.color }}
                  />
                  <span className="text-slate-500 dark:text-slate-400">
                    {tr(FORECAST_COPY.buildingTypes[t.key], lang)}:
                  </span>
                  <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                    {hoveredStackRow.activeCounts?.total_by_type[t.key] ?? 0}
                  </span>
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 3. Type Share Comparison */}
      <section className="p-4 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {tr(FORECAST_COPY.trendsTab.compositionTitle, lang)}
          </h3>
          <div className="flex items-center gap-3 text-[11px] font-mono-tabular">
            <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-white font-semibold">
              <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" />
              {year} ({formatNum(selectedCounts?.total)})
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-400" />
              2026 ({formatNum(baseline2026?.total)})
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
          {data.types.map((t) => {
            const selVal = selectedCounts?.total_by_type[t.key] ?? 0;
            const selPct = selectedCounts?.total ? (selVal / selectedCounts.total) * 100 : 0;
            const b26Val = baseline2026?.total_by_type[t.key] ?? 0;
            const b26Pct = baseline2026?.total ? (b26Val / baseline2026.total) * 100 : 0;

            return (
              <div key={`comp-${t.key}`} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: typeColorMap[t.key] }}
                    />
                    {tr(FORECAST_COPY.buildingTypes[t.key], lang)}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-white">{selVal}</strong> ({selPct.toFixed(1)}%) vs {b26Val} ({b26Pct.toFixed(1)}%)
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(selPct, 1)}%`,
                        backgroundColor: typeColorMap[t.key],
                      }}
                    />
                  </div>
                  <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-white/[0.04] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-400/70 dark:bg-slate-500/70 transition-all"
                      style={{ width: `${Math.max(b26Pct, 1)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Yearly Data Table + CSV Download */}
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
            <span>{tr(FORECAST_COPY.trendsTab.tableTitle, lang)}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="min-h-[38px] px-3.5 rounded-xl bg-slate-900 dark:bg-cyan-500 hover:bg-slate-800 dark:hover:bg-cyan-400 text-white dark:text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{tr(FORECAST_COPY.trendsTab.downloadCsv, lang)}</span>
          </button>
        </div>

        {tableOpen && (
          <div className="overflow-x-auto border-t border-slate-100 dark:border-white/[0.06]">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-white/[0.06] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3 text-start">{tr(FORECAST_COPY.trendsTab.cols.year, lang)}</th>
                  <th className="py-2.5 px-3 text-end">{tr(FORECAST_COPY.trendsTab.cols.existing, lang)}</th>
                  <th className="py-2.5 px-3 text-end">{tr(FORECAST_COPY.trendsTab.cols.new, lang)}</th>
                  <th className="py-2.5 px-3 text-end">{tr(FORECAST_COPY.trendsTab.cols.total, lang)}</th>
                  <th className="py-2.5 px-3 text-end">{tr(FORECAST_COPY.trendsTab.cols.growthPct, lang)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {seriesRows.map((r) => (
                  <tr
                    key={`tbl-${r.year}`}
                    className={
                      r.year === year ? 'bg-cyan-500/10' : ''
                    }
                  >
                    <td className="py-2 px-3 font-mono-tabular font-semibold text-slate-900 dark:text-white">
                      {r.year}{' '}
                      <span className="font-sans text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        {r.isForecast
                          ? tr(FORECAST_COPY.forecastWord, lang)
                          : tr(FORECAST_COPY.observedWord, lang)}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-end font-mono-tabular text-slate-600 dark:text-slate-300">
                      {formatNum(r.activeCounts?.existing)}
                    </td>
                    <td className="py-2 px-3 text-end font-mono-tabular text-cyan-600 dark:text-cyan-300 font-semibold">
                      {formatNum(r.activeCounts?.new)}
                    </td>
                    <td className="py-2 px-3 text-end font-mono-tabular font-bold text-slate-900 dark:text-white">
                      {formatNum(r.activeCounts?.total)}
                    </td>
                    <td className="py-2 px-3 text-end font-mono-tabular text-slate-600 dark:text-slate-300">
                      {r.activeCounts?.growth_pct_area !== undefined
                        ? `${r.activeCounts.growth_pct_area.toFixed(1)}%`
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
