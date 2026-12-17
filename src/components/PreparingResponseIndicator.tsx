import React from 'react';
import { Check, Loader2, Square, Search, Globe } from 'lucide-react';

export type PreparingStepType = 'analyzing' | 'searching' | 'writing' | 'done';

interface PreparingResponseIndicatorProps {
  currentStep?: PreparingStepType;
  hasSearch?: boolean;
  searchQuery?: string;
  onStop?: () => void;
}

export const PreparingResponseIndicator: React.FC<PreparingResponseIndicatorProps> = ({
  currentStep = 'analyzing',
  hasSearch = false,
  searchQuery,
  onStop,
}) => {
  // Step progression logic:
  // 1. analyzing -> active
  // 2. searching (only if hasSearch is true) -> pending until analyzing done, then active, then completed
  // 3. writing -> pending until analyzing (and searching) done, then active

  const isAnalyzingDone = currentStep === 'searching' || currentStep === 'writing' || currentStep === 'done';
  const isSearchingActive = currentStep === 'searching';
  const isSearchingDone = currentStep === 'writing' || currentStep === 'done';
  const isWritingActive = currentStep === 'writing';

  return (
    <div className="py-2 animate-in fade-in duration-200 select-none">
      {/* 1. ANIMATSIYALI SARIQ NUQTALAR (#FACC15) VA MATN */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 py-1 px-1">
          {/* 3 ta nuqta ketma-ket kattalashib-kichrayadigan CSS animatsiyasi bilan (#FACC15 sariq) */}
          <span
            className="w-2.5 h-2.5 rounded-full inline-block orbi-dot-bounce orbi-dot-bounce-delay-1"
            style={{ backgroundColor: '#FACC15' }}
          />
          <span
            className="w-2.5 h-2.5 rounded-full inline-block orbi-dot-bounce orbi-dot-bounce-delay-2"
            style={{ backgroundColor: '#FACC15' }}
          />
          <span
            className="w-2.5 h-2.5 rounded-full inline-block orbi-dot-bounce orbi-dot-bounce-delay-3"
            style={{ backgroundColor: '#FACC15' }}
          />
        </div>

        <span className="text-[13px] font-medium text-neutral-200 tracking-tight">
          Orbi javob tayyorlamoqda...
        </span>

        {onStop && (
          <button
            type="button"
            onClick={onStop}
            className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-700/80 text-neutral-300 hover:text-white border border-white/[0.08] text-[11px] font-medium transition-all active:scale-95 cursor-pointer"
            title="Javobni to'xtatish"
          >
            <Square className="w-2.5 h-2.5 fill-red-400 text-red-400" />
            <span>To'xtatish</span>
          </button>
        )}
      </div>

      {/* 2. HAQIQIY QADAMLAR RO'YXATI (Yolg'onsiz, haqiqatda sodir bo'layotgan jarayonlar) */}
      <div className="mt-2.5 pl-1 flex flex-col gap-1.5 text-xs">
        {/* Qadam 1: Savol tahlil qilinmoqda */}
        <div className="flex items-center gap-2 text-neutral-400 transition-colors">
          {isAnalyzingDone ? (
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Check className="w-2.5 h-2.5 stroke-[2.5]" />
            </span>
          ) : (
            <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
              <span
                className="w-2 h-2 rounded-full animate-ping"
                style={{ backgroundColor: '#FACC15' }}
              />
            </span>
          )}
          <span className={isAnalyzingDone ? 'text-neutral-400 line-through/opacity-70' : 'text-neutral-200 font-medium'}>
            Savol tahlil qilinmoqda
          </span>
        </div>

        {/* Qadam 2: Ma'lumot qidirilmoqda (Faqat internet qidiruvi ishlatilganda chiqadi!) */}
        {hasSearch && (
          <div className="flex items-center gap-2 text-neutral-400 transition-colors">
            {isSearchingDone ? (
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[2.5]" />
              </span>
            ) : isSearchingActive ? (
              <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                <Loader2
                  className="w-3 h-3 animate-spin"
                  style={{ color: '#FACC15' }}
                />
              </span>
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border border-neutral-600 flex items-center justify-center shrink-0">
                <span className="w-1 h-1 rounded-full bg-neutral-500" />
              </span>
            )}
            <div className="flex items-center gap-1.5 min-w-0">
              <Globe className="w-3 h-3 text-sky-400 shrink-0" />
              <span className={isSearchingActive ? 'text-neutral-200 font-medium' : 'text-neutral-400'}>
                Ma'lumot qidirilmoqda
              </span>
              {searchQuery && (
                <span className="text-[11px] text-sky-300/80 bg-sky-950/40 px-1.5 py-0.5 rounded border border-sky-800/30 truncate max-w-[200px] sm:max-w-[320px]">
                  "{searchQuery}"
                </span>
              )}
            </div>
          </div>
        )}

        {/* Qadam 3: Javob yozilmoqda */}
        {(isAnalyzingDone || isWritingActive) && (
          <div className="flex items-center gap-2 text-neutral-400 transition-colors">
            {isWritingActive ? (
              <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                <span
                  className="w-2 h-2 rounded-full animate-ping"
                  style={{ backgroundColor: '#FACC15' }}
                />
              </span>
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border border-neutral-600 flex items-center justify-center shrink-0">
                <span className="w-1 h-1 rounded-full bg-neutral-500" />
              </span>
            )}
            <span className={isWritingActive ? 'text-neutral-200 font-medium' : 'text-neutral-500'}>
              Javob yozilmoqda
            </span>
          </div>
        )}
      </div>

      {/* Lightweight CSS animation definitions (safe for all browsers & mobile devices) */}
      <style>{`
        @keyframes orbiDotBounce {
          0%, 80%, 100% {
            transform: scale(0.65);
            opacity: 0.4;
          }
          40% {
            transform: scale(1.15);
            opacity: 1;
          }
        }
        .orbi-dot-bounce {
          animation: orbiDotBounce 1.3s infinite ease-in-out both;
        }
        .orbi-dot-bounce-delay-1 {
          animation-delay: -0.32s;
        }
        .orbi-dot-bounce-delay-2 {
          animation-delay: -0.16s;
        }
        .orbi-dot-bounce-delay-3 {
          animation-delay: 0s;
        }
      `}</style>
    </div>
  );
};
