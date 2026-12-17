import React from 'react';
import { CHATBOT_ROLES } from '../data/chatbotRoles';
import { getModelMeta } from '../data/aiModels';
import { ChatbotRoleId, AIModelId } from '../types';
import { Code2, Bot, Zap, GraduationCap, Languages, Mic, Sparkles, Check } from 'lucide-react';

interface ChatbotRoleSelectorProps {
  activeRoleId: ChatbotRoleId;
  onSelectRole: (roleId: ChatbotRoleId, recommendedModel: AIModelId) => void;
  currentModel: AIModelId;
  onOpenLiveVoice?: () => void;
}

export const ChatbotRoleSelector: React.FC<ChatbotRoleSelectorProps> = ({
  activeRoleId,
  onSelectRole,
  currentModel,
  onOpenLiveVoice,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'code':
        return <Code2 className="w-4 h-4 text-blue-400" />;
      case 'bot':
        return <Bot className="w-4 h-4 text-purple-400" />;
      case 'zap':
        return <Zap className="w-4 h-4 text-cyan-400" />;
      case 'graduation-cap':
        return <GraduationCap className="w-4 h-4 text-emerald-400" />;
      case 'languages':
        return <Languages className="w-4 h-4 text-amber-400" />;
      case 'mic':
        return <Mic className="w-4 h-4 text-rose-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="w-full bg-[#12131a]/80 backdrop-blur-md border-b border-white/[0.08] px-3 py-2.5 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
            Orbi Orbit Rollari & Modellari:
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CHATBOT_ROLES.map((role) => {
            const isSelected = activeRoleId === role.id;
            return (
              <button
                key={role.id}
                onClick={() => {
                  onSelectRole(role.id, role.recommendedModel);
                  if (role.id === 'live_voice' && onOpenLiveVoice) {
                    onOpenLiveVoice();
                  }
                }}
                title={`${role.name} • Tavsiya model: ${getModelMeta(role.recommendedModel).name}\n${role.description}`}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 border ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/50 text-white shadow-lg shadow-indigo-500/10'
                    : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/[0.06] text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {getIcon(role.icon)}
                <span>{role.name}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  isSelected ? 'bg-indigo-500/30 text-indigo-200' : 'bg-white/[0.05] text-neutral-400'
                }`}>
                  {role.badge}
                </span>
                {isSelected && <Check className="w-3 h-3 text-indigo-400 shrink-0 ml-0.5" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
