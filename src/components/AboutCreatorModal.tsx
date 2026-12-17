import React, { useState } from 'react';
import {
  User,
  X,
  Sparkles,
  ExternalLink,
  Instagram,
  Heart,
  Code2,
  Cpu,
  Layers,
  Rocket,
  ShieldCheck,
  Globe,
  MessageSquare,
  Mic,
  AlertCircle,
  CheckCircle2,
  Compass,
  Laptop,
  Flame,
  Send,
  Bot
} from 'lucide-react';

interface AboutCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAskInChat?: (prompt: string) => void;
  onOpenVoiceCall?: () => void;
}

export const AboutCreatorModal: React.FC<AboutCreatorModalProps> = ({
  isOpen,
  onClose,
  onAskInChat,
  onOpenVoiceCall,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'projects' | 'dream' | 'tools' | 'limits'>('profile');

  if (!isOpen) return null;

  const TOOLS = [
    { name: 'AI Studio', role: 'Orbit Modellari & API', color: 'from-blue-500/20 to-indigo-500/20 text-blue-300 border-blue-500/30' },
    { name: 'Replit', role: 'Bulutli muhit & Hosting', color: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30' },
    { name: 'Code Engine', role: 'Kod & Chuqur mantiq', color: 'from-orange-500/20 to-amber-500/20 text-orange-300 border-orange-500/30' },
    { name: 'Bolt', role: 'Tezkor Fullstack Prototip', color: 'from-yellow-500/20 to-amber-500/20 text-yellow-300 border-yellow-500/30' },
    { name: 'Lovable', role: 'UI & Web Generatsiya', color: 'from-pink-500/20 to-rose-500/20 text-pink-300 border-pink-500/30' },
    { name: 'Kimi', role: 'Uzun matnlar & Tahlil', color: 'from-purple-500/20 to-violet-500/20 text-purple-300 border-purple-500/30' },
    { name: 'Search Engine', role: 'Real-vaqt maʼlumotlari', color: 'from-neutral-500/20 to-neutral-400/20 text-neutral-200 border-neutral-500/30' },
  ];

  const PROJECTS = [
    {
      title: 'Orbi AI',
      category: 'Mustaqil AI Hamkori',
      badge: 'Faol & Ilg\'or',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      desc: "Orbit modellar ekotizimi bazasida yaratilgan ko'p funksiyali AI yordamchi ilova. Real-vaqt ovozli suhbat, 3D modellashtirish, kod tahlili va avtonom agentlik vositalariga ega.",
      similarTo: 'Mustaqil Sun\'iy Intellekt Ekotizimi',
      status: 'Aktiv rivojlanmoqda',
    },
    {
      title: 'Til o\'qituvchi',
      category: 'EdTech / Ta\'lim',
      badge: 'Dastlabki bosqich',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
      desc: "AI integratsiyali til o'rganish platformasi: foydalanuvchi tilni tanlaydi va Orbi AI uni noldan o'rgatadi.",
      similarTo: 'Interaktiv Til Kursi',
      status: 'Qisman ishlab chiqilgan (xarajat sabab to\'xtalgan)',
    },
    {
      title: 'Prava Master / Oson prava',
      category: 'Haydovchilik Imtihoni',
      badge: 'Test ilovasi',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      desc: "O'zbekiston yo'l harakati qoidalari (YHQ) bo'yicha 500 ta savoldan iborat test tizimi. Savollar takrorlanmaydi, toifalar bo'yicha saralangan, qiyinligi o'rtacha.",
      similarTo: 'YHQ test platformalari',
      status: 'Prototip mavjud',
    },
    {
      title: 'KiberUstoz',
      category: 'Kiberxavfsizlik Ta\'limi',
      badge: 'Google AI Studio',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      desc: "Google AI Studio asosida yaratilgan, kiberxavfsizlik va tarmoq himoyasi asoslarini qonuniy va xavfsiz yo'nalishda o'rgatuvchi amaliy ilova.",
      similarTo: 'TryHackMe, HackTheBox',
      status: 'Dastlabki shaklda',
    },
    {
      title: 'Feel Food',
      category: 'E-Commerce / Yetkazib berish',
      badge: 'Sayt / Xizmat',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      desc: "Ovqat va pishiriqlarni tezkor yetkazib berish bo'yicha zamonaviy veb-sayt va buyurtma tizimi.",
      similarTo: 'Yandex Eats, Express24, Wolt',
      status: 'Dizayn va prototip',
    },
    {
      title: 'La Maison & DT Club',
      category: 'Web Portfolio',
      badge: 'Veb-saytlar',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      desc: 'La Maison — nafis restoran va ovqatlanish maskani veb-sayti. DT Club — sport klubi va sog\'lom turmush tarzi rasmiy veb-sayti.',
      similarTo: 'Restoran va Sport klubi veb-sahifalari',
      status: 'Ishlanma',
    },
  ];

  const handleAskBot = (prompt: string) => {
    onClose();
    if (onAskInChat) {
      onAskInChat(prompt);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 select-none overflow-hidden"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#14151e] border border-white/[0.12] shadow-2xl overflow-hidden text-neutral-100">
        
        {/* Top Header Card */}
        <div className="relative px-5 pt-5 pb-4 border-b border-white/[0.08] bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-black/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-purple-500/20 shrink-0">
              <div className="w-full h-full rounded-[14px] bg-[#12131c] flex items-center justify-center">
                <span className="text-base font-extrabold bg-gradient-to-r from-indigo-300 via-purple-200 to-pink-300 bg-clip-text text-transparent">
                  MN
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#14151e] flex items-center justify-center">
                <CheckCircle2 className="w-2.5 h-2.5 text-black stroke-[3]" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Muhammadqodir Nozimjonov
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                  Muallif
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Orbi AI yaratuvchisi • Vibe Coder • O‘zbekiston
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://www.instagram.com/nozimjonov.ai?utm_source=ig_web_button_share_sheet&stkn=ZDNlZDc0MzIxNw=="
              target="_blank"
              rel="noopener noreferrer"
              title="@nozimjonov.ai Instagram profiliga o'tish"
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-pink-500/20 text-neutral-400 hover:text-pink-300 border border-white/[0.06] hover:border-pink-500/40 transition-all cursor-pointer"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center px-4 pt-2.5 pb-2 gap-1.5 border-b border-white/[0.06] bg-black/20 shrink-0 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === 'profile'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            👤 Kimman?
          </button>
          <button
            onClick={() => setActiveTab('dream')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === 'dream'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            ✨ Asosiy Orzu
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === 'projects'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            🚀 Loyihalar (6)
          </button>
          <button
            onClick={() => setActiveTab('tools')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === 'tools'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            🛠️ Ish Qurollari
          </button>
          <button
            onClick={() => setActiveTab('limits')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === 'limits'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            🤖 AI Agent (5 ta Yechim)
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 scrollbar-thin text-xs sm:text-sm">
          
          {/* TAB 1: PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Introduction Card */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2.5">
                <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs">
                  <Sparkles className="w-4 h-4" />
                  <span>VIBE CODER HAQIDA QISQACHA</span>
                </div>
                <p className="text-neutral-200 leading-relaxed text-[13px]">
                  Ismim <strong className="text-white">Muhammadqodir Nozimjonov</strong>, O‘zbekistondanman. Men <strong>vibe coderman</strong>: sun'iy intellekt vositalaridan unumli foydalangan holda zamonaviy sayt va ilovalar yarataman. Dasturlash bo‘yicha amaliy tajribam hozirda <strong>1 yildan kam</strong>.
                </p>
                <p className="text-neutral-300 leading-relaxed text-[13px]">
                  Yangi texnologiyalarni doimiy o‘rganishni, AI modellarini amaliyotga tatbiq etishni va o‘z g‘oyalarimni haqiqiy foydali loyihalarga aylantirishni juda yaxshi ko‘raman.
                </p>
              </div>

              {/* Skills & Learning Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-1.5">
                  <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs">
                    <Globe className="w-4 h-4" />
                    <span>Tillar</span>
                  </div>
                  <p className="text-neutral-300 text-xs leading-relaxed">
                    Ingliz tilimni faol rivojlantiryapman, rus tilini esa o‘rganyapman.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Kiberxavfsizlik</span>
                  </div>
                  <p className="text-neutral-300 text-xs leading-relaxed">
                    Kiberxavfsizlikni faqat qonuniy yo‘nalishda, tizimlarni himoya qilish va mustahkamlash nuqtai nazaridan o‘rganyapman.
                  </p>
                </div>
              </div>

              {/* Open Honesty / Transparency Badge */}
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-amber-300">
                    Ochiq va samimiy haqiqat:
                  </h4>
                  <p className="text-neutral-300 text-xs leading-relaxed">
                    Mening ko‘p loyihalarim hali to‘liq tugallanmagan. Buning asosiy sababi esa xarajat va server/API resurslaridir. Men buni yashirmayman, ochiq aytaman.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DREAM */}
          {activeTab === 'dream' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-purple-900/30 via-indigo-900/20 to-pink-900/20 border border-purple-500/30 space-y-3">
                <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider">
                  <Rocket className="w-4 h-4 text-purple-400" />
                  <span>Asosiy Maqsad & Kelajak Vision</span>
                </div>
                <h4 className="text-sm sm:text-base font-extrabold text-white leading-snug">
                  Mustaqil, To‘laqonli O‘zbekcha AI Agentini Yaratish
                </h4>
                <p className="text-neutral-200 text-xs sm:text-[13px] leading-relaxed">
                  Men o‘zimning shaxsiy AI agentimni yaratmoqchiman. Uning asosiy qobiliyatlari quyidagilardan iborat bo‘lishi rejalashtirilgan:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                    <span className="text-xs text-neutral-200">O‘zbek tilida erkin suhbatlashish</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-pink-400 shrink-0" />
                    <span className="text-xs text-neutral-200">Tabiiy inson ovozi bilan gaplashish</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                    <span className="text-xs text-neutral-200">Kod yozish va xatolarni tuzatish</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    <span className="text-xs text-neutral-200">Kompyuterda ruxsat berilgan amallarni bajarish</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-yellow-400 shrink-0" />
                    <span className="text-xs text-neutral-200">Muhim narsalarni uzoq muddat eslab qolish</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                    <span className="text-xs text-neutral-200">Telegram orqali to‘liq boshqarilish</span>
                  </div>
                </div>

                <div className="pt-2 text-[12px] text-neutral-300 italic border-t border-white/[0.08]">
                  "Imkon qadar bepul yoki arzon vositalardan unumli foydalanib, kelajakda buni katta milliy loyiha yoki startapga aylantirish niyatidaman."
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROJECTS.map((proj, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.08] flex flex-col justify-between transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-white tracking-wide">
                          {proj.title}
                        </h4>
                        <span className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-full border ${proj.badgeColor}`}>
                          {proj.badge}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-neutral-300 leading-relaxed">
                        {proj.desc}
                      </p>
                    </div>

                    <div className="pt-2.5 mt-2 border-t border-white/[0.06] flex items-center justify-between text-[10.5px]">
                      <span className="text-neutral-400 truncate">
                        O‘xshashi: <strong className="text-neutral-200">{proj.similarTo}</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center text-[11px] text-neutral-400">
                Har bir loyihaning aniq imkoniyatlari bosqichma-bosqich yangilanib boriladi.
              </div>
            </div>
          )}

          {/* TAB 4: TOOLS */}
          {activeTab === 'tools' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <p className="text-xs text-neutral-400">
                Muhammadqodir ilovalar va saytlar yaratishda foydalanadigan asosiy AI va ishlab chiqish vositalari:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TOOLS.map((tool, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl bg-gradient-to-r border flex items-center gap-3 ${tool.color}`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-black/40 flex items-center justify-center shrink-0">
                      <Cpu className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{tool.name}</h4>
                      <p className="text-[10.5px] opacity-80 truncate">{tool.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: AUTONOMOUS AI AGENT SOLUTIONS (15 TA CHEKLOVNI YENGISH) */}
          {activeTab === 'limits' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-purple-200">Orbi AI — Haqiqiy Avtonom AI Agent Arxitekturasi</h4>
                  <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                    Muhammadqodir Nozimjonov an'anaviy LLM cheklovlarini quyidagi 5 ta zamonaviy agentik yechim bilan bartaraf etdi:
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {/* 1. Statelessness Solved */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-amber-300 flex items-center gap-2">
                      <span>1.</span> Doimiy Kontekst va Xotira (Memory Persistence)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Hal Qilindi
                    </span>
                  </div>
                  <p className="text-xs text-neutral-200 font-medium">"Statelesslikka barham berildi: foydalanuvchi xotirasi va loyihalari saqlanadi."</p>
                  <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                    <strong>Yechim:</strong> Contextual Memory moduli va Firestore orqali Muhammadqodirning barcha loyihalari (Prava Master, Feel Food, KiberUstoz) va foydalanuvchi ma'lumotlari xotirada saqlanadi.
                  </p>
                </div>

                {/* 2. Tool Use & Computer Use */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-blue-300 flex items-center gap-2">
                      <span>2.</span> Virtual Boshqaruv (Computer Use & Autonomous Actions)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Hal Qilindi
                    </span>
                  </div>
                  <p className="text-xs text-neutral-200 font-medium">"Faqat maslahat berish emas, brauzer va kompyuterni virtual boshqarish."</p>
                  <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                    <strong>Yechim:</strong> ComputerUseCanvas interaktiv virtual ekrani orqali bosqichma-bosqich harakatlar (click, type, navigate, skanerlash) avtonom bajariladi.
                  </p>
                </div>

                {/* 3. ReAct & Task Decomposition */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-purple-300 flex items-center gap-2">
                      <span>3.</span> ReAct Sikli & Vazifani Maydalash (Task Decomposition)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Hal Qilindi
                    </span>
                  </div>
                  <p className="text-xs text-neutral-200 font-medium">"Think ➔ Plan ➔ Act ➔ Observe ➔ Correct sikli to'liq ishlaydi."</p>
                  <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                    <strong>Yechim:</strong> Katta vazifalar 4 ta atomar qadamga bo'linib, har bir bosqich mustaqil tekshiruvdan o'tkaziladi.
                  </p>
                </div>

                {/* 4. Auto-Debugging & Production Artifacts */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-rose-300 flex items-center gap-2">
                      <span>4.</span> Auto-Debugging & Ishchi Artefaktlar (Zero Fluff)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Hal Qilindi
                    </span>
                  </div>
                  <p className="text-xs text-neutral-200 font-medium">"Quruq matn emas, yuklab olinadigan tayyor kod va konfiguratsiya."</p>
                  <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                    <strong>Yechim:</strong> Sintaktik xatolar va zaifliklar tekshirilib, `.py`, `.ts`, `Dockerfile`, `.ics` kabi to'liq ishchi fayllar foydalanuvchiga taqdim etiladi.
                  </p>
                </div>

                {/* 5. Latency & Cost Optimization */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-emerald-300 flex items-center gap-2">
                      <span>5.</span> Xarajat va Tezlik Optimallashtiruvi (Sub-Second Cascade)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Hal Qilindi
                    </span>
                  </div>
                  <p className="text-xs text-neutral-200 font-medium">"Tokenlarni tejash va 200-400ms ultra-tezkor javob berish."</p>
                  <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                    <strong>Yechim:</strong> Orbi AI ko'p bosqichli model kaskadi (Orbit-Lite) orqali xarajatlarni minimal darajada ushlaydi.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions: Ask in Chat or Start Voice Call */}
        <div className="p-4 border-t border-white/[0.08] bg-black/40 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAskBot("Muhammadqodir Nozimjonov kim? U haqida to'liq aytib ber!")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all active:scale-95 shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chatda so‘rash</span>
            </button>

            {onOpenVoiceCall && (
              <button
                onClick={() => {
                  onClose();
                  onOpenVoiceCall();
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 hover:text-white font-semibold text-xs border border-white/[0.08] transition-all active:scale-95 cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5 text-purple-400" />
                <span>Ovozli so‘rash</span>
              </button>
            )}
          </div>

          <a
            href="https://www.instagram.com/nozimjonov.ai?utm_source=ig_web_button_share_sheet&stkn=ZDNlZDc0MzIxNw=="
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-300 font-semibold text-xs border border-pink-500/30 transition-all cursor-pointer no-underline"
          >
            <Instagram className="w-3.5 h-3.5 text-pink-400" />
            <span>@nozimjonov.ai</span>
            <ExternalLink className="w-3 h-3 text-pink-400 ml-0.5" />
          </a>
        </div>

      </div>
    </div>
  );
};
