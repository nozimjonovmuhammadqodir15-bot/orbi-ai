import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Smartphone,
  Play,
  Pause,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  MousePointer,
  Globe,
  ShieldCheck,
  Maximize2,
  Minimize2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ComputerUseExecution, ComputerUseAction } from '../types';
import { DualCursorCoworkBrowser } from './DualCursorCoworkBrowser';
import { getWorkspaceAccessToken } from '../firebase';

interface ComputerUseCanvasProps {
  execution: ComputerUseExecution;
  onRerun?: (goal: string) => void;
  onClose?: () => void;
}

export const ComputerUseCanvas: React.FC<ComputerUseCanvasProps> = ({
  execution: initialExecution,
  onRerun,
}) => {
  const [liveExecution, setLiveExecution] = useState<ComputerUseExecution>(initialExecution);
  useEffect(() => {
    setLiveExecution(initialExecution);
  }, [initialExecution]);

  const [device, setDevice] = useState<'desktop' | 'phone'>(
    liveExecution.deviceType || 'desktop'
  );
  const [activeCanvasView, setActiveCanvasView] = useState<'dual_cursor' | 'virtual_screen'>(
    'dual_cursor'
  );
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({
    x: liveExecution.cursorX ?? 50,
    y: liveExecution.cursorY ?? 50,
  });
  const [isClicking, setIsClicking] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const actions = liveExecution.actions || [];

  // Animate mouse cursor through execution actions
  useEffect(() => {
    if (!isPlaying || actions.length === 0) return;

    const timer = setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev >= actions.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        const nextIdx = prev + 1;
        const act = actions[nextIdx];
        if (act && act.x !== undefined && act.y !== undefined) {
          setCursorPos({ x: act.x, y: act.y });
          if (act.type === 'click') {
            setIsClicking(true);
            setTimeout(() => setIsClicking(false), 380);
          }
        }
        return nextIdx;
      });
    }, 1800);

    return () => clearInterval(timer);
  }, [isPlaying, actions]);

  const activeAction: ComputerUseAction | undefined =
    actions[currentStepIdx] || actions[0];

  const handleRestart = () => {
    setCurrentStepIdx(0);
    setIsPlaying(true);
    if (actions[0]?.x !== undefined && actions[0]?.y !== undefined) {
      setCursorPos({ x: actions[0].x, y: actions[0].y });
    }
  };

  const handleExecuteLiveCommand = async (
    goal: string,
    targetUrl?: string
  ): Promise<ComputerUseExecution | null> => {
    const wsToken = getWorkspaceAccessToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (wsToken) {
      headers.Authorization = `Bearer ${wsToken}`;
    }

    const res = await fetch('/api/web-agent/execute', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        goal,
        targetUrl: targetUrl || liveExecution.currentUrl,
        plugin: liveExecution.pluginId
          ? {
              id: liveExecution.pluginId,
              name: liveExecution.pluginName,
              websiteUrl: targetUrl || liveExecution.currentUrl,
              account: liveExecution.accountIdentifier
                ? { identifier: liveExecution.accountIdentifier }
                : undefined,
            }
          : undefined,
        deviceType: device,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'Web Agent xatolik berdi.');
    }
    const nextExec = data as ComputerUseExecution;
    setLiveExecution(nextExec);
    setCurrentStepIdx(0);
    setIsPlaying(true);
    return nextExec;
  };

  const liveData = liveExecution.livePageData;

  return (
    <div
      className={`my-4 rounded-2xl border border-indigo-500/30 bg-[#0d0f18] shadow-2xl overflow-hidden font-sans transition-all duration-300 ${
        isExpanded ? 'p-2' : ''
      }`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-[#131522] border-b border-white/[0.08] gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
            {device === 'desktop' ? (
              <Monitor className="w-4 h-4" />
            ) : (
              <Smartphone className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-white text-sm">
                Web & Device AI Agent
              </span>
              {liveExecution.pluginName && (
                <span className="text-xs font-medium text-indigo-300">
                  · {liveExecution.pluginName}
                </span>
              )}
              {liveExecution.accountIdentifier && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                  <UserCheck className="w-3 h-3 text-emerald-400" />
                  <span>{liveExecution.accountIdentifier}</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
              Topşiriq:{' '}
              <span className="text-neutral-200 font-medium">{liveExecution.goal}</span>
            </p>
          </div>
        </div>

        {/* View Switcher, Device Switcher & Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-black/40 border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setActiveCanvasView('dual_cursor')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeCanvasView === 'dual_cursor'
                  ? 'bg-orange-600 text-white font-semibold'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Dual-Cursor Agent</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveCanvasView('virtual_screen')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeCanvasView === 'virtual_screen'
                  ? 'bg-indigo-600 text-white font-medium'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Ekran körinişi</span>
            </button>
          </div>

          {activeCanvasView === 'virtual_screen' && (
            <div className="flex items-center p-1 rounded-xl bg-black/40 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  device === 'desktop'
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Kompyuter</span>
              </button>
              <button
                type="button"
                onClick={() => setDevice('phone')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  device === 'phone'
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Smartfon</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? 'Pauza' : 'Davom ettiriş'}
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors border border-white/10 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 text-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            title="Qaytadan köriş"
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors border border-white/10 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            title="Kattalaştiriş / Kiçraytiriş"
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors border border-white/10 cursor-pointer"
          >
            {isExpanded ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Screen Canvas */}
      {activeCanvasView === 'dual_cursor' ? (
        <div className="p-4 bg-[#0a0b12] border-b border-white/[0.06]">
          <DualCursorCoworkBrowser
            execution={liveExecution}
            isEmbedded={true}
            onExecuteLiveCommand={handleExecuteLiveCommand}
            onRunCustomTask={(goal) => {
              if (onRerun) onRerun(goal);
            }}
          />
        </div>
      ) : (
        <div className="p-4 bg-[#080910] flex flex-col items-center justify-center">
          {device === 'desktop' ? (
            <div className="w-full max-w-4xl rounded-xl border border-neutral-700/60 bg-[#161822] shadow-2xl overflow-hidden relative">
              <div className="flex items-center justify-between px-3 py-2 bg-[#1e202d] border-b border-neutral-700/60">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
                </div>

                <div className="flex-1 max-w-md mx-3 px-3 py-1 rounded-md bg-[#12131b] border border-neutral-700/50 flex items-center gap-2 text-xs text-neutral-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{liveExecution.currentUrl}</span>
                </div>

                <a
                  href={liveExecution.currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-indigo-300 hover:text-indigo-200 flex items-center gap-1"
                >
                  <span>Oçiş</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Desktop Viewport displaying REAL fetched page content */}
              <div className="relative w-full min-h-[300px] p-5 bg-[#10121a] overflow-hidden select-none">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                  <div className="text-sm font-semibold text-white truncate">
                    {liveData?.title || liveExecution.browserTitle}
                  </div>
                  <span className="text-[11px] font-mono text-neutral-400">
                    {liveData?.domain || liveExecution.pluginName}
                  </span>
                </div>

                {liveData?.items && liveData.items.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {liveData.items.slice(0, 4).map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-left"
                      >
                        <div className="text-xs font-semibold text-neutral-100 truncate">
                          {item.title}
                        </div>
                        {item.subtitle && (
                          <div className="text-[11px] text-neutral-400 mt-1 line-clamp-2">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-neutral-300 leading-relaxed">
                    {liveData?.excerpt || liveExecution.summary}
                  </div>
                )}

                {/* Animated Virtual Mouse Cursor */}
                <div
                  className="absolute pointer-events-none transition-all duration-700 ease-out z-20"
                  style={{
                    left: `${cursorPos.x}%`,
                    top: `${cursorPos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="relative">
                    <MousePointer className="w-6 h-6 text-indigo-400 drop-shadow-[0_2px_10px_rgba(99,102,241,0.8)] fill-indigo-500" />
                    {isClicking && (
                      <span className="absolute -top-1 -left-1 w-7 h-7 rounded-full border-2 border-indigo-400 opacity-75" />
                    )}
                    <div className="absolute left-6 top-1 px-2 py-0.5 rounded-md bg-indigo-600 text-white font-semibold text-[10px] whitespace-nowrap shadow-md">
                      {activeAction?.description || 'Orbi'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Phone Screen Frame */
            <div className="w-[290px] sm:w-[320px] rounded-[36px] border-4 border-neutral-700/80 bg-[#161822] shadow-2xl overflow-hidden relative">
              <div className="w-full h-6 bg-[#161822] flex items-center justify-center">
                <div className="w-16 h-3 rounded-full bg-neutral-800" />
              </div>

              <div className="relative w-full h-[460px] bg-[#10121a] p-4 flex flex-col justify-between select-none overflow-y-auto">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1">
                    <span>{liveExecution.pluginName || 'Orbi Web'}</span>
                    <span className="truncate max-w-[140px]">
                      {liveExecution.accountIdentifier || liveData?.domain}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-indigo-600/10 border border-indigo-500/20">
                    <div className="text-xs font-bold text-indigo-300 truncate">
                      {liveData?.title || liveExecution.browserTitle}
                    </div>
                    <div className="text-[11px] text-neutral-300 mt-1 line-clamp-2">
                      {liveExecution.goal}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(liveData?.items || []).slice(0, 3).map((it, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs"
                      >
                        <span className="font-medium text-neutral-100 block truncate">
                          {it.title}
                        </span>
                        {it.subtitle && (
                          <span className="text-[10px] text-neutral-400 block truncate mt-0.5">
                            {it.subtitle}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-24 h-1 rounded-full bg-neutral-600 mx-auto mt-2" />

                <div
                  className="absolute pointer-events-none transition-all duration-700 ease-out z-20"
                  style={{
                    left: `${cursorPos.x}%`,
                    top: `${cursorPos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="w-7 h-7 rounded-full bg-indigo-500/40 border-2 border-indigo-400 flex items-center justify-center shadow-lg">
                    <div className="w-2 h-2 rounded-full bg-indigo-200" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Steps History Tracker */}
      <div className="px-4 py-3 bg-[#0a0b12] border-t border-white/[0.06]">
        <div className="text-xs font-semibold text-neutral-300 mb-2 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              Amallar Ketma-ketligi ({Math.min(currentStepIdx + 1, Math.max(1, actions.length))} /{' '}
              {actions.length})
            </span>
          </span>
          <span className="text-[11px] text-emerald-400 font-medium truncate">
            {liveExecution.summary || 'Topşiriq bajarildi'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
          {actions.map((act, idx) => (
            <div
              key={act.id || idx}
              onClick={() => {
                setCurrentStepIdx(idx);
                if (act.x !== undefined && act.y !== undefined) {
                  setCursorPos({ x: act.x, y: act.y });
                }
              }}
              className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                idx === currentStepIdx
                  ? 'bg-indigo-600/20 border-indigo-500 text-white'
                  : idx < currentStepIdx
                  ? 'bg-white/[0.03] border-white/10 text-neutral-300 hover:border-indigo-500/40'
                  : 'bg-white/[0.01] border-white/[0.04] text-neutral-500'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[10px] text-indigo-400">
                  Qadam {act.stepNumber}
                </span>
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    idx <= currentStepIdx ? 'text-emerald-400' : 'text-neutral-600'
                  }`}
                />
              </div>
              <div className="font-medium text-[11px] truncate">{act.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
