import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Play, 
  RefreshCw, 
  Maximize2, 
  Minimize2,
  Monitor, 
  Tablet, 
  Smartphone, 
  Box, 
  Sparkles, 
  Code, 
  Columns, 
  Download, 
  Copy, 
  Check, 
  Terminal, 
  ExternalLink 
} from 'lucide-react';

interface CodePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  language: string;
}

type ViewMode = 'preview' | 'split' | 'code';
type DeviceMode = 'desktop' | 'tablet' | 'mobile';

interface ConsoleLog {
  type: 'log' | 'warn' | 'error';
  message: string;
  time: string;
}

export const CodePreviewModal: React.FC<CodePreviewModalProps> = ({
  isOpen,
  onClose,
  code: initialCode,
  language,
}) => {
  const [editableCode, setEditableCode] = useState(initialCode);
  const [iframeSrc, setIframeSrc] = useState<string>('');
  const [key, setKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>([]);
  const [showConsole, setShowConsole] = useState(false);
  const [copied, setCopied] = useState(false);

  const is3D =
    language.toLowerCase() === '3d' ||
    language.toLowerCase() === 'threejs' ||
    editableCode.includes('THREE.') ||
    editableCode.includes('OrbitControls') ||
    editableCode.includes('WebGLRenderer') ||
    editableCode.includes('scene.add');

  const isReact =
    ['tsx', 'jsx', 'react'].includes(language.toLowerCase()) ||
    editableCode.includes('useState') ||
    editableCode.includes('ReactDOM') ||
    editableCode.includes('React.');

  // Reset editable code when opened with new code
  useEffect(() => {
    if (isOpen) {
      setEditableCode(initialCode);
      setConsoleLogs([]);
    }
  }, [isOpen, initialCode]);

  // Listen to messages from the iframe console bridge
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.source === 'sandbox-console') {
        const time = new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setConsoleLogs((prev) => [
          ...prev.slice(-40),
          {
            type: e.data.type || 'log',
            message: typeof e.data.message === 'string' ? e.data.message : JSON.stringify(e.data.message),
            time,
          },
        ]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Generate sandbox HTML document
  useEffect(() => {
    if (!isOpen) return;

    let fullHtml = editableCode;

    // Bridge console logs back to parent window
    const consoleBridgeScript = `
      <script>
        (function() {
          const originalLog = console.log;
          const originalWarn = console.warn;
          const originalError = console.error;
          
          function sendLog(type, args) {
            try {
              const msg = Array.from(args).map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
              window.parent.postMessage({ source: 'sandbox-console', type, message: msg }, '*');
            } catch(e) {}
          }
          
          console.log = function() { sendLog('log', arguments); originalLog.apply(console, arguments); };
          console.warn = function() { sendLog('warn', arguments); originalWarn.apply(console, arguments); };
          console.error = function() { sendLog('error', arguments); originalError.apply(console, arguments); };
          
          window.addEventListener('error', function(e) {
            sendLog('error', [e.message || 'JavaScript Error']);
          });
        })();
      </script>
    `;

    if (is3D) {
      if (!editableCode.includes('<html') && !editableCode.includes('<!DOCTYPE')) {
        fullHtml = `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
              <title>3D Interactive Sandbox</title>
              ${consoleBridgeScript}
              <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
              <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
              <style>
                * { box-sizing: border-box; }
                body {
                  margin: 0;
                  padding: 0;
                  overflow: hidden;
                  background: radial-gradient(circle at center, #1b1b28 0%, #08080d 100%);
                  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                  user-select: none;
                }
                canvas {
                  display: block;
                  width: 100vw !important;
                  height: 100vh !important;
                  outline: none;
                }
                #control-hint {
                  position: absolute;
                  bottom: 20px;
                  left: 50%;
                  transform: translateX(-50%);
                  background: rgba(18, 18, 26, 0.88);
                  border: 1px solid rgba(168, 85, 247, 0.4);
                  color: #e2e8f0;
                  padding: 8px 18px;
                  border-radius: 9999px;
                  font-size: 11px;
                  font-weight: 500;
                  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.6);
                  backdrop-filter: blur(12px);
                  pointer-events: none;
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  z-index: 100;
                  white-space: nowrap;
                }
              </style>
            </head>
            <body>
              <div id="control-hint">
                <span style="color: #c084fc;">✦</span> 
                Sichqoncha yoki barmoq bilan 360° erkin aylantiring va masshtablang
              </div>
              <script>
                try {
                  ${editableCode}
                } catch(err) {
                  console.error("Three.js xatoligi: " + err.message);
                }
              </script>
            </body>
          </html>
        `;
      } else {
        if (!fullHtml.includes('three.min.js') && !fullHtml.includes('three.js')) {
          fullHtml = fullHtml.replace(
            '</head>',
            `  ${consoleBridgeScript}
               <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
               <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
            </head>`
          );
        }
      }
    } else if (isReact) {
      fullHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <title>React Live Sandbox</title>
            ${consoleBridgeScript}
            <script src="https://cdn.tailwindcss.com"></script>
            <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
            <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
            <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
            <style>
              body { margin: 0; padding: 16px; background-color: #09090b; color: #f4f4f5; font-family: system-ui, sans-serif; }
            </style>
          </head>
          <body>
            <div id="root"></div>
            <script type="text/babel">
              const { useState, useEffect, useRef } = React;
              try {
                ${editableCode.includes('ReactDOM.render') || editableCode.includes('createRoot')
                  ? editableCode
                  : `
                    function App() {
                      return (
                        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-100 shadow-xl">
                          ${editableCode}
                        </div>
                      );
                    }
                    const root = ReactDOM.createRoot(document.getElementById('root'));
                    root.render(<App />);
                  `}
              } catch(err) {
                console.error("React Render xatoligi: " + err.message);
              }
            </script>
          </body>
        </html>
      `;
    } else if (!editableCode.includes('<html') && !editableCode.includes('<!DOCTYPE')) {
      fullHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <title>HTML/CSS Sandbox</title>
            ${consoleBridgeScript}
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              * { box-sizing: border-box; }
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                padding: 16px;
                background-color: #09090b;
                color: #f4f4f5;
                margin: 0;
              }
            </style>
          </head>
          <body>
            ${editableCode}
          </body>
        </html>
      `;
    }

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    setIframeSrc(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [editableCode, isOpen, key, is3D, isReact]);

  const handleCopy = () => {
    navigator.clipboard.writeText(editableCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([editableCode], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orbi_sandbox_${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  // Viewport width according to simulated device
  const getDeviceStyle = () => {
    if (viewMode === 'code') return 'w-full';
    switch (deviceMode) {
      case 'mobile':
        return 'w-[375px] h-[667px] max-w-full rounded-[32px] border-[8px] border-[#222] shadow-[0_0_40px_rgba(0,0,0,0.8)] my-auto';
      case 'tablet':
        return 'w-[768px] h-full max-w-full rounded-2xl border-2 border-neutral-700 shadow-xl';
      default:
        return 'w-full h-full';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className={`relative w-full flex flex-col rounded-3xl bg-[#0f1015] border border-white/[0.1] shadow-2xl overflow-hidden transition-all duration-300 ${
          isFullscreen ? 'w-full h-full m-0 rounded-none' : 'max-w-6xl h-[92vh]'
        }`}
      >
        {/* Interactive Sandbox Header */}
        <div className="flex flex-wrap items-center justify-between px-4 py-2.5 bg-[#14151c] border-b border-white/[0.08] select-none gap-2">
          {/* Left: macOS dots & title */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <button 
                onClick={onClose} 
                className="w-3 h-3 rounded-full bg-[#ff5f56] hover:opacity-80 transition-opacity" 
                title="Yopish"
              />
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <button 
                onClick={() => setIsFullscreen(!isFullscreen)} 
                className="w-3 h-3 rounded-full bg-[#27c93f] hover:opacity-80 transition-opacity" 
                title={isFullscreen ? "Kichiklashtirish" : "To'liq ekran"}
              />
            </div>

            <div className="flex items-center gap-2">
              {is3D ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold">
                  <Box className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                  <span>3D Interactive Studio</span>
                </div>
              ) : isReact ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold">
                  <Code className="w-3.5 h-3.5 text-cyan-400" />
                  <span>React JSX Sandbox</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                  <Monitor className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Interactive Sandbox</span>
                </div>
              )}
            </div>
          </div>

          {/* Middle: View Mode & Device Switcher */}
          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="flex items-center p-0.5 rounded-xl bg-[#1c1d26] border border-white/[0.08] text-xs">
              <button
                onClick={() => setViewMode('split')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'split' ? 'bg-[#2b2c3a] text-white shadow-sm' : 'text-neutral-400 hover:text-neutral-200'
                }`}
                title="Yonma-yon (Kod va Natija)"
              >
                <Columns className="w-3 h-3" />
                <span className="hidden sm:inline">Split</span>
              </button>
              <button
                onClick={() => setViewMode('preview')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'preview' ? 'bg-[#2b2c3a] text-white shadow-sm' : 'text-neutral-400 hover:text-neutral-200'
                }`}
                title="Faqat Natija"
              >
                <Monitor className="w-3 h-3" />
                <span className="hidden sm:inline">Natija</span>
              </button>
              <button
                onClick={() => setViewMode('code')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'code' ? 'bg-[#2b2c3a] text-white shadow-sm' : 'text-neutral-400 hover:text-neutral-200'
                }`}
                title="Faqat Kod Tahriri"
              >
                <Code className="w-3 h-3" />
                <span className="hidden sm:inline">Kod</span>
              </button>
            </div>

            {/* Device Switcher (only in preview/split mode) */}
            {viewMode !== 'code' && (
              <div className="hidden md:flex items-center p-0.5 rounded-xl bg-[#1c1d26] border border-white/[0.08] text-xs">
                <button
                  onClick={() => setDeviceMode('desktop')}
                  className={`p-1.5 rounded-lg transition-all ${
                    deviceMode === 'desktop' ? 'bg-[#2b2c3a] text-sky-400' : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                  title="Kompyuter (100%)"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeviceMode('tablet')}
                  className={`p-1.5 rounded-lg transition-all ${
                    deviceMode === 'tablet' ? 'bg-[#2b2c3a] text-sky-400' : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                  title="Planshet (768px)"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeviceMode('mobile')}
                  className={`p-1.5 rounded-lg transition-all ${
                    deviceMode === 'mobile' ? 'bg-[#2b2c3a] text-sky-400' : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                  title="Mobil (375px)"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowConsole(!showConsole)}
              title="Konsol jurnali"
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-all border ${
                showConsole
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] text-neutral-400 hover:text-white border-white/[0.06]'
              }`}
            >
              <Terminal className="w-3 h-3" />
              <span className="hidden sm:inline">Konsol</span>
              {consoleLogs.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400/20 text-[10px] text-amber-300 font-bold">
                  {consoleLogs.length}
                </span>
              )}
            </button>

            <button
              onClick={handleCopy}
              title="Kodni nusxalash"
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-all border border-white/[0.06]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={handleDownload}
              title="HTML sifatida yuklab olish"
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-all border border-white/[0.06]"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setKey((k) => k + 1)}
              title="Qayta ishga tushirish"
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-all border border-white/[0.06]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? "Kichiklashtirish" : "To'liq ekran"}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-all border border-white/[0.06]"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={onClose}
              title="Yopish"
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sandbox Content Area */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 bg-[#0a0a0f] overflow-hidden">
          {/* Left/Top: Code Editor (in split or code view) */}
          {(viewMode === 'split' || viewMode === 'code') && (
            <div className={`flex flex-col border-b md:border-b-0 md:border-r border-white/[0.08] bg-[#0c0d12] ${
              viewMode === 'code' ? 'w-full h-full' : 'w-full md:w-1/2 h-1/2 md:h-full'
            }`}>
              <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#12131a] border-b border-white/[0.06] text-[11px] text-neutral-400 font-mono">
                <span className="flex items-center gap-1.5 font-semibold text-neutral-300">
                  <Code className="w-3.5 h-3.5 text-sky-400" />
                  Kodni jonli tahrirlash (Real-time Hot Reload)
                </span>
                <span className="text-[10px] text-neutral-500">
                  {editableCode.length} belgi
                </span>
              </div>
              <textarea
                value={editableCode}
                onChange={(e) => setEditableCode(e.target.value)}
                spellCheck={false}
                className="flex-1 w-full p-4 bg-transparent font-mono text-xs text-neutral-200 placeholder:text-neutral-600 resize-none focus:outline-none leading-relaxed selection:bg-purple-500/30 overflow-auto"
                placeholder="Bu yerda HTML, CSS, JavaScript yoki Three.js kodini bemalol o'zgartirishingiz mumkin..."
              />
            </div>
          )}

          {/* Right/Bottom: Live Interactive Preview */}
          {(viewMode === 'split' || viewMode === 'preview') && (
            <div className={`flex-1 flex flex-col items-center justify-center p-2 sm:p-4 bg-neutral-950 overflow-auto relative ${
              viewMode === 'preview' ? 'w-full h-full' : 'w-full md:w-1/2 h-1/2 md:h-full'
            }`}>
              <div className={`transition-all duration-300 flex items-center justify-center ${getDeviceStyle()}`}>
                {iframeSrc ? (
                  <iframe
                    key={key}
                    src={iframeSrc}
                    title="Interactive Sandbox Preview"
                    sandbox="allow-scripts allow-modals allow-same-origin"
                    className="w-full h-full rounded-xl border-0 bg-[#09090b]"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-neutral-400 text-xs font-mono">
                    Sandbox yuklanmoqda...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Live Interactive Console Log Drawer */}
        {showConsole && (
          <div className="h-44 border-t border-white/[0.1] bg-[#0c0d12] flex flex-col shrink-0 font-mono text-xs">
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#14151e] border-b border-white/[0.06] text-neutral-400 text-[11px]">
              <span className="flex items-center gap-1.5 font-bold text-amber-300">
                <Terminal className="w-3.5 h-3.5" />
                Brauzer Konsoli (Interactive DevTools)
              </span>
              <button
                onClick={() => setConsoleLogs([])}
                className="text-[10px] text-neutral-400 hover:text-white px-2 py-0.5 rounded bg-white/[0.04]"
              >
                Tozalash
              </button>
            </div>
            <div className="flex-1 p-2.5 overflow-y-auto space-y-1">
              {consoleLogs.length === 0 ? (
                <div className="text-neutral-500 italic text-[11px] py-2">
                  Hozircha konsol xabarlari yo'q. Sandbox kodidagi console.log va xatolar shu yerda ko'rinadi.
                </div>
              ) : (
                consoleLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2 py-0.5 px-1.5 rounded ${
                      log.type === 'error'
                        ? 'bg-red-500/10 text-red-300 border-l-2 border-red-500'
                        : log.type === 'warn'
                        ? 'bg-amber-500/10 text-amber-300 border-l-2 border-amber-500'
                        : 'text-neutral-300'
                    }`}
                  >
                    <span className="text-[10px] text-neutral-500 shrink-0">{log.time}</span>
                    <span className="break-all">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
