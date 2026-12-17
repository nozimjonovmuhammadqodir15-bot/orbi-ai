import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  Shield,
  Zap,
  Crosshair,
} from 'lucide-react';
import { loadUserGameScores, saveGameScoreToFirestore } from '../firebase';
import type { UserAccount } from '../types';

interface GameStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
}

type GameStateMode = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

interface Asteroid {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  kind: 'rock' | 'fast' | 'armored';
  rot: number;
  rotSpeed: number;
  vertices: number[];
}

interface LaserBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  life: number;
  text: string;
  color: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
}

export const GameStudioModal: React.FC<GameStudioModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const [gameState, setGameState] = useState<GameStateMode>('TITLE_MENU');
  const [hudScore, setHudScore] = useState(0);
  const [hudWave, setHudWave] = useState(1);
  const [hudHull, setHudHull] = useState(100);
  const [bestScore, setBestScore] = useState(0);
  const [muted, setMuted] = useState(false);

  const mutedRef = useRef(false);
  mutedRef.current = muted;

  const gameStateRef = useRef<GameStateMode>('TITLE_MENU');
  gameStateRef.current = gameState;

  const simRef = useRef({
    width: 960,
    height: 600,
    shipX: 480,
    shipY: 300,
    shipAngle: -Math.PI / 2,
    targetX: 480,
    targetY: 220,
    keys: new Set<string>(),
    pointerDown: false,
    fireCooldown: 0,
    score: 0,
    wave: 1,
    hull: 100,
    waveRemainingToSpawn: 8,
    spawnTimer: 0.4,
    shakeTimer: 0,
    hitstopTimer: 0,
    asteroids: [] as Asteroid[],
    bolts: [] as LaserBolt[],
    particles: [] as Particle[],
    popups: [] as FloatingText[],
    stars: [] as Star[],
    nextId: 1,
  });

  // Procedural Web Audio sound generator (zero external audio files needed)
  const playSfx = (kind: 'shoot' | 'hit' | 'destroy' | 'damage' | 'wave' | 'gameover') => {
    if (mutedRef.current || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'shoot') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (kind === 'hit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (kind === 'destroy') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (kind === 'damage') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.26);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.29);
    } else if (kind === 'wave') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554, now + 0.08);
      osc.frequency.setValueAtTime(659, now + 0.16);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (kind === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.55);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      osc.start(now);
      osc.stop(now + 0.6);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    if (currentUser?.email) {
      loadUserGameScores()
        .then((scores) => {
          const rec = scores.find((s) => s.gameMode === 'orbital_defense');
          if (rec) setBestScore(rec.score);
        })
        .catch(() => {});
    }
  }, [isOpen, currentUser?.email]);

  const initAudioOnGesture = () => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtor) {
        audioCtxRef.current = new AudioCtor();
      }
    }
  };

  const resetRun = () => {
    const s = simRef.current;
    s.shipX = s.width / 2;
    s.shipY = s.height / 2;
    s.shipAngle = -Math.PI / 2;
    s.score = 0;
    s.wave = 1;
    s.hull = 100;
    s.waveRemainingToSpawn = 7;
    s.spawnTimer = 0.3;
    s.shakeTimer = 0;
    s.hitstopTimer = 0;
    s.asteroids = [];
    s.bolts = [];
    s.particles = [];
    s.popups = [];
    setHudScore(0);
    setHudWave(1);
    setHudHull(100);
  };

  const handleStartGame = () => {
    initAudioOnGesture();
    resetRun();
    setGameState('PLAYING');
    playSfx('wave');
  };

  const handleNextWave = () => {
    initAudioOnGesture();
    const s = simRef.current;
    s.wave += 1;
    s.hull = Math.min(100, s.hull + 20);
    s.waveRemainingToSpawn = 6 + s.wave * 3;
    s.spawnTimer = 0.35;
    s.bolts = [];
    setHudWave(s.wave);
    setHudHull(s.hull);
    setGameState('PLAYING');
    playSfx('wave');
  };

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.max(320, parent.clientWidth);
      const h = Math.max(360, parent.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      simRef.current.width = w;
      simRef.current.height = h;
      if (simRef.current.stars.length === 0) {
        simRef.current.stars = Array.from({ length: 85 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.7 + Math.random() * 1.5,
          alpha: 0.25 + Math.random() * 0.65,
          speed: 8 + Math.random() * 20,
        }));
      }
      if (gameStateRef.current === 'TITLE_MENU') {
        simRef.current.shipX = w / 2;
        simRef.current.shipY = h / 2;
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      simRef.current.keys.add(k);
      if (k === 'p' || k === 'escape') {
        if (gameStateRef.current === 'PLAYING') {
          setGameState('PAUSED');
        } else if (gameStateRef.current === 'PAUSED') {
          setGameState('PLAYING');
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const spawnAsteroid = () => {
      const s = simRef.current;
      const edge = Math.floor(Math.random() * 4);
      let x = 0;
      let y = 0;
      if (edge === 0) {
        x = Math.random() * s.width;
        y = -32;
      } else if (edge === 1) {
        x = s.width + 32;
        y = Math.random() * s.height;
      } else if (edge === 2) {
        x = Math.random() * s.width;
        y = s.height + 32;
      } else {
        x = -32;
        y = Math.random() * s.height;
      }

      const roll = Math.random();
      const kind: Asteroid['kind'] =
        s.wave >= 2 && roll > 0.72
          ? 'armored'
          : roll > 0.45
          ? 'fast'
          : 'rock';

      const radius = kind === 'armored' ? 28 : kind === 'fast' ? 14 : 20;
      const hp = kind === 'armored' ? 3 + Math.floor(s.wave / 2) : kind === 'fast' ? 1 : 2;
      const baseSpeed =
        (kind === 'fast' ? 128 : kind === 'armored' ? 58 : 85) + s.wave * 10;

      const angleToShip = Math.atan2(s.shipY - y, s.shipX - x) + (Math.random() - 0.5) * 0.35;
      const vertices = Array.from({ length: 9 }, () => 0.78 + Math.random() * 0.36);

      s.asteroids.push({
        id: s.nextId++,
        x,
        y,
        vx: Math.cos(angleToShip) * baseSpeed,
        vy: Math.sin(angleToShip) * baseSpeed,
        radius,
        hp,
        maxHp: hp,
        kind,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.4,
        vertices,
      });
    };

    const spawnBurst = (x: number, y: number, color: string, count = 12) => {
      const s = simRef.current;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 190;
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color,
          size: 2 + Math.random() * 3,
        });
      }
    };

    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const loop = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const s = simRef.current;

      // Ambient stars update always
      for (const st of s.stars) {
        st.y += st.speed * rawDt;
        if (st.y > s.height) {
          st.y = 0;
          st.x = Math.random() * s.width;
        }
      }

      if (gameStateRef.current === 'PLAYING') {
        if (s.hitstopTimer > 0) {
          s.hitstopTimer = Math.max(0, s.hitstopTimer - rawDt);
        } else {
          const dt = rawDt;
          if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);

          // Ship movement (WASD / Arrow keys)
          const moveSpeed = 240;
          let mx = 0;
          let my = 0;
          if (s.keys.has('w') || s.keys.has('arrowup')) my -= 1;
          if (s.keys.has('s') || s.keys.has('arrowdown')) my += 1;
          if (s.keys.has('a') || s.keys.has('arrowleft')) mx -= 1;
          if (s.keys.has('d') || s.keys.has('arrowright')) mx += 1;
          if (mx !== 0 || my !== 0) {
            const len = Math.hypot(mx, my);
            s.shipX = Math.max(26, Math.min(s.width - 26, s.shipX + (mx / len) * moveSpeed * dt));
            s.shipY = Math.max(26, Math.min(s.height - 26, s.shipY + (my / len) * moveSpeed * dt));
          }

          s.shipAngle = Math.atan2(s.targetY - s.shipY, s.targetX - s.shipX);

          // Firing laser
          s.fireCooldown = Math.max(0, s.fireCooldown - dt);
          if ((s.pointerDown || s.keys.has(' ')) && s.fireCooldown <= 0) {
            s.fireCooldown = 0.14;
            const speed = 640;
            s.bolts.push({
              x: s.shipX + Math.cos(s.shipAngle) * 20,
              y: s.shipY + Math.sin(s.shipAngle) * 20,
              vx: Math.cos(s.shipAngle) * speed,
              vy: Math.sin(s.shipAngle) * speed,
              life: 1.4,
            });
            playSfx('shoot');
          }

          // Spawning wave
          if (s.waveRemainingToSpawn > 0) {
            s.spawnTimer -= dt;
            if (s.spawnTimer <= 0) {
              spawnAsteroid();
              s.waveRemainingToSpawn -= 1;
              s.spawnTimer = Math.max(0.28, 1.05 - s.wave * 0.08);
            }
          }

          // Bolts update
          for (let i = s.bolts.length - 1; i >= 0; i--) {
            const b = s.bolts[i];
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.life -= dt;
            if (b.life <= 0 || b.x < -30 || b.x > s.width + 30 || b.y < -30 || b.y > s.height + 30) {
              s.bolts.splice(i, 1);
            }
          }

          // Asteroids update & collision
          for (let i = s.asteroids.length - 1; i >= 0; i--) {
            const a = s.asteroids[i];
            a.x += a.vx * dt;
            a.y += a.vy * dt;
            a.rot += a.rotSpeed * dt;

            // Ship collision
            const shipDist = Math.hypot(a.x - s.shipX, a.y - s.shipY);
            if (shipDist < a.radius + 16) {
              s.hull = Math.max(0, s.hull - (a.kind === 'armored' ? 30 : 20));
              s.shakeTimer = 0.25;
              s.hitstopTimer = 0.04;
              spawnBurst(a.x, a.y, '#f43f5e', 18);
              s.asteroids.splice(i, 1);
              setHudHull(s.hull);
              playSfx('damage');

              if (s.hull <= 0) {
                setGameState('GAME_OVER');
                playSfx('gameover');
                setBestScore((prev) => Math.max(prev, s.score));
                if (currentUser?.email) {
                  void saveGameScoreToFirestore({
                    playerName: currentUser.name || 'Orbi Öyinçi',
                    gameMode: 'orbital_defense',
                    score: s.score,
                    wave: s.wave,
                  }).catch(() => {});
                }
                break;
              }
              continue;
            }

            // Bolt collision
            let destroyed = false;
            for (let j = s.bolts.length - 1; j >= 0; j--) {
              const b = s.bolts[j];
              if (Math.hypot(a.x - b.x, a.y - b.y) < a.radius + 5) {
                s.bolts.splice(j, 1);
                a.hp -= 1;
                if (a.hp <= 0) {
                  const pts = a.kind === 'armored' ? 45 : a.kind === 'fast' ? 25 : 15;
                  s.score += pts * s.wave;
                  spawnBurst(
                    a.x,
                    a.y,
                    a.kind === 'armored' ? '#f59e0b' : a.kind === 'fast' ? '#38bdf8' : '#a855f7',
                    14
                  );
                  s.popups.push({
                    x: a.x,
                    y: a.y,
                    vy: -42,
                    life: 0.75,
                    text: `+${pts * s.wave}`,
                    color: '#38bdf8',
                  });
                  s.asteroids.splice(i, 1);
                  playSfx('destroy');
                  destroyed = true;
                  break;
                } else {
                  spawnBurst(b.x, b.y, '#e2e8f0', 4);
                  playSfx('hit');
                }
              }
            }
            if (destroyed) continue;
          }

          // Particles & popups
          for (let i = s.particles.length - 1; i >= 0; i--) {
            const p = s.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 0.94;
            p.vy *= 0.94;
            p.life -= dt;
            if (p.life <= 0) s.particles.splice(i, 1);
          }

          for (let i = s.popups.length - 1; i >= 0; i--) {
            const pop = s.popups[i];
            pop.y += pop.vy * dt;
            pop.life -= dt;
            if (pop.life <= 0) s.popups.splice(i, 1);
          }

          // Wave cleared check
          if (
            s.waveRemainingToSpawn === 0 &&
            s.asteroids.length === 0 &&
            s.hull > 0 &&
            gameStateRef.current === 'PLAYING'
          ) {
            setHudScore(s.score);
            setBestScore((prev) => Math.max(prev, s.score));
            setGameState('ROUND_SUMMARY');
            playSfx('wave');
          }

          hudSyncAccum += dt;
          if (hudSyncAccum >= 0.08) {
            hudSyncAccum = 0;
            setHudScore(s.score);
          }
        }
      }

      // Render Frame
      ctx.save();
      ctx.fillStyle = '#090c12';
      ctx.fillRect(0, 0, s.width, s.height);

      // Subtle screen shake
      if (s.shakeTimer > 0) {
        const mag = s.shakeTimer * 18;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // Background subtle nebula gradient
      const bgGrad = ctx.createRadialGradient(
        s.width * 0.5,
        s.height * 0.5,
        20,
        s.width * 0.5,
        s.height * 0.5,
        s.width * 0.65
      );
      bgGrad.addColorStop(0, 'rgba(14, 165, 233, 0.09)');
      bgGrad.addColorStop(1, 'rgba(9, 12, 18, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, s.width, s.height);

      // Stars
      for (const st of s.stars) {
        ctx.fillStyle = `rgba(226, 232, 240, ${st.alpha})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Laser bolts
      for (const b of s.bolts) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025);
        ctx.stroke();
      }

      // Asteroids
      for (const a of s.asteroids) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.beginPath();
        a.vertices.forEach((v, idx) => {
          const ang = (idx / a.vertices.length) * Math.PI * 2;
          const r = a.radius * v;
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle =
          a.kind === 'armored'
            ? '#3b2610'
            : a.kind === 'fast'
            ? '#132d42'
            : '#251a3d';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle =
          a.kind === 'armored'
            ? '#f59e0b'
            : a.kind === 'fast'
            ? '#38bdf8'
            : '#c084fc';
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of s.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating Popups
      for (const pop of s.popups) {
        ctx.globalAlpha = Math.max(0, pop.life / 0.75);
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.fillStyle = pop.color;
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      // Player Spacecraft
      ctx.save();
      ctx.translate(s.shipX, s.shipY);
      ctx.rotate(s.shipAngle);
      // Outer shield ring
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      // Spacecraft hull polygon
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(-14, -12);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-14, 12);
      ctx.closePath();
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e0f2fe';
      ctx.stroke();
      ctx.restore();

      ctx.restore();

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const updatePointerAim = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    simRef.current.targetX = clientX - rect.left;
    simRef.current.targetY = clientY - rect.top;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-5">
      <div className="relative w-full max-w-5xl h-[88vh] bg-[#090c12] border border-sky-500/25 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Top Minimalist Tactile HUD */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#10141f] border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
              <Crosshair size={16} />
              <span>Orbi: Orbita Himoyasi</span>
            </div>
            <div className="h-4 w-px bg-white/10 hidden sm:block" />
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-neutral-300">
                BALL: <strong className="text-sky-400 text-sm">{hudScore}</strong>
              </span>
              <span className="text-neutral-300">
                TÖLQIN: <strong className="text-amber-400 text-sm">{hudWave}</strong>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-neutral-300">
                <Shield size={13} className="text-emerald-400" />
                QALQON: <strong className="text-emerald-400">{hudHull}%</strong>
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-neutral-400">
                <Trophy size={13} className="text-amber-400" />
                REKORD: <strong className="text-white">{bestScore}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {gameState === 'PLAYING' && (
              <button
                type="button"
                onClick={() => setGameState('PAUSED')}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300"
                title="Pauza (P)"
              >
                <Pause size={15} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300"
              title={muted ? 'Ovozni yoqiş' : 'Ovozni öçiriş'}
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 text-neutral-300 hover:text-rose-300"
              title="Yopiş"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Full Canvas Stage */}
        <div className="relative flex-1 w-full overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-full block cursor-crosshair touch-none"
            onPointerMove={(e) => updatePointerAim(e.clientX, e.clientY)}
            onPointerDown={(e) => {
              initAudioOnGesture();
              updatePointerAim(e.clientX, e.clientY);
              simRef.current.pointerDown = true;
            }}
            onPointerUp={() => {
              simRef.current.pointerDown = false;
            }}
            onPointerCancel={() => {
              simRef.current.pointerDown = false;
            }}
          />

          {/* Overlay State: TITLE_MENU */}
          {gameState === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#090c12]/80 p-6">
              <div className="max-w-md w-full bg-[#131826] border border-sky-500/30 rounded-2xl p-6 text-center shadow-2xl space-y-5">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/15 border border-sky-500/35 flex items-center justify-center text-sky-400">
                  <Zap size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Orbi: Orbita Himoyasi</h3>
                  <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
                    Asteroid töfonidan stansiyani himoya qiling. Nișonga oliș va otish uçun siçqonça yoki ekranga bosing; harakatlaniş uçun <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white">WASD</kbd> dan foydalaning.
                  </p>
                </div>
                {bestScore > 0 && (
                  <div className="py-2 px-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300">
                    Sizning şaxsiy rekordingiz: <strong>{bestScore} ball</strong>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg"
                >
                  <Play size={16} fill="currentColor" />
                  <span>Öyinni Boşlaş</span>
                </button>
              </div>
            </div>
          )}

          {/* Overlay State: PAUSED */}
          {gameState === 'PAUSED' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#090c12]/80 p-6">
              <div className="max-w-sm w-full bg-[#131826] border border-white/15 rounded-2xl p-6 text-center space-y-4">
                <h3 className="text-lg font-bold text-white">Pauza</h3>
                <p className="text-xs text-neutral-400">Öyin vaqtinça töxtatildi.</p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setGameState('PLAYING')}
                    className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Play size={15} fill="currentColor" />
                    <span>Davom ettiiriş</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartGame}
                    className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-200 font-medium text-sm flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={15} />
                    <span>Qaytadan boşlaş</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Overlay State: ROUND_SUMMARY */}
          {gameState === 'ROUND_SUMMARY' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#090c12]/80 p-6">
              <div className="max-w-sm w-full bg-[#131826] border border-emerald-500/35 rounded-2xl p-6 text-center space-y-4">
                <h3 className="text-lg font-bold text-emerald-400">
                  {hudWave}-Tölqin Muvaffaqiyatli Yakunlandi
                </h3>
                <p className="text-xs text-neutral-300">
                  Joriy ball: <strong className="text-white">{hudScore}</strong> • Qalqon +20% tiklandi
                </p>
                <button
                  type="button"
                  onClick={handleNextWave}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Play size={16} fill="currentColor" />
                  <span>{hudWave + 1}-Tölqinni Boşlaş</span>
                </button>
              </div>
            </div>
          )}

          {/* Overlay State: GAME_OVER */}
          {gameState === 'GAME_OVER' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#090c12]/85 p-6">
              <div className="max-w-md w-full bg-[#131826] border border-rose-500/35 rounded-2xl p-6 text-center space-y-5">
                <div>
                  <h3 className="text-xl font-bold text-rose-400">Orbita Himoyasi Yakunlandi</h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    {hudWave}-tölqin • Natija Firebase xotirasiga saqlandi
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[11px] text-neutral-400">Natija</div>
                    <div className="text-lg font-bold text-sky-400">{hudScore}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[11px] text-neutral-400">Rekord</div>
                    <div className="text-lg font-bold text-amber-400">{bestScore}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleStartGame}
                    className="flex-1 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={15} />
                    <span>Qayta Öynaş</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-200 text-sm font-medium"
                  >
                    Çiqiş
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
