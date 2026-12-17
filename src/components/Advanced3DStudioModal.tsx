import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Box,
  X,
  RotateCw,
  Maximize2,
  Minimize2,
  Sparkles,
  Layers,
  Camera,
  Sun,
  Cpu,
  Activity,
  Code2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from 'lucide-react';

interface Advanced3DStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCode?: string;
}

type PresetType = 'quantum_sphere' | 'solar_system' | 'data_landscape' | 'pbr_monolith' | 'custom';

export const Advanced3DStudioModal: React.FC<Advanced3DStudioModalProps> = ({
  isOpen,
  onClose,
  initialCode,
}) => {
  const [activePreset, setActivePreset] = useState<PresetType>('quantum_sphere');
  const [isWireframe, setIsWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [lightIntensity, setLightIntensity] = useState(1.2);
  const [accentColor, setAccentColor] = useState('#8b5cf6');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [customCode, setCustomCode] = useState(initialCode || '');
  const [isCopied, setIsCopied] = useState(false);
  const [fps, setFps] = useState(60);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglWarning, setWebglWarning] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameId = useRef<number | null>(null);

  useEffect(() => {
    if (initialCode) {
      setCustomCode(initialCode);
      setActivePreset('custom');
    }
  }, [initialCode]);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    const width = Math.max(320, parent?.clientWidth || canvas.clientWidth || 720);
    const height = Math.max(360, parent?.clientHeight || canvas.clientHeight || 440);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglWarning("Brauzerda WebGL konteksini yaratib bölmadi.");
      return;
    }

    // Software renderer / slow WebGL detection
    try {
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        if (/swiftshader|llvmpipe|software/i.test(rendererStr)) {
          setWebglWarning('Dasturiy WebGL rejimi aniqlandi: FPS pastroq bölişi mumkin.');
        } else {
          setWebglWarning(null);
        }
      }
    } catch {
      setWebglWarning(null);
    }

    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090b12');
    scene.fog = new THREE.FogExp2('#090b12', 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 200);
    camera.position.set(4.5, 3.2, 6.8);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 18;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.6;
    controls.target.set(0, 0.2, 0);

    // Multi-tier Cinematic Lighting
    const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x0f172a, 0.7 * lightIntensity);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8 * lightIntensity);
    keyLight.position.set(6, 10, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    scene.add(keyLight);

    const accentPoint = new THREE.PointLight(new THREE.Color(accentColor), 3.2 * lightIntensity, 28);
    accentPoint.position.set(-4.5, 1.5, -3.5);
    scene.add(accentPoint);

    // Subtle grounded studio stage
    const stageGeo = new THREE.CylinderGeometry(5.5, 5.5, 0.08, 48);
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x0f1320,
      roughness: 0.4,
      metalness: 0.65,
    });
    const stageMesh = new THREE.Mesh(stageGeo, stageMat);
    stageMesh.position.y = -1.7;
    stageMesh.receiveShadow = true;
    scene.add(stageMesh);

    const grid = new THREE.GridHelper(14, 24, 0x334155, 0x161e2e);
    grid.position.y = -1.65;
    scene.add(grid);

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    const accent = new THREE.Color(accentColor);
    const orbitalMeshes: THREE.Object3D[] = [];

    if (activePreset === 'quantum_sphere') {
      // Composite multi-part Quantum Core
      const innerCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.95, 3),
        new THREE.MeshPhysicalMaterial({
          color: accent,
          roughness: 0.14,
          metalness: 0.35,
          transmission: 0.25,
          thickness: 0.8,
          clearcoat: 1.0,
          wireframe: isWireframe,
        })
      );
      innerCore.castShadow = true;
      mainGroup.add(innerCore);

      const shellCage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.32, 1),
        new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          wireframe: true,
          roughness: 0.25,
          metalness: 0.9,
        })
      );
      mainGroup.add(shellCage);

      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.9 + i * 0.25, 0.038, 16, 80),
          new THREE.MeshStandardMaterial({
            color: i === 1 ? accent : 0x38bdf8,
            metalness: 0.85,
            roughness: 0.2,
            wireframe: isWireframe,
          })
        );
        ring.rotation.x = Math.PI / (2.2 + i * 0.4);
        ring.rotation.y = (i * Math.PI) / 3;
        ring.castShadow = true;
        mainGroup.add(ring);
        orbitalMeshes.push(ring);

        // Satellite node
        const node = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.45,
            metalness: 0.7,
            roughness: 0.2,
          })
        );
        node.position.set(1.9 + i * 0.25, 0, 0);
        ring.add(node);
      }

      // Particle field
      const count = 360;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i += 3) {
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2 * Math.PI;
        const phi = Math.acos(2 * v - 1);
        const r = 2.4 + Math.random() * 0.85;
        positions[i] = r * Math.sin(phi) * Math.cos(theta);
        positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i + 2] = r * Math.cos(phi);
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const points = new THREE.Points(
        particlesGeo,
        new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.045 })
      );
      mainGroup.add(points);
    } else if (activePreset === 'solar_system') {
      // Orbital Space Station / Planetary System (10+ parts)
      const starCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      mainGroup.add(starCore);

      const stationRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.09, 16, 72),
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.9,
          roughness: 0.25,
          wireframe: isWireframe,
        })
      );
      stationRing.rotation.x = Math.PI / 2.2;
      stationRing.castShadow = true;
      mainGroup.add(stationRing);
      orbitalMeshes.push(stationRing);

      // Solar Array Wings
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const wing = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.04, 0.42),
          new THREE.MeshStandardMaterial({
            color: accent,
            metalness: 0.8,
            roughness: 0.15,
            wireframe: isWireframe,
          })
        );
        wing.position.set(Math.cos(ang) * 2.1, Math.sin(ang) * 0.18, Math.sin(ang) * 2.1);
        wing.rotation.y = -ang;
        wing.castShadow = true;
        mainGroup.add(wing);
      }

      // Outer Planet + Rings
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 28, 28),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.28, metalness: 0.35 })
      );
      planet.position.set(-3.2, 0.4, 0.6);
      planet.castShadow = true;
      const pRing = new THREE.Mesh(
        new THREE.RingGeometry(0.58, 0.88, 36),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, roughness: 0.3 })
      );
      pRing.rotation.x = Math.PI / 2.6;
      planet.add(pRing);
      mainGroup.add(planet);
    } else if (activePreset === 'data_landscape') {
      // Architectural Data Matrix with Translucent Caps
      const rows = 5;
      const cols = 5;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const h = 0.55 + Math.abs(Math.sin(r * 0.75 + c * 0.55)) * 1.7;
          const colColor = new THREE.Color().setHSL(((r * cols + c) * 0.038 + 0.55) % 1, 0.75, 0.55);
          const bar = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, h, 0.38),
            new THREE.MeshStandardMaterial({
              color: colColor,
              roughness: 0.25,
              metalness: 0.45,
              wireframe: isWireframe,
            })
          );
          bar.position.set((r - (rows - 1) / 2) * 0.72, h / 2 - 1.6, (c - (cols - 1) / 2) * 0.72);
          bar.castShadow = true;
          bar.receiveShadow = true;
          mainGroup.add(bar);

          const cap = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.06, 0.4),
            new THREE.MeshPhysicalMaterial({
              color: 0xffffff,
              roughness: 0.1,
              metalness: 0.1,
              clearcoat: 1,
            })
          );
          cap.position.set(bar.position.x, h - 1.56, bar.position.z);
          mainGroup.add(cap);
        }
      }
    } else if (activePreset === 'pbr_monolith') {
      // Parametric Stepped Skyscraper Tower
      const basePlinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.75, 1.95, 0.35, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 })
      );
      basePlinth.position.y = -1.42;
      basePlinth.castShadow = true;
      basePlinth.receiveShadow = true;
      mainGroup.add(basePlinth);

      const coreGlass = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 3.1, 1.05),
        new THREE.MeshPhysicalMaterial({
          color: accent,
          roughness: 0.08,
          metalness: 0.2,
          clearcoat: 1,
          transmission: 0.35,
          thickness: 0.6,
          wireframe: isWireframe,
        })
      );
      coreGlass.position.y = 0.2;
      coreGlass.castShadow = true;
      mainGroup.add(coreGlass);

      // 4 Vertical Steel Fins
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 3.35, 0.45),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 })
        );
        fin.position.set(Math.cos(ang) * 0.68, 0.3, Math.sin(ang) * 0.68);
        fin.rotation.y = -ang;
        fin.castShadow = true;
        mainGroup.add(fin);
      }

      // Spire + Stabilizer Halo
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 1.15, 8),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.15 })
      );
      spire.position.y = 2.3;
      mainGroup.add(spire);
    } else if (activePreset === 'custom') {
      try {
        const customFunc = new Function('THREE', 'scene', 'group', customCode);
        customFunc(THREE, scene, mainGroup);
      } catch {
        const fallbackMesh = new THREE.Mesh(
          new THREE.TorusKnotGeometry(1.0, 0.32, 128, 24),
          new THREE.MeshStandardMaterial({
            color: accent,
            wireframe: isWireframe,
            roughness: 0.22,
            metalness: 0.78,
          })
        );
        fallbackMesh.castShadow = true;
        mainGroup.add(fallbackMesh);
      }
    }

    const handleResize = () => {
      if (!canvasRef.current || !canvasRef.current.parentElement) return;
      const w = Math.max(320, canvasRef.current.parentElement.clientWidth);
      const h = Math.max(360, canvasRef.current.parentElement.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);

    let frameCount = 0;
    let lastFpsUpdate = performance.now();
    let prevTime = performance.now();

    const animate = (time: number) => {
      animFrameId.current = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (time - prevTime) / 1000);
      prevTime = time;

      controls.update();
      for (let i = 0; i < orbitalMeshes.length; i++) {
        orbitalMeshes[i].rotation.z += dt * (0.35 + i * 0.15);
      }

      frameCount++;
      if (time - lastFpsUpdate > 1000) {
        setFps(Math.round((frameCount * 1000) / (time - lastFpsUpdate)));
        frameCount = 0;
        lastFpsUpdate = time;
      }

      renderer.render(scene, camera);
    };

    animFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [isOpen, activePreset, isWireframe, autoRotate, lightIntensity, accentColor, customCode]);

  if (!isOpen) return null;

  const handleCaptureScreenshot = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `orbi_3d_render_${Date.now()}.png`;
    a.click();
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(customCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85">
      <div
        id="modal-advanced-3d-studio"
        ref={containerRef}
        className={`relative w-full ${
          isFullscreen ? 'max-w-none h-full m-0 rounded-none' : 'max-w-5xl rounded-3xl'
        } bg-[#0d0e14] border border-[#272836] shadow-2xl flex flex-col max-h-[95vh] text-neutral-100 overflow-hidden transition-all`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#212230] flex items-center justify-between bg-[#13141e]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Kengaytirilgan 3D Studiya (Three.js PBR)
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {fps} FPS
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Three.js v0.187, OrbitControls, RoomEnvironment IBL va ACES Filmic tonemap
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCaptureScreenshot}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-all"
              title="3D tasvirni yuklab oliş (.png)"
            >
              <Camera className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-all"
              title={isFullscreen ? 'Kiçik ekran' : "Töliq ekran"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-all"
              title="Yopiş"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Preset Selector Bar */}
        <div className="px-5 py-2.5 bg-[#0a0b10] border-b border-[#212230] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {[
              { id: 'quantum_sphere', label: 'Kvant Neyrosfera', icon: Sparkles },
              { id: 'solar_system', label: 'Orbital Stansiya', icon: Sun },
              { id: 'data_landscape', label: "3D Ma'lumot Landşafti", icon: Layers },
              { id: 'pbr_monolith', label: 'Arxitektura Minorasi', icon: Box },
              { id: 'custom', label: 'Maxsus Three.js Kod', icon: Code2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePreset(item.id as PresetType)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    activePreset === item.id
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-white/[0.04] text-neutral-400 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs text-neutral-300"
          >
            {dockCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span>{dockCollapsed ? 'Boshqaruv' : 'Yashiriş'}</span>
          </button>
        </div>

        {/* Software WebGL warning if detected */}
        {webglWarning && (
          <div className="px-4 py-2 bg-amber-500/15 border-b border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
            <AlertTriangle size={14} />
            <span>{webglWarning}</span>
          </div>
        )}

        {/* Main 3D Canvas Area */}
        <div className="relative flex-1 min-h-[380px] bg-[#090b12] flex items-center justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-grab active:cursor-grabbing select-none outline-none"
            style={{ minHeight: '380px' }}
          />

          {/* Interactive Hint Badge (solid surface, zero backdrop-blur over WebGL) */}
          <div className="absolute bottom-3 left-3 bg-[#10131e] px-3 py-1.5 rounded-lg border border-white/15 text-[11px] text-neutral-300 pointer-events-none">
            Siçqonça bilan 360° aylantiring • G&apos;ildirak orqali masshtablang
          </div>
        </div>

        {/* Collapsible Parameter Control Dock */}
        {!dockCollapsed && (
          <div className="px-5 py-2.5 border-t border-[#212230] bg-[#11131b] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoRotate(!autoRotate)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all ${
                  autoRotate
                    ? 'bg-purple-500/20 border-purple-500/30 text-purple-300'
                    : 'bg-white/[0.04] border-white/[0.06] text-neutral-400'
                }`}
              >
                <RotateCw className={`w-3 h-3 ${autoRotate ? 'animate-spin' : ''}`} />
                <span>Avto-Aylaniş</span>
              </button>

              <button
                type="button"
                onClick={() => setIsWireframe(!isWireframe)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all ${
                  isWireframe
                    ? 'bg-sky-500/20 border-sky-500/30 text-sky-300'
                    : 'bg-white/[0.04] border-white/[0.06] text-neutral-400'
                }`}
              >
                Karkas (Wireframe)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-neutral-400">Yoruğlik:</span>
                <input
                  type="range"
                  min={0.4}
                  max={2.4}
                  step={0.1}
                  value={lightIntensity}
                  onChange={(e) => setLightIntensity(parseFloat(e.target.value))}
                  className="w-24 accent-purple-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-1.5 pl-2 border-l border-neutral-800">
                <span className="text-[11px] text-neutral-400">Rang:</span>
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                  title="PBR Accent rangi"
                />
              </div>
            </div>
          </div>
        )}

        {/* Custom Code Editor Panel */}
        {activePreset === 'custom' && (
          <div className="p-4 border-t border-[#212230] bg-[#101118] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-300 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-purple-400" />
                Three.js Skript Muharriri
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.08] text-neutral-300 text-[11px]"
              >
                {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{isCopied ? 'Nusxalandi' : 'Nusxalaş'}</span>
              </button>
            </div>

            <textarea
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              placeholder="// Three.js obyektini 'group' ga qöşing:&#10;const geo = new THREE.TorusKnotGeometry(1, 0.3, 100, 16);&#10;const mat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6 });&#10;group.add(new THREE.Mesh(geo, mat));"
              rows={3}
              className="w-full px-3 py-2 rounded-xl bg-[#090a0f] border border-[#2b2c3a] text-purple-200 font-mono text-xs focus:outline-none focus:border-purple-500 leading-relaxed resize-none"
            />
          </div>
        )}

        {/* Footer */}
        <div className="p-3.5 border-t border-[#212230] bg-[#0c0d14] flex items-center justify-between text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>WebGL 2.0 • RoomEnvironment IBL &amp; ACES Filmic Active</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium transition-all"
          >
            Yopiş
          </button>
        </div>
      </div>
    </div>
  );
};
