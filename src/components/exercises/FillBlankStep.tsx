import React from 'react';
import { FillBlankExercise } from '../../types/curriculum';
import { AudioPlayerBar, MediaVideoCard } from '../MediaVideoCard';
import { speakEnglish } from '../../utils/audio';

interface FillBlankStepProps {
  exercise: FillBlankExercise;
  selectedWord: string | null;
  checked: boolean;
  onSelectWord: (word: string | null) => void;
}

export const FillBlankStep: React.FC<FillBlankStepProps> = ({
  exercise,
  selectedWord,
  checked,
  onSelectWord,
}) => {
  const isCorrect = selectedWord === exercise.correctWord;

  return (
    <div className="w-full max-w-[600px] mx-auto flex flex-col items-center">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E3A] text-center mb-5">
        {exercise.instructionAr}
      </h2>

      {exercise.imageSrc ? (
        <div className="w-full mb-7">
          <MediaVideoCard
            imageSrc={exercise.imageSrc}
            speakerName={exercise.speakerName}
            audioText={exercise.audioText}
            voiceGender={exercise.voiceGender ?? 'male'}
            autoPlay
          />
        </div>
      ) : (
        <div className="w-full mb-7">
          <AudioPlayerBar
            audioText={exercise.audioText}
            voiceGender={exercise.voiceGender ?? 'male'}
            labelAr="استمع وأكمل الجملة"
          />
        </div>
      )}

      {/* Sentence with interactive blank slot (matches Busuu layout) */}
      <div
        dir="ltr"
        className="font-en text-xl sm:text-2xl font-semibold text-[#0F1E3A] flex flex-wrap items-center justify-center gap-2.5 mb-8"
      >
        {exercise.beforeBlank && <span>{exercise.beforeBlank}</span>}

        <button
          type="button"
          disabled={checked || !selectedWord}
          onClick={() => onSelectWord(null)}
          className={`min-w-[116px] h-12 px-5 rounded-xl font-bold transition-all duration-150 flex items-center justify-center ${
            selectedWord
              ? checked
                ? isCorrect
                  ? 'bg-[#7DFFBE] border-2 border-[#12C474] text-[#054025]'
                  : 'bg-rose-100 border-2 border-rose-500 text-rose-900'
                : 'bg-[#EEF5FF] border-2 border-[#1768E5] text-[#0E3168] shadow-sm cursor-pointer hover:bg-[#E1EEFF]'
              : 'bg-transparent border-b-2 border-dashed border-[#1768E5] text-transparent rounded-none'
          }`}
        >
          {selectedWord || '____'}
        </button>

        {exercise.afterBlank && <span>{exercise.afterBlank}</span>}
      </div>

      {/* Word Bank Chips */}
      <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3">
        {exercise.wordBank.map((word) => {
          const used = selectedWord === word;
          return (
            <button
              key={word}
              type="button"
              disabled={checked || used}
              onClick={() => {
                onSelectWord(word);
                speakEnglish(word, { gender: exercise.voiceGender ?? 'male' });
              }}
              className={`min-w-[82px] h-12 px-5 rounded-xl font-en text-base sm:text-lg font-semibold transition-all duration-150 ${
                used
                  ? 'bg-slate-200 border border-slate-200 text-transparent select-none cursor-default'
                  : 'bg-white border-2 border-slate-200 text-[#0F1E3A] shadow-xs hover:border-[#1768E5] hover:text-[#1768E5] active:scale-[0.97]'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
};
