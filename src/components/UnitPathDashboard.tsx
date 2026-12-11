import React, { useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  Edit3,
  ListChecks,
  Mic,
  PenLine,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react';
import { Lesson, Unit, UserProgress } from '../types/curriculum';
import { UNITS } from '../data/curriculum';
import { UnitReportCard } from './UnitReportCard';

interface UnitPathDashboardProps {
  progress: UserProgress;
  onStartLesson: (lesson: Lesson) => void;
  onUpdateName: (name: string) => void;
  onResetProgress: () => void;
  onLogout: () => void;
}

export const UnitPathDashboard: React.FC<UnitPathDashboardProps> = ({
  progress,
  onStartLesson,
  onUpdateName,
  onResetProgress,
  onLogout,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(progress.learnerName);
  const [showSyllabusInfo, setShowSyllabusInfo] = useState(false);

  const activeUnit: Unit = UNITS[0];
  const lessons = activeUnit.lessons;

  const completedCount = lessons.filter(
    (l) => progress.lessons[l.id]?.completed
  ).length;
  const unitPct = Math.round((completedCount / lessons.length) * 100);

  const nextLessonId =
    lessons.find((l) => !progress.lessons[l.id]?.completed)?.id ||
    lessons[lessons.length - 1].id;

  const saveName = () => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onUpdateName(trimmed);
    } else {
      setDraftName(progress.learnerName);
    }
    setEditingName(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Level Selector Bar */}
      <div className="mb-6 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setShowSyllabusInfo((s) => !s)}
          className="w-full max-w-[760px] h-14 px-5 rounded-2xl bg-white border border-slate-200 hover:border-[#1768E5]/50 transition-colors flex items-center justify-between shadow-xs"
        >
          <div className="flex items-center gap-3">
            <ListChecks className="w-5 h-5 text-[#0E3168]" />
            <span className="font-bold text-[#0F1E3A] text-base">
              <span className="font-en font-extrabold ml-1.5">A1</span>
              مبتدئ — اللغة الإنجليزية
            </span>
          </div>
          <span className="text-xs font-semibold text-[#1768E5]">
            {showSyllabusInfo ? 'إخفاء التفاصيل' : 'خطة الفصل'}
          </span>
        </button>

        {showSyllabusInfo && (
          <div className="w-full max-w-[760px] mt-2.5 p-5 rounded-2xl bg-white border border-slate-200 text-sm text-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="font-bold text-[#0E3168] mb-1">مهارات الفهم</p>
              <p className="text-slate-600">فيديو ناطق بصوت متطابق، سرعة مزدوجة، وربط بصري بالصور.</p>
            </div>
            <div>
              <p className="font-bold text-[#0E3168] mb-1">تمارين دقيقة</p>
              <p className="text-slate-600">توصيل البطاقات، إكمال الفراغات، اختيار الإجابة، وإملاء دقيق.</p>
            </div>
            <div>
              <p className="font-bold text-[#0E3168] mb-1">الإنتاج والتقييم</p>
              <p className="text-slate-600">تطوير الكتابة الحرّة، النطق بالميكروفون، واختبار الإنجاز.</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Unit Card */}
      <div className="w-full max-w-[760px] mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F1E3A]">
              {activeUnit.titleAr}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 mt-1">
              <span>{activeUnit.levelLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {completedCount} من {lessons.length} دروس مكتملة
              </span>
              <span aria-hidden="true">·</span>
              {editingName ? (
                <span className="inline-flex items-center gap-1.5">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveName();
                    }}
                    className="px-2 py-0.5 border border-[#1768E5] rounded text-slate-900 text-xs w-28 focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={saveName}
                    className="text-xs font-bold text-[#1768E5]"
                  >
                    حفظ
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(progress.learnerName);
                    setEditingName(true);
                  }}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-[#1768E5] transition-colors"
                >
                  <span>المتعلّم: {progress.learnerName}</span>
                  <Edit3 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm font-bold tabular-nums shrink-0">
            <div className="flex items-center gap-1.5 text-[#0F1E3A]">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span>{progress.stars}</span>
            </div>
          </div>
        </div>

        {/* Unit Progress Bar */}
        <div className="mb-8">
          <div className="w-full h-3.5 bg-slate-200 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-[#12C474] rounded-full transition-all duration-500"
              style={{ width: `${unitPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1.5 text-xs font-bold text-slate-500 tabular-nums">
            <span>تقدّم الفصل الثاني</span>
            <span className={unitPct > 0 ? 'text-[#0B8F52]' : 'text-slate-500'} dir="ltr">
              {unitPct}%
            </span>
          </div>
        </div>

        {/* Vertical Connected Lesson Path (7 Lessons) */}
        <div className="space-y-3">
          {lessons.map((lesson, idx) => {
            const lessonProg = progress.lessons[lesson.id];
            const isCompleted = Boolean(lessonProg?.completed);
            const isCurrent = lesson.id === nextLessonId;
            const isLast = idx === lessons.length - 1;

            return (
              <div key={lesson.id} className="relative">
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`hidden sm:block absolute right-[47px] top-[76px] bottom-[-18px] w-[3px] z-0 ${
                      isCompleted ? 'bg-[#12C474]' : 'bg-slate-200'
                    }`}
                  />
                )}

                <button
                  type="button"
                  onClick={() => onStartLesson(lesson)}
                  className={`relative z-10 w-full rounded-2xl p-4 sm:p-5 text-right transition-all duration-150 flex items-center justify-between gap-4 border ${
                    isCurrent
                      ? 'bg-[#F4F8FD] border-[#1768E5]/40 shadow-xs hover:border-[#1768E5]'
                      : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                    <div className="relative shrink-0">
                      <div
                        className={`w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full p-1 transition-colors ${
                          isCompleted
                            ? 'ring-[3px] ring-[#12C474] bg-white'
                            : isCurrent
                            ? 'ring-[3px] ring-[#1768E5] bg-white'
                            : 'ring-2 ring-slate-200 bg-white'
                        }`}
                      >
                        <img
                          src={lesson.thumbnailSrc}
                          alt={lesson.titleAr}
                          referrerPolicy="no-referrer"
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>

                      {isCompleted && (
                        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#12C474] text-white border-2 border-white flex items-center justify-center shadow-xs">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}

                      {!isCompleted && lesson.isAchievementTest && (
                        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#0E3168] text-white border-2 border-white flex items-center justify-center shadow-xs">
                          <Award className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#1768E5] tabular-nums">
                          الدرس {lesson.order}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-xs text-slate-500">{lesson.categoryLabelAr}</span>
                      </div>

                      <h2 className="text-lg sm:text-xl font-extrabold text-[#0F1E3A] flex items-center gap-2">
                        <span>{lesson.titleAr}</span>
                        {lesson.titleAr.includes('الكتابة') && (
                          <PenLine className="w-4 h-4 text-[#1768E5]" />
                        )}
                        {lesson.titleAr.includes('التحدّث') && !lesson.titleAr.includes('الكتابة') && (
                          <Mic className="w-4 h-4 text-[#1768E5]" />
                        )}
                      </h2>

                      <p className="text-sm text-slate-600 line-clamp-1">{lesson.subtitleAr}</p>

                      <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums pt-0.5">
                        <span>{lesson.durationMin} دقائق</span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.exercises.length} تمارين</span>
                        {isCompleted && lessonProg && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#0B8F52] font-bold">
                              النتيجة {lessonProg.bestScore}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <span
                      className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                        isCurrent
                          ? 'bg-[#1768E5] text-white'
                          : isCompleted
                          ? 'bg-emerald-50 text-[#0B8F52]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>مراجعة</span>
                        </>
                      ) : isCurrent ? (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>ابدأ الآن</span>
                        </>
                      ) : (
                        <span>تعلّم</span>
                      )}
                    </span>
                    <ChevronLeft className="w-5 h-5 text-slate-400 sm:hidden" />
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Unit Footer Controls */}
        <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            {completedCount < lessons.length
              ? 'أكمل الدروس السبعة لإظهار تقرير الدرجات الكامل وإرسال نتيجتك.'
              : 'تم إكمال جميع دروس الفصل الثاني بنجاح.'}
          </span>
          <div className="flex items-center gap-4">
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="text-slate-500 hover:text-rose-600 font-semibold transition-colors"
              >
                إعادة ضبط التقدّم
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="text-slate-500 hover:text-[#0E3168] font-semibold transition-colors"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>

      {/* End-of-Unit Full Report Card */}
      {completedCount === lessons.length && (
        <div className="mt-6">
          <UnitReportCard unit={activeUnit} progress={progress} />
        </div>
      )}
    </div>
  );
};
