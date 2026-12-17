import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  GraduationCap,
  BookOpen,
  HelpCircle,
  MessageSquare,
  Globe2,
  Award,
  CheckCircle2,
  Sparkles,
  Loader2,
  ChevronLeft,
  RotateCcw,
} from 'lucide-react';
import { Language, LessonData, UserProgress } from '../../types/teacher';
import { LANGUAGES, STAGES, getFallbackLesson } from '../../data/teacherCurriculum';
import { safeParseResponse } from '../../utils/safeFetch';
import { LanguageSelector } from './LanguageSelector';
import { StageNavigator } from './StageNavigator';
import { LessonCard } from './LessonCard';
import { QuizCard } from './QuizCard';
import { TeacherChat } from './TeacherChat';

interface AITeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLanguageId?: string;
}

const STORAGE_KEY = 'orbi_ai_teacher_progress_v1';

const defaultProgress: UserProgress = {
  completedLessons: {},
  quizScores: {},
  learnedWords: {},
  lastActiveLanguage: 'en',
};

export const AITeacherModal: React.FC<AITeacherModalProps> = ({
  isOpen,
  onClose,
  initialLanguageId,
}) => {
  // Load progress from localStorage
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (err) {
      console.warn('Failed to parse teacher progress from localStorage:', err);
    }
    return defaultProgress;
  });

  // Active state
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(() => {
    const langId = initialLanguageId || progress.lastActiveLanguage || 'en';
    return LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
  });

  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'lesson' | 'quiz' | 'chat'>('lesson');
  const [currentLesson, setCurrentLesson] = useState<LessonData | null>(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Save progress on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (err) {
      console.warn('Failed to save teacher progress:', err);
    }
  }, [progress]);

  // Load lesson when modal is open and language or stage changes
  useEffect(() => {
    if (!isOpen || !selectedLanguage) return;

    let isMounted = true;
    const fetchLesson = async () => {
      setIsLoadingLesson(true);
      setErrorMessage(null);

      const currentStage = STAGES.find((s) => s.id === activeStageId) || STAGES[0];

      try {
        const response = await fetch('/api/teacher/lesson', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            languageId: selectedLanguage.id,
            languageName: selectedLanguage.name,
            stageId: activeStageId,
            stageTitle: currentStage.title,
          }),
        });

        const parsed = await safeParseResponse(response);
        if (!parsed.ok || !parsed.data) throw new Error(parsed.error || 'Dars yuklanmadi');
        const data = parsed.data;

        if (isMounted) {
          setCurrentLesson(data.lesson || getFallbackLesson(selectedLanguage.id, activeStageId));
        }
      } catch {
        if (isMounted) {
          setCurrentLesson(getFallbackLesson(selectedLanguage.id, activeStageId));
        }
      } finally {
        if (isMounted) {
          setIsLoadingLesson(false);
        }
      }
    };

    fetchLesson();

    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedLanguage?.id, activeStageId]);

  // Calculations for progress stats
  const stats = useMemo(() => {
    if (!selectedLanguage) {
      return { completedCount: 0, accuracy: 0, wordsCount: 0 };
    }

    const completed = progress.completedLessons[selectedLanguage.id] || [];
    const learnedWords = progress.learnedWords[selectedLanguage.id] || [];

    // Calculate accuracy
    let totalQuestions = 0;
    let correctQuestions = 0;
    Object.keys(progress.quizScores).forEach((key) => {
      if (key.startsWith(`${selectedLanguage.id}_`)) {
        const item = progress.quizScores[key];
        totalQuestions += item.total;
        correctQuestions += item.correct;
      }
    });

    const accuracy =
      totalQuestions > 0 ? Math.round((correctQuestions / totalQuestions) * 100) : 0;

    return {
      completedCount: completed.length,
      accuracy,
      wordsCount: learnedWords.length,
    };
  }, [progress, selectedLanguage]);

  // Finish quiz handler
  const handleFinishQuiz = (score: { correct: number; total: number }) => {
    if (!selectedLanguage || !currentLesson) return;

    const scoreKey = `${selectedLanguage.id}_${activeStageId}`;
    const newWords = currentLesson.vocabulary.map((v) => v.word);

    setProgress((prev) => {
      const existingCompleted = prev.completedLessons[selectedLanguage.id] || [];
      const updatedCompleted = existingCompleted.includes(activeStageId)
        ? existingCompleted
        : [...existingCompleted, activeStageId];

      const existingWords = prev.learnedWords[selectedLanguage.id] || [];
      const mergedWords = Array.from(new Set([...existingWords, ...newWords]));

      return {
        ...prev,
        lastActiveLanguage: selectedLanguage.id,
        completedLessons: {
          ...prev.completedLessons,
          [selectedLanguage.id]: updatedCompleted,
        },
        quizScores: {
          ...prev.quizScores,
          [scoreKey]: score,
        },
        learnedWords: {
          ...prev.learnedWords,
          [selectedLanguage.id]: mergedWords,
        },
      };
    });
  };

  const handleSelectLanguage = (lang: Language) => {
    setSelectedLanguage(lang);
    setActiveStageId(1);
    setActiveTab('lesson');
    setProgress((prev) => ({ ...prev, lastActiveLanguage: lang.id }));
  };

  const handleNextStage = () => {
    if (activeStageId < 5) {
      setActiveStageId((prev) => prev + 1);
      setActiveTab('lesson');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl h-[92vh] max-h-[92vh] bg-[#121212] border border-[#2c2c2c] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-neutral-100">
        {/* Modal Top Header */}
        <header className="px-4 md:px-6 py-3.5 border-b border-[#262626] bg-[#161616] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight">
                  AI O‘qituvchi
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  Noldan o‘rganish
                </span>
              </div>
              <p className="text-xs text-neutral-400 hidden sm:block">
                Interaktiv darslar, o‘zbekcha talaffuz va o‘qituvchi bilan jonli suhbat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedLanguage && (
              <button
                onClick={() => setSelectedLanguage(null)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#222222] hover:bg-[#2c2c2c] text-neutral-200 border border-[#333333] transition-colors"
                title="Boshqa tilni tanlash"
              >
                <Globe2 className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">Tilni o‘zgartirish:</span>
                <span className="font-semibold text-white">
                  {selectedLanguage.flag} {selectedLanguage.name}
                </span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-[#242424] transition-colors"
              title="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Language Selection Screen if no language selected */}
        {!selectedLanguage ? (
          <div className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin scrollbar-thumb-[#333]">
            <LanguageSelector
              onSelectLanguage={handleSelectLanguage}
              userProgress={progress}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Sub-Header / Stats Bar */}
            <div className="px-4 md:px-6 py-3 bg-[#171717] border-b border-[#242424] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl select-none" role="img">
                  {selectedLanguage.flag}
                </span>
                <div>
                  <h2 className="text-sm font-bold text-white leading-tight">
                    {selectedLanguage.name} ({selectedLanguage.nativeName})
                  </h2>
                  <p className="text-[11px] text-neutral-400">
                    O‘zbek tilida 0 dan bosqichma-bosqich
                  </p>
                </div>
              </div>

              {/* Progress Counters */}
              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5 text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Darslar:</span>
                  <strong className="text-white font-semibold">
                    {stats.completedCount} / 5
                  </strong>
                </div>

                <div className="flex items-center gap-1.5 text-neutral-300">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>Aniqlik:</span>
                  <strong className="text-amber-300 font-semibold">{stats.accuracy}%</strong>
                </div>

                <div className="flex items-center gap-1.5 text-neutral-300">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>So‘zlar:</span>
                  <strong className="text-indigo-300 font-semibold">
                    {stats.wordsCount} ta
                  </strong>
                </div>
              </div>
            </div>

            {/* Stages Navigator */}
            <div className="px-4 md:px-6 py-2.5 bg-[#141414] border-b border-[#222222] shrink-0">
              <StageNavigator
                languageId={selectedLanguage.id}
                activeStageId={activeStageId}
                onSelectStage={(id) => {
                  setActiveStageId(id);
                  setActiveTab('lesson');
                }}
                userProgress={progress}
              />
            </div>

            {/* View Mode Navigation Tabs */}
            <div className="px-4 md:px-6 py-2 bg-[#161616] border-b border-[#262626] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActiveTab('lesson')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'lesson'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white hover:bg-[#222222]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Dars & So‘zlar</span>
                </button>

                <button
                  onClick={() => setActiveTab('quiz')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'quiz'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white hover:bg-[#222222]'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Mini-test</span>
                </button>

                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'chat'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white hover:bg-[#222222]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>O‘qituvchi bilan suhbat</span>
                </button>
              </div>

              <div className="text-[11px] text-neutral-400 hidden md:block">
                {STAGES.find((s) => s.id === activeStageId)?.subtitle}
              </div>
            </div>

            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin scrollbar-thumb-[#333]">
              {isLoadingLesson && activeTab === 'lesson' ? (
                <div className="h-64 flex flex-col items-center justify-center gap-3 text-neutral-400">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                  <p className="text-sm">
                    {selectedLanguage.name} bo‘yicha dars tayyorlanmoqda...
                  </p>
                </div>
              ) : activeTab === 'lesson' && currentLesson ? (
                <LessonCard
                  lesson={currentLesson}
                  language={selectedLanguage}
                  onStartQuiz={() => setActiveTab('quiz')}
                  onOpenChat={() => setActiveTab('chat')}
                />
              ) : activeTab === 'quiz' && currentLesson ? (
                <QuizCard
                  questions={currentLesson.quiz}
                  language={selectedLanguage}
                  stageId={activeStageId}
                  onFinishQuiz={handleFinishQuiz}
                  onRetake={() => {
                    // Force refresh or re-render quiz
                    setActiveTab('lesson');
                    setTimeout(() => setActiveTab('quiz'), 50);
                  }}
                  onNextStage={handleNextStage}
                  onBackToLesson={() => setActiveTab('lesson')}
                />
              ) : activeTab === 'chat' ? (
                <TeacherChat
                  language={selectedLanguage}
                  stageId={activeStageId}
                />
              ) : (
                <div className="h-64 flex flex-col items-center justify-center gap-3 text-neutral-400">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                  <p className="text-sm">Ma’lumotlar yuklanmoqda...</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
