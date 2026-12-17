import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  X,
  Settings,
  User,
  LogOut,
  MessageSquare,
  Pencil,
  Check,
} from 'lucide-react';
import { ChatSession, AIMode, UserAccount } from '../types';
import { getUIStrings, getSessionLanguageFlag, SupportedLanguage } from '../utils/localization';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onRenameSession?: (id: string, newTitle: string) => void;
  onSelectPromptTemplate?: (prompt: string, mode: AIMode) => void;
  onOpenDomainModal?: () => void;
  onOpenDoctorModal?: () => void;
  onOpenSettingsModal?: () => void;
  onOpenTeacherModal?: () => void;
  onOpenMemory?: () => void;
  onOpen3DStudio?: () => void;
  onOpenCICD?: () => void;
  onOpenDeepSearch?: () => void;
  onOpenLinguistics?: () => void;
  onOpenMediaStudio?: () => void;
  onOpenAnalytics?: () => void;
  onOpenAboutCreator?: () => void;
  onOpenAuth?: (featureName?: string) => void;
  onOpenAdminModal?: () => void;
  onOpenPricingModal?: () => void;
  onOpenPlugins?: () => void;
  onLogout?: () => void;
  currentUser?: UserAccount | null;
  currentMode: AIMode;
  onSelectMode?: (mode: AIMode) => void;
  lang?: SupportedLanguage;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  onOpenSettingsModal,
  onOpenAuth,
  onOpenAdminModal,
  onOpenPricingModal,
  onLogout,
  currentUser,
  lang = 'uz',
}) => {
  const ui = getUIStrings(lang);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;

  const todaySessions = sessions.filter((s) => now - s.createdAt < oneDay);
  const olderSessions = sessions.filter((s) => now - s.createdAt >= oneDay);

  const commitRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed && onRenameSession) {
      onRenameSession(id, trimmed);
    }
    setEditingId(null);
  };

  const renderSessionItem = (session: ChatSession) => {
    const isActive = session.id === activeSessionId;
    const isEditing = editingId === session.id;
    return (
      <div
        key={session.id}
        onClick={() => {
          if (isEditing) return;
          onSelectSession(session.id);
          if (window.innerWidth < 1024) onClose();
        }}
        className={`group relative flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
          isActive
            ? 'bg-[#262626] text-white font-medium'
            : 'text-neutral-300 hover:bg-[#1f1f1f] hover:text-white'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span
            className="shrink-0 text-sm select-none"
            title={`Suhbat tili: ${getSessionLanguageFlag(session)}`}
          >
            {getSessionLanguageFlag(session)}
          </span>
          {isEditing ? (
            <input
              type="text"
              autoFocus
              value={editingTitle}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setEditingTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitRename(session.id);
                } else if (e.key === 'Escape') {
                  setEditingId(null);
                }
              }}
              onBlur={() => commitRename(session.id)}
              maxLength={60}
              className="w-full bg-[#151515] border border-orange-500/50 rounded px-1.5 py-0.5 text-xs text-white outline-none"
            />
          ) : (
            <span className="truncate">{session.title || ui.newChat}</span>
          )}
        </div>

        <div className="flex items-center shrink-0 ml-1">
          {isEditing ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                commitRename(session.id);
              }}
              title="Saqlash"
              className="p-1 rounded text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              <Check className="w-3 h-3" />
            </button>
          ) : (
            <>
              {onRenameSession && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingId(session.id);
                    setEditingTitle(session.title || '');
                  }}
                  title="Mavzuni tahrirlaş"
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-orange-400 transition-opacity cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={(e) => onDeleteSession(session.id, e)}
                title={ui.deleteChat}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-400 transition-opacity cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Clean Minimalist Sidebar: Chat History + 2 Bottom Items (Foydalanuvçi & Sozlamalar) */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-64 bg-[#171717] border-r border-[#262626] flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top: Brand & New Chat */}
        <div className="p-3 flex flex-col gap-2.5 shrink-0">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#2b2b2b] flex items-center justify-center text-white font-bold text-xs">
                O
              </div>
              <span className="font-semibold text-sm text-neutral-100 tracking-tight">
                Orbi AI
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.close}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252525] lg:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            id="btn-sidebar-new-chat"
            type="button"
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#212121] hover:bg-[#282828] text-neutral-200 text-xs font-medium border border-[#2e2e2e] transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-neutral-300 group-hover:text-white" />
              <span>{ui.newChat}</span>
            </div>
            <span className="text-[10px] text-neutral-400 font-mono">⌘K</span>
          </button>
        </div>

        {/* Middle Scrollable Area: Pure Unobstructed Chat History */}
        <div className="flex-1 overflow-y-auto px-2 py-1">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-neutral-500" />
            <span>{ui.chatHistory}</span>
          </div>

          {sessions.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-neutral-400">
              Suhbatlar tarixi boş
            </div>
          ) : (
            <div className="space-y-3 mt-1">
              {todaySessions.length > 0 && (
                <div>
                  <div className="px-2.5 py-0.5 text-[10px] font-medium text-neutral-400">
                    {ui.today}
                  </div>
                  <div className="space-y-0.5 mt-0.5">
                    {todaySessions.map(renderSessionItem)}
                  </div>
                </div>
              )}

              {olderSessions.length > 0 && (
                <div>
                  <div className="px-2.5 py-0.5 text-[10px] font-medium text-neutral-400">
                    {ui.previous}
                  </div>
                  <div className="space-y-0.5 mt-0.5">
                    {olderSessions.map(renderSessionItem)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Footer: ONLY 2 Items — 1. Foydalanuvçi, 2. Sozlamalar */}
        <div className="p-2.5 border-t border-[#262626] space-y-1.5 shrink-0">
          {/* 1. Foydalanuvçi */}
          {currentUser ? (
            <div className="flex items-center justify-between p-2 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
              <div
                onClick={() => {
                  if (currentUser.role === 'admin' && onOpenAdminModal) {
                    onOpenAdminModal();
                  } else if (onOpenPricingModal) {
                    onOpenPricingModal();
                  }
                  if (window.innerWidth < 1024) onClose();
                }}
                className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer hover:opacity-90 transition-opacity"
                title={currentUser.role === 'admin' ? 'Admin Panelni oçiş' : 'Foydalanuvçi profili va tarif'}
              >
                <img
                  src={
                    currentUser.avatar ||
                    `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.name}`
                  }
                  alt="avatar"
                  className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/40 shrink-0 object-cover"
                />
                <div className="truncate min-w-0">
                  <div className="font-semibold text-white truncate text-[11px] flex items-center gap-1">
                    <span className="truncate">{currentUser.name}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[8px] font-bold shrink-0 uppercase tracking-wider ${
                        currentUser.role === 'admin' || currentUser.plan === 'vip'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : currentUser.plan === 'plus'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : currentUser.plan === 'pro'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-neutral-700/60 text-neutral-300 border border-neutral-600'
                      }`}
                    >
                      {currentUser.role === 'admin' ? 'ADMIN' : currentUser.plan || 'FREE'}
                    </span>
                  </div>
                  <div className="text-[10px] text-neutral-400 truncate">
                    {currentUser.email}
                  </div>
                </div>
              </div>

              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    if (window.innerWidth < 1024) onClose();
                  }}
                  title="Hisobdan çiqiş"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/15 border border-transparent hover:border-red-500/30 transition-all cursor-pointer shrink-0 ml-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (onOpenAuth) onOpenAuth('Barça imkoniyatlar');
                if (window.innerWidth < 1024) onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] transition-all text-xs cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold text-white">Foydalanuvçi</span>
              </div>
              <span className="text-[10px] text-indigo-300 font-semibold">Kiriş</span>
            </button>
          )}

          {/* 2. Sozlamalar (all other tools, plugins, studio & modes live inside Settings) */}
          {onOpenSettingsModal && (
            <button
              id="btn-sidebar-settings"
              type="button"
              onClick={() => {
                onOpenSettingsModal();
                if (window.innerWidth < 1024) onClose();
              }}
              title="Sozlamalar — Çat mavzusi, rejimlar, pluginlar va vositalar"
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 bg-[#1f1f23] hover:bg-[#27272c] border border-white/[0.08] hover:border-white/[0.16] transition-all text-xs group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 rounded-lg bg-white/[0.06] text-neutral-300 group-hover:text-white shrink-0">
                  <Settings className="w-4 h-4" />
                </div>
                <div className="flex flex-col text-left truncate">
                  <span className="font-semibold text-white truncate">{ui.settings}</span>
                  <span className="text-[10px] text-neutral-400 truncate">
                    Mavzu, Vositalar & Profil
                  </span>
                </div>
              </div>
              <span className="text-[10px] text-neutral-400 group-hover:text-white transition-colors">
                Oçiş →
              </span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
