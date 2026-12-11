import React from 'react';
import { Check, Volume2, X } from 'lucide-react';
import { PhotoChoiceExercise } from '../../types/curriculum';
import { AudioPlayerBar, MediaVideoCard } from '../MediaVideoCard';
import { speakEnglish } from '../../utils/audio';

interface PhotoChoiceStepProps {
  exercise: PhotoChoiceExercise;
  selectedOptionId: string | null;
  checked: boolean;
  onSelect: (optionId: string) => void;
}

export const PhotoChoiceStep: React.FC<PhotoChoiceStepProps> = ({
  exercise,
  selectedOptionId,
  checked,
  onSelect,
}) => {
  return (
    <div className="w-full max-w-[600px] mx-auto flex flex-col items-center">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E3A] text-center mb-5">
        {exercise.instructionAr}
      </h2>

      {exercise.imageSrc && exercise.audioText ? (
        <div className="w-full mb-5">
          <MediaVideoCard
            imageSrc={exercise.imageSrc}
            speakerName={exercise.speakerName}
            audioText={exercise.audioText}
            voiceGender={exercise.voiceGender ?? 'male'}
            footerContent={
              exercise.promptAr || exercise.promptEn ? (
                <div className="space-y-1">
                  {exercise.promptEn && (
                    <p className="font-en text-lg font-bold text-[#0F1E3A]">{exercise.promptEn}</p>
                  )}
                  {exercise.promptAr && (
                    <p className="text-sm text-slate-600">{exercise.promptAr}</p>
                  )}
                </div>
              ) : undefined
            }
          />
        </div>
      ) : exercise.audioText ? (
        <div className="w-full mb-6">
          <AudioPlayerBar
            audioText={exercise.audioText}
            voiceGender={exercise.voiceGender ?? 'male'}
            labelAr="استمع للعبارة واختر الإجابة الصحيحة"
          />
        </div>
      ) : null}

      <div className="w-full max-w-[540px] space-y-3">
        {exercise.options.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          let cardClass =
            'bg-white border-slate-200 hover:border-[#1768E5] hover:bg-[#F4F8FD]/50 text-[#0F1E3A]';

          if (checked) {
            if (opt.isCorrect) {
              cardClass = 'bg-emerald-50 border-[#12C474] text-emerald-950';
            } else if (isSelected && !opt.isCorrect) {
              cardClass = 'bg-rose-50 border-rose-500 text-rose-950';
            } else {
              cardClass = 'bg-white border-slate-200 opacity-60 text-slate-500';
            }
          } else if (isSelected) {
            cardClass = 'bg-[#EEF5FF] border-[#1768E5] ring-2 ring-[#1768E5]/20 text-[#0E3168]';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={checked}
              onClick={() => {
                onSelect(opt.id);
                if (opt.audioText) {
                  speakEnglish(opt.audioText, { gender: opt.voiceGender ?? 'male' });
                }
              }}
              className={`w-full px-5 py-4 rounded-xl border-2 text-right transition-all duration-150 flex items-center justify-between gap-4 ${cardClass}`}
            >
              <div className="flex flex-col items-start gap-0.5 flex-1">
                <span className="text-base sm:text-lg font-bold font-en" dir="auto">
                  {opt.labelEn}
                </span>
                {opt.labelAr && <span className="text-sm text-slate-500">{opt.labelAr}</span>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {opt.audioText && (
                  <span
                    role="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(opt.audioText!, { gender: opt.voiceGender ?? 'male' });
                    }}
                    className="p-1.5 rounded-full text-[#1768E5] hover:bg-[#1768E5]/10"
                    title="استماع للخيار"
                  >
                    <Volume2 className="w-4 h-4" />
                  </span>
                )}
                {checked && opt.isCorrect && (
                  <span className="w-6 h-6 rounded-full bg-[#12C474] text-white flex items-center justify-center">
                    <Check className="w-4 h-4" />
                  </span>
                )}
                {checked && isSelected && !opt.isCorrect && (
                  <span className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
