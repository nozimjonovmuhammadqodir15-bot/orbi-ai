import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Sparkles,
  Sliders,
  Cpu,
  Palette,
  Code2,
  Save,
  Lock,
  User,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  RotateCcw,
  Play,
  Heart,
  Zap,
  Coffee,
  GraduationCap,
  Wrench,
  Plug,
  Brain,
  Globe,
  Monitor,
  BarChart3,
  Video,
  Activity,
  Box,
  Languages,
  Search,
  MapPin,
  Gamepad2
} from 'lucide-react';
import { AIModelId, ChatbotRoleId, AIMode, UserAccount } from '../types';
import { AI_MODELS, getModelMeta } from '../data/aiModels';
import { speakText, stopSpeech, VoiceEmotion } from '../utils/speechEngine';

export type SettingLanguage = 'auto' | 'uz' | 'en' | 'ru';
export type SettingTheme = 'dark' | 'light';
export type ChatTheme = 'cosmic' | 'midnight' | 'emerald' | 'ocean' | 'sunset' | 'light';
export type SettingTone = 'friendly' | 'professional' | 'academic' | 'simple';
export type SettingResponseLength = 'concise' | 'balanced' | 'detailed';
export type SettingCodeLang = 'typescript' | 'python' | 'javascript' | 'go' | 'rust' | 'cpp';

export interface ChatThemeMeta {
  id: ChatTheme;
  name: string;
  desc: string;
  previewBg: string;
  swatchColors: [string, string];
  isLight?: boolean;
}

export const CHAT_THEMES: ChatThemeMeta[] = [
  {
    id: 'cosmic',
    name: 'Cosmic Orbi',
    desc: 'Asosiy kosmik fon va çuqur kontrast',
    previewBg: 'linear-gradient(135deg, #1a1a22 0%, #271f36 100%)',
    swatchColors: ['#1a1a22', '#7c3aed'],
  },
  {
    id: 'midnight',
    name: 'Tungi Midnight',
    desc: 'Minimalist qop-qora sokin studiya',
    previewBg: 'linear-gradient(135deg, #0b0d13 0%, #151822 100%)',
    swatchColors: ['#0b0d13', '#3b82f6'],
  },
  {
    id: 'emerald',
    name: 'Zumrad Örmon',
    desc: 'Yaşil zumrad tusli tinçlantiruvçi fon',
    previewBg: 'linear-gradient(135deg, #071915 0%, #0d2a22 100%)',
    swatchColors: ['#071915', '#10b981'],
  },
  {
    id: 'ocean',
    name: 'Okean Moviy',
    desc: 'Çuqur moviy dengiz va sian ohangi',
    previewBg: 'linear-gradient(135deg, #081221 0%, #0e243d 100%)',
    swatchColors: ['#081221', '#06b6d4'],
  },
  {
    id: 'sunset',
    name: 'Şafaq Twilight',
    desc: 'Iliq qizğiş-binafşa oqşom muhiti',
    previewBg: 'linear-gradient(135deg, #1c101b 0%, #2d1824 100%)',
    swatchColors: ['#1c101b', '#f97316'],
  },
  {
    id: 'light',
    name: 'Yoruğ Kun (Oq)',
    desc: 'Kunduzgi oq qoğoz uslubida yoruğ çat',
    previewBg: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
    swatchColors: ['#f8fafc', '#2563eb'],
    isLight: true,
  },
];

export interface AppSettings {
  language: SettingLanguage;
  theme: SettingTheme;
  chatTheme: ChatTheme;
  soundEffects: boolean;
  voiceOutput: boolean;
  voiceEmotion?: VoiceEmotion;
  voiceRate?: number;
  voicePitch?: number;
  showRoleSelectorBar: boolean;
  showMarketTicker: boolean;

  // AI Shaxsiyati (Persona)
  tone: SettingTone;
  responseLength: SettingResponseLength;

  // Kod muhiti
  preferredCodeLang: SettingCodeLang;
  codeInlineComments: boolean;
  autoValidateCode: boolean;

  // Xotira & Maxfiylik
  memoryEnabled: boolean;
  showDoctorInHeader: boolean;
  showSelfHealingInHeader: boolean;
  autoBackgroundFix: boolean;
  errorInterceptorActive: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  language: 'auto',
  theme: 'dark',
  chatTheme: 'cosmic',
  soundEffects: true,
  voiceOutput: false,
  voiceEmotion: 'insoniy',
  voiceRate: 1.0,
  voicePitch: 1.0,
  showRoleSelectorBar: false,
  showMarketTicker: true,
  tone: 'friendly',
  responseLength: 'balanced',
  preferredCodeLang: 'typescript',
  codeInlineComments: true,
  autoValidateCode: true,
  memoryEnabled: true,
  showDoctorInHeader: false,
  showSelfHealingInHeader: false,
  autoBackgroundFix: true,
  errorInterceptorActive: true,
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  voiceOutputEnabled: boolean;
  onToggleVoiceOutput: () => void;
  onOpenDoctorModal?: () => void;
  onOpenSelfHealingModal?: () => void;
  onRunAutoFixAll?: () => Promise<void>;
  onOpenTeacherModal?: () => void;
  onOpenMemoryModal?: () => void;
  onOpen3DStudioModal?: () => void;
  onOpenCICDModal?: () => void;
  onOpenDomainModal?: () => void;
  onOpenLinguisticsModal?: () => void;
  onOpenDeepSearchModal?: () => void;
  onOpenModelSelectorModal?: () => void;
  onOpenVoiceCallModal?: () => void;
  onOpenAboutCreatorModal?: () => void;
  onOpenMediaStudioModal?: () => void;
  onOpenMapsModal?: () => void;
  onOpenGameStudioModal?: () => void;
  onOpenAnalyticsModal?: () => void;
  onOpenPluginsModal?: () => void;
  onOpenAdminModal?: () => void;
  onOpenAuthModal?: (featureName?: string) => void;
  currentUser?: UserAccount | null;
  onLogout?: () => void;
  currentModel?: AIModelId;
  onSelectModel?: (model: AIModelId) => void;
  activeRoleId?: ChatbotRoleId;
  onSelectRole?: (roleId: ChatbotRoleId, recommendedModel: AIModelId) => void;
  currentMode?: AIMode;
  onSelectMode?: (mode: AIMode) => void;
}

type SettingsTab = 'tools' | 'appearance' | 'account' | 'voice' | 'model' | 'system';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  voiceOutputEnabled,
  onToggleVoiceOutput,
  onOpenModelSelectorModal,
  onOpenAboutCreatorModal,
  onOpenMediaStudioModal,
  onOpenMapsModal,
  onOpenGameStudioModal,
  onOpenMemoryModal,
  onOpenDeepSearchModal,
  onOpenLinguisticsModal,
  onOpenTeacherModal,
  onOpen3DStudioModal,
  onOpenAnalyticsModal,
  onOpenPluginsModal,
  onOpenAdminModal,
  onOpenAuthModal,
  currentUser,
  onLogout,
  currentModel = 'gemini-3.8-flash',
  onSelectModel,
  currentMode = 'general',
  onSelectMode,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('tools');
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPlayingSample, setIsPlayingSample] = useState(false);

  const isMasterAdmin =
    currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gamil.com' ||
    currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gmail.com';

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
      setFeedback(null);
    } else {
      stopSpeech();
      setIsPlayingSample(false);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleFieldChange = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onUpdateSettings(localSettings);
    if (localSettings.voiceOutput !== voiceOutputEnabled) {
      onToggleVoiceOutput();
    }
    setFeedback("Sozlamalar saqlandi ✨");
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleTestVoiceSample = () => {
    stopSpeech();
    setIsPlayingSample(true);
    const emotion = localSettings.voiceEmotion || 'insoniy';
    let sampleText = "Assalomu alaykum! Men Orbi AI yordamchisiman. Siz bilan insoniy, samimiy va jonli hissiyotda suhbatlashishdan mamnunman!";

    if (emotion === 'vibe_coder') {
      sampleText = "Salom! Men Vibe Coder rejimida sizning barcha g'oyalaringizni tez va sifatli kodga aylantirishga tayyorman!";
    } else if (emotion === 'muloyim') {
      sampleText = "Xush kelibsiz. Qanday savolingiz bo'lsa xotirjam so'rang, barchasini mehr bilan tushuntirib beraman.";
    } else if (emotion === 'donishmand') {
      sampleText = "Salom. Murakkab fanlar, texnik arxitektura va falsafiy mulohazalar bo'yicha siz bilan fikr almashamiz.";
    }

    speakText(sampleText, {
      lang: 'uz-UZ',
      rate: localSettings.voiceRate || 1.0,
      pitch: localSettings.voicePitch || 1.0,
      emotion: emotion,
      onEnd: () => setIsPlayingSample(false),
      onError: () => setIsPlayingSample(false),
    });
  };

  const handleReset = () => {
    setLocalSettings(DEFAULT_APP_SETTINGS);
    onUpdateSettings(DEFAULT_APP_SETTINGS);
    setFeedback("Zavod sozlamalariga qaytarildi 🔄");
    setTimeout(() => setFeedback(null), 3000);
  };

  const currentModelMeta = getModelMeta(currentModel);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-3xl rounded-3xl bg-[#141417] border border-white/[0.08] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#19191d]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white">
              <Sliders className="w-5 h-5 text-neutral-200" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Sozlamalar
              </h2>
              <p className="text-xs text-neutral-400">
                Profil, ovozli hissiyot, model va tizim parametrlari
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Left Navigation & Right Form */}
        <div className="flex-1 flex flex-col sm:flex-row overflow-hidden min-h-0">
          {/* Left Navigation Tabs */}
          <div className="w-full sm:w-56 p-3 bg-[#111114] border-b sm:border-b-0 sm:border-r border-white/[0.06] flex sm:flex-col gap-1 overflow-x-auto sm:overflow-y-auto shrink-0">
            <button
              onClick={() => setActiveTab('tools')}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left w-full cursor-pointer shrink-0 sm:shrink ${
                activeTab === 'tools'
                  ? 'bg-white/[0.1] text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Wrench className="w-4 h-4 text-emerald-400" />
              <span>Vositalar & Rejimlar</span>
            </button>

            <button
              onClick={() => setActiveTab('appearance')}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left w-full cursor-pointer shrink-0 sm:shrink ${
                activeTab === 'appearance'
                  ? 'bg-white/[0.1] text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Palette className="w-4 h-4 text-sky-400" />
              <span>Çat Mavzusi & Köriniş</span>
            </button>

            <button
              onClick={() => setActiveTab('account')}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left w-full cursor-pointer shrink-0 sm:shrink ${
                activeTab === 'account'
                  ? 'bg-white/[0.1] text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <User className="w-4 h-4 text-amber-400" />
              <span>Hisob & Tarif</span>
            </button>

            <button
              onClick={() => setActiveTab('voice')}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left w-full cursor-pointer shrink-0 sm:shrink ${
                activeTab === 'voice'
                  ? 'bg-white/[0.1] text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>Ovoz & Hissiyot</span>
            </button>

            <button
              onClick={() => setActiveTab('model')}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left w-full cursor-pointer shrink-0 sm:shrink ${
                activeTab === 'model'
                  ? 'bg-white/[0.1] text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Cpu className="w-4 h-4 text-purple-400" />
              <span>Model & Aql</span>
            </button>

            <button
              onClick={() => setActiveTab('system')}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left w-full cursor-pointer shrink-0 sm:shrink ${
                activeTab === 'system'
                  ? 'bg-white/[0.1] text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-rose-400" />
              <span>Xotira & Tizim</span>
            </button>
          </div>

          {/* Right Form Body */}
          <div className="flex-1 p-5 overflow-y-auto space-y-6">
            {/* Feedback notification toast */}
            {feedback && (
              <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4" />
                <span>{feedback}</span>
              </div>
            )}

            {/* TAB 0: VOSITALAR & REJIMLAR (Relocated from Sidebar) */}
            {activeTab === 'tools' && (
              <div className="space-y-5">
                {/* Modes */}
                <div>
                  <h4 className="text-xs font-semibold text-neutral-300 mb-2">
                    AI Iş Rejimi (Orbi Imkoniyatlari)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'general', label: 'Umumiy Savol-javob', desc: 'Tez va aniq suhbat', icon: Sparkles },
                        { id: 'computer_use', label: 'Web AI Agent', desc: 'Sayt va ilovalarni başqariş', icon: Monitor },
                        { id: 'web_search', label: 'Internet Qidiruv', desc: 'Jonli Google qidiruv', icon: Globe },
                        { id: 'maps_grounding', label: 'Google Maps AI', desc: 'Joylar va yönalişlar', icon: MapPin },
                        { id: 'code', label: 'Kod Studiyasi', desc: 'Xatosiz dastur kodi', icon: Code2 },
                        { id: 'data_analysis', label: 'Data Analitika', desc: 'Jadval va grafik tahlili', icon: BarChart3 },
                        { id: 'video_search', label: 'Video Qidiruv', desc: 'YouTube va darsliklar', icon: Video },
                      ] as { id: AIMode; label: string; desc: string; icon: any }[]
                    ).map((m) => {
                      const Icon = m.icon;
                      const isSel = currentMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            onSelectMode?.(m.id);
                            setFeedback(`Rejim tanlandi: ${m.label}`);
                            setTimeout(() => setFeedback(null), 2000);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSel
                              ? 'bg-emerald-500/15 border-emerald-500/45 text-white'
                              : 'bg-[#18181c] border-white/[0.06] hover:bg-[#1f1f24] text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon className={`w-4 h-4 shrink-0 ${isSel ? 'text-emerald-400' : 'text-neutral-400'}`} />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">{m.label}</div>
                              <div className="text-[10px] text-neutral-400 truncate">{m.desc}</div>
                            </div>
                          </div>
                          {isSel && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* All Studio & Plugin Launchers */}
                <div>
                  <h4 className="text-xs font-semibold text-neutral-300 mb-2">
                    Pluginlar, Studiyalar va Boshqaruv
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {onOpenPluginsModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenPluginsModal();
                        }}
                        className="p-3 rounded-xl bg-[#13221d] hover:bg-[#182d26] border border-emerald-500/30 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Plug className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Ilovalar Plugini</div>
                          <div className="text-[10px] text-neutral-400 truncate">Saytlar & Play Market</div>
                        </div>
                      </button>
                    )}

                    {onOpenMediaStudioModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenMediaStudioModal();
                        }}
                        className="p-3 rounded-xl bg-[#1d1627] hover:bg-[#261c33] border border-purple-500/30 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Media Studio</div>
                          <div className="text-[10px] text-neutral-400 truncate">Rasm, MP4 Video &amp; Musiqa</div>
                        </div>
                      </button>
                    )}

                    {onOpenMapsModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenMapsModal();
                        }}
                        className="p-3 rounded-xl bg-[#112029] hover:bg-[#162a36] border border-sky-500/35 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Google Maps Xarita</div>
                          <div className="text-[10px] text-neutral-400 truncate">Joy qidiriş &amp; Maps AI</div>
                        </div>
                      </button>
                    )}

                    {onOpenGameStudioModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenGameStudioModal();
                        }}
                        className="p-3 rounded-xl bg-[#111e24] hover:bg-[#172933] border border-cyan-500/35 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Gamepad2 className="w-4 h-4 text-cyan-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Orbi Öyin Studiyasi</div>
                          <div className="text-[10px] text-neutral-400 truncate">Orbita Himoyasi (Rekord)</div>
                        </div>
                      </button>
                    )}

                    {onOpenMemoryModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenMemoryModal();
                        }}
                        className="p-3 rounded-xl bg-[#1a1b24] hover:bg-[#222430] border border-fuchsia-500/30 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Brain className="w-4 h-4 text-fuchsia-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Kontekstual Xotira</div>
                          <div className="text-[10px] text-neutral-400 truncate">Şaxsiy faktlar &amp; qiziqişlar</div>
                        </div>
                      </button>
                    )}

                    {onOpenDeepSearchModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDeepSearchModal();
                        }}
                        className="p-3 rounded-xl bg-[#1a1b24] hover:bg-[#222430] border border-sky-500/30 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Search className="w-4 h-4 text-sky-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Deep Search</div>
                          <div className="text-[10px] text-neutral-400 truncate">Tezkor çuqur tadqiqot</div>
                        </div>
                      </button>
                    )}

                    {onOpenLinguisticsModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenLinguisticsModal();
                        }}
                        className="p-3 rounded-xl bg-[#1a1b24] hover:bg-[#222430] border border-white/[0.1] text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Languages className="w-4 h-4 text-amber-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Özbek Şeva &amp; Til</div>
                          <div className="text-[10px] text-neutral-400 truncate">Lahja va adabiy uslub</div>
                        </div>
                      </button>
                    )}

                    {onOpenTeacherModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenTeacherModal();
                        }}
                        className="p-3 rounded-xl bg-[#1a1b24] hover:bg-[#222430] border border-white/[0.1] text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">AI Öqituvçi</div>
                          <div className="text-[10px] text-neutral-400 truncate">Fanlar böyiça ustoz</div>
                        </div>
                      </button>
                    )}

                    {onOpen3DStudioModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpen3DStudioModal();
                        }}
                        className="p-3 rounded-xl bg-[#1a1b24] hover:bg-[#222430] border border-white/[0.1] text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Box className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">3D WebGL Studiya</div>
                          <div className="text-[10px] text-neutral-400 truncate">360° modellar yaratiş</div>
                        </div>
                      </button>
                    )}

                    {onOpenAnalyticsModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAnalyticsModal();
                        }}
                        className="p-3 rounded-xl bg-[#1a1b24] hover:bg-[#222430] border border-white/[0.1] text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Sayt Analitikasi</div>
                          <div className="text-[10px] text-neutral-400 truncate">Tashriflar va statistikalar</div>
                        </div>
                      </button>
                    )}

                    {isMasterAdmin && onOpenAdminModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAdminModal();
                        }}
                        className="p-3 rounded-xl bg-[#251518] hover:bg-[#321c21] border border-red-500/35 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Admin Panel</div>
                          <div className="text-[10px] text-neutral-400 truncate">Tariflar & boshqaruv</div>
                        </div>
                      </button>
                    )}

                    {onOpenAboutCreatorModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAboutCreatorModal();
                        }}
                        className="p-3 rounded-xl bg-[#221724] hover:bg-[#2c1d30] border border-pink-500/30 text-left flex items-center gap-3 cursor-pointer transition-colors"
                      >
                        <Heart className="w-4 h-4 text-pink-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">Men haqimda</div>
                          <div className="text-[10px] text-neutral-400 truncate">Muhammadqodir Nozimjonov</div>
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1: HISOB & TARIF */}
            {activeTab === 'account' && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-lg">
                      {currentUser?.name?.[0]?.toUpperCase() || 'M'}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        <span>{currentUser?.name || 'Nozimjonov Muhammadqodir'}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                          {currentUser?.plan || 'VIP'}
                        </span>
                      </h3>
                      <p className="text-xs text-neutral-400">{currentUser?.email || 'nozimjonovmuhammadqodir15@gmail.com'}</p>
                    </div>
                  </div>
                  {onLogout && (
                    <button
                      onClick={onLogout}
                      className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-semibold transition-all cursor-pointer"
                    >
                      Chiqish
                    </button>
                  )}
                </div>

                {/* Creator Credit Badge */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/20 to-orange-950/20 border border-amber-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <Heart className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Yaratuvchi & Muallif</div>
                      <div className="text-[11px] text-neutral-400">Muhammadqodir Nozimjonov (Vibe Coder)</div>
                    </div>
                  </div>
                  {onOpenAboutCreatorModal && (
                    <button
                      onClick={onOpenAboutCreatorModal}
                      className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-4 cursor-pointer"
                    >
                      Profilni ko'rish &rarr;
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: OVOZ & INSONIY HISSIYOT */}
            {activeTab === 'voice' && (
              <div className="space-y-5">
                {/* Voice Output Toggle */}
                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-white">Ovozli javob berish (Audio TTS)</h4>
                    <p className="text-xs text-neutral-400">AI javoblarni avtomatik tarzda ovoz bilan o'qib beradi</p>
                  </div>
                  <button
                    onClick={() => handleFieldChange('voiceOutput', !localSettings.voiceOutput)}
                    className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                      localSettings.voiceOutput ? 'bg-emerald-600' : 'bg-neutral-800'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        localSettings.voiceOutput ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Emotion / Tone Selector */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Ovoz his-tuyg'usi va intonatsiyasi (Insoniy hislar)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        id: 'insoniy' as VoiceEmotion,
                        title: 'Insoniy & Samimiy',
                        desc: 'Jonli intonatsiya, iliq va do‘stona inson ovozi',
                        icon: Sparkles,
                        color: 'text-amber-400 border-amber-500/40 bg-amber-500/10'
                      },
                      {
                        id: 'vibe_coder' as VoiceEmotion,
                        title: 'Vibe Coder',
                        desc: 'G‘ayratli, chaqqon va do‘stona zamonaviy tempo',
                        icon: Zap,
                        color: 'text-orange-400 border-orange-500/40 bg-orange-500/10'
                      },
                      {
                        id: 'muloyim' as VoiceEmotion,
                        title: 'Muloyim & Hamdard',
                        desc: 'Xotirjam, muloyim va tushunuvchan sokin ohang',
                        icon: Coffee,
                        color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
                      },
                      {
                        id: 'donishmand' as VoiceEmotion,
                        title: 'Donishmand & Salmoqli',
                        desc: 'Bosiq, ilmiy va ravon akademik uslub',
                        icon: GraduationCap,
                        color: 'text-purple-400 border-purple-500/40 bg-purple-500/10'
                      },
                    ].map((em) => {
                      const Icon = em.icon;
                      const isSelected = (localSettings.voiceEmotion || 'insoniy') === em.id;
                      return (
                        <button
                          key={em.id}
                          type="button"
                          onClick={() => handleFieldChange('voiceEmotion', em.id)}
                          className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? `${em.color} shadow-sm ring-1 ring-white/20`
                              : 'bg-[#18181c] border-white/[0.06] hover:bg-[#1f1f24] text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <Icon className="w-4 h-4" />
                            <span className="font-bold text-xs text-white">{em.title}</span>
                          </div>
                          <p className="text-[11px] text-neutral-400 leading-normal">{em.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pitch & Rate Sliders */}
                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-neutral-300 mb-1.5">
                      <span>Ovoz tezligi (Rate)</span>
                      <span className="text-emerald-400 font-mono">{localSettings.voiceRate || 1.0}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.7"
                      max="1.5"
                      step="0.05"
                      value={localSettings.voiceRate || 1.0}
                      onChange={(e) => handleFieldChange('voiceRate', parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-neutral-300 mb-1.5">
                      <span>Ovoz balandligi / Tembr (Pitch)</span>
                      <span className="text-emerald-400 font-mono">{localSettings.voicePitch || 1.0}</span>
                    </div>
                    <input
                      type="range"
                      min="0.7"
                      max="1.4"
                      step="0.05"
                      value={localSettings.voicePitch || 1.0}
                      onChange={(e) => handleFieldChange('voicePitch', parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Live Sample Test Button */}
                <button
                  type="button"
                  onClick={handleTestVoiceSample}
                  disabled={isPlayingSample}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <Play className={`w-4 h-4 ${isPlayingSample ? 'animate-spin' : ''}`} />
                  <span>{isPlayingSample ? "Ovoz yangramoqda..." : "Insoniy ovoz namunasini eshitib ko'rish 🔊"}</span>
                </button>
              </div>
            )}

            {/* TAB 3: MODEL & AQL */}
            {activeTab === 'model' && (
              <div className="space-y-5">
                {/* Active Model */}
                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08]">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-sm text-white">Standart AI Modeli</h4>
                      <p className="text-xs text-neutral-400">Javob beruvchi asosiy neyrotizim</p>
                    </div>
                    {onOpenModelSelectorModal && (
                      <button
                        onClick={onOpenModelSelectorModal}
                        className="px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-semibold hover:bg-purple-500/30 transition-all cursor-pointer"
                      >
                        Barchasini ko'rish &rarr;
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {AI_MODELS.slice(0, 6).map((m) => {
                      const isSel = currentModel === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectModel?.(m.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                            isSel
                              ? 'bg-purple-500/15 border-purple-500/40 text-white shadow-sm'
                              : 'bg-[#141418] border-white/[0.06] hover:bg-[#1a1a20] text-neutral-300'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-xs">{m.name}</div>
                            <div className="text-[10px] text-neutral-400">{m.badge}</div>
                          </div>
                          {isSel && <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Response Length */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Javob hajmi
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'concise', label: "Qisqa & Lönda" },
                      { id: 'balanced', label: "Muvozanatli (Tavsiya)" },
                      { id: 'detailed', label: "Töliq & Batafsil" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleFieldChange('responseLength', opt.id as SettingResponseLength)}
                        className={`p-2.5 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                          localSettings.responseLength === opt.id
                            ? 'bg-white/[0.12] border-white/30 text-white font-bold'
                            : 'bg-[#18181c] border-white/[0.06] text-neutral-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Programming Language */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">
                    Afzal ko'rilgan dasturlash tili
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {['typescript', 'python', 'javascript', 'go', 'rust', 'cpp'].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => handleFieldChange('preferredCodeLang', lang as SettingCodeLang)}
                        className={`py-2 rounded-xl text-xs font-mono font-medium border text-center uppercase transition-all cursor-pointer ${
                          localSettings.preferredCodeLang === lang
                            ? 'bg-sky-500/20 border-sky-500/40 text-sky-300 font-bold'
                            : 'bg-[#18181c] border-white/[0.06] text-neutral-400 hover:text-white'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ÇAT MAVZUSI & KÖRINIŞ */}
            {activeTab === 'appearance' && (
              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-semibold text-neutral-300 mb-2">
                    Çat Mavzusi (Chat Theme)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CHAT_THEMES.map((themeItem) => {
                      const activeThemeId = localSettings.chatTheme || 'cosmic';
                      const isSel = activeThemeId === themeItem.id;
                      return (
                        <button
                          key={themeItem.id}
                          type="button"
                          onClick={() => {
                            handleFieldChange('chatTheme', themeItem.id);
                            handleFieldChange('theme', themeItem.isLight ? 'light' : 'dark');
                            onUpdateSettings({
                              chatTheme: themeItem.id,
                              theme: themeItem.isLight ? 'light' : 'dark',
                            });
                            setFeedback(`Mavzu qöllanildi: ${themeItem.name}`);
                            setTimeout(() => setFeedback(null), 2000);
                          }}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                            isSel
                              ? 'bg-sky-500/15 border-sky-400/60 ring-1 ring-sky-400/40'
                              : 'bg-[#1a1b22] border-white/[0.08] hover:bg-[#22232c]'
                          }`}
                        >
                          <div
                            className="w-10 h-10 rounded-xl border border-white/15 shrink-0 flex items-end justify-end p-1"
                            style={{ background: themeItem.previewBg }}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-white/40"
                              style={{ backgroundColor: themeItem.swatchColors[1] }}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-white flex items-center justify-between gap-1">
                              <span className="truncate">{themeItem.name}</span>
                              {isSel && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                            </div>
                            <div className="text-[11px] text-neutral-400 truncate mt-0.5">
                              {themeItem.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-white">Jonli bozor kurslari (Market Ticker)</h4>
                    <p className="text-xs text-neutral-400">BTC, ETH, Oltin va UZS valyuta kurslarini yuqorida körsatiş</p>
                  </div>
                  <button
                    onClick={() => handleFieldChange('showMarketTicker', !localSettings.showMarketTicker)}
                    className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                      localSettings.showMarketTicker ? 'bg-sky-600' : 'bg-neutral-800'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        localSettings.showMarketTicker ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-white">Tovuş effektlari</h4>
                    <p className="text-xs text-neutral-400">Tugma bosilganda yoki xabar yuborilganda mikro-ovozlar</p>
                  </div>
                  <button
                    onClick={() => handleFieldChange('soundEffects', !localSettings.soundEffects)}
                    className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                      localSettings.soundEffects ? 'bg-sky-600' : 'bg-neutral-800'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        localSettings.soundEffects ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: XOTIRA & TIZIM */}
            {activeTab === 'system' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-sm text-white">Avtomatik Xotira & Qiziqişlarni Taxmin Qiliş</h4>
                    <p className="text-xs text-neutral-400">Orbi AI suhbat davomida siz haqingizdagi ma'lumotlar va qiziqişlaringizni öz-özidan eslab qoladi</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onOpenMemoryModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenMemoryModal();
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 text-xs font-semibold cursor-pointer"
                      >
                        Köriş
                      </button>
                    )}
                    <button
                      onClick={() => handleFieldChange('memoryEnabled', !localSettings.memoryEnabled)}
                      className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                        localSettings.memoryEnabled ? 'bg-emerald-600' : 'bg-neutral-800'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          localSettings.memoryEnabled ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-white">Xotirani tozalash</h4>
                    <p className="text-xs text-neutral-400">Saqlangan shaxsiy xotiralar va afzalliklarni o'chirish</p>
                  </div>
                  <button
                    onClick={() => {
                      try {
                        localStorage.removeItem('orbi_user_memory_v1');
                        setFeedback("Xotira tozalandi ✅");
                        setTimeout(() => setFeedback(null), 3000);
                      } catch {}
                    }}
                    className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-semibold transition-all cursor-pointer"
                  >
                    Tozalash
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#1a1b22] border border-white/[0.08] flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-white">Zavod sozlamalariga qaytarish</h4>
                    <p className="text-xs text-neutral-400">Barcha sozlamalarni birlamchi holatga tiklash</p>
                  </div>
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 text-xs font-semibold transition-all cursor-pointer"
                  >
                    Qaytarish
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.08] bg-[#19191d] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.06] text-xs font-semibold transition-colors cursor-pointer"
          >
            Bekor qilish
          </button>

          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Saqlash</span>
          </button>
        </div>
      </div>
    </div>
  );
};
