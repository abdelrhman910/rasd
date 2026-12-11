/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Language, MobileSection, ThemeMode } from './types/spatia';
import { MobileAppShell } from './components/MobileAppShell';
import { DesktopShowcase } from './components/DesktopShowcase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './contexts/FirebaseContext';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [activeSection, setActiveSection] = useState<MobileSection>('home');
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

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
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#050608] dark:text-slate-100">
          <div className="lg:hidden">
            <MobileAppShell {...sharedProps} />
          </div>

          <div className="hidden lg:block">
            <DesktopShowcase {...sharedProps} />
          </div>
        </div>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
