import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Info,
  Map as MapIcon,
  Moon,
  Pause,
  Play,
  ShieldCheck,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import rawGrowthData from '../data/growth_dashboard_data.json';
import { useFirebase } from '../contexts/FirebaseContext';
import { Language, ThemeMode } from '../types/spatia';
import {
  ForecastScenario,
  ForecastTabId,
  GrowthDashboardData,
} from '../types/growthForecast';
import { FORECAST_COPY, tr } from '../data/growthForecastI18n';
import {
  ALL_YEARS,
  isForecastYear,
  runDataSelfCheck,
} from '../utils/growthForecastHelpers';
import { ForecastMapTab } from './forecast/ForecastMapTab';
import { ForecastCompareTab } from './forecast/ForecastCompareTab';
import { ForecastTrendsTab } from './forecast/ForecastTrendsTab';
import { ForecastAccuracyTab } from './forecast/ForecastAccuracyTab';

const GROWTH_DATA = rawGrowthData as unknown as GrowthDashboardData;

export interface GrowthForecastScreenProps {
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToApp: () => void;
  onOpenAccount?: () => void;
  embedded?: boolean;
}

export const GrowthForecastScreen: React.FC<GrowthForecastScreenProps> = ({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onBackToApp,
  onOpenAccount,
  embedded = false,
}) => {
  const isRtl = lang === 'ar';

  const [activeTab, setActiveTab] = useState<ForecastTabId>('map');
  const [scenario, setScenario] = useState<ForecastScenario>('base');
  const [year, setYear] = useState<number>(2029);
  const [yearMenuOpen, setYearMenuOpen] = useState<boolean>(false);
  const yearMenuRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [infoOpen, setInfoOpen] = useState<boolean>(false);
  const [savingBookmark, setSavingBookmark] = useState<boolean>(false);
  const [bookmarkSavedOk, setBookmarkSavedOk] = useState<boolean>(false);

  const {
    user,
    needsEmailVerification,
    pendingForecastJump,
    clearPendingForecastJump,
    addForecastBookmark,
    signInWithGoogle,
  } = useFirebase();

  useEffect(() => {
    runDataSelfCheck(GROWTH_DATA);
  }, []);

  useEffect(() => {
    if (!yearMenuOpen) return;
    const onPointerDown = (ev: MouseEvent) => {
      if (yearMenuRef.current && !yearMenuRef.current.contains(ev.target as Node)) {
        setYearMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [yearMenuOpen]);

  useEffect(() => {
    if (!pendingForecastJump) return;
    setIsPlaying(false);
    setYear(pendingForecastJump.year);
    setScenario(pendingForecastJump.scenario);
    setActiveTab(pendingForecastJump.tab);
    clearPendingForecastJump();
  }, [pendingForecastJump, clearPendingForecastJump]);

  const handleSaveSnapshot = async () => {
    if (!user || needsEmailVerification) {
      if (onOpenAccount) {
        onOpenAccount();
      } else if (!user) {
        await signInWithGoogle();
      }
      return;
    }
    setSavingBookmark(true);
    setBookmarkSavedOk(false);
    try {
      const label = `${year} · ${tr(FORECAST_COPY.scenarios[scenario], lang)} · ${tr(
        FORECAST_COPY.tabs[activeTab],
        lang
      )}`;
      await addForecastBookmark({
        year,
        scenario,
        tab: activeTab,
        title: label,
      });
      setBookmarkSavedOk(true);
      window.setTimeout(() => setBookmarkSavedOk(false), 2200);
    } finally {
      setSavingBookmark(false);
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setYear((prev) => {
        if (prev >= 2030) {
          setIsPlaying(false);
          return 2030;
        }
        const next = prev + 1;
        if (next >= 2030) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (year >= 2030) {
      setYear(2018);
    }
    setIsPlaying(true);
  };

  const handleJumpToYear = (y: number) => {
    setIsPlaying(false);
    setYear(y);
  };

  const isFcYear = isForecastYear(GROWTH_DATA, year);
  const bigReadout =
    lang === 'ar'
      ? `${year} - ${
          isFcYear
            ? tr(FORECAST_COPY.forecastWord, lang)
            : tr(FORECAST_COPY.observedWord, lang)
        } - ${tr(FORECAST_COPY.scenarioWord, lang)} ${tr(
          FORECAST_COPY.scenarios[scenario],
          lang
        )}`
      : `${year} - ${
          isFcYear
            ? tr(FORECAST_COPY.forecastWord, lang)
            : tr(FORECAST_COPY.observedWord, lang)
        } - ${tr(FORECAST_COPY.scenarios[scenario], lang)} ${tr(
          FORECAST_COPY.scenarioWord,
          lang
        )}`;

  const TABS: Array<{
    id: ForecastTabId;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    label: { en: string; ar: string };
  }> = [
    { id: 'map', icon: MapIcon, label: FORECAST_COPY.tabs.map },
    { id: 'compare', icon: Columns2, label: FORECAST_COPY.tabs.compare },
    { id: 'trends', icon: TrendingUp, label: FORECAST_COPY.tabs.trends },
    { id: 'accuracy', icon: ShieldCheck, label: FORECAST_COPY.tabs.accuracy },
  ];

  const controlsRibbon = (
    <div className="relative z-20 shrink-0 bg-white/85 dark:bg-[#090e17]/95 border border-slate-200 dark:border-white/[0.08] rounded-2xl">
      <div className="px-3 sm:px-4 py-2.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Scenario Switcher (Low / Base / High) + Play Controls */}
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <div className="grid grid-cols-3 rounded-lg bg-slate-200/80 dark:bg-[#111827] p-0.5 min-w-[180px] sm:w-[210px]">
              {(['low', 'base', 'high'] as ForecastScenario[]).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setScenario(sc)}
                  className={`min-h-[34px] px-2 rounded-md text-xs font-semibold transition-all whitespace-nowrap ${
                    scenario === sc
                      ? 'bg-slate-900 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tr(FORECAST_COPY.scenarios[sc], lang)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleJumpToYear(Math.max(2018, year - 1))}
                disabled={year <= 2018}
                aria-label={tr(FORECAST_COPY.prevYear, lang)}
                className="w-8 h-8 rounded-lg bg-slate-200/70 dark:bg-white/[0.06] flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-slate-300/70 dark:hover:bg-white/[0.12]"
              >
                <ChevronLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  isPlaying
                    ? 'bg-rose-600 text-white'
                    : 'bg-cyan-600 dark:bg-cyan-500 text-white dark:text-slate-950'
                }`}
              >
                {isPlaying ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
                <span>
                  {isPlaying
                    ? tr(FORECAST_COPY.pause, lang)
                    : tr(FORECAST_COPY.play, lang)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleJumpToYear(Math.min(2030, year + 1))}
                disabled={year >= 2030}
                aria-label={tr(FORECAST_COPY.nextYear, lang)}
                className="w-8 h-8 rounded-lg bg-slate-200/70 dark:bg-white/[0.06] flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-slate-300/70 dark:hover:bg-white/[0.12]"
              >
                <ChevronRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Right: Compact Year Dropdown Selector (click arrow to list all years vertically) */}
          <div ref={yearMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setYearMenuOpen((o) => !o)}
              aria-expanded={yearMenuOpen}
              aria-label={tr(FORECAST_COPY.yearLabel, lang)}
              className={`min-h-[36px] px-3 rounded-xl border text-xs font-mono-tabular font-bold flex items-center gap-2 transition-colors ${
                isFcYear
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-800 dark:text-cyan-300'
                  : 'bg-blue-500/15 border-blue-500/40 text-blue-800 dark:text-blue-300'
              }`}
            >
              <span>{year}</span>
              <span className="text-[10px] font-sans font-semibold uppercase opacity-80">
                {isFcYear
                  ? tr(FORECAST_COPY.forecastBadge, lang)
                  : tr(FORECAST_COPY.observedBadge, lang)}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  yearMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {yearMenuOpen && (
              <div
                role="listbox"
                aria-label={tr(FORECAST_COPY.yearLabel, lang)}
                className="absolute end-0 mt-1.5 w-44 max-h-64 overflow-y-auto rounded-xl bg-white dark:bg-[#0d1320] border border-slate-200 dark:border-white/[0.12] shadow-2xl p-1 z-50 divide-y divide-slate-100 dark:divide-white/[0.04]"
              >
                {ALL_YEARS.map((y) => {
                  const isFc = isForecastYear(GROWTH_DATA, y);
                  const isSel = y === year;
                  return (
                    <button
                      key={`dd-${y}`}
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      onClick={() => {
                        handleJumpToYear(y);
                        setYearMenuOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-lg text-xs font-mono-tabular flex items-center justify-between transition-colors ${
                        isSel
                          ? 'bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>{y}</span>
                      <span
                        className={`text-[10px] font-sans font-semibold px-1.5 py-0.5 rounded ${
                          isFc
                            ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                            : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {isFc
                          ? tr(FORECAST_COPY.forecastWord, lang)
                          : tr(FORECAST_COPY.observedWord, lang)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Compact Status & Hint Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-white/[0.05] text-[11px]">
          <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
            {bigReadout}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            {tr(FORECAST_COPY.scenarioHint, lang)}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`relative flex flex-col bg-slate-100 text-slate-900 dark:bg-[#05080d] dark:text-slate-100 overflow-x-hidden ${
        embedded
          ? 'h-[760px] w-full overflow-hidden rounded-[34px]'
          : 'min-h-screen w-full'
      }`}
    >
      {/* Slim Sticky Observatory Top Bar + Permanent DEMO Ribbon */}
      <div className="sticky top-0 z-30 shrink-0 bg-white/95 dark:bg-[#070b12]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08]">
        <div
          role="status"
          className="px-3 py-1 bg-amber-400 text-slate-950 text-[11px] font-bold flex items-center justify-center gap-1.5 text-center"
        >
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{tr(FORECAST_COPY.demoBanner, lang)}</span>
        </div>

        <header className="max-w-7xl mx-auto px-3 sm:px-6 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackToApp}
              className="min-w-[40px] min-h-[40px] px-2 -ms-1 flex items-center gap-1 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors shrink-0"
              aria-label={tr(FORECAST_COPY.backToApp, lang)}
            >
              <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              <span className="hidden sm:inline">{tr(FORECAST_COPY.backToApp, lang)}</span>
            </button>

            <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {tr(FORECAST_COPY.screenTitle, lang)}
            </h1>
          </div>

          {/* Desktop 4-Tab Nav */}
          {!embedded && (
            <nav
              aria-label="Growth Forecast Sections"
              className="hidden lg:flex items-center gap-1 border-b-0"
            >
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={`dt-${t.id}`}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`relative px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap rounded-lg ${
                      active
                        ? 'text-cyan-700 dark:text-cyan-300 bg-cyan-500/10'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tr(t.label, lang)}</span>
                  </button>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleSaveSnapshot()}
              disabled={savingBookmark}
              title={
                user && !needsEmailVerification
                  ? lang === 'en'
                    ? 'Save current view to Account'
                    : 'حفظ اللقطة الحالية في حسابي'
                  : lang === 'en'
                  ? 'Sign in or verify email to save snapshot'
                  : 'سجّل الدخول أو أكّد البريد لحفظ اللقطة'
              }
              className="min-w-[38px] min-h-[38px] px-2.5 flex items-center justify-center gap-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.12] transition-colors disabled:opacity-50"
            >
              {bookmarkSavedOk ? (
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              ) : (
                <Bookmark className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {bookmarkSavedOk
                  ? lang === 'en'
                    ? 'Saved'
                    : 'تم الحفظ'
                  : lang === 'en'
                  ? 'Save'
                  : 'حفظ'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label={tr(FORECAST_COPY.infoSheetTitle, lang)}
              className="min-w-[38px] min-h-[38px] px-2.5 flex items-center justify-center gap-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.12] transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <span className="hidden sm:inline">
                {tr(FORECAST_COPY.infoButtonLabel, lang)}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.12]"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="min-w-[38px] min-h-[38px] px-2 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.12] whitespace-nowrap"
            >
              {lang === 'en' ? 'عربي' : 'EN'}
            </button>
          </div>
        </header>
      </div>

      {/* Main Content Area: Compact Controls Bar -> Map -> Total Buildings KPIs */}
      <div
        className={`flex-1 min-h-0 ${
          embedded ? 'overflow-y-auto no-scrollbar pb-4' : 'pb-20 lg:pb-10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 space-y-4">
          {(activeTab === 'map' || activeTab === 'compare' || activeTab === 'trends') &&
            controlsRibbon}

          {activeTab === 'map' && (
            <ForecastMapTab
              data={GROWTH_DATA}
              lang={lang}
              year={year}
              scenario={scenario}
            />
          )}

          {activeTab === 'compare' && (
            <ForecastCompareTab
              data={GROWTH_DATA}
              lang={lang}
              scenario={scenario}
              activeYear={year}
              onJumpToYear={handleJumpToYear}
            />
          )}

          {activeTab === 'trends' && (
            <ForecastTrendsTab
              data={GROWTH_DATA}
              lang={lang}
              year={year}
              scenario={scenario}
            />
          )}

          {activeTab === 'accuracy' && (
            <ForecastAccuracyTab data={GROWTH_DATA} lang={lang} />
          )}
        </div>
      </div>

      {/* Mobile Bottom 4-Tab Anchor */}
      <nav
        aria-label="Growth Forecast Sections"
        className={`${
          embedded ? '' : 'fixed bottom-0 left-0 right-0 lg:hidden'
        } z-30 h-[56px] shrink-0 grid grid-cols-4 items-center bg-white/95 dark:bg-[#070b12]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/[0.08]`}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={`bt-${tab.id}`}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active
                  ? 'text-cyan-600 dark:text-cyan-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.75} />
              <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                {tr(tab.label, lang)}
              </span>
            </button>
          );
        })}
      </nav>

      {/* "How to read this" Guide Sheet */}
      {infoOpen && (
        <div
          className={`${
            embedded ? 'absolute' : 'fixed'
          } inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4`}
          onClick={() => setInfoOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={tr(FORECAST_COPY.infoSheetTitle, lang)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[85%] bg-white dark:bg-[#0a0f18] rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-slate-100 dark:border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {tr(FORECAST_COPY.infoSheetTitle, lang)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                aria-label={tr(FORECAST_COPY.close, lang)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 font-medium">
                {GROWTH_DATA.meta.warning}
              </div>

              {FORECAST_COPY.howToReadGlossary.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1"
                >
                  <p className="font-bold text-slate-900 dark:text-white">
                    {tr(item.term, lang)}
                  </p>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                    {tr(item.plain, lang)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
