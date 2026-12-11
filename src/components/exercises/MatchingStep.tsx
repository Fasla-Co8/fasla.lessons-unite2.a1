import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { MatchingExercise } from '../../types/curriculum';
import { playFeedbackTone, speakEnglish } from '../../utils/audio';

interface MatchingStepProps {
  exercise: MatchingExercise;
  matchedIds: string[];
  onMatchPair: (pairId: string) => void;
  onMistake?: () => void;
  muted: boolean;
}

export const MatchingStep: React.FC<MatchingStepProps> = ({
  exercise,
  matchedIds,
  onMatchPair,
  onMistake,
  muted,
}) => {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [errorPair, setErrorPair] = useState<{ left: string; right: string } | null>(null);

  // Stable deterministic shuffle for right column based on exercise id
  const shuffledRight = useMemo(() => {
    const arr = [...exercise.pairs];
    if (arr.length > 1) {
      // Deterministic rotation/swap so pairs never align identically 1-to-1
      const first = arr.shift()!;
      arr.push(first);
      if (arr.length > 3) {
        const temp = arr[0];
        arr[0] = arr[2];
        arr[2] = temp;
      }
    }
    return arr;
  }, [exercise.pairs]);

  const tryMatch = (leftId: string | null, rightId: string | null) => {
    if (!leftId || !rightId) return;

    if (leftId === rightId) {
      const pair = exercise.pairs.find((p) => p.id === leftId);
      playFeedbackTone('success', muted);
      if (pair) {
        speakEnglish(pair.audioFull, { gender: pair.voiceGender ?? 'male' });
      }
      onMatchPair(leftId);
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      playFeedbackTone('error', muted);
      onMistake?.();
      setErrorPair({ left: leftId, right: rightId });
      window.setTimeout(() => {
        setErrorPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 480);
    }
  };

  const handleLeftClick = (id: string) => {
    if (matchedIds.includes(id) || errorPair) return;
    const nextLeft = selectedLeft === id ? null : id;
    setSelectedLeft(nextLeft);
    if (nextLeft && selectedRight) {
      tryMatch(nextLeft, selectedRight);
    }
  };

  const handleRightClick = (id: string) => {
    if (matchedIds.includes(id) || errorPair) return;
    const nextRight = selectedRight === id ? null : id;
    setSelectedRight(nextRight);
    if (selectedLeft && nextRight) {
      tryMatch(selectedLeft, nextRight);
    }
  };

  return (
    <div className="w-full max-w-[640px] mx-auto flex flex-col items-center">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E3A] text-center mb-2">
        {exercise.instructionAr}
      </h2>
      <p className="text-sm text-slate-500 mb-7 text-center">
        اختر بطاقة من اليسار ثم صلها بالبطاقة المطابقة لها من اليمين
      </p>

      <div dir="ltr" className="w-full grid grid-cols-2 gap-3 sm:gap-4">
        {/* Left column (English start / phrase) */}
        <div className="space-y-3">
          {exercise.pairs.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedLeft === pair.id;
            const isErr = errorPair?.left === pair.id;

            return (
              <button
                key={`left-${pair.id}`}
                type="button"
                disabled={isMatched}
                onClick={() => handleLeftClick(pair.id)}
                className={`w-full min-h-[62px] px-4 py-3 rounded-xl font-en text-base sm:text-lg font-semibold border-2 transition-all duration-150 flex items-center justify-center gap-2 ${
                  isMatched
                    ? 'bg-[#7DFFBE] border-[#12C474] text-[#054025] shadow-xs'
                    : isErr
                    ? 'bg-rose-50 border-rose-500 text-rose-800'
                    : isSelected
                    ? 'bg-[#EEF5FF] border-[#1768E5] text-[#0E3168] ring-2 ring-[#1768E5]/20'
                    : 'bg-white border-slate-200 text-[#0F1E3A] hover:border-[#1768E5]/60 hover:bg-slate-50'
                }`}
              >
                {isMatched && <Check className="w-4 h-4 shrink-0 text-[#054025]" />}
                <span>{pair.left}</span>
              </button>
            );
          })}
        </div>

        {/* Right column (shuffled match) */}
        <div className="space-y-3">
          {shuffledRight.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedRight === pair.id;
            const isErr = errorPair?.right === pair.id;

            return (
              <button
                key={`right-${pair.id}`}
                type="button"
                disabled={isMatched}
                onClick={() => handleRightClick(pair.id)}
                className={`w-full min-h-[62px] px-4 py-3 rounded-xl text-base sm:text-lg font-semibold border-2 transition-all duration-150 flex items-center justify-center gap-2 ${
                  isMatched
                    ? 'bg-[#7DFFBE] border-[#12C474] text-[#054025] shadow-xs'
                    : isErr
                    ? 'bg-rose-50 border-rose-500 text-rose-800'
                    : isSelected
                    ? 'bg-[#EEF5FF] border-[#1768E5] text-[#0E3168] ring-2 ring-[#1768E5]/20'
                    : 'bg-white border-slate-200 text-[#0F1E3A] hover:border-[#1768E5]/60 hover:bg-slate-50'
                }`}
              >
                {isMatched && <Check className="w-4 h-4 shrink-0 text-[#054025]" />}
                <span dir="auto" className="font-en">
                  {pair.right}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
