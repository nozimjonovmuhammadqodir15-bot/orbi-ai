import React, { useState } from 'react';
import { CheckCircle2, XCircle, Award, RotateCcw, ArrowRight, HelpCircle } from 'lucide-react';
import { QuizQuestion, Language } from '../../types/teacher';

interface QuizCardProps {
  questions: QuizQuestion[];
  language: Language;
  stageId: number;
  onFinishQuiz: (score: { correct: number; total: number }) => void;
  onRetake: () => void;
  onNextStage?: () => void;
  onBackToLesson: () => void;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  questions,
  language,
  stageId,
  onFinishQuiz,
  onRetake,
  onNextStage,
  onBackToLesson,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const currentQuestion = questions[currentIndex] || questions[0];
  const isLastQuestion = currentIndex === questions.length - 1;
  const hasAnsweredCurrent = selectedAnswers[currentIndex] !== undefined;

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnsweredCurrent) return; // Prevent changing after revealing
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex,
    }));
  };

  const handleNextOrFinish = () => {
    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Calculate results
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctIndex) {
          correctCount++;
        }
      });
      setIsSubmitted(true);
      onFinishQuiz({ correct: correctCount, total: questions.length });
    }
  };

  // If completed, show summary screen
  if (isSubmitted) {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / questions.length) * 100);
    const isPassed = percentage >= 60;

    return (
      <div className="p-6 rounded-2xl bg-[#181818] border border-[#2b2b2b] max-w-2xl mx-auto space-y-6">
        {/* Score Header */}
        <div className="text-center space-y-3">
          <div
            className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center ${
              isPassed
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
            }`}
          >
            <Award className="w-8 h-8" />
          </div>

          <h3 className="text-xl md:text-2xl font-bold text-white">
            {isPassed ? 'Ajoyib natija! Dars muvaffaqiyatli topshirildi!' : 'Yaxshi harakat! Yana biroz takrorlaymiz.'}
          </h3>

          <div className="flex items-center justify-center gap-3">
            <span className="text-3xl font-extrabold text-indigo-400 font-mono">
              {percentage}%
            </span>
            <span className="text-sm text-neutral-400">
              ({correctCount} / {questions.length} to‘g‘ri javob)
            </span>
          </div>

          <p className="text-xs md:text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
            {isPassed
              ? `Barakalla! Siz ${language.name} bo‘yicha ${stageId}-bosqichni muvaffaqiyatli yakunladingiz. Yangi so‘zlar xotirangizda yaxshi saqlandi!`
              : 'Xatolardan xavotir olmang, til o‘rganish takrorlash bilan mustahkamlanadi. Xatolar tahlilini ko‘rib chiqib, qayta urinib ko‘ring!'}
          </p>
        </div>

        {/* Detailed Question Review */}
        <div className="space-y-3 pt-4 border-t border-[#262626]">
          <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Savollar va javoblar tahlili:
          </h4>

          <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const userAnswer = selectedAnswers[idx];
              const isCorrect = userAnswer === q.correctIndex;

              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                    isCorrect
                      ? 'bg-emerald-500/5 border-emerald-500/20 text-neutral-200'
                      : 'bg-red-500/5 border-red-500/20 text-neutral-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-white">
                      {idx + 1}. {q.question}
                    </span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 shrink-0 font-medium text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> To‘g‘ri
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-400 shrink-0 font-medium text-[11px]">
                        <XCircle className="w-3.5 h-3.5" /> Noto‘g‘ri
                      </span>
                    )}
                  </div>

                  {!isCorrect && (
                    <div className="text-neutral-400 space-y-0.5">
                      <div>
                        Sizning javobingiz:{' '}
                        <span className="text-red-400 font-medium">
                          {userAnswer !== undefined ? q.options[userAnswer] : 'Tanlanmadi'}
                        </span>
                      </div>
                      <div>
                        To‘g‘ri javob:{' '}
                        <span className="text-emerald-400 font-medium">
                          {q.options[q.correctIndex]}
                        </span>
                      </div>
                    </div>
                  )}

                  {q.explanation && (
                    <p className="text-[11px] text-neutral-400 italic pt-1 border-t border-[#262626]/60">
                      💡 {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#262626]">
          <button
            onClick={onRetake}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#262626] hover:bg-[#303030] text-neutral-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Testni qayta topshirish</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onBackToLesson}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#262626] hover:bg-[#303030] text-neutral-200 transition-colors text-center"
            >
              Darsga qaytish
            </button>

            {onNextStage && stageId < 5 && (
              <button
                onClick={onNextStage}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/25 transition-all"
              >
                <span>Keyingi bosqich</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Active Quiz View
  return (
    <div className="p-5 md:p-6 rounded-2xl bg-[#181818] border border-[#2b2b2b] max-w-2xl mx-auto space-y-5">
      {/* Quiz Progress Header */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-neutral-400">
          <HelpCircle className="w-4 h-4 text-indigo-400" />
          <span>
            Savol <strong className="text-white">{currentIndex + 1}</strong> / {questions.length}
          </span>
        </div>
        <span className="font-mono text-indigo-400 font-semibold">
          {Math.round(((currentIndex + 1) / questions.length) * 100)}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-[#262626] rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Text */}
      <div className="pt-2">
        <h3 className="text-base md:text-lg font-semibold text-white leading-snug">
          {currentQuestion.question}
        </h3>
      </div>

      {/* Options List */}
      <div className="space-y-2.5">
        {currentQuestion.options.map((option, idx) => {
          const isSelected = selectedAnswers[currentIndex] === idx;
          const isCorrect = idx === currentQuestion.correctIndex;
          const hasAnswered = hasAnsweredCurrent;

          let optionStyle =
            'bg-[#202020] border-[#2e2e2e] text-neutral-200 hover:bg-[#282828] hover:border-neutral-500';

          if (hasAnswered) {
            if (isCorrect) {
              optionStyle = 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-medium';
            } else if (isSelected) {
              optionStyle = 'bg-red-500/15 border-red-500 text-red-300 font-medium';
            } else {
              optionStyle = 'bg-[#1c1c1c] border-[#262626] text-neutral-500 opacity-60';
            }
          }

          return (
            <button
              key={idx}
              disabled={hasAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-xs md:text-sm text-left transition-all ${optionStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-lg bg-[#2a2a2a] flex items-center justify-center font-mono text-xs text-neutral-400 shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </div>

              {hasAnswered && isCorrect && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              {hasAnswered && isSelected && !isCorrect && (
                <XCircle className="w-4 h-4 text-red-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation when answered */}
      {hasAnsweredCurrent && (
        <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs leading-relaxed animate-in fade-in duration-200">
          <span className="font-semibold text-indigo-200">💡 Izoh: </span>
          {currentQuestion.explanation}
        </div>
      )}

      {/* Next Question / Finish Button */}
      <div className="pt-3 flex items-center justify-between border-t border-[#262626]">
        <button
          onClick={onBackToLesson}
          className="text-xs text-neutral-400 hover:text-white transition-colors"
        >
          Darsga qaytish
        </button>

        <button
          disabled={!hasAnsweredCurrent}
          onClick={handleNextOrFinish}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            hasAnsweredCurrent
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
              : 'bg-[#262626] text-neutral-500 cursor-not-allowed'
          }`}
        >
          <span>{isLastQuestion ? 'Natijani ko‘rish' : 'Keyingi savol'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
