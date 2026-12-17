import React, { useState } from 'react';
import { Play, ExternalLink, Film, X } from 'lucide-react';
import { VideoItem } from '../types';

interface VideoCardsProps {
  videos: VideoItem[];
}

export const VideoCards: React.FC<VideoCardsProps> = ({ videos }) => {
  const [activeEmbedId, setActiveEmbedId] = useState<string | null>(null);

  if (!videos || videos.length === 0) return null;

  return (
    <div className="my-4 space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400 font-mono">
        <Film className="w-3.5 h-3.5 text-red-400" />
        <span>Topilgan Videolar ({videos.length})</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {videos.map((vid, idx) => {
          const ytId = vid.youtubeId || extractYouTubeId(vid.url);
          const isPlaying = activeEmbedId === ytId && ytId;

          return (
            <div
              key={idx}
              className="group relative flex flex-col rounded-2xl bg-[#121318] border border-white/[0.08] overflow-hidden shadow-lg transition-all hover:border-white/[0.18]"
            >
              {/* If playing inline YouTube embed */}
              {isPlaying ? (
                <div className="relative w-full aspect-video bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1`}
                    title={vid.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                  <button
                    onClick={() => setActiveEmbedId(null)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                /* Video Thumbnail & Preview Banner */
                <div className="relative w-full aspect-video bg-neutral-900 overflow-hidden flex items-center justify-center">
                  {ytId ? (
                    <img
                      src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-neutral-900 to-neutral-800 text-neutral-400">
                      <Film className="w-8 h-8 mb-2 opacity-50" />
                      <span className="text-[11px]">Video Manba</span>
                    </div>
                  )}

                  {/* Play Overlay Button */}
                  <button
                    onClick={() => (ytId ? setActiveEmbedId(ytId) : window.open(vid.url, '_blank'))}
                    className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/25 transition-all group-hover:bg-black/20"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/90 text-black flex items-center justify-center shadow-2xl group-hover:scale-110 active:scale-95 transition-all">
                      <Play className="w-4 h-4 fill-black ml-0.5" />
                    </div>
                  </button>

                  {/* Duration Badge */}
                  {vid.duration && (
                    <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/80 text-[10px] font-mono text-white">
                      {vid.duration}
                    </span>
                  )}
                </div>
              )}

              {/* Video Info */}
              <div className="p-3 flex flex-col flex-1 justify-between">
                <div>
                  <h5 className="text-xs font-medium text-white line-clamp-2 mb-1 group-hover:text-emerald-400 transition-colors">
                    {vid.title}
                  </h5>
                  {vid.channel && (
                    <p className="text-[11px] text-neutral-400 truncate mb-1">
                      {vid.channel}
                    </p>
                  )}
                  {vid.description && (
                    <p className="text-[11px] text-neutral-400 line-clamp-2">
                      {vid.description}
                    </p>
                  )}
                </div>

                <div className="mt-2.5 pt-2 border-t border-white/[0.04] flex items-center justify-between">
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {ytId ? 'YouTube' : 'Web Video'}
                  </span>
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[11px] text-emerald-400 hover:underline"
                  >
                    <span>Tomosha qilish</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : null;
}
