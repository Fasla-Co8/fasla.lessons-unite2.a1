import React, { useEffect, useRef, useState } from 'react';
import { Check, Mic, MicOff, Volume2 } from 'lucide-react';
import { SpeakingExercise } from '../../types/curriculum';
import { MediaVideoCard } from '../MediaVideoCard';
import { normalizeEnglish, speakEnglish } from '../../utils/audio';

interface SpeakingStepProps {
  exercise: SpeakingExercise;
  spokenTranscript: string;
  checked: boolean;
  onTranscriptUpdate: (transcript: string, passed: boolean) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export const SpeakingStep: React.FC<SpeakingStepProps> = ({
  exercise,
  spokenTranscript,
  checked,
  onTranscriptUpdate,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const evaluateSpeech = (text: string): { passed: boolean; matched: string[]; missing: string[]; pct: number } => {
    const norm = normalizeEnglish(text);
    const words = norm ? norm.split(/\s+/) : [];
    const matched = exercise.acceptedKeywords.filter((kw) =>
      words.includes(kw.toLowerCase()) || norm.includes(kw.toLowerCase())
    );
    const missing = exercise.acceptedKeywords.filter((kw) => !matched.includes(kw));
    const pct = exercise.acceptedKeywords.length
      ? Math.round((matched.length / exercise.acceptedKeywords.length) * 100)
      : 100;

    // High precision threshold: require >= 80% of target keywords (or all except 1 if flexible name)
    const minRequired = exercise.flexibleNamePattern
      ? Math.max(2, exercise.acceptedKeywords.length - 1)
      : Math.ceil(exercise.acceptedKeywords.length * 0.8);

    return {
      passed: matched.length >= minRequired,
      matched,
      missing,
      pct,
    };
  };

  const startRecording = () => {
    if (checked) return;
    setMicError(null);

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicError('متصفحك لا يدعم التعرف التلقائي على الميكروفون. استخدم زر التدرّب الصوتي البديل أدناه.');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript + ' ';
        }
        const cleaned = combined.trim();
        const evalRes = evaluateSpeech(cleaned);
        onTranscriptUpdate(cleaned, evalRes.passed);
      };

      rec.onerror = () => {
        setIsListening(false);
        setMicError('تعذّر الوصول إلى الميكروفون. يمكنك استخدام زر التدرّب المسموع أدناه.');
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      setMicError('تعذّر تشغيل الميكروفون. يمكنك إكمال التمرين عبر التدرّب المسموع.');
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handlePracticeFallback = () => {
    speakEnglish(exercise.targetSpeechEn, { gender: 'male' });
    onTranscriptUpdate(exercise.targetSpeechEn, true);
  };

  const evalResult = evaluateSpeech(spokenTranscript);

  return (
    <div className="w-full max-w-[600px] mx-auto flex flex-col items-center">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E3A] text-center mb-5">
        {exercise.instructionAr}
      </h2>

      {/* Partner conversation prompt */}
      <MediaVideoCard
        imageSrc={exercise.imageSrc}
        speakerName={exercise.partnerName}
        audioText={exercise.partnerLineEn}
        voiceGender={exercise.voiceGender}
        autoPlay
        footerContent={
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">
              {exercise.partnerName} يقول لك:
            </p>
            <p dir="ltr" className="font-en text-lg font-bold text-[#0F1E3A]">
              {exercise.partnerLineEn}
            </p>
            <p className="text-sm text-slate-600">{exercise.partnerLineAr}</p>
          </div>
        }
      />

      {/* Target Speech Card */}
      <div className="w-full max-w-[540px] mt-5 p-5 rounded-2xl bg-white border-2 border-slate-200 text-center space-y-3">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => speakEnglish(exercise.targetSpeechEn, { gender: 'male' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF5FF] text-[#1768E5] text-xs font-bold hover:bg-[#E1EEFF] transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            <span>استمع للنطق النموذجي</span>
          </button>
        </div>

        <p dir="ltr" className="font-en text-xl sm:text-2xl font-bold text-[#0E3168]">
          {exercise.targetSpeechEn}
        </p>
        <p className="text-sm text-slate-600">{exercise.targetSpeechAr}</p>

        {/* Microphone Action */}
        <div className="pt-2 flex flex-col items-center gap-3">
          <button
            type="button"
            disabled={checked}
            onClick={isListening ? stopRecording : startRecording}
            className={`h-14 px-7 rounded-full font-bold text-white flex items-center gap-3 transition-all shadow-sm ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#1768E5] hover:bg-[#0E54C4]'
            } disabled:opacity-60`}
          >
            {isListening ? (
              <>
                <MicOff className="w-5 h-5" />
                <span>إيقاف التسجيل — جاري الاستماع...</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>اضغط وتحدّث بالإنجليزية</span>
              </>
            )}
          </button>

          {spokenTranscript && (
            <div
              className={`w-full p-3.5 rounded-xl border text-sm space-y-1.5 ${
                evalResult.passed
                  ? 'bg-emerald-50 border-[#12C474] text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <div className="flex items-center justify-center gap-2 font-en font-semibold" dir="ltr">
                {evalResult.passed && <Check className="w-4 h-4 text-[#12C474]" />}
                <span>&ldquo;{spokenTranscript}&rdquo;</span>
              </div>
              <p className="text-xs font-bold">
                دقة تطابق الكلمات: <span dir="ltr">{evalResult.pct}%</span>
                {!evalResult.passed && evalResult.missing.length > 0 && (
                  <span className="text-amber-800 mr-2">
                    (حاول نطق: {evalResult.missing.join(', ')})
                  </span>
                )}
              </p>
            </div>
          )}

          {micError && <p className="text-xs text-amber-700 max-w-md">{micError}</p>}

          {!checked && !evalResult.passed && (
            <button
              type="button"
              onClick={handlePracticeFallback}
              className="text-xs font-semibold text-slate-500 hover:text-[#1768E5] underline underline-offset-4 py-1"
            >
              لا يتوفر ميكروفون الآن؟ استمع ونفّذ التمرين شفهياً
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
