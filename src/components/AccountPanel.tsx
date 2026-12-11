import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LogOut,
  MailCheck,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  UserPlus,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { COMPLETED_PROJECTS, getText } from '../data/spatiaData';
import { AuditStatus, BLUEPRINT_LIMITS, UserSector } from '../services/rasdDb';
import { Language, MobileSection } from '../types/spatia';

interface AccountPanelProps {
  lang: Language;
  onNavigate: (section: MobileSection) => void;
}

export const AccountPanel: React.FC<AccountPanelProps> = ({ lang, onNavigate }) => {
  const {
    authReady,
    user,
    needsEmailVerification,
    isAdmin,
    profile,
    privateInfo,
    auditRequests,
    adminAuditRequests,
    forecastBookmarks,
    savedProjects,
    loadingData,
    signingIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmail,
    createAccountWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshAuthVerification,
    signOutUser,
    saveProfile,
    setAuditStatusAdmin,
    removeAuditRequest,
    removeForecastBookmark,
    toggleSavedProject,
    setPendingForecastJump,
  } = useFirebase();

  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localAuthMessage, setLocalAuthMessage] = useState<string | null>(null);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const [verifyingCheck, setVerifyingCheck] = useState(false);
  const [resentOk, setResentOk] = useState(false);

  const [subTab, setSubTab] = useState<'profile' | 'audits' | 'saved' | 'admin'>('audits');
  const [displayName, setDisplayName] = useState('');
  const [company, setCompany] = useState('');
  const [sector, setSector] = useState<UserSector>('telecom');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedOk, setProfileSavedOk] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
    setCompany(profile?.company || '');
    setSector(profile?.sector || 'telecom');
    setPhone(privateInfo?.phone || '');
  }, [profile, privateInfo, user]);

  const switchMode = (next: 'signin' | 'signup' | 'reset') => {
    setAuthMode(next);
    setLocalAuthError(null);
    setLocalAuthMessage(null);
    clearAuthError();
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    setLocalAuthMessage(null);

    if (authMode === 'reset') {
      if (!authEmail.trim()) {
        setLocalAuthError(
          lang === 'en' ? 'Please enter your email address.' : 'يرجى إدخال البريد الإلكتروني.'
        );
        return;
      }
      const ok = await sendPasswordReset(authEmail);
      if (ok) {
        setLocalAuthMessage(
          lang === 'en'
            ? 'Password reset link sent. Check your inbox.'
            : 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.'
        );
      }
      return;
    }

    if (authMode === 'signup') {
      if (!authName.trim()) {
        setLocalAuthError(
          lang === 'en' ? 'Please enter your full name.' : 'يرجى إدخال الاسم الكامل.'
        );
        return;
      }
      if (authPassword.length < 6) {
        setLocalAuthError(
          lang === 'en'
            ? 'Password must be at least 6 characters.'
            : 'يجب أن تكون كلمة المرور ٦ أحرف على الأقل.'
        );
        return;
      }
      if (authPassword !== authConfirmPassword) {
        setLocalAuthError(
          lang === 'en' ? 'Passwords do not match.' : 'كلمتا المرور غير متطابقتين.'
        );
        return;
      }
      await createAccountWithEmail(authName, authEmail, authPassword);
      return;
    }

    if (!authEmail.trim() || !authPassword) {
      setLocalAuthError(
        lang === 'en'
          ? 'Please enter your email and password.'
          : 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
      );
      return;
    }
    await signInWithEmail(authEmail, authPassword);
  };

  const handleCheckVerification = async () => {
    setVerifyingCheck(true);
    setLocalAuthError(null);
    try {
      const verified = await refreshAuthVerification();
      if (!verified) {
        setLocalAuthError(
          lang === 'en'
            ? 'Email is not verified yet. Please click the verification link sent to your inbox first.'
            : 'لم يتم تأكيد البريد الإلكتروني بعد. يرجى الضغط على رابط التأكيد في بريدك أولاً.'
        );
      }
    } finally {
      setVerifyingCheck(false);
    }
  };

  const handleResend = async () => {
    setResentOk(false);
    await resendVerificationEmail();
    setResentOk(true);
    window.setTimeout(() => setResentOk(false), 3000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSavingProfile(true);
    setProfileSavedOk(false);
    try {
      await saveProfile({
        displayName,
        company,
        sector,
        phone,
      });
      setProfileSavedOk(true);
      window.setTimeout(() => setProfileSavedOk(false), 2500);
    } finally {
      setSavingProfile(false);
    }
  };

  const statusBadge = (status: AuditStatus) => {
    switch (status) {
      case 'submitted':
        return {
          label: lang === 'en' ? 'Submitted' : 'تم الإرسال',
          cls: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30',
        };
      case 'reviewing':
        return {
          label: lang === 'en' ? 'Reviewing' : 'قيد المراجعة',
          cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
        };
      case 'completed':
        return {
          label: lang === 'en' ? 'Completed' : 'مكتمل',
          cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
        };
    }
  };

  if (!authReady) {
    return (
      <div className="px-4 py-12 flex flex-col items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="w-6 h-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        <span>{lang === 'en' ? 'Checking session...' : 'جاري التحقق من الجلسة...'}</span>
      </div>
    );
  }

  // Signed-out: Full Standard Sign In / Create Account / Reset Password UI + Google Sign-In
  if (!user) {
    const displayedError = localAuthError || authError;

    return (
      <div className="px-4 py-5 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] p-5 space-y-4">
          {/* Header & Segmented Switch: Sign In | Create Account */}
          <div className="space-y-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {authMode === 'signup'
                  ? lang === 'en'
                    ? 'Create your account'
                    : 'إنشاء حساب جديد'
                  : authMode === 'reset'
                  ? lang === 'en'
                    ? 'Reset password'
                    : 'استعادة كلمة المرور'
                  : lang === 'en'
                  ? 'Welcome back'
                  : 'تسجيل الدخول'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === 'en'
                  ? 'Access your Rasd database, audit requests & saved forecasts.'
                  : 'ادخل لحسابك لمتابعة طلبات الدراسات وتوقعات النمو المحفوظة.'}
              </p>
            </div>

            {authMode !== 'reset' && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#131926] border border-slate-200 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    authMode === 'signin'
                      ? 'bg-white dark:bg-[#1d2638] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Sign In' : 'تسجيل الدخول'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    authMode === 'signup'
                      ? 'bg-white dark:bg-[#1d2638] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Create Account' : 'إنشاء حساب'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Email / Password Form */}
          <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-3">
            {authMode === 'signup' && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'en' ? 'Full Name' : 'الاسم الكامل'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.displayNameMax}
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder={lang === 'en' ? 'e.g. Karim Mansour' : 'مثال: كريم منصور'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'en' ? 'Email Address' : 'البريد الإلكتروني'}
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                maxLength={BLUEPRINT_LIMITS.emailMax}
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {authMode !== 'reset' && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'en' ? 'Password' : 'كلمة المرور'}
                  </label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {lang === 'en' ? 'Forgot password?' : 'نسيت كلمة المرور؟'}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] ps-3 pe-10 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 end-0 px-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {authMode === 'signup' && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'en' ? 'Confirm Password' : 'تأكيد كلمة المرور'}
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={authConfirmPassword}
                  onChange={(e) => setAuthConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            {displayedError && (
              <p
                role="alert"
                className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300"
              >
                {displayedError}
              </p>
            )}

            {localAuthMessage && (
              <p
                role="status"
                className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300"
              >
                {localAuthMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full min-h-[46px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              {authMode === 'signup' ? (
                <UserPlus className="w-4 h-4" />
              ) : authMode === 'reset' ? (
                <KeyRound className="w-4 h-4" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>
                {signingIn
                  ? lang === 'en'
                    ? 'Please wait...'
                    : 'جاري التنفيذ...'
                  : authMode === 'signup'
                  ? lang === 'en'
                    ? 'Create Account'
                    : 'إنشاء الحساب'
                  : authMode === 'reset'
                  ? lang === 'en'
                    ? 'Send Reset Link'
                    : 'إرسال رابط الاستعادة'
                  : lang === 'en'
                  ? 'Sign In'
                  : 'تسجيل الدخول'}
              </span>
            </button>

            {authMode === 'reset' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full text-center text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white py-1"
              >
                {lang === 'en' ? '← Back to Sign In' : 'العودة لتسجيل الدخول →'}
              </button>
            )}
          </form>

          {/* Divider + Continue with Google */}
          {authMode !== 'reset' && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-white/[0.08]" />
                <span className="shrink mx-3 text-[11px] font-medium text-slate-400">
                  {lang === 'en' ? 'or' : 'أو'}
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-white/[0.08]" />
              </div>

              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={signingIn}
                className="w-full min-h-[46px] px-4 rounded-xl bg-slate-50 dark:bg-[#141925] hover:bg-slate-100 dark:hover:bg-[#1b2232] border border-slate-200 dark:border-white/10 disabled:opacity-60 text-slate-800 dark:text-white text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>
                  {lang === 'en' ? 'Continue with Google' : 'المتابعة باستخدام Google'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Signed-in via Email/Password waiting for Email Verification
  if (needsEmailVerification) {
    return (
      <div className="px-4 py-6">
        <div className="rounded-2xl bg-white dark:bg-[#0c1018] border border-amber-500/40 p-5 space-y-4">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <MailCheck className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Verify your email address' : 'قم بتأكيد بريدك الإلكتروني'}
            </h1>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'en'
                ? `We sent a verification link to ${user.email}. Click the link in your email, then tap the button below to activate your database workspace.`
                : `أرسلنا رابط تأكيد إلى ${user.email}. اضغط على الرابط في بريدك ثم اضغط الزر أدناه لتفعيل حسابك وقاعدة البيانات.`}
            </p>
          </div>

          {(localAuthError || authError) && (
            <p className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
              {localAuthError || authError}
            </p>
          )}

          {resentOk && (
            <p className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-300">
              {lang === 'en' ? 'Verification email resent!' : 'تم إعادة إرسال رابط التأكيد!'}
            </p>
          )}

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => void handleCheckVerification()}
              disabled={verifyingCheck}
              className="w-full min-h-[46px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${verifyingCheck ? 'animate-spin' : ''}`} />
              <span>
                {lang === 'en' ? "I've Verified — Continue" : 'تم التأكيد — متابعة'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleResend()}
                className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {lang === 'en' ? 'Resend Email' : 'إعادة الإرسال'}
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-rose-600 dark:text-rose-400"
              >
                {lang === 'en' ? 'Sign Out' : 'تسجيل الخروج'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 space-y-4">
      {/* User Identity Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile?.displayName || 'User'}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-white/10 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
              {(profile?.displayName || user.displayName || user.email || 'R').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {profile?.displayName || user.displayName || 'Rasd User'}
              </p>
              {isAdmin && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px] font-bold inline-flex items-center gap-0.5 shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {privateInfo?.email || user.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void signOutUser()}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1.5 shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'Sign out' : 'خروج'}</span>
        </button>
      </div>

      {/* Account Sub-navigation */}
      <div
        className={`grid gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#10141e] border border-slate-200 dark:border-white/[0.06] ${
          isAdmin ? 'grid-cols-4' : 'grid-cols-3'
        }`}
      >
        {(
          [
            { id: 'audits', en: `Audits (${auditRequests.length})`, ar: `الطلبات (${auditRequests.length})` },
            {
              id: 'saved',
              en: `Saved (${forecastBookmarks.length + savedProjects.length})`,
              ar: `المحفوظ (${forecastBookmarks.length + savedProjects.length})`,
            },
            { id: 'profile', en: 'Profile', ar: 'حسابي' },
            ...(isAdmin ? [{ id: 'admin' as const, en: `Admin (${adminAuditRequests.length})`, ar: `الإدارة (${adminAuditRequests.length})` }] : []),
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[36px] px-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
              subTab === tab.id
                ? 'bg-white dark:bg-[#1a2232] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {lang === 'en' ? tab.en : tab.ar}
          </button>
        ))}
      </div>

      {loadingData && (
        <div className="text-[11px] text-slate-500 dark:text-slate-400 px-1">
          {lang === 'en' ? 'Syncing cloud records...' : 'جاري مزامنة قاعدة البيانات...'}
        </div>
      )}

      {/* TAB 1: MY AUDIT REQUESTS */}
      {subTab === 'audits' && (
        <div className="space-y-3">
          {auditRequests.length === 0 ? (
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] text-center space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'en'
                  ? 'No satellite audit requests saved yet.'
                  : 'لم تقم بحفظ أي طلب دراسة قمر صناعي بعد.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {lang === 'en' ? 'Request Satellite Audit' : 'اطلب دراسة جديدة'}
              </button>
            </div>
          ) : (
            auditRequests.map((req) => {
              const badge = statusBadge(req.status);
              return (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-tabular font-bold text-blue-600 dark:text-blue-400">
                      {req.referenceCode}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {req.targetLocation || req.company}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {req.company} · {req.industry}
                    </p>
                  </div>

                  {req.projectScope && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {req.projectScope}
                    </p>
                  )}

                  {req.status === 'submitted' && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => void removeAuditRequest(req.id)}
                        className="text-[11px] font-medium text-rose-500 hover:text-rose-400 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{lang === 'en' ? 'Withdraw' : 'سحب الطلب'}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: SAVED SNAPSHOTS & BOOKMARKED PROJECTS */}
      {subTab === 'saved' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 px-0.5">
              {lang === 'en' ? 'Saved Growth Forecast Snapshots' : 'لقطات توقعات النمو المحفوظة'}
            </h2>
            {forecastBookmarks.length === 0 ? (
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'en'
                    ? 'Open Growth Forecast and tap Save to bookmark any year & scenario.'
                    : 'افتح توقعات النمو واضغط حفظ للاحتفاظ بأي سنة وسيناريو.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('forecast')}
                  className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  {lang === 'en' ? 'Open Growth Forecast →' : 'فتح توقعات النمو ←'}
                </button>
              </div>
            ) : (
              forecastBookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPendingForecastJump({
                        year: bm.year,
                        scenario: bm.scenario,
                        tab: bm.tab,
                      });
                      onNavigate('forecast');
                    }}
                    className="min-w-0 text-start flex-1"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {bm.title}
                    </p>
                    <p className="text-[11px] font-mono-tabular text-cyan-600 dark:text-cyan-400 mt-0.5">
                      {bm.year} · {bm.scenario} · {bm.tab}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeForecastBookmark(bm.id)}
                    className="p-2 text-slate-400 hover:text-rose-500"
                    aria-label="Delete bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 px-0.5">
              {lang === 'en' ? 'Bookmarked Projects' : 'المشاريع المحفوظة'}
            </h2>
            {savedProjects.length === 0 ? (
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-500 dark:text-slate-400">
                {lang === 'en'
                  ? 'Bookmark projects from the Projects screen to keep them handy here.'
                  : 'احفظ أي مشروع من شاشة المشاريع للرجوع إليه سريعاً هنا.'}
              </div>
            ) : (
              savedProjects.map((sp) => {
                const proj = COMPLETED_PROJECTS.find((p) => p.id === sp.projectId);
                if (!proj) return null;
                return (
                  <div
                    key={sp.projectId}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate('projects')}
                      className="min-w-0 text-start flex-1"
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {getText(proj.name, lang)}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-blue-500 shrink-0" />
                        <span className="truncate">{getText(proj.corridor, lang)}</span>
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleSavedProject(sp.projectId)}
                      className="p-2 text-rose-500 hover:text-rose-400"
                      aria-label="Remove saved project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE EDITOR */}
      {subTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-3.5"
        >
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'en' ? 'Display Name *' : 'الاسم *'}
            </label>
            <input
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.displayNameMax}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'en' ? 'Company / Organization' : 'الشركة / المؤسسة'}
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.companyMax}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder={lang === 'en' ? 'e.g. Orange Egypt' : 'مثال: أورانج مصر'}
              className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'en' ? 'Primary Sector' : 'القطاع الرئيسي'}
            </label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as UserSector)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            >
              <option value="telecom">{lang === 'en' ? 'Telecom' : 'الاتصالات'}</option>
              <option value="realestate">{lang === 'en' ? 'Real Estate' : 'التطوير العقاري'}</option>
              <option value="urban">{lang === 'en' ? 'Urban Planning' : 'التخطيط العمراني'}</option>
              <option value="other">{lang === 'en' ? 'Other' : 'أخرى'}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'en' ? 'Phone (Private)' : 'رقم الهاتف (خاص)'}
            </label>
            <input
              type="tel"
              maxLength={BLUEPRINT_LIMITS.phoneMax}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+20 10..."
              className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#141925] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            {profileSavedOk ? <Check className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
            <span>
              {savingProfile
                ? lang === 'en'
                  ? 'Saving...'
                  : 'جاري الحفظ...'
                : profileSavedOk
                ? lang === 'en'
                  ? 'Saved to Database'
                  : 'تم الحفظ في قاعدة البيانات'
                : lang === 'en'
                ? 'Save Profile'
                : 'حفظ البيانات'}
            </span>
          </button>
        </form>
      )}

      {/* TAB 4: ADMIN AUDIT INBOX */}
      {subTab === 'admin' && isAdmin && (
        <div className="space-y-3">
          {adminAuditRequests.length === 0 ? (
            <div className="p-4 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-500">
              {lang === 'en' ? 'No audit requests in database yet.' : 'لا توجد طلبات حتى الآن.'}
            </div>
          ) : (
            adminAuditRequests.map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/[0.08] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-tabular font-bold text-blue-600 dark:text-blue-400">
                    {req.referenceCode} · {req.company}
                  </span>
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {req.fullName} ({req.workEmail}) — {req.targetLocation || req.industry}
                </p>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {(['submitted', 'reviewing', 'completed'] as AuditStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void setAuditStatusAdmin(req.id, st)}
                      className={`min-h-[32px] rounded-lg text-[11px] font-semibold border transition-colors ${
                        req.status === st
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {statusBadge(st).label}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
