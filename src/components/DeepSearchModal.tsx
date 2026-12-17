import React, { useState } from 'react';
import { DeepSearchItem, MarketTicker } from '../types';
import { 
  X, 
  Search, 
  Zap, 
  Globe, 
  TrendingUp, 
  BookOpen, 
  Newspaper, 
  ExternalLink, 
  Sparkles, 
  Clock, 
  ArrowUpRight,
  Filter
} from 'lucide-react';

interface DeepSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertToChat?: (text: string) => void;
}

export const DeepSearchModal: React.FC<DeepSearchModalProps> = ({
  isOpen,
  onClose,
  onInsertToChat,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'news' | 'market' | 'academic'>('all');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string>('');
  const [results, setResults] = useState<DeepSearchItem[]>([]);
  const [latency, setLatency] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/deep-search/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim(), category }),
      });
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary || '');
        setResults(data.results || []);
        setLatency(data.latencyMs || 90);
      }
    } catch (err) {
      console.error('Deep search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const sampleQueries = [
    { title: 'Bitcoin & Kripto bozori holati', cat: 'market' as const },
    { title: 'Kvant kompyuterlari so\'nggi kashfiyotlari', cat: 'academic' as const },
    { title: 'O\'zbekiston iqtisodiyoti yangiliklari', cat: 'news' as const },
    { title: 'Sun\'iy intellekt AGI yangi modellari', cat: 'all' as const },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl h-[88vh] flex flex-col rounded-3xl bg-[#0e1017] border border-sky-500/30 shadow-[0_0_50px_rgba(14,165,233,0.15)] overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-sky-950/40 via-[#131622] to-[#10121a] border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(14,165,233,0.3)]">
              <Zap className="w-4 h-4 text-sky-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-wide">
                  Orbi Deep Search Engine
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-bold">
                  0.1s Real-Time API
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Dunyodagi eng yangi yangiliklar, birja kotirovkalari va ilmiy tadqiqotlar bazasi
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
            title="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input & Category Bar */}
        <div className="p-4 sm:p-5 bg-[#0a0b10] border-b border-white/[0.06] space-y-3">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <Search className="w-4 h-4 text-sky-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Qidiruv so'rovi: yangiliklar, fond bozori, ilmiy maqolalar yoki raqamlar..."
              className="w-full pl-11 pr-28 py-3 rounded-2xl bg-[#141620] border border-white/[0.1] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-sky-500/50 shadow-inner"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-semibold text-xs transition-all disabled:opacity-40 flex items-center gap-1.5 shadow-md shadow-sky-500/20"
            >
              {loading ? (
                <span>Qidirilmoqda...</span>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5 fill-black" />
                  <span>Tezkor Qidiruv</span>
                </>
              )}
            </button>
          </form>

          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-500 text-[11px] font-medium mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Manba:
            </span>
            {[
              { id: 'all', label: 'Barcha Manbalar', icon: Globe },
              { id: 'news', label: 'Tezkor Yangiliklar', icon: Newspaper },
              { id: 'market', label: 'Fond & Kripto Birjasi', icon: TrendingUp },
              { id: 'academic', label: 'Ilmiy Nashrlar (arXiv/Nature)', icon: BookOpen },
            ].map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
                    category === cat.id
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 font-semibold shadow-sm'
                      : 'bg-white/[0.03] text-neutral-400 hover:text-white border-white/[0.06]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#0c0d13]">
          {/* Latency & Summary Badge */}
          {latency !== null && (
            <div className="flex items-center justify-between text-xs text-neutral-400 pb-1 border-b border-white/[0.06]">
              <span className="flex items-center gap-1 font-mono text-emerald-400">
                <Clock className="w-3.5 h-3.5" />
                Javob tezligi: {latency} ms (Sub-soniyalik integratsiya)
              </span>
              <span className="text-neutral-500 font-mono">
                {results.length} ta tekshirilgan manba
              </span>
            </div>
          )}

          {summary && (
            <div className="p-4 rounded-2xl bg-sky-950/20 border border-sky-500/30 text-neutral-200 text-xs sm:text-sm leading-relaxed shadow-lg">
              <div className="flex items-center gap-1.5 font-bold text-sky-300 mb-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                Orbi Deep Intelligence Sintezi:
              </div>
              <p className="whitespace-pre-wrap">{summary}</p>
              {onInsertToChat && (
                <button
                  onClick={() => {
                    onInsertToChat(`[Deep Search Xulosasi]: ${summary}`);
                    onClose();
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 text-xs font-medium transition-all"
                >
                  <span>Chat suhbatiga qo'shish</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Results List */}
          {results.length > 0 ? (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Real-Vaqt Manbalari va Faktlar
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-sky-500/30 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1.5">
                        <span className="font-semibold text-sky-400">{item.source}</span>
                        {item.publishedTime && (
                          <span className="text-[10px] text-neutral-500">{item.publishedTime}</span>
                        )}
                      </div>
                      <h5 className="font-bold text-white text-xs mb-1.5 group-hover:text-sky-300 transition-colors">
                        {item.title}
                      </h5>
                      <p className="text-neutral-400 text-xs line-clamp-3 leading-relaxed">
                        {item.snippet}
                      </p>
                    </div>

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 pt-2 border-t border-white/[0.04] inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors"
                      >
                        <span className="truncate max-w-[240px]">{item.url}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 ml-auto" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : !loading && !summary ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mb-3 text-sky-400">
                <Globe className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">
                Real-Vaqt Qidiruv Tizimi Tayyor
              </h4>
              <p className="text-xs text-neutral-400 max-w-sm mb-5">
                Istalgan mavzuni kiritib, internetdagi eng yangi yangiliklar, birja ma'lumotlari yoki ilmiy maqolalarni 0.1s kechikish bilan oling.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 max-w-lg">
                {sampleQueries.map((sq, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setQuery(sq.title);
                      setCategory(sq.cat);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-neutral-300 hover:text-white text-xs transition-all"
                  >
                    ✦ {sq.title}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
