import React, { useState } from 'react';
import { Check, Copy, Play, Eye, Box } from 'lucide-react';

interface CodeBlockProps {
  language?: string;
  code: string;
  onPreview?: (code: string, language: string) => void;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language = 'typescript', code, onPreview }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const is3D =
    ['3d', 'threejs', 'three', 'webgl', 'gltf', 'obj', 'stl'].includes(language.toLowerCase()) ||
    code.includes('three.min.js') ||
    code.includes('THREE.') ||
    code.includes('OrbitControls') ||
    code.includes('WebGLRenderer') ||
    code.includes('MeshStandardMaterial') ||
    code.includes('scene.add');

  const isPreviewable =
    is3D || ['html', 'javascript', 'js', 'tsx', 'jsx', 'svg'].includes(language.toLowerCase());

  return (
    <div className="my-3 rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0f1015] shadow-xl font-mono text-xs">
      {/* macOS Style Title Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#14151b] border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          {/* macOS window dots */}
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]/80" />
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              {language}
            </span>
            {is3D && (
              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                <Box className="w-2.5 h-2.5 text-purple-400" />
                <span>3D Mesh</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isPreviewable && onPreview && (
            <button
              onClick={() => onPreview(code, is3D ? '3d' : language)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-semibold transition-all active:scale-95 border shadow-sm ${
                is3D
                  ? 'bg-purple-500/25 hover:bg-purple-500/35 text-purple-200 border-purple-500/40 shadow-[0_0_14px_rgba(168,85,247,0.25)]'
                  : 'text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]'
              }`}
              title={is3D ? "3D Modelni 360° interaktiv sahnada aylantirish" : "Interactive Sandboxda jonli ko'rish va tahrirlash"}
            >
              {is3D ? (
                <>
                  <Box className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                  <span>3D Ko'rish (360°)</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-emerald-400 fill-emerald-400/40" />
                  <span>Interactive Sandbox</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] text-neutral-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all active:scale-95"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Nusxalandi</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Nusxa olish</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Text Area */}
      <div className="p-4 overflow-x-auto text-neutral-200 leading-relaxed max-h-[500px]">
        <pre className="font-mono text-xs selection:bg-neutral-700">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};
