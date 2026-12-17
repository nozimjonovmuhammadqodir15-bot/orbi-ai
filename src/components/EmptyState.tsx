import React from 'react';
import { Sparkles, Box } from 'lucide-react';
import { AIModelId, UserAccount } from '../types';
import { getModelMeta } from '../data/aiModels';
import { getUIStrings, SupportedLanguage } from '../utils/localization';

interface EmptyStateProps {
  currentModel?: AIModelId;
  currentUser?: UserAccount | null;
  lang?: SupportedLanguage;
  isLightTheme?: boolean;
  onOpenModelSelector?: () => void;
  onSelectPrompt?: (prompt: string) => void;
  onOpenAboutCreator?: () => void;
  selectedTopic?: string;
  onSelectTopic?: (topicTitle: string) => void;
}

const STARTER_TOPICS = [
  { label: 'Play Market & Agent', icon: '🛍️' },
  { label: 'Dasturlaş & Kod', icon: '💻' },
  { label: 'Sport & Öyinlar', icon: '⚽' },
  { label: 'Rasm & MP4 Video', icon: '🎬' },
  { label: "Ta'lim & Fan", icon: '📚' },
  { label: 'Biznes & Tahlil', icon: '📊' },
];

export const EmptyState: React.FC<EmptyStateProps> = ({
  currentModel = 'gemini-3.8-flash',
  currentUser,
  lang = 'uz',
  isLightTheme = false,
  onOpenModelSelector,
  selectedTopic,
  onSelectTopic,
}) => {
  const modelMeta = getModelMeta(currentModel);
  const ui = getUIStrings(lang);

  // Time-of-day greeting (localized)
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return ui.greetingMorning;
    if (hour >= 12 && hour < 18) return ui.greetingAfternoon;
    return ui.greetingEvening;
  };

  const displayName = currentUser?.name || ui.defaultFriendName;

  return (
    <div className="flex flex-col items-center justify-center text-center select-none mb-4 sm:mb-6 animate-in fade-in duration-300">
      {/* Editorial Headline */}
      <div className="flex items-center justify-center gap-3 mb-2 flex-wrap">
        <span className="text-orange-500 text-3xl sm:text-4xl select-none leading-none drop-shadow-sm font-serif">
          ✳
        </span>
        <h1
          className={`font-serif text-3xl sm:text-4xl font-normal tracking-tight ${
            isLightTheme ? 'text-neutral-900' : 'text-neutral-100'
          }`}
        >
          {getGreeting()}, {displayName}
        </h1>
      </div>

      {/* Model Indicator */}
      <button
        type="button"
        onClick={onOpenModelSelector}
        className={`mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs transition-all cursor-pointer group ${
          isLightTheme
            ? 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.1] text-neutral-600 hover:text-neutral-900'
            : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/[0.08] text-neutral-400 hover:text-neutral-200'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span
          className={`font-medium transition-colors ${
            isLightTheme
              ? 'text-neutral-800 group-hover:text-black'
              : 'text-neutral-300 group-hover:text-white'
          }`}
        >
          {modelMeta.name}
        </span>
        <span className="text-neutral-500">•</span>
        <span className="text-[11px] text-neutral-500">
          {ui.changeModel}
        </span>
      </button>

      {/* Starter Chat Topic Selector (Optional — Orbi AI also auto-names topics automatically) */}
      {onSelectTopic && (
        <div className="mt-3.5 flex flex-col items-center gap-1.5 max-w-xl">
          <span
            className={`text-[11px] ${
              isLightTheme ? 'text-neutral-500' : 'text-neutral-400'
            }`}
          >
            Mavzuni tanlang yoki xabar yozing (Orbi mavzuni avtomatik aniqlaydi):
          </span>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {STARTER_TOPICS.map((topic) => {
              const isSelected = selectedTopic === topic.label;
              return (
                <button
                  key={topic.label}
                  type="button"
                  onClick={() => onSelectTopic(isSelected ? 'Yangi suhbat' : topic.label)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
                      : isLightTheme
                      ? 'bg-black/[0.03] hover:bg-black/[0.07] border-black/[0.09] text-neutral-700'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.08] text-neutral-300 hover:text-white'
                  }`}
                >
                  <span>{topic.icon}</span>
                  <span>{topic.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
