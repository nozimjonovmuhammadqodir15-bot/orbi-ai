import React from 'react';
import { Volume2, Lightbulb, BookOpen, ArrowRight, Sparkles } from 'lucide-react';
import { LessonData, Language } from '../../types/teacher';
import { speakWord } from '../../utils/speech';

interface LessonCardProps {
  lesson: LessonData;
  language: Language;
  onStartQuiz: () => void;
  onOpenChat: () => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  language,
  onStartQuiz,
  onOpenChat,
}) => {
  return (
    <div className="space-y-6">
      {/* Lesson Explanation Card */}
      <div className="p-5 rounded-2xl bg-[#181818] border border-[#2b2b2b] space-y-3">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
          <BookOpen className="w-4 h-4" />
          <span>Dars tushuntirishi (O‘zbek tilida)</span>
        </div>
        <p className="text-neutral-200 text-sm md:text-base leading-relaxed">
          {lesson.explanation}
        </p>

        {lesson.tips && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div className="leading-relaxed">
              <span className="font-semibold text-amber-200">O‘qituvchi maslahati: </span>
              {lesson.tips}
            </div>
          </div>
        )}
      </div>

      {/* Vocabulary Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm md:text-base font-semibold text-white">
              Yangi so‘zlar va iboralar ({lesson.vocabulary.length} ta)
            </h3>
          </div>
          <span className="text-xs text-neutral-400">
            Karnaycha tugmasini bosib talaffuzni eshiting
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {lesson.vocabulary.map((item, index) => (
            <div
              key={index}
              className="p-4 rounded-xl bg-[#181818] border border-[#2b2b2b] hover:border-indigo-500/40 transition-colors flex flex-col justify-between group"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-lg md:text-xl font-bold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                      {item.word}
                    </span>
                    <div className="text-xs font-mono text-emerald-400 mt-0.5">
                      {item.pronunciation}
                    </div>
                  </div>

                  <button
                    onClick={() => speakWord(item.word, language.speechLang)}
                    title="Talaffuzni eshitish"
                    className="p-2 rounded-lg bg-[#242424] hover:bg-indigo-600 text-neutral-300 hover:text-white transition-all shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-2 border-t border-[#262626]">
                  <p className="text-sm font-medium text-neutral-200">
                    {item.translation}
                  </p>
                  {item.example && (
                    <p className="text-xs text-neutral-400 italic mt-1 leading-relaxed">
                      Misol: {item.example}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-[#1a1a1a] to-[#181818] border border-indigo-500/25 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="text-sm font-semibold text-white">
            So‘zlarni o‘rganib bo‘ldingizmi?
          </h4>
          <p className="text-xs text-neutral-400">
            Bilimingizni mustahkamlash uchun mini-testni yeching yoki o‘qituvchiga savol bering.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={onOpenChat}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#262626] hover:bg-[#303030] text-neutral-200 border border-[#363636] transition-colors text-center"
          >
            O‘qituvchi bilan suhbat
          </button>

          <button
            onClick={onStartQuiz}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all"
          >
            <span>Mini-testni boshlash</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
