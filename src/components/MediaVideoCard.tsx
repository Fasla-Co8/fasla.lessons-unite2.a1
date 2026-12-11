import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Pause, Play, Volume2 } from 'lucide-react';
import { VoiceGender } from '../types/curriculum';
import { speakEnglish } from '../utils/audio';

interface MediaVideoCardProps {
  imageSrc: string;
  speakerName?: string;
  speakerCity?: string;
  audioText: string;
  voiceGender?: VoiceGender;
  autoPlay?: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  footerContent?: React.ReactNode;
}

export const MediaVideoCard: React.FC<MediaVideoCardProps> = ({
  imageSrc,
  speakerName,
  speakerCity,
  audioText,
  voiceGender = 'male',
  autoPlay = false,
  isBookmarked = false,
  onToggleBookmark,
  footerContent,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState<1 | 0.75>(1);
  const [imgError, setImgError] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  const handlePlayToggle = (overrideSpeed?: 1 | 0.75) => {
    const activeRate = overrideSpeed ?? speed;
    if (isPlaying && !overrideSpeed) {
      stopRef.current?.();
      setIsPlaying(false);
      return;
    }

    stopRef.current?.();
    setProgress(0);
    setIsPlaying(true);

    stopRef.current = speakEnglish(audioText, {
      rate: activeRate,
      gender: voiceGender,
      onStart: () => setIsPlaying(true),
      onProgress: (pct) => setProgress(pct),
      onEnd: () => {
        setIsPlaying(false);
        setProgress(100);
        window.setTimeout(() => setProgress(0), 650);
      },
    });
  };

  const toggleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextSpeed: 1 | 0.75 = speed === 1 ? 0.75 : 1;
    setSpeed(nextSpeed);
    if (isPlaying) {
      handlePlayToggle(nextSpeed);
    }
  };

  useEffect(() => {
    if (autoPlay) {
      const timer = window.setTimeout(() => {
        handlePlayToggle(1);
      }, 280);
      return () => {
        window.clearTimeout(timer);
        stopRef.current?.();
      };
    }
    return () => {
      stopRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioText]);

  return (
    <div className="w-full max-w-[540px] mx-auto rounded-2xl overflow-hidden bg-white border border-slate-200/90 shadow-sm">
      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
        {!imgError ? (
          <img
            src={imageSrc}
            alt={speakerName ? `${speakerName} speaking English` : 'English lesson scene'}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ${
              isPlaying ? 'animate-video-speak' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0E3168] to-[#1768E5] text-white p-6">
            <Volume2 className="w-10 h-10 mb-2 opacity-80" />
            <span className="font-en font-semibold text-lg">{speakerName || 'Fasla Video'}</span>
          </div>
        )}

        {/* Subtle bottom contrast scrim for player bar legibility */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />

        {/* Speaker subtle caption */}
        {speakerName && (
          <div className="absolute top-3 right-3 bg-slate-900/65 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-2">
            <span>{speakerName}</span>
            {speakerCity && (
              <>
                <span aria-hidden="true" className="opacity-60">
                  ·
                </span>
                <span className="text-slate-200">{speakerCity}</span>
              </>
            )}
          </div>
        )}

        {/* Bookmark button */}
        {onToggleBookmark && (
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'إزالة من المفردات المحفوظة' : 'حفظ في قائمة المفردات'}
            title={isBookmarked ? 'محفوظ في المفردات' : 'حفظ العبارة'}
            className={`absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isBookmarked
                ? 'bg-[#1768E5] text-white'
                : 'bg-white/95 text-[#1768E5] hover:bg-white'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Signature Blue Video/Audio Control Bar */}
        <div
          dir="ltr"
          className="absolute inset-x-3 bottom-3 h-11 rounded-full bg-[#1768E5] text-white px-3.5 flex items-center gap-3 shadow-md"
        >
          <button
            type="button"
            onClick={() => handlePlayToggle()}
            aria-label={isPlaying ? 'إيقاف الصوت' : 'تشغيل الصوت والفيديو'}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>

          <div
            onClick={() => handlePlayToggle()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handlePlayToggle();
            }}
            aria-label="شريط التقدم الصوتي"
            className="flex-1 h-1.5 bg-white/30 rounded-full overflow-hidden cursor-pointer"
          >
            <div
              className="h-full bg-white rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            type="button"
            onClick={toggleSpeed}
            aria-label="تبديل سرعة الصوت"
            className="text-xs font-en font-bold px-2 py-1 rounded-full hover:bg-white/15 transition-colors tabular-nums shrink-0"
          >
            {speed === 1 ? '1x' : '0.75x'}
          </button>
        </div>
      </div>

      {footerContent && <div className="bg-[#F4F8FD] px-5 py-4 text-center">{footerContent}</div>}
    </div>
  );
};

interface AudioPlayerBarProps {
  audioText: string;
  voiceGender?: VoiceGender;
  labelAr?: string;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  audioText,
  voiceGender = 'male',
  labelAr,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState<1 | 0.75>(1);
  const stopRef = useRef<(() => void) | null>(null);

  const playAudio = (overrideSpeed?: 1 | 0.75) => {
    const activeRate = overrideSpeed ?? speed;
    if (isPlaying && !overrideSpeed) {
      stopRef.current?.();
      setIsPlaying(false);
      return;
    }
    stopRef.current?.();
    setProgress(0);
    setIsPlaying(true);

    stopRef.current = speakEnglish(audioText, {
      rate: activeRate,
      gender: voiceGender,
      onStart: () => setIsPlaying(true),
      onProgress: (pct) => setProgress(pct),
      onEnd: () => {
        setIsPlaying(false);
        setProgress(100);
        window.setTimeout(() => setProgress(0), 600);
      },
    });
  };

  useEffect(() => {
    return () => {
      stopRef.current?.();
    };
  }, [audioText]);

  return (
    <div className="w-full max-w-[460px] mx-auto">
      {labelAr && <p className="text-xs text-slate-500 text-center mb-2">{labelAr}</p>}
      <div
        dir="ltr"
        className="h-12 rounded-full bg-[#1768E5] text-white px-4 flex items-center gap-3 shadow-sm"
      >
        <button
          type="button"
          onClick={() => playAudio()}
          aria-label={isPlaying ? 'إيقاف الصوت' : 'استماع'}
          className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors shrink-0"
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>

        <div className="flex items-center gap-1 h-5 shrink-0" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((bar) => (
            <span
              key={bar}
              className={`w-1 rounded-full bg-white/85 ${isPlaying ? 'animate-wave-bar' : 'h-2 opacity-60'}`}
              style={{
                height: isPlaying ? '16px' : `${6 + (bar % 3) * 3}px`,
                animationDelay: `${bar * 120}ms`,
              }}
            />
          ))}
        </div>

        <div className="flex-1 h-1.5 bg-white/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            const next: 1 | 0.75 = speed === 1 ? 0.75 : 1;
            setSpeed(next);
            if (isPlaying) playAudio(next);
          }}
          className="text-xs font-en font-bold px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 transition-colors tabular-nums shrink-0"
        >
          {speed === 1 ? '1x' : '0.75x'}
        </button>
      </div>
    </div>
  );
};
