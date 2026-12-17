import React from 'react';
import { BookOpen, Smile, Shapes, MessageCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { STAGES } from '../../data/teacherCurriculum';
import { UserProgress } from '../../types/teacher';

interface StageNavigatorProps {
  languageId: string;
  activeStageId: number;
  onSelectStage: (stageId: number) => void;
  userProgress: UserProgress;
}

export const StageNavigator: React.FC<StageNavigatorProps> = ({
  languageId,
  activeStageId,
  onSelectStage,
  userProgress,
}) => {
  const completedStages = userProgress.completedLessons[languageId] || [];

  const getStageIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen':
        return <BookOpen className="w-4 h-4" />;
      case 'Smile':
        return <Smile className="w-4 h-4" />;
      case 'Shapes':
        return <Shapes className="w-4 h-4" />;
      case 'MessageCircle':
        return <MessageCircle className="w-4 h-4" />;
      case 'Sparkles':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-[#333]">
      <div className="flex items-center gap-2 min-w-max">
        {STAGES.map((stage) => {
          const isCompleted = completedStages.includes(stage.id);
          const isActive = activeStageId === stage.id;
          const scoreKey = `${languageId}_${stage.id}`;
          const quizScore = userProgress.quizScores[scoreKey];

          return (
            <button
              key={stage.id}
              onClick={() => onSelectStage(stage.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-200 border ${
                isActive
                  ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                  : isCompleted
                  ? 'bg-[#1e1e1e] border-emerald-500/30 text-emerald-300 hover:bg-[#252525]'
                  : 'bg-[#1a1a1a] border-[#2c2c2c] text-neutral-400 hover:text-white hover:bg-[#222222]'
              }`}
            >
              <div
                className={`p-1.5 rounded-lg shrink-0 ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : isCompleted
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-[#282828] text-neutral-400'
                }`}
              >
                {isCompleted ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : getStageIcon(stage.iconName)}
              </div>

              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className={`font-semibold ${isActive ? 'text-indigo-300' : 'text-neutral-200'}`}>
                    {stage.id}-bosqich
                  </span>
                  {isCompleted && quizScore && (
                    <span className="text-[10px] text-emerald-400 font-mono">
                      {Math.round((quizScore.correct / quizScore.total) * 100)}%
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-neutral-400 max-w-[130px] truncate">
                  {stage.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
