import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Code2, 
  BrainCircuit, 
  Box, 
  Zap, 
  ShieldCheck, 
  Layers, 
  ChevronRight, 
  Lock,
  Globe2,
  Terminal,
  Volume2,
  Cpu,
  CheckCircle2,
  Laptop
} from 'lucide-react';
import { UserAccount } from '../types';

interface ClaudeLandingPageProps {
  onStart: (initialPrompt?: string) => void;
  onOpenAuth: (prompt?: string) => void;
  onOpenPricing?: () => void;
  currentUser?: UserAccount | null;
  onGoToChat?: () => void;
}

export const ClaudeLandingPage: React.FC<ClaudeLandingPageProps> = ({
  onStart,
  onOpenAuth,
  onOpenPricing,
  currentUser,
  onGoToChat,
}) => {
  const [promptText, setPromptText] = useState('');

  const handlePromptSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (currentUser && onGoToChat) {
      onStart(promptText.trim());
    } else {
      onOpenAuth("Orbi AI bilan suhbatlashish uchun tizimga kiring");
    }
  };

  const samplePrompts = [
    { title: "React & TypeScript", prompt: "React va Tailwind CSS yordamida zamonaviy SaaS boşqaruv paneli komponentini yozib ber." },
    { title: "Mantiq & Algoritm", prompt: "Graf algoritmlari böyiça Dijkstra usulini Python tilida eng optimal va qisqa körinişda tuşuntir." },
    { title: "3D Modellashtiriş", prompt: "Three.js da 360 daraja aylanuvçi futuristik koinot kemasi 3D modelini yasab ber." },
    { title: "MP4 Video & Rasm", prompt: "Menga Toşkent keçasida neon çiroqlar ostidagi futuristik şahar MP4 videosini yasab ber." },
  ];

  return (
    <div className="h-screen w-full overflow-y-auto overflow-x-hidden scroll-smooth bg-[#111113] text-[#ececee] flex flex-col selection:bg-amber-500/30 selection:text-white font-sans antialiased">
      
      {/* Top Navigation - Minimalist Claude.com Style */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#111113]/85 border-b border-white/[0.07] px-4 sm:px-8 py-4 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-amber-400 p-[1px] shadow-lg shadow-amber-500/10">
              <div className="w-full h-full bg-[#161619] rounded-2xl flex items-center justify-center">
                <span className="font-serif font-black text-lg bg-gradient-to-r from-amber-200 to-orange-400 bg-clip-text text-transparent">
                  O
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-white">
                  Orbi AI
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Orbit v2.0
                </span>
              </div>
              <span className="text-[10px] text-neutral-400 hidden sm:block">
                Muhammadqodir Nozimjonov ekotizimi
              </span>
            </div>
          </div>

          {/* Center Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-neutral-400">
            <a href="#modellar" className="hover:text-white transition-colors">Orbit Modellari</a>
            <a href="#imkoniyatlar" className="hover:text-white transition-colors">Imkoniyatlar</a>
            <a href="#cowork" className="hover:text-white transition-colors">Cowork & Code</a>
            {onOpenPricing && (
              <button onClick={onOpenPricing} className="hover:text-white transition-colors cursor-pointer">
                Tariflar
              </button>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <button
                onClick={onGoToChat}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <span>Çatga ötiş</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => onOpenAuth("Tizimga kiriş")}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer"
                >
                  Kiriş
                </button>
                <button
                  onClick={() => onOpenAuth("Röyxatdan ötiş")}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Boşlaş</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Hero Section - Editorial Serif Claude.com Atmosphere */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-20 flex flex-col items-center text-center">
        
        {/* Top subtle badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-neutral-300 text-xs font-medium mb-8 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Yangi avlod Orbi Orbit modellari hamda Play Market Plugin faollaştirildi</span>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
        </div>

        {/* Hero Title */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-neutral-100 max-w-3xl leading-[1.15] mb-6">
          Intellektual mulohaza, toza kod va erkin fikr uçun sun'iy intellekt
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base md:text-lg text-neutral-400 max-w-2xl leading-relaxed mb-10 font-normal">
          Orbi AI — barcha insonlar, talabalar va dasturçilarning işonçli şaxsiy AI agenti. Suhbat, rasm yaratish va tahrirlaş, MP4 video generatsiya hamda istalgan Play Market ilovasiga plugin sifatida ulaniş imkoniyati.
        </p>

        {/* Central Claude-Style Prompt Card */}
        <div className="w-full max-w-2xl mb-8">
          <form 
            onSubmit={handlePromptSubmit}
            className="relative rounded-3xl bg-[#18181c] border border-white/[0.12] hover:border-amber-500/40 focus-within:border-amber-500/60 shadow-2xl transition-all p-3 sm:p-4 text-left"
          >
            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handlePromptSubmit();
                }
              }}
              rows={3}
              placeholder="Orbi AI bilan nima yaratmoqçisiz yoki qanday vazifani hal qilmoqçisiz?..."
              className="w-full bg-transparent text-sm text-neutral-100 placeholder-neutral-500 resize-none focus:outline-none pr-12 pb-2 leading-relaxed"
            />

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
              <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
                <span>Orbit-Flash & Orbit-Pro tayyor</span>
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <span>Boşlaş</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Quick Start Prompt Pills */}
          <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
            {samplePrompts.map((s, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setPromptText(s.prompt);
                  if (currentUser && onGoToChat) {
                    onStart(s.prompt);
                  } else {
                    onOpenAuth(`"${s.title}" bo'yicha yozish uchun akkauntingizga kiring`);
                  }
                }}
                className="px-3 py-1.5 rounded-full bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-[11px] text-neutral-300 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span className="text-amber-400 font-medium">#{s.title}</span>
                <span className="opacity-70 truncate max-w-[150px] sm:max-w-none">{s.prompt.slice(0, 32)}...</span>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <section id="imkoniyatlar" className="w-full pt-16 border-t border-white/[0.06] text-left">
          <div className="text-center mb-12">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white mb-3">
              Mustaqil va Qudratli Imkoniyatlar
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto">
              Orbi AI dasturlashdan tortib 3D grafikagacha, real-vaqt ovozli suhbatdan avtonom agentlikkacha to'liq jihozlangan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Feature 1 */}
            <div className="p-6 rounded-3xl bg-[#161619] border border-white/[0.06] hover:border-white/[0.12] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-white mb-2">
                  Ilg'or Modellar Oilasi
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Zenith-Pro (flagman multimodal tahlil), Aether-Lite (0.5s sub-soniyalik tezkorlik), Apex-Engineer (chuqur kod va STEM) hamda Astra-Supreme super-intellekti.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-amber-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>100% Orbi AI xususiy neyrotizimlari</span>
              </div>
            </div>

            {/* Feature 2: Cowork & Code */}
            <div id="cowork" className="p-6 rounded-3xl bg-[#161619] border border-white/[0.06] hover:border-white/[0.12] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 mb-4">
                  <Laptop className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-white mb-2">
                  Cowork & Code Muharriri
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Haqiqiy loyiha fayllari, Python 3 va Node.js terminal sandboxti, avtonom ReAct (Think &rarr; Act &rarr; Observe) sikli va ZIP yuklab olish.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-orange-400">
                <Terminal className="w-3.5 h-3.5" />
                <span>Avtonom Agentik ish maydoni</span>
              </div>
            </div>

            {/* Feature 3: 3D & Realtime */}
            <div className="p-6 rounded-3xl bg-[#161619] border border-white/[0.06] hover:border-white/[0.12] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
                  <Box className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-white mb-2">
                  Spectra-3D & Chronos Ovoz
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Matndan soniyalarda 360° interaktiv WebGL 3D modellar yasash hamda insoniy hissiyotli, jonli intonatsiyali ovozli muloqot.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-purple-400">
                <Volume2 className="w-3.5 h-3.5" />
                <span>Interaktiv 3D va Hissiyotli Audio</span>
              </div>
            </div>

          </div>
        </section>

        {/* Models Showcase Section */}
        <section id="modellar" className="w-full pt-16 border-t border-white/[0.06] text-left">
          <div className="text-center mb-10">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white mb-3">
              Ilg'or Modellar Ekotizimi
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto">
              Har bir vazifa uchun alohida optimallashgan, toza va xatosiz sun'iy intellekt modellari.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { name: "Zenith-Pro", tag: "Flagman", speed: "0.8s - 1.2s", desc: "Barcha umumiy savollar, tasvir va fayllarni chuqur tahlil qilish", color: "border-purple-500/30 text-purple-300" },
              { name: "Aether-Lite", tag: "0.5s Tezkor", speed: "Sub-soniya", desc: "Ultra-tezkor lo'nda javoblar, minimal kutish bilan lahzali yechim", color: "border-cyan-500/30 text-cyan-300" },
              { name: "Apex-Engineer", tag: "Bosh Muhandis", speed: "STEM & Kod", desc: "Murakkab dasturlash, arxitektura va algoritmik tahlil", color: "border-blue-500/30 text-blue-300" },
              { name: "Spectra-3D", tag: "Mesh Studio", speed: "360° WebGL", desc: "Interaktiv 3D fazoviy modellar, personajlar va renderlar", color: "border-emerald-500/30 text-emerald-300" },
            ].map((m, i) => (
              <div key={i} className="p-4 rounded-2xl bg-[#161619] border border-white/[0.06] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-serif font-bold text-white text-sm">{m.name}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-white/[0.03] ${m.color}`}>
                      {m.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-normal mb-3">
                    {m.desc}
                  </p>
                </div>
                <div className="text-[10px] text-neutral-500 font-medium">
                  Tezlik: {m.speed}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Creator Note & Safety Section */}
        <section className="w-full mt-16 p-8 rounded-3xl bg-gradient-to-br from-[#1a1815] to-[#141416] border border-amber-500/20 text-center">
          <div className="max-w-xl mx-auto space-y-3">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
              Yaratuvchi haqida
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-normal text-white">
              Muhammadqodir Nozimjonov
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Orbi AI — O'zbekistonlik dasturchi Nozimjonov Muhammadqodir tomonidan yaratilgan mustaqil sun'iy intellekt ekotizimidir. Loyihalar: Orbi AI, Til o'qituvchi, Prava Master, KiberUstoz, Feel Food, La Maison va DT Club.
            </p>
            <div className="pt-2">
              <button
                onClick={() => {
                  if (currentUser && onGoToChat) {
                    onGoToChat();
                  } else {
                    onOpenAuth("Orbi AI bilan boshlash");
                  }
                }}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 font-semibold text-xs transition-all shadow-lg shadow-amber-500/20 active:scale-95 cursor-pointer"
              >
                {currentUser ? "Orbi AI Chatga o'tish" : "Tizimga kirish va Boshlash"}
              </button>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-4 text-center text-xs text-neutral-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-neutral-300">Orbi AI</span>
            <span>&copy; {new Date().getFullYear()}</span>
            <span className="text-neutral-600">•</span>
            <span>Barcha huquqlar himoyalangan</span>
          </div>
          <div className="text-[11px] text-neutral-500">
            Yaratuvchi: <span className="text-neutral-300 font-medium">Muhammadqodir Nozimjonov</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
