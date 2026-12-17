import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  ShieldCheck,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Send,
  ExternalLink,
  Bot,
  X,
  Loader2,
  UserCheck,
  AlertCircle,
  FileText,
  Mail,
} from 'lucide-react';
import {
  ComputerUseExecution,
  ComputerUseLiveItem,
  ComputerUsePendingConfirmation,
  UserAccount,
} from '../types';
import { getWorkspaceAccessToken } from '../firebase';

interface DualCursorCoworkBrowserProps {
  execution?: ComputerUseExecution;
  currentUser?: UserAccount | null;
  onRunCustomTask?: (taskPrompt: string) => void;
  onExecuteLiveCommand?: (
    goal: string,
    targetUrl?: string
  ) => Promise<ComputerUseExecution | null>;
  className?: string;
  isEmbedded?: boolean;
}

export const DualCursorCoworkBrowser: React.FC<DualCursorCoworkBrowserProps> = ({
  execution: propExecution,
  currentUser,
  onRunCustomTask,
  onExecuteLiveCommand,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [execution, setExecution] = useState<ComputerUseExecution | undefined>(
    propExecution
  );
  useEffect(() => {
    setExecution(propExecution);
  }, [propExecution]);

  // User mouse tracking inside the browser viewport
  const [userCursorPos, setUserCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [isUserHovering, setIsUserHovering] = useState<boolean>(false);
  const [userClickEffect, setUserClickEffect] = useState<{ x: number; y: number } | null>(null);

  // Orbi AI Agent autonomous cursor state
  const [orbiCursorPos, setOrbiCursorPos] = useState<{ x: number; y: number }>({
    x: propExecution?.cursorX ?? 48,
    y: propExecution?.cursorY ?? 48,
  });
  const [orbiActionText, setOrbiActionText] = useState<string>(
    propExecution?.actions?.[0]?.description || 'Veb-sahifani tahlil qilmoqda'
  );
  const [isOrbiClicking, setIsOrbiClicking] = useState<boolean>(false);

  // URL navigation & command bar state
  const [urlInput, setUrlInput] = useState<string>(
    propExecution?.currentUrl || 'https://www.google.com'
  );
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isExecutingTask, setIsExecutingTask] = useState<boolean>(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  // Confirmation dialog state for mutating Workspace actions
  const [confirmState, setConfirmState] = useState<
    ComputerUsePendingConfirmation | undefined
  >(propExecution?.pendingConfirmation);
  const [isConfirmingAction, setIsConfirmingAction] = useState<boolean>(false);
  const [confirmFeedback, setConfirmFeedback] = useState<{
    ok: boolean;
    message: string;
    resultUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (execution?.currentUrl) {
      setUrlInput(execution.currentUrl);
    }
    setConfirmState(execution?.pendingConfirmation);
    setConfirmFeedback(null);
  }, [execution?.id, execution?.currentUrl, execution?.pendingConfirmation]);

  const userName = currentUser?.name?.split(' ')[0] || 'Siz';

  // Animate Orbi cursor through real actions returned by the server
  useEffect(() => {
    const actions = execution?.actions;
    if (!actions || actions.length === 0 || isExecutingTask) return;

    let cancelled = false;
    let idx = 0;

    const stepThrough = () => {
      if (cancelled) return;
      const act = actions[idx % actions.length];
      if (act) {
        setOrbiCursorPos({
          x: Math.max(8, Math.min(90, act.x ?? 48)),
          y: Math.max(15, Math.min(86, act.y ?? 50)),
        });
        setOrbiActionText(act.description || act.target || 'Bajarildi');
        if (act.type === 'click') {
          setIsOrbiClicking(true);
          setTimeout(() => !cancelled && setIsOrbiClicking(false), 380);
        }
      }
      idx += 1;
    };

    stepThrough();
    const interval = setInterval(stepThrough, 2600);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [execution?.id, execution?.actions, isExecutingTask]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setUserCursorPos({
      x: Math.max(2, Math.min(98, x)),
      y: Math.max(2, Math.min(98, y)),
    });
    setIsUserHovering(true);
  };

  const handleMouseLeave = () => {
    setIsUserHovering(false);
  };

  const handleUserClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setUserClickEffect({ x, y });
    setTimeout(() => setUserClickEffect(null), 500);
  };

  const runLiveWebCommand = async (goalText: string, overrideUrl?: string) => {
    const cleanGoal = goalText.trim();
    if (!cleanGoal || isExecutingTask) return;

    setIsExecutingTask(true);
    setAgentError(null);
    setOrbiActionText(`Bajarilmoqda: "${cleanGoal.slice(0, 32)}"...`);
    setOrbiCursorPos({ x: 50, y: 24 });

    try {
      let nextExec: ComputerUseExecution | null = null;
      if (onExecuteLiveCommand) {
        nextExec = await onExecuteLiveCommand(
          cleanGoal,
          overrideUrl || urlInput.trim()
        );
      } else {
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
            goal: cleanGoal,
            targetUrl: overrideUrl || urlInput.trim() || undefined,
            plugin: execution?.pluginId
              ? {
                  id: execution.pluginId,
                  name: execution.pluginName,
                  websiteUrl: overrideUrl || execution.currentUrl,
                  account: execution.accountIdentifier
                    ? { identifier: execution.accountIdentifier }
                    : undefined,
                }
              : undefined,
            deviceType: execution?.deviceType || 'desktop',
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Web Agent xatolik berdi.');
        }
        nextExec = data as ComputerUseExecution;
      }

      if (nextExec) {
        setExecution(nextExec);
        setUrlInput(nextExec.currentUrl || urlInput);
        setOrbiCursorPos({
          x: nextExec.cursorX ?? 48,
          y: nextExec.cursorY ?? 52,
        });
        setOrbiActionText(nextExec.summary || 'Vazifa bajarildi');
      }
      if (onRunCustomTask) {
        onRunCustomTask(cleanGoal);
      }
      setCustomPrompt('');
    } catch (err: any) {
      setAgentError(err?.message || 'Saytga ulanişda xatolik yuz berdi.');
      setOrbiActionText('Xatolik yuz berdi');
    } finally {
      setIsExecutingTask(false);
    }
  };

  const handleConfirmWorkspaceAction = async () => {
    if (!confirmState || isConfirmingAction) return;
    const token = getWorkspaceAccessToken();
    if (!token) {
      setConfirmFeedback({
        ok: false,
        message:
          "Google Workspace sessiyasi topilmadi. Pluginlar oynasidan Google akkauntingizni qayta ulang.",
      });
      return;
    }

    setIsConfirmingAction(true);
    setConfirmFeedback(null);
    try {
      const res = await fetch('/api/workspace/execute-confirmed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          service: confirmState.service,
          payload: confirmState.payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Amalni bajarib bölmadi.');
      }
      setConfirmState({
        ...confirmState,
        status: 'confirmed',
        resultUrl: data.resultUrl,
      });
      setConfirmFeedback({
        ok: true,
        message: data.message || 'Muvaffaqiyatli bajarildi!',
        resultUrl: data.resultUrl,
      });
      setOrbiActionText('Tasdiqlangan amal bajarildi!');
    } catch (err: any) {
      setConfirmFeedback({
        ok: false,
        message: err?.message || 'Workspace API xatoligi yuz berdi.',
      });
    } finally {
      setIsConfirmingAction(false);
    }
  };

  const handleCancelConfirmation = () => {
    if (!confirmState) return;
    setConfirmState({ ...confirmState, status: 'cancelled' });
    setConfirmFeedback({
      ok: false,
      message: 'Amal foydalanuvchi tomonidan bekor qilindi.',
    });
  };

  const handleItemClick = (item: ComputerUseLiveItem) => {
    setOrbiCursorPos({ x: item.x || 48, y: item.y || 52 });
    setIsOrbiClicking(true);
    setTimeout(() => setIsOrbiClicking(false), 400);
    if (item.url && /^https?:\/\//i.test(item.url)) {
      setUrlInput(item.url);
      runLiveWebCommand(`"${item.title}" sahifasini och va tahlil qil`, item.url);
    }
  };

  const liveData = execution?.livePageData;
  const activeUrl = execution?.currentUrl || urlInput;
  const pageTitle = liveData?.title || execution?.browserTitle || 'Orbi Live Web Agent';
  const activeDomain =
    liveData?.domain ||
    (() => {
      try {
        return new URL(activeUrl).hostname.replace(/^www\./, '');
      } catch {
        return 'web';
      }
    })();

  return (
    <div className={`w-full flex flex-col font-sans select-none ${className}`}>
      {/* Header Metadata Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 gap-3 border-b border-white/[0.08] mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight truncate">
              {execution?.pluginName || activeDomain} · Jonli Web AI Agent
            </h3>
            {execution?.accountIdentifier && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{execution.accountIdentifier}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 mt-0.5 line-clamp-1">
            {execution?.summary ||
              'Orbi real veb-sahifalar va ulangan akkauntingiz orqali buyruqlarni bajaradi.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={activeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-neutral-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
            <span>Haqiqiy oynada oçiş</span>
          </a>
        </div>
      </div>

      {/* Interactive Browser Viewport Frame */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleUserClick}
        className="w-full rounded-2xl border border-neutral-800 bg-[#14161d] shadow-2xl overflow-hidden relative transition-all"
        style={{ cursor: 'crosshair' }}
      >
        {/* Browser Chrome Bar */}
        <div className="px-3 sm:px-4 py-2 bg-[#1c1e27] border-b border-neutral-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            </div>

            <div className="flex items-center gap-2 px-3 py-1 rounded-t-lg bg-[#14161d] border-t border-x border-neutral-700/60 text-xs font-medium text-neutral-200 max-w-[230px]">
              <Globe className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span className="truncate">{pageTitle}</span>
              <X className="w-3 h-3 text-neutral-500 shrink-0" />
            </div>
          </div>

          <div className="text-[11px] text-neutral-400 font-mono shrink-0">
            {liveData?.isRealFetch ? 'Live DOM Fetch' : 'Workspace / Web Bridge'}
          </div>
        </div>

        {/* Editable URL Bar Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            runLiveWebCommand(`${urlInput} sahifasini och va asosiy ma'lumotlarni öqi`, urlInput);
          }}
          className="px-3 sm:px-4 py-2 bg-[#181a22] border-b border-neutral-800 flex items-center gap-2 text-xs"
        >
          <div className="flex items-center gap-1 text-neutral-400 shrink-0">
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="p-1 hover:text-white rounded hover:bg-white/[0.05]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="p-1 hover:text-white rounded hover:bg-white/[0.05]"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                runLiveWebCommand(
                  execution?.goal || `${urlInput} sahifasini yangila`,
                  urlInput
                );
              }}
              disabled={isExecutingTask}
              className="p-1 hover:text-white rounded hover:bg-white/[0.05] cursor-pointer"
              title="Sahifani qayta yuklash"
            >
              {isExecutingTask ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-400" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="flex-1 px-3 py-1 rounded-lg bg-[#0f1117] border border-neutral-700/60 flex items-center gap-2 text-neutral-200 font-mono text-[11px] sm:text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <input
              type="text"
              value={urlInput}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 bg-transparent text-white outline-none truncate"
              placeholder="https://..."
            />
          </div>

          <button
            type="submit"
            disabled={isExecutingTask}
            onClick={(e) => e.stopPropagation()}
            className="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs text-neutral-200 font-medium cursor-pointer shrink-0"
          >
            Oçiş
          </button>
        </form>

        {/* Main Viewport Canvas */}
        <div className="relative w-full min-h-[340px] p-4 sm:p-6 bg-[#101218] overflow-hidden select-text">
          {agentError && (
            <div className="mb-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{agentError}</span>
            </div>
          )}

          {/* Confirmation Card for Google Workspace Writes (Gmail Send / Docs Create) */}
          {confirmState && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mb-4 p-4 rounded-xl bg-[#181c28] border border-orange-500/40 shadow-lg space-y-3 relative z-10"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                    {confirmState.service === 'gmail_send' ? (
                      <Mail className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {confirmState.title}
                    </h4>
                    <p className="text-xs text-neutral-300 mt-0.5">
                      {confirmState.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Editable/Inspectable Payload Summary */}
              {confirmState.service === 'gmail_send' && (
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 text-xs space-y-1 text-neutral-300">
                  <div>
                    <span className="text-neutral-500">Kimga:</span>{' '}
                    <span className="text-white font-medium">
                      {confirmState.payload?.to || '(Kiritilmagan)'}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500">Mavzu:</span>{' '}
                    <span className="text-white font-medium">
                      {confirmState.payload?.subject}
                    </span>
                  </div>
                  <div className="pt-1 text-neutral-300 whitespace-pre-wrap line-clamp-3">
                    {confirmState.payload?.body}
                  </div>
                </div>
              )}

              {confirmState.service === 'docs_create' && (
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 text-xs space-y-1 text-neutral-300">
                  <div>
                    <span className="text-neutral-500">Hujjat nomi:</span>{' '}
                    <span className="text-white font-medium">
                      {confirmState.payload?.title}
                    </span>
                  </div>
                  <div className="pt-1 text-neutral-300 whitespace-pre-wrap line-clamp-3">
                    {confirmState.payload?.content}
                  </div>
                </div>
              )}

              {confirmFeedback && (
                <div
                  className={`p-2.5 rounded-lg text-xs flex items-center justify-between gap-2 border ${
                    confirmFeedback.ok
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}
                >
                  <span>{confirmFeedback.message}</span>
                  {confirmFeedback.resultUrl && (
                    <a
                      href={confirmFeedback.resultUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold shrink-0"
                    >
                      Oçiş →
                    </a>
                  )}
                </div>
              )}

              {confirmState.status === 'pending' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isConfirmingAction}
                    onClick={handleConfirmWorkspaceAction}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {isConfirmingAction ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {confirmState.service === 'gmail_send'
                        ? 'Tasdiqlash va Yuboriş'
                        : 'Tasdiqlash va Yaratiş'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={isConfirmingAction}
                    onClick={handleCancelConfirmation}
                    className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 text-xs font-medium cursor-pointer"
                  >
                    Bekor qiliş
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Real Live DOM / Workspace Content Grid */}
          <div className="space-y-3 relative z-10">
            <div className="flex items-center justify-between text-xs border-b border-white/[0.07] pb-2">
              <div className="font-semibold text-white truncate">{pageTitle}</div>
              <span className="text-[11px] text-neutral-400 shrink-0">
                {liveData?.items?.length || 0} ta real element
              </span>
            </div>

            {liveData?.items && liveData.items.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {liveData.items.map((item, idx) => {
                  const isPlayStoreItem = Boolean(item.url && item.url.includes('play.google.com/store/apps/details'));
                  return (
                    <div
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleItemClick(item);
                      }}
                      className="p-3 rounded-xl bg-[#181b24] hover:bg-[#1e222e] border border-white/[0.08] hover:border-orange-500/40 text-left transition-all cursor-pointer group flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-neutral-100 group-hover:text-orange-300 line-clamp-1">
                            {item.title}
                          </span>
                          {item.url && (
                            <ExternalLink className="w-3 h-3 text-neutral-500 group-hover:text-orange-400 shrink-0 mt-0.5" />
                          )}
                        </div>
                        {item.subtitle && (
                          <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                      {isPlayStoreItem && item.url && (
                        <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06]">
                          <span className="text-[10px] text-emerald-400 font-medium">
                            Play Marketda mavjud
                          </span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-2 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold transition-colors"
                          >
                            Yuklaş / Oçiş →
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#161922] border border-white/[0.07] text-xs text-neutral-300 leading-relaxed">
                {liveData?.excerpt ||
                  execution?.viewportContent ||
                  `${activeDomain} saytiga kirildi. Pastdagi buyruq maydonidan sayt bo'yicha istalgan topshiriq bering.`}
              </div>
            )}

            {liveData?.excerpt && liveData.items && liveData.items.length > 0 && (
              <div className="p-3 rounded-xl bg-black/35 border border-white/[0.06] text-[11px] text-neutral-400 leading-relaxed line-clamp-3">
                {liveData.excerpt}
              </div>
            )}
          </div>

          {/* 1. USER MOUSE CURSOR ("Siz") */}
          {isUserHovering && userCursorPos && (
            <div
              className="absolute pointer-events-none z-30 transition-transform duration-75 ease-out"
              style={{
                left: `${userCursorPos.x}%`,
                top: `${userCursorPos.y}%`,
                transform: 'translate(-2px, -2px)',
              }}
            >
              <div className="relative">
                <svg
                  className="w-5 h-5 text-blue-500 drop-shadow-[0_2px_8px_rgba(59,130,246,0.8)]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M4 2l16 11-8.5 1.5-4 7.5L4 2z" />
                </svg>
                <div className="absolute left-4 top-2 px-2 py-0.5 rounded-md bg-[#1d4ed8] text-white font-semibold text-[11px] shadow-md whitespace-nowrap">
                  {userName}
                </div>
              </div>
            </div>
          )}

          {userClickEffect && (
            <div
              className="absolute pointer-events-none z-20"
              style={{
                left: `${userClickEffect.x}%`,
                top: `${userClickEffect.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <span className="inline-block w-6 h-6 rounded-full border-2 border-blue-400 opacity-70" />
            </div>
          )}

          {/* 2. ORBI AI AGENT CURSOR ("Orbi") */}
          <div
            className="absolute pointer-events-none z-30 transition-all duration-700 ease-out"
            style={{
              left: `${orbiCursorPos.x}%`,
              top: `${orbiCursorPos.y}%`,
              transform: 'translate(-2px, -2px)',
            }}
          >
            <div className="relative">
              <svg
                className="w-5 h-5 text-[#f97316] drop-shadow-[0_2px_8px_rgba(249,115,22,0.9)]"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M4 2l16 11-8.5 1.5-4 7.5L4 2z" />
              </svg>

              {isOrbiClicking && (
                <span className="absolute -top-1.5 -left-1.5 w-7 h-7 rounded-full border-2 border-orange-400 opacity-85" />
              )}

              <div className="absolute left-4 top-2 px-2 py-0.5 rounded-md bg-[#ea580c] text-white font-semibold text-[11px] shadow-md whitespace-nowrap">
                Orbi
              </div>

              <div className="absolute left-4 top-8 px-2 py-0.5 rounded-md bg-black/90 text-[10px] text-neutral-200 font-mono border border-white/10 max-w-[240px] truncate shadow-md">
                {orbiActionText}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Live Command Execution Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="px-3 sm:px-4 py-3 bg-[#111218] border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-neutral-400 flex items-center gap-1 mr-1">
              <Bot className="w-3.5 h-3.5 text-orange-400" />
              <span>Tez buyruqlar:</span>
            </span>
            <button
              type="button"
              disabled={isExecutingTask}
              onClick={() =>
                runLiveWebCommand(
                  `${activeDomain} saytini qayta öqib asosiy havolalarni körsat`,
                  activeUrl
                )
              }
              className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-neutral-200 border border-white/10 text-[11px] cursor-pointer"
            >
              Sahifani skanerlaş
            </button>
            {(execution?.pluginId === 'play_store' || activeDomain.includes('play.google.com')) && (
              <button
                type="button"
                disabled={isExecutingTask}
                onClick={() =>
                  runLiveWebCommand(
                    customPrompt.trim() || 'Play Marketdan FC Mobile ilovasini top va yukla',
                    'https://play.google.com/store/apps'
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] cursor-pointer"
              >
                Play Marketdan qidiriş
              </button>
            )}
            {execution?.pluginId === 'gmail' && (
              <button
                type="button"
                disabled={isExecutingTask}
                onClick={() =>
                  runLiveWebCommand('Gmaildan oxirgi kelgan xatlarni öqi', 'https://mail.google.com')
                }
                className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-neutral-200 border border-white/10 text-[11px] cursor-pointer"
              >
                Kiruvçi xatlarni öqiş
              </button>
            )}
          </div>

          <div className="w-full sm:w-auto flex-1 max-w-md flex items-center gap-1.5">
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  runLiveWebCommand(customPrompt);
                }
              }}
              placeholder={`${activeDomain} ichida nima qilsin?`}
              disabled={isExecutingTask}
              className="flex-1 bg-[#1a1b24] text-white text-xs px-3 py-1.5 rounded-xl border border-neutral-700 outline-none focus:border-orange-500"
            />
            <button
              type="button"
              onClick={() => runLiveWebCommand(customPrompt)}
              disabled={isExecutingTask || !customPrompt.trim()}
              className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              {isExecutingTask ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Send className="w-3 h-3" />
              )}
              <span>Bajariş</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
