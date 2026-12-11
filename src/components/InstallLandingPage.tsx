import React, { useState } from 'react';
import {
  Building2,
  Check,
  Download,
  Moon,
  MoreVertical,
  Radio,
  Share,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { WEBSITE_COPY, getText } from '../data/spatiaData';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language, ThemeMode } from '../types/spatia';
import { IntroVideoPlayer } from './IntroVideoPlayer';
import { RasdBrand } from './MobileAppShell';

interface InstallLandingPageProps {
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const InstallLandingPage: React.FC<InstallLandingPageProps> = ({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
}) => {
  const isRtl = lang === 'ar';
  const { isInstallable, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  const handleInstallAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setGuideOpen(true);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] flex flex-col bg-slate-50 text-slate-900 dark:bg-[#050608] dark:text-slate-100"
    >
      {/* Top Navigation Bar (3 clean zones) */}
      <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#050608]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-8">
          <a href="#top" className="shrink-0 whitespace-nowrap">
            <RasdBrand size="md" />
          </a>

          <nav
            aria-label="Landing Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Overview' : 'نبذة عن المشروع'}
            </a>
            <a
              href="#telecom"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Telecom' : 'الاتصالات'}
            </a>
            <a
              href="#realestate"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Real Estate' : 'العقارات'}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[38px] px-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap"
            >
              {lang === 'en' ? 'العربية' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => void handleInstallAction()}
              className="min-h-[38px] px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'en' ? 'Install App' : 'تثبيت التطبيق'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero: Intro Video + Project Summary + Install CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5 order-2 lg:order-1">
              <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.kicker, lang)}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight leading-[1.15] text-slate-900 dark:text-white text-balance">
                {getText(WEBSITE_COPY.aboutTitle, lang)}
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {getText(WEBSITE_COPY.aboutSubtitle, lang)}
              </p>

              <div className="pt-1 space-y-3">
                <button
                  type="button"
                  onClick={() => void handleInstallAction()}
                  className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'en' ? 'Install Rasd Mobile App' : 'تثبيت تطبيق رصد على الموبايل'}
                  </span>
                </button>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'en'
                    ? 'Standalone app · Android, iPhone & Desktop'
                    : 'يعمل كتطبيق مستقل · متاح لهواتف Android و iPhone والكمبيوتر'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2">
              <IntroVideoPlayer lang={lang} />
            </div>
          </div>
        </section>

        {/* Brief Overview of the Project (Telecom & Real Estate) */}
        <section
          id="overview"
          className="border-t border-slate-200/80 dark:border-white/[0.07] bg-white/60 dark:bg-[#080b10]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-balance">
                {lang === 'en' ? 'About Rasd' : 'نبذة عن مشروع رصد'}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.home.subline, lang)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
              <article
                id="telecom"
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Radio className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {getText(WEBSITE_COPY.capabilities.telecom.category, lang)}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {getText(WEBSITE_COPY.capabilities.telecom.title, lang)}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {getText(WEBSITE_COPY.capabilities.telecom.description, lang)}
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {WEBSITE_COPY.capabilities.telecom.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 mt-0.5 text-blue-500 shrink-0" />
                      <span>{getText(bullet, lang)}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article
                id="realestate"
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {getText(WEBSITE_COPY.capabilities.realestate.category, lang)}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {getText(WEBSITE_COPY.capabilities.realestate.title, lang)}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {getText(WEBSITE_COPY.capabilities.realestate.description, lang)}
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {WEBSITE_COPY.capabilities.realestate.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 mt-0.5 text-blue-500 shrink-0" />
                      <span>{getText(bullet, lang)}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 dark:border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <RasdBrand size="sm" />
          <span>
            {getText(WEBSITE_COPY.contact.officePrimary, lang)} · {WEBSITE_COPY.contact.email}
          </span>
        </div>
      </footer>

      {/* Install Guide Modal (for iOS Safari & browsers without instant native prompt) */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setGuideOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Install Rasd App' : 'تثبيت تطبيق رصد'}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/10 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'en' ? 'Install Rasd on Your Device' : 'تثبيت تطبيق رصد على جهازك'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                aria-label={lang === 'en' ? 'Close' : 'إغلاق'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    {lang === 'en' ? (
                      <>
                        Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 text-blue-500" />{' '}
                        <strong>Share</strong> icon in Safari.
                      </>
                    ) : (
                      <>
                        اضغط على أيقونة <strong>المشاركة</strong>{' '}
                        <Share className="inline w-3.5 h-3.5 mx-0.5 text-blue-500" /> في متصفح Safari.
                      </>
                    )}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    {lang === 'en' ? (
                      <>
                        Choose <strong>Add to Home Screen</strong>, then open Rasd from your home
                        screen.
                      </>
                    ) : (
                      <>
                        اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> ثم
                        افتح التطبيق من الشاشة الرئيسية.
                      </>
                    )}
                  </span>
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    {lang === 'en' ? (
                      <>
                        Open your browser menu{' '}
                        <MoreVertical className="inline w-3.5 h-3.5 mx-0.5 text-blue-500" /> (or the
                        address bar install icon).
                      </>
                    ) : (
                      <>
                        افتح قائمة المتصفح{' '}
                        <MoreVertical className="inline w-3.5 h-3.5 mx-0.5 text-blue-500" /> (أو أيقونة
                        التثبيت في شريط العنوان).
                      </>
                    )}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    {lang === 'en' ? (
                      <>
                        Tap <strong>Install app</strong> / <strong>Add to Home screen</strong>, then
                        launch Rasd directly as a standalone app.
                      </>
                    ) : (
                      <>
                        اضغط على <strong>تثبيت التطبيق (Install app)</strong> ثم افتحه مباشرة كتطبيق
                        مستقل.
                      </>
                    )}
                  </span>
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="w-full min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              {lang === 'en' ? 'Got it' : 'حسناً'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
