import React from 'react';
import { Globe, ExternalLink } from 'lucide-react';
import { WebSource } from '../types';
import { normalizeUrl } from './WebBrowserModal';

interface WebSourcesProps {
  sources: WebSource[];
  onOpenLink?: (url: string, title?: string) => void;
}

export const WebSources: React.FC<WebSourcesProps> = ({ sources, onOpenLink }) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="my-3 pt-2 border-t border-white/[0.06]">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 font-mono">
        <Globe className="w-3.5 h-3.5 text-blue-400" />
        <span>Tekshirilgan Manbalar ({sources.length})</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {sources.slice(0, 6).map((src, idx) => {
          const cleanUrl = normalizeUrl(src.url);
          let hostname = '';
          try {
            hostname = new URL(cleanUrl).hostname.replace('www.', '');
          } catch {
            hostname = 'manba';
          }

          const handleClick = (e: React.MouseEvent) => {
            if (onOpenLink) {
              e.preventDefault();
              onOpenLink(cleanUrl, src.title || hostname);
            }
          };

          return (
            <div
              key={idx}
              className="inline-flex items-center rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-neutral-300 hover:text-white text-xs transition-all group max-w-xs overflow-hidden"
            >
              <button
                onClick={handleClick}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-w-0 text-left cursor-pointer"
                title={`${src.title || src.url} - Veb-sayt ichida ochish`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate max-w-[150px] font-medium text-neutral-200 group-hover:text-white">
                  {src.title || hostname}
                </span>
                <span className="text-[10px] text-neutral-400 shrink-0 font-mono">
                  {hostname}
                </span>
              </button>

              <a
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Yangi oynada ochish"
                className="p-1.5 hover:bg-white/[0.1] text-neutral-400 hover:text-emerald-400 transition-colors border-l border-white/[0.06] shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};
