import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  RefreshCw, 
  Globe, 
  Lock, 
  ArrowUpRight,
  BookOpen,
  Eye,
  Sparkles,
  Clock,
  FileText,
  AlertCircle,
  Code2,
  Cpu,
  Layers,
  Search,
  ShieldCheck,
  Zap,
  Server,
  Terminal,
  ChevronRight,
  Download
} from 'lucide-react';
import { safeParseResponse } from '../utils/safeFetch';
import { WebsiteTechItem } from '../types';

interface WebBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string | null;
  title?: string;
  initialTab?: 'web' | 'reader' | 'code' | 'tech';
  onAskAI?: (prompt: string) => void;
}

interface ReaderData {
  title: string;
  description: string;
  siteName: string;
  favicon?: string;
  elementsHtml: string;
  plainText: string;
  wordCount: number;
  readTime: number;
}

interface InspectData {
  url: string;
  domain: string;
  title: string;
  description: string;
  statusCode: number;
  responseTimeMs: number;
  favicon: string;
  techStack: WebsiteTechItem[];
  metaTags: Record<string, string>;
  headings: { level: number; text: string }[];
  scriptsCount: number;
  stylesheetsCount: number;
  imagesCount: number;
  formsCount: number;
  rawHtmlSnippet: string;
  fullHtmlLength: number;
  plainTextPreview: string;
  server?: string;
  contentType?: string;
  isHttps: boolean;
  rawHtml?: string;
}

export function normalizeUrl(url: string): string {
  if (!url) return '';
  let trimmed = url.trim();
  trimmed = trimmed.replace(/^["'<(\[]+/, '').replace(/["'>)\].,;]+$/, '');
  if (trimmed.startsWith('javascript:')) return '#';
  if (!/^[a-zA-Z]+:\/\//.test(trimmed) && !trimmed.startsWith('mailto:') && !trimmed.startsWith('tel:')) {
    trimmed = 'https://' + trimmed;
  }
  return trimmed;
}

export const WebBrowserModal: React.FC<WebBrowserModalProps> = ({
  isOpen,
  onClose,
  url,
  title,
  initialTab = 'web',
  onAskAI,
}) => {
  const [viewMode, setViewMode] = useState<'web' | 'reader' | 'code' | 'tech'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [key, setKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [readerLoading, setReaderLoading] = useState(false);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [readerData, setReaderData] = useState<ReaderData | null>(null);
  const [inspectData, setInspectData] = useState<InspectData | null>(null);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [codeSearchQuery, setCodeSearchQuery] = useState('');

  const cleanUrl = url ? normalizeUrl(url) : '';

  // Proxy URL that bypasses X-Frame-Options and CSP headers
  const proxyUrl = cleanUrl
    ? `/api/web-proxy?url=${encodeURIComponent(cleanUrl)}`
    : '';

  useEffect(() => {
    if (initialTab) {
      setViewMode(initialTab);
    }
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen || !cleanUrl) {
      setReaderData(null);
      setInspectData(null);
      return;
    }

    setIsLoading(true);
    setReaderLoading(true);
    setInspectLoading(true);

    let isMounted = true;

    // 1. Fetch reader content
    const fetchReader = async () => {
      try {
        const res = await fetch(`/api/web-proxy?mode=json&url=${encodeURIComponent(cleanUrl)}`);
        const parsed = await safeParseResponse<ReaderData>(res);
        if (isMounted && parsed.ok && parsed.data) {
          setReaderData(parsed.data);
        }
      } catch {
        // ignore
      } finally {
        if (isMounted) setReaderLoading(false);
      }
    };

    // 2. Fetch full deep inspection and source code
    const fetchInspect = async () => {
      try {
        const res = await fetch(`/api/web-inspect?url=${encodeURIComponent(cleanUrl)}`);
        const parsed = await safeParseResponse<InspectData>(res);
        if (isMounted && parsed.ok && parsed.data) {
          setInspectData(parsed.data);
        }
      } catch {
        // ignore
      } finally {
        if (isMounted) setInspectLoading(false);
      }
    };

    fetchReader();
    fetchInspect();

    return () => {
      isMounted = false;
    };
  }, [isOpen, cleanUrl, key]);

  const rawHtmlCode = inspectData?.rawHtml || inspectData?.rawHtmlSnippet || '';

  const codeLines = useMemo(() => {
    if (!rawHtmlCode) return [];
    return rawHtmlCode.split('\n');
  }, [rawHtmlCode]);

  const filteredLines = useMemo(() => {
    if (!codeSearchQuery.trim()) {
      return codeLines.map((line, idx) => ({ line, num: idx + 1 }));
    }
    const q = codeSearchQuery.toLowerCase();
    const result: { line: string; num: number }[] = [];
    codeLines.forEach((line, idx) => {
      if (line.toLowerCase().includes(q)) {
        result.push({ line, num: idx + 1 });
      }
    });
    return result;
  }, [codeLines, codeSearchQuery]);

  if (!isOpen || !cleanUrl) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(cleanUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = () => {
    if (rawHtmlCode) {
      navigator.clipboard.writeText(rawHtmlCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const handleOpenExternal = () => {
    try {
      window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    } catch {
      window.location.href = cleanUrl;
    }
  };

  const handleAskSummary = () => {
    if (onAskAI) {
      const prompt = `Iltimos, quyidagi havola mazmuni bilan tanishib chiqib, uning asosiy mohiyati va muhim faktlarini qisqacha, tushunarli qilib o'zbek tilida bayon qilib bering:\n🔗 ${cleanUrl}`;
      onAskAI(prompt);
      onClose();
    }
  };

  const handleAskCodeAnalysis = () => {
    if (onAskAI) {
      const prompt = `Men "${cleanUrl}" veb-saytining frontend va HTML/CSS/JS kodlarini o'rganmoqchiman. Ushbu sayt kodi qanday tuzilgan, arxitekturasi va ishlash tamoyillarini chuqur tahlil qilib, asosiy kod bloklarini ko'rsatib bering.`;
      onAskAI(prompt);
      onClose();
    }
  };

  let hostname = '';
  try {
    hostname = new URL(cleanUrl).hostname.replace(/^www\./, '');
  } catch {
    hostname = cleanUrl;
  }

  const displayTitle = title || inspectData?.title || readerData?.title || hostname;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-6xl h-[94vh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#0e0f14] border border-white/[0.12] shadow-2xl overflow-hidden">
        
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 bg-[#161720] border-b border-white/[0.08]">
          
          {/* Left: Window controls & Site Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <button 
                onClick={onClose}
                className="w-3.5 h-3.5 rounded-full bg-[#ff5f56] hover:opacity-80 transition-opacity flex items-center justify-center text-[10px] text-black/60 font-bold" 
                title="Oynani yopish"
              >
                ✕
              </button>
              <div className="w-3.5 h-3.5 rounded-full bg-[#ffbd2e]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#27c93f]" />
            </div>

            <div className="flex items-center gap-2 min-w-0">
              {inspectData?.favicon || readerData?.favicon ? (
                <img 
                  src={inspectData?.favicon || readerData?.favicon} 
                  alt="" 
                  className="w-4 h-4 rounded shrink-0 object-contain"
                  onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                />
              ) : (
                <Globe className="w-4 h-4 text-indigo-400 shrink-0" />
              )}
              <span className="text-xs font-semibold text-neutral-200 truncate max-w-[140px] sm:max-w-[200px]">
                {displayTitle}
              </span>
            </div>
          </div>

          {/* Center: Address Bar & 4 Tab Mode Switcher */}
          <div className="flex items-center gap-2 flex-1 max-w-2xl mx-auto order-3 sm:order-2 w-full sm:w-auto">
            
            {/* Address Bar */}
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#090a0f] border border-white/[0.08] text-xs text-neutral-300 flex-1 min-w-0">
              <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="font-mono text-[11px] truncate flex-1 select-all text-neutral-300">
                {cleanUrl}
              </span>
              <button
                onClick={handleCopy}
                title="Havolani nusxalash"
                className="text-neutral-400 hover:text-white transition-colors shrink-0 p-0.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* 4 View Mode Tabs */}
            <div className="flex items-center p-0.5 rounded-xl bg-neutral-900 border border-white/[0.08] shrink-0">
              <button
                onClick={() => setViewMode('web')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'web'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
                title="Jonli sayt"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Jonli sayt</span>
              </button>

              <button
                onClick={() => setViewMode('code')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'code'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
                title="Saytning HTML manba kodini ko'rish"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Kod (Source)</span>
              </button>

              <button
                onClick={() => setViewMode('tech')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'tech'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
                title="Saytda ishlatilgan texnologiyalar"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Texnologiyalar</span>
              </button>

              <button
                onClick={() => setViewMode('reader')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'reader'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
                title="Chalg'ituvchi elementlarsiz matn o'qish"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden md:inline">O'qish</span>
              </button>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 shrink-0 order-2 sm:order-3">
            {onAskAI && (
              <button
                onClick={viewMode === 'code' ? handleAskCodeAnalysis : handleAskSummary}
                title="Orbi AI tahlili"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>{viewMode === 'code' ? "Kodni tushuntir" : "AI Xulosa"}</span>
              </button>
            )}

            {/* Refresh */}
            <button
              onClick={() => {
                setIsLoading(true);
                setKey((k) => k + 1);
              }}
              title="Qayta yuklash"
              className="p-1.5 rounded-xl text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
            </button>

            {/* Open in real browser */}
            <button
              onClick={handleOpenExternal}
              title="Tashqi brauzerda ochish"
              className="p-1.5 rounded-xl text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="relative flex-1 w-full h-full bg-[#090a0f] overflow-hidden">
          
          {/* TAB 1: Live Web View */}
          {viewMode === 'web' && (
            <div className="relative w-full h-full">
              {isLoading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0e0f14]/85 backdrop-blur-sm">
                  <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin" />
                  <p className="text-xs text-neutral-300 font-medium">
                    Sahifa Orbi AI Smart Proxy orqali yuklanmoqda ({hostname})...
                  </p>
                  <p className="text-[11px] text-neutral-500 max-w-xs text-center">
                    CORS va Iframe to'siqlari olib tashlanmoqda.
                  </p>
                </div>
              )}

              <iframe
                key={key}
                src={proxyUrl}
                onLoad={() => setIsLoading(false)}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                className="w-full h-full border-0 bg-white"
                title={displayTitle}
              />
            </div>
          )}

          {/* TAB 2: Source Code Inspector */}
          {viewMode === 'code' && (
            <div className="w-full h-full flex flex-col bg-[#0d0e14] text-neutral-200">
              {/* Code toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#12131c] border-b border-white/[0.08]">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-amber-400 font-mono">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>HTML / DOM Manba Kodi</span>
                  </div>
                  <span className="text-xs text-neutral-500">|</span>
                  <span className="text-xs font-mono text-neutral-400">
                    {codeLines.length} qator
                  </span>
                  {inspectData?.fullHtmlLength && (
                    <span className="text-xs font-mono text-neutral-500">
                      ({Math.round(inspectData.fullHtmlLength / 1024)} KB)
                    </span>
                  )}
                </div>

                {/* Search in Code & Copy */}
                <div className="flex items-center gap-2">
                  <div className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Kod ichidan qidirish..."
                      value={codeSearchQuery}
                      onChange={(e) => setCodeSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1 rounded-xl bg-black/40 border border-white/[0.1] text-xs text-neutral-200 focus:outline-hidden focus:border-amber-500/60 w-36 sm:w-56 font-mono"
                    />
                    {codeSearchQuery && (
                      <span className="absolute right-2 text-[10px] text-amber-400 font-mono">
                        {filteredLines.length} ta
                      </span>
                    )}
                  </div>

                  <button
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-medium text-neutral-200 border border-white/[0.1] transition-all"
                  >
                    {codeCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{codeCopied ? "Nusxalandi" : "Kodni nusxalash"}</span>
                  </button>

                  {onAskAI && (
                    <button
                      onClick={handleAskCodeAnalysis}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-medium transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Kodni tushuntir</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Code viewer */}
              <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed select-text bg-[#090a0f]">
                {inspectLoading && !rawHtmlCode ? (
                  <div className="py-24 flex flex-col items-center justify-center gap-3">
                    <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
                    <p className="text-xs text-neutral-400">Veb-sayt kodi yuklanmoqda...</p>
                  </div>
                ) : filteredLines.length > 0 ? (
                  <table className="w-full border-collapse">
                    <tbody>
                      {filteredLines.slice(0, 3000).map(({ line, num }) => (
                        <tr key={num} className="hover:bg-white/[0.03]">
                          <td className="pr-4 py-0.5 text-right text-neutral-600 select-none w-12 border-r border-white/[0.06] font-mono text-[11px]">
                            {num}
                          </td>
                          <td className="pl-4 py-0.5 text-neutral-300 whitespace-pre-wrap break-all font-mono">
                            {codeSearchQuery ? (
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: line
                                    .replace(/&/g, '&amp;')
                                    .replace(/</g, '&lt;')
                                    .replace(/>/g, '&gt;')
                                    .replace(
                                      new RegExp(`(${codeSearchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'),
                                      '<mark class="bg-amber-500/40 text-white rounded px-0.5">$1</mark>'
                                    ),
                                }}
                              />
                            ) : (
                              line
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="py-20 text-center text-neutral-500">
                    "{codeSearchQuery}" bo'yicha hech qanday kod qatori topilmadi.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Tech Stack & Architecture Audit */}
          {viewMode === 'tech' && (
            <div className="w-full h-full overflow-y-auto p-4 sm:p-8 bg-[#0d0e14] text-neutral-200">
              <div className="max-w-4xl mx-auto space-y-6">
                
                {/* Header overview card */}
                <div className="p-5 rounded-2xl bg-[#141520] border border-white/[0.1] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <span>{inspectData?.title || hostname}</span>
                        {inspectData?.isHttps && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3" /> HTTPS
                          </span>
                        )}
                      </h2>
                      <p className="text-xs text-neutral-400 font-mono mt-0.5">{cleanUrl}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-400 text-xs font-mono border border-emerald-500/25">
                        HTTP {inspectData?.statusCode || 200} OK
                      </span>
                      {inspectData?.responseTimeMs && (
                        <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-300 text-xs font-mono border border-amber-500/25 flex items-center gap-1">
                          <Zap className="w-3 h-3 text-amber-400" />
                          {inspectData.responseTimeMs} ms
                        </span>
                      )}
                    </div>
                  </div>

                  {inspectData?.description && (
                    <p className="text-xs text-neutral-300 leading-relaxed border-t border-white/[0.06] pt-2.5">
                      {inspectData.description}
                    </p>
                  )}
                </div>

                {/* Detected Tech Stack Section */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-purple-400" />
                    <span>Aniqlangan texnologiyalar ({inspectData?.techStack?.length || 0})</span>
                  </h3>

                  {inspectData?.techStack && inspectData.techStack.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {inspectData.techStack.map((tech, idx) => (
                        <div 
                          key={idx}
                          className="p-3.5 rounded-xl bg-[#141520] border border-white/[0.08] hover:border-purple-500/40 transition-all space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-purple-200">{tech.name}</span>
                            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                              {tech.category}
                            </span>
                          </div>
                          {tech.description && (
                            <p className="text-xs text-neutral-400 leading-relaxed">{tech.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-black/30 border border-white/[0.06] text-xs text-neutral-400">
                      Standart toza HTML5/CSS3/JavaScript arxitekturasi aniqlandi.
                    </div>
                  )}
                </div>

                {/* Page Headings Architecture */}
                {inspectData?.headings && inspectData.headings.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      <span>Sahifa Semantik Tuzilishi (H1-H3 Sarlavhalar)</span>
                    </h3>
                    <div className="p-4 rounded-xl bg-[#141520] border border-white/[0.08] space-y-2">
                      {inspectData.headings.map((h, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs">
                          <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] shrink-0 ${
                            h.level === 1 ? 'bg-indigo-500/20 text-indigo-300 font-bold' :
                            h.level === 2 ? 'bg-blue-500/20 text-blue-300' : 'bg-neutral-800 text-neutral-400'
                          }`}>
                            H{h.level}
                          </span>
                          <span className="text-neutral-200">{h.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meta Tags audit */}
                {inspectData?.metaTags && Object.keys(inspectData.metaTags).length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-400" />
                      <span>Meta & SEO Teglari</span>
                    </h3>
                    <div className="p-4 rounded-xl bg-[#141520] border border-white/[0.08] max-h-60 overflow-y-auto font-mono text-xs divide-y divide-white/[0.04]">
                      {Object.entries(inspectData.metaTags).map(([k, v], idx) => (
                        <div key={idx} className="py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="text-emerald-400 shrink-0 font-medium">{k}</span>
                          <span className="text-neutral-400 truncate max-w-lg text-[11px]">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: Clean Reader Mode */}
          {viewMode === 'reader' && (
            <div className="w-full h-full overflow-y-auto p-4 sm:p-8 md:p-12 bg-[#0d0e14] text-neutral-200">
              <div className="max-w-3xl mx-auto space-y-6">
                {readerLoading ? (
                  <div className="py-24 flex flex-col items-center justify-center gap-3">
                    <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin" />
                    <p className="text-xs text-neutral-400">Sahifa matni tartiblanmoqda...</p>
                  </div>
                ) : readerData && (readerData.plainText || readerData.elementsHtml) ? (
                  <>
                    <div className="border-b border-white/[0.08] pb-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-indigo-400 font-medium">
                        <span>{readerData.siteName}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-neutral-400">
                          <Clock className="w-3 h-3" />
                          {readerData.readTime} daqiqa o'qish
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-neutral-400">
                          <FileText className="w-3 h-3" />
                          {readerData.wordCount} ta so'z
                        </span>
                      </div>

                      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-snug">
                        {readerData.title}
                      </h1>

                      {readerData.description && (
                        <p className="text-sm text-neutral-400 italic">
                          {readerData.description}
                        </p>
                      )}
                    </div>

                    <div 
                      className={`reader-body space-y-4 text-neutral-200 leading-relaxed ${
                        fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg leading-loose' : 'text-base'
                      }`}
                      dangerouslySetInnerHTML={{ __html: readerData.elementsHtml }}
                    />
                  </>
                ) : (
                  <div className="py-20 text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-semibold text-white">
                      To'g'ridan-to'g'ri matn olinmadi
                    </h3>
                    <p className="text-xs text-neutral-400 max-w-md mx-auto">
                      Ushbu sahifa dinamik skriptlar orqali ishlaydi. Iltimos, "Kod" yoki "Jonli sayt" rejimiga o'ting.
                    </p>
                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        onClick={() => setViewMode('code')}
                        className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
                      >
                        Kodni ko'rish
                      </button>
                      <button
                        onClick={() => setViewMode('web')}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                      >
                        Jonli saytga o'tish
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Floating bottom right quick action */}
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
            {viewMode !== 'code' && (
              <button
                onClick={() => setViewMode('code')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600/90 hover:bg-amber-600 text-white text-xs font-semibold border border-amber-400/30 shadow-xl backdrop-blur-md transition-all active:scale-95"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Kodni ko'rish</span>
              </button>
            )}

            <button
              onClick={handleOpenExternal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 text-xs font-medium border border-white/[0.15] shadow-xl backdrop-blur-md transition-all active:scale-95"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Yangi oynada</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
