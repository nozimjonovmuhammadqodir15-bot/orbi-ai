import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  FileText, 
  Sparkles,
  AlertCircle,
  RefreshCw,
  Globe,
  Code2,
  BarChart3,
  Video,
  Wand2,
  ShieldCheck,
  ExternalLink,
  Image as ImageIcon,
  FileSpreadsheet,
  FileCode,
  File,
  X,
  Download,
  Maximize2,
  Cpu,
  BrainCircuit,
  Brain,
  ChevronDown,
  Box,
  Plug,
  Send,
  CheckCircle2,
  Loader2,
  Share2,
  MapPin,
  Music,
  Star
} from 'lucide-react';
import { Message, AIMode } from '../types';
import { getMergedPluginApps } from '../utils/plugins';
import { getModelMeta } from '../data/aiModels';
import { CodeBlock } from './CodeBlock';
import { WebSources } from './WebSources';
import { VideoCards } from './VideoCards';
import { DataChart } from './DataChart';
import { normalizeUrl } from './WebBrowserModal';
import { EmotionIndicator } from './EmotionIndicator';
import { AgentWorkflowView } from './AgentWorkflowView';
import { ComputerUseCanvas } from './ComputerUseCanvas';
import { ThinkingProcess } from './ThinkingProcess';
import { PreparingResponseIndicator } from './PreparingResponseIndicator';
import { WebsiteInspectorCard } from './WebsiteInspectorCard';

interface MessageItemProps {
  message: Message;
  isSpeaking: boolean;
  onSpeak: (text: string, id: string) => void;
  onStopSpeaking: () => void;
  onPreviewCode: (code: string, language: string) => void;
  onRetry?: () => void;
  onAutoFix?: (messageId: string, errorContent: string) => void;
  onOpenLink?: (url: string, title?: string) => void;
  onInspectWebsite?: (url: string, tab: 'web' | 'reader' | 'code' | 'tech', title?: string) => void;
  onStopGenerating?: () => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isSpeaking,
  onSpeak,
  onStopSpeaking,
  onPreviewCode,
  onRetry,
  onAutoFix,
  onOpenLink,
  onInspectWebsite,
  onStopGenerating,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedPluginText, setCopiedPluginText] = useState(false);
  const [isExecutingPlugin, setIsExecutingPlugin] = useState(false);
  const [pluginDeliveryState, setPluginDeliveryState] = useState<{
    delivered: boolean;
    info?: string;
    error?: string;
  } | null>(null);
  const [isFixing, setIsFixing] = useState(false);
  const [isThoughtsOpen, setIsThoughtsOpen] = useState(false);
  const [modalImage, setModalImage] = useState<{ url: string; name: string } | null>(null);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Parse chart or videos JSON if present in response
  const { cleanContent, parsedChart, parsedVideos } = useMemo(() => {
    let content = message.content || '';
    let parsedChart = message.chartData || null;
    let parsedVideos = message.videos || null;

    if (message.isError && content.includes('{')) {
      try {
        const start = content.indexOf('{');
        const parsed = JSON.parse(content.slice(start));
        if (parsed?.error?.message) {
          content = parsed.error.message;
        }
      } catch {
        // ignore
      }
    }

    const chartMatch = content.match(/```chart-json\s*([\s\S]*?)\s*```/);
    if (chartMatch && !parsedChart) {
      try {
        parsedChart = JSON.parse(chartMatch[1]);
        content = content.replace(chartMatch[0], '');
      } catch {
        // ignore
      }
    }

    const videosMatch = content.match(/```videos-json\s*([\s\S]*?)\s*```/);
    if (videosMatch && !parsedVideos) {
      try {
        parsedVideos = JSON.parse(videosMatch[1]);
        content = content.replace(videosMatch[0], '');
      } catch {
        // ignore
      }
    }

    // Strip complete or in-progress plugin-action-json / computer-use-json blocks cleanly during streaming
    content = content.replace(/```plugin-action-json[\s\S]*?(?:```|$)/gi, '');
    // Strip hallucinated third-party placeholder image links (e.g. pollinations.ai)
    content = content.replace(/!\[([^\]]*)\]\(https?:\/\/(?:image\.)?pollinations\.ai[^)]*\)/gi, '');

    return { cleanContent: content.trim(), parsedChart, parsedVideos };
  }, [message.content, message.chartData, message.videos]);

  // ChatGPT & Claude Style User Message: Sleek right-aligned bubble
  if (isUser) {
    return (
      <>
        {/* Fullscreen Image Lightbox Modal */}
        {modalImage && (
          <div
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setModalImage(null)}
          >
            <div
              className="relative max-w-4xl max-h-[90vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between pb-3 text-neutral-300">
                <span className="text-sm font-medium truncate max-w-md">{modalImage.name}</span>
                <div className="flex items-center gap-2">
                  <a
                    href={modalImage.url}
                    download={modalImage.name}
                    className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
                    title="Yuklab olish"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => setModalImage(null)}
                    className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
                    title="Yopish"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <img
                src={modalImage.url}
                alt={modalImage.name}
                className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl border border-neutral-800"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end mb-6 w-full animate-in fade-in duration-200">
          <div className="max-w-[85%] sm:max-w-[75%] flex flex-col items-end">
            {/* Attached files gallery */}
            {message.attachments && message.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2.5 justify-end">
                {message.attachments.map((att, idx) => {
                  const isImage =
                    att.type?.startsWith('image/') ||
                    att.previewUrl ||
                    (att.data && /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(att.name));

                  if (isImage) {
                    const imgUrl =
                      att.previewUrl ||
                      (att.data
                        ? `data:${att.type || 'image/jpeg'};base64,${att.data}`
                        : '');
                    return (
                      <div
                        key={idx}
                        onClick={() => imgUrl && setModalImage({ url: imgUrl, name: att.name })}
                        className="group relative rounded-2xl overflow-hidden border border-[#3d3d3d] bg-[#222] shadow-md cursor-pointer hover:border-emerald-500/60 transition-all max-w-[220px]"
                        title="Rasmni to'liq ko'rish uchun bosing"
                      >
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={att.name}
                            className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-24 bg-neutral-800 flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-neutral-500" />
                          </div>
                        )}
                        <div className="px-2.5 py-1.5 bg-[#181818]/90 backdrop-blur-sm flex items-center justify-between text-[11px] text-neutral-300 border-t border-neutral-800">
                          <span className="truncate max-w-[130px] font-medium">{att.name}</span>
                          <Maximize2 className="w-3 h-3 text-neutral-400 group-hover:text-emerald-400 shrink-0 ml-1" />
                        </div>
                      </div>
                    );
                  }

                  const isPdf = att.type === 'application/pdf' || att.name.toLowerCase().endsWith('.pdf');
                  const isData = att.name.endsWith('.csv') || att.name.endsWith('.json');
                  const isCode = /\.(ts|tsx|js|jsx|py|html|css|sql)$/i.test(att.name);

                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#2a2a2a] text-xs text-neutral-200 border border-[#3d3d3d]"
                    >
                      {isPdf ? (
                        <FileText className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      ) : isData ? (
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : isCode ? (
                        <FileCode className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      ) : (
                        <File className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      )}
                      <span className="truncate max-w-[150px] font-medium">{att.name}</span>
                      <span className="text-[10px] text-neutral-400">
                        ({(att.size / 1024).toFixed(0)} KB)
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* User Bubble with Emotional Analysis */}
            <div className="flex flex-col items-end gap-1.5">
              {message.emotion && (
                <EmotionIndicator emotion={message.emotion} />
              )}
              {message.content && (
                <div className="px-4 py-3 rounded-3xl bg-[#2f2f2f] text-neutral-100 text-sm leading-relaxed whitespace-pre-wrap selection:bg-neutral-600">
                  {message.content}
                </div>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  const modelMeta = getModelMeta(message.model);

  // ChatGPT & Claude & Gemini Style Assistant Message: Seamless canvas with avatar
  return (
    <>
      {modalImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setModalImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-3 text-neutral-300">
              <span className="text-sm font-medium truncate max-w-md">{modalImage.name}</span>
              <div className="flex items-center gap-2">
                <a
                  href={modalImage.url}
                  download={modalImage.name}
                  className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
                  title="Yuklab olish"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  onClick={() => setModalImage(null)}
                  className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
                  title="Yopish"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <img
              src={modalImage.url}
              alt={modalImage.name}
              className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl border border-neutral-800"
            />
          </div>
        </div>
      )}

      <div className="flex items-start gap-3 sm:gap-4 mb-8 w-full animate-in fade-in duration-200">
      {/* Assistant Avatar (Claude / Gemini / ChatGPT / DeepSeek style) */}
      <div 
        className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 shadow-sm"
        style={{
          backgroundColor: modelMeta.bgLight,
          borderColor: `${modelMeta.color}40`,
          color: modelMeta.color
        }}
        title={`Javob beruvchi model: ${modelMeta.name} (${modelMeta.provider})`}
      >
        {modelMeta.id.includes('3d') || modelMeta.id === 'meshy-4-ultra' || modelMeta.id === 'rodin-gen2' || modelMeta.id === 'tripo-2-0' ? (
          <Box className="w-4 h-4 text-purple-400" />
        ) : (
          <Sparkles className="w-4 h-4 text-amber-400" />
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        {/* Model info label header */}
        <div className="flex items-center gap-2 mb-1.5 select-none">
          <span className="font-semibold text-xs text-neutral-200 tracking-tight">
            {modelMeta.name}
          </span>
          <span 
            className="text-[9.5px] font-bold px-1.5 py-0.2 rounded-full border"
            style={{
              backgroundColor: modelMeta.bgLight,
              borderColor: `${modelMeta.color}50`,
              color: modelMeta.color
            }}
          >
            {modelMeta.provider}
          </span>
          {message.dialect && message.dialect !== 'adabiy' && (
            <span className="text-[9.5px] font-semibold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {message.dialect === 'toshkent' ? 'Toshkent shevasi' :
               message.dialect === 'samarqand_buxoro' ? 'Samarqand/Buxoro' :
               message.dialect === 'vodiy' ? 'Vodiy shevasi' :
               message.dialect === 'xorazm' ? 'Xorazm lahjasi' :
               message.dialect === 'surxon_qashqa' ? 'Surxon/Qashqa' :
               message.dialect === 'navoiy_mumtoz' ? 'Alisher Navoiy Mumtoz' :
               message.dialect === 'qodiriy_nasr' ? 'Qodiriy nasri' : message.dialect}
            </span>
          )}
          {message.emotion && (
            <span className="text-[9.5px] font-medium px-2 py-0.2 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
              <span>{message.emotion.emoji}</span>
              <span>{message.emotion.label}</span>
            </span>
          )}
          {message.isAutoFixed && (
            <span className="text-[10px] font-medium text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Auto-Fixed
            </span>
          )}
        </div>

        {/* Error View */}
        {message.isError ? (
          <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/30 text-sm text-red-200 leading-relaxed">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div className="space-y-3 flex-1">
                <p className="text-xs sm:text-sm font-medium">{cleanContent}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {onAutoFix && (
                    <button
                      onClick={async () => {
                        setIsFixing(true);
                        try {
                          await onAutoFix(message.id, cleanContent);
                        } finally {
                          setIsFixing(false);
                        }
                      }}
                      disabled={isFixing}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-neutral-950 text-xs font-semibold shadow-md shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
                    >
                      <Wand2 className={`w-3.5 h-3.5 ${isFixing ? 'animate-spin' : ''}`} />
                      <span>{isFixing ? "AI tuzatmoqda..." : "AI bilan avtomatik tuzatish"}</span>
                    </button>
                  )}

                  {onRetry && (
                    <button
                      onClick={onRetry}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-medium border border-red-500/40 transition-all"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Qaytadan urinish</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* Auto-Fixed Indicator Banner */}
            {message.isAutoFixed && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium mb-3 select-none">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>AI Avto-Tuzatish: Tizim xatoligi avtomatik bartaraf etildi</span>
              </div>
            )}

            {/* Generated Image Card */}
            {message.generatedImage && (
              <div className="my-3 rounded-2xl overflow-hidden border border-white/[0.12] bg-[#1a1b26] p-2.5 shadow-xl max-w-lg">
                <div 
                  className="relative rounded-xl overflow-hidden group cursor-pointer" 
                  onClick={() => setModalImage({ url: message.generatedImage!.url, name: message.generatedImage!.prompt || 'AI Rasm' })}
                >
                  <img 
                    src={message.generatedImage.url} 
                    alt={message.generatedImage.prompt} 
                    className="w-full max-h-[380px] object-cover rounded-xl transition-transform duration-300 group-hover:scale-102" 
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <span className="px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md text-white text-xs font-medium flex items-center gap-1.5 border border-white/20">
                      <Maximize2 className="w-3.5 h-3.5" /> Kattalashtirish
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-neutral-300 px-1">
                  <span className="truncate max-w-[280px] text-neutral-400 italic">“{message.generatedImage.prompt}”</span>
                  <a 
                    href={message.generatedImage.url} 
                    download="ai_image.png" 
                    className="p-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white transition-colors" 
                    title="Rasmni yuklab olish"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}

            {/* Generated Video Card */}
            {message.generatedVideo && (
              <div className="my-3 rounded-2xl overflow-hidden border border-white/[0.12] bg-[#1a1b26] p-2.5 shadow-xl max-w-lg">
                <div className="relative rounded-xl overflow-hidden bg-black">
                  <video 
                    src={message.generatedVideo.url} 
                    controls 
                    autoPlay 
                    loop 
                    playsInline 
                    className="w-full max-h-[380px] object-contain rounded-xl" 
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-neutral-300 px-1">
                  <span className="truncate max-w-[280px] text-neutral-400 italic">“{message.generatedVideo.prompt}”</span>
                  <a 
                    href={message.generatedVideo.url} 
                    download="ai_video.mp4" 
                    className="p-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white transition-colors" 
                    title="Videoni yuklab olish"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}

            {/* Preparing Response Flow: 3 Animated Yellow #FACC15 Dots + Steps List */}
            {!cleanContent && (message.isStreaming || message.preparingStep) && (
              <PreparingResponseIndicator
                currentStep={message.preparingStep || 'analyzing'}
                hasSearch={message.hasSearch}
                searchQuery={message.searchQuery}
                onStop={onStopGenerating}
              />
            )}

            {/* Collapsible "Orbi o'ylamoqda" Thinking Block */}
            {message.thoughts && (
              <div className="mb-3.5 rounded-2xl border border-white/[0.08] bg-[#1a1b24] overflow-hidden select-none shadow-sm">
                <button
                  type="button"
                  onClick={() => setIsThoughtsOpen(!isThoughtsOpen)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs text-neutral-300 hover:text-white bg-white/[0.02] hover:bg-white/[0.05] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-amber-400" />
                    <span className="font-semibold text-neutral-200">Orbi o'ylamoqda</span>
                    <span className="text-[11px] text-neutral-400 font-normal hidden sm:inline">(Fikrlash xulosasi)</span>
                    {message.isStreaming && !cleanContent && (
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping ml-1" />
                    )}
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${isThoughtsOpen ? 'rotate-180 text-white' : ''}`} />
                </button>
                {isThoughtsOpen && (
                  <div className="p-3.5 text-xs text-neutral-300 leading-relaxed font-mono whitespace-pre-wrap border-t border-white/[0.06] bg-[#13141c] max-h-64 overflow-y-auto">
                    {message.thoughts}
                  </div>
                )}
              </div>
            )}

            {/* Honing & Search Cognitive Trace (Academic and verification rigor) */}
            {cleanContent && (message.cognitiveTrace || message.isStreaming) && (
              <ThinkingProcess
                cognitiveTrace={message.cognitiveTrace}
                isStreaming={message.isStreaming}
                onOpenLink={onOpenLink}
              />
            )}

            {/* Markdown Body */}
            {cleanContent ? (
              <div className="markdown-body">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const isInline = !match;
                    const codeString = String(children).replace(/\n$/, '');

                    if (isInline) {
                      return (
                        <code
                          className="px-1.5 py-0.5 rounded-md bg-[#2d2d2d] text-emerald-400 font-mono text-[13px]"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    }

                    const lang = match ? match[1] : 'text';
                    return (
                      <CodeBlock
                        language={lang}
                        code={codeString}
                        onPreview={onPreviewCode}
                      />
                    );
                  },
                  img({ src, alt }) {
                    if (!src || /pollinations\.ai/i.test(src)) {
                      return null;
                    }
                    return (
                      <img
                        src={src}
                        alt={alt || 'Orbi AI Rasm'}
                        className="max-w-full rounded-xl my-2 border border-white/10"
                      />
                    );
                  },
                  a({ href, children }) {
                    const cleanHref = normalizeUrl(href || '');
                    const linkText = typeof children === 'string' ? children : '';

                    let hostname = '';
                    try {
                      hostname = new URL(cleanHref).hostname.replace(/^www\./, '');
                    } catch {
                      hostname = '';
                    }

                    const handleLinkClick = (e: React.MouseEvent) => {
                      e.preventDefault();
                      if (onOpenLink) {
                        onOpenLink(cleanHref, linkText || hostname);
                      } else {
                        window.open(cleanHref, '_blank', 'noopener,noreferrer');
                      }
                    };

                    return (
                      <span className="inline-flex items-center gap-1.5 my-1 mx-0.5 align-baseline font-medium group/link">
                        <button
                          type="button"
                          onClick={handleLinkClick}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 hover:text-white border border-indigo-500/30 transition-all text-left cursor-pointer shadow-sm active:scale-95"
                          title={`${cleanHref} — Orbi AI ichki oynasida ochish`}
                        >
                          <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0 inline" />
                          <span className="underline underline-offset-2 font-medium">{children}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono hidden sm:inline">
                            Orbi AI da ochish
                          </span>
                        </button>
                        <a
                          href={cleanHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Tashqi brauzerda ochish"
                          className="inline-flex p-1.5 rounded-lg hover:bg-white/[0.1] text-neutral-400 hover:text-indigo-300 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </span>
                    );
                  },
                }}
              >
                {cleanContent}
              </ReactMarkdown>
              {message.isStreaming && (
                <span className="inline-block w-1.5 h-4 bg-indigo-400 ml-1 rounded-sm animate-pulse align-middle" />
              )}
            </div>
            ) : null}

            {/* Generated AI Image Display */}
            {message.generatedImage && (
              <div className="mt-4 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] space-y-3 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Orbi AI Tasvir</span>
                    {message.generatedImage.aspectRatio && (
                      <span className="px-2 py-0.5 rounded-md bg-white/[0.08] text-neutral-300 font-mono text-[10px]">
                        {message.generatedImage.aspectRatio}
                      </span>
                    )}
                  </span>
                  <a
                    href={message.generatedImage.url}
                    download="orbi_ai_art.png"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white text-[11px] font-medium transition-colors"
                    title="Tasvirni yuklab olish"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Yuklab olish</span>
                  </a>
                </div>

                <div 
                  onClick={() => setModalImage({ url: message.generatedImage!.url, name: message.generatedImage!.prompt || 'Orbi AI Tasvir' })}
                  className="relative group rounded-xl overflow-hidden bg-black/40 border border-white/10 cursor-pointer shadow-lg hover:border-indigo-500/50 transition-all flex items-center justify-center max-h-[420px]"
                >
                  <img
                    src={message.generatedImage.url}
                    alt={message.generatedImage.prompt || 'Orbi AI Tasvir'}
                    className="w-full h-auto max-h-[420px] object-contain group-hover:scale-[1.01] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white text-xs font-semibold">
                    <Maximize2 className="w-5 h-5" />
                    <span>To'liq ekranda ko'rish</span>
                  </div>
                </div>

                {message.generatedImage.prompt && (
                  <p className="text-[11px] text-neutral-400 italic">
                    Prompt: "{message.generatedImage.prompt}"
                  </p>
                )}
              </div>
            )}

            {/* Generated AI Video Player Display (Google Veo / Omni Flash) */}
            {message.generatedVideo && (
              <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-br from-[#121422] to-[#0a0c16] border border-indigo-500/30 shadow-xl space-y-3 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-indigo-400" />
                    <span className="text-indigo-200">Orbi AI Video</span>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono text-[10px] border border-indigo-500/30">
                      Orbi Motion HD
                    </span>
                    {message.generatedVideo.aspectRatio && (
                      <span className="px-2 py-0.5 rounded-md bg-white/[0.08] text-neutral-300 font-mono text-[10px]">
                        {message.generatedVideo.aspectRatio}
                      </span>
                    )}
                  </span>
                  <a
                    href={message.generatedVideo.url}
                    download="orbi_ai_video.mp4"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 hover:text-white border border-indigo-500/40 text-[11px] font-medium transition-colors"
                    title="Videoni yuklab olish"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>MP4 yuklab olish</span>
                  </a>
                </div>

                <div className="relative rounded-xl overflow-hidden bg-black border border-white/10 flex items-center justify-center shadow-inner">
                  <video
                    src={message.generatedVideo.url}
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full max-h-[380px] object-contain rounded-xl"
                  />
                </div>

                {message.generatedVideo.prompt && (
                  <p className="text-[11px] text-neutral-400 italic">
                    Prompt: "{message.generatedVideo.prompt}"
                  </p>
                )}
              </div>
            )}

            {/* Generated AI Music Player Display (Lyria 3) */}
            {message.generatedMusic && (
              <div className="mt-4 p-3.5 rounded-2xl bg-[#11191d] border border-emerald-500/30 shadow-xl space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Music className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-200">Orbi AI Musiqa</span>
                    {message.generatedMusic.model && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono text-[10px] border border-emerald-500/30">
                        {message.generatedMusic.model.includes('pro')
                          ? 'Orbi Audio Pro'
                          : message.generatedMusic.model.includes('clip') || message.generatedMusic.model.toLowerCase().includes('lyria')
                          ? 'Orbi Audio Clip'
                          : message.generatedMusic.model}
                      </span>
                    )}
                  </span>
                  <a
                    href={message.generatedMusic.url}
                    download="orbi_ai_music.mp3"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 hover:text-white border border-emerald-500/35 text-[11px] font-medium"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Audio yuklab oliş</span>
                  </a>
                </div>
                <audio controls src={message.generatedMusic.url} className="w-full" />
                {message.generatedMusic.lyrics && (
                  <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-neutral-300 whitespace-pre-wrap max-h-36 overflow-y-auto">
                    {message.generatedMusic.lyrics}
                  </div>
                )}
                {message.generatedMusic.prompt && (
                  <p className="text-[11px] text-neutral-400 italic">
                    Prompt: &ldquo;{message.generatedMusic.prompt}&rdquo;
                  </p>
                )}
              </div>
            )}

            {/* Google Maps Grounding Verified Sources */}
            {message.mapsSources && message.mapsSources.length > 0 && (
              <div className="mt-4 p-3.5 rounded-2xl bg-[#121922] border border-sky-500/30 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-sky-300 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-400" />
                    <span>Google Maps Manzillari ({message.mapsSources.length})</span>
                  </span>
                  <span className="text-[10px] text-neutral-400">Google Maps Platform</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {message.mapsSources.map((mSrc, mIdx) => (
                    <div
                      key={`${mSrc.uri}_${mIdx}`}
                      className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-1.5"
                    >
                      <a
                        href={mSrc.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-300 hover:underline"
                      >
                        <span className="truncate">{mSrc.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                      {mSrc.reviewSnippets && mSrc.reviewSnippets.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-white/5">
                          {mSrc.reviewSnippets.slice(0, 2).map((rev, rIdx) => (
                            <div key={rIdx} className="text-[11px] text-neutral-300 leading-snug">
                              {typeof rev.rating === 'number' && (
                                <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold mr-1">
                                  <Star className="w-2.5 h-2.5 fill-current" /> {rev.rating}
                                </span>
                              )}
                              <span>&ldquo;{rev.text}&rdquo;</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Play Market / App Plugin Action Card */}
            {message.pluginExecution && (() => {
              const pe = message.pluginExecution;
              const isDelivered = pluginDeliveryState?.delivered ?? pe.delivered;
              const statusNote = pluginDeliveryState?.info ?? pluginDeliveryState?.error ?? pe.deliveryInfo;
              const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
              const launchUrl = isAndroid && pe.intentUrl ? pe.intentUrl : (pe.webActionUrl || pe.playStoreUrl);

              const handleDirectSend = async () => {
                setIsExecutingPlugin(true);
                setPluginDeliveryState(null);
                try {
                  const matchedApp = getMergedPluginApps().find(
                    (a) => a.id === pe.pluginId || a.packageName === pe.packageName
                  );
                  const res = await fetch('/api/plugin/execute', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      appPackage: pe.packageName,
                      appName: pe.appName,
                      actionTitle: pe.actionTitle,
                      payloadText: pe.payloadText,
                      config: matchedApp?.config || {},
                    }),
                  });
                  const data = await res.json();
                  if (data.delivered) {
                    setPluginDeliveryState({ delivered: true, info: data.deliveryInfo });
                  } else {
                    setPluginDeliveryState({ delivered: false, error: data.error || 'Yuborib boʻlmadi.' });
                  }
                } catch {
                  setPluginDeliveryState({ delivered: false, error: 'Server bilan ulanishda xato.' });
                } finally {
                  setIsExecutingPlugin(false);
                }
              };

              return (
                <div className="mt-4 p-4 rounded-2xl bg-[#151821] border border-emerald-500/30 space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                        <Plug className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {pe.appName} · {pe.actionTitle}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-400 truncate">
                          {pe.packageName}
                        </div>
                      </div>
                    </div>

                    {isDelivered && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Yuborildi</span>
                      </span>
                    )}
                  </div>

                  {pe.payloadText && (
                    <div className="p-3 rounded-xl bg-black/40 border border-white/[0.06] text-xs text-neutral-200 whitespace-pre-wrap leading-relaxed max-h-44 overflow-y-auto">
                      {pe.payloadText}
                    </div>
                  )}

                  {statusNote && (
                    <div
                      className={`px-3 py-2 rounded-lg text-xs border ${
                        isDelivered
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
                      }`}
                    >
                      {statusNote}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    {pe.canDirectSend && !isDelivered && (
                      <button
                        type="button"
                        disabled={isExecutingPlugin}
                        onClick={handleDirectSend}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {isExecutingPlugin ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>{isExecutingPlugin ? 'Yuborilmoqda...' : 'Hozir yuboriş'}</span>
                      </button>
                    )}

                    {launchUrl && (
                      <a
                        href={launchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{pe.appName} da oçiş</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(pe.payloadText || cleanContent);
                        setCopiedPluginText(true);
                        setTimeout(() => setCopiedPluginText(false), 1800);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 text-xs font-medium transition-colors cursor-pointer"
                    >
                      {copiedPluginText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedPluginText ? 'Nusxalandi' : 'Matnni nusxalaş'}</span>
                    </button>

                    {pe.playStoreUrl && (
                      <a
                        href={pe.playStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] text-neutral-400 hover:text-neutral-200 ml-auto"
                      >
                        <span>Play Market</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Autonomous AI-Agent Workflow Execution View */}
            {message.agentResult && (
              <div className="mt-4">
                <AgentWorkflowView agentResult={message.agentResult} />
              </div>
            )}

            {/* Claude-style Computer & Phone Use Canvas */}
            {message.computerExecution && (
              <div className="mt-4">
                <ComputerUseCanvas execution={message.computerExecution} />
              </div>
            )}

            {/* Interactive Data Chart (if data analytics mode or chart json) */}
            {parsedChart && (
              <div className="mt-4">
                <DataChart chartData={parsedChart} />
              </div>
            )}

            {/* Video Cards (if video search mode) */}
            {parsedVideos && parsedVideos.length > 0 && (
              <div className="mt-4">
                <VideoCards videos={parsedVideos} />
              </div>
            )}

            {/* Grounding Web Sources (if web search mode) */}
            {message.sources && message.sources.length > 0 && (
              <div className="mt-4">
                <WebSources sources={message.sources} onOpenLink={onOpenLink} />
              </div>
            )}

            {/* Deep Website Inspector & Source Code Card */}
            {message.websiteInspection && (
              <div className="mt-4">
                <WebsiteInspectorCard 
                  data={message.websiteInspection} 
                  onOpenModal={(url, tab, title) => {
                    if (onInspectWebsite) {
                      onInspectWebsite(url, tab, title);
                    } else if (onOpenLink) {
                      onOpenLink(url, title);
                    }
                  }} 
                />
              </div>
            )}

            {/* Action Bar at bottom (Copy, Audio Readout) */}
            <div className="flex items-center gap-1 mt-3">
              <button
                onClick={handleCopy}
                title="Nusxa olish"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-200 hover:bg-[#2f2f2f] transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>

              <button
                onClick={() => (isSpeaking ? onStopSpeaking() : onSpeak(cleanContent, message.id))}
                title={isSpeaking ? "Ovozni to'xtatish" : "Ovozda tinglash"}
                className={`p-1.5 rounded-lg text-neutral-400 hover:text-neutral-200 hover:bg-[#2f2f2f] transition-all ${
                  isSpeaking ? 'text-emerald-400 bg-[#2f2f2f]' : ''
                }`}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
};
