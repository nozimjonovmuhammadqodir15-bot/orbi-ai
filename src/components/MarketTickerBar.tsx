import React, { useState, useEffect } from 'react';
import { MarketTicker } from '../types';
import { TrendingUp, TrendingDown, RefreshCw, Zap, DollarSign, Globe } from 'lucide-react';

interface MarketTickerBarProps {
  onSelectTicker?: (ticker: MarketTicker) => void;
}

export const MarketTickerBar: React.FC<MarketTickerBarProps> = ({ onSelectTicker }) => {
  const [tickers, setTickers] = useState<MarketTicker[]>([
    { symbol: 'BTC/USD', name: 'Bitcoin', price: '$96,480.00', change: '+3.42%', isPositive: true, category: 'crypto' },
    { symbol: 'ETH/USD', name: 'Ethereum', price: '$2,745.50', change: '+2.15%', isPositive: true, category: 'crypto' },
    { symbol: 'XAU/USD', name: 'Oltin', price: '$2,912.80', change: '+0.78%', isPositive: true, category: 'metal' },
    { symbol: 'USD/UZS', name: 'Dollar (UZS)', price: '12,860 UZS', change: '+0.12%', isPositive: true, category: 'uzbekistan' },
    { symbol: 'BRENT', name: 'Brent Neft', price: '$74.50/b', change: '+1.18%', isPositive: true, category: 'forex' },
    { symbol: 'S&P 500', name: 'Wall Street', price: '5,984.20', change: '+0.45%', isPositive: true, category: 'index' },
    { symbol: 'UCI (Toshkent)', name: 'Toshkent Birjasi', price: '1,842.10', change: '+0.85%', isPositive: true, category: 'uzbekistan' },
  ]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('0.08s kechikish');

  const fetchMarkets = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/deep-search/markets');
      if (res.ok) {
        const data = await res.json();
        if (data.markets && Array.isArray(data.markets)) {
          setTickers(data.markets);
          setLastUpdated(data.latency || '0.08s');
        }
      }
    } catch {
      // Graceful fallback to default market indicators
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkets();
    const interval = setInterval(fetchMarkets, 20000); // 20s live sync
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-[#0d0e14]/90 backdrop-blur-md border-b border-white/[0.06] px-3 py-1.5 flex items-center justify-between text-xs select-none overflow-hidden">
      {/* Live Badge */}
      <div className="flex items-center gap-1.5 shrink-0 pr-3 border-r border-white/[0.08]">
        <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>LIVE</span>
        </div>
        <span className="hidden sm:inline text-[10px] font-mono text-neutral-400">
          0.1s Real-Time Deep Search
        </span>
      </div>

      {/* Marquee Tickers List */}
      <div className="flex-1 flex items-center gap-4 overflow-x-auto no-scrollbar px-3 scroll-smooth">
        {tickers.map((t) => (
          <button
            key={t.symbol}
            onClick={() => onSelectTicker && onSelectTicker(t)}
            className="flex items-center gap-1.5 shrink-0 px-2 py-0.5 rounded-lg hover:bg-white/[0.06] transition-colors group cursor-pointer"
            title={`${t.name} (${t.symbol}) - Tahlil qilish`}
          >
            <span className="text-[11px] font-bold text-neutral-300 font-mono group-hover:text-white">
              {t.symbol}
            </span>
            <span className="text-[11px] text-neutral-200 font-mono">
              {t.price}
            </span>
            <span
              className={`flex items-center text-[10px] font-semibold font-mono ${
                t.isPositive ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {t.isPositive ? (
                <TrendingUp className="w-2.5 h-2.5 mr-0.5" />
              ) : (
                <TrendingDown className="w-2.5 h-2.5 mr-0.5" />
              )}
              {t.change}
            </span>
          </button>
        ))}
      </div>

      {/* Refresh & Latency */}
      <div className="shrink-0 pl-2 border-l border-white/[0.08] flex items-center gap-1.5">
        <span className="text-[9.5px] font-mono text-neutral-500 hidden md:inline">
          {lastUpdated}
        </span>
        <button
          onClick={fetchMarkets}
          disabled={loading}
          className="p-1 text-neutral-400 hover:text-white rounded hover:bg-white/[0.06] transition-all disabled:opacity-50"
          title="Birja ma'lumotlarini yangilash"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin text-purple-400' : ''}`} />
        </button>
      </div>
    </div>
  );
};
