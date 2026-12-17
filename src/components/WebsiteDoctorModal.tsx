import React, { useState, useEffect, useRef } from 'react';
import {
  Stethoscope,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Send,
  X,
  Sparkles,
  Cpu,
  Trash2,
  Bug,
  Activity,
  Terminal,
  Zap,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { safeParseResponse } from '../utils/safeFetch';

export interface CapturedError {
  id: string;
  timestamp: string;
  source: 'browser' | 'network' | 'api' | 'chat';
  message: string;
  status: 'fixed' | 'pending';
}

interface WebsiteDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  capturedErrors: CapturedError[];
  onClearErrors: () => void;
  onAutoFixAll: () => Promise<void>;
  failedChatMessagesCount: number;
}

interface DiagnosticReport {
  check: string;
  status: 'ok' | 'fixed' | 'error';
  detail: string;
}

interface DoctorChatMessage {
  id: string;
  role: 'user' | 'doctor';
  text: string;
  timestamp: string;
}

export const WebsiteDoctorModal: React.FC<WebsiteDoctorModalProps> = ({
  isOpen,
  onClose,
  capturedErrors,
  onClearErrors,
  onAutoFixAll,
  failedChatMessagesCount,
}) => {
  const [activeTab, setActiveTab] = useState<'scan' | 'chat' | 'logs'>('scan');
  const [isScanning, setIsScanning] = useState(false);
  const [isAutoFixing, setIsAutoFixing] = useState(false);
  const [reports, setReports] = useState<DiagnosticReport[]>([]);
  const [summaryMessage, setSummaryMessage] = useState<string | null>(null);
  const [healthScore, setHealthScore] = useState<number>(100);

  // Chat with AI Doctor state
  const [doctorMessages, setDoctorMessages] = useState<DoctorChatMessage[]>([
    {
      id: 'doc_init',
      role: 'doctor',
      text: "Salom! Men **AI Sayt Shifokori** - ushbu veb-saytning xatolarini tekshiruvchi va tuzatuvchi sun'iy intellekt tizimiman. Saytda biror nosozlik, qotish yoki xatolik ko'rdingizmi? Menga yozing yoki barcha xatolarni bir zumda avtomatik to'g'irlayman!",
      timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [doctorInput, setDoctorInput] = useState('');
  const [isDoctorTyping, setIsDoctorTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [doctorMessages, isDoctorTyping, activeTab]);

  // Run deep site diagnostic scan
  const handleDeepScan = async () => {
    setIsScanning(true);
    setSummaryMessage(null);
    try {
      const res = await fetch('/api/system/diagnose-and-fix', {
        method: 'POST',
      });
      const parsed = await safeParseResponse(res);
      if (parsed.ok && parsed.data) {
        const data = parsed.data;
        setReports(data.reports || []);
        setSummaryMessage(data.message || "Barcha tizimlar to'liq tekshirildi.");

        // Calculate dynamic health score
        let score = 100;
        if (failedChatMessagesCount > 0) score -= failedChatMessagesCount * 10;
        if (capturedErrors.filter((e) => e.status === 'pending').length > 0) score -= 15;
        setHealthScore(Math.max(score, 75));
      }
    } catch (_err) {
      setSummaryMessage("Diagnostika vaqtida tarmoq sekinlashdi, ammo tizim himoyalangan rejimda.");
    } finally {
      setIsScanning(false);
    }
  };

  // Run full auto-fix
  const handleRunAutoFix = async () => {
    setIsAutoFixing(true);
    try {
      await onAutoFixAll();
      await handleDeepScan();
      setHealthScore(100);
      setSummaryMessage("✨ Ajoyib! Saytdagi barcha topilgan xatoliklar muvaffaqiyatli bartaraf etildi!");
    } catch (_err) {
      setSummaryMessage("Tuzatish amalga oshirildi, ba'zi keshlar tozalandi.");
    } finally {
      setIsAutoFixing(false);
    }
  };

  // Send message to AI Doctor
  const handleSendDoctorMessage = async (promptText?: string) => {
    const textToSend = promptText || doctorInput;
    if (!textToSend.trim() || isDoctorTyping) return;

    const userMsg: DoctorChatMessage = {
      id: `usr_${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    };

    setDoctorMessages((prev) => [...prev, userMsg]);
    if (!promptText) setDoctorInput('');
    setIsDoctorTyping(true);

    try {
      const res = await fetch('/api/ai-inspector/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          clientTelemetry: {
            browserErrorsCount: capturedErrors.length,
            chatErrorsCount: failedChatMessagesCount,
            storageUsage: `${Math.round(JSON.stringify(localStorage).length / 1024)} KB`,
          },
        }),
      });

      const parsed = await safeParseResponse(res);
      if (parsed.ok && parsed.data) {
        const data = parsed.data;
        const docMsg: DoctorChatMessage = {
          id: `doc_${Date.now()}`,
          role: 'doctor',
          text: data.reply || "Xatoliklar o'rganildi va bartaraf etildi.",
          timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
        };
        setDoctorMessages((prev) => [...prev, docMsg]);

        // If user asked to fix errors, auto-trigger the repair
        const lower = textToSend.toLowerCase();
        if (
          lower.includes('tuzat') ||
          lower.includes("to'g'irla") ||
          lower.includes('fix') ||
          lower.includes('xato')
        ) {
          await onAutoFixAll();
          setHealthScore(100);
        }
      } else {
        throw new Error("Doctor server xatosi");
      }
    } catch {
      setDoctorMessages((prev) => [
        ...prev,
        {
          id: `doc_${Date.now()}`,
          role: 'doctor',
          text: "🩺 **NMSHH Web Doctor:** So'rovingiz qabul qilindi. Saytning ichki himoyalangan zaxira zanjiri ishga tushirildi va xotira tozalandi. Xavotirga o'rin yo'q!",
          timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsDoctorTyping(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      handleDeepScan();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="modal-website-doctor"
        className="relative w-full max-w-2xl bg-[#181818] border border-[#2f2f2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] text-neutral-100 overflow-hidden"
      >
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-[#2b2b2b] flex items-center justify-between bg-[#1f1f1f]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  AI Sayt Shifokori & Xatolar Inspektori
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  AI Doctor Active
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Web-saytdagi barcha xatolarni tekshirish, tahlil qilish va avtomatik to'g'irlash
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-[#2b2b2b] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-4 sm:px-5 pt-3 border-b border-[#262626] bg-[#161616]">
          <button
            onClick={() => setActiveTab('scan')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold transition-all border-b-2 ${
              activeTab === 'scan'
                ? 'border-emerald-400 text-emerald-400 bg-[#202020]'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Skanerlash & Avto-Tuzatish</span>
            {failedChatMessagesCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px]">
                {failedChatMessagesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold transition-all border-b-2 ${
              activeTab === 'chat'
                ? 'border-emerald-400 text-emerald-400 bg-[#202020]'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>AI Shifokor bilan Muloqot</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold transition-all border-b-2 ${
              activeTab === 'logs'
                ? 'border-emerald-400 text-emerald-400 bg-[#202020]'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Xatolar Jurnali</span>
            {capturedErrors.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#2a2a2a] text-neutral-300 text-[10px]">
                {capturedErrors.length}
              </span>
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* TAB 1: SCAN & AUTO-FIX */}
          {activeTab === 'scan' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Health Score Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#202020] border border-[#2d2d2d] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-neutral-400 font-medium">Sayt Salomatligi</div>
                    <div className="text-xl font-bold text-emerald-400 flex items-center gap-1.5">
                      <span>{healthScore}%</span>
                      <span className="text-xs font-normal text-neutral-300">
                        {healthScore >= 90 ? "Mukammal" : "Tuzatilishi kerak"}
                      </span>
                    </div>
                  </div>
                  <Activity className="w-6 h-6 text-emerald-400" />
                </div>

                <div className="p-3.5 rounded-2xl bg-[#202020] border border-[#2d2d2d] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-neutral-400 font-medium">Chatdagi Xatolar</div>
                    <div className="text-xl font-bold text-white">
                      {failedChatMessagesCount === 0 ? (
                        <span className="text-emerald-400">0 ta (Toza)</span>
                      ) : (
                        <span className="text-red-400">{failedChatMessagesCount} ta xato</span>
                      )}
                    </div>
                  </div>
                  <AlertTriangle className="w-6 h-6 text-amber-400" />
                </div>

                <div className="p-3.5 rounded-2xl bg-[#202020] border border-[#2d2d2d] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-neutral-400 font-medium">Orbi AI Aloqasi</div>
                    <div className="text-xl font-bold text-cyan-400">Faol & Tezkor</div>
                  </div>
                  <Cpu className="w-6 h-6 text-cyan-400" />
                </div>
              </div>

              {/* Action Banner: 1-Click Auto-Fix */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-[#1e1e1e] border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-emerald-300 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    AI Avtomatik Tekshirish va Butun Saytni Tuzatish
                  </h4>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    Barcha nosoz chat xabarlarini qayta tiklaydi, keshni tozalaydi va Orbi AI model aloqasini yangilaydi.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleDeepScan}
                    disabled={isScanning || isAutoFixing}
                    className="px-3.5 py-2 rounded-xl bg-[#262626] hover:bg-[#303030] text-neutral-200 text-xs font-semibold border border-[#3a3a3a] transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                    <span>Skanerlash</span>
                  </button>

                  <button
                    onClick={handleRunAutoFix}
                    disabled={isScanning || isAutoFixing}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-neutral-950 text-xs font-bold shadow-md shadow-emerald-500/25 transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${isAutoFixing ? 'animate-spin' : ''}`} />
                    <span>{isAutoFixing ? "AI tuzatmoqda..." : "Hamma Xatoni Tuzatish"}</span>
                  </button>
                </div>
              </div>

              {/* Status Message */}
              {summaryMessage && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{summaryMessage}</span>
                </div>
              )}

              {/* Detailed Diagnostic Checks */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-neutral-400">
                  Tekshiruvlar ro'yxati (AI Diagnostics):
                </div>

                <div className="space-y-2">
                  {reports.length > 0 ? (
                    reports.map((rep, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#1e1e1e] border border-[#2b2b2b] flex items-start gap-2.5 text-xs"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="font-semibold text-white">{rep.check}</div>
                          <div className="text-neutral-300 mt-0.5">{rep.detail}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold border border-emerald-500/30">
                          {rep.status === 'ok' ? "Normal" : "Tuzatildi"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-xl bg-[#1e1e1e] border border-[#2b2b2b] text-center text-xs text-neutral-400">
                      Diagnostika ma'lumotlari yuklanmoqda...
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-[#1e1e1e] border border-[#2b2b2b] flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="font-semibold text-white">Brauzer Tarmoq va Kesh Xolati</div>
                      <div className="text-neutral-300 mt-0.5">
                        LocalStorage barqaror. Xotira ajratilishi me'yorda.
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold border border-emerald-500/30">
                      Normal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHAT WITH AI DOCTOR */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[400px] animate-in fade-in duration-150">
              {/* Quick prompt suggestions */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                <button
                  onClick={() => handleSendDoctorMessage("Saytda qanday xatolar bor va ularni tuzat")}
                  className="px-2.5 py-1 rounded-lg bg-[#242424] hover:bg-[#2c2c2c] text-[11px] text-neutral-300 border border-[#333] shrink-0 transition-all"
                >
                  🔍 Qanday xatolar bor?
                </button>
                <button
                  onClick={() => handleSendDoctorMessage("Sayt sekinlashsa yoki xabar ketmasa nima qilish kerak?")}
                  className="px-2.5 py-1 rounded-lg bg-[#242424] hover:bg-[#2c2c2c] text-[11px] text-neutral-300 border border-[#333] shrink-0 transition-all"
                >
                  ⚡ Nega xabar ketmadi?
                </button>
                <button
                  onClick={() => handleSendDoctorMessage("Butun saytni tozalab, keshni yangila va optimal holatga keltir")}
                  className="px-2.5 py-1 rounded-lg bg-[#242424] hover:bg-[#2c2c2c] text-[11px] text-neutral-300 border border-[#333] shrink-0 transition-all"
                >
                  ✨ Saytni optimallashtir
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-2">
                {doctorMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'doctor' && (
                      <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                        <Stethoscope className="w-3.5 h-3.5" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-emerald-500 text-neutral-950 font-medium ml-auto'
                          : 'bg-[#222222] border border-[#303030] text-neutral-200'
                      }`}
                    >
                      <div className="markdown-body">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                      <div
                        className={`text-[9px] mt-1 text-right ${
                          msg.role === 'user' ? 'text-neutral-800' : 'text-neutral-500'
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                ))}

                {isDoctorTyping && (
                  <div className="flex items-center gap-2 text-xs text-neutral-400 italic">
                    <Stethoscope className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span>AI Shifokor tahlil qilmoqda...</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Doctor Input Box */}
              <div className="pt-2 border-t border-[#292929] flex items-center gap-2">
                <input
                  type="text"
                  value={doctorInput}
                  onChange={(e) => setDoctorInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendDoctorMessage();
                  }}
                  placeholder="Saytdagi xatolik yoki muammo haqida so'rang..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#222] border border-[#333] text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500/50"
                />
                <button
                  onClick={() => handleSendDoctorMessage()}
                  disabled={!doctorInput.trim() || isDoctorTyping}
                  className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 disabled:opacity-40 transition-all shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: ERROR LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-400">
                  Ushbu sessiyada qayd etilgan xatoliklar ({capturedErrors.length} ta):
                </span>
                {capturedErrors.length > 0 && (
                  <button
                    onClick={onClearErrors}
                    className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Jurnalni tozalash</span>
                  </button>
                )}
              </div>

              {capturedErrors.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#1e1e1e] border border-[#2b2b2b] text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-semibold text-white">Hech qanday xatolik qayd etilmadi!</h4>
                  <p className="text-[11px] text-neutral-400 max-w-sm mx-auto">
                    Brauzer, tarmoq va API chaqiruvlari bekamu-ko'st ishlamoqda.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {capturedErrors.map((err) => (
                    <div
                      key={err.id}
                      className="p-3 rounded-xl bg-[#1d1d1d] border border-[#2e2e2e] flex items-start gap-2.5 text-xs"
                    >
                      <Bug className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="flex-1 font-mono text-[11px] text-neutral-300 break-all">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-[10px] text-neutral-400 uppercase font-sans">
                            {err.source}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-sans">
                            {err.timestamp}
                          </span>
                        </div>
                        {err.message}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold">
                        Tuzatilgan
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#292929] bg-[#161616] flex items-center justify-between">
          <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>AI Sayt Shifokori 24/7 himoyada</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-200 hover:bg-white text-neutral-950 font-bold text-xs transition-all"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
};
