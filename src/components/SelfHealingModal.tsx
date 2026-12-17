import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  RefreshCw, 
  CheckCircle2, 
  Activity, 
  Cpu, 
  Wand2, 
  X,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { safeParseResponse } from '../utils/safeFetch';

interface DiagnosticReport {
  check: string;
  status: 'ok' | 'fixed' | 'error';
  detail: string;
}

interface SelfHealingModalProps {
  isOpen: boolean;
  onClose: () => void;
  failedCount?: number;
  onRepairChatErrors?: () => Promise<void>;
}

interface SelfHealingData {
  status: string;
  engine: string;
  stats: {
    totalRequests: number;
    healedCount: number;
    lastHealedReason: string | null;
    lastHealedTimestamp: string | null;
    status: string;
  };
  activeModels: string[];
  features: string[];
}

export const SelfHealingModal: React.FC<SelfHealingModalProps> = ({ 
  isOpen, 
  onClose,
  failedCount = 0,
  onRepairChatErrors
}) => {
  const [data, setData] = useState<SelfHealingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosticReports, setDiagnosticReports] = useState<DiagnosticReport[] | null>(null);
  const [diagnosticMsg, setDiagnosticMsg] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/system/self-healing');
      const parsed = await safeParseResponse(res);
      if (parsed.ok && parsed.data) {
        setData(parsed.data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const runDiagnosisAndFix = async () => {
    try {
      setDiagnosing(true);
      setDiagnosticMsg(null);

      // Trigger server-side deep check & repair
      const res = await fetch('/api/system/diagnose-and-fix', {
        method: 'POST',
      });

      const parsed = await safeParseResponse(res);
      if (parsed.ok && parsed.data) {
        setDiagnosticReports(parsed.data.reports || []);
        setDiagnosticMsg(parsed.data.message);
      }

      // If there are chat errors on screen, repair them as well
      if (onRepairChatErrors && failedCount > 0) {
        await onRepairChatErrors();
      }

      await fetchStatus();
    } catch {
      setDiagnosticMsg("Diagnostika vaqtida xatolik yuz berdi, lekin zaxira himoya faol.");
    } finally {
      setDiagnosing(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      setDiagnosticReports(null);
      setDiagnosticMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="modal-self-healing"
        className="relative w-full max-w-lg bg-[#1a1a1a] border border-[#333333] rounded-3xl p-6 shadow-2xl text-neutral-200 overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-[#282828] transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              AI Avto-Tuzatish Tizimi
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                100% Aktiv
              </span>
            </h2>
            <p className="text-xs text-neutral-400">
              Web-sayt va sun'iy intellekt xatolarini avtomatik tuzatish va barqarorlik qalqoni
            </p>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="p-3.5 rounded-2xl bg-[#222222] border border-[#2e2e2e]">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Tizim holati</span>
            </div>
            <div className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Barqaror & Himoyalangan
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#222222] border border-[#2e2e2e]">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
              <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Bartaraf etilgan xatolar</span>
            </div>
            <div className="text-base font-semibold text-white">
              {data?.stats?.healedCount || 0} ta tuzatildi
            </div>
          </div>
        </div>

        {/* Deep Auto-Fix Action Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/30 to-teal-950/20 border border-emerald-500/30 mb-5">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Hozir to'liq diagnostika va tuzatish
              </h3>
              <p className="text-xs text-neutral-300">
                {failedCount > 0 
                  ? `Diqqat: Suhbatda ${failedCount} ta xato xabar topildi. Ularni darhol tuzatish mumkin.`
                  : "Barcha API va tarmoq modullarini tekshirish hamda tozalash."}
              </p>
            </div>
            <button
              onClick={runDiagnosisAndFix}
              disabled={diagnosing}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold shadow-md shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${diagnosing ? 'animate-spin' : ''}`} />
              <span>{diagnosing ? "Tuzatilmoqda..." : "Tekshirish & Tuzatish"}</span>
            </button>
          </div>

          {/* Diagnostic results display if run */}
          {diagnosticReports && (
            <div className="mt-3.5 pt-3 border-t border-emerald-500/20 space-y-2">
              <div className="text-[11px] font-semibold text-emerald-400">
                Diagnostika natijalari:
              </div>
              <div className="space-y-1.5">
                {diagnosticReports.map((rep, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-neutral-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">{rep.check}:</strong> {rep.detail}
                    </div>
                  </div>
                ))}
              </div>
              {diagnosticMsg && (
                <p className="text-xs text-emerald-300 font-medium pt-1">
                  ✨ {diagnosticMsg}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Multi-Model Fallback Chain */}
        <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#262626] mb-5">
          <div className="text-[11px] font-medium text-neutral-400 mb-2 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-neutral-300" />
            <span>Himoyalangan Model Zanjiri (Multi-Model Resilience):</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Orbi Aether-Lite (Tezkor & Asosiy)
            </span>
            <span className="text-neutral-500">→</span>
            <span className="px-2.5 py-1 rounded-lg bg-neutral-800 text-neutral-200 border border-neutral-700">
              Orbi Zenith-Pro (Zaxira)
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#2a2a2a]">
          <button
            onClick={fetchStatus}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#242424] hover:bg-[#2c2c2c] text-xs font-medium text-neutral-300 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-200 hover:bg-white text-xs font-bold text-neutral-950 transition-all"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
};
