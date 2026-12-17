import React from 'react';
import { 
  Brain, 
  Zap, 
  Activity, 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  Sparkles, 
  Terminal, 
  Code2, 
  Cpu, 
  Check, 
  ChevronDown, 
  ChevronUp,
  Layers,
  Info
} from 'lucide-react';

export type ReActPhase = 'idle' | 'think' | 'act' | 'observe' | 'finish';

export interface FlowchartStepInfo {
  phase: ReActPhase;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  activeColor: string;
  badgeBg: string;
  borderColor: string;
  accentGlow: string;
}

interface ThinkActObserveFlowchartProps {
  currentPhase: ReActPhase;
  isExecuting: boolean;
  activeTask?: string;
  lastResultExplanation?: string;
  activeFile?: string;
  terminalCommand?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onSelectPhasePreview?: (phase: ReActPhase) => void;
  selectedPreviewPhase?: ReActPhase | null;
}

export const ThinkActObserveFlowchart: React.FC<ThinkActObserveFlowchartProps> = ({
  currentPhase,
  isExecuting,
  activeTask,
  lastResultExplanation,
  activeFile,
  terminalCommand,
  isCollapsed = false,
  onToggleCollapse,
  onSelectPhasePreview,
  selectedPreviewPhase,
}) => {
  const steps: FlowchartStepInfo[] = [
    {
      phase: 'think',
      title: '1. THINK (Fikrlash)',
      subtitle: 'Tahlil va strategiya',
      description: 'Topshiriq tahlil qilinadi, talablar aniqlanadi va bajarish rejasi tuziladi.',
      icon: <Brain className="w-4 h-4 text-amber-400" />,
      activeColor: 'text-amber-300',
      badgeBg: 'bg-amber-500/15',
      borderColor: 'border-amber-500/50',
      accentGlow: 'shadow-[0_0_15px_rgba(245,158,11,0.25)] ring-1 ring-amber-400/50',
    },
    {
      phase: 'act',
      title: '2. ACT (Harakat)',
      subtitle: 'Fayl yaratish & kod yozish',
      description: 'Loyiha fayllari yaratiladi, toza kod yoziladi va saqlanadi.',
      icon: <Zap className="w-4 h-4 text-orange-400" />,
      activeColor: 'text-orange-300',
      badgeBg: 'bg-orange-500/15',
      borderColor: 'border-orange-500/50',
      accentGlow: 'shadow-[0_0_15px_rgba(249,115,22,0.25)] ring-1 ring-orange-400/50',
    },
    {
      phase: 'observe',
      title: '3. OBSERVE (Kuzatish)',
      subtitle: 'Terminal sinovi & qayta aloqa',
      description: 'Sandbox terminalida dastur ishga tushirilib, natijalar real vaqtda kuzatiladi.',
      icon: <Activity className="w-4 h-4 text-emerald-400" />,
      activeColor: 'text-emerald-300',
      badgeBg: 'bg-emerald-500/15',
      borderColor: 'border-emerald-500/50',
      accentGlow: 'shadow-[0_0_15px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/50',
    },
    {
      phase: 'finish',
      title: '4. REFINEMENT (Yakun)',
      subtitle: 'Xulosa & natija topshirish',
      description: 'Muvaffaqiyatli yakunlanadi yoki kerak bo‘lsa sikl keyingi qadam bilan takrorlanadi.',
      icon: <CheckCircle2 className="w-4 h-4 text-cyan-400" />,
      activeColor: 'text-cyan-300',
      badgeBg: 'bg-cyan-500/15',
      borderColor: 'border-cyan-500/50',
      accentGlow: 'shadow-[0_0_15px_rgba(6,182,212,0.25)] ring-1 ring-cyan-400/50',
    },
  ];

  const getPhaseStatus = (stepPhase: ReActPhase) => {
    if (currentPhase === 'idle') return 'waiting';
    if (currentPhase === stepPhase) return 'active';

    const order: ReActPhase[] = ['think', 'act', 'observe', 'finish'];
    const currentIndex = order.indexOf(currentPhase);
    const stepIndex = order.indexOf(stepPhase);

    if (currentIndex > stepIndex) return 'completed';
    return 'waiting';
  };

  const activeStep = steps.find((s) => s.phase === currentPhase) || steps[0];
  const viewedStep = steps.find((s) => s.phase === (selectedPreviewPhase || currentPhase)) || activeStep;

  return (
    <div className="bg-[#0e101a] border-b border-white/[0.08] select-none transition-all duration-200">
      {/* Top Header Bar for Flowchart */}
      <div className="px-4 py-2 flex items-center justify-between bg-[#121422] border-b border-white/[0.05]">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] font-semibold">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>Agent ReAct Sikli</span>
          </div>

          <span className="text-xs text-neutral-400 hidden sm:inline">
            Think → Act → Observe xaritasi
          </span>

          {isExecuting && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px] font-medium animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Jarayon faol</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeTask && (
            <span className="text-[11px] text-neutral-400 font-mono truncate max-w-[200px] sm:max-w-xs hidden md:inline">
              Maqsad: <span className="text-neutral-200">"{activeTask.slice(0, 32)}..."</span>
            </span>
          )}

          <button
            onClick={onToggleCollapse}
            className="flex items-center gap-1 px-2 py-1 rounded bg-white/[0.04] hover:bg-white/[0.08] text-neutral-400 hover:text-white text-xs transition-colors"
            title={isCollapsed ? "Xaritani kengaytirish" : "Xaritani yig'ish"}
          >
            <span className="text-[11px] font-medium">{isCollapsed ? "Ko'rsatish" : "Yashirish"}</span>
            {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Flowchart Area */}
      {!isCollapsed && (
        <div className="p-3 sm:p-4">
          {/* Horizontal Nodes Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 relative">
            {steps.map((step, idx) => {
              const status = getPhaseStatus(step.phase);
              const isActive = status === 'active';
              const isCompleted = status === 'completed';
              const isSelected = selectedPreviewPhase === step.phase;

              return (
                <div
                  key={step.phase}
                  onClick={() => onSelectPhasePreview?.(step.phase)}
                  className={`relative p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? `${step.badgeBg} ${step.borderColor} ${step.accentGlow}`
                      : isCompleted
                      ? 'bg-white/[0.03] border-emerald-500/30 hover:border-white/20'
                      : 'bg-white/[0.02] border-white/[0.06] opacity-70 hover:opacity-100 hover:border-white/15'
                  } ${isSelected ? 'ring-2 ring-white/30' : ''}`}
                >
                  {/* Top node header */}
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${isActive ? 'bg-black/40' : 'bg-white/[0.05]'}`}>
                        {step.icon}
                      </div>
                      <span className={`text-xs font-bold tracking-tight ${isActive ? step.activeColor : 'text-neutral-200'}`}>
                        {step.title}
                      </span>
                    </div>

                    {/* Status Pill */}
                    {isActive ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30 animate-pulse">
                        <Clock className="w-2.5 h-2.5 animate-spin" />
                        <span>Faol</span>
                      </span>
                    ) : isCompleted ? (
                      <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <Check className="w-2.5 h-2.5" />
                        <span>Bajarildi</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-neutral-500 font-mono">
                        Kutilmoqda
                      </span>
                    )}
                  </div>

                  {/* Subtitle */}
                  <p className="text-[11px] font-medium text-neutral-300 mb-1">
                    {step.subtitle}
                  </p>

                  {/* Description */}
                  <p className="text-[10px] text-neutral-400 leading-relaxed line-clamp-2">
                    {step.description}
                  </p>

                  {/* Dynamic Action Indicators */}
                  {isActive && (
                    <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
                      <span className="text-amber-200 font-mono animate-pulse">
                        {step.phase === 'think' && '🧠 Strategiya hisoblanmoqda...'}
                        {step.phase === 'act' && `⚡ Kod yozilmoqda: ${activeFile || 'fayl'}`}
                        {step.phase === 'observe' && '👁️ Chiqish tahlil qilinmoqda...'}
                        {step.phase === 'finish' && '✅ Natija tayyor'}
                      </span>
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    </div>
                  )}

                  {/* Completed tag with details */}
                  {isCompleted && step.phase === 'act' && activeFile && (
                    <div className="mt-1.5 pt-1.5 border-t border-white/5 flex items-center gap-1 text-[10px] text-neutral-400 font-mono">
                      <Code2 className="w-3 h-3 text-cyan-400" />
                      <span className="truncate">{activeFile}</span>
                    </div>
                  )}

                  {isCompleted && step.phase === 'observe' && terminalCommand && (
                    <div className="mt-1.5 pt-1.5 border-t border-white/5 flex items-center gap-1 text-[10px] text-neutral-400 font-mono">
                      <Terminal className="w-3 h-3 text-emerald-400" />
                      <span className="truncate">{terminalCommand}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Phase Live Details Strip */}
          <div className="mt-2.5 px-3 py-2 rounded-lg bg-[#080910] border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-neutral-400 text-[11px]">
                Hozirgi holat: <strong className="text-white font-medium">{viewedStep.title}</strong> — {viewedStep.description}
              </span>
            </div>

            {lastResultExplanation && currentPhase === 'finish' && (
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded font-medium">
                <Check className="w-3 h-3" />
                <span>{lastResultExplanation}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
