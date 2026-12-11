import { Lesson, UserProgress, VoiceGender } from '../types/curriculum';

// Web Speech API + Web Audio feedback utilities + WhatsApp Report Builder

let activeUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

const MALE_VOICE_HINTS = [
  'male',
  'david',
  'mark',
  'george',
  'daniel',
  'alex',
  'fred',
  'arthur',
  'guy',
  'ryan',
  'christopher',
  'eric',
  'steffan',
  'andrew',
  'brian',
  'thomas',
  'oliver',
  'james',
  'aaron',
  'rishi',
  'william',
  'liam',
  'connor',
  'mitchell',
  'sam',
  'davis',
  'tony',
  'jason',
  'brandon',
  'jacob',
  'benjamin',
  'roger',
  'eddy',
  'reed',
  'rocko',
  'prabhat',
  'wayne',
  'albert',
  'ralph',
];

const FEMALE_VOICE_HINTS = [
  'female',
  'google us english',
  'zira',
  'hazel',
  'susan',
  'libby',
  'sonia',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'tessa',
  'jenny',
  'aria',
  'ava',
  'emma',
  'serena',
  'kate',
  'allison',
  'fiona',
  'nicky',
  'michelle',
  'ana',
  'clara',
  'natasha',
  'maisie',
  'emily',
  'molly',
  'ashley',
  'cora',
  'elizabeth',
  'jane',
  'nancy',
  'sara',
  'shelley',
  'sandy',
  'flo',
  'kathy',
  'neerja',
];

function pickVoiceForGender(
  voices: SpeechSynthesisVoice[],
  gender: VoiceGender
): { voice: SpeechSynthesisVoice | undefined; matchedGender: boolean } {
  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  const targetHints = gender === 'male' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;
  const oppositeHints = gender === 'male' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;

  const exactMatch = pool.find((v) => {
    const lower = v.name.toLowerCase();
    return targetHints.some((hint) => lower.includes(hint)) &&
      !oppositeHints.some((hint) => lower.includes(hint));
  });
  if (exactMatch) {
    return { voice: exactMatch, matchedGender: true };
  }

  // Fallback: avoid picking an explicit opposite-gender voice if a neutral one exists
  const nonOpposite = pool.find((v) => {
    const lower = v.name.toLowerCase();
    return !oppositeHints.some((hint) => lower.includes(hint));
  });

  return {
    voice: nonOpposite || pool[0],
    matchedGender: false,
  };
}

export function speakEnglish(
  text: string,
  options?: {
    rate?: number;
    gender?: VoiceGender;
    onStart?: () => void;
    onEnd?: () => void;
    onProgress?: (pct: number) => void;
  }
): () => void {
  const rate = options?.rate ?? 1;
  const gender: VoiceGender = options?.gender ?? 'male';
  const cleanText = text.trim();
  if (!cleanText) return () => {};

  let progressTimer: ReturnType<typeof setInterval> | null = null;
  let stopped = false;

  const stop = () => {
    stopped = true;
    if (progressTimer !== null) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    activeUtterance = null;
  };

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const voiceList = voices.length > 0 ? voices : cachedVoices;
    const { voice, matchedGender } = pickVoiceForGender(voiceList, gender);

    if (voice) {
      utterance.voice = voice;
    }

    // Apply subtle natural pitch differentiation based on gender
    if (gender === 'male') {
      utterance.pitch = matchedGender ? 0.94 : 0.78;
    } else {
      utterance.pitch = matchedGender ? 1.06 : 1.18;
    }

    const estimatedMs = Math.max(1200, (cleanText.split(/\s+/).length * 460) / rate);
    const startTime = Date.now();

    utterance.onstart = () => {
      if (stopped) return;
      options?.onStart?.();
      progressTimer = setInterval(() => {
        if (stopped) return;
        const elapsed = Date.now() - startTime;
        const pct = Math.min(96, Math.round((elapsed / estimatedMs) * 100));
        options?.onProgress?.(pct);
      }, 60);
    };

    utterance.onend = () => {
      if (progressTimer !== null) {
        clearInterval(progressTimer);
        progressTimer = null;
      }
      if (!stopped) {
        options?.onProgress?.(100);
        options?.onEnd?.();
      }
      activeUtterance = null;
    };

    utterance.onerror = () => {
      if (progressTimer !== null) {
        clearInterval(progressTimer);
        progressTimer = null;
      }
      if (!stopped) {
        options?.onEnd?.();
      }
      activeUtterance = null;
    };

    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);

    const safetyTimeout = window.setTimeout(() => {
      if (!stopped && activeUtterance === utterance) {
        if (progressTimer !== null) {
          clearInterval(progressTimer);
          progressTimer = null;
        }
        options?.onProgress?.(100);
        options?.onEnd?.();
        activeUtterance = null;
      }
    }, estimatedMs + 1600);

    return () => {
      window.clearTimeout(safetyTimeout);
      stop();
    };
  }

  // Fallback simulated timing if speechSynthesis is unavailable
  options?.onStart?.();
  const simDuration = 1600 / rate;
  const start = Date.now();
  progressTimer = setInterval(() => {
    if (stopped) return;
    const pct = Math.min(100, Math.round(((Date.now() - start) / simDuration) * 100));
    options?.onProgress?.(pct);
    if (pct >= 100) {
      if (progressTimer !== null) clearInterval(progressTimer);
      options?.onEnd?.();
    }
  }, 50);

  return stop;
}

export function playFeedbackTone(kind: 'success' | 'error' | 'complete', muted = false) {
  if (muted || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (
      freq: number,
      startOffset: number,
      duration: number,
      type: OscillatorType = 'sine',
      gainVal = 0.08
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    if (kind === 'success') {
      playNote(523.25, 0, 0.14, 'triangle', 0.09);
      playNote(659.25, 0.08, 0.22, 'triangle', 0.09);
    } else if (kind === 'error') {
      playNote(240, 0, 0.16, 'sine', 0.07);
      playNote(196, 0.1, 0.2, 'sine', 0.07);
    } else if (kind === 'complete') {
      playNote(523.25, 0, 0.16, 'triangle', 0.08);
      playNote(659.25, 0.1, 0.16, 'triangle', 0.08);
      playNote(783.99, 0.2, 0.24, 'triangle', 0.09);
      playNote(1046.5, 0.32, 0.38, 'triangle', 0.1);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore audio context restriction errors
  }
}

export function normalizeEnglish(str: string): string {
  return str
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bim\b/g, 'i am')
    .replace(/\bname's\b/g, 'name is')
    .replace(/\bwhat's\b/g, 'what is')
    .replace(/\bwhats\b/g, 'what is')
    .replace(/\bhow's\b/g, 'how is')
    .replace(/\bhows\b/g, 'how is')
    .replace(/\bshe's\b/g, 'she is')
    .replace(/\bshes\b/g, 'she is')
    .replace(/\bhe's\b/g, 'he is')
    .replace(/\bhes\b/g, 'he is')
    .replace(/\bit's\b/g, 'it is')
    .replace(/\bthey're\b/g, 'they are')
    .replace(/\btheyre\b/g, 'they are')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface StrictCheckResult {
  passed: boolean;
  reasonAr?: string;
  warningAr?: string;
}

const PROPER_CAPITAL_WORDS = ['Egypt', 'Omar', 'English', 'Lisa', 'Noah', 'Emma'];

/**
 * Checks writing/dictation answers: passes whenever the words/grammar match,
 * and returns a gentle Arabic reminder (warningAr) for any missing commas,
 * punctuation, apostrophes, or capital letters.
 */
export function evaluateStrictAnswer(
  userInput: string,
  acceptedAnswers: string[],
  options?: { requireCapitalStart?: boolean; requireEndPunctuation?: boolean }
): StrictCheckResult {
  const trimmed = userInput.trim();
  if (!trimmed) {
    return { passed: false, reasonAr: 'لم تقم بكتابة أي إجابة.' };
  }

  const normalizedApostrophe = trimmed.replace(/[’']/g, "'");
  const normUser = normalizeEnglish(trimmed);
  const matchesWords = acceptedAnswers.some((acc) => normalizeEnglish(acc) === normUser);

  if (!matchesWords) {
    return {
      passed: false,
      reasonAr: 'توجد كلمة ناقصة أو خطأ إملائي. راجع الإجابة النموذجية بدقة.',
    };
  }

  const primary = acceptedAnswers[0] || '';
  const missingTips: string[] = [];

  if (options?.requireCapitalStart && !/^[A-Z]/.test(trimmed)) {
    missingTips.push('البدء بحرف كبير (Capital)');
  }

  if (options?.requireEndPunctuation) {
    const expectsQuestionEnd = primary.trim().endsWith('?');
    if (!/[.!?]$/.test(trimmed)) {
      missingTips.push(
        expectsQuestionEnd
          ? 'وضع علامة استفهام (?) في النهاية'
          : 'وضع نقطة (.) أو علامة تعجب (!) في النهاية'
      );
    } else if (expectsQuestionEnd && !trimmed.endsWith('?')) {
      missingTips.push('استخدام علامة الاستفهام (?) في نهاية السؤال');
    } else if (!expectsQuestionEnd && trimmed.endsWith('?')) {
      missingTips.push('استخدام نقطة (.) بدل علامة الاستفهام لأنها جملة خبرية');
    }

    if (/\?\s+[A-Z]/.test(primary) && !trimmed.includes('?')) {
      missingTips.push('وضع علامة استفهام (?) بعد السؤال الأول');
    }
  }

  if (primary.includes(',') && !trimmed.includes(',') && !trimmed.includes('!') && !trimmed.includes('.')) {
    missingTips.push('إضافة الفاصلة (,) في موضعها');
  } else if (primary.includes(',') && !trimmed.includes(',')) {
    missingTips.push('إضافة الفاصلة (,)');
  }

  if (/\b(im|hes|shes|hows|whats|theyre)\b/i.test(normalizedApostrophe)) {
    missingTips.push("وضع الفاصلة العليا (') في الاختصارات مثل I'm أو He's");
  }

  if (/\bi\b|\bi'm\b/.test(normalizedApostrophe)) {
    missingTips.push('كتابة ضمير (I) بحرف كبير');
  }

  const missingProper: string[] = [];
  for (const proper of PROPER_CAPITAL_WORDS) {
    const lowerProper = proper.toLowerCase();
    if (new RegExp(`\\b${lowerProper}\\b`, 'i').test(primary)) {
      if (!new RegExp(`\\b${proper}\\b`).test(trimmed)) {
        missingProper.push(proper);
      }
    }
  }
  if (missingProper.length > 0) {
    missingTips.push(`تكبير الحرف الأول في (${missingProper.join('، ')})`);
  }

  return {
    passed: true,
    warningAr:
      missingTips.length > 0
        ? `تنبيه علامات الترقيم: ينقصك ${missingTips.join('، ')}.`
        : undefined,
  };
}

/**
 * Checks formatting/punctuation tips for guided paragraph writing without failing the submission.
 */
export function evaluateGuidedWritingFormatting(userInput: string): string | undefined {
  const trimmed = userInput.trim();
  const normalizedApostrophe = trimmed.replace(/[’']/g, "'");
  const tips: string[] = [];

  if (!/^[A-Z]/.test(trimmed)) {
    tips.push('البدء بحرف كبير');
  }
  if (!/[.!?]$/.test(trimmed)) {
    tips.push('وضع نقطة (.) أو علامة ترقيم في النهاية');
  }
  if (/\b(im|hes|shes)\b/i.test(normalizedApostrophe)) {
    tips.push("استخدام الفاصلة العليا (') في الاختصارات");
  }
  if (/\bi\b|\bi'm\b/.test(normalizedApostrophe)) {
    tips.push('كتابة (I) بحرف كبير');
  }

  const missingProper: string[] = [];
  for (const proper of PROPER_CAPITAL_WORDS) {
    const lowerProper = proper.toLowerCase();
    if (new RegExp(`\\b${lowerProper}\\b`, 'i').test(trimmed)) {
      if (!new RegExp(`\\b${proper}\\b`).test(trimmed)) {
        missingProper.push(proper);
      }
    }
  }
  if (missingProper.length > 0) {
    tips.push(`تكبير الحرف الأول في (${missingProper.join('، ')})`);
  }

  return tips.length > 0
    ? `تنبيه علامات الترقيم: ينقصك ${tips.join('، ')}.`
    : undefined;
}

/**
 * Matches writing rubric keywords using whole-word/phrase boundaries so e.g. "hi" does not match "this".
 */
export function matchesRubricPatterns(text: string, patterns: string[]): boolean {
  const trimmed = text.trim();
  if (patterns.length === 1 && patterns[0] === '.') {
    return /^[A-Z]/.test(trimmed) && /[.!?]$/.test(trimmed);
  }
  const normalized = trimmed.replace(/[’']/g, "'").toLowerCase();
  return patterns.some((p) => {
    const escaped = p.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9'])${escaped}(?:$|[^a-z0-9'])`, 'i').test(normalized);
  });
}

export const TARGET_REPORT_PHONE = '201201847164';

export function buildReportMessage(
  progress: UserProgress,
  unitTitleAr: string,
  lessons: Lesson[]
): string {
  const lines = lessons.map((lesson) => {
    const lp = progress.lessons[lesson.id];
    const score = lp?.completed ? `${lp.bestScore}%` : 'لم يكتمل';
    return `${lesson.order}. ${lesson.titleAr}: ${score}`;
  });

  const completedScores = lessons
    .map((l) => progress.lessons[l.id])
    .filter((lp) => lp?.completed)
    .map((lp) => lp.bestScore);

  const avg =
    completedScores.length > 0
      ? Math.round(completedScores.reduce((a, b) => a + b, 0) / completedScores.length)
      : 0;

  return [
    'تقرير إنجاز الطالب — منصة Fasla',
    `الاسم: ${progress.learnerName}`,
    `الوحدة: ${unitTitleAr}`,
    '------------------------',
    'درجات الدروس:',
    ...lines,
    '------------------------',
    `المعدل العام للوحدة: ${avg}%`,
    `إجمالي النجوم: ${progress.stars}`,
  ].join('\n');
}

export function buildReportUrl(
  progress: UserProgress,
  unitTitleAr: string,
  lessons: Lesson[]
): string {
  const msg = buildReportMessage(progress, unitTitleAr, lessons);
  return `https://wa.me/${TARGET_REPORT_PHONE}?text=${encodeURIComponent(msg)}`;
}
