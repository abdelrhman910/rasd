import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  Compass,
  HelpCircle,
  Home,
  Layers,
  LogIn,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Phone,
  Radio,
  RotateCcw,
  Send,
  Sun,
  TrendingUp,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  AboutFocus,
  ChatMessage,
  CompletedProject,
  Language,
  MobileSection,
  ThemeMode,
} from '../types/spatia';
import {
  ASK_SUGGESTED_PROMPTS,
  COMPLETED_PROJECTS,
  HELP_FAQS,
  MENU_CATEGORIES,
  WEBSITE_COPY,
  getText,
} from '../data/spatiaData';
import { IntroVideoPlayer } from './IntroVideoPlayer';
import { GrowthForecastScreen } from './GrowthForecastScreen';
import { AccountPanel } from './AccountPanel';
import { PWAInstallButton } from './PWAInstallButton';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  clearChatHistoryDb,
  listChatHistory,
  saveChatMessageDb,
} from '../services/rasdDb';

export interface MobileAppShellProps {
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeSection: MobileSection;
  onChangeSection: (section: MobileSection) => void;
  menuOpen: boolean;
  onSetMenuOpen: (open: boolean) => void;
  embedded?: boolean;
}

export const RasdBrand: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'sm' }) => {
  const iconBox = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-xl';
  const enSize = size === 'sm' ? 'text-sm' : 'text-lg';
  const arSize = size === 'sm' ? 'text-[17px]' : 'text-[22px]';

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <span
        className={`${iconBox} bg-black border border-slate-300/20 dark:border-white/10 overflow-hidden flex items-center justify-center shrink-0`}
      >
        <img
          src="/assets/aistudio/rasd-eye-logo_e38519a3.png"
          alt="Rasd logo"
          className="w-full h-full object-contain p-0.5"
        />
      </span>
      <span className="inline-flex items-baseline gap-1.5 leading-none">
        <span className={`${enSize} font-bold tracking-tight text-slate-900 dark:text-white`}>
          Rasd
        </span>
        <span
          dir="rtl"
          lang="ar"
          className={`${arSize} font-ruqaa font-bold leading-none text-slate-900 dark:text-white`}
        >
          <span className="text-blue-600 dark:text-blue-500">ر</span>
          <span>صد</span>
        </span>
      </span>
    </span>
  );
};

export const ProjectOrthophotoPreview: React.FC<{
  project: CompletedProject;
  lang: Language;
}> = ({ project, lang }) => {
  return (
    <div className="relative h-40 w-full overflow-hidden rounded-t-2xl bg-[#15181f]">
      <img
        src={project.imageSrc}
        alt={getText(project.name, lang)}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />

      <div className="absolute inset-x-0 top-0 p-2.5 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between text-[11px] font-mono-tabular text-slate-100">
        <span>
          {lang === 'en' ? 'Satellite Orthophoto' : 'صورة فضائية'} · {project.areaKm2} km²
        </span>
        <span className="text-blue-300 font-semibold">
          {project.accuracyPct}% {lang === 'en' ? 'Acc.' : 'دقة'}
        </span>
      </div>
    </div>
  );
};

export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  activeSection,
  onChangeSection,
  menuOpen,
  onSetMenuOpen,
  embedded = false,
}) => {
  const isRtl = lang === 'ar';
  const {
    authReady,
    user,
    needsEmailVerification,
    profile,
    privateInfo,
    savedProjects,
    submitAuditInquiry,
    toggleSavedProject,
  } = useFirebase();
  const isVerifiedUser = Boolean(user && !needsEmailVerification);

  // About Us focus filter (allows jumping straight to Telecom or Real Estate from Home)
  const [aboutFocus, setAboutFocus] = useState<AboutFocus>('all');
  // Projects lens filter
  const [projectsFocus, setProjectsFocus] = useState<AboutFocus>('all');

  // Contact form state
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState<'telecom' | 'realestate' | 'urban'>('telecom');
  const [targetLocation, setTargetLocation] = useState('');
  const [projectScope, setProjectScope] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittingAudit, setSubmittingAudit] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Help FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<string | null>(HELP_FAQS[0].id);

  const getWelcomeText = (l: Language) =>
    l === 'en'
      ? 'Hi! I am Ask Rasd. Ask anything about Rasd, telecom towers, real estate corridors, Egypt deployments, or any general question.'
      : 'أهلاً بك! أنا مساعد رصد الذكي. اسألني عن رصد، تخطيط أبراج الاتصالات، الفرص العقارية، مشاريع مصر، أو أي سؤال عام.';

  // Ask Rasd Chatbot state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: getWelcomeText(lang),
    },
  ]);
  const [persistedChatIds, setPersistedChatIds] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatInputFocused, setChatInputFocused] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatFormRef = useRef<HTMLFormElement>(null);

  // Pre-fill Contact form when user signs in
  useEffect(() => {
    if (!user) return;
    if (!fullName && (profile?.displayName || user.displayName)) {
      setFullName(profile?.displayName || user.displayName || '');
    }
    if (!workEmail && (privateInfo?.email || user.email)) {
      setWorkEmail(privateInfo?.email || user.email || '');
    }
    if (!company && profile?.company) {
      setCompany(profile.company);
    }
    if (
      profile?.sector &&
      (profile.sector === 'telecom' || profile.sector === 'realestate' || profile.sector === 'urban')
    ) {
      setIndustry(profile.sector);
    }
  }, [user, profile, privateInfo, fullName, workEmail, company]);

  // Hydrate cloud chat history when authenticated and verified
  useEffect(() => {
    if (!authReady) return;
    if (!isVerifiedUser || !user) {
      setPersistedChatIds([]);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const rows = await listChatHistory(user.uid);
        if (cancelled) return;
        if (rows.length > 0) {
          setPersistedChatIds(rows.map((r) => r.id));
          setChatMessages([
            { id: 'welcome', role: 'model', text: getWelcomeText(lang) },
            ...rows.map((r) => ({ id: r.id, role: r.role, text: r.text })),
          ]);
        }
      } catch (err) {
        console.error('Failed loading chat history:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, isVerifiedUser, user?.uid]);

  useEffect(() => {
    setChatMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ id: 'welcome', role: 'model', text: getWelcomeText(lang) }]
        : prev
    );
  }, [lang]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  useEffect(() => {
    if (embedded || typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const updateViewportHeight = () => {
      if (vv.height < window.innerHeight - 80) {
        document.documentElement.style.setProperty('--vv-height', `${Math.round(vv.height)}px`);
      } else {
        document.documentElement.style.removeProperty('--vv-height');
      }
    };
    updateViewportHeight();
    vv.addEventListener('resize', updateViewportHeight);
    vv.addEventListener('scroll', updateViewportHeight);
    return () => {
      vv.removeEventListener('resize', updateViewportHeight);
      vv.removeEventListener('scroll', updateViewportHeight);
      document.documentElement.style.removeProperty('--vv-height');
    };
  }, [embedded]);

  const handleSelectSection = (section: MobileSection) => {
    if (section !== 'ask') {
      setChatInputFocused(false);
    }
    onChangeSection(section);
    onSetMenuOpen(false);
  };

  const openAboutWithFocus = (focus: AboutFocus) => {
    setAboutFocus(focus);
    handleSelectSection('about');
  };

  const prefillAuditForArea = (areaName: string) => {
    setTargetLocation(areaName);
    setSubmittedRef(null);
    handleSelectSection('contact');
  };

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !workEmail.trim() || !company.trim()) {
      setFormError(
        lang === 'en'
          ? 'Please enter your full name, work email, and company.'
          : 'يرجى إدخال الاسم الكامل والبريد الإلكتروني واسم الشركة.'
      );
      return;
    }

    if (!user) {
      setFormError(
        lang === 'en'
          ? 'Please sign in or create an account below so your audit inquiry is saved to your account.'
          : 'يرجى تسجيل الدخول أو إنشاء حساب أدناه لحفظ طلب الدراسة في حسابك.'
      );
      return;
    }

    if (needsEmailVerification) {
      setFormError(
        lang === 'en'
          ? 'Please verify your email address in Account first before submitting an inquiry.'
          : 'يرجى تأكيد بريدك الإلكتروني من صفحة حسابي أولاً قبل إرسال الطلب.'
      );
      return;
    }

    setFormError(null);
    setSubmittingAudit(true);
    try {
      const refCode = await submitAuditInquiry({
        fullName,
        workEmail,
        company,
        industry,
        targetLocation,
        projectScope,
      });
      setSubmittedRef(refCode);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : lang === 'en'
          ? 'Unable to save audit inquiry right now.'
          : 'تعذر حفظ الطلب حالياً.'
      );
    } finally {
      setSubmittingAudit(false);
    }
  };

  const resetChat = () => {
    if (chatLoading) return;
    setChatMessages([{ id: 'welcome', role: 'model', text: getWelcomeText(lang) }]);
    setChatError(null);
    setChatInput('');
    if (isVerifiedUser && user && persistedChatIds.length > 0) {
      const toDelete = [...persistedChatIds];
      setPersistedChatIds([]);
      void clearChatHistoryDb(user.uid, toDelete);
    }
  };

  const sendChatMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? chatInput).trim();
    if (!trimmed || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    if (!textOverride) setChatInput('');
    setChatError(null);
    setChatLoading(true);

    if (isVerifiedUser && user) {
      void saveChatMessageDb(user.uid, 'user', trimmed, lang).then((docId) => {
        if (docId) setPersistedChatIds((prev) => [...prev, docId]);
      });
    }

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, stream: true, lang }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || contentType.includes('application/json')) {
        const data = (await response.json()) as { reply?: string; error?: string };
        if (!response.ok || !data.reply) {
          throw new Error(data.error || 'Failed to get a response.');
        }
        setChatMessages((prev) => [
          ...prev,
          { id: `m-${Date.now()}`, role: 'model', text: data.reply! },
        ]);
        if (isVerifiedUser && user) {
          void saveChatMessageDb(user.uid, 'model', data.reply!, lang).then((docId) => {
            if (docId) setPersistedChatIds((prev) => [...prev, docId]);
          });
        }
        return;
      }

      if (!response.body) {
        throw new Error('Streaming is not supported in this browser.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      const modelId = `m-${Date.now()}`;
      let buffer = '';
      let accumulated = '';
      let insertedModelMsg = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;

          const payload = JSON.parse(payloadStr) as {
            chunk?: string;
            done?: boolean;
            error?: string;
          };

          if (payload.error) {
            throw new Error(payload.error);
          }

          if (payload.chunk) {
            accumulated += payload.chunk;
            if (!insertedModelMsg) {
              insertedModelMsg = true;
              setChatLoading(false);
              setChatMessages((prev) => [
                ...prev,
                { id: modelId, role: 'model', text: accumulated },
              ]);
            } else {
              setChatMessages((prev) =>
                prev.map((m) => (m.id === modelId ? { ...m, text: accumulated } : m))
              );
            }
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error('No response returned from Ask Rasd.');
      }
      if (isVerifiedUser && user) {
        void saveChatMessageDb(user.uid, 'model', accumulated, lang).then((docId) => {
          if (docId) setPersistedChatIds((prev) => [...prev, docId]);
        });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach Ask Rasd right now.';
      setChatError(msg);
    } finally {
      setChatLoading(false);
    }
  };

  const getMenuIcon = (id: MobileSection) => {
    switch (id) {
      case 'home':
        return Home;
      case 'about':
        return Compass;
      case 'projects':
        return Layers;
      case 'forecast':
        return TrendingUp;
      case 'contact':
        return Mail;
      case 'help':
        return HelpCircle;
      case 'ask':
        return MessageSquare;
      case 'account':
        return UserIcon;
    }
  };

  if (activeSection === 'forecast') {
    return (
      <GrowthForecastScreen
        lang={lang}
        onToggleLang={onToggleLang}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBackToApp={() => handleSelectSection('home')}
        onOpenAccount={() => handleSelectSection('account')}
        embedded={embedded}
      />
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`relative flex flex-col bg-slate-50 text-slate-900 dark:bg-[#050609] dark:text-slate-100 ${
        embedded
          ? 'h-[760px] w-full overflow-hidden rounded-[34px]'
          : 'h-[var(--vv-height,100dvh)] w-full overflow-hidden'
      }`}
    >
      {/* Compact Sticky Top App Bar */}
      <header className="sticky top-0 z-30 h-[56px] shrink-0 bg-white/95 dark:bg-[#080a10]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="w-full max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-8">
          <div className="flex items-center gap-1.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => onSetMenuOpen(!menuOpen)}
              className="lg:hidden min-w-[44px] min-h-[44px] -ms-2 flex items-center justify-center rounded-xl text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectSection('home')}
              className="flex items-center min-w-0 text-start whitespace-nowrap shrink-0"
            >
              <RasdBrand size="sm" />
            </button>
          </div>

          {/* Desktop Inline Navigation Links */}
          <nav
            aria-label="Desktop Navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {(
              [
                { id: 'home', en: 'Home', ar: 'الرئيسية' },
                { id: 'projects', en: 'Projects', ar: 'المشاريع' },
                { id: 'about', en: 'About Us', ar: 'من نحن' },
                { id: 'forecast', en: 'Growth Forecast', ar: 'توقعات النمو' },
                { id: 'ask', en: 'Ask Rasd', ar: 'اسأل رصد' },
              ] as const
            ).map((navItem) => {
              const isActive = activeSection === navItem.id;
              return (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => handleSelectSection(navItem.id)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400 font-semibold underline underline-offset-8 decoration-2'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lang === 'en' ? navItem.en : navItem.ar}
                </button>
              );
            })}
          </nav>

          {/* Header Actions: PWA Install + Theme (Desktop) + Account/Sign In + Language */}
          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton lang={lang} variant="compact" />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="hidden lg:flex min-w-[36px] min-h-[36px] items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectSection('account')}
              className={`min-h-[36px] px-2.5 flex items-center gap-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'account'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-white/[0.07] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.12]'
              }`}
              aria-label={lang === 'en' ? 'Account & Sign In' : 'الحساب وتسجيل الدخول'}
            >
              {user ? (
                <>
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 rounded-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-3.5 h-3.5" />
                  )}
                  <span className="max-w-[84px] truncate">
                    {profile?.displayName?.split(' ')[0] || user.displayName?.split(' ')[0] || (lang === 'en' ? 'Account' : 'حسابي')}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-blue-500" />
                  <span>{lang === 'en' ? 'Sign In' : 'دخول'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="min-w-[40px] min-h-[36px] px-2 flex items-center justify-center rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'العربية' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      {/* Three-Lines Hamburger Menu Drawer */}
      {menuOpen && (
        <div
          className={`${
            embedded ? 'absolute' : 'fixed'
          } inset-0 top-[52px] z-40 flex bg-black/55 backdrop-blur-[2px]`}
          onClick={() => onSetMenuOpen(false)}
        >
          <aside
            className="w-[84%] max-w-[320px] h-full bg-white dark:bg-[#0b0e16] border-e border-slate-200 dark:border-white/[0.08] flex flex-col justify-between p-4 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile categories menu"
          >
            <div className="space-y-3">
              {/* Quick Auth Status Banner in Drawer */}
              <button
                type="button"
                onClick={() => handleSelectSection('account')}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between gap-2 text-start"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    {user ? <UserIcon className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {user
                        ? profile?.displayName || user.displayName || 'Rasd User'
                        : lang === 'en'
                        ? 'Sign In / Create Account'
                        : 'تسجيل الدخول / إنشاء حساب'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {user
                        ? needsEmailVerification
                          ? lang === 'en'
                            ? 'Verify your email to sync'
                            : 'أكّد بريدك الإلكتروني للمزامنة'
                          : privateInfo?.email || user.email
                        : lang === 'en'
                        ? 'Sync audits & bookmarks'
                        : 'مزامنة الطلبات والمحفوظات'}
                    </p>
                  </div>
                </div>
              </button>

              <div className="px-1 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {lang === 'en' ? 'Menu' : 'القائمة'}
                </p>
              </div>

              <nav className="space-y-1">
                {MENU_CATEGORIES.map((item) => {
                  const isActive = activeSection === item.id;
                  const Icon = getMenuIcon(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSection(item.id)}
                      className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-start transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-blue-600 dark:text-blue-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-snug">
                          {getText(item.label, lang)}
                        </p>
                        <p
                          className={`text-xs leading-snug mt-0.5 truncate ${
                            isActive
                              ? 'text-blue-100'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {getText(item.description, lang)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Controls inside Menu: PWA Install + Theme & Language */}
            <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] space-y-2.5">
              <PWAInstallButton lang={lang} variant="drawer" />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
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
                  className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                >
                  {lang === 'en' ? 'العربية' : 'English'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main
        className={`flex-1 min-h-0 ${
          activeSection === 'ask'
            ? 'flex flex-col overflow-hidden'
            : 'overflow-y-auto no-scrollbar pb-6'
        }`}
      >
        {/* HOME: INTRO VIDEO + RESPONSIVE ENTRY WORKSPACE */}
        {activeSection === 'home' && (
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
              {/* Intro Video */}
              <div className="lg:col-span-7">
                <IntroVideoPlayer
                  lang={lang}
                  embedded={embedded}
                  onStartAudit={() => handleSelectSection('contact')}
                />
              </div>

              {/* Greeting + Action Tiles */}
              <div className="lg:col-span-5 space-y-4">
                <section className="space-y-1.5 px-0.5">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                    {getText(WEBSITE_COPY.home.headline, lang)}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {getText(WEBSITE_COPY.home.subline, lang)}
                  </p>
                </section>

                {/* Two Clean Sector Entry Cards */}
                <section className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => openAboutWithFocus('telecom')}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] hover:border-blue-500/60 text-start space-y-2.5 transition-colors active:scale-[0.99]"
                  >
                    <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Radio className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {getText(WEBSITE_COPY.home.telecomTileTitle, lang)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {getText(WEBSITE_COPY.home.telecomTileHint, lang)}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openAboutWithFocus('realestate')}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] hover:border-blue-500/60 text-start space-y-2.5 transition-colors active:scale-[0.99]"
                  >
                    <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {getText(WEBSITE_COPY.home.realEstateTileTitle, lang)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {getText(WEBSITE_COPY.home.realEstateTileHint, lang)}
                      </p>
                    </div>
                  </button>
                </section>

                {/* Primary CTA + Quick Links */}
                <section className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleSelectSection('contact')}
                    className="w-full min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                  >
                    <span>{getText(WEBSITE_COPY.home.primaryCta, lang)}</span>
                    <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectSection('forecast')}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] hover:border-teal-500/60 flex items-center justify-between gap-2 text-start transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
                        <TrendingUp className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-slate-900 dark:text-white">
                          {lang === 'en' ? 'Growth Forecast' : 'توقعات النمو'}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {lang === 'en'
                            ? 'Interactive 2018-2030 map & trends (DEMO)'
                            : 'خريطة واتجاهات 2018-2030 التفاعلية (تجريبي)'}
                        </span>
                      </span>
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 text-teal-500 shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectSection('projects')}
                      className="w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors"
                    >
                      <span className="truncate">{getText(WEBSITE_COPY.home.secondaryCta, lang)}</span>
                      <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectSection('help')}
                      className="w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors"
                    >
                      <span className="truncate">{lang === 'en' ? 'Help & FAQ' : 'المساعدة والأسئلة'}</span>
                      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* ABOUT US: DETAILED WEBSITE OVERVIEW & DUAL VERTICALS */}
        {activeSection === 'about' && (
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8 space-y-5">
            <section className="space-y-2.5 max-w-3xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.kicker, lang)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-slate-900 dark:text-white text-balance">
                {getText(WEBSITE_COPY.aboutTitle, lang)}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.aboutSubtitle, lang)}
              </p>
            </section>

            {/* Interactive Sector Filter */}
            <div className="max-w-md grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#10141e] border border-slate-200 dark:border-white/[0.06]">
              {(
                [
                  { id: 'all', en: 'All', ar: 'الكل' },
                  { id: 'telecom', en: 'Telecom', ar: 'الاتصالات' },
                  { id: 'realestate', en: 'Real Estate', ar: 'العقارات' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAboutFocus(tab.id)}
                  className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    aboutFocus === tab.id
                      ? 'bg-white dark:bg-[#1a2232] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lang === 'en' ? tab.en : tab.ar}
                </button>
              ))}
            </div>

            <div className={`grid grid-cols-1 gap-4 lg:gap-6 ${aboutFocus === 'all' ? 'md:grid-cols-2' : 'max-w-2xl'}`}>

            {(aboutFocus === 'all' || aboutFocus === 'telecom') && (
              <article className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Radio className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {getText(WEBSITE_COPY.capabilities.telecom.category, lang)}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {getText(WEBSITE_COPY.capabilities.telecom.title, lang)}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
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

                <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">
                    {getText(WEBSITE_COPY.capabilities.telecom.footerLeft, lang)}
                  </span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {getText(WEBSITE_COPY.capabilities.telecom.footerRight, lang)}
                  </span>
                </div>
              </article>
            )}

            {(aboutFocus === 'all' || aboutFocus === 'realestate') && (
              <article className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {getText(WEBSITE_COPY.capabilities.realestate.category, lang)}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {getText(WEBSITE_COPY.capabilities.realestate.title, lang)}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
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

                <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">
                    {getText(WEBSITE_COPY.capabilities.realestate.footerLeft, lang)}
                  </span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {getText(WEBSITE_COPY.capabilities.realestate.footerRight, lang)}
                  </span>
                </div>
              </article>
            )}

            </div>

            <button
              type="button"
              onClick={() => handleSelectSection('contact')}
              className="w-full sm:w-auto sm:min-w-[260px] px-6 min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
            >
              {getText(WEBSITE_COPY.home.primaryCta, lang)}
            </button>
          </div>
        )}

        {/* PROJECTS (COMPLETED DEPLOYMENTS FROM WEBSITE) */}
        {activeSection === 'projects' && (
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8 space-y-5">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.projectsHeader.kicker, lang)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {getText(WEBSITE_COPY.projectsHeader.title, lang)}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.projectsHeader.subtitle, lang)}
              </p>
            </div>

            {/* Interactive Impact Filter */}
            <div className="max-w-md grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#10141e] border border-slate-200 dark:border-white/[0.06]">
              {(
                [
                  { id: 'all', en: 'Both', ar: 'الكل' },
                  { id: 'telecom', en: 'Telecom', ar: 'الاتصالات' },
                  { id: 'realestate', en: 'Real Estate', ar: 'العقارات' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProjectsFocus(tab.id)}
                  className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    projectsFocus === tab.id
                      ? 'bg-white dark:bg-[#1a2232] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lang === 'en' ? tab.en : tab.ar}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {COMPLETED_PROJECTS.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] overflow-hidden"
                >
                  <ProjectOrthophotoPreview project={project} lang={lang} />

                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                          {getText(project.name, lang)}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>{getText(project.corridor, lang)}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!isVerifiedUser) {
                            handleSelectSection('account');
                            return;
                          }
                          void toggleSavedProject(project.id);
                        }}
                        aria-label={lang === 'en' ? 'Bookmark project' : 'حفظ المشروع'}
                        className={`min-w-[36px] min-h-[36px] rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          savedProjects.some((sp) => sp.projectId === project.id)
                            ? 'bg-blue-600/15 border-blue-500/40 text-blue-500'
                            : 'border-slate-200 dark:border-white/10 text-slate-400 hover:text-blue-500'
                        }`}
                      >
                        <Bookmark
                          className="w-4 h-4"
                          fill={
                            savedProjects.some((sp) => sp.projectId === project.id)
                              ? 'currentColor'
                              : 'none'
                          }
                        />
                      </button>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {(projectsFocus === 'all' || projectsFocus === 'telecom') && (
                        <div>
                          <p className="font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5 mb-0.5">
                            <Radio className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {lang === 'en' ? 'Telecom Impact' : 'أثر قطاع الاتصالات'}
                            </span>
                          </p>
                          <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                            {getText(project.telecomImpact, lang)}
                          </p>
                        </div>
                      )}

                      {(projectsFocus === 'all' || projectsFocus === 'realestate') && (
                        <div>
                          <p className="font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5 mb-0.5">
                            <Building2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {lang === 'en' ? 'Real Estate Impact' : 'أثر التطوير العقاري'}
                            </span>
                          </p>
                          <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                            {getText(project.realEstateImpact, lang)}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono-tabular">
                      <span className="text-slate-500 dark:text-slate-400">
                        {project.periodMonths} {lang === 'en' ? 'Months' : 'شهراً'} ·{' '}
                        {project.areaKm2} km²
                      </span>
                      <button
                        type="button"
                        onClick={() => prefillAuditForArea(getText(project.name, lang))}
                        className="min-h-[36px] px-2 text-xs font-sans font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                      >
                        {lang === 'en' ? 'Request Audit →' : 'اطلب دراسة ←'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT US */}
        {activeSection === 'contact' && (
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8 space-y-5">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.contact.kicker, lang)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {getText(WEBSITE_COPY.contact.title, lang)}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.contact.subtitle, lang)}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
              <div className="lg:col-span-7">

            {submittedRef ? (
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0c1018] border border-blue-500/40 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'en' ? 'Inquiry Saved to Database' : 'تم حفظ طلبك في قاعدة البيانات'}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {lang === 'en'
                    ? `Reference ${submittedRef} saved for ${company}. Our team will respond within 24 hours.`
                    : `تم تسجيل طلبك رقم ${submittedRef} لشركة ${company}. سيتواصل معك فريقنا خلال ٢٤ ساعة.`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectSection('account')}
                    className="min-h-[42px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    {lang === 'en' ? 'Track in Account' : 'متابعة من حسابي'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="min-h-[42px] px-4 rounded-xl bg-slate-900 dark:bg-white/[0.08] text-white text-xs font-semibold"
                  >
                    {lang === 'en' ? 'Send Another Inquiry' : 'إرسال استفسار جديد'}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handleSubmitContact(e)}
                className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-3.5"
              >
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'en' ? 'Full Name *' : 'الاسم الكامل *'}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      lang === 'en' ? 'e.g. Eng. Karim Mansour' : 'مثال: م. كريم منصور'
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'en' ? 'Work Email *' : 'البريد الإلكتروني *'}
                  </label>
                  <input
                    type="email"
                    maxLength={160}
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'en' ? 'Company *' : 'الشركة *'}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'e.g. Telecom Egypt, Emaar'
                        : 'مثال: المصرية للاتصالات، إعمار'
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'en' ? 'Industry' : 'القطاع'}
                  </label>
                  <select
                    value={industry}
                    onChange={(e) =>
                      setIndustry(e.target.value as 'telecom' | 'realestate' | 'urban')
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="telecom">
                      {lang === 'en' ? 'Telecom Operator / TowerCo' : 'مشغل اتصالات / أبراج'}
                    </option>
                    <option value="realestate">
                      {lang === 'en'
                        ? 'Real Estate Developer / Fund'
                        : 'شركة تطوير عقاري / صندوق استثمار'}
                    </option>
                    <option value="urban">
                      {lang === 'en' ? 'Urban Planning Authority' : 'هيئة تخطيط عمراني'}
                    </option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'en' ? 'Target Location' : 'المنطقة المستهدفة'}
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={targetLocation}
                    onChange={(e) => setTargetLocation(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'e.g. New Capital, New Zayed, Alamein'
                        : 'مثال: العاصمة الإدارية، زايد الجديدة، العلمين'
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'en' ? 'Project Scope' : 'نطاق المشروع'}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={projectScope}
                    onChange={(e) => setProjectScope(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Briefly describe your coverage or land scope...'
                        : 'اشرح باختصار نطاق التغطية أو الأراضي المطلوبة...'
                    }
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-rose-500" role="alert">
                    {formError}
                  </p>
                )}

                {(!user || needsEmailVerification) && (
                  <button
                    type="button"
                    onClick={() => handleSelectSection('account')}
                    className="w-full min-h-[44px] rounded-xl border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>
                      {!user
                        ? lang === 'en'
                          ? 'Sign in or Create Account to save & submit'
                          : 'سجّل الدخول أو أنشئ حساباً لحفظ وإرسال الطلب'
                        : lang === 'en'
                        ? 'Verify email in Account to submit'
                        : 'أكّد بريدك في حسابي لإرسال الطلب'}
                    </span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={submittingAudit}
                  className="w-full min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submittingAudit
                      ? lang === 'en'
                        ? 'Saving Inquiry...'
                        : 'جاري الحفظ...'
                      : lang === 'en'
                      ? 'Send Inquiry'
                      : 'إرسال الاستفسار'}
                  </span>
                </button>
              </form>
            )}

              </div>

              <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-2.5 text-xs">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Direct Contact' : 'التواصل المباشر'}
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.contact.officePrimary, lang)}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.contact.officeSecondary, lang)}
              </p>
              <div className="pt-1 space-y-1">
                <a
                  href={`mailto:${WEBSITE_COPY.contact.email}`}
                  className="min-h-[44px] flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{WEBSITE_COPY.contact.email}</span>
                </a>
                <a
                  href="tel:+20235378900"
                  className="min-h-[44px] flex items-center gap-2 text-slate-700 dark:text-slate-300 font-mono-tabular"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{WEBSITE_COPY.contact.phone}</span>
                </a>
              </div>
              <p className="text-blue-600 dark:text-blue-400 font-medium">
                {getText(WEBSITE_COPY.contact.responseSla, lang)}
              </p>
            </div>
            </div>
          </div>
        )}

        {/* HELP */}
        {activeSection === 'help' && (
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8 space-y-5">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {getText(WEBSITE_COPY.help.kicker, lang)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {getText(WEBSITE_COPY.help.title, lang)}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {getText(WEBSITE_COPY.help.subtitle, lang)}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
              <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] divide-y divide-slate-100 dark:divide-white/[0.06]">
              {HELP_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-start"
                    >
                      <span className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {getText(faq.question, lang)}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {getText(faq.answer, lang)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <HelpCircle className="w-4 h-4 text-blue-500 shrink-0" />
                <span>
                  {lang === 'en' ? 'Need an immediate answer?' : 'تحتاج إجابة فورية؟'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'en'
                  ? 'Use Ask Rasd to ask any question, or message our Cairo team directly via Contact Us.'
                  : 'استخدم قسم اسأل رصد لطرح أي سؤال، أو راسل فريقنا مباشرة من خلال تواصل معنا.'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectSection('ask')}
                  className="min-h-[44px] px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  {lang === 'en' ? 'Open Ask Rasd' : 'افتح اسأل رصد'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectSection('contact')}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {lang === 'en' ? 'Contact Us' : 'تواصل معنا'}
                </button>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* ASK RASD (AI CHATBOT) */}
        {activeSection === 'ask' && (
          <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col min-h-0 lg:my-4 lg:rounded-2xl lg:border lg:border-slate-200 dark:lg:border-white/[0.08] lg:bg-white/60 dark:lg:bg-[#080b12] overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/[0.06] bg-white/60 dark:bg-[#080b12] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {getText(WEBSITE_COPY.ask.kicker, lang)}
                </p>
                <h1 className="text-base font-bold text-slate-900 dark:text-white">
                  {getText(WEBSITE_COPY.ask.title, lang)}
                </h1>
              </div>

              {chatMessages.length > 1 && (
                <button
                  type="button"
                  onClick={resetChat}
                  disabled={chatLoading}
                  className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] disabled:opacity-40 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'New chat' : 'محادثة جديدة'}</span>
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 no-scrollbar">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-be-sm'
                        : 'bg-white dark:bg-[#0e131d] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08] rounded-bs-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {chatMessages.length === 1 && (
                <div className="pt-2 space-y-2">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'en' ? 'Suggested questions' : 'أسئلة مقترحة'}
                  </p>
                  <div className="space-y-1.5">
                    {ASK_SUGGESTED_PROMPTS.map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => sendChatMessage(getText(prompt, lang))}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] hover:border-blue-500/60 text-start text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span>{getText(prompt, lang)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {chatLoading && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'en' ? 'Thinking...' : 'جاري التفكير...'}
                  </div>
                </div>
              )}

              {chatError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300"
                >
                  {chatError}
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {chatMessages.length > 1 && !chatLoading && !chatInputFocused && (
              <div className="shrink-0 px-3 py-2 border-t border-slate-200/60 dark:border-white/[0.05] bg-slate-50/90 dark:bg-[#070a10] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {ASK_SUGGESTED_PROMPTS.filter(
                  (p) => !chatMessages.some((m) => m.text === getText(p, lang))
                )
                  .slice(0, 4)
                  .map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendChatMessage(getText(prompt, lang))}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.08] hover:border-blue-500/60 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 transition-colors"
                    >
                      {getText(prompt, lang)}
                    </button>
                  ))}
              </div>
            )}

            <form
              ref={chatFormRef}
              onSubmit={(e) => {
                e.preventDefault();
                sendChatMessage();
              }}
              className="shrink-0 p-3 border-t border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#080a10] flex items-center gap-2"
            >
              <input
                type="text"
                enterKeyHint="send"
                autoComplete="off"
                value={chatInput}
                onFocus={() => {
                  setChatInputFocused(true);
                  window.setTimeout(() => {
                    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
                    chatFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 180);
                }}
                onBlur={() => setChatInputFocused(false)}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  lang === 'en' ? 'Ask about anything...' : 'اسأل عن أي شيء...'
                }
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#131824] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                onMouseDown={(e) => e.preventDefault()}
                disabled={chatLoading || !chatInput.trim()}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 text-white flex items-center justify-center transition-colors shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ACCOUNT & SIGN IN */}
        {activeSection === 'account' && (
          <div className="w-full max-w-3xl mx-auto">
            <AccountPanel lang={lang} onNavigate={handleSelectSection} />
          </div>
        )}
      </main>

      {/* Thumb-Zone Bottom Navigation Bar (mobile/tablet only; hidden while typing in Ask Rasd) */}
      {!(chatInputFocused && activeSection === 'ask' && !embedded) && (
        <nav
          aria-label="Primary Bottom Navigation"
          className="lg:hidden z-30 h-[58px] shrink-0 grid grid-cols-4 items-center bg-white/95 dark:bg-[#080a10]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-white/[0.08]"
        >
          {(
            [
              { id: 'home', icon: Home, label: { en: 'Home', ar: 'الرئيسية' } },
              { id: 'projects', icon: Layers, label: { en: 'Projects', ar: 'المشاريع' } },
              { id: 'about', icon: Compass, label: { en: 'About Us', ar: 'من نحن' } },
              { id: 'ask', icon: MessageSquare, label: { en: 'Ask Rasd', ar: 'اسأل رصد' } },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectSection(tab.id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {getText(tab.label, lang)}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};
