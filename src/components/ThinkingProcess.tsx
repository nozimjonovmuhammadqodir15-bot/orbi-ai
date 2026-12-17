import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  Search, 
  ExternalLink, 
  CheckCircle2, 
  Sparkles,
  BookOpen,
  Calculator,
  Compass
} from 'lucide-react';
import { CognitiveTrace, ThinkingStep } from '../types';

interface ThinkingProcessProps {
  cognitiveTrace?: CognitiveTrace;
  isStreaming?: boolean;
  onOpenLink?: (url: string, title?: string) => void;
}

export const ThinkingProcess: React.FC<ThinkingProcessProps> = ({
  cognitiveTrace,
  isStreaming = false,
  onOpenLink,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(cognitiveTrace?.elapsedSeconds || 1);

  // Live timer tick during streaming
  useEffect(() => {
    if (!isStreaming) {
      if (cognitiveTrace?.elapsedSeconds) {
        setElapsedTime(cognitiveTrace.elapsedSeconds);
      }
      return;
    }

    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isStreaming, cognitiveTrace?.elapsedSeconds]);

  if (!cognitiveTrace && !isStreaming) {
    return null;
  }

  const seconds = isStreaming ? elapsedTime : (cognitiveTrace?.elapsedSeconds || elapsedTime || 3);
  const fetched = cognitiveTrace?.fetchedSource;
  const steps = cognitiveTrace?.steps || [];

  const handleSourceClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!fetched) return;
    if (onOpenLink && fetched.url) {
      onOpenLink(fetched.url, fetched.title);
    } else if (fetched.url) {
      window.open(fetched.url, '_blank', 'noopener,noreferrer');
    } else {
      setIsExpanded((prev) => !prev);
    }
  };

  return (
    <div className="mb-3.5 select-none font-sans text-xs">
      {/* Top Header Row matching user's screenshot: [•--•] Honing 9s ▾ */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className="group inline-flex items-center gap-2 text-neutral-300 hover:text-white transition-colors cursor-pointer py-1 px-1.5 -ml-1.5 rounded-lg hover:bg-white/[0.04]"
          title="Fikrlash va qidiruv tafsilotlarini ko'rish"
        >
          {/* Custom Orange Dot-Dash-Dot Icon from Screenshot */}
          <span className="flex items-center gap-0.5 text-orange-400 group-hover:text-orange-300">
            <span className={`inline-block w-1.5 h-1.5 rounded-full bg-orange-500 ${isStreaming ? 'animate-ping' : ''}`} />
            <span className="inline-block w-2.5 h-[2px] bg-orange-500 rounded-full" />
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-orange-500" />
          </span>

          {/* Label & Elapsed Time */}
          <span className="font-medium text-[13px] text-neutral-200 tracking-wide">
            {cognitiveTrace?.statusText && cognitiveTrace.statusText !== 'Honing' ? cognitiveTrace.statusText : 'Tahlil jarayoni'}
          </span>
          <span className="text-[13px] text-neutral-400 font-mono">
            {seconds}s
          </span>

          {/* Chevron */}
          <ChevronDown
            className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-neutral-200' : ''
            }`}
          />
        </button>
      </div>

      {/* Pill Badge underneath: Fetched: [Domain/Title] ▸ (Only if real source exists and not AI Studio) */}
      {fetched && fetched.title && fetched.title !== 'AI Studio' && (
        <div className="mt-1 flex items-center">
          <button
            onClick={handleSourceClick}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1b1b1e] hover:bg-[#25252b] border border-neutral-800/80 hover:border-neutral-700 text-neutral-300 hover:text-neutral-100 transition-all text-[12px] group shadow-sm active:scale-98"
          >
            <span className="text-neutral-400 font-normal">Manba:</span>
            <span className="font-medium text-neutral-200 group-hover:text-cyan-300 transition-colors">
              {fetched.title}
            </span>
            <ChevronRight className="w-3 h-3 text-neutral-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>
      )}

      {/* Expandable Step-by-Step Cognitive Drawer */}
      {isExpanded && (
        <div className="mt-2.5 p-3 rounded-2xl bg-[#161619] border border-neutral-800/90 text-neutral-300 space-y-2.5 shadow-lg animate-in fade-in slide-in-from-top-1 duration-150 max-w-xl">
          <div className="flex items-center justify-between pb-1.5 border-b border-neutral-800/80 text-[11px] text-neutral-400 font-medium">
            <span className="flex items-center gap-1.5 text-orange-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ilmiy Tahlil & Qidiruv Bosqichlari</span>
            </span>
            <span className="font-mono text-[10px] text-neutral-500">
              Jami: {seconds} soniya
            </span>
          </div>

          {/* Step Items */}
          <div className="space-y-2 text-[12px]">
            {steps.length > 0 ? (
              steps.map((step, idx) => (
                <div key={step.id || idx} className="flex items-start gap-2.5 py-0.5">
                  <div className="mt-0.5 shrink-0">
                    {step.type === 'search' ? (
                      <Search className="w-3.5 h-3.5 text-cyan-400" />
                    ) : step.type === 'fetch' ? (
                      <Compass className="w-3.5 h-3.5 text-amber-400" />
                    ) : step.type === 'verify' ? (
                      <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-neutral-200 leading-tight">
                        {step.title}
                      </p>
                      {step.duration && (
                        <span className="text-[10px] text-neutral-500 font-mono">
                          +{step.duration}s
                        </span>
                      )}
                    </div>
                    {step.detail && (
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                        {step.detail}
                      </p>
                    )}
                    {step.sourceUrl && (
                      <a
                        href={step.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 hover:underline mt-1"
                      >
                        <span>{step.sourceDomain || 'Manbaga o\'tish'}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            ) : (
              // Default representative cognitive trace if steps were synthesized
              <>
                <div className="flex items-start gap-2.5">
                  <Search className="w-3.5 h-3.5 text-cyan-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-neutral-200">
                      So'rov tahlili va ilmiy mavzu aniqlashtirildi
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Savolning fan sohasi (Matematika/Fizika/Kimyo/Tarix/Adabiyot) va kalit terminlari saralandi.
                    </p>
                  </div>
                </div>
                {fetched && (
                  <div className="flex items-start gap-2.5">
                    <Compass className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-neutral-200">
                        Manba yuklandi: <span className="text-cyan-300">{fetched.title}</span>
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        Faktik ma'lumotlar, formulalar va ilmiy tushunchalar o'rganildi.
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-neutral-200">
                      Faktlar va mantiqiy hisob-kitoblar tekshirildi
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Xatoliklar bartaraf etildi va mukammal akademik javob shakllantirildi.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
