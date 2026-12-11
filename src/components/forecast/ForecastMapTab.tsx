import React, { useMemo, useRef, useState } from 'react';
import {
  Minus,
  MousePointerClick,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { Language } from '../../types/spatia';
import {
  ForecastScenario,
  GrowthDashboardData,
  MapBuilding,
} from '../../types/growthForecast';
import { FORECAST_COPY, tr } from '../../data/growthForecastI18n';
import {
  formatNum,
  formatSigned,
  getVisibleBuildings,
  getYearKpis,
} from '../../utils/growthForecastHelpers';

interface ForecastMapTabProps {
  data: GrowthDashboardData;
  lang: Language;
  year: number;
  scenario: ForecastScenario;
}

export const ForecastMapTab: React.FC<ForecastMapTabProps> = ({
  data,
  lang,
  year,
  scenario,
}) => {
  const [selectedBuilding, setSelectedBuilding] = useState<MapBuilding | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const typeColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const t of data.types) map[t.key] = t.color;
    return map;
  }, [data.types]);

  const visibleBuildings = useMemo(
    () => getVisibleBuildings(data, year, scenario),
    [data, year, scenario]
  );

  const kpis = useMemo(
    () => getYearKpis(data, year, scenario),
    [data, year, scenario]
  );

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const clampPan = (nx: number, ny: number, z: number) => {
    const limit = 240 * (z - 0.5);
    return {
      x: Math.max(-limit, Math.min(limit, nx)),
      y: Math.max(-limit, Math.min(limit, ny)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        panX: pan.x,
        panY: pan.y,
        moved: false,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values()) as Array<{ x: number; y: number }>;
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist: Math.max(dist, 1), zoom };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values()) as Array<{ x: number; y: number }>;
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const nextZoom = Math.max(
        1,
        Math.min(4, pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist))
      );
      setZoom(nextZoom);
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const dxPx = e.clientX - dragStartRef.current.clientX;
      const dyPx = e.clientY - dragStartRef.current.clientY;
      if (Math.abs(dxPx) > 4 || Math.abs(dyPx) > 4) {
        dragStartRef.current.moved = true;
      }
      const scaleToSvg = 480 / Math.max(rect.width, 1);
      const nextPan = clampPan(
        dragStartRef.current.panX + (dxPx * scaleToSvg) / zoom,
        dragStartRef.current.panY + (dyPx * scaleToSvg) / zoom,
        zoom
      );
      setPan(nextPan);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchStartRef.current = null;
    if (pointersRef.current.size === 0) dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    const nextZoom = Math.max(1, Math.min(4, zoom * factor));
    setZoom(nextZoom);
    setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
  };

  const [extW, extH] = data.meta.extent_m;
  const roadW = data.context.road_width_m;

  const resolvedSelected = useMemo(() => {
    if (!selectedBuilding) return null;
    return visibleBuildings.find((b) => b.id === selectedBuilding.id) ?? null;
  }, [visibleBuildings, selectedBuilding]);

  const mapTransform = `translate(${240 + pan.x * zoom}, ${240 + pan.y * zoom}) scale(${zoom}) translate(-240, -240)`;

  return (
    <div className="space-y-4">
      {/* 1. Cartographic SVG Viewport FIRST at the very top */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-slate-300 dark:border-white/[0.1] overflow-hidden shadow-lg">
          <div dir="ltr" className="relative bg-[#eef2f6] dark:bg-[#080d16]">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${extW} ${extH}`}
              className="w-full h-auto block touch-none select-none cursor-grab active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              role="img"
              aria-label={`Urban growth map ${year}`}
            >
              <defs>
                <pattern
                  id="parkHatch"
                  width="6"
                  height="6"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#22c55e" strokeWidth="1" strokeOpacity="0.32" />
                </pattern>
                <pattern
                  id="restrictedHatch"
                  width="6"
                  height="6"
                  patternTransform="rotate(-45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#ef4444" strokeWidth="1.1" strokeOpacity="0.38" />
                </pattern>
              </defs>

              <g transform={mapTransform}>
                {/* Land base */}
                <rect
                  x={0}
                  y={0}
                  width={extW}
                  height={extH}
                  className="fill-[#e9eff5] dark:fill-[#0c1320]"
                />

                {/* Subtle 100m Survey Grid */}
                {[100, 200, 300, 400].map((pos) => (
                  <g key={`grid-${pos}`}>
                    <line
                      x1={pos}
                      x2={pos}
                      y1={0}
                      y2={extH}
                      stroke="currentColor"
                      className="text-slate-400/20 dark:text-slate-400/10"
                      strokeDasharray="2 4"
                      strokeWidth={0.7}
                    />
                    <line
                      x1={0}
                      x2={extW}
                      y1={pos}
                      y2={pos}
                      stroke="currentColor"
                      className="text-slate-400/20 dark:text-slate-400/10"
                      strokeDasharray="2 4"
                      strokeWidth={0.7}
                    />
                  </g>
                ))}

                {/* Arterial Roads */}
                {data.context.horizontal_roads_y.map((ry) => (
                  <g key={`hr-${ry}`}>
                    <rect
                      x={0}
                      y={ry}
                      width={extW}
                      height={roadW}
                      className="fill-slate-300 dark:fill-[#1f293a]"
                    />
                    <line
                      x1={0}
                      x2={extW}
                      y1={ry + roadW / 2}
                      y2={ry + roadW / 2}
                      stroke="currentColor"
                      className="text-slate-400/50 dark:text-slate-500/35"
                      strokeDasharray="4 4"
                      strokeWidth={0.5}
                    />
                  </g>
                ))}
                {data.context.vertical_roads_x.map((rx) => (
                  <g key={`vr-${rx}`}>
                    <rect
                      x={rx}
                      y={0}
                      width={roadW}
                      height={extH}
                      className="fill-slate-300 dark:fill-[#1f293a]"
                    />
                    <line
                      x1={rx + roadW / 2}
                      x2={rx + roadW / 2}
                      y1={0}
                      y2={extH}
                      stroke="currentColor"
                      className="text-slate-400/50 dark:text-slate-500/35"
                      strokeDasharray="4 4"
                      strokeWidth={0.5}
                    />
                  </g>
                ))}

                {/* Parks */}
                {data.context.parks.map(([px, py, pw, ph], idx) => (
                  <g key={`park-${idx}`}>
                    <rect
                      x={px}
                      y={py}
                      width={pw}
                      height={ph}
                      fill="#22c55e"
                      fillOpacity={0.16}
                      stroke="#22c55e"
                      strokeOpacity={0.55}
                      strokeWidth={0.8}
                      rx={2}
                    />
                    <rect x={px} y={py} width={pw} height={ph} fill="url(#parkHatch)" rx={2} />
                    <text
                      x={px + pw / 2}
                      y={py + ph / 2 + 2}
                      textAnchor="middle"
                      fontSize={6.5}
                      fontWeight={700}
                      className="fill-emerald-800/70 dark:fill-emerald-300/70"
                      style={{ pointerEvents: 'none' }}
                    >
                      {tr(FORECAST_COPY.mapTab.parkCanvas, lang)}
                    </text>
                  </g>
                ))}

                {/* Restricted Areas */}
                {data.context.restricted.map(([rx, ry, rw, rh], idx) => (
                  <g key={`restr-${idx}`}>
                    <rect
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      fill="#ef4444"
                      fillOpacity={0.14}
                      stroke="#ef4444"
                      strokeOpacity={0.6}
                      strokeDasharray="3 2"
                      strokeWidth={0.8}
                      rx={2}
                    />
                    <rect x={rx} y={ry} width={rw} height={rh} fill="url(#restrictedHatch)" rx={2} />
                    <text
                      x={rx + rw / 2}
                      y={ry + rh / 2 + 2}
                      textAnchor="middle"
                      fontSize={6.5}
                      fontWeight={700}
                      className="fill-rose-800/75 dark:fill-rose-300/75"
                      style={{ pointerEvents: 'none' }}
                    >
                      {tr(FORECAST_COPY.mapTab.restrictedCanvas, lang)}
                    </text>
                  </g>
                ))}

                {/* Buildings with subtle architectural drop-offset */}
                {visibleBuildings.map((b) => {
                  const [bx, by, bw, bh] = b.rect;
                  const isAddedSelectedYear = b.year === year;
                  const isPicked = resolvedSelected?.id === b.id;

                  const fillColor = typeColorMap[b.type] ?? '#91969d';

                  return (
                    <g
                      key={b.id}
                      className="cursor-pointer"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (!dragStartRef.current?.moved) {
                          setSelectedBuilding(b);
                        }
                      }}
                    >
                      <rect
                        x={bx + 1.1}
                        y={by + 1.1}
                        width={bw}
                        height={bh}
                        rx={1}
                        fill="rgba(2,6,23,0.35)"
                      />
                      {isAddedSelectedYear && (
                        <rect
                          x={bx - 1.5}
                          y={by - 1.5}
                          width={bw + 3}
                          height={bh + 3}
                          rx={1.5}
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth={1.6}
                          strokeOpacity={0.95}
                        />
                      )}
                      <rect
                        x={bx}
                        y={by}
                        width={bw}
                        height={bh}
                        rx={1}
                        fill={fillColor}
                        stroke={
                          isPicked
                            ? '#ffffff'
                            : isAddedSelectedYear
                            ? '#0f172a'
                            : '#090d16'
                        }
                        strokeWidth={isPicked ? 2.2 : isAddedSelectedYear ? 1.2 : 0.7}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Floating HUD Top-Right: Zoom Controls */}
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 p-0.5 rounded-xl bg-white/90 dark:bg-[#0b111c]/90 backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-md">
              <button
                type="button"
                onClick={() => {
                  const nz = Math.max(1, zoom - 0.35);
                  setZoom(nz);
                  setPan((p) => clampPan(p.x, p.y, nz));
                }}
                aria-label={tr(FORECAST_COPY.mapTab.zoomOut, lang)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const nz = Math.min(4, zoom + 0.35);
                  setZoom(nz);
                  setPan((p) => clampPan(p.x, p.y, nz));
                }}
                aria-label={tr(FORECAST_COPY.mapTab.zoomIn, lang)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              {zoom > 1.05 && (
                <button
                  type="button"
                  onClick={resetView}
                  className="h-8 px-2 rounded-lg flex items-center gap-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/10 whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{tr(FORECAST_COPY.mapTab.resetView, lang)}</span>
                </button>
              )}
            </div>

            {/* Bottom Floating Scale Bar & Active Year Chip */}
            <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs text-[10px] font-mono-tabular text-slate-100 flex items-center gap-2 pointer-events-none">
              <span className="inline-block w-8 h-1 border-x border-b border-white" />
              <span>100 m · 480×480 m · {zoom.toFixed(1)}×</span>
            </div>

            <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-900/85 backdrop-blur-xs text-[11px] font-mono-tabular font-bold text-cyan-300 border border-white/10 pointer-events-none">
              {year} · {tr(FORECAST_COPY.scenarios[scenario], lang)}
            </div>
          </div>

          {/* Map Key Footer */}
          <div className="px-3.5 py-2 bg-white dark:bg-[#090f1a] border-t border-slate-200 dark:border-white/[0.06] flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-xs bg-slate-300 dark:bg-slate-600 inline-block" />
              {tr(FORECAST_COPY.mapTab.roads, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-500/25 border border-emerald-500 inline-block" />
              {tr(FORECAST_COPY.mapTab.parks, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-rose-500/20 border border-rose-500 inline-block" />
              {tr(FORECAST_COPY.mapTab.restricted, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs border-2 border-amber-400 inline-block" />
              {tr(FORECAST_COPY.mapTab.addedThisYear, lang)}
            </span>
          </div>
        </div>

        {/* Right Column on Desktop / Below Map on Mobile: Inspector + Year Ramp Key */}
        <div className="lg:col-span-4 space-y-3">
          {/* Building Inspector */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08]">
            {resolvedSelected ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-4 h-4 rounded-sm shrink-0 border border-slate-900/30"
                      style={{ backgroundColor: typeColorMap[resolvedSelected.type] }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-mono-tabular font-bold text-slate-900 dark:text-white truncate">
                        {resolvedSelected.id}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {tr(FORECAST_COPY.buildingTypes[resolvedSelected.type], lang)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBuilding(null)}
                    className="w-8 h-8 -me-1 -mt-1 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                    aria-label={tr(FORECAST_COPY.close, lang)}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100 dark:border-white/[0.06] text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                      {tr(FORECAST_COPY.mapTab.tooltip.area, lang)}
                    </span>
                    <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                      {formatNum(resolvedSelected.area)} m²
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                      {tr(FORECAST_COPY.mapTab.tooltip.yearAdded, lang)}
                    </span>
                    <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                      {resolvedSelected.year}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                      {tr(FORECAST_COPY.mapTab.tooltip.status, lang)}
                    </span>
                    <span
                      className={`font-bold ${
                        resolvedSelected.status === 'observed'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-cyan-600 dark:text-cyan-300'
                      }`}
                    >
                      {resolvedSelected.status === 'observed'
                        ? tr(FORECAST_COPY.mapTab.tooltip.observed, lang)
                        : tr(FORECAST_COPY.mapTab.tooltip.predicted, lang)}
                    </span>
                  </div>
                </div>

                {resolvedSelected.status === 'predicted' && (
                  <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5 text-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">
                        {tr(FORECAST_COPY.mapTab.tooltip.locationScore, lang)}
                      </span>
                      <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                        {resolvedSelected.location_score !== undefined
                          ? resolvedSelected.location_score.toFixed(4)
                          : '-'}
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-700 dark:text-amber-300">
                      {tr(FORECAST_COPY.mapTab.tooltip.locationScoreNote, lang)}
                    </p>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">
                        {tr(FORECAST_COPY.mapTab.tooltip.typeScore, lang)}
                      </span>
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                        {resolvedSelected.type_score !== null &&
                        resolvedSelected.type_score !== undefined
                          ? resolvedSelected.type_score.toFixed(4)
                          : '-'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">
                        {tr(FORECAST_COPY.mapTab.tooltip.typeMethod, lang)}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        {resolvedSelected.type_method === 'planned_use_constraint'
                          ? tr(FORECAST_COPY.mapTab.tooltip.plannedUse, lang)
                          : tr(FORECAST_COPY.mapTab.tooltip.learnedType, lang)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <MousePointerClick className="w-4 h-4" />
                </div>
                <span>{tr(FORECAST_COPY.mapTab.tooltip.tapHint, lang)}</span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Bottom KPI Strip: Total buildings and metrics */}
      <section className="rounded-2xl bg-white dark:bg-[#090f1a] border border-slate-200 dark:border-white/[0.08] overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-white/[0.07]">
          <div className="p-3 sm:px-4">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {tr(FORECAST_COPY.mapTab.kpis.totalBuildings, lang)}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                {formatNum(kpis.totalBuildings)}
              </span>
              <span className="text-[11px] font-mono-tabular font-semibold text-cyan-600 dark:text-cyan-400">
                {kpis.deltaTotal !== null ? formatSigned(kpis.deltaTotal) : ''}
              </span>
            </div>
          </div>

          <div className="p-3 sm:px-4">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {tr(FORECAST_COPY.mapTab.kpis.newThisYear, lang)}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                {formatNum(kpis.newThisYear)}
              </span>
              <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                {kpis.deltaNewThisYear !== null
                  ? formatSigned(kpis.deltaNewThisYear)
                  : tr(FORECAST_COPY.mapTab.kpis.firstYear, lang)}
              </span>
            </div>
          </div>

          <div className="p-3 sm:px-4">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {tr(FORECAST_COPY.mapTab.kpis.newSince2026, lang)}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                {kpis.newSince2026 !== null ? formatSigned(kpis.newSince2026) : '-'}
              </span>
              <span className="text-[11px] font-mono-tabular font-semibold text-emerald-600 dark:text-emerald-400">
                {kpis.growthSince2026Pct !== null
                  ? formatSigned(kpis.growthSince2026Pct, 1, '%')
                  : tr(FORECAST_COPY.mapTab.kpis.beforeBaseline, lang)}
              </span>
            </div>
          </div>

          <div className="p-3 sm:px-4">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {tr(FORECAST_COPY.mapTab.kpis.residential, lang)}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                {formatNum(kpis.residentialBuildings)}
              </span>
              <span className="text-[11px] font-mono-tabular text-blue-600 dark:text-blue-400">
                {kpis.deltaResidential !== null ? formatSigned(kpis.deltaResidential) : ''}
              </span>
            </div>
          </div>

          <div className="p-3 sm:px-4 col-span-2 sm:col-span-1">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {tr(FORECAST_COPY.mapTab.kpis.builtUpArea, lang)}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                {formatNum(kpis.builtUpAreaM2)}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">m²</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
