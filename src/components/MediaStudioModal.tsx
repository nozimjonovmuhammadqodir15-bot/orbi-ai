import React, { useState, useRef } from 'react';
import {
  X,
  Sparkles,
  Image as ImageIcon,
  Video as VideoIcon,
  Music,
  Upload,
  Download,
  MessageSquare,
  RefreshCw,
  Check,
  Sliders,
  Film,
  Wand2,
  AlertTriangle,
} from 'lucide-react';
import { saveCreationMetadataToFirestore } from '../firebase';

interface MediaStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertMediaToChat: (media: {
    type: 'image' | 'video' | 'music';
    url: string;
    prompt: string;
    aspectRatio?: string;
    lyrics?: string;
    model?: string;
  }) => void;
}

export const MediaStudioModal: React.FC<MediaStudioModalProps> = ({
  isOpen,
  onClose,
  onInsertMediaToChat,
}) => {
  const [activeTab, setActiveTab] = useState<'image' | 'video' | 'music'>('image');

  // Image State
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageStyle, setImageStyle] = useState<
    'photorealistic' | '3d_render' | 'anime' | 'cyberpunk' | 'watercolor' | 'minimalist'
  >('photorealistic');
  const [imageAspect, setImageAspect] = useState<'1:1' | '16:9' | '9:16' | '4:3'>('1:1');
  const [sourceImageBase64, setSourceImageBase64] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [imageFreeTier, setImageFreeTier] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imagePaidRequired, setImagePaidRequired] = useState(false);

  // Video State
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoAspect, setVideoAspect] = useState<'16:9' | '9:16'>('16:9');
  const [videoSourceImage, setVideoSourceImage] = useState<string | null>(null);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [videoFreeTier, setVideoFreeTier] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoPaidRequired, setVideoPaidRequired] = useState(false);

  // Music State (Lyria 3)
  const [musicPrompt, setMusicPrompt] = useState('');
  const [musicMode, setMusicMode] = useState<'clip' | 'pro'>('clip');
  const [musicSourceImage, setMusicSourceImage] = useState<string | null>(null);
  const [isGeneratingMusic, setIsGeneratingMusic] = useState(false);
  const [generatedMusicUrl, setGeneratedMusicUrl] = useState<string | null>(null);
  const [generatedLyrics, setGeneratedLyrics] = useState<string | null>(null);
  const [generatedMusicModel, setGeneratedMusicModel] = useState<string>('Orbi Audio Clip');
  const [musicError, setMusicError] = useState<string | null>(null);
  const [musicPaidRequired, setMusicPaidRequired] = useState(false);

  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const musicFileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const quickImagePrompts = [
    {
      title: 'Toşkent futuristik',
      prompt:
        'Futuristik Toşkent şahri tungi osmon ostida, Registon uslubidagi kiberpank binolar, neon çiroqlar, 8k fotorealistik',
    },
    {
      title: 'Sehrli qahramon',
      prompt:
        'Qölida sehrli şarça uşlab turgan jajji 3D robotça, Pixar uslubi, yumşoq iliq yoruğlik',
    },
    {
      title: 'Toğ manzarasi',
      prompt: 'Çorvoq va Çotqol toğlarida quyoş botişi, sokin zumrad köl, akvarel uslubida',
    },
    {
      title: 'Kosmik sayohat',
      prompt: 'Oltin rangli fazogir yulduzlar va tumanliklar içida suzib yuribdi, kinemotografik 4K',
    },
  ];

  const quickVideoPrompts = [
    {
      title: 'Dron parvozi',
      prompt: 'Kamera qorli toğ çöqqilari ustidan pastlab tezkor ravişda uçib ötadi, kinemotografik HD',
    },
    {
      title: 'Suv tölqinlari',
      prompt: 'Moviy okean sohilida mayin tölqinlar qirğoqqa urilib qaytmoqda, sekin harakat (slow motion)',
    },
    {
      title: 'Şahar keçasi',
      prompt: 'Keçki megalopolisda avtomobillar çiroqlari uzun nur izlari hosil qilib oqmoqda, time-lapse',
    },
  ];

  const quickMusicPrompts = [
    {
      title: 'Lo-Fi Samarqand',
      prompt: 'Warm atmospheric lo-fi chillout beat blended with gentle Central Asian dutar plucks, 88 BPM, instrumental',
    },
    {
      title: 'Epik Orkestr',
      prompt: 'Grand cinematic orchestral soundtrack with soaring strings, deep taiko drums and heroic brass, 110 BPM',
    },
    {
      title: 'Özbek Pop Synth',
      prompt: 'Upbeat modern Uzbek synth-pop track with bright chords, tight bassline and catchy celebratory chorus',
    },
  ];

  const readFileAsDataUrl = (file: File, cb: (res: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => cb(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    setImageError(null);
    setImagePaidRequired(false);

    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt.trim(),
          sourceImage: sourceImageBase64,
          aspectRatio: imageAspect,
          style: imageStyle,
        }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error('Serverdan notöğri javob keldi. Qaytadan urinib köring.');
      }
      if (!res.ok || !data.imageUrl) {
        if (data.requiresPaidKey || res.status === 402 || res.status === 403) {
          setImagePaidRequired(true);
        }
        throw new Error(data.error || 'Rasm generatsiya qilinmadi.');
      }

      setGeneratedImageUrl(data.imageUrl);
      setImageFreeTier(Boolean(data.isFreeTierEngine));
      void saveCreationMetadataToFirestore({
        type: 'image',
        prompt: imagePrompt.trim(),
        model: data.model || 'orbi-visual-1',
        aspectRatio: imageAspect,
      }).catch(() => {});
    } catch (err: any) {
      setImageError(err.message || 'Xatolik yuz berdi. Qaytadan urinib köring.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim()) return;
    setIsGeneratingVideo(true);
    setVideoError(null);
    setVideoPaidRequired(false);

    try {
      const res = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: videoPrompt.trim(),
          sourceImage: videoSourceImage,
          aspectRatio: videoAspect,
        }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error('Video serveridan notöğri javob keldi. Qaytadan urinib köring.');
      }
      if (!res.ok || !data.videoUrl) {
        if (data.requiresPaidKey || res.status === 402 || res.status === 403) {
          setVideoPaidRequired(true);
        }
        throw new Error(data.error || 'Video generatsiyasida xatolik yuz berdi.');
      }

      setGeneratedVideoUrl(data.videoUrl);
      setVideoFreeTier(Boolean(data.isFreeTierEngine));
      void saveCreationMetadataToFirestore({
        type: 'video',
        prompt: videoPrompt.trim(),
        model: data.model || 'orbi-video-pro',
        aspectRatio: videoAspect,
      }).catch(() => {});
    } catch (err: any) {
      setVideoError(err.message || 'Video generatsiyasida xatolik yuz berdi.');
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleGenerateMusic = async () => {
    if (!musicPrompt.trim()) return;
    setIsGeneratingMusic(true);
    setMusicError(null);
    setMusicPaidRequired(false);
    setGeneratedLyrics(null);

    try {
      const res = await fetch('/api/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: musicPrompt.trim(),
          mode: musicMode,
          sourceImage: musicSourceImage,
        }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error('Musiqa serveridan notöğri javob keldi.');
      }
      if (!res.ok || !data.audioUrl) {
        if (data.requiresPaidKey || res.status === 402 || res.status === 403) {
          setMusicPaidRequired(true);
        }
        throw new Error(data.error || 'Musiqa generatsiya qilinmadi.');
      }

      setGeneratedMusicUrl(data.audioUrl);
      setGeneratedLyrics(data.lyrics || null);
      setGeneratedMusicModel(musicMode === 'pro' ? 'Orbi Audio Pro' : 'Orbi Audio Clip');

      void saveCreationMetadataToFirestore({
        type: 'music',
        prompt: musicPrompt.trim(),
        model: musicMode === 'pro' ? 'Orbi Audio Pro' : 'Orbi Audio Clip',
      }).catch(() => {});
    } catch (err: any) {
      setMusicError(err.message || 'Musiqa yaratishda xatolik yuz berdi.');
    } finally {
      setIsGeneratingMusic(false);
    }
  };

  const PaidKeyNotice = ({ visible }: { visible: boolean }) =>
    visible ? (
      <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-200 text-xs flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong>Pullik Orbi Media API Kaliti Talab Qilinadi:</strong> Orbi Visual (rasm), Orbi Video (MP4) va Orbi Audio (musiqa) modellarini işlatiş uçun Sozlamalar &gt; Secrets bölimida pullik kalitni faollaştiriş zarur.
        </div>
      </div>
    ) : null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#141624] via-[#0f111a] to-[#0a0b12] border border-white/[0.14] shadow-2xl overflow-hidden text-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/[0.08] shrink-0 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500/20 via-purple-500/20 to-indigo-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shadow-sm">
              <Wand2 className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-wide">Orbi AI Media Studio</h3>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Visual • Video • Audio
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Rasm çiziş/tahrirlaş, MP4 video va Orbi Audio musiqa generatsiyasi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-400 hover:text-white transition-colors"
            title="Yopiş"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Studio Tabs */}
        <div className="flex items-center border-b border-white/[0.08] px-4 bg-black/20 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('image')}
            className={`flex items-center gap-1.5 py-3 px-3.5 border-b-2 font-semibold text-xs whitespace-nowrap transition-all ${
              activeTab === 'image'
                ? 'border-purple-500 text-purple-300 bg-purple-500/10'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Rasm (Orbi Visual)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-1.5 py-3 px-3.5 border-b-2 font-semibold text-xs whitespace-nowrap transition-all ${
              activeTab === 'video'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <VideoIcon className="w-4 h-4" />
            <span>Video (Orbi MP4)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('music')}
            className={`flex items-center gap-1.5 py-3 px-3.5 border-b-2 font-semibold text-xs whitespace-nowrap transition-all ${
              activeTab === 'music'
                ? 'border-emerald-500 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>Musiqa (Orbi Audio)</span>
          </button>
        </div>

        {/* Tab 1: Image Studio */}
        {activeTab === 'image' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Rasm tavsifi (Prompt):
              </label>
              <textarea
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="Masalan: Samarqand Registon maydoni ustida porlayotgan yulduzli tun, akvarel uslubida..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-purple-500/60 resize-none"
              />
            </div>

            <div>
              <span className="text-[11px] font-medium text-neutral-400 block mb-1.5">
                Tayyor ğoyalar:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickImagePrompts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImagePrompt(item.prompt)}
                    className="px-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-neutral-300 transition-colors"
                  >
                    ✨ {item.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-purple-400" />
                  Mavjud rasmni tahrirlaş (Ixtiyoriy)
                </span>
                {sourceImageBase64 && (
                  <button
                    type="button"
                    onClick={() => setSourceImageBase64(null)}
                    className="text-[11px] text-rose-400 hover:underline"
                  >
                    Olib taşlaş
                  </button>
                )}
              </div>

              {sourceImageBase64 ? (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-black/30 border border-white/10">
                  <img
                    src={sourceImageBase64}
                    alt="Asosiy rasm"
                    className="w-14 h-14 object-cover rounded-lg"
                  />
                  <div className="text-xs text-neutral-300">
                    <p className="font-semibold text-white">Asosiy rasm biriktirildi</p>
                    <p className="text-[11px] text-neutral-400">
                      Promptingiz orqali rasmni özgartiirişingiz mumkin
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => imageFileInputRef.current?.click()}
                  className="w-full py-2.5 px-3 border border-dashed border-white/15 rounded-xl hover:bg-white/[0.03] flex items-center justify-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Tahrirlaş uçun rasm yuklaş</span>
                </button>
              )}
              <input
                ref={imageFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFileAsDataUrl(file, setSourceImageBase64);
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                  Rasm ölşami:
                </label>
                <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                  {(['1:1', '16:9', '9:16', '4:3'] as const).map((asp) => (
                    <button
                      key={asp}
                      type="button"
                      onClick={() => setImageAspect(asp)}
                      className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        imageAspect === asp
                          ? 'bg-purple-600 text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {asp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                  Vizual uslub:
                </label>
                <select
                  value={imageStyle}
                  onChange={(e) => setImageStyle(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-[#181926] border border-white/[0.1] text-xs font-medium text-white focus:outline-none"
                >
                  <option value="photorealistic">Fotorealistik (8K Real)</option>
                  <option value="3d_render">3D Pixar / Unreal Engine</option>
                  <option value="anime">Anime / Manga san&apos;ati</option>
                  <option value="cyberpunk">Kiberpank &amp; Neon</option>
                  <option value="watercolor">Akvarel böyoq</option>
                  <option value="minimalist">Minimalist vektor</option>
                </select>
              </div>
            </div>

            <PaidKeyNotice visible={imagePaidRequired} />

            {imageError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                {imageError}
              </div>
            )}

            <button
              type="button"
              disabled={isGeneratingImage || !imagePrompt.trim()}
              onClick={handleGenerateImage}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGeneratingImage ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI rasm yaratmoqda...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{sourceImageBase64 ? 'Rasmni tahrirlaş' : 'Yangi rasm yaratish'}</span>
                </>
              )}
            </button>

            {generatedImageUrl && (
              <div className="mt-4 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400" />
                    Tayyor rasm natijasi {imageFreeTier ? '(Bepul Orbi Studio)' : ''}
                  </span>
                  <a
                    href={generatedImageUrl}
                    download="orbi_ai_image.png"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Yuklab oliş</span>
                  </a>
                </div>

                <div className="relative rounded-xl overflow-hidden bg-black/40 border border-white/10 flex items-center justify-center">
                  <img
                    src={generatedImageUrl}
                    alt={imagePrompt}
                    className="max-h-[340px] w-full object-contain rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSourceImageBase64(generatedImageUrl);
                      setImagePrompt('');
                    }}
                    className="py-2 px-3 rounded-xl bg-purple-600/25 hover:bg-purple-600/40 border border-purple-500/40 text-purple-200 font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Uşbu rasmni tahrirlaş</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVideoSourceImage(generatedImageUrl);
                      setVideoPrompt(imagePrompt);
                      setActiveTab('video');
                    }}
                    className="py-2 px-3 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-200 font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>MP4 videoga aylantiriş</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onInsertMediaToChat({
                      type: 'image',
                      url: generatedImageUrl,
                      prompt: imagePrompt,
                      aspectRatio: imageAspect,
                    });
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Rasmni hozirgi çatga qöşiş</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Video Studio */}
        {activeTab === 'video' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Video tavsifi (Harakat prompti):
              </label>
              <textarea
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                placeholder="Masalan: Dron kamerasi dengiz sohilida pastlab uçib ötadi, sokin quyoş botişi..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-indigo-500/60 resize-none"
              />
            </div>

            <div>
              <span className="text-[11px] font-medium text-neutral-400 block mb-1.5">
                Tezkor video ğoyalari:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickVideoPrompts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setVideoPrompt(item.prompt)}
                    className="px-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-neutral-300"
                  >
                    🎬 {item.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-indigo-400" />
                  Fotosuratni videoga aylantiriş (Animate Image)
                </span>
                {videoSourceImage && (
                  <button
                    type="button"
                    onClick={() => setVideoSourceImage(null)}
                    className="text-[11px] text-rose-400 hover:underline"
                  >
                    Olib taşlaş
                  </button>
                )}
              </div>

              {videoSourceImage ? (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-black/30 border border-white/10">
                  <img
                    src={videoSourceImage}
                    alt="Animatsiya rasmi"
                    className="w-14 h-14 object-cover rounded-lg"
                  />
                  <div className="text-xs text-neutral-300">
                    <p className="font-semibold text-white">Animatsiya rasmı tanlandi</p>
                    <p className="text-[11px] text-neutral-400">
                      Orbi Video Engine ushbu rasmni harakatli MP4 videoga aylantiradi
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => videoFileInputRef.current?.click()}
                  className="w-full py-2.5 px-3 border border-dashed border-white/15 rounded-xl hover:bg-white/[0.03] flex items-center justify-center gap-2 text-xs text-neutral-400 hover:text-white"
                >
                  <Upload className="w-4 h-4" />
                  <span>Fotosurat yuklaş (videoga aylantiriş uçun)</span>
                </button>
              )}
              <input
                ref={videoFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFileAsDataUrl(file, setVideoSourceImage);
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Video format:
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setVideoAspect('16:9')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    videoAspect === '16:9'
                      ? 'bg-indigo-600 text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  16:9 (Gorizontal — YouTube / Desktop)
                </button>
                <button
                  type="button"
                  onClick={() => setVideoAspect('9:16')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    videoAspect === '9:16'
                      ? 'bg-indigo-600 text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  9:16 (Vertikal — Reels / Shorts)
                </button>
              </div>
            </div>

            <PaidKeyNotice visible={videoPaidRequired} />

            {videoError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                {videoError}
              </div>
            )}

            <button
              type="button"
              disabled={isGeneratingVideo || !videoPrompt.trim()}
              onClick={handleGenerateVideo}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGeneratingVideo ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Orbi MP4 video yaratmoqda...</span>
                </>
              ) : (
                <>
                  <Film className="w-4 h-4" />
                  <span>{videoSourceImage ? 'Rasmni videoga aylantiriş' : 'Matndan video yaratish'}</span>
                </>
              )}
            </button>

            {generatedVideoUrl && (
              <div className="mt-4 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400" />
                    Tayyor video {videoFreeTier ? '(Bepul Orbi Video Engine)' : ''}
                  </span>
                  <a
                    href={generatedVideoUrl}
                    download="orbi_ai_video.mp4"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Yuklab oliş</span>
                  </a>
                </div>

                <div className="relative rounded-xl overflow-hidden bg-black border border-white/10 flex items-center justify-center">
                  <video
                    src={generatedVideoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="max-h-[340px] w-full object-contain rounded-xl"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onInsertMediaToChat({
                      type: 'video',
                      url: generatedVideoUrl,
                      prompt: videoPrompt,
                      aspectRatio: videoAspect,
                    });
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Videoni hozirgi çatga qöşiş</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Music Studio (Lyria 3 Clip & Pro) */}
        {activeTab === 'music' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Musiqa va janr tavsifi (Orbi Audio Prompt):
              </label>
              <textarea
                value={musicPrompt}
                onChange={(e) => setMusicPrompt(e.target.value)}
                placeholder="Masalan: Upbeat futuristic synthwave with Central Asian dutar melody, 115 BPM..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-emerald-500/60 resize-none"
              />
            </div>

            <div>
              <span className="text-[11px] font-medium text-neutral-400 block mb-1.5">
                Tezkor musiqa yönalişlari:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickMusicPrompts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMusicPrompt(item.prompt)}
                    className="px-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-neutral-300"
                  >
                    🎵 {item.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Mode Selector */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Orbi Audio Modeli:
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setMusicMode('clip')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    musicMode === 'clip'
                      ? 'bg-emerald-600 text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Orbi Audio Clip (30s Tezkor)
                </button>
                <button
                  type="button"
                  onClick={() => setMusicMode('pro')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    musicMode === 'pro'
                      ? 'bg-emerald-600 text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Orbi Audio Pro (Töliq Trek &amp; Matn)
                </button>
              </div>
            </div>

            {/* Optional Inspiration Image */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-neutral-300">
                  Ilhom uçun rasm (Ixtiyoriy)
                </span>
                {musicSourceImage && (
                  <button
                    type="button"
                    onClick={() => setMusicSourceImage(null)}
                    className="text-[11px] text-rose-400 hover:underline"
                  >
                    Olib taşlaş
                  </button>
                )}
              </div>
              {musicSourceImage ? (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-black/30 border border-white/10">
                  <img
                    src={musicSourceImage}
                    alt="Musiqa muqovasi"
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <span className="text-xs text-neutral-300">Rasm kayfiyatiga mos musiqa yaratiladi</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => musicFileInputRef.current?.click()}
                  className="w-full py-2 px-3 border border-dashed border-white/15 rounded-xl hover:bg-white/[0.03] flex items-center justify-center gap-2 text-xs text-neutral-400 hover:text-white"
                >
                  <Upload className="w-4 h-4" />
                  <span>Rasm yuklaş (rasmga qarab musiqa tuziş)</span>
                </button>
              )}
              <input
                ref={musicFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFileAsDataUrl(file, setMusicSourceImage);
                }}
              />
            </div>

            <PaidKeyNotice visible={musicPaidRequired} />

            {musicError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                {musicError}
              </div>
            )}

            <button
              type="button"
              disabled={isGeneratingMusic || !musicPrompt.trim()}
              onClick={handleGenerateMusic}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGeneratingMusic ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Orbi Audio musiqa yaratmoqda...</span>
                </>
              ) : (
                <>
                  <Music className="w-4 h-4" />
                  <span>Musiqa Yaratish</span>
                </>
              )}
            </button>

            {generatedMusicUrl && (
              <div className="mt-4 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400" />
                    Tayyor musiqa ({generatedMusicModel})
                  </span>
                  <a
                    href={generatedMusicUrl}
                    download="orbi_audio_track.mp3"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Yuklab oliş</span>
                  </a>
                </div>

                <audio controls src={generatedMusicUrl} className="w-full" />

                {generatedLyrics && (
                  <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs text-neutral-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
                    <div className="text-[11px] font-semibold text-emerald-400 mb-1">
                      Qöşiq matni / Strukturasi:
                    </div>
                    {generatedLyrics}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onInsertMediaToChat({
                      type: 'music',
                      url: generatedMusicUrl,
                      prompt: musicPrompt,
                      lyrics: generatedLyrics || undefined,
                      model: generatedMusicModel,
                    });
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Musiqani hozirgi çatga qöşiş</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
