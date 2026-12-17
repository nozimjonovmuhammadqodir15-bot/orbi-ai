import React, { useEffect, useRef, useState } from 'react';
import { Mic, Sparkles, Activity, Volume2, Waves, BarChart2 } from 'lucide-react';

export type WaveformVisualMode = 'fluid_wave' | 'frequency_bars';

interface ConversationWaveformProps {
  callState: 'idle' | 'listening' | 'thinking' | 'speaking' | 'permission_denied' | 'unsupported';
  userVolume: number; // 0 to 100
  aiVolume: number;   // 0 to 100
  getMicFrequencyData?: (array: Uint8Array) => void;
  getAiFrequencyData?: (array: Uint8Array) => void;
  aiName?: string;
  isMuted?: boolean;
}

export const ConversationWaveform: React.FC<ConversationWaveformProps> = ({
  callState,
  userVolume,
  aiVolume,
  getMicFrequencyData,
  getAiFrequencyData,
  aiName = 'Orbi AI',
  isMuted = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visualMode, setVisualMode] = useState<WaveformVisualMode>('fluid_wave');
  const animationFrameRef = useRef<number | null>(null);

  // Smooth lerp volume state
  const smoothUserVolRef = useRef(0);
  const smoothAiVolRef = useRef(0);
  const phaseRef = useRef(0);

  // Frequency buffers (32 frequency bins)
  const micFreqDataRef = useRef<Uint8Array>(new Uint8Array(32));
  const aiFreqDataRef = useRef<Uint8Array>(new Uint8Array(32));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      // Handle DPI scaling
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Fetch real frequency data
      if (getMicFrequencyData && callState === 'listening' && !isMuted) {
        getMicFrequencyData(micFreqDataRef.current);
      } else {
        micFreqDataRef.current.fill(0);
      }

      if (getAiFrequencyData && callState === 'speaking') {
        getAiFrequencyData(aiFreqDataRef.current);
      } else {
        aiFreqDataRef.current.fill(0);
      }

      // Smooth volume interpolation
      const targetUserVol = isMuted ? 0 : callState === 'listening' ? userVolume : 0;
      const targetAiVol = callState === 'speaking' ? aiVolume : 0;

      smoothUserVolRef.current += (targetUserVol - smoothUserVolRef.current) * 0.18;
      smoothAiVolRef.current += (targetAiVol - smoothAiVolRef.current) * 0.18;

      phaseRef.current += 0.045;
      const phase = phaseRef.current;

      const userAmp = smoothUserVolRef.current / 100;
      const aiAmp = smoothAiVolRef.current / 100;

      const centerY = height / 2;

      // ==========================================
      // MODE 1: FLUID MULTI-LAYER BEZIER WAVEFORMS
      // ==========================================
      if (visualMode === 'fluid_wave') {
        // Draw baseline center glow grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(width, centerY);
        ctx.stroke();

        // 1. USER WAVEFORM (Left to Center-Right: Emerald -> Cyan)
        if (callState === 'listening' || userAmp > 0.02) {
          const userGrad = ctx.createLinearGradient(0, centerY - 60, width, centerY + 60);
          userGrad.addColorStop(0, 'rgba(16, 185, 129, 0.95)'); // Emerald 500
          userGrad.addColorStop(0.5, 'rgba(20, 184, 166, 0.9)'); // Teal 500
          userGrad.addColorStop(1, 'rgba(6, 182, 212, 0.85)');   // Cyan 500

          // Primary Layer
          ctx.beginPath();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = userGrad;
          ctx.shadowColor = 'rgba(16, 185, 129, 0.65)';
          ctx.shadowBlur = 18;

          const points = 36;
          for (let i = 0; i <= points; i++) {
            const x = (i / points) * width;
            const freqVal = (micFreqDataRef.current[i % micFreqDataRef.current.length] || 0) / 255;
            const dynamicAmp = Math.max(0.08, userAmp * 0.85 + freqVal * 0.45);
            const envelope = Math.sin((i / points) * Math.PI); // Windowing curve
            const y = centerY + Math.sin(phase * 2.2 + i * 0.45) * 44 * dynamicAmp * envelope;

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Harmonic Fill Layer
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
          for (let i = 0; i <= points; i++) {
            const x = (i / points) * width;
            const envelope = Math.sin((i / points) * Math.PI);
            const y = centerY + Math.cos(phase * 1.8 - i * 0.4) * 28 * Math.max(0.06, userAmp * 0.6) * envelope;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        // 2. AI WAVEFORM (Center to Right / Full Width: Indigo -> Purple -> Pink)
        if (callState === 'speaking' || aiAmp > 0.02) {
          const aiGrad = ctx.createLinearGradient(0, centerY - 60, width, centerY + 60);
          aiGrad.addColorStop(0, 'rgba(99, 102, 241, 0.95)');  // Indigo 500
          aiGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.95)'); // Purple 500
          aiGrad.addColorStop(1, 'rgba(236, 72, 153, 0.9)');   // Pink 500

          ctx.beginPath();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = aiGrad;
          ctx.shadowColor = 'rgba(168, 85, 247, 0.75)';
          ctx.shadowBlur = 22;

          const points = 40;
          for (let i = 0; i <= points; i++) {
            const x = (i / points) * width;
            const freqVal = (aiFreqDataRef.current[i % aiFreqDataRef.current.length] || 0) / 255;
            const dynamicAmp = Math.max(0.1, aiAmp * 0.9 + freqVal * 0.4);
            const envelope = Math.sin((i / points) * Math.PI);
            const y = centerY + Math.sin(phase * 2.8 + i * 0.5) * 50 * dynamicAmp * envelope;

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Symmetrical Mirror Glow
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(244, 114, 182, 0.4)';
          for (let i = 0; i <= points; i++) {
            const x = (i / points) * width;
            const envelope = Math.sin((i / points) * Math.PI);
            const y = centerY - Math.sin(phase * 2.8 + i * 0.5) * 26 * Math.max(0.08, aiAmp * 0.5) * envelope;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        // 3. THINKING / PROCESSING STATE (Amber/Golden Quantum Wave)
        if (callState === 'thinking') {
          const thinkGrad = ctx.createLinearGradient(0, centerY, width, centerY);
          thinkGrad.addColorStop(0, 'rgba(245, 158, 11, 0.2)');
          thinkGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.95)');
          thinkGrad.addColorStop(1, 'rgba(245, 158, 11, 0.2)');

          ctx.beginPath();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = thinkGrad;
          ctx.shadowColor = 'rgba(251, 191, 36, 0.8)';
          ctx.shadowBlur = 16;

          const points = 44;
          for (let i = 0; i <= points; i++) {
            const x = (i / points) * width;
            const envelope = Math.sin((i / points) * Math.PI);
            // Traveling wave pulse
            const pulse = Math.sin(phase * 4 + i * 0.6);
            const y = centerY + pulse * 22 * envelope;

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Orbiting particle point
          const particleX = ((Math.sin(phase * 1.5) + 1) / 2) * width;
          ctx.beginPath();
          ctx.arc(particleX, centerY, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#fbbf24';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 15;
          ctx.fill();
        }

        // 4. IDLE BREATHING SINE WAVE
        if (callState === 'idle' || (userAmp < 0.02 && aiAmp < 0.02 && callState !== 'thinking')) {
          ctx.beginPath();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.shadowColor = 'rgba(255, 255, 255, 0.1)';
          ctx.shadowBlur = 6;

          const points = 32;
          for (let i = 0; i <= points; i++) {
            const x = (i / points) * width;
            const envelope = Math.sin((i / points) * Math.PI);
            const y = centerY + Math.sin(phase * 1.2 + i * 0.4) * 8 * envelope;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      // ==========================================
      // MODE 2: DYNAMIC STEREO FREQUENCY BARS
      // ==========================================
      if (visualMode === 'frequency_bars') {
        const barCount = 36;
        const barWidth = Math.max(3, (width / barCount) - 4);
        const gap = 4;
        const totalW = barCount * (barWidth + gap);
        const startX = (width - totalW) / 2;

        for (let i = 0; i < barCount; i++) {
          const x = startX + i * (barWidth + gap);
          let val = 0;
          let isUserSide = i < barCount / 2;

          if (callState === 'listening' && !isMuted) {
            const freqIdx = i % micFreqDataRef.current.length;
            const rawFreq = (micFreqDataRef.current[freqIdx] || 0) / 255;
            val = Math.max(4, (rawFreq * 0.7 + userAmp * 0.3) * (height * 0.75));
          } else if (callState === 'speaking') {
            const freqIdx = i % aiFreqDataRef.current.length;
            const rawFreq = (aiFreqDataRef.current[freqIdx] || 0) / 255;
            val = Math.max(4, (rawFreq * 0.7 + aiAmp * 0.3) * (height * 0.75));
          } else if (callState === 'thinking') {
            const wave = (Math.sin(phase * 3 + i * 0.5) + 1) / 2;
            val = Math.max(4, wave * 32);
          } else {
            val = Math.max(3, Math.sin(phase + i * 0.3) * 6 + 6);
          }

          const topY = centerY - val / 2;

          let barColor = 'rgba(255, 255, 255, 0.15)';
          if (callState === 'listening') {
            barColor = isUserSide ? 'rgba(16, 185, 129, 0.9)' : 'rgba(20, 184, 166, 0.6)';
          } else if (callState === 'speaking') {
            barColor = !isUserSide ? 'rgba(168, 85, 247, 0.95)' : 'rgba(99, 102, 241, 0.6)';
          } else if (callState === 'thinking') {
            barColor = 'rgba(245, 158, 11, 0.8)';
          }

          ctx.fillStyle = barColor;
          ctx.beginPath();
          ctx.roundRect(x, topY, barWidth, Math.max(4, val), 3);
          ctx.fill();
        }
      }

      ctx.restore();
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      isRunning = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [callState, userVolume, aiVolume, visualMode, isMuted, getMicFrequencyData, getAiFrequencyData]);

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Top Conversation Dynamic Tracker (User <---> AI Status) */}
      <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
        
        {/* User (Foydalanuvchi) Channel Badge */}
        <div className={`flex items-center gap-2 px-2.5 py-1 rounded-xl transition-all ${
          callState === 'listening' && !isMuted && userVolume > 5
            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-sm shadow-emerald-500/20 scale-102'
            : 'text-neutral-400 bg-white/[0.02]'
        }`}>
          <div className="relative flex items-center justify-center">
            <Mic className={`w-3.5 h-3.5 ${callState === 'listening' && !isMuted ? 'text-emerald-400' : 'text-neutral-500'}`} />
            {callState === 'listening' && !isMuted && userVolume > 8 && (
              <span className="absolute -inset-1 rounded-full bg-emerald-400/40 animate-ping" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold tracking-tight">Siz (Mijoz)</span>
            <span className="text-[9.5px] opacity-75 font-mono">
              {isMuted ? 'O‘chirilgan' : callState === 'listening' ? `${Math.round(userVolume)}% faol` : 'Kutmoqda'}
            </span>
          </div>
        </div>

        {/* Dynamic Center Flow Pulse */}
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.04] text-[10px] font-medium text-neutral-400 border border-white/[0.05]">
          <span className={`w-1.5 h-1.5 rounded-full transition-colors ${
            callState === 'listening'
              ? 'bg-emerald-400 animate-pulse'
              : callState === 'thinking'
              ? 'bg-amber-400 animate-ping'
              : callState === 'speaking'
              ? 'bg-purple-400 animate-pulse'
              : 'bg-neutral-600'
          }`} />
          <span className="font-semibold text-neutral-300">
            {callState === 'listening' ? 'Tinglamoqda' : callState === 'thinking' ? 'Tahlil...' : callState === 'speaking' ? 'Javob berilmoqda' : 'Ulanmoqda'}
          </span>
        </div>

        {/* AI Channel Badge */}
        <div className={`flex items-center gap-2 px-2.5 py-1 rounded-xl transition-all ${
          callState === 'speaking' && aiVolume > 5
            ? 'bg-purple-500/20 border border-purple-500/40 text-purple-300 shadow-sm shadow-purple-500/20 scale-102'
            : 'text-neutral-400 bg-white/[0.02]'
        }`}>
          <div className="flex flex-col text-right">
            <span className="text-[11px] font-bold tracking-tight">{aiName}</span>
            <span className="text-[9.5px] opacity-75 font-mono">
              {callState === 'speaking' ? `${Math.round(aiVolume)}% ovoz` : callState === 'thinking' ? 'O‘ylamoqda...' : 'Tayyor'}
            </span>
          </div>
          <div className="relative flex items-center justify-center">
            <Sparkles className={`w-3.5 h-3.5 ${callState === 'speaking' ? 'text-purple-400 animate-spin' : callState === 'thinking' ? 'text-amber-400 animate-pulse' : 'text-neutral-500'}`} />
          </div>
        </div>
      </div>

      {/* Real-Time Waveform Canvas Container */}
      <div className="relative w-full h-32 rounded-2xl bg-gradient-to-b from-black/40 via-white/[0.015] to-black/30 border border-white/[0.08] shadow-inner overflow-hidden group">
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
        />

        {/* Visualizer Mode Toggle (Wave vs Bars) in Bottom-Right Corner */}
        <div className="absolute bottom-2 right-2 flex items-center p-0.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/[0.08] opacity-60 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => setVisualMode('fluid_wave')}
            title="Silliq Organik To‘lqin (Fluid Waveform)"
            className={`p-1 rounded-md transition-all ${
              visualMode === 'fluid_wave'
                ? 'bg-white/[0.15] text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Waves className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setVisualMode('frequency_bars')}
            title="Spektral Ustunlar (Spectrum Bars)"
            className={`p-1 rounded-md transition-all ${
              visualMode === 'frequency_bars'
                ? 'bg-white/[0.15] text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <BarChart2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
