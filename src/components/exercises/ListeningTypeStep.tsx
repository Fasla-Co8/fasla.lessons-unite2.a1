import React, { useMemo, useState } from 'react';
import { HelpCircle, RotateCcw } from 'lucide-react';
import { ListeningTypeExercise } from '../../types/curriculum';
import { AudioPlayerBar } from '../MediaVideoCard';
import { speakEnglish } from '../../utils/audio';

interface ListeningTypeStepProps {
  exercise: ListeningTypeExercise;
  userText: string;
  selectedTiles: string[];
  checked: boolean;
  isCorrect: boolean;
  errorDetailAr?: string;
  warningDetailAr?: string;
  onChangeText: (val: string) => void;
  onChangeTiles: (tiles: string[]) => void;
}

export const ListeningTypeStep: React.FC<ListeningTypeStepProps> = ({
  exercise,
  userText,
  selectedTiles,
  checked,
  isCorrect,
  errorDetailAr,
  warningDetailAr,
  onChangeText,
  onChangeTiles,
}) => {
  const [showHint, setShowHint] = useState(false);

  const availableTiles = useMemo(() => {
    return (exercise.wordTiles || []).map((word, index) => ({
      key: `${word}-${index}`,
      word,
    }));
  }, [exercise.wordTiles]);

  const usedKeys = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const w of selectedTiles) {
      counts[w] = (counts[w] || 0) + 1;
    }
    const used = new Set<string>();
    for (const t of availableTiles) {
      if ((counts[t.word] || 0) > 0) {
        used.add(t.key);
        counts[t.word] -= 1;
      }
    }
    return used;
  }, [availableTiles, selectedTiles]);

  return (
    <div className="w-full max-w-[600px] mx-auto flex flex-col items-center">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E3A] text-center mb-5">
        {exercise.instructionAr}
      </h2>

      <div className="w-full mb-6">
        <AudioPlayerBar
          audioText={exercise.audioText}
          voiceGender={exercise.voiceGender ?? 'male'}
          labelAr="اضغط للاستماع — يمكنك إبطاء السرعة إلى 0.75x"
        />
      </div>

      <p className="text-sm text-slate-500 mb-5 text-center">
        المعنى بالعربية: <span className="font-semibold text-slate-700">{exercise.translationAr}</span>
      </p>

      {exercise.mode === 'tiles' ? (
        <div className="w-full max-w-[520px]">
          <div
            dir="ltr"
            className={`min-h-[76px] p-4 rounded-2xl border-2 mb-5 flex flex-wrap items-center gap-2 transition-colors ${
              checked
                ? isCorrect
                  ? 'bg-emerald-50 border-[#12C474]'
                  : 'bg-rose-50 border-rose-400'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            {selectedTiles.length === 0 ? (
              <span className="text-sm text-slate-400 mx-auto font-sans" dir="rtl">
                اضغط على الكلمات بالأسفل لترتيب الجملة هنا
              </span>
            ) : (
              selectedTiles.map((word, idx) => (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={checked}
                  onClick={() => {
                    const next = [...selectedTiles];
                    next.splice(idx, 1);
                    onChangeTiles(next);
                  }}
                  className="px-4 py-2 rounded-xl bg-white border-2 border-[#1768E5] text-[#0E3168] font-en font-semibold text-base shadow-xs hover:bg-rose-50 hover:border-rose-300 transition-colors"
                >
                  {word}
                </button>
              ))
            )}
          </div>

          <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2.5">
            {availableTiles.map((tile) => {
              const isUsed = usedKeys.has(tile.key);
              return (
                <button
                  key={tile.key}
                  type="button"
                  disabled={checked || isUsed}
                  onClick={() => {
                    onChangeTiles([...selectedTiles, tile.word]);
                    speakEnglish(tile.word, { gender: exercise.voiceGender ?? 'male' });
                  }}
                  className={`px-4 py-2.5 rounded-xl font-en font-semibold text-base border-2 transition-all ${
                    isUsed
                      ? 'bg-slate-200 border-slate-200 text-transparent select-none cursor-default'
                      : 'bg-white border-slate-200 text-[#0F1E3A] hover:border-[#1768E5] hover:text-[#1768E5]'
                  }`}
                >
                  {tile.word}
                </button>
              );
            })}
            {!checked && selectedTiles.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeTiles([])}
                className="p-2.5 rounded-xl text-slate-500 hover:text-[#1768E5] hover:bg-slate-100 transition-colors"
                title="إعادة الترتيب"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {checked && !isCorrect && (
            <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-center">
              <p className="text-sm text-slate-700">
                الترتيب الصحيح:{' '}
                <span dir="ltr" className="font-en font-bold text-[#0E3168]">
                  {exercise.acceptedAnswers[0]}
                </span>
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full max-w-[520px]">
          <input
            type="text"
            dir="ltr"
            disabled={checked}
            value={userText}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Type exact English (Capital letter + punctuation)..."
            className={`w-full px-5 py-4 rounded-xl border-2 font-en text-lg font-medium focus:outline-none transition-colors ${
              checked
                ? isCorrect
                  ? 'bg-emerald-50 border-[#12C474] text-emerald-950'
                  : 'bg-rose-50 border-rose-400 text-rose-950'
                : 'bg-white border-slate-200 focus:border-[#1768E5] text-[#0F1E3A]'
            }`}
          />
          {!checked && (
            <p className="mt-2 text-xs text-slate-500">
              يتم احتساب الإجابة صحيحة عند كتابة الكلمات بشكل سليم، مع تنبيهك لأي فواصل أو علامات ترقيم ناقصة.
            </p>
          )}
          {checked && isCorrect && warningDetailAr && (
            <div className="mt-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
              <p className="text-xs sm:text-sm font-bold text-amber-800">{warningDetailAr}</p>
              <p className="text-xs sm:text-sm text-slate-700">
                الشكل المثالي بالترقيم:{' '}
                <span dir="ltr" className="font-en font-bold text-[#0E3168]">
                  {exercise.audioText}
                </span>
              </p>
            </div>
          )}
          {checked && !isCorrect && (
            <div className="mt-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
              {errorDetailAr && (
                <p className="text-xs font-bold text-rose-700">{errorDetailAr}</p>
              )}
              <p className="text-sm text-slate-700">
                الإجابة الدقيقة:{' '}
                <span dir="ltr" className="font-en font-bold text-[#0E3168]">
                  {exercise.audioText}
                </span>
              </p>
            </div>
          )}
        </div>
      )}

      <div className="mt-5">
        <button
          type="button"
          onClick={() => setShowHint((p) => !p)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#1768E5] transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
          <span>{showHint ? 'إخفاء التلميح' : 'هل تحتاج إلى تلميح؟'}</span>
        </button>
        {showHint && (
          <p className="mt-2 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-center">
            {exercise.hintAr}
          </p>
        )}
      </div>
    </div>
  );
};
