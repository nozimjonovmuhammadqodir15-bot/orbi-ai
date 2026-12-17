import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  PanelLeft,
  Plus,
  Settings,
  ShieldCheck,
  LogOut,
  Laptop,
  Plug,
  Palette,
  Check,
} from 'lucide-react';
import { AIMode, AIModelId, UzbekDialect, UserAccount } from '../types';
import { getUIStrings, SupportedLanguage } from '../utils/localization';
import { CHAT_THEMES, ChatTheme } from './SettingsModal';

interface HeaderProps {
  currentMode: AIMode;
  currentModel?: AIModelId;
  activeDialect?: UzbekDialect;
  lang?: SupportedLanguage;
  activeSessionTitle?: string;
  activeSessionFlag?: string;
  chatTheme?: ChatTheme;
  onSelectChatTheme?: (theme: ChatTheme) => void;
  onOpenModelSelector?: () => void;
  onSelectMode?: (mode: AIMode) => void;
  voiceOutputEnabled: boolean;
  onToggleVoiceOutput: () => void;
  onOpenCowork?: () => void;
  onOpenVoiceCall?: () => void;
  onOpenMediaStudio?: () => void;
  onOpenDomainModal: () => void;
  onOpenSelfHealingModal?: () => void;
  onOpenDoctorModal?: () => void;
  onOpenSettingsModal?: () => void;
  onOpenTeacherModal?: () => void;
  onOpenDeepSearch?: () => void;
  onOpenLinguistics?: () => void;
  onOpenMemory?: () => void;
  onOpen3DStudio?: () => void;
  onOpenCICD?: () => void;
  onOpenAnalytics?: () => void;
  onOpenAboutCreator?: () => void;
  onOpenAuth?: (featureName?: string) => void;
  onLogout?: () => void;
  onOpenPricingModal?: () => void;
  onOpenAdminModal?: () => void;
  onOpenLanding?: () => void;
  onOpenPlugins?: () => void;
  currentUser?: UserAccount | null;
  showDoctorInHeader?: boolean;
  showSelfHealingInHeader?: boolean;
  activeErrorsCount?: number;
  onNewChat: () => void;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  voiceOutputEnabled,
  onToggleVoiceOutput,
  onOpenSettingsModal,
  onOpenCowork,
  onOpenAuth,
  onLogout,
  onOpenPricingModal,
  onOpenAdminModal,
  onOpenPlugins,
  currentUser,
  onNewChat,
  onToggleSidebar,
  lang,
  activeSessionTitle,
  activeSessionFlag,
  chatTheme = 'cosmic',
  onSelectChatTheme,
}) => {
  const ui = getUIStrings(lang);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };
    if (isThemeMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isThemeMenuOpen]);

  const isMasterAdmin =
    currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gamil.com' ||
    currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gmail.com';

  const isLight = chatTheme === 'light';

  return (
    <header
      className={`sticky top-0 z-30 w-full h-14 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between border-b select-none transition-colors ${
        isLight
          ? 'bg-white/90 border-neutral-200 text-neutral-900'
          : 'bg-[#212121]/95 border-[#2e2e2e] text-neutral-100'
      }`}
    >
      {/* Left: Sidebar Toggle & Brand Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          id="btn-toggle-sidebar"
          type="button"
          onClick={onToggleSidebar}
          title={ui.sidebar}
          className={`p-2 rounded-lg transition-all cursor-pointer ${
            isLight
              ? 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              : 'text-neutral-400 hover:text-neutral-100 hover:bg-[#2f2f2f]'
          }`}
        >
          <PanelLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`font-semibold text-base tracking-tight ${
              isLight ? 'text-neutral-900' : 'text-neutral-100'
            }`}
          >
            Orbi AI
          </span>
          {activeSessionTitle && (
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs max-w-[160px] md:max-w-[220px] truncate ${
                isLight
                  ? 'bg-neutral-100 border-neutral-200 text-neutral-700'
                  : 'bg-white/[0.05] border-white/[0.08] text-neutral-300'
              }`}
            >
              {activeSessionFlag && (
                <span className="text-sm select-none shrink-0">{activeSessionFlag}</span>
              )}
              <span className="truncate">{activeSessionTitle}</span>
            </span>
          )}
        </div>
      </div>

      {/* Center: Cowork, Plugins & Admin */}
      <div className="flex items-center gap-2">
        {onOpenCowork && (
          <button
            type="button"
            onClick={onOpenCowork}
            id="btn-cowork-studio"
            title={`${ui.coworkAndCode} — Fayllar, Terminal va Jonli Kod Studiyasi`}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shadow-sm active:scale-95 cursor-pointer ${
              isLight
                ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                : 'bg-gradient-to-r from-amber-600/30 via-orange-600/30 to-amber-600/30 text-amber-200 border-amber-500/40 hover:border-amber-400 hover:text-white'
            }`}
          >
            <Laptop className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-medium hidden md:inline">{ui.coworkAndCode}</span>
          </button>
        )}

        {onOpenPlugins && (
          <button
            type="button"
            onClick={onOpenPlugins}
            id="btn-header-plugins"
            title="Play Market & Web AI Agent Pluginlari"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shadow-sm active:scale-95 cursor-pointer ${
              isLight
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25 hover:text-white'
            }`}
          >
            <Plug className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden sm:inline font-medium">Ilovalar Plugini</span>
          </button>
        )}

        {isMasterAdmin && onOpenAdminModal && (
          <button
            type="button"
            onClick={onOpenAdminModal}
            id="btn-admin-page-shortcut"
            title="Admin Sahifa (Muhammadqodir) — Foydalanuvçilar tariflarini başqariş"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shadow-sm active:scale-95 cursor-pointer ${
              isLight
                ? 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'
                : 'bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden md:inline">{ui.adminPanel}</span>
          </button>
        )}
      </div>

      {/* Right: Theme Switcher, Settings, Account, Voice toggle, New Chat */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Quick Chat Theme Picker */}
        {onSelectChatTheme && (
          <div className="relative" ref={themeMenuRef}>
            <button
              id="btn-header-theme-picker"
              type="button"
              onClick={() => setIsThemeMenuOpen((prev) => !prev)}
              title="Çat mavzusini tanlaş"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isLight
                  ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-200 text-neutral-700'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-neutral-300 hover:text-white'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="hidden lg:inline">Mavzu</span>
            </button>

            {isThemeMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 p-2 rounded-2xl bg-[#16171d] border border-white/[0.12] shadow-2xl z-50 space-y-1 text-neutral-100">
                <div className="px-2 py-1 text-[11px] font-semibold text-neutral-400">
                  Çat Mavzusini Tanlang
                </div>
                {CHAT_THEMES.map((t) => {
                  const isSel = chatTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onSelectChatTheme(t.id);
                        setIsThemeMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-sky-500/20 text-white border border-sky-500/40'
                          : 'hover:bg-white/[0.06] text-neutral-300 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-5 h-5 rounded-md border border-white/20 shrink-0"
                          style={{ background: t.previewBg }}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{t.name}</div>
                          <div className="text-[10px] text-neutral-400 truncate">{t.desc}</div>
                        </div>
                      </div>
                      {isSel && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Settings Button */}
        {onOpenSettingsModal && (
          <button
            id="btn-header-settings"
            type="button"
            onClick={onOpenSettingsModal}
            title={ui.settings}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border shadow-sm transition-all active:scale-95 cursor-pointer ${
              isLight
                ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-200 text-neutral-700'
                : 'text-neutral-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08]'
            }`}
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{ui.settings}</span>
          </button>
        )}

        {/* User Account / Login Button */}
        {currentUser ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenPricingModal}
              title={`${currentUser.name} (${currentUser.email || ''})`}
              className={`flex items-center gap-1.5 p-1 sm:px-2 sm:py-1 rounded-xl transition-all cursor-pointer ${
                isLight ? 'hover:bg-neutral-100 text-neutral-800' : 'hover:bg-[#2f2f2f] text-neutral-300'
              }`}
            >
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-6 h-6 rounded-lg object-cover border border-white/20"
                />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                  {(currentUser.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden md:inline text-xs font-medium max-w-[90px] truncate">
                {currentUser.name.split(' ')[0]}
              </span>
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Hisobdan çiqiş"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          onOpenAuth && (
            <button
              type="button"
              onClick={() => onOpenAuth('Tizimga kiriş')}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              {ui.login}
            </button>
          )
        )}

        {/* Audio Output (TTS) Toggle */}
        <button
          id="btn-toggle-voice"
          type="button"
          onClick={onToggleVoiceOutput}
          title={voiceOutputEnabled ? "Ovozli öqiş yoqilgan" : "Ovozli öqişni yoqiş"}
          className={`p-2 rounded-lg text-sm transition-all cursor-pointer ${
            voiceOutputEnabled
              ? 'bg-emerald-500/15 text-emerald-500'
              : isLight
              ? 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              : 'text-neutral-400 hover:text-neutral-100 hover:bg-[#2f2f2f]'
          }`}
        >
          {voiceOutputEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>

        {/* New Chat Button */}
        <button
          id="btn-header-new-chat"
          type="button"
          onClick={onNewChat}
          title={ui.newChat}
          className={`p-2 rounded-lg transition-all cursor-pointer ${
            isLight
              ? 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              : 'text-neutral-400 hover:text-neutral-100 hover:bg-[#2f2f2f]'
          }`}
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
