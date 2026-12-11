import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types/spatia';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'compact' | 'drawer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label =
    lang === 'en'
      ? variant === 'drawer'
        ? 'Install App on Device'
        : 'Install'
      : variant === 'drawer'
      ? 'تثبيت التطبيق على الهاتف'
      : 'تثبيت';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'drawer'
            ? 'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors'
            : 'min-h-[36px] px-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'drawer'
              ? 'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors'
              : 'min-h-[36px] px-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0'
          }
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'en' ? 'Install on iPhone or iPad' : 'تثبيت التطبيق على iPhone'}
          >
            <div
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0c1018] border border-slate-200 dark:border-white/10 p-5 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'en' ? 'Install on iPhone / iPad' : 'تثبيت على iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  aria-label={lang === 'en' ? 'Close' : 'إغلاق'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    {lang === 'en' ? (
                      <>
                        Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 text-blue-500" />{' '}
                        <strong>Share</strong> button in Safari.
                      </>
                    ) : (
                      <>
                        اضغط على زر <strong>المشاركة</strong>{' '}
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
                        Scroll down and tap <strong>Add to Home Screen</strong>.
                      </>
                    ) : (
                      <>
                        اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                      </>
                    )}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-white/[0.08] text-xs font-semibold text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-white/[0.12] transition-colors"
              >
                {lang === 'en' ? 'Got it' : 'حسناً'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[68px] lg:bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950 shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {lang === 'en'
          ? 'Offline Mode — Cached data active'
          : 'وضع عدم الاتصال — يتم استخدام البيانات المحفوظة'}
      </span>
    </div>
  );
};
