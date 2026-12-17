import React from 'react';
import { EmotionAnalysis } from '../types';
import { Heart, Smile, Sparkles, AlertCircle, HelpCircle, Activity } from 'lucide-react';

interface EmotionIndicatorProps {
  emotion?: EmotionAnalysis;
  className?: string;
  showAdvice?: boolean;
}

export const EmotionIndicator: React.FC<EmotionIndicatorProps> = ({
  emotion,
  className = '',
  showAdvice = false,
}) => {
  if (!emotion) return null;

  const getBadgeStyle = () => {
    switch (emotion.emotion) {
      case 'joy':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'frustrated':
        return 'bg-red-500/15 text-red-300 border-red-500/30';
      case 'anxious':
        return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
      case 'sad':
        return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
      case 'curious':
        return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      case 'calm':
      default:
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    }
  };

  return (
    <div className={`inline-flex flex-col gap-1 ${className}`}>
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border backdrop-blur-sm shadow-sm ${getBadgeStyle()}`}
        title={`Hissiy Intellekt: ${emotion.label} (Ishonchlilik: ${Math.round(emotion.confidence * 100)}%)`}
      >
        <span className="text-xs">{emotion.emoji}</span>
        <span className="font-semibold">{emotion.label}</span>
        <span className="text-[9.5px] opacity-70 border-l border-white/20 pl-1 ml-0.5">
          EQ {emotion.sentimentScore > 0 ? `+${emotion.sentimentScore}` : emotion.sentimentScore}
        </span>
      </div>

      {showAdvice && emotion.toneAdvice && (
        <div className="text-[10.5px] text-neutral-400 italic bg-white/[0.03] border border-white/[0.05] rounded-xl p-2 mt-1">
          <span className="text-purple-400 font-semibold not-italic mr-1">✦ AI Empatiya moslashuvi:</span>
          {emotion.toneAdvice}
        </div>
      )}
    </div>
  );
};
