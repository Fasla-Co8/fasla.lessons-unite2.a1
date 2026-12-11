export type ExerciseType =
  | 'video_intro'
  | 'photo_choice'
  | 'fill_blank'
  | 'matching'
  | 'listening_type'
  | 'writing_exercise'
  | 'speaking_exercise';

export type VoiceGender = 'male' | 'female';

export interface VocabItem {
  id: string;
  en: string;
  ar: string;
  phonetic?: string;
  example?: string;
  lessonId: string;
  voiceGender?: VoiceGender;
}

export interface VideoIntroExercise {
  id: string;
  type: 'video_intro';
  instructionAr: string;
  speakerName: string;
  speakerCity: string;
  imageSrc: string;
  phraseEn: string;
  phraseAr: string;
  grammarTipAr: string;
  vocabId?: string;
  voiceGender: VoiceGender;
}

export interface PhotoChoiceOption {
  id: string;
  labelEn: string;
  labelAr?: string;
  imageSrc?: string;
  audioText?: string;
  voiceGender?: VoiceGender;
  isCorrect: boolean;
}

export interface PhotoChoiceExercise {
  id: string;
  type: 'photo_choice';
  instructionAr: string;
  promptEn?: string;
  promptAr?: string;
  speakerName?: string;
  imageSrc?: string;
  audioText?: string;
  voiceGender?: VoiceGender;
  options: PhotoChoiceOption[];
  explanationAr: string;
  highlightPhraseEn?: string;
  highlightPhraseAr?: string;
}

export interface FillBlankExercise {
  id: string;
  type: 'fill_blank';
  instructionAr: string;
  imageSrc?: string;
  speakerName?: string;
  audioText: string;
  voiceGender?: VoiceGender;
  beforeBlank: string;
  afterBlank: string;
  correctWord: string;
  wordBank: string[];
  explanationAr: string;
  highlightPhraseEn: string;
  highlightPhraseAr: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
  audioFull: string;
  voiceGender?: VoiceGender;
}

export interface MatchingExercise {
  id: string;
  type: 'matching';
  instructionAr: string;
  pairs: MatchingPair[];
  explanationAr: string;
}

export interface ListeningTypeExercise {
  id: string;
  type: 'listening_type';
  instructionAr: string;
  audioText: string;
  voiceGender?: VoiceGender;
  translationAr: string;
  mode: 'type' | 'tiles';
  acceptedAnswers: string[];
  wordTiles?: string[];
  hintAr: string;
  explanationAr: string;
}

export interface WritingExercise {
  id: string;
  type: 'writing_exercise';
  instructionAr: string;
  mode: 'fix' | 'guided';
  promptAr: string;
  brokenSentence?: string;
  acceptedAnswers?: string[];
  modelAnswerEn: string;
  modelAnswerAr: string;
  rubricKeywords?: {
    id: string;
    labelAr: string;
    patterns: string[];
  }[];
  explanationAr: string;
}

export interface SpeakingExercise {
  id: string;
  type: 'speaking_exercise';
  instructionAr: string;
  partnerName: string;
  imageSrc: string;
  partnerLineEn: string;
  partnerLineAr: string;
  voiceGender: VoiceGender;
  targetSpeechEn: string;
  targetSpeechAr: string;
  acceptedKeywords: string[];
  flexibleNamePattern?: boolean;
  explanationAr: string;
}

export type Exercise =
  | VideoIntroExercise
  | PhotoChoiceExercise
  | FillBlankExercise
  | MatchingExercise
  | ListeningTypeExercise
  | WritingExercise
  | SpeakingExercise;

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  emoji: string;
  titleAr: string;
  subtitleAr: string;
  categoryLabelAr: string;
  durationMin: number;
  thumbnailSrc: string;
  starsReward: number;
  isAchievementTest?: boolean;
  exercises: Exercise[];
  vocab: VocabItem[];
}

export interface Unit {
  id: string;
  order: number;
  titleAr: string;
  subtitleAr: string;
  levelLabel: string;
  emoji: string;
  lessons: Lesson[];
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number; // 0..100
  starsEarned: number;
  lastCompletedAt?: string;
}

export interface UserProgress {
  learnerName: string;
  stars: number;
  streakDays: boolean[]; // 7 days: Sat..Fri [0..6]
  lastStudyDate: string | null;
  bookmarkedVocabIds: string[];
  lessons: Record<string, LessonProgress>;
}
