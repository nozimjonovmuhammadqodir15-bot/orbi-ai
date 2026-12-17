import React from 'react';
import { 
  Globe, 
  Code2, 
  Cpu, 
  Eye, 
  BookOpen, 
  ShieldCheck, 
  Layers, 
  Server, 
  Zap,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { WebsiteInspectionData } from '../types';

interface WebsiteInspectorCardProps {
  data: WebsiteInspectionData;
  onOpenModal: (url: string, tab: 'web' | 'reader' | 'code' | 'tech', title?: string) => void;
}

export const WebsiteInspectorCard: React.FC<WebsiteInspectorCardProps> = ({
  data,
  onOpenModal,
}) => {
  const isHealthy = data.statusCode >= 200 && data.statusCode < 400;

  return (
    <div className="my-3 rounded-2xl bg-gradient-to-b from-[#181a24] to-[#12131c] border border-white/[0.12] p-4 shadow-xl overflow-hidden transition-all hover:border-indigo-500/40">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5 min-w-0">
          {data.favicon ? (
            <img 
              src={data.favicon} 
              alt="" 
              className="w-5 h-5 rounded-md object-contain shrink-0 bg-white/5 p-0.5"
              onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
            />
          ) : (
            <div className="w-5 h-5 rounded-md bg-indigo-500/20 flex items-center justify-center shrink-0">
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-neutral-100 truncate">
                {data.title || data.domain}
              </span>
              {data.isHttps && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <ShieldCheck className="w-2.5 h-2.5" /> HTTPS
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400 font-mono truncate">{data.domain}</p>
          </div>
        </div>

        {/* Status and Latency Badge */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span 
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
              isHealthy 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isHealthy ? 'bg-emerald-400' : 'bg-amber-400'} animate-pulse`} />
            HTTP {data.statusCode}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono bg-white/[0.06] text-neutral-300 border border-white/[0.08]">
            <Zap className="w-3 h-3 text-amber-400" />
            {data.responseTimeMs}ms
          </span>
        </div>
      </div>

      {/* Description Snippet */}
      {data.description && data.description !== 'Tavsif mavjud emas' && (
        <p className="text-xs text-neutral-300 mt-2.5 line-clamp-2 leading-relaxed">
          {data.description}
        </p>
      )}

      {/* Tech Stack Pills */}
      {data.techStack && data.techStack.length > 0 && (
        <div className="mt-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Aniqlangan texnologiyalar ({data.techStack.length})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.techStack.map((tech, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 shadow-xs"
                title={`${tech.name} (${tech.category}): ${tech.description || ''}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                {tech.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* DOM & Resource Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 p-2.5 rounded-xl bg-black/30 border border-white/[0.06] text-[11px]">
        <div className="flex flex-col">
          <span className="text-neutral-400">JavaScript</span>
          <span className="font-semibold text-neutral-200 font-mono">{data.scriptsCount} ta skript</span>
        </div>
        <div className="flex flex-col">
          <span className="text-neutral-400">CSS Stil</span>
          <span className="font-semibold text-neutral-200 font-mono">{data.stylesheetsCount} ta uslub</span>
        </div>
        <div className="flex flex-col">
          <span className="text-neutral-400">Rasmlar</span>
          <span className="font-semibold text-neutral-200 font-mono">{data.imagesCount} ta rasm</span>
        </div>
        <div className="flex flex-col">
          <span className="text-neutral-400">Formalar</span>
          <span className="font-semibold text-neutral-200 font-mono">{data.formsCount} ta forma</span>
        </div>
      </div>

      {/* Interactive Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 mt-3.5 pt-3 border-t border-white/[0.08]">
        <button
          onClick={() => onOpenModal(data.url, 'code', data.title)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-200 border border-amber-500/35 transition-all shadow-sm active:scale-98"
          title="Veb-saytning HTML/Frontend manba kodini ochish va o'rganish"
        >
          <Code2 className="w-3.5 h-3.5 text-amber-400" />
          <span>Kodni ko'rish (Source)</span>
        </button>

        <button
          onClick={() => onOpenModal(data.url, 'tech', data.title)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-neutral-200 border border-white/[0.1] transition-all active:scale-98"
          title="Saytning to'liq arxitekturasi va texnologik stek auditi"
        >
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          <span>Texnologiyalar</span>
        </button>

        <button
          onClick={() => onOpenModal(data.url, 'web', data.title)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-500/35 transition-all active:scale-98"
          title="Veb-saytni jonli interfeysda ochish"
        >
          <Eye className="w-3.5 h-3.5 text-indigo-300" />
          <span>Jonli sayt</span>
        </button>

        <a
          href={data.url}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-xl text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors"
          title="Tashqi brauzerda ochish"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
