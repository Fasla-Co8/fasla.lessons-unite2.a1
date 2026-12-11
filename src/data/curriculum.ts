import { Lesson, Unit, VocabItem } from '../types/curriculum';
import { UNIT_2_LESSONS } from './unit2';

export const UNITS: Unit[] = [
  {
    id: 'unit-2',
    order: 2,
    emoji: '',
    titleAr: 'الفصل 2: التواصل اليومي',
    subtitleAr: 'كيف حالك، الإشارة للآخرين، بدء حديث، تطوير الكتابة والتحدّث',
    levelLabel: 'A1 مبتدئ',
    lessons: UNIT_2_LESSONS,
  },
];

export const ALL_LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);
export const ALL_VOCAB: VocabItem[] = ALL_LESSONS.flatMap((l) => l.vocab);
