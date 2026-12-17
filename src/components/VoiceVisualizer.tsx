import React from 'react';
import { Mic, MicOff, Sparkles, Send } from 'lucide-react';

interface VoiceVisualizerProps {
  isListening: boolean;
  transcript: string;
  onStop: () => void;
  onSend?: () => void;
  currentLang?: string;
  onToggleLang?: () => void;
}

export const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({
  isListening,
  transcript,
  onStop,
  onSend,
  currentLang = 'uz-UZ',
  onToggleLang,
}) => {
  if (!isListening) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-11/12 max-w-md p-4 rounded-3xl bg-[#14151c]/95 border border-emerald-500/30 shadow-2xl backdrop-blur-2xl text-white flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
      {/* Siri / Apple Intelligence Style Glow Wave */}
      <div className="relative flex items-center justify-center gap-1.5 h-10 w-full">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-purple-500/20 blur-xl rounded-full" />
        
        {/* Dynamic Equalizer Bars */}
        {[...Array(9)].map((_, i) => (
          <div
            key={i}
            className="w-1.5 bg-gradient-to-t from-emerald-400 to-cyan-300 rounded-full animate-pulse shadow-sm"
            style={{
              height: `${Math.max(12, Math.sin(i + 1) * 32 + 16)}px`,
              animationDuration: `${0.4 + (i % 4) * 0.15}s`,
              animationDelay: `${i * 0.08}s`,
            }}
          />
        ))}
      </div>

      {/* Voice Status & Live Transcription */}
      <div className="text-center px-2 w-full">
        <div className="flex items-center justify-center gap-2 text-xs text-emerald-400 font-mono mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ovoz tinglanmoqda</span>
          {onToggleLang && (
            <button
              onClick={onToggleLang}
              className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-neutral-200 border border-white/10 font-sans"
              title="Tilni almashtirish"
            >
              {currentLang === 'uz-UZ' ? '🇺🇿 UZ' : currentLang === 'ru-RU' ? '🇷🇺 RU' : '🇬🇧 EN'}
            </button>
          )}
        </div>
        <p className="text-xs sm:text-sm text-neutral-200 font-medium min-h-[22px] line-clamp-2">
          {transcript ? `"${transcript}"` : "Gapiring, masalan: 'Telegram bot yaratish uchun kod yoz'"}
        </p>
      </div>

      {/* Controls: Cancel & Send */}
      <div className="flex items-center gap-2">
        <button
          onClick={onStop}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 transition-all active:scale-95"
        >
          <MicOff className="w-3.5 h-3.5" />
          <span>To‘xtatish</span>
        </button>

        {onSend && transcript && (
          <button
            onClick={onSend}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30 transition-all active:scale-95"
          >
            <span>Yuborish</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
