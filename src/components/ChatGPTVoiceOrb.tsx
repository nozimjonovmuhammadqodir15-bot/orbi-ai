import React, { useRef, useEffect } from 'react';

interface ChatGPTVoiceOrbProps {
  callState: 'idle' | 'listening' | 'thinking' | 'speaking' | 'permission_denied' | 'unsupported';
  userVolume?: number; // 0 to 100
  aiVolume?: number;   // 0 to 100
  onClick?: () => void;
  size?: number; // default 96
}

export const ChatGPTVoiceOrb: React.FC<ChatGPTVoiceOrbProps> = ({
  callState,
  userVolume = 0,
  aiVolume = 0,
  onClick,
  size = 92,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const displaySize = size;
    canvas.width = displaySize * dpr;
    canvas.height = displaySize * dpr;

    const render = () => {
      if (!isRunning) return;

      const effectiveVolume = callState === 'speaking' 
        ? Math.max(aiVolume, 15) 
        : callState === 'listening' 
        ? Math.max(userVolume, 8) 
        : 5;

      const speedMultiplier = callState === 'speaking' 
        ? 0.035 
        : callState === 'thinking' 
        ? 0.045 
        : callState === 'listening' 
        ? 0.025 
        : 0.012;

      timeRef.current += speedMultiplier;
      const t = timeRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, displaySize, displaySize);

      const cx = displaySize / 2;
      const cy = displaySize / 2;
      const baseRadius = (displaySize / 2) - 4;
      const volBoost = (effectiveVolume / 100) * 5;
      const r = Math.max(20, baseRadius + volBoost);

      // Clip inside circle with anti-aliasing
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Layer 1: Base Deep Royal Blue / Sky Radial Gradient
      const baseGrad = ctx.createRadialGradient(
        cx + Math.cos(t * 0.7) * (r * 0.35),
        cy + Math.sin(t * 0.6) * (r * 0.35),
        r * 0.1,
        cx,
        cy,
        r
      );
      baseGrad.addColorStop(0, '#7dd3fc'); // Sky 300
      baseGrad.addColorStop(0.35, '#38bdf8'); // Sky 400
      baseGrad.addColorStop(0.7, '#2563eb'); // Blue 600
      baseGrad.addColorStop(1, '#1e3a8a'); // Blue 900

      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, displaySize, displaySize);

      // Layer 2: Swirling Fluid Clouds (White & Light Cyan) matching ChatGPT
      const numClouds = 6;
      for (let i = 0; i < numClouds; i++) {
        const angle = (i * (Math.PI * 2 / numClouds)) + (t * (i % 2 === 0 ? 0.8 : -0.6));
        const dist = (r * 0.45) * (0.6 + 0.4 * Math.sin(t + i));
        const cloudX = cx + Math.cos(angle) * dist;
        const cloudY = cy + Math.sin(angle) * dist;
        const cloudRadius = (r * 0.55) * (0.8 + 0.3 * Math.cos(t * 1.2 + i));

        const cloudGrad = ctx.createRadialGradient(
          cloudX,
          cloudY,
          0,
          cloudX,
          cloudY,
          cloudRadius
        );
        cloudGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        cloudGrad.addColorStop(0.4, 'rgba(224, 242, 254, 0.6)');
        cloudGrad.addColorStop(0.75, 'rgba(125, 211, 252, 0.25)');
        cloudGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.fillStyle = cloudGrad;
        ctx.beginPath();
        ctx.arc(cloudX, cloudY, cloudRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer 3: Central Soft Luminous Core
      const coreGrad = ctx.createRadialGradient(
        cx + Math.sin(t) * 4,
        cy + Math.cos(t * 0.8) * 4,
        0,
        cx,
        cy,
        r * 0.75
      );
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
      coreGrad.addColorStop(0.3, 'rgba(240, 249, 255, 0.45)');
      coreGrad.addColorStop(0.8, 'rgba(59, 130, 246, 0.1)');
      coreGrad.addColorStop(1, 'rgba(30, 58, 138, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 2);
      ctx.fill();

      // Layer 4: Marble 3D Sphere Edge Shading (Inner Vignette)
      const innerShade = ctx.createRadialGradient(
        cx - r * 0.2,
        cy - r * 0.2,
        r * 0.5,
        cx,
        cy,
        r
      );
      innerShade.addColorStop(0, 'rgba(0, 0, 0, 0)');
      innerShade.addColorStop(0.7, 'rgba(10, 25, 60, 0.15)');
      innerShade.addColorStop(1, 'rgba(5, 15, 45, 0.65)');

      ctx.fillStyle = innerShade;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Layer 5: Top Specular Glint (Glossy glass reflection)
      const glintX = cx - r * 0.35;
      const glintY = cy - r * 0.35;
      const glintGrad = ctx.createRadialGradient(
        glintX,
        glintY,
        0,
        glintX,
        glintY,
        r * 0.4
      );
      glintGrad.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
      glintGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.15)');
      glintGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = glintGrad;
      ctx.beginPath();
      ctx.arc(glintX, glintY, r * 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [size, callState, userVolume, aiVolume]);

  const isSpeaking = callState === 'speaking';
  const isListening = callState === 'listening';
  const isThinking = callState === 'thinking';

  return (
    <div 
      className="relative flex items-center justify-center select-none cursor-pointer group"
      onClick={onClick}
      style={{ width: size, height: size }}
      title={
        isSpeaking 
          ? "AI gapirmoqda (To'xtatish uchun bosing)" 
          : isListening 
          ? "Tinglanmoqda (Mikrofon faol)" 
          : isThinking 
          ? "O'ylanmoqda..." 
          : "Orbi Ovozli Muloqot"
      }
    >
      {/* Dynamic Ambient Glow matching ChatGPT screenshot */}
      <div 
        className={`absolute inset-0 rounded-full blur-xl transition-all duration-300 pointer-events-none ${
          isSpeaking 
            ? 'bg-blue-500/40 scale-125' 
            : isListening 
            ? 'bg-sky-400/35 scale-115' 
            : isThinking 
            ? 'bg-indigo-500/30 scale-110 animate-pulse' 
            : 'bg-blue-600/20 scale-100 group-hover:scale-110'
        }`}
      />

      {/* Ripple Rings when active */}
      {(isSpeaking || (isListening && userVolume > 10)) && (
        <span 
          className="absolute inset-0 rounded-full border border-sky-400/40 animate-ping pointer-events-none"
          style={{ animationDuration: isSpeaking ? '1.8s' : '1.4s' }}
        />
      )}

      {/* The Procedural Cloud Marble Sphere Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          boxShadow: isSpeaking 
            ? '0 0 35px rgba(56, 189, 248, 0.5), inset 0 0 14px rgba(0, 0, 0, 0.4)' 
            : '0 0 24px rgba(37, 99, 235, 0.35), inset 0 0 14px rgba(0, 0, 0, 0.4)',
        }}
        className="relative z-10 transition-transform duration-150 active:scale-95"
      />
    </div>
  );
};
