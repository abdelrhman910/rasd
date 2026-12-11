import React, { useMemo, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { Language } from '../../types/spatia';
import { ForecastScenario, GrowthDashboardData } from '../../types/growthForecast';
import { FORECAST_COPY, tr } from '../../data/growthForecastI18n';
import {
  ALL_YEARS,
  formatNum,
  formatSigned,
  getVisibleBuildings,
  getYearCounts,
} from '../../utils/growthForecastHelpers';

interface ForecastCompareTabProps {
  data: GrowthDashboardData;
  lang: Language;
  scenario: ForecastScenario;
  activeYear: number;
  onJumpToYear: (y: number) => void;
}

const MiniMapLayer: React.FC<{
  data: GrowthDashboardData;
  year: number;
  scenario: ForecastScenario;
  typeColorMap: Record<string, string>;
  highlightNew?: boolean;
}> = ({ data, year, scenario, typeColorMap, highlightNew = false }) => {
  const buildings = useMemo(
    () => getVisibleBuildings(data, year, scenario),
    [data, year, scenario]
  );
  const [extW, extH] = data.meta.extent_m;
  const roadW = data.context.road_width_m;

  return (
    <svg
      viewBox={`0 0 ${extW} ${extH}`}
      className="w-full h-auto block select-none"
      aria-hidden="true"
    >
      <rect
        x={0}
        y={0}
        width={extW}
        height={extH}
        className="fill-[#e9eff5] dark:fill-[#0c1320]"
      />
      {data.context.horizontal_roads_y.map((ry) => (
        <rect
          key={`hr-${ry}`}
          x={0}
          y={ry}
          width={extW}
          height={roadW}
          className="fill-slate-300 dark:fill-[#1f293a]"
        />
      ))}
      {data.context.vertical_roads_x.map((rx) => (
        <rect
          key={`vr-${rx}`}
          x={rx}
          y={0}
          width={roadW}
          height={extH}
          className="fill-slate-300 dark:fill-[#1f293a]"
        />
      ))}
      {data.context.parks.map(([px, py, pw, ph], idx) => (
        <rect
          key={`p-${idx}`}
          x={px}
          y={py}
          width={pw}
          height={ph}
          fill="#22c55e"
          fillOpacity={0.18}
          stroke="#22c55e"
          strokeOpacity={0.5}
          strokeWidth={0.7}
        />
      ))}
      {data.context.restricted.map(([rx, ry, rw, rh], idx) => (
        <rect
          key={`r-${idx}`}
          x={rx}
          y={ry}
          width={rw}
          height={rh}
          fill="#ef4444"
          fillOpacity={0.16}
          stroke="#ef4444"
          strokeOpacity={0.5}
          strokeWidth={0.7}
        />
      ))}
      {buildings.map((b) => {
        const [bx, by, bw, bh] = b.rect;
        const isAdded = highlightNew && b.year === year;
        return (
          <rect
            key={b.id}
            x={bx}
            y={by}
            width={bw}
            height={bh}
            rx={1}
            fill={typeColorMap[b.type] ?? '#91969d'}
            stroke={isAdded ? '#fbbf24' : '#090d16'}
            strokeWidth={isAdded ? 2.2 : 0.7}
          />
        );
      })}
    </svg>
  );
};

export const ForecastCompareTab: React.FC<ForecastCompareTabProps> = ({
  data,
  lang,
  scenario,
  activeYear,
  onJumpToYear,
}) => {
  const [beforeYear, setBeforeYear] = useState<number>(2026);
  const [afterYear, setAfterYear] = useState<number>(2030);
  const [splitPct, setSplitPct] = useState<number>(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const typeColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const t of data.types) map[t.key] = t.color;
    return map;
  }, [data.types]);

  const beforeCounts = useMemo(
    () => getYearCounts(data, beforeYear, scenario),
    [data, beforeYear, scenario]
  );
  const afterCounts = useMemo(
    () => getYearCounts(data, afterYear, scenario),
    [data, afterYear, scenario]
  );

  const totalBefore = beforeCounts?.total ?? 0;
  const totalAfter = afterCounts?.total ?? 0;
  const diffCount = totalAfter - totalBefore;
  const diffPct = totalBefore > 0 ? (diffCount / totalBefore) * 100 : null;

  const maxTypeAfter = useMemo(
    () =>
      Math.max(
        ...data.types.map((t) =>
          Math.max(
            beforeCounts?.total_by_type?.[t.key] ?? 0,
            afterCounts?.total_by_type?.[t.key] ?? 0
          )
        ),
        1
      ),
    [data.types, beforeCounts, afterCounts]
  );

  const updateSplitFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div className="space-y-4">
      {/* Unified Before / Delta / After Comparison Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] p-3.5 sm:p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
          <div className="flex items-center justify-between md:justify-start gap-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {tr(FORECAST_COPY.compareTab.before, lang)}
              </span>
              <select
                value={beforeYear}
                onChange={(e) => setBeforeYear(Number(e.target.value))}
                aria-label={tr(FORECAST_COPY.compareTab.beforeYearLabel, lang)}
                className="mt-0.5 bg-transparent text-lg font-bold font-mono-tabular text-slate-900 dark:text-white focus:outline-none cursor-pointer"
              >
                {ALL_YEARS.map((y) => (
                  <option key={`bef-${y}`} value={y} className="dark:bg-[#0c1018]">
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-sm font-mono-tabular text-slate-600 dark:text-slate-300">
              <strong className="text-lg text-slate-900 dark:text-white">{formatNum(totalBefore)}</strong>{' '}
              {tr(FORECAST_COPY.compareTab.buildingsUnit, lang)}
            </p>
          </div>

          <div className="py-2 px-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-center">
            <span className="text-sm sm:text-base font-bold font-mono-tabular text-cyan-700 dark:text-cyan-300">
              {formatSigned(diffCount)} {tr(FORECAST_COPY.compareTab.buildingsUnit, lang)}
              {diffPct !== null ? ` (${formatSigned(diffPct, 0, '%')})` : ''}
            </span>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3">
            <p className="text-sm font-mono-tabular text-slate-600 dark:text-slate-300">
              <strong className="text-lg text-cyan-600 dark:text-cyan-300">{formatNum(totalAfter)}</strong>{' '}
              {tr(FORECAST_COPY.compareTab.buildingsUnit, lang)}
            </p>
            <div className="text-end">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                {tr(FORECAST_COPY.compareTab.after, lang)}
              </span>
              <select
                value={afterYear}
                onChange={(e) => setAfterYear(Number(e.target.value))}
                aria-label={tr(FORECAST_COPY.compareTab.afterYearLabel, lang)}
                className="mt-0.5 bg-transparent text-lg font-bold font-mono-tabular text-cyan-700 dark:text-cyan-300 focus:outline-none cursor-pointer"
              >
                {ALL_YEARS.map((y) => (
                  <option key={`aft-${y}`} value={y} className="dark:bg-[#0c1018]">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Split Map + Visual Type Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] overflow-hidden shadow-md">
          <div
            ref={containerRef}
            dir="ltr"
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateSplitFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
            className="relative w-full touch-none select-none cursor-ew-resize"
          >
            <MiniMapLayer
              data={data}
              year={afterYear}
              scenario={scenario}
              typeColorMap={typeColorMap}
              highlightNew
            />

            <div
              className="absolute inset-0 pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <MiniMapLayer
                data={data}
                year={beforeYear}
                scenario={scenario}
                typeColorMap={typeColorMap}
              />
            </div>

            <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/85 backdrop-blur-xs text-white text-[11px] font-bold font-mono-tabular pointer-events-none">
              {tr(FORECAST_COPY.compareTab.before, lang)} {beforeYear} · {formatNum(totalBefore)}
            </div>
            <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-cyan-950/90 backdrop-blur-xs text-cyan-200 text-[11px] font-bold font-mono-tabular pointer-events-none">
              {tr(FORECAST_COPY.compareTab.after, lang)} {afterYear} · {formatNum(totalAfter)}
            </div>

            <div
              className="absolute top-0 bottom-0 -translate-x-1/2 pointer-events-none flex items-center justify-center"
              style={{ left: `${splitPct}%` }}
            >
              <div className="w-0.5 h-full bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.5)]" />
              <div className="absolute w-9 h-9 rounded-full bg-slate-900 text-cyan-400 border-2 border-white shadow-xl flex items-center justify-center">
                <MoveHorizontal className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="px-3.5 py-2 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span>{tr(FORECAST_COPY.compareTab.dragHint, lang)}</span>
            <input
              type="range"
              min={4}
              max={96}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              aria-label={tr(FORECAST_COPY.compareTab.dragHint, lang)}
              className="w-28 sm:w-36 accent-cyan-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Visual Change by Type Panel */}
        <div className="lg:col-span-5 p-4 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {tr(FORECAST_COPY.compareTab.changeByTypeTitle, lang)}
            </h3>
            <span className="text-[11px] font-mono-tabular text-slate-400">
              {beforeYear} → {afterYear}
            </span>
          </div>

          <div className="space-y-3">
            {data.types.map((t) => {
              const bVal = beforeCounts?.total_by_type?.[t.key] ?? 0;
              const aVal = afterCounts?.total_by_type?.[t.key] ?? 0;
              const delta = aVal - bVal;
              return (
                <div key={t.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: t.color }}
                      />
                      {tr(FORECAST_COPY.buildingTypes[t.key], lang)}
                    </span>
                    <span className="font-mono-tabular text-[11px] flex items-center gap-2">
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatNum(bVal)} → <strong className="text-slate-900 dark:text-white">{formatNum(aVal)}</strong>
                      </span>
                      <span
                        className={`font-bold min-w-[28px] text-end ${
                          delta > 0
                            ? 'text-cyan-600 dark:text-cyan-300'
                            : delta < 0
                            ? 'text-rose-500'
                            : 'text-slate-400'
                        }`}
                      >
                        {delta === 0 ? '0' : formatSigned(delta)}
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden flex">
                    <div
                      className="h-full transition-all opacity-45"
                      style={{
                        width: `${(Math.min(bVal, aVal) / maxTypeAfter) * 100}%`,
                        backgroundColor: t.color,
                      }}
                    />
                    {delta > 0 && (
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${(delta / maxTypeAfter) * 100}%`,
                          backgroundColor: t.color,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2026-2030 Filmstrip */}
      <section className="p-3.5 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {tr(FORECAST_COPY.compareTab.timelineTitle, lang)}
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {tr(FORECAST_COPY.compareTab.timelineHint, lang)}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[2026, 2027, 2028, 2029, 2030].map((y) => {
            const isSel = activeYear === y;
            const c = getYearCounts(data, y, scenario);
            return (
              <button
                key={`tl-${y}`}
                type="button"
                onClick={() => onJumpToYear(y)}
                className={`p-1.5 rounded-xl border text-center transition-all ${
                  isSel
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-slate-200 dark:border-white/[0.07] hover:border-cyan-400/60'
                }`}
              >
                <div dir="ltr" className="rounded-lg overflow-hidden border border-slate-200 dark:border-white/10">
                  <MiniMapLayer
                    data={data}
                    year={y}
                    scenario={scenario}
                    typeColorMap={typeColorMap}
                    highlightNew
                  />
                </div>
                <p className="mt-1.5 text-xs font-mono-tabular font-bold text-slate-900 dark:text-white">
                  {y}
                </p>
                <p className="text-[10px] font-mono-tabular text-slate-500 dark:text-slate-400">
                  {formatNum(c?.total)}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
