/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Language, MobileSection, ThemeMode } from './types/spatia';
import { MobileAppShell } from './components/MobileAppShell';
import { InstallLandingPage } from './components/InstallLandingPage';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './contexts/FirebaseContext';

function detectStandaloneApp(): boolean {
  if (typeof window === 'undefined') return false;
  const isStandaloneDisplay =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  const isAppModeParam = new URLSearchParams(window.location.search).get('mode') === 'app';
  return isStandaloneDisplay || isAppModeParam;
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [activeSection, setActiveSection] = useState<MobileSection>('home');
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [isAppMode, setIsAppMode] = useState<boolean>(() => detectStandaloneApp());

  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');
    const syncMode = () => setIsAppMode(detectStandaloneApp());
    syncMode();
    media.addEventListener('change', syncMode);
    window.addEventListener('appinstalled', syncMode);
    return () => {
      media.removeEventListener('change', syncMode);
      window.removeEventListener('appinstalled', syncMode);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = lang;
  }, [lang]);

  const sharedProps = {
    lang,
    onToggleLang: () => setLang((prev) => (prev === 'en' ? 'ar' : 'en')),
    theme,
    onToggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    activeSection,
    onChangeSection: setActiveSection,
    menuOpen,
    onSetMenuOpen: setMenuOpen,
  };

  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <div className="min-h-[100dvh] w-full bg-slate-50 text-slate-900 dark:bg-[#050608] dark:text-slate-100">
          {isAppMode ? (
            <MobileAppShell {...sharedProps} />
          ) : (
            <InstallLandingPage
              lang={lang}
              onToggleLang={sharedProps.onToggleLang}
              theme={theme}
              onToggleTheme={sharedProps.onToggleTheme}
            />
          )}
          <OfflineIndicator lang={lang} />
        </div>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
