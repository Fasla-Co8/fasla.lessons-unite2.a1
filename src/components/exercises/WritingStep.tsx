import React from 'react';
import { CheckCircle2, Circle, Volume2 } from 'lucide-react';
import { WritingExercise } from '../../types/curriculum';
import { matchesRubricPatterns, speakEnglish } from '../../utils/audio';

interface WritingStepProps {
  exercise: WritingExercise;
  value: string;
  checked: boolean;
  isCorrect: boolean;
  errorDetailAr?: string;
  warningDetailAr?: string;
  onChange: (val: string) => void;
}

export const WritingStep: React.FC<WritingStepProps> = ({
  exercise,
  value,
  checked,
  isCorrect,
  errorDetailAr,
  warningDetailAr,
  onChange,
}) => {
  const trimmed = value.trim();

  const rubricResults = (exercise.rubricKeywords || []).map((item) => ({
    ...item,
    met: matchesRubricPatterns(trimmed, item.patterns),
  }));

  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  return (
    <div className="w-full max-w-[620px] mx-auto flex flex-col items-center">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E3A] text-center mb-3">
        {exercise.instructionAr}
      </h2>
      <p className="text-sm sm:text-base text-slate-600 text-center mb-6 max-w-lg">
        {exercise.promptAr}
      </p>

      {exercise.mode === 'fix' && exercise.brokenSentence && (
        <div className="w-full max-w-[540px] mb-5 p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-center">
          <span className="text-xs font-semibold text-amber-800 block mb-1">
            الجملة المطلوب تصحيحها بدقة:
          </span>
          <p dir="ltr" className="font-en text-lg font-semibold text-rose-700">
            {exercise.brokenSentence}
          </p>
        </div>
      )}

      <div className="w-full max-w-[540px]">
        <textarea
          dir="ltr"
          rows={exercise.mode === 'guided' ? 4 : 2}
          disabled={checked}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            exercise.mode === 'guided'
              ? 'Hello! My name is... Nice to meet you!'
              : 'Write the corrected English sentence (Capital letter + punctuation)...'
          }
          className={`w-full p-4 rounded-2xl border-2 font-en text-base sm:text-lg leading-relaxed focus:outline-none transition-colors resize-none ${
            checked
              ? isCorrect
                ? 'bg-emerald-50 border-[#12C474] text-emerald-950'
                : 'bg-rose-50 border-rose-400 text-rose-950'
              : 'bg-white border-slate-200 focus:border-[#1768E5] text-[#0F1E3A]'
          }`}
        />

        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
          <button
            type="button"
            disabled={!trimmed}
            onClick={() => speakEnglish(value, { gender: 'male' })}
            className="inline-flex items-center gap-1.5 font-semibold text-[#1768E5] disabled:text-slate-300 hover:underline"
          >
            <Volume2 className="w-4 h-4" />
            <span>استمع لنطق ما كتبتَه</span>
          </button>
          <span className="tabular-nums">عدد الكلمات: {wordCount}</span>
        </div>

        {/* Live Writing Rubric for guided mode */}
        {exercise.mode === 'guided' && rubricResults.length > 0 && (
          <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <p className="text-xs font-bold text-slate-700">
              قائمة التحقق الدقيق (يجب استيفاء جميع الشروط):
            </p>
            {rubricResults.map((rule) => {
              const isPunctuationTip = rule.patterns.length === 1 && rule.patterns[0] === '.';
              return (
                <div key={rule.id} className="flex items-center gap-2.5 text-sm">
                  {rule.met ? (
                    <CheckCircle2 className="w-4 h-4 text-[#12C474] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                  <span className={rule.met ? 'text-emerald-900 font-semibold' : 'text-slate-600'}>
                    {rule.labelAr}
                    {isPunctuationTip && (
                      <span className="text-xs text-slate-400 mr-1">(تنبيه تحسيني)</span>
                    )}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center gap-2.5 text-sm">
              {wordCount >= 6 ? (
                <CheckCircle2 className="w-4 h-4 text-[#12C474] shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-300 shrink-0" />
              )}
              <span className={wordCount >= 6 ? 'text-emerald-900 font-semibold' : 'text-slate-600'}>
                كتابة جمل متكاملة لا تقل عن 6 كلمات ({wordCount}/6)
              </span>
            </div>
          </div>
        )}

        {checked && isCorrect && warningDetailAr && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-amber-800">
            {warningDetailAr}
          </div>
        )}

        {checked && !isCorrect && errorDetailAr && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm font-bold text-rose-700">
            {errorDetailAr}
          </div>
        )}

        {/* Show model answer after checking */}
        {checked && (
          <div className="mt-4 p-4 rounded-xl bg-[#F4F8FD] border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-[#0E3168]">الإجابة النموذجية:</span>
              <button
                type="button"
                onClick={() => speakEnglish(exercise.modelAnswerEn, { gender: 'male' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1768E5]"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>استماع</span>
              </button>
            </div>
            <p dir="ltr" className="font-en font-semibold text-[#0F1E3A]">
              {exercise.modelAnswerEn}
            </p>
            <p className="text-xs text-slate-500 mt-1">{exercise.modelAnswerAr}</p>
          </div>
        )}
      </div>
    </div>
  );
};
