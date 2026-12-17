import React, { useState } from 'react';
import { Search, Globe2, ChevronRight, CheckCircle2, Award, Sparkles } from 'lucide-react';
import { Language, UserProgress } from '../../types/teacher';
import { LANGUAGES } from '../../data/teacherCurriculum';

interface LanguageSelectorProps {
  onSelectLanguage: (language: Language) => void;
  userProgress: UserProgress;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  onSelectLanguage,
  userProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLanguages = LANGUAGES.filter(
    (lang) =>
      lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Intro Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Noldan boshlab bosqichma-bosqich o‘rganish</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          Qaysi tilni o‘rganmoqchisiz?
        </h2>
        <p className="text-neutral-400 text-sm max-w-xl mx-auto">
          AI O‘qituvchi sizga harflar va eng oddiy so‘zlardan boshlab, o‘zbekcha talaffuz va jonli
          suhbat orqali mustahkam o‘rgatadi.
        </p>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Til nomi bo‘yicha qidiring (masalan, Ingliz, Rus, Turk)..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#181818] border border-[#2e2e2e] rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500/60 transition-colors"
        />
      </div>

      {/* Languages Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredLanguages.map((language) => {
          const completedStages = userProgress.completedLessons[language.id] || [];
          const isStarted = completedStages.length > 0;
          const isFinished = completedStages.length >= 5;

          return (
            <div
              key={language.id}
              className="group relative flex flex-col justify-between p-5 rounded-2xl bg-[#181818] border border-[#2b2b2b] hover:border-indigo-500/50 hover:bg-[#1e1e1e] transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/5"
            >
              <div className="space-y-3">
                {/* Flag and Difficulty */}
                <div className="flex items-start justify-between">
                  <span className="text-4xl select-none" role="img" aria-label={language.name}>
                    {language.flag}
                  </span>
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                      language.difficulty === 'Oson'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : language.difficulty === "O'rtacha"
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                    }`}
                  >
                    {language.difficulty}
                  </span>
                </div>

                {/* Title & Native Name */}
                <div>
                  <h3 className="text-base font-semibold text-white group-hover:text-indigo-400 transition-colors">
                    {language.name}
                  </h3>
                  <p className="text-xs text-neutral-400 font-mono">{language.nativeName}</p>
                </div>

                {/* Short Description */}
                <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                  {language.description}
                </p>

                {/* Speaker stats */}
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>{language.speakers} so‘zlashuvchi</span>
                </div>

                {/* Progress bar if user has started */}
                {isStarted && (
                  <div className="pt-2 border-t border-[#262626] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400 flex items-center gap-1">
                        {isFinished ? (
                          <>
                            <Award className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 font-medium">Yakunlangan!</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{completedStages.length}/5 bosqich</span>
                          </>
                        )}
                      </span>
                      <span className="text-indigo-400 font-medium">
                        {Math.round((completedStages.length / 5) * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#262626] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${(completedStages.length / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectLanguage(language)}
                className="mt-5 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#262626] text-white hover:bg-indigo-600 hover:text-white transition-all duration-200 group-hover:bg-indigo-600 shadow-sm"
              >
                <span>{isStarted ? 'Davom etish' : 'Boshlash'}</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
