import { useEffect, useState } from 'react';
import { UNITS } from './data/curriculum';
import { Lesson, UserProgress } from './types/curriculum';
import { UnitPathDashboard } from './components/UnitPathDashboard';
import { LessonRunner } from './components/LessonRunner';
import { VocabularyVault } from './components/VocabularyVault';
import { LoginGate } from './components/LoginGate';

const STORAGE_KEY = 'fasla_unit2_progress_v1';
const AUTH_STORAGE_KEY = 'fasla_authenticated_v2';

function createInitialProgress(learnerName = ''): UserProgress {
  return {
    learnerName,
    stars: 0,
    streakDays: [false, false, false, false, false, false, false],
    lastStudyDate: null,
    bookmarkedVocabIds: [],
    lessons: {},
  };
}

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as UserProgress;
    if (!parsed || typeof parsed !== 'object' || !parsed.lessons) {
      return createInitialProgress();
    }
    return parsed;
  } catch {
    return createInitialProgress();
  }
}

function loadAuthStatus(): boolean {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => loadAuthStatus());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<'path' | 'vocab'>('path');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [logoError, setLogoError] = useState(false);

  const unit = UNITS[0]; // الفصل 2: التواصل اليومي فقط

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, isAuthenticated ? 'true' : 'false');
    } catch {
      // Ignore storage quota errors
    }
  }, [isAuthenticated]);

  const handleLogin = (learnerName: string) => {
    setProgress((prev) => {
      if (prev.learnerName && prev.learnerName !== learnerName) {
        return createInitialProgress(learnerName);
      }
      return {
        ...prev,
        learnerName,
      };
    });
    setIsAuthenticated(true);
    setActiveTab('path');
    setActiveLesson(null);
  };

  const handleLogout = () => {
    setActiveLesson(null);
    setIsAuthenticated(false);
  };

  const handleToggleBookmark = (vocabId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedVocabIds.includes(vocabId);
      return {
        ...prev,
        bookmarkedVocabIds: exists
          ? prev.bookmarkedVocabIds.filter((id) => id !== vocabId)
          : [...prev.bookmarkedVocabIds, vocabId],
      };
    });
  };

  const handleCompleteLesson = (
    lessonId: string,
    scorePct: number,
    starsEarned: number
  ): boolean => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const jsDay = new Date().getDay();
    const arabicDayIndex = (jsDay + 1) % 7;

    let updatedToday = false;
    setProgress((prev) => {
      const prevLesson = prev.lessons[lessonId];
      const bestScore = prevLesson ? Math.max(prevLesson.bestScore, scorePct) : scorePct;
      const newStars = prevLesson?.completed ? prev.stars : prev.stars + starsEarned;

      const nextStreak = [...prev.streakDays];
      if (!nextStreak[arabicDayIndex]) {
        nextStreak[arabicDayIndex] = true;
        updatedToday = true;
      }

      return {
        ...prev,
        stars: newStars,
        streakDays: nextStreak,
        lastStudyDate: todayStr,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            completed: true,
            bestScore,
            starsEarned: prevLesson ? Math.max(prevLesson.starsEarned, starsEarned) : starsEarned,
            lastCompletedAt: todayStr,
          },
        },
      };
    });

    return updatedToday;
  };

  const handleStartNextLesson = () => {
    const next =
      unit.lessons.find((l) => !progress.lessons[l.id]?.completed) || unit.lessons[0];
    setActiveLesson(next);
  };

  const handleResetProgress = () => {
    setProgress(createInitialProgress(progress.learnerName));
  };

  if (!isAuthenticated) {
    return <LoginGate onLogin={handleLogin} />;
  }

  if (activeLesson) {
    return (
      <LessonRunner
        lesson={activeLesson}
        progress={progress}
        onToggleBookmark={handleToggleBookmark}
        onCompleteLesson={handleCompleteLesson}
        onExit={() => setActiveLesson(null)}
      />
    );
  }

  const completedLessonIds = Object.keys(progress.lessons).filter(
    (id) => progress.lessons[id]?.completed
  );

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('path')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none"
          >
            {!logoError ? (
              <img
                src="/assets/aistudio/Gemini_Generated_Image_446vc9446vc9446v_45811952.jpg"
                alt="Fasla"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-9 h-9 rounded-xl object-cover shadow-xs"
              />
            ) : (
              <span className="w-9 h-9 rounded-xl bg-[#0E3168] text-white font-en font-extrabold flex items-center justify-center">
                F
              </span>
            )}
            <span className="font-en text-xl font-extrabold tracking-tight text-[#0E3168]">
              Fasla
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('path')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'path'
                  ? 'border-[#1768E5] text-[#0E3168]'
                  : 'border-transparent hover:text-[#0E3168]'
              }`}
            >
              المسار التعليمي
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vocab')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'vocab'
                  ? 'border-[#1768E5] text-[#0E3168]'
                  : 'border-transparent hover:text-[#0E3168]'
              }`}
            >
              المفردات
            </button>

            <button
              type="button"
              onClick={() => setActiveLesson(unit.lessons[5])}
              className="py-1 border-b-2 border-transparent hover:text-[#0E3168] transition-colors whitespace-nowrap shrink-0"
            >
              الكتابة والتحدّث
            </button>

            <button
              type="button"
              onClick={() => setActiveLesson(unit.lessons[6])}
              className="py-1 border-b-2 border-transparent hover:text-[#0E3168] transition-colors whitespace-nowrap shrink-0"
            >
              اختبار الإنجاز
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleStartNextLesson}
              className="h-10 px-5 rounded-full bg-[#1768E5] hover:bg-[#0E54C4] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              {completedLessonIds.length === 0 ? 'ابدأ الدرس الأول' : 'تابع التعلّم'}
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('path')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
              activeTab === 'path' ? 'bg-[#EEF5FF] text-[#1768E5]' : 'text-slate-600'
            }`}
          >
            المسار التعليمي
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vocab')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
              activeTab === 'vocab' ? 'bg-[#EEF5FF] text-[#1768E5]' : 'text-slate-600'
            }`}
          >
            المفردات ({progress.bookmarkedVocabIds.length})
          </button>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'path' ? (
          <UnitPathDashboard
            progress={progress}
            onStartLesson={(lesson) => setActiveLesson(lesson)}
            onUpdateName={(name) =>
              setProgress((prev) => ({ ...prev, learnerName: name }))
            }
            onResetProgress={handleResetProgress}
            onLogout={handleLogout}
          />
        ) : (
          <VocabularyVault
            bookmarkedIds={progress.bookmarkedVocabIds}
            completedLessonIds={completedLessonIds}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
      </main>

      <footer className="py-6 text-center text-xs text-slate-500 border-t border-slate-200/70 bg-white">
        <span>منصة Fasla لتعلّم اللغة الإنجليزية</span>
        <span aria-hidden="true" className="mx-2">
          ·
        </span>
        <span>الفصل الثاني: التواصل اليومي (A1 مبتدئ)</span>
      </footer>
    </div>
  );
}
