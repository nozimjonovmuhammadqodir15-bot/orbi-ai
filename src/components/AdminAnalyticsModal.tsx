import React, { useState, useEffect } from 'react';
import { 
  X, 
  Users, 
  Eye, 
  TrendingUp, 
  MessageSquare, 
  Search, 
  Sparkles, 
  ShieldCheck, 
  Activity, 
  Clock, 
  Layers, 
  BarChart, 
  Filter, 
  RefreshCw,
  Globe2,
  Calendar
} from 'lucide-react';
import { AdminAnalyticsSummary } from '../types';

interface AdminAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminAnalyticsModal: React.FC<AdminAnalyticsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [data, setData] = useState<AdminAnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [filterMode, setFilterMode] = useState<string>('all');

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/analytics/summary');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.warn("Analytics fetch error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAnalytics();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredQueries = data?.recentQueries?.filter(q => {
    if (filterMode === 'all') return true;
    return q.mode === filterMode;
  }) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-[#0f111a] border border-white/10 shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-emerald-950/40 via-[#151824] to-[#11131c] border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Platforma Analitikasi & Foydalanuvchilar Tahlili</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Jonli Monitoring
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Saytga kirayotgan foydalanuvchilar oqimi va ular nimalar haqida so'rayotgani bo'yicha real-vaqt statistikasi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAnalytics}
              disabled={isLoading}
              title="Yangilash"
              className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors border border-white/10"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] relative overflow-hidden">
              <div className="flex items-center justify-between text-neutral-400 mb-1">
                <span className="text-xs">Jami Tashriflar</span>
                <Users className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-white">{data?.totalVisitors ?? 0}</div>
              <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Haqiqiy unikal qurilmalar</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] relative overflow-hidden">
              <div className="flex items-center justify-between text-neutral-400 mb-1">
                <span className="text-xs">Bugungi Tashrif</span>
                <Eye className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-black text-white">{data?.todayVisitors ?? 0}</div>
              <div className="text-[11px] text-sky-400 mt-1">
                Bugun kirganlar
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] relative overflow-hidden">
              <div className="flex items-center justify-between text-neutral-400 mb-1">
                <span className="text-xs">Yuborilgan So'rovlar</span>
                <MessageSquare className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-black text-white">{data?.totalMessages ?? 0}</div>
              <div className="text-[11px] text-purple-400 mt-1">
                Haqiqiy yuborilgan xabarlar
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] relative overflow-hidden">
              <div className="flex items-center justify-between text-neutral-400 mb-1">
                <span className="text-xs">Hozir Saytda (Online)</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <div className="text-2xl font-black text-emerald-300">{data?.activeNow ?? 1}</div>
              <div className="text-[11px] text-neutral-400 mt-1">
                So'nggi 5 daqiqada faol
              </div>
            </div>
          </div>

          {/* Top Topics (Odamlar nimalar haqida so'rayapti) */}
          <div className="p-5 rounded-2xl bg-[#141624] border border-white/[0.08]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-bold text-white">Eng Ommabop Qidiruv & Savol Mavzulari (Haqiqiy So'rovlar)</h4>
              </div>
              <span className="text-[11px] text-neutral-400">100% Haqiqiy tahlil</span>
            </div>

            {(!data?.topTopics || data.topTopics.length === 0) ? (
              <div className="text-center py-6 text-xs text-neutral-400 bg-white/[0.01] rounded-xl border border-white/[0.04]">
                Hozircha tizimda yetarli so'rovlar yozilmagan. Saytdan foydalanuvchilar savol berganda, eng ko'p so'ralgan mavzular avtomatik shu yerda aks etadi.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {data.topTopics.map((t, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-indigo-500/30 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="w-5 h-5 rounded-lg bg-indigo-500/20 text-indigo-300 font-mono text-[10px] flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-medium text-neutral-200 truncate">{t.topic}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.05] text-[10px] text-neutral-400">
                        {t.category}
                      </span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">
                        {t.count} ta
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Queries Live Feed */}
          <div className="p-5 rounded-2xl bg-[#141624] border border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-sky-400" />
                <h4 className="text-sm font-bold text-white">So'nggi Kelib Tushgan So'rovlar Oqimi (Live Feed)</h4>
              </div>

              {/* Mode filter pills */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 text-[11px]">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-2.5 py-0.5 rounded-lg transition-colors ${filterMode === 'all' ? 'bg-indigo-600 text-white font-semibold' : 'text-neutral-400'}`}
                >
                  Barchasi
                </button>
                <button
                  onClick={() => setFilterMode('computer_use')}
                  className={`px-2.5 py-0.5 rounded-lg transition-colors ${filterMode === 'computer_use' ? 'bg-indigo-600 text-white font-semibold' : 'text-neutral-400'}`}
                >
                  Computer Use
                </button>
                <button
                  onClick={() => setFilterMode('code')}
                  className={`px-2.5 py-0.5 rounded-lg transition-colors ${filterMode === 'code' ? 'bg-indigo-600 text-white font-semibold' : 'text-neutral-400'}`}
                >
                  Kod
                </button>
                <button
                  onClick={() => setFilterMode('general')}
                  className={`px-2.5 py-0.5 rounded-lg transition-colors ${filterMode === 'general' ? 'bg-indigo-600 text-white font-semibold' : 'text-neutral-400'}`}
                >
                  Chatbot
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {filteredQueries.length === 0 ? (
                <div className="text-center py-6 text-xs text-neutral-400">
                  Ushbu toifada hozircha yangi so'rov yo'q.
                </div>
              ) : (
                filteredQueries.map((q) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] flex flex-wrap items-center justify-between gap-2 text-xs hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="text-neutral-200 font-medium truncate">"{q.query}"</span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] shrink-0 font-mono text-neutral-400">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                        {q.mode}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md ${q.userType === 'registered' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-neutral-800 text-neutral-400'}`}>
                        {q.userType === 'registered' ? 'A' : 'Mehmon'}
                      </span>
                      <span>{q.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
