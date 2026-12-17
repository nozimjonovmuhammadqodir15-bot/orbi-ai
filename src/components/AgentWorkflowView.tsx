import React, { useState } from 'react';
import { AgentExecutionResult, AgentArtifact, AgentStep } from '../types';
import { 
  Bot, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Download, 
  Copy, 
  Check, 
  Mail, 
  Calendar, 
  Server, 
  FileText, 
  ExternalLink, 
  ChevronRight, 
  Sparkles,
  Play
} from 'lucide-react';

interface AgentWorkflowViewProps {
  agentResult: AgentExecutionResult;
}

export const AgentWorkflowView: React.FC<AgentWorkflowViewProps> = ({ agentResult }) => {
  const [copiedArtifactId, setCopiedArtifactId] = useState<string | null>(null);
  const [activeArtifactTab, setActiveArtifactTab] = useState<number>(0);

  const handleCopyArtifact = (art: AgentArtifact) => {
    navigator.clipboard.writeText(art.content);
    setCopiedArtifactId(art.id);
    setTimeout(() => setCopiedArtifactId(null), 2000);
  };

  const handleDownloadArtifact = (art: AgentArtifact) => {
    const blob = new Blob([art.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = art.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getArtifactIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="w-4 h-4 text-sky-400" />;
      case 'calendar':
        return <Calendar className="w-4 h-4 text-emerald-400" />;
      case 'deploy':
      case 'code':
        return <Server className="w-4 h-4 text-purple-400" />;
      case 'report':
      default:
        return <FileText className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="my-4 rounded-2xl border border-purple-500/30 bg-[#0e1017] shadow-2xl overflow-hidden font-sans text-xs">
      {/* Agent Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-900/30 via-[#151722] to-[#12131b] border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <Bot className="w-4 h-4 text-purple-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">Orbi Autonomous AI Agent</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Avtonom Bajarildi
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
              Topshiriq: <span className="text-neutral-200 font-medium">{agentResult.goal}</span>
            </p>
          </div>
        </div>

        <div className="text-[10px] font-mono text-purple-300 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20 hidden sm:block">
          Task ID: {agentResult.taskId.slice(-8)}
        </div>
      </div>

      {/* Execution Steps Tracker */}
      <div className="p-4 bg-[#0a0b10] border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] font-semibold text-neutral-300 flex items-center gap-1.5 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            Avtonom ReAct Sikli ({agentResult.steps.length} ta bosqich)
          </div>
          {agentResult.status === 'in_progress' ? (
            <span className="flex items-center gap-1.5 text-[10px] text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              Vositalar ishga tushirilmoqda...
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[10px] text-emerald-300 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Barcha qadamlar yakunlandi
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {agentResult.steps.map((step, idx) => (
            <div
              key={step.id || idx}
              className={`p-3 rounded-xl border transition-all ${
                step.status === 'in_progress'
                  ? 'bg-purple-950/20 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.1)]'
                  : 'bg-white/[0.02] border-white/[0.06] hover:border-purple-500/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-purple-300 font-mono px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/20">
                    0{idx + 1}
                  </span>
                  <h5 className="font-semibold text-neutral-200 text-xs">
                    {step.title}
                  </h5>
                </div>
                {step.status === 'in_progress' ? (
                  <Clock className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </div>

              {step.thought && (
                <div className="mt-1.5 p-2 rounded-lg bg-black/40 border border-white/[0.05] text-[11px] text-neutral-300 leading-relaxed">
                  <span className="text-purple-400 font-semibold mr-1.5">🧠 Fikr (Think):</span>
                  {step.thought}
                </div>
              )}

              {step.tool && step.tool !== 'finish' && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 font-mono font-medium">
                    ⚡ Amal (Tool): {step.tool}
                  </span>
                  {step.toolInput?.code && (
                    <span className="text-neutral-400 font-mono truncate max-w-[280px]">
                      {step.toolInput.code.slice(0, 50)}...
                    </span>
                  )}
                  {step.toolInput?.url && (
                    <span className="text-neutral-400 font-mono truncate max-w-[280px]">
                      {step.toolInput.url}
                    </span>
                  )}
                </div>
              )}

              {step.observation && (
                <div className="mt-1.5 p-2 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-[10px] text-emerald-300 font-mono">
                  <span className="text-emerald-400 font-semibold mr-1.5">👁️ Kuzatuv (Observe):</span>
                  {step.observation.stdout ||
                    step.observation.title ||
                    step.observation.findings ||
                    step.observation.message ||
                    (typeof step.observation === 'object' ? JSON.stringify(step.observation).slice(0, 220) : String(step.observation))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actionable Generated Artifacts */}
      {agentResult.artifacts && agentResult.artifacts.length > 0 && (
        <div className="p-4 bg-[#0d0e14]">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] font-semibold text-neutral-300 flex items-center gap-1.5 uppercase tracking-wider">
              {getArtifactIcon(agentResult.artifacts[activeArtifactTab]?.type || 'report')}
              Tayyorlangan Natija va Fayllar ({agentResult.artifacts.length})
            </div>

            <div className="flex items-center gap-1.5">
              {agentResult.artifacts.length > 1 && (
                <div className="flex items-center gap-1 mr-2 bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
                  {agentResult.artifacts.map((art, idx) => (
                    <button
                      key={art.id || idx}
                      onClick={() => setActiveArtifactTab(idx)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                        activeArtifactTab === idx
                          ? 'bg-purple-600 text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {art.fileName}
                    </button>
                  ))}
                </div>
              )}

              {agentResult.artifacts[activeArtifactTab]?.actionUrl && (
                <a
                  href={agentResult.artifacts[activeArtifactTab].actionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 transition-all font-medium text-[11px]"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Ishga tushirish</span>
                </a>
              )}

              {agentResult.artifacts[activeArtifactTab] && (
                <>
                  <button
                    onClick={() => {
                      const curArt = agentResult.artifacts?.[activeArtifactTab];
                      if (curArt) handleCopyArtifact(curArt);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.08] text-neutral-300 hover:text-white border border-white/[0.08] transition-all text-[11px]"
                    title="Nusxalash"
                  >
                    {copiedArtifactId === agentResult.artifacts[activeArtifactTab]?.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Nusxalandi</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Nusxa</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      const curArt = agentResult.artifacts?.[activeArtifactTab];
                      if (curArt) handleDownloadArtifact(curArt);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600/40 text-purple-200 border border-purple-500/40 transition-all font-medium text-[11px]"
                    title="Faylni yuklab olish"
                  >
                    <Download className="w-3 h-3" />
                    <span>Yuklab olish ({agentResult.artifacts[activeArtifactTab]?.fileName})</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Artifact Preview Card */}
          {agentResult.artifacts[activeArtifactTab] && (
            <div className="rounded-xl border border-white/[0.08] bg-[#090a0f] p-3.5 font-mono text-[11px]">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/[0.06] text-neutral-400">
                <span className="font-semibold text-neutral-300 flex items-center gap-1.5">
                  {getArtifactIcon(agentResult.artifacts[activeArtifactTab].type)}
                  {agentResult.artifacts[activeArtifactTab].title}
                </span>
                <span className="text-[10px] text-neutral-500">
                  {agentResult.artifacts[activeArtifactTab].fileName}
                </span>
              </div>
              <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap text-neutral-300 leading-relaxed font-mono selection:bg-purple-500/30">
                {agentResult.artifacts[activeArtifactTab].content}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Summary Footer */}
      {agentResult.summary && (
        <div className="px-4 py-2.5 bg-[#10121a] border-t border-white/[0.06] text-[11px] text-neutral-400 flex items-center justify-between">
          <span className="italic">{agentResult.summary}</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            100% Avtonomlik
          </span>
        </div>
      )}
    </div>
  );
};
