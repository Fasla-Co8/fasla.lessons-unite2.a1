import React, { useState } from 'react';
import { Bookmark, Layers, RotateCw, Volume2 } from 'lucide-react';
import { ALL_LESSONS, ALL_VOCAB } from '../data/curriculum';
import { speakEnglish } from '../utils/audio';

interface VocabularyVaultProps {
  bookmarkedIds: string[];
  completedLessonIds: string[];
  onToggleBookmark: (vocabId: string) => void;
}

export const VocabularyVault: React.FC<VocabularyVaultProps> = ({
  bookmarkedIds,
  completedLessonIds,
  onToggleBookmark,
}) => {
  const [filter, setFilter] = useState<'all' | 'saved'>('all');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const items = ALL_VOCAB.filter((item) => {
    if (filter === 'saved') return bookmarkedIds.includes(item.id);
    return true;
  });

  const activeCard = items[cardIndex] || items[0];

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0F1E3A]">بنك المفردات</h2>
          <p className="text-sm text-slate-600 mt-1">
            استمع للعبارات الأساسية من الفصل الثاني واحفظها للمراجعة السريعة
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setCardIndex(0);
              }}
              className={`px-3.5 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-white text-[#0E3168] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              جميع الكلمات ({ALL_VOCAB.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilter('saved');
                setCardIndex(0);
              }}
              className={`px-3.5 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === 'saved'
                  ? 'bg-white text-[#0E3168] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              المحفوظة ({bookmarkedIds.length})
            </button>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setFlashcardMode((prev) => !prev);
                setFlipped(false);
                setCardIndex(0);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0E3168] text-white text-sm font-bold hover:bg-[#1768E5] transition-colors whitespace-nowrap shrink-0"
            >
              <Layers className="w-4 h-4" />
              <span>{flashcardMode ? 'عرض القائمة' : 'مراجعة بالبطاقات'}</span>
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Bookmark className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-bold text-slate-700 mb-1">لا توجد مفردات محفوظة بعد</p>
          <p className="text-sm text-slate-500">
            اضغط على أيقونة الحفظ بجانب أي عبارة لإضافتها إلى مراجعتك الخاصة.
          </p>
        </div>
      ) : flashcardMode && activeCard ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-lg mx-auto text-center shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-6">
            <span>بطاقة {cardIndex + 1} من {items.length}</span>
            <button
              type="button"
              onClick={() =>
                speakEnglish(activeCard.en, {
                  rate: 0.75,
                  gender: activeCard.voiceGender ?? 'male',
                })
              }
              className="text-[#1768E5] font-semibold hover:underline"
            >
              نطق بطيء 0.75x
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[180px] rounded-2xl bg-[#F6F8FB] border border-slate-200 p-6 flex flex-col items-center justify-center gap-3 hover:border-[#1768E5]/50 transition-colors"
          >
            {!flipped ? (
              <>
                <p dir="ltr" className="font-en text-2xl sm:text-3xl font-extrabold text-[#0F1E3A]">
                  {activeCard.en}
                </p>
                {activeCard.phonetic && (
                  <p className="text-xs text-slate-500">النطق التقريبي: {activeCard.phonetic}</p>
                )}
                <span className="text-xs text-[#1768E5] font-semibold inline-flex items-center gap-1 mt-2">
                  <RotateCw className="w-3.5 h-3.5" />
                  اضغط لإظهار المعنى بالعربية
                </span>
              </>
            ) : (
              <>
                <p className="text-2xl font-extrabold text-[#0E3168]">{activeCard.ar}</p>
                <p dir="ltr" className="font-en text-base text-slate-500">
                  {activeCard.en}
                </p>
              </>
            )}
          </button>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + items.length) % items.length);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              السابق
            </button>

            <button
              type="button"
              onClick={() =>
                speakEnglish(activeCard.en, {
                  gender: activeCard.voiceGender ?? 'male',
                })
              }
              className="w-11 h-11 rounded-full bg-[#1768E5] text-white flex items-center justify-center hover:bg-[#0E54C4]"
              aria-label="استماع"
            >
              <Volume2 className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % items.length);
              }}
              className="px-4 py-2 rounded-xl bg-[#0E3168] text-white text-sm font-bold hover:bg-[#1768E5]"
            >
              التالي
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {items.map((item) => {
            const lesson = ALL_LESSONS.find((l) => l.id === item.lessonId);
            const isSaved = bookmarkedIds.includes(item.id);
            const learned = completedLessonIds.includes(item.lessonId);

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{lesson?.titleAr}</span>
                    {learned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0B8F52] font-semibold">تمت دراسته</span>
                      </>
                    )}
                  </div>
                  <p dir="ltr" className="font-en text-lg font-bold text-[#0F1E3A] text-left truncate">
                    {item.en}
                  </p>
                  <p className="text-sm text-slate-600">{item.ar}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(item.en, {
                        gender: item.voiceGender ?? 'male',
                      })
                    }
                    className="w-10 h-10 rounded-full bg-[#EEF5FF] text-[#1768E5] hover:bg-[#DCEBFF] flex items-center justify-center transition-colors"
                    aria-label={`استماع إلى ${item.en}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(item.id)}
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                      isSaved
                        ? 'bg-[#1768E5] border-[#1768E5] text-white'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-[#1768E5]'
                    }`}
                    aria-label={isSaved ? 'إزالة من المحفوظات' : 'حفظ'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
