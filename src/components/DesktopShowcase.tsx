import React, { useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  LogIn,
  Maximize2,
  Menu,
  Moon,
  Radio,
  Sun,
  TrendingUp,
  User as UserIcon,
} from 'lucide-react';
import { Language, MobileSection, ThemeMode } from '../types/spatia';
import {
  COMPLETED_PROJECTS,
  MENU_CATEGORIES,
  WEBSITE_COPY,
  getText,
} from '../data/spatiaData';
import {
  MobileAppShell,
  ProjectOrthophotoPreview,
  RasdBrand,
} from './MobileAppShell';
import { GrowthForecastScreen } from './GrowthForecastScreen';
import { useFirebase } from '../contexts/FirebaseContext';

interface DesktopShowcaseProps {
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeSection: MobileSection;
  onChangeSection: (section: MobileSection) => void;
  menuOpen: boolean;
  onSetMenuOpen: (open: boolean) => void;
}

export const DesktopShowcase: React.FC<DesktopShowcaseProps> = (props) => {
  const {
    lang,
    onToggleLang,
    theme,
    onToggleTheme,
    activeSection,
    onChangeSection,
    menuOpen,
    onSetMenuOpen,
  } = props;

  const isRtl = lang === 'ar';
  const [fullForecastDesktop, setFullForecastDesktop] = useState(false);
  const { user, profile } = useFirebase();

  const jumpToSection = (section: MobileSection) => {
    onSetMenuOpen(false);
    onChangeSection(section);
  };

  if (fullForecastDesktop) {
    return (
      <GrowthForecastScreen
        lang={lang}
        onToggleLang={onToggleLang}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBackToApp={() => {
          setFullForecastDesktop(false);
          onChangeSection('home');
        }}
        onOpenAccount={() => {
          setFullForecastDesktop(false);
          onChangeSection('account');
          document.getElementById('prototype')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-slate-50/90 dark:bg-[#050608]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a href="#prototype" className="shrink-0">
            <RasdBrand size="md" />
          </a>

          <nav className="flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#prototype"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Mobile App' : 'تطبيق الهاتف'}
            </a>
            <a
              href="#deployments"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Projects' : 'المشاريع'}
            </a>
            <a
              href="#capabilities"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'About Us' : 'من نحن'}
            </a>
            <button
              type="button"
              onClick={() => {
                jumpToSection('forecast');
                setFullForecastDesktop(true);
              }}
              className="hover:text-teal-600 dark:hover:text-teal-300 text-teal-700 dark:text-teal-400 font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Growth Forecast' : 'توقعات النمو'}</span>
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('ask')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Ask Rasd' : 'اسأل رصد'}
            </button>
          </nav>

          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                jumpToSection('account');
                document.getElementById('prototype')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              {user ? (
                <>
                  <UserIcon className="w-3.5 h-3.5 text-blue-500" />
                  <span className="max-w-[110px] truncate">
                    {profile?.displayName || user.displayName || (lang === 'en' ? 'Account' : 'حسابي')}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-blue-500" />
                  <span>{lang === 'en' ? 'Sign In' : 'تسجيل الدخول'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                jumpToSection('contact');
                document.getElementById('prototype')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Contact Us' : 'تواصل معنا'}
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Controls below Header */}
      <div className="border-b border-slate-200/70 dark:border-white/[0.06] bg-white/60 dark:bg-[#080b10]">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'en'
              ? 'Redesigned Mobile Experience · Intro Video on Launch + Bottom & Menu Navigation'
              : 'تصميم تطبيق الهاتف الحديث · فيديو تعريفي عند الدخول وقائمة تنقل ميسرة'}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSetMenuOpen(!menuOpen)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                menuOpen
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
              }`}
            >
              <Menu className="w-3.5 h-3.5" />
              <span>
                {menuOpen
                  ? lang === 'en'
                    ? 'Close Menu Drawer'
                    : 'إغلاق القائمة'
                  : lang === 'en'
                  ? 'Open Menu Drawer'
                  : 'فتح القائمة'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center gap-1.5 whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span>
                {theme === 'dark'
                  ? lang === 'en'
                    ? 'Light'
                    : 'نهاري'
                  : lang === 'en'
                  ? 'Dark'
                  : 'ليلي'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05] whitespace-nowrap"
            >
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: LIVE MOBILE PROTOTYPE + SCREEN NAVIGATOR */}
      <section id="prototype" className="max-w-7xl w-full mx-auto px-6 py-12">
        <div className="grid grid-cols-12 gap-10 items-start">
          {/* Left Column (5 cols): Interactive Mobile Prototype */}
          <div className="col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[390px] rounded-[42px] p-2.5 bg-slate-900 dark:bg-[#141822] border border-slate-700/80 dark:border-white/15 shadow-2xl">
              <div className="rounded-[34px] overflow-hidden border border-black/40 dark:border-white/[0.06]">
                <MobileAppShell {...props} embedded />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center">
              {lang === 'en'
                ? 'Live 390px mobile app · Intro video plays on entry with bottom tabs & hamburger menu.'
                : 'معاينة حية لتطبيق الهاتف · يبدأ بالفيديو التعريفي مع شريط سفلي وقائمة جانبية.'}
            </p>
          </div>

          {/* Right Column (7 cols): Hero + App Sections */}
          <div className="col-span-7 space-y-8 pt-2">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.kicker, lang)}
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] text-balance">
                {getText(WEBSITE_COPY.aboutTitle, lang)}
              </h1>
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl">
                {getText(WEBSITE_COPY.aboutSubtitle, lang)}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {lang === 'en' ? 'App Screens' : 'شاشات التطبيق'}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'en'
                    ? 'Tap any row to preview in phone'
                    : 'اضغط لمعاينة الشاشة داخل الهاتف'}
                </span>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0d1119] border border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.07]">
                {MENU_CATEGORIES.map((item) => {
                  const isCurrent = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpToSection(item.id)}
                      className={`w-full px-4 py-3.5 flex items-center justify-between gap-4 text-start transition-colors first:rounded-t-2xl last:rounded-b-2xl ${
                        isCurrent
                          ? 'bg-blue-50/70 dark:bg-blue-600/10'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {getText(item.label, lang)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {getText(item.description, lang)}
                        </p>
                      </div>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 ${
                          isCurrent
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {activeSection === 'forecast' && (
                <button
                  type="button"
                  onClick={() => setFullForecastDesktop(true)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>
                    {lang === 'en'
                      ? 'Open Full-Width Desktop Growth Forecast'
                      : 'فتح لوحة توقعات النمو بعرض الشاشة الكامل'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT US CAPABILITIES */}
      <section
        id="capabilities"
        className="border-t border-slate-200/80 dark:border-white/[0.07] bg-white/50 dark:bg-[#07090e]"
      >
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1119] border border-slate-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Radio className="w-5 h-5" />
              </span>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.capabilities.telecom.category, lang)}
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {getText(WEBSITE_COPY.capabilities.telecom.title, lang)}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {getText(WEBSITE_COPY.capabilities.telecom.description, lang)}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1119] border border-slate-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </span>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.capabilities.realestate.category, lang)}
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {getText(WEBSITE_COPY.capabilities.realestate.title, lang)}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {getText(WEBSITE_COPY.capabilities.realestate.description, lang)}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: DONE PROJECTS */}
      <section
        id="deployments"
        className="border-t border-slate-200/80 dark:border-white/[0.07]"
      >
        <div className="max-w-7xl mx-auto px-6 py-14 space-y-8">
          <div className="flex items-end justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.projectsHeader.kicker, lang)}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {getText(WEBSITE_COPY.projectsHeader.title, lang)}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.projectsHeader.subtitle, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                jumpToSection('projects');
                document.getElementById('prototype')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white/[0.08] hover:bg-blue-600 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {lang === 'en' ? 'Open Projects in App' : 'فتح المشاريع في التطبيق'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {COMPLETED_PROJECTS.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl bg-white dark:bg-[#0d1119] border border-slate-200 dark:border-white/[0.08] flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <ProjectOrthophotoPreview project={project} lang={lang} />
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {getText(project.name, lang)}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {getText(project.corridor, lang)}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-blue-600 dark:text-blue-400 mb-0.5">
                          {lang === 'en' ? 'Telecom Impact' : 'أثر الاتصالات'}
                        </p>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                          {getText(project.telecomImpact, lang)}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-blue-600 dark:text-blue-400 mb-0.5">
                          {lang === 'en' ? 'Real Estate Impact' : 'أثر العقارات'}
                        </p>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                          {getText(project.realEstateImpact, lang)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                  <span>
                    {lang === 'en' ? 'Period:' : 'المدة:'} {project.periodMonths}{' '}
                    {lang === 'en' ? 'Months' : 'شهراً'}
                  </span>
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    {project.areaKm2} km²
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <RasdBrand size="sm" />
          <span>
            {getText(WEBSITE_COPY.contact.officePrimary, lang)} · {WEBSITE_COPY.contact.email}
          </span>
        </div>
      </footer>
    </div>
  );
};
