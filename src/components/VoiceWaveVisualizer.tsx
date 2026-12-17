import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Sparkles, X } from 'lucide-react';

interface VoiceWaveVisualizerProps {
  isListening: boolean;
  transcript: string;
  onStop: () => void;
  onSend?: () => void;
  currentLang?: string;
  onToggleLang?: () => void;
}

export const VoiceWaveVisualizer: React.FC<VoiceWaveVisualizerProps> = ({
  isListening,
  transcript,
  onStop,
  onSend,
  currentLang = 'uz-UZ',
  onToggleLang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    if (!isListening) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      if (!isRunning) return;

      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // User speech activity simulation based on live transcript presence & time
      const isActivelySpeaking = transcript.length > 0;
      const baseAmp = isActivelySpeaking ? 28 : 14;
      const speed = isActivelySpeaking ? 0.08 : 0.04;

      phaseRef.current += speed;
      const phase = phaseRef.current;
      const centerY = height / 2;

      // Draw 3 layered harmonic sine waves with glow
      const waveConfigs = [
        {
          color: 'rgba(6, 182, 212, 0.85)', // Cyan
          shadow: 'rgba(6, 182, 212, 0.4)',
          freq: 0.015,
          amp: baseAmp * 1.1,
          offset: 0,
          lineWidth: 3,
        },
        {
          color: 'rgba(16, 185, 129, 0.85)', // Emerald
          shadow: 'rgba(16, 185, 129, 0.4)',
          freq: 0.022,
          amp: baseAmp * 0.85,
          offset: Math.PI / 3,
          lineWidth: 2.5,
        },
        {
          color: 'rgba(168, 85, 247, 0.8)', // Purple
          shadow: 'rgba(168, 85, 247, 0.35)',
          freq: 0.018,
          amp: baseAmp * 0.7,
          offset: Math.PI / 1.5,
          lineWidth: 2,
        },
      ];

      for (const wave of waveConfigs) {
        ctx.beginPath();
        ctx.lineWidth = wave.lineWidth;
        ctx.strokeStyle = wave.color;
        ctx.shadowColor = wave.shadow;
        ctx.shadowBlur = 12;

        for (let x = 0; x <= width; x += 3) {
          // Envelope function: smooth fade to 0 at edges so wave stays inside container
          const normX = x / width;
          const envelope = Math.sin(normX * Math.PI);

          const y =
            centerY +
            Math.sin(x * wave.freq + phase + wave.offset) *
              wave.amp *
              envelope *
              (0.85 + 0.15 * Math.sin(phase * 0.7));

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [isListening, transcript]);

  if (!isListening) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-lg p-5 rounded-3xl bg-[#121318]/95 border border-cyan-500/35 shadow-[0_0_50px_rgba(6,182,212,0.2)] backdrop-blur-2xl text-white flex flex-col items-center gap-3.5 animate-in fade-in zoom-in-95 duration-200">
      {/* Top Header: Listening state & Language switch */}
      <div className="w-full flex items-center justify-between text-xs text-neutral-300 px-1">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500" />
          </span>
          <span className="font-semibold text-cyan-300 tracking-wide text-xs">
            Ovozli to'lqin tinglanmoqda...
          </span>
        </div>

        {onToggleLang && (
          <button
            type="button"
            onClick={onToggleLang}
            className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 border border-white/[0.1] transition-all cursor-pointer"
            title="Tilni almashtirish"
          >
            {currentLang === 'uz-UZ' ? "🇺🇿 O'zbekcha" : currentLang === 'ru-RU' ? '🇷🇺 Ruscha' : '🇬🇧 Inglizcha'}
          </button>
        )}
      </div>

      {/* Undulating Sinusoidal Wave Canvas Visualizer */}
      <div className="w-full h-24 relative rounded-2xl overflow-hidden bg-black/40 border border-white/[0.06] flex items-center justify-center">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Live Transcribed Speech */}
      <div className="w-full text-center px-2 min-h-[36px] flex items-center justify-center">
        <p className="text-xs sm:text-sm text-neutral-100 font-medium leading-relaxed line-clamp-2">
          {transcript ? (
            <span className="text-white">“{transcript}”</span>
          ) : (
            <span className="text-neutral-400 italic">
              Gapiring... (Masalan: "Menga tezkor reja tuzib ber" yoki "Kod yozib ber")
            </span>
          )}
        </p>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onStop}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/35 transition-all active:scale-95 cursor-pointer"
        >
          <MicOff className="w-3.5 h-3.5" />
          <span>To'xtatish</span>
        </button>

        {onSend && transcript && (
          <button
            type="button"
            onClick={onSend}
            className="flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-neutral-950 shadow-lg shadow-cyan-500/25 transition-all active:scale-95 cursor-pointer"
          >
            <span>Yuborish</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
