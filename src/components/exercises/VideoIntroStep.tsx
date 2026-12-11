import React, { useState } from 'react';
import { Lightbulb, Volume2 } from 'lucide-react';
import { VideoIntroExercise } from '../../types/curriculum';
import { MediaVideoCard } from '../MediaVideoCard';
import { speakEnglish } from '../../utils/audio';

interface VideoIntroStepProps {
  exercise: VideoIntroExercise;
  isBookmarked: boolean;
  onToggleBookmark: (vocabId: string) => void;
}

export const VideoIntroStep: React.FC<VideoIntroStepProps> = ({
  exercise,
  isBookmarked,
  onToggleBookmark,
}) => {
  const [showTip, setShowTip] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  const words = exercise.phraseEn.split(/\s+/);

  return (
    <div className="w-full max-w-[600px] mx-auto flex flex-col items-center">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E3A] text-center mb-6">
        {exercise.instructionAr}
      </h2>

      <MediaVideoCard
        imageSrc={exercise.imageSrc}
        speakerName={exercise.speakerName}
        speakerCity={exercise.speakerCity}
        audioText={exercise.phraseEn}
        voiceGender={exercise.voiceGender}
        autoPlay
        isBookmarked={isBookmarked}
        onToggleBookmark={
          exercise.vocabId ? () => onToggleBookmark(exercise.vocabId!) : undefined
        }
        footerContent={
          <div className="space-y-2.5">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  speakEnglish(exercise.phraseEn, {
                    gender: exercise.voiceGender,
                    rate: slowMode ? 0.72 : 1,
                  })
                }
                className="p-2 rounded-full bg-white border border-slate-200 text-[#1768E5] hover:bg-[#EEF5FF] transition-colors shadow-xs"
                aria-label="استماع مرة أخرى"
              >
                <Volume2 className="w-5 h-5" />
              </button>

              {/* Interactive tap-each-word pronunciation */}
              <div dir="ltr" className="flex items-center flex-wrap justify-center gap-1.5">
                {words.map((word, idx) => (
                  <button
                    key={`${word}-${idx}`}
                    type="button"
                    onClick={() =>
                      speakEnglish(word, {
                        gender: exercise.voiceGender,
                        rate: 0.85,
                      })
                    }
                    title="اضغط لسماع نطق هذه الكلمة"
                    className="font-en text-2xl font-bold text-[#0F1E3A] hover:text-[#1768E5] hover:bg-white px-1.5 py-0.5 rounded-lg transition-colors"
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-base text-slate-600 font-medium">{exercise.phraseAr}</p>

            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  const next = !slowMode;
                  setSlowMode(next);
                  speakEnglish(exercise.phraseEn, {
                    gender: exercise.voiceGender,
                    rate: next ? 0.72 : 1,
                  });
                }}
                className={`text-xs font-bold px-3 py-1 rounded-lg border transition-colors ${
                  slowMode
                    ? 'bg-[#EEF5FF] border-[#1768E5] text-[#1768E5]'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                نطق بطيء {slowMode ? '(مفعّل)' : ''}
              </button>
              <span className="text-xs text-slate-400">اضغط على أي كلمة لسماعها منفردة</span>
            </div>
          </div>
        }
      />

      <div className="w-full max-w-[540px] mt-4">
        <button
          type="button"
          onClick={() => setShowTip((prev) => !prev)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1768E5] hover:text-[#0E3168] transition-colors py-1.5"
        >
          <Lightbulb className="w-4 h-4" />
          <span>{showTip ? 'إخفاء الملاحظة النحوية' : 'ملاحظة نحوية سريعة'}</span>
        </button>

        {showTip && (
          <div className="mt-2 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
            {exercise.grammarTipAr}
          </div>
        )}
      </div>
    </div>
  );
};
