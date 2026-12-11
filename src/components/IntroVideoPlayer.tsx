import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { Language } from '../types/spatia';
import { INTRO_CHAPTERS, getText } from '../data/spatiaData';

interface IntroVideoPlayerProps {
  lang: Language;
  embedded?: boolean;
  onStartAudit?: () => void;
}

export const IntroVideoPlayer: React.FC<IntroVideoPlayerProps> = ({
  lang,
  embedded = false,
  onStartAudit,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(16);
  const [expanded, setExpanded] = useState(false);

  const activeChapter =
    INTRO_CHAPTERS.find(
      (c) => currentTime >= c.startSec && currentTime < c.endSec
    ) ?? INTRO_CHAPTERS[0];

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.play().catch(() => {
      setIsPlaying(false);
    });
  }, []);

  const togglePlay = () => {
    const vid = expanded ? modalVideoRef.current : videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleRestart = () => {
    const vid = expanded ? modalVideoRef.current : videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    setCurrentTime(0);
    vid.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <div className="rounded-2xl overflow-hidden bg-[#070a12] border border-slate-200 dark:border-white/[0.1] shadow-sm">
        {/* Video Viewport */}
        <div className="relative aspect-video w-full bg-[#070a12]">
          <video
            ref={videoRef}
            src="/assets/rasd-intro.mp4"
            poster="/assets/rasd-intro-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-cover"
          />

          {/* Top Controls Overlay */}
          <div className="absolute inset-x-0 top-0 p-2.5 bg-gradient-to-b from-black/70 via-black/25 to-transparent flex items-center justify-between">
            <span className="text-[11px] font-medium text-white/90 px-1.5">
              {lang === 'en' ? 'Quick Intro · 0:16' : 'مقدمة سريعة · ٠:١٦'}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleRestart}
                className="min-w-[36px] min-h-[36px] rounded-lg bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                aria-label={lang === 'en' ? 'Replay intro' : 'إعادة التشغيل'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="min-w-[36px] min-h-[36px] rounded-lg bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                aria-label={lang === 'en' ? 'Expand video' : 'تكبير الفيديو'}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Scrim + Synchronized Bilingual Caption + Play/Pause */}
          <div className="absolute inset-x-0 bottom-0 pt-8 pb-3 px-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex items-end justify-between gap-2.5">
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-semibold text-blue-400">
                {getText(activeChapter.label, lang)}
              </p>
              <p className="text-xs font-medium text-white leading-snug">
                {getText(activeChapter.caption, lang)}
              </p>
            </div>

            <button
              type="button"
              onClick={togglePlay}
              className="min-w-[44px] min-h-[44px] rounded-full bg-white/15 hover:bg-blue-600 border border-white/25 text-white flex items-center justify-center backdrop-blur-md transition-colors shrink-0"
              aria-label={isPlaying ? 'Pause intro video' : 'Play intro video'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ms-0.5" />}
            </button>
          </div>

          {/* Thin Video Progress Bar */}
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/20">
            <div
              className="h-full bg-blue-500 transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Expanded Theater Modal */}
      {expanded && (
        <div
          className={`${
            embedded ? 'absolute' : 'fixed'
          } inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col justify-between p-4`}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">
              {lang === 'en' ? 'Rasd Introduction' : 'مقدمة رصد'}
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              aria-label="Close video"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 my-auto">
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/15 bg-black">
              <video
                ref={modalVideoRef}
                src="/assets/rasd-intro.mp4"
                autoPlay
                muted
                loop
                playsInline
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
                <p className="text-xs font-semibold text-blue-400">
                  {getText(activeChapter.label, lang)}
                </p>
                <p className="text-sm font-medium text-white mt-0.5 leading-snug">
                  {getText(activeChapter.caption, lang)}
                </p>
              </div>
            </div>
          </div>

          <div className={onStartAudit ? 'grid grid-cols-2 gap-2.5' : 'flex'}>
            <button
              type="button"
              onClick={togglePlay}
              className="w-full min-h-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>
                {isPlaying
                  ? lang === 'en'
                    ? 'Pause'
                    : 'إيقاف'
                  : lang === 'en'
                  ? 'Play'
                  : 'تشغيل'}
              </span>
            </button>
            {onStartAudit && (
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  onStartAudit();
                }}
                className="min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {lang === 'en' ? 'Request Audit' : 'اطلب دراسة'}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};
