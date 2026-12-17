import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MessageItem } from './components/MessageItem';
import { InputArea } from './components/InputArea';
import { EmptyState } from './components/EmptyState';
import { DomainModal } from './components/DomainModal';
import { CodePreviewModal } from './components/CodePreviewModal';
import { SelfHealingModal } from './components/SelfHealingModal';
import { WebsiteDoctorModal, CapturedError } from './components/WebsiteDoctorModal';
import { SettingsModal, AppSettings, DEFAULT_APP_SETTINGS, ChatTheme } from './components/SettingsModal';
import { AITeacherModal } from './components/AITeacher';
import { WebBrowserModal } from './components/WebBrowserModal';
import { VoiceCallModal } from './components/VoiceCallModal';
import { ModelSelectorModal } from './components/ModelSelectorModal';
import { MarketTickerBar } from './components/MarketTickerBar';
import { DeepSearchModal } from './components/DeepSearchModal';
import { UzbekLinguisticsModal } from './components/UzbekLinguisticsModal';
import { ContextMemoryModal } from './components/ContextMemoryModal';
import { Advanced3DStudioModal } from './components/Advanced3DStudioModal';
import { CICDDeployModal } from './components/CICDDeployModal';
import { ChatbotRoleSelector } from './components/ChatbotRoleSelector';
import { AuthModal } from './components/AuthModal';
import { AdminAnalyticsModal } from './components/AdminAnalyticsModal';
import { AdminUsersModal } from './components/AdminUsersModal';
import { ClaudeLandingPage } from './components/ClaudeLandingPage';
import { SubscriptionPricingModal } from './components/SubscriptionPricingModal';
import {
  auth,
  db,
  syncUserProfile,
  FirebaseUserProfile,
  getWorkspaceAccessToken,
  syncChatSessionToFirestore,
  loadUserChatsFromFirestore,
  deleteChatSessionFromFirestore,
  syncMemoryToFirestore,
} from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { MediaStudioModal } from './components/MediaStudioModal';
import { AboutCreatorModal } from './components/AboutCreatorModal';
import { ComputerUseCanvas } from './components/ComputerUseCanvas';
import { ClaudeCoworkStudio } from './components/ClaudeCoworkStudio';
import { AppPluginsModal } from './components/AppPluginsModal';
import { MapsExplorerModal } from './components/MapsExplorerModal';
import { GameStudioModal } from './components/GameStudioModal';
import { getConnectedPluginsList, PlayMarketPluginApp } from './utils/plugins';
import { speakText, stopSpeech } from './utils/speechEngine';
import { safeParseResponse } from './utils/safeFetch';
import { Message, ChatSession, AIMode, FileAttachment, AIModelId, UzbekDialect, MarketTicker, EmotionAnalysis, ChatbotRoleId, UserAccount, AgentExecutionResult, AgentArtifact, AgentStep } from './types';
import { DEFAULT_MODEL_ID, getModelMeta } from './data/aiModels';
import { getChatbotRoleMeta } from './data/chatbotRoles';
import { detectLanguageFromHistory, getSessionLanguageFlag, SupportedLanguage } from './utils/localization';
import { Loader2, Instagram, ExternalLink, Globe, Code2, BarChart3, Radio, GraduationCap, Zap, Bot, Languages, Monitor, Square } from 'lucide-react';

const STORAGE_KEY = 'orbi_ai_sessions_v2';
const SETTINGS_STORAGE_KEY = 'orbi_app_settings_v3';

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('nmshh_ai_sessions_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Always start in a fresh new chat session on entry (like ChatGPT & Claude)
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const [currentModel, setCurrentModel] = useState<AIModelId>(() => {
    try {
      const saved = localStorage.getItem('orbi_ai_model');
      return (saved as AIModelId) || DEFAULT_MODEL_ID;
    } catch {
      return DEFAULT_MODEL_ID;
    }
  });
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('orbi_ai_model', currentModel);
    } catch {}
  }, [currentModel]);

  const [activeRoleId, setActiveRoleId] = useState<ChatbotRoleId>(() => {
    try {
      return (localStorage.getItem('orbi_chatbot_role') as ChatbotRoleId) || 'general';
    } catch {
      return 'general';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('orbi_chatbot_role', activeRoleId);
    } catch {}
  }, [activeRoleId]);

  const handleSelectChatbotRole = (roleId: ChatbotRoleId, recommendedModel: AIModelId) => {
    setActiveRoleId(roleId);
    setCurrentModel(recommendedModel);
  };

  const [currentMode, setCurrentMode] = useState<AIMode>('general');
  const [isLoading, setIsLoading] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);
  const [isSelfHealingModalOpen, setIsSelfHealingModalOpen] = useState(false);
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isVoiceCallModalOpen, setIsVoiceCallModalOpen] = useState(false);
  const [isMediaStudioOpen, setIsMediaStudioOpen] = useState(false);
  const [isDeepSearchModalOpen, setIsDeepSearchModalOpen] = useState(false);
  const [isLinguisticsModalOpen, setIsLinguisticsModalOpen] = useState(false);
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);
  const [is3DStudioModalOpen, setIs3DStudioModalOpen] = useState(false);
  const [isCICDModalOpen, setIsCICDModalOpen] = useState(false);
  const [isAboutCreatorModalOpen, setIsAboutCreatorModalOpen] = useState(false);
  const [isMapsModalOpen, setIsMapsModalOpen] = useState(false);
  const [isGameStudioModalOpen, setIsGameStudioModalOpen] = useState(false);
  const [isMapsQuotaExceeded, setIsMapsQuotaExceeded] = useState(false);
  const [active3DCode, setActive3DCode] = useState('');
  const [activeCICDCode, setActiveCICDCode] = useState('');
  const [showMarketTicker, setShowMarketTicker] = useState(true);
  const [isCoworkStudioOpen, setIsCoworkStudioOpen] = useState(false);
  const [coworkProjectId, setCoworkProjectId] = useState('orbi_agent');

  // User Account & Authentication State (White-label Google AI Studio power behind the scenes)
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('orbi_user_account');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminUsersModalOpen, setIsAdminUsersModalOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isPluginsModalOpen, setIsPluginsModalOpen] = useState(false);
  const [connectedPlugins, setConnectedPlugins] = useState<PlayMarketPluginApp[]>(() => getConnectedPluginsList());
  const [activePlugin, setActivePlugin] = useState<PlayMarketPluginApp | null>(null);
  const refreshConnectedPlugins = () => {
    setConnectedPlugins(getConnectedPluginsList());
  };
  const [pendingSharedPluginPrompt, setPendingSharedPluginPrompt] = useState<string | null>(null);
  const [authFeaturePrompt, setAuthFeaturePrompt] = useState<string>("Ushbu imkoniyat");
  const [isAdminAnalyticsOpen, setIsAdminAnalyticsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'landing' | 'chat'>(() => {
    try {
      const hasUser = Boolean(localStorage.getItem('orbi_user_account'));
      const hasVisited = localStorage.getItem('orbi_has_visited') === 'true';
      return (hasUser && hasVisited) ? 'chat' : 'landing';
    } catch {
      return 'landing';
    }
  });

  const handleOpenAdminPanel = () => {
    const isMasterAdmin = 
      currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gamil.com' ||
      currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gmail.com';

    if (isMasterAdmin) {
      setIsAdminUsersModalOpen(true);
    } else {
      openAuthWithFeature("Admin panelga faqat bosh admin (nozimjonovmuhammadqodir15@gamil.com) kira oladi");
    }
  };

  // Global hotkey: Ctrl + Shift + A (or Cmd + Shift + A) to open Admin Panel
  useEffect(() => {
    const handleAdminHotkey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        handleOpenAdminPanel();
      }
    };
    window.addEventListener('keydown', handleAdminHotkey);
    return () => window.removeEventListener('keydown', handleAdminHotkey);
  }, [currentUser]);

  // Global listener for Google Maps Demo Key quota exceeded events
  useEffect(() => {
    const handleGmpQuota = () => setIsMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleGmpQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleGmpQuota);
  }, []);

  // Firebase Auth State Listener: Sync Google Login profile & cloud chats with Firestore
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await syncUserProfile(fbUser);
          const isMaster = 
            profile.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gamil.com' ||
            profile.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gmail.com';
          const userAccount: UserAccount = {
            id: profile.uid,
            name: profile.displayName,
            email: profile.email,
            role: isMaster ? 'admin' : (profile.role || 'user'),
            joinedAt: new Date(profile.createdAt).getTime(),
            plan: isMaster ? 'vip' : profile.plan,
            messagesToday: profile.messagesToday,
            lastResetDate: profile.lastResetDate,
            avatar: profile.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(profile.email)}`,
          };
          setCurrentUser(userAccount);
          try {
            localStorage.setItem('orbi_user_account', JSON.stringify(userAccount));
            if (localStorage.getItem('orbi_has_visited') === 'true') {
              setViewMode('chat');
            }
          } catch {}

          // Merge saved cloud chat sessions from Firestore if available
          loadUserChatsFromFirestore()
            .then((cloudChats) => {
              if (!cloudChats || cloudChats.length === 0) return;
              setSessions((prev) => {
                const byId = new Map<string, ChatSession>();
                for (const s of prev) byId.set(s.id, s);
                for (const cs of cloudChats) {
                  const existing = byId.get(cs.id);
                  if (!existing || cs.messages.length > existing.messages.length) {
                    byId.set(cs.id, cs);
                  }
                }
                return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
              });
            })
            .catch(() => {});
        } catch (err) {
          console.warn("Auth state profile sync warning:", err);
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Handle Play Market / Android Share Target & External App Plugin deep links
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const isPluginShare = params.get('plugin_share') === '1';
      const pluginIntent = params.get('plugin_intent');
      if (isPluginShare || pluginIntent) {
        const sTitle = params.get('shared_title') || '';
        const sText = params.get('shared_text') || '';
        const sUrl = params.get('shared_url') || '';
        const combined = [pluginIntent, sTitle, sText, sUrl].filter(Boolean).join('\n').trim();
        if (combined) {
          setPendingSharedPluginPrompt(`[Play Market Ilova Plugini orqali yuborildi]:\n${combined}`);
        }
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch {}
  }, []);

  // Real-time Firestore snapshot listener: whenever Admin updates plan in Firestore, UI instantly reflects it
  useEffect(() => {
    // Only attach listener when user is actively authenticated in Firebase Auth
    if (!currentUser?.id || !auth.currentUser || auth.currentUser.uid !== currentUser.id) return;
    try {
      const unsubscribeDoc = onSnapshot(
        doc(db, "users", currentUser.id),
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as FirebaseUserProfile;
            setCurrentUser((prev) => {
              if (!prev) return null;
              const updated = {
                ...prev,
                plan: data.plan || prev.plan,
                role: data.role || prev.role,
                messagesToday: typeof data.messagesToday === 'number' ? data.messagesToday : prev.messagesToday,
                lastResetDate: data.lastResetDate || prev.lastResetDate,
              };
              try {
                localStorage.setItem('orbi_user_account', JSON.stringify(updated));
              } catch {}
              return updated;
            });
          }
        },
        (err) => {
          console.warn("Firestore snapshot listener handled:", err?.message);
        }
      );
      return () => unsubscribeDoc();
    } catch (e) {
      console.warn("Firestore snapshot listener warning:", e);
    }
  }, [currentUser?.id, auth.currentUser?.uid]);

  // 100% Real visitor identification & heartbeat for honest analytics
  useEffect(() => {
    let visitorId = '';
    try {
      visitorId = localStorage.getItem('orbi_visitor_uuid') || '';
      if (!visitorId) {
        visitorId = 'vis_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
        localStorage.setItem('orbi_visitor_uuid', visitorId);
      }
    } catch {
      visitorId = 'vis_client_' + Date.now();
    }

    const sendHeartbeat = () => {
      fetch('/api/analytics/record-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId }),
      }).catch(() => {});
    };

    sendHeartbeat();
    const timer = setInterval(sendHeartbeat, 60000);
    return () => clearInterval(timer);
  }, []);

  const openAuthWithFeature = (featureName: string = "Ushbu imkoniyat") => {
    setAuthFeaturePrompt(featureName);
    setIsAuthModalOpen(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('orbi_user_account');
    } catch {}
    setCurrentUser(null);
    setCurrentMode('general');
    setViewMode('landing');
  };
  const [activeDialect, setActiveDialect] = useState<UzbekDialect>(() => {
    try {
      return (localStorage.getItem('orbi_active_dialect') as UzbekDialect) || 'adabiy';
    } catch {
      return 'adabiy';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('orbi_active_dialect', activeDialect);
    } catch {}
  }, [activeDialect]);

  const [activeWebLink, setActiveWebLink] = useState<{ url: string; title?: string; initialTab?: 'web' | 'reader' | 'code' | 'tech' } | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY) || localStorage.getItem('orbi_app_settings_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        const validLength = parsed.responseLength === 'detailed' || parsed.responseLength === 'concise' || parsed.responseLength === 'balanced'
          ? parsed.responseLength
          : DEFAULT_APP_SETTINGS.responseLength;
        const validChatTheme: ChatTheme =
          parsed.chatTheme && ['cosmic', 'midnight', 'emerald', 'ocean', 'sunset', 'light'].includes(parsed.chatTheme)
            ? parsed.chatTheme
            : (parsed.theme === 'light' ? 'light' : DEFAULT_APP_SETTINGS.chatTheme);
        return { ...DEFAULT_APP_SETTINGS, ...parsed, responseLength: validLength, chatTheme: validChatTheme };
      }
    } catch {}
    return DEFAULT_APP_SETTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(appSettings));
    } catch {}
  }, [appSettings]);
  const [capturedErrors, setCapturedErrors] = useState<CapturedError[]>([]);
  const [previewCodeModal, setPreviewCodeModal] = useState<{
    isOpen: boolean;
    code: string;
    language: string;
  }>({
    isOpen: false,
    code: '',
    language: 'html',
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastRequestRef = useRef<{
    content: string;
    attachments: FileAttachment[];
  } | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Global browser error & unhandled rejection listener for AI Doctor
  useEffect(() => {
    const handleGlobalError = (event: ErrorEvent) => {
      const msg = event.message || '';
      // Ignore benign Vite HMR websocket reconnection notices in sandboxed container
      if (
        msg.includes('WebSocket') ||
        msg.includes('websocket') ||
        msg.includes('[vite]') ||
        msg.includes('vite')
      ) {
        return;
      }

      const newErr: CapturedError = {
        id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
        source: 'browser',
        message: msg || 'Brauzer hodisasi xatoligi',
        status: 'fixed',
      };
      setCapturedErrors((prev) => [newErr, ...prev.slice(0, 19)]);
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const reasonMsg = String(event.reason?.message || event.reason || '');
      // Ignore benign Vite HMR websocket reconnection notices in sandboxed container
      if (
        reasonMsg.includes('WebSocket') ||
        reasonMsg.includes('websocket') ||
        reasonMsg.includes('[vite]') ||
        reasonMsg.includes('vite')
      ) {
        return;
      }

      const newErr: CapturedError = {
        id: `rej_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
        source: 'network',
        message: reasonMsg || 'Tarmoq asinxron hodisasi',
        status: 'fixed',
      };
      setCapturedErrors((prev) => [newErr, ...prev.slice(0, 19)]);
    };

    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handleRejection);

    return () => {
      window.removeEventListener('error', handleGlobalError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  // Save sessions to localStorage & debounced Firestore sync when signed in
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      try {
        const slimSessions = sessions.map((s) => ({
          ...s,
          messages: s.messages.map((m) => ({
            ...m,
            generatedVideo: m.generatedVideo
              ? { ...m.generatedVideo, url: m.generatedVideo.url?.startsWith('data:') ? '' : m.generatedVideo.url }
              : undefined,
            generatedImage: m.generatedImage && m.generatedImage.url?.length > 120000
              ? { ...m.generatedImage, url: '' }
              : m.generatedImage,
          })),
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slimSessions));
      } catch {
        // ignore storage quota limit safely
      }
    }
    if (!auth.currentUser?.emailVerified || !activeSessionId || isLoading) return;
    const active = sessions.find((s) => s.id === activeSessionId);
    if (!active || active.messages.length === 0) return;
    const timer = setTimeout(() => {
      syncChatSessionToFirestore(active).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [sessions, activeSessionId, isLoading]);

  // Save settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(appSettings));
    } catch (err) {
      console.error('Failed to save appSettings:', err);
    }
  }, [appSettings]);

  // Current active session
  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;
  const messages = activeSession ? activeSession.messages : [];

  const detectedLang: SupportedLanguage = React.useMemo(() => {
    return detectLanguageFromHistory(messages);
  }, [messages]);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Automatic background user profile & interest memory extractor
  const lastMemoryExtractRef = useRef<number>(0);
  const extractAndSaveAutoMemory = (recentHistory: { role: string; content: string }[]) => {
    if (appSettings.memoryEnabled === false) return;
    const now = Date.now();
    if (now - lastMemoryExtractRef.current < 4000) return;
    const meaningfulTurns = recentHistory
      .filter((m) => m.content && m.content.trim().length > 4)
      .slice(-6);
    if (meaningfulTurns.length === 0) return;
    lastMemoryExtractRef.current = now;

    const formatted = meaningfulTurns.map(
      (m) => `${m.role === 'user' ? 'Foydalanuvçi' : 'AI'}: ${m.content.slice(0, 400)}`
    );

    fetch('/api/memory/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: formatted }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.facts) || data.facts.length === 0) return;
        let existing: any[] = [];
        try {
          const raw = localStorage.getItem('orbi_user_memory_v1');
          if (raw) existing = JSON.parse(raw);
          if (!Array.isArray(existing)) existing = [];
        } catch {
          existing = [];
        }

        const existingFingerprints = new Set(
          existing.map((m: any) => `${String(m.key || '').toLowerCase()}::${String(m.value || '').toLowerCase()}`)
        );
        const today = new Date().toISOString().split('T')[0];
        const additions = data.facts
          .filter((f: any) => f && f.key && f.value)
          .map((f: any, idx: number) => ({
            id: `mem_auto_${Date.now()}_${idx}`,
            category: f.category || 'interest',
            key: String(f.key).trim().slice(0, 60),
            value: String(f.value).trim().slice(0, 200),
            dateAdded: today,
            isActive: true,
            inferred: Boolean(f.inferred || f.category === 'interest'),
          }))
          .filter(
            (item: any) =>
              item.value.length > 0 &&
              !existingFingerprints.has(`${item.key.toLowerCase()}::${item.value.toLowerCase()}`)
          );

        if (additions.length > 0) {
          const merged = [...additions, ...existing].slice(0, 40);
          try {
            localStorage.setItem('orbi_user_memory_v1', JSON.stringify(merged));
          } catch {}
          if (auth.currentUser?.emailVerified) {
            additions.forEach((item: any) => {
              const cat =
                item.category === 'profile' ||
                item.category === 'interest' ||
                item.category === 'preference' ||
                item.category === 'goal'
                  ? item.category
                  : 'fact';
              syncMemoryToFirestore({
                id: item.id,
                text: `${item.key}: ${item.value}`,
                category: cat,
                isActive: true,
              }).catch(() => {});
            });
          }
        }
      })
      .catch(() => {});
  };

  // Create new chat
  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: `session_${Date.now()}`,
      title: 'Yangi suhbat',
      createdAt: Date.now(),
      mode: currentMode,
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  // Rename chat topic (from Sidebar inline edit or manual adjustment)
  const handleRenameSession = (id: string, newTitle: string) => {
    const clean = newTitle.trim().slice(0, 64);
    if (!clean) return;
    let updatedSession: ChatSession | null = null;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        updatedSession = { ...s, title: clean };
        return updatedSession;
      })
    );
    if (auth.currentUser?.emailVerified && updatedSession && (updatedSession as ChatSession).messages.length > 0) {
      syncChatSessionToFirestore(updatedSession).catch(() => {});
    }
  };

  // Select starter topic on EmptyState before sending first message
  const handleSelectStarterTopic = (topicTitle: string) => {
    if (activeSession && activeSession.messages.length === 0) {
      setSessions((prev) =>
        prev.map((s) => (s.id === activeSession.id ? { ...s, title: topicTitle } : s))
      );
      return;
    }
    const newSession: ChatSession = {
      id: `session_${Date.now()}`,
      title: topicTitle,
      createdAt: Date.now(),
      mode: currentMode,
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  // Auto-generate concise 2-5 word AI topic title after first exchange
  const generateAndApplySessionTitle = (
    sessionId: string,
    firstMessage: string,
    assistantReply: string,
    langHint?: string
  ) => {
    if (!firstMessage.trim() && !assistantReply.trim()) return;
    fetch('/api/chat/title', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstMessage: firstMessage.slice(0, 500),
        assistantReply: assistantReply.slice(0, 600),
        lang: langHint || 'uz',
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const aiTitle = typeof (data?.title || data?.topic) === 'string' ? String(data?.title || data?.topic).trim() : '';
        if (!aiTitle) return;
        let syncedSession: ChatSession | null = null;
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== sessionId) return s;
            syncedSession = { ...s, title: aiTitle };
            return syncedSession;
          })
        );
        if (auth.currentUser?.emailVerified && syncedSession) {
          syncChatSessionToFirestore(syncedSession).catch(() => {});
        }
      })
      .catch(() => {});
  };

  // Delete chat session
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (auth.currentUser?.emailVerified) {
      deleteChatSessionFromFirestore(id).catch(() => {});
    }
    if (activeSessionId === id) {
      const remaining = sessions.filter((s) => s.id !== id);
      setActiveSessionId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // Speech synthesis using speechEngine with dynamic emotional prosody
  const handleSpeak = (text: string, id: string) => {
    setSpeakingMessageId(id);
    speakText(text, {
      lang: 'uz-UZ',
      rate: appSettings.voiceRate || 1.0,
      pitch: appSettings.voicePitch || 1.0,
      emotion: appSettings.voiceEmotion || 'insoniy',
      onEnd: () => {
        setSpeakingMessageId(null);
      },
      onError: () => {
        setSpeakingMessageId(null);
      },
    });
  };

  const handleStopSpeaking = () => {
    stopSpeech();
    setSpeakingMessageId(null);
  };

  // Stop response generation with AbortController
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSessionId) return s;
        return {
          ...s,
          messages: s.messages.map((m) =>
            m.isStreaming
              ? {
                  ...m,
                  isStreaming: false,
                  content: m.content || "Javob to'xtatildi.",
                  preparingStep: 'done',
                }
              : m
          ),
        };
      })
    );
  };

  // Realtime Voice Call Message Handler
  const handleVoiceCallMessage = async (voiceText: string): Promise<string> => {
    if (!voiceText.trim()) return '';

    let targetSessionId = activeSessionId;
    let currentSession = activeSession;

    if (!targetSessionId || !currentSession) {
      const newSession: ChatSession = {
        id: `session_${Date.now()}`,
        title: voiceText.slice(0, 30) || 'Ovozli suhbat',
        createdAt: Date.now(),
        mode: currentMode,
        messages: [],
      };
      setSessions((prev) => [newSession, ...prev]);
      targetSessionId = newSession.id;
      currentSession = newSession;
      setActiveSessionId(targetSessionId);
    } else if (currentSession.messages.length === 0) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId ? { ...s, title: voiceText.slice(0, 30) } : s
        )
      );
    }

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: voiceText,
      timestamp: Date.now(),
      mode: currentMode,
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetSessionId ? { ...s, messages: [...s.messages, userMsg] } : s
      )
    );

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: voiceText,
          mode: 'general',
          fast: true,
          model: 'gemini-3.1-flash-lite',
          roleId: activeRoleId,
          roleSystemInstruction: getChatbotRoleMeta(activeRoleId).systemInstruction + " Tezkor va lo'nda javob qaytaring.",
          history: currentSession?.messages || [],
          attachments: [],
        }),
      });

      const parseResult = await safeParseResponse(res);
      if (!parseResult.ok || !parseResult.data) {
        throw new Error(parseResult.error || 'Server javobida xatolik yuz berdi');
      }

      const data = parseResult.data;
      const assistantMsg: Message = {
        id: `asst_${Date.now()}`,
        role: 'assistant',
        content: data.text,
        timestamp: Date.now(),
        mode: data.mode || currentMode,
        sources: data.sources || [],
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId ? { ...s, messages: [...s.messages, assistantMsg] } : s
        )
      );

      return data.text;
    } catch (err: any) {
      console.warn('Voice call message error:', err);
      const fallback = "Kechirasiz, serverdan javob olishda uzilish bo'ldi. Iltimos yana bir bor qaytaring.";
      return fallback;
    }
  };

  // UNIFIED VOICE & TEXT CHAT: Commit live voice turns directly into the shared chat session!
  const handleAddVoiceMessage = (userText: string, aiText: string, providedSessionId?: string): string => {
    if (!userText.trim() && !aiText.trim()) return activeSessionId || '';

    const targetSessionId = providedSessionId || activeSessionId;

    const uMsg: Message = {
      id: `user_voice_${Date.now()}`,
      role: 'user',
      content: userText || '🎙️ (Ovozli xabar)',
      timestamp: Date.now(),
      mode: currentMode,
    };

    const aMsg: Message = {
      id: `asst_voice_${Date.now() + 1}`,
      role: 'assistant',
      content: aiText || 'Javob berildi.',
      timestamp: Date.now() + 1,
      mode: currentMode,
      model: currentModel,
    };

    let resolvedId = targetSessionId;

    setSessions((prev) => {
      const existing = targetSessionId ? prev.find((s) => s.id === targetSessionId) : null;

      if (!existing) {
        // Create new session if none exists
        const newSessionId = targetSessionId || `session_${Date.now()}`;
        resolvedId = newSessionId;
        const newSession: ChatSession = {
          id: newSessionId,
          title: userText.slice(0, 32) || 'Ovozli suhbat',
          createdAt: Date.now(),
          mode: currentMode,
          messages: [uMsg, aMsg],
        };
        const updated = [newSession, ...prev];
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {}
        return updated;
      }

      // Existing session found: update title (if first turn) and append turns
      resolvedId = existing.id;
      const newTitle = existing.messages.length === 0 ? (userText.slice(0, 32) || existing.title) : existing.title;
      const updatedSession: ChatSession = {
        ...existing,
        title: newTitle,
        messages: [...existing.messages, uMsg, aMsg],
      };
      const updated = prev.map((s) => (s.id === existing.id ? updatedSession : s));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    if (resolvedId && resolvedId !== activeSessionId) {
      setActiveSessionId(resolvedId);
    }

    return resolvedId || '';
  };

  // UNIFIED EDITING: Update any message content in the active session and persist to storage
  const handleEditMessage = (messageId: string, newContent: string) => {
    if (!activeSessionId) return;
    setSessions((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== activeSessionId) return s;
        return {
          ...s,
          messages: s.messages.map((m) =>
            m.id === messageId ? { ...m, content: newContent } : m
          ),
        };
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // UNIFIED DELETE: Delete a message from the active session
  const handleDeleteMessage = (messageId: string) => {
    if (!activeSessionId) return;
    setSessions((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== activeSessionId) return s;
        return {
          ...s,
          messages: s.messages.filter((m) => m.id !== messageId),
        };
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Insert generated media from MediaStudioModal into the active chat session
  const handleInsertMediaToChat = (media: {
    type: 'image' | 'video' | 'music';
    url: string;
    prompt: string;
    aspectRatio?: string;
    lyrics?: string;
    model?: string;
  }) => {
    let targetSessionId = activeSessionId;
    if (!targetSessionId) {
      const fallbackTitle =
        media.type === 'video' ? 'AI Video' : media.type === 'music' ? 'AI Musiqa' : 'AI Rasm';
      const newSession: ChatSession = {
        id: `session_${Date.now()}`,
        title: media.prompt.slice(0, 30) || fallbackTitle,
        createdAt: Date.now(),
        mode: currentMode,
        messages: [],
      };
      setSessions((prev) => [newSession, ...prev]);
      targetSessionId = newSession.id;
      setActiveSessionId(targetSessionId);
    }

    const userMsg: Message = {
      id: `user_media_${Date.now()}`,
      role: 'user',
      content:
        media.type === 'video'
          ? `🎬 Video yaratish sörovi: "${media.prompt}"`
          : media.type === 'music'
          ? `🎵 Musiqa yaratish sörovi: "${media.prompt}"`
          : `🎨 Rasm yaratish/tahrirlash: "${media.prompt}"`,
      timestamp: Date.now(),
      mode: currentMode,
    };

    const asstMsg: Message = {
      id: `asst_media_${Date.now() + 1}`,
      role: 'assistant',
      content:
        media.type === 'video'
          ? `Mana, siz söragan video tayyorlandi! Mavzu: **${media.prompt}**`
          : media.type === 'music'
          ? `Mana, siz söragan musiqa trekki tayyorlandi! Mavzu: **${media.prompt}**`
          : `Mana, siz söragan tasvir tayyorlandi! Mavzu: **${media.prompt}**`,
      timestamp: Date.now() + 1,
      mode: currentMode,
      generatedImage: media.type === 'image' ? {
        url: media.url,
        prompt: media.prompt,
        aspectRatio: media.aspectRatio,
      } : undefined,
      generatedVideo: media.type === 'video' ? {
        url: media.url,
        prompt: media.prompt,
        aspectRatio: media.aspectRatio,
      } : undefined,
      generatedMusic: media.type === 'music' ? {
        url: media.url,
        prompt: media.prompt,
        lyrics: media.lyrics,
        model: media.model,
      } : undefined,
    };

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== targetSessionId) return s;
        return {
          ...s,
          title: s.messages.length === 0 ? (media.prompt.slice(0, 30) || s.title) : s.title,
          messages: [...s.messages, userMsg, asstMsg],
        };
      })
    );
  };

  // Send message
  const handleSendMessage = async (
    content: string,
    attachments: FileAttachment[] = [],
    overridePlugin?: PlayMarketPluginApp,
    overrideMode?: AIMode
  ) => {
    if ((!content && attachments.length === 0) || isLoading) return;
    const effectiveActivePlugin = overridePlugin || activePlugin;
    const effectiveMode = overrideMode || currentMode;

    // AUTH GATE CHECK:
    // If user is guest and trying to use pro features without an explicitly connected plugin,
    // show login/registration prompt immediately!
    const isProMode = effectiveMode !== 'general' && effectiveMode !== 'maps_grounding' && !effectiveActivePlugin;
    if (isProMode && !currentUser) {
      const modeNames: Record<string, string> = {
        computer_use: "Computer & Phone Use avtonom agenti",
        agent: "Avtonom AI-Agent ekotizimi",
        deep_search: "Deep Search & Moliya tahlili",
        code: "Xatosiz Kod Studiyasi",
        data_analysis: "Data Analitika",
        video_search: "Video Qidiruv",
        web_search: "Jonli Veb Qidiruv",
        maps_grounding: "Xarita & Joylashuv Qidiruvi",
      };
      openAuthWithFeature(modeNames[effectiveMode] || "Ushbu ilg'or imkoniyat");
      return;
    }

    let targetSessionId = activeSessionId;
    let currentSession = activeSession;
    const shouldAutoGenerateTitle =
      !currentSession ||
      (currentSession.messages.length === 0 &&
        (!currentSession.title || currentSession.title === 'Yangi suhbat'));

    // Create session if none exists
    if (!targetSessionId || !currentSession) {
      const initialTitle =
        content.slice(0, 30) ||
        (attachments[0]?.name ? `Fayl: ${attachments[0].name.slice(0, 22)}` : 'Yangi suhbat');

      const newSession: ChatSession = {
        id: `session_${Date.now()}`,
        title: initialTitle,
        createdAt: Date.now(),
        mode: currentMode,
        messages: [],
      };
      setSessions((prev) => [newSession, ...prev]);
      targetSessionId = newSession.id;
      currentSession = newSession;
      setActiveSessionId(targetSessionId);
    } else if (shouldAutoGenerateTitle && (content || attachments.length > 0)) {
      // Temporary placeholder until AI generates concise conversation topic
      const sessionTitle =
        content.slice(0, 30) ||
        (attachments[0]?.name ? `Fayl: ${attachments[0].name.slice(0, 22)}` : 'Yangi suhbat');
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId ? { ...s, title: sessionTitle } : s
        )
      );
    }

    // Check subscription plan limits (free, pro, plus, vip)
    const userPlanKey = (currentUser?.plan || 'free') as 'free' | 'pro' | 'plus' | 'vip';
    const planLimitsMap: Record<string, { daily: number; maxChars: number; name: string }> = {
      free: { daily: 10, maxChars: 500, name: 'Free' },
      pro: { daily: 50, maxChars: 1500, name: 'Pro' },
      plus: { daily: 150, maxChars: 3000, name: 'Plus' },
      vip: { daily: 500, maxChars: 6000, name: 'VIP' },
    };
    const currentPlanConfig = planLimitsMap[userPlanKey] || planLimitsMap.free;
    const messagesToday = currentUser?.messagesToday || 0;

    // Daily rate limit exceeded check
    if (messagesToday >= currentPlanConfig.daily) {
      const userMsg: Message = {
        id: `user_${Date.now()}`,
        role: 'user',
        content,
        timestamp: Date.now(),
        mode: currentMode,
        attachments,
      };

      const limitMsg: Message = {
        id: `asst_limit_${Date.now() + 1}`,
        role: 'assistant',
        content: `Bugungi limit tugadi, tarifni oshiring`,
        timestamp: Date.now() + 1,
        mode: currentMode,
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, messages: [...s.messages, userMsg, limitMsg] }
            : s
        )
      );
      setIsPricingModalOpen(true);
      return;
    }

    // Message max characters exceeded check
    if (content.trim().length > currentPlanConfig.maxChars) {
      const userMsg: Message = {
        id: `user_${Date.now()}`,
        role: 'user',
        content,
        timestamp: Date.now(),
        mode: currentMode,
        attachments,
      };

      const charLimitMsg: Message = {
        id: `asst_limit_${Date.now() + 1}`,
        role: 'assistant',
        content: `Xabar uzunligi ${currentPlanConfig.name} tarifi uchun belgilangan limitdan oshib ketdi (${content.trim().length}/${currentPlanConfig.maxChars} belgi). Iltimos, xabarni qisqartiring yoki tarifni oshiring.`,
        timestamp: Date.now() + 1,
        mode: currentMode,
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, messages: [...s.messages, userMsg, charLimitMsg] }
            : s
        )
      );
      setIsPricingModalOpen(true);
      return;
    }

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
      mode: currentMode,
      attachments,
    };

    // Append user message immediately
    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetSessionId ? { ...s, messages: [...s.messages, userMsg] } : s
      )
    );

    lastRequestRef.current = { content, attachments };
    setIsLoading(true);

    try {
      // If autonomous agent mode is selected, run autonomous Think-Act-Observe ReAct loop
      if (currentMode === 'agent') {
        const asstId = `asst_${Date.now()}`;
        const taskId = `task_${Date.now()}`;

        // Initial agent message showing real-time initialization
        const initialAgentResult: AgentExecutionResult = {
          taskId,
          goal: content,
          status: 'in_progress',
          steps: [
            {
              id: `step_init`,
              title: "1-bosqich: Topshiriq qabul qilindi va tahlil qilinmoqda",
              status: 'in_progress',
              actionType: 'plan',
              detail: "Orbi AI avtonom 'Think-Act-Observe' siklini ishga tushirdi...",
              thought: "Topshiriq chuqur o'rganilmoqda va eng maqbul vositalar tanlanmoqda.",
              timestamp: Date.now(),
            },
          ],
          summary: "Agent avtonom tarzda vositalarni tanlab, topshiriqni bajarmoqda...",
          artifacts: [],
        };

        const initialAssistantMsg: Message = {
          id: asstId,
          role: 'assistant',
          content: `🤖 **Orbi Autonomous AI Agent:** Topshiriq qabul qilindi.\n\n> *"${content}"*\n\n🧠 *ReAct 'Think-Act-Observe' jarayoni boshlanmoqda...*`,
          timestamp: Date.now(),
          mode: 'agent',
          model: currentModel,
          agentResult: initialAgentResult,
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? { ...s, model: currentModel, messages: [...s.messages, initialAssistantMsg] }
              : s
          )
        );

        // Memory context loader
        const activeMemoriesList = (() => {
          if (appSettings.memoryEnabled === false) return [];
          try {
            const raw = localStorage.getItem('orbi_user_memory_v1');
            if (!raw) return [];
            const list = JSON.parse(raw);
            return Array.isArray(list) ? list.filter((m: any) => m.isActive) : [];
          } catch {
            return [];
          }
        })();

        const MAX_TURNS = 5;
        const previousSteps: Array<{
          stepNumber: number;
          thought: string;
          tool: string;
          toolInput: any;
          observation?: any;
        }> = [];
        const accumulatedArtifacts: AgentArtifact[] = [];

        let finalSummary = '';

        for (let turn = 1; turn <= MAX_TURNS; turn++) {
          try {
            const stepRes = await fetch('/api/agent/react-step', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                goal: content,
                stepNumber: turn,
                previousSteps,
                activeMemories: activeMemoriesList,
                autoExecute: true,
              }),
            });

            const stepData = await stepRes.json();
            if (!stepData || !stepData.success) {
              throw new Error(stepData?.error || "Qadamni bajarishda nosozlik");
            }

            const { thought, tool, toolInput, explanation, observation } = stepData;

            // If an artifact was generated
            if (tool === 'write_artifact' && toolInput) {
              accumulatedArtifacts.push({
                id: `art_${Date.now()}_${turn}`,
                type: toolInput.type || 'code',
                title: toolInput.fileName || 'Ishchi Artefakt',
                fileName: toolInput.fileName || 'solution.ts',
                content: toolInput.content || '',
              });
            }

            // Map current step into AgentStep interface
            const currentStepTitle =
              tool === 'finish'
                ? `Yakuniy javob: Topshiriq muvaffaqiyatli bajarildi`
                : `${turn}-qadam: [${tool.toUpperCase()}] ${explanation || tool}`;

            const executedStep: AgentStep = {
              id: `step_${turn}`,
              title: currentStepTitle,
              status: 'completed',
              actionType: tool === 'finish' ? 'output' : 'tool_call',
              detail: explanation || thought,
              thought,
              tool,
              toolInput,
              observation,
              timestamp: Date.now(),
            };

            previousSteps.push({
              stepNumber: turn,
              thought,
              tool,
              toolInput,
              observation,
            });

            // Live UI update for each turn without human intervention
            setSessions((prev) =>
              prev.map((s) => {
                if (s.id !== targetSessionId) return s;
                return {
                  ...s,
                  messages: s.messages.map((m) => {
                    if (m.id !== asstId) return m;
                    const existing = m.agentResult?.steps || [];
                    const filtered = existing.filter((st) => st.id !== 'step_init');
                    return {
                      ...m,
                      agentResult: {
                        taskId,
                        goal: content,
                        status: tool === 'finish' ? 'completed' : 'in_progress',
                        steps: [...filtered, executedStep],
                        summary: tool === 'finish' ? (toolInput?.answer || "Topshiriq to'liq yakunlandi") : `Agent ${turn}-qadamda (${tool}) vositasini muvaffaqiyatli bajardi...`,
                        artifacts: accumulatedArtifacts,
                      },
                    };
                  }),
                };
              })
            );

            // If the model reached finish, conclude the loop
            if (tool === 'finish') {
              finalSummary = toolInput?.answer || thought || "Topshiriq to'liq bajarildi.";
              setSessions((prev) =>
                prev.map((s) => {
                  if (s.id !== targetSessionId) return s;
                  return {
                    ...s,
                    messages: s.messages.map((m) => {
                      if (m.id !== asstId) return m;
                      return {
                        ...m,
                        content: `### 🤖 Orbi Autonomous AI Agent Topshiriqni Muvaffaqiyatli Yakunladi:\n\n${finalSummary}`,
                        agentResult: {
                          ...m.agentResult!,
                          status: 'completed',
                          summary: finalSummary.slice(0, 200),
                        },
                      };
                    }),
                  };
                })
              );

              if (voiceOutputEnabled && finalSummary) {
                handleSpeak(finalSummary.slice(0, 300), asstId);
              }
              setIsLoading(false);
              return;
            }

            // Small natural delay so user can visually observe the execution transition
            await new Promise((r) => setTimeout(r, 600));
          } catch (turnErr: any) {
            console.warn("Agent loop turn error:", turnErr);
            break;
          }
        }

        // If loop finished all MAX_TURNS without explicit finish tool call
        if (!finalSummary) {
          finalSummary = "Topshiriq barcha atomar vositalar orqali tahlil qilindi va yakuniy natijalar shakllantirildi.";
          setSessions((prev) =>
            prev.map((s) => {
              if (s.id !== targetSessionId) return s;
              return {
                ...s,
                messages: s.messages.map((m) => {
                  if (m.id !== asstId) return m;
                  return {
                    ...m,
                    content: `### 🤖 Orbi Autonomous AI Agent:\n\n${finalSummary}`,
                    agentResult: {
                      ...m.agentResult!,
                      status: 'completed',
                      summary: finalSummary,
                    },
                  };
                }),
              };
            })
          );
        }

        setIsLoading(false);
        return;
      }

      // Find most recent image in current attachments or conversation history for seamless editing / MP4 animation
      const currentImgAtt = attachments.find((a) => a.data && (a.type?.startsWith('image/') || a.mimeType?.startsWith('image/')));
      let lastSessionImage: string | null = currentImgAtt?.data
        ? (currentImgAtt.data.includes(';base64,')
            ? currentImgAtt.data
            : `data:${currentImgAtt.mimeType || currentImgAtt.type || 'image/png'};base64,${currentImgAtt.data}`)
        : null;

      if (!lastSessionImage && currentSession?.messages?.length) {
        for (let i = currentSession.messages.length - 1; i >= 0; i--) {
          const prevMsg = currentSession.messages[i];
          if (prevMsg.generatedImage?.url) {
            lastSessionImage = prevMsg.generatedImage.url;
            break;
          }
          const prevAtt = prevMsg.attachments?.find((a) => a.data && (a.type?.startsWith('image/') || a.mimeType?.startsWith('image/')));
          if (prevAtt?.data) {
            lastSessionImage = prevAtt.data.includes(';base64,')
              ? prevAtt.data
              : `data:${prevAtt.mimeType || prevAtt.type || 'image/png'};base64,${prevAtt.data}`;
            break;
          }
        }
      }

      // 1. Direct MP4 Video Generation detection in chat (check Video first so "rasmni video qil" runs Video)
      const trimmedLower = content.trim().toLowerCase();
      const isCapabilityOrNegation =
        !lastSessionImage &&
        /(olmay|olmas|olasanmi\??$|olasizmi\??$|mumkinmi\??$|\bcan\s+you\s+(draw|create|generate|make)\b)/i.test(trimmedLower);
      const isVideoCommand = /^\/(video|vedeo|vidyo|clip|mp4)\s+/i.test(content.trim());
      const isVideoPhrase =
        !isCapabilityOrNegation &&
        (/(video|vedeo|vidyo|mp4|rolik|klip|animatsiya).*(yasa|yarat|tayyorla|generatsiy|qil|ber|aylantir|chiqar|ol)|(yasa|yarat|tayyorla|generatsiy|qil).*(video|vedeo|vidyo|mp4|rolik)|\b(generate|create|make)\s+(a\s+)?(mp4\s+)?video\b|видео\s*(создай|сделай|сгенерируй)|создай\s*видео/i.test(trimmedLower) ||
          (Boolean(lastSessionImage) && /(video qil|vedeo qil|mp4 qil|jonlantir|animatsiya)/i.test(trimmedLower)));

      if (isVideoCommand || isVideoPhrase) {
        const cleanPrompt = content
          .replace(/^\/(video|vedeo|vidyo|clip|mp4)\s+/i, '')
          .trim() || content;

        try {
          const videoRes = await fetch('/api/generate-video', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: cleanPrompt,
              sourceImage: lastSessionImage,
              aspectRatio: '16:9',
            }),
          });
          const rawVidText = await videoRes.text();
          const vidData = rawVidText ? JSON.parse(rawVidText) : {};
          if (vidData.success && vidData.videoUrl) {
            const vidFreeNote = vidData.isFreeTierEngine
              ? `\n\n> _Eslatma: Bepul Orbi Video Studio rejimi orqali AI sahna + dinamik harakatli MP4 video tayyorlandi. Haqiqiy bulutli HD video uçun **Sozlamalar > Secrets** bölimida pullik API kalit talab qilinadi._`
              : '';
            const assistantMsg: Message = {
              id: `asst_${Date.now()}`,
              role: 'assistant',
              content: `🎬 **Orbi AI MP4 Video Studiyasi:** Siz söragan MP4 video tayyorlandi!\n\n> *“${cleanPrompt}”*${vidFreeNote}`,
              timestamp: Date.now(),
              mode: currentMode,
              generatedVideo: {
                url: vidData.videoUrl,
                prompt: cleanPrompt,
                aspectRatio: vidData.aspectRatio || '16:9',
              },
            };
            setSessions((prev) =>
              prev.map((s) =>
                s.id === targetSessionId
                  ? { ...s, messages: [...s.messages, assistantMsg] }
                  : s
              )
            );
            if (!currentSession || currentSession.messages.length === 0 || currentSession.title === 'Yangi suhbat') {
              generateAndApplySessionTitle(targetSessionId, cleanPrompt, assistantMsg.content, detectedLang);
            }
            setIsLoading(false);
            return;
          }
        } catch (vidErr) {
          console.warn("Direct video generation error in chat:", vidErr);
        }
      }

      // 2. Direct Image Generation / Editing detection in chat
      const isImgCommand = /^\/(image|draw|img|edit)\s+/i.test(content.trim());
      const isImgPhrase =
        !isCapabilityOrNegation &&
        (/(rasm|tasvir|surat|foto|fon).*(chiz|yasa|yarat|tayyorla|generatsiy|qil|ber|tahrirla|özgartir|o'zgartir|öchir|o'chir|qo'sh|qöş|bo'ya|böy)|(chiz|yasa|yarat|tahrirla|özgartir|o'zgartir).*(rasm|tasvir|surat|foto)|\b(generate|create|draw|edit|modify)\s+(an?\s+)?image\b|нарисуй|сгенерируй\s*(картинку|фото)/i.test(trimmedLower) ||
          (Boolean(lastSessionImage) && /(tahrirla|o'zgartir|özgartir|fonini|olib tashla|qo'sh|qöş|yaxshila|edit|remix|rangini|xuddi shunga|shunaqa rasm)/i.test(trimmedLower)));

      if (isImgCommand || isImgPhrase) {
        const cleanPrompt = content
          .replace(/^\/(image|draw|img|edit)\s+/i, '')
          .trim() || content;

        try {
          const imageRes = await fetch('/api/generate-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: cleanPrompt,
              sourceImage: lastSessionImage,
              aspectRatio: '1:1',
            }),
          });
          const rawImgText = await imageRes.text();
          const imgData = rawImgText ? JSON.parse(rawImgText) : {};
          if (imgData.success && imgData.imageUrl) {
            const imgFreeNote = imgData.isFreeTierEngine
              ? `\n\n> _Eslatma: Bepul Orbi Vektor/Illyustratsiya rejimida sörovingizga mos sahna chizildi. Haqiqiy fotorealistik rasm yaratish uçun **Sozlamalar > Secrets** bölimida pullik API kalit kerak._`
              : '';
            const assistantMsg: Message = {
              id: `asst_${Date.now()}`,
              role: 'assistant',
              content: (lastSessionImage
                ? `🎨 **Orbi AI Rasm Muharriri:** Rasm sörovingiz asosida tahrirlandi!\n\n> *“${cleanPrompt}”*`
                : `🎨 **Orbi AI Rasm Studiyasi:** Siz söragan tasvir tayyorlandi!\n\n> *“${cleanPrompt}”*`) + imgFreeNote,
              timestamp: Date.now(),
              mode: currentMode,
              generatedImage: {
                url: imgData.imageUrl,
                prompt: cleanPrompt,
                aspectRatio: imgData.aspectRatio || '1:1',
              },
            };
            setSessions((prev) =>
              prev.map((s) =>
                s.id === targetSessionId
                  ? { ...s, messages: [...s.messages, assistantMsg] }
                  : s
              )
            );
            if (!currentSession || currentSession.messages.length === 0 || currentSession.title === 'Yangi suhbat') {
              generateAndApplySessionTitle(targetSessionId, cleanPrompt, assistantMsg.content, detectedLang);
            }
            setIsLoading(false);
            return;
          }
        } catch (imgErr) {
          console.warn("Direct image generation error in chat:", imgErr);
        }
      }

      let res: Response | null = null;
      let lastFetchError: any = null;

      // Sanitize history payload so multi-turn memory stays complete without bloating request size with old base64 media
      const sanitizedHistoryForApi = (currentSession?.messages || []).slice(-30).map((m, idx, arr) => {
        const isRecentTurn = idx >= arr.length - 3;
        return {
          role: m.role,
          content: m.content,
          isError: m.isError,
          generatedImage: m.generatedImage ? { prompt: m.generatedImage.prompt } : undefined,
          generatedVideo: m.generatedVideo ? { prompt: m.generatedVideo.prompt } : undefined,
          attachments: m.attachments?.map((att) => ({
            name: att.name,
            type: att.type,
            mimeType: att.mimeType,
            text: att.text,
            data: isRecentTurn ? att.data : undefined,
          })),
        };
      });

      // Capture optional geolocation quickly for Google Maps Grounding queries
      let userLocation: { latitude: number; longitude: number } | undefined;
      if (effectiveMode === 'maps_grounding' && typeof navigator !== 'undefined' && navigator.geolocation) {
        userLocation = await new Promise<{ latitude: number; longitude: number } | undefined>((resolve) => {
          const timeoutId = setTimeout(() => resolve(undefined), 2500);
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              clearTimeout(timeoutId);
              resolve({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              });
            },
            () => {
              clearTimeout(timeoutId);
              resolve(undefined);
            },
            { maximumAge: 60000, timeout: 2200 }
          );
        });
      }

      // Auto-retry once with minimal delay for transient network glitches
      const enableStream = true;
      const abortCtrl = new AbortController();
      abortControllerRef.current = abortCtrl;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const workspaceToken = getWorkspaceAccessToken();
          const chatHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
          };
          if (workspaceToken) {
            chatHeaders.Authorization = `Bearer ${workspaceToken}`;
          }

          res = await fetch('/api/chat', {
            method: 'POST',
            signal: abortCtrl.signal,
            headers: chatHeaders,
            body: JSON.stringify({
              message: content,
              stream: enableStream,
              mode: effectiveMode,
              userLocation,
              model: currentModel === 'gemini-3.8-live' ? 'gemini-4-hydrogen' : currentModel,
              roleId: activeRoleId,
              roleSystemInstruction: getChatbotRoleMeta(activeRoleId).systemInstruction,
              dialect: activeDialect,
              detectEmotion: true,
              history: sanitizedHistoryForApi,
              attachments,
              lastImage: lastSessionImage,
              language: appSettings.language,
              tone: appSettings.tone,
              responseLength: appSettings.responseLength,
              preferredCodeLang: appSettings.preferredCodeLang,
              memoryEnabled: appSettings.memoryEnabled,
              connectedPlugins: connectedPlugins.map((p) => ({
                id: p.id,
                name: p.name,
                packageName: p.packageName,
                category: p.category,
                websiteUrl: p.websiteUrl,
                connectionMode: p.connectionMode,
                config: p.config,
                account: p.account
                  ? {
                      identifier: p.account.identifier,
                      authType: p.account.authType,
                    }
                  : undefined,
                hasTelegramBot: Boolean(p.config?.telegramBotToken && p.config?.telegramChatId),
                hasWebhook: Boolean(p.config?.webhookUrl),
                whatsappPhone: p.config?.whatsappPhone,
                emailTo: p.config?.emailTo,
              })),
              activePlugin: effectiveActivePlugin
                ? {
                    id: effectiveActivePlugin.id,
                    name: effectiveActivePlugin.name,
                    packageName: effectiveActivePlugin.packageName,
                    websiteUrl: effectiveActivePlugin.websiteUrl,
                    connectionMode: effectiveActivePlugin.connectionMode,
                    config: effectiveActivePlugin.config,
                    account: effectiveActivePlugin.account
                      ? {
                          identifier: effectiveActivePlugin.account.identifier,
                          authType: effectiveActivePlugin.account.authType,
                        }
                      : undefined,
                  }
                : null,
              userType: currentUser ? 'registered' : 'guest',
              userId: currentUser?.id,
              userEmail: currentUser?.email,
              userDisplayName: currentUser?.name,
              visitorId: (() => {
                try { return localStorage.getItem('orbi_visitor_uuid') || ''; } catch { return ''; }
              })(),
              activeMemories: (() => {
                if (appSettings.memoryEnabled === false) return [];
                try {
                  const raw = localStorage.getItem('orbi_user_memory_v1');
                  if (!raw) return [];
                  const list = JSON.parse(raw);
                  return Array.isArray(list) ? list.filter((m: any) => m.isActive) : [];
                } catch {
                  return [];
                }
              })(),
            }),
          });

          if (res.status === 403) {
            const errData = await res.json().catch(() => ({}));
            const limitText = errData.error || "Bugungi limit tugadi, tarifni oshiring";
            const asstMsg: Message = {
              id: `asst_limit_err_${Date.now()}`,
              role: 'assistant',
              content: `⚠️ **${limitText}**`,
              timestamp: Date.now(),
              mode: currentMode,
            };
            setSessions((prev) =>
              prev.map((s) =>
                s.id === targetSessionId
                  ? { ...s, messages: [...s.messages, asstMsg] }
                  : s
              )
            );
            setIsPricingModalOpen(true);
            setIsLoading(false);
            return;
          }

          if (res.ok) break;

          // If temporary 502/503/504 status, brief 200ms wait before single fast retry
          if (attempt === 0 && (res.status === 502 || res.status === 503 || res.status === 504)) {
            await new Promise((r) => setTimeout(r, 200));
            continue;
          }
        } catch (fetchErr: any) {
          if (fetchErr?.name === 'AbortError') {
            setIsLoading(false);
            abortControllerRef.current = null;
            return;
          }
          lastFetchError = fetchErr;
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 200));
            continue;
          }
          throw fetchErr;
        }
      }

      if (!res) {
        throw new Error("Server bilan aloqa bog'lanmadi. Iltimos qaytadan urinib ko'ring.");
      }

      const contentType = res.headers.get('content-type') || '';

      // High-speed Token Streaming Handler
      if (contentType.includes('text/event-stream') && res.body) {
        const streamStartTime = Date.now();
        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let accumulatedText = '';
        let accumulatedThoughts = '';
        let streamMeta: any = null;
        let activeCognitiveTrace = {
          elapsedSeconds: 1,
          statusText: 'Tahlil jarayoni',
          isCompleted: false,
          fetchedSource: undefined,
          steps: [
            { id: 's1', type: 'search' as const, title: 'Savol tahlil qilinmoqda...', duration: 1 },
            { id: 's2', type: 'fetch' as const, title: 'Bilimlar bazasi va parametrlar yuklanmoqda', detail: 'Faktik parametrlar va ilmiy manbalar sintez qilinmoqda' },
            { id: 's3', type: 'verify' as const, title: 'Mantiq va xulosalar tekshirilmoqda...' },
          ],
        };
        const asstId = `asst_${Date.now()}`;

        // Create initial assistant message showing 3 yellow dots and authentic steps
        const initialAssistantMsg: Message = {
          id: asstId,
          role: 'assistant',
          content: '',
          timestamp: Date.now(),
          mode: currentMode,
          model: currentModel,
          isStreaming: true,
          preparingStep: 'analyzing',
          hasSearch: currentMode === 'web_search' || currentMode === 'deep_search',
          cognitiveTrace: activeCognitiveTrace,
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? { ...s, messages: [...s.messages, initialAssistantMsg] }
              : s
          )
        );

        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data: ')) continue;
            try {
              const payload = JSON.parse(trimmed.slice(6));

              // If server sent error: stop dots and display error message in Uzbek
              if (payload.error) {
                setSessions((prev) =>
                  prev.map((s) =>
                    s.id === targetSessionId
                      ? {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === asstId
                              ? {
                                  ...m,
                                  isError: true,
                                  content: payload.error,
                                  isStreaming: false,
                                  preparingStep: 'done',
                                }
                              : m
                          ),
                        }
                      : s
                  )
                );
                setIsLoading(false);
                abortControllerRef.current = null;
                return;
              }

              // Dynamic real steps (analyzing, searching, writing)
              if (payload.type === 'step') {
                setSessions((prev) =>
                  prev.map((s) =>
                    s.id === targetSessionId
                      ? {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === asstId
                              ? {
                                  ...m,
                                  preparingStep: payload.step,
                                  hasSearch: payload.hasSearch ?? m.hasSearch,
                                  searchQuery: payload.query ?? m.searchQuery,
                                }
                              : m
                          ),
                        }
                      : s
                  )
                );
              }

              // Collapsible "Orbi o'ylamoqda" thinking chunks
              if (payload.type === 'thought' && payload.chunk) {
                accumulatedThoughts += payload.chunk;
                setSessions((prev) =>
                  prev.map((s) =>
                    s.id === targetSessionId
                      ? {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === asstId
                              ? {
                                  ...m,
                                  thoughts: accumulatedThoughts,
                                }
                              : m
                          ),
                        }
                      : s
                  )
                );
              }

              // Cognitive Trace updates
              if (payload.cognitiveTrace) {
                activeCognitiveTrace = payload.cognitiveTrace;
                setSessions((prev) =>
                  prev.map((s) =>
                    s.id === targetSessionId
                      ? {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === asstId ? { ...m, cognitiveTrace: payload.cognitiveTrace } : m
                          ),
                        }
                      : s
                  )
                );
              }

              // Text chunks (first character arrives -> dots disappear)
              if (payload.chunk) {
                accumulatedText += payload.chunk;
                setSessions((prev) =>
                  prev.map((s) =>
                    s.id === targetSessionId
                      ? {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === asstId
                              ? {
                                  ...m,
                                  content: accumulatedText,
                                  preparingStep: 'writing',
                                }
                              : m
                          ),
                        }
                      : s
                  )
                );
              }

              if (payload.done) {
                streamMeta = payload;
                if (payload.userUsage) {
                  const usage = payload.userUsage;
                  setCurrentUser((prev) => {
                    if (!prev) return null;
                    const updated = {
                      ...prev,
                      plan: usage.plan,
                      messagesToday: usage.messagesToday,
                    };
                    try {
                      localStorage.setItem('orbi_user_account', JSON.stringify(updated));
                    } catch {}
                    return updated;
                  });
                }
              }
            } catch {}
          }
        }

        // Finalize completed streaming message with elapsed duration
        const streamDuration = Math.max(1, Math.round((Date.now() - streamStartTime) / 1000));
        const finalTrace = streamMeta?.cognitiveTrace || {
          elapsedSeconds: streamDuration,
          statusText: 'Tahlil jarayoni',
          isCompleted: true,
          fetchedSource: undefined,
          steps: [
            { id: 's1', type: 'search', title: 'Savol tahlili chuqur o\'rganildi', duration: 1 },
            { id: 's2', type: 'fetch', title: 'Bilimlar bazasi va parametrlar yuklandi', detail: 'Faktik parametrlar solishtirildi', duration: Math.max(1, Math.floor(streamDuration * 0.4)) },
            { id: 's3', type: 'verify', title: 'Mantiq va ilmiy aniqlik tasdiqlandi', detail: 'Mukammal javob shakllantirildi', duration: Math.max(1, Math.floor(streamDuration * 0.4)) },
          ],
        };

        const finalText = accumulatedText || streamMeta?.text || "Javob hosil qilindi.";
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === asstId
                      ? {
                          ...m,
                          content: finalText,
                          isStreaming: false,
                          preparingStep: 'done',
                          thoughts: streamMeta?.thoughts || accumulatedThoughts || undefined,
                          emotion: streamMeta?.emotion,
                          dialect: streamMeta?.dialect || activeDialect,
                          model: currentModel,
                          cognitiveTrace: finalTrace,
                          computerExecution: streamMeta?.computerExecution || m.computerExecution,
                          pluginExecution: streamMeta?.pluginExecution || m.pluginExecution,
                          agentResult: streamMeta?.agentResult || m.agentResult,
                          deepSearchResults: streamMeta?.deepSearchResults || m.deepSearchResults,
                          sources: streamMeta?.sources || m.sources,
                          mapsSources: streamMeta?.mapsSources || m.mapsSources,
                          websiteInspection: streamMeta?.websiteInspection || m.websiteInspection,
                          generatedImage: streamMeta?.generatedImage || m.generatedImage,
                          generatedVideo: streamMeta?.generatedVideo || m.generatedVideo,
                        }
                      : m
                  ),
                }
              : s
          )
        );

        setIsLoading(false);
        abortControllerRef.current = null;

        extractAndSaveAutoMemory([
          ...sanitizedHistoryForApi.slice(-4).map((m) => ({ role: m.role, content: String(m.content || '') })),
          { role: 'user', content },
          { role: 'assistant', content: finalText },
        ]);

        if (shouldAutoGenerateTitle) {
          generateAndApplySessionTitle(
            targetSessionId,
            content || attachments[0]?.name || '',
            finalText,
            detectedLang
          );
        }

        if (voiceOutputEnabled && finalText && !isVoiceCallModalOpen) {
          handleSpeak(finalText, asstId);
        }
        return;
      }

      const parseResult = await safeParseResponse(res);
      if (!parseResult.ok || !parseResult.data) {
        throw new Error(parseResult.error || 'Server javobida xatolik yuz berdi.');
      }

      const data = parseResult.data;

      if (data.userUsage) {
        const usage = data.userUsage;
        setCurrentUser((prev) => {
          if (!prev) return null;
          const updated = {
            ...prev,
            plan: usage.plan,
            messagesToday: usage.messagesToday,
          };
          try {
            localStorage.setItem('orbi_user_account', JSON.stringify(updated));
          } catch {}
          return updated;
        });
      }

      const assistantMsg: Message = {
        id: `asst_${Date.now()}`,
        role: 'assistant',
        content: data.text,
        timestamp: Date.now(),
        mode: data.mode || currentMode,
        model: currentModel,
        sources: data.sources || [],
        mapsSources: data.mapsSources || [],
        emotion: data.emotion,
        dialect: data.dialect || activeDialect,
        agentResult: data.agentResult,
        computerExecution: data.computerExecution,
        pluginExecution: data.pluginExecution,
        deepSearchResults: data.deepSearchResults,
        cognitiveTrace: data.cognitiveTrace,
        websiteInspection: data.websiteInspection,
        generatedImage: data.generatedImage,
        generatedVideo: data.generatedVideo,
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== targetSessionId) return s;
          const updatedMessages = s.messages.map((m) =>
            m.id === userMsg.id && data.emotion ? { ...m, emotion: data.emotion } : m
          );
          return {
            ...s,
            model: currentModel,
            messages: [...updatedMessages, assistantMsg],
          };
        })
      );

      extractAndSaveAutoMemory([
        ...sanitizedHistoryForApi.slice(-4).map((m) => ({ role: m.role, content: String(m.content || '') })),
        { role: 'user', content },
        { role: 'assistant', content: String(data.text || '') },
      ]);

      if (shouldAutoGenerateTitle) {
        generateAndApplySessionTitle(
          targetSessionId,
          content || attachments[0]?.name || '',
          String(data.text || ''),
          detectedLang
        );
      }

      // If voice output is enabled globally, speak response automatically (only if voice call modal is not open)
      if (voiceOutputEnabled && !isVoiceCallModalOpen) {
        handleSpeak(data.text, assistantMsg.id);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setIsLoading(false);
        abortControllerRef.current = null;
        return;
      }
      console.warn("Primary chat attempt failed, activating AI Auto-Repair...", err);

      // AI Client-Side Auto-Healer: Attempt to automatically repair and recover before showing any error
      try {
        const fixRes = await fetch('/api/auto-fix', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            errorMessage: err?.message || 'Tarmoq yoki server xatoligi',
            userPrompt: content,
          }),
        });

        const fixParse = await safeParseResponse(fixRes);
        if (fixParse.ok && fixParse.data?.text) {
          const fixedMsg: Message = {
            id: `asst_${Date.now()}`,
            role: 'assistant',
            content: fixParse.data.text,
            timestamp: Date.now(),
            mode: currentMode,
            isAutoFixed: true,
          };

          setSessions((prev) =>
            prev.map((s) =>
              s.id === targetSessionId
                ? { ...s, messages: [...s.messages, fixedMsg] }
                : s
            )
          );
          return; // Error successfully self-healed and prevented from showing to user!
        }
      } catch (_autoFixFatal) {
        // Fall back to displaying manageable error message with Auto-Fix button
      }

      let errMsg = err?.message || "So'rovni bajarishda muammo yuz berdi. Iltimos qaytadan urinib ko'ring.";
      if (
        errMsg === 'Failed to fetch' ||
        errMsg.toLowerCase().includes('failed to fetch') ||
        errMsg.toLowerCase().includes('networkerror')
      ) {
        errMsg = "⚠️ Server bilan aloqa uzilishi (Failed to fetch). AI yordamida avtomatik tuzatish uchun pastdagi 'AI bilan avtomatik tuzatish' tugmasini bosing.";
      }

      const isTransient =
        errMsg.includes('503') ||
        errMsg.includes('429') ||
        errMsg.includes('Failed to fetch') ||
        errMsg.includes('yuklanish') ||
        errMsg.includes('demand') ||
        errMsg.includes('aloqa uzilishi');

      const errorMsg: Message = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: errMsg,
        timestamp: Date.now(),
        mode: currentMode,
        isError: true,
        isQuotaExceeded: isTransient,
      };

      setCapturedErrors((prev) => [
        {
          id: `chat_err_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
          source: 'chat',
          message: errMsg.slice(0, 120),
          status: 'pending',
        },
        ...prev.slice(0, 19),
      ]);

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, messages: [...s.messages, errorMsg] }
            : s
        )
      );
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  // Dedicated Auto-Fix Handler for user-triggered error resolution
  const handleAutoFix = async (failedMsgId: string, errorContent: string) => {
    const currentSession = sessions.find((s) => s.id === activeSessionId);
    if (!currentSession) return;

    const msgIndex = currentSession.messages.findIndex((m) => m.id === failedMsgId);
    const precedingUserMsg = currentSession.messages
      .slice(0, msgIndex)
      .reverse()
      .find((m) => m.role === 'user');

    const userPrompt = precedingUserMsg?.content || lastRequestRef.current?.content || "Mening oxirgi savolim";

    try {
      const res = await fetch('/api/auto-fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorMessage: errorContent,
          userPrompt,
        }),
      });

      const parseResult = await safeParseResponse(res);
      if (!parseResult.ok || !parseResult.data) {
        throw new Error(parseResult.error || "Auto-fix server nosozligi");
      }

      const data = parseResult.data;

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === failedMsgId
                    ? {
                        ...m,
                        content: data.text,
                        isError: false,
                        isQuotaExceeded: false,
                        isAutoFixed: true,
                      }
                    : m
                ),
              }
            : s
        )
      );
    } catch (_fixErr) {
      if (lastRequestRef.current) {
        handleSendMessage(
          lastRequestRef.current.content,
          lastRequestRef.current.attachments
        );
      }
    }
  };

  // Comprehensive Auto-Fix for All Site Issues (called by AI Doctor)
  const handleAutoFixAllSiteIssues = async () => {
    // 1. Repair all red error messages in active session
    if (activeSession) {
      const errorMsgs = activeSession.messages.filter((m) => m.isError);
      for (const errM of errorMsgs) {
        await handleAutoFix(errM.id, errM.content);
      }
    }

    // 2. Call server deep diagnostic & cleanup
    try {
      await fetch('/api/system/diagnose-and-fix', { method: 'POST' });
    } catch {
      // ignore
    }

    // 3. Mark all captured errors as fixed
    setCapturedErrors((prev) =>
      prev.map((e) => ({ ...e, status: 'fixed' }))
    );
  };

  const handleSelectPrompt = (prompt: string, mode: AIMode) => {
    setCurrentMode(mode);
    handleSendMessage(prompt, []);
  };

  const handleOpenVoiceCall = () => {
    stopSpeech();
    setSpeakingMessageId(null);
    setIsVoiceCallModalOpen(true);
  };

  const totalActiveErrors =
    capturedErrors.filter((e) => e.status === 'pending').length +
    (activeSession?.messages.filter((m) => m.isError).length || 0);

  // Process incoming Play Market / Android Share Target prompt once logged in and in chat view
  useEffect(() => {
    if (pendingSharedPluginPrompt && currentUser && viewMode === 'chat' && !isLoading) {
      const promptToRun = pendingSharedPluginPrompt;
      setPendingSharedPluginPrompt(null);
      handleSendMessage(promptToRun, []);
    }
  }, [pendingSharedPluginPrompt, currentUser, viewMode, isLoading]);

  // 1. Yangi foydalanuvchi (birinchi marotaba kirayotgan) YOKI akkaunt kiritmagan odamga Landing sahifa ochiladi
  if (!currentUser || viewMode === 'landing') {
    return (
      <>
        <ClaudeLandingPage
          currentUser={currentUser}
          onStart={(initialPrompt) => {
            if (currentUser) {
              try { localStorage.setItem('orbi_has_visited', 'true'); } catch {}
              setViewMode('chat');
              if (initialPrompt) {
                handleSendMessage(initialPrompt, []);
              }
            } else {
              openAuthWithFeature("Orbi AI bilan suhbatlaşiş uçun tizimga kiring");
            }
          }}
          onGoToChat={() => {
            if (currentUser) {
              try { localStorage.setItem('orbi_has_visited', 'true'); } catch {}
              setViewMode('chat');
            } else {
              openAuthWithFeature("Orbi AI bilan suhbatlaşiş uçun tizimga kiring");
            }
          }}
          onOpenAuth={openAuthWithFeature}
          onOpenPricing={() => setIsPricingModalOpen(true)}
        />

        {/* Auth Modal for Landing Page */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          requiredFeatureName={authFeaturePrompt}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setIsAuthModalOpen(false);
            try { localStorage.setItem('orbi_has_visited', 'true'); } catch {}
            setViewMode('chat');
          }}
        />

        {/* Pricing Modal for Landing Page */}
        <SubscriptionPricingModal
          isOpen={isPricingModalOpen}
          onClose={() => setIsPricingModalOpen(false)}
          currentUser={currentUser as any}
          onOpenAuth={() => {
            setIsPricingModalOpen(false);
            openAuthWithFeature("Tarifni oshirish");
          }}
        />
      </>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#212121] text-neutral-100 font-sans">
      {/* Sidebar (Desktop permanent & Mobile drawer) */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => setActiveSessionId(id)}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        onSelectPromptTemplate={handleSelectPrompt}
        onOpenDomainModal={() => setIsDomainModalOpen(true)}
        onOpenDoctorModal={() => setIsDoctorModalOpen(true)}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
        onOpenTeacherModal={() => setIsTeacherModalOpen(true)}
        onOpenMemory={() => setIsMemoryModalOpen(true)}
        onOpen3DStudio={() => {
          setActive3DCode('');
          setIs3DStudioModalOpen(true);
        }}
        onOpenCICD={() => {
          setActiveCICDCode('');
          setIsCICDModalOpen(true);
        }}
        onOpenDeepSearch={() => setIsDeepSearchModalOpen(true)}
        onOpenLinguistics={() => setIsLinguisticsModalOpen(true)}
        onOpenMediaStudio={() => setIsMediaStudioOpen(true)}
        onOpenPlugins={() => setIsPluginsModalOpen(true)}
        onOpenAnalytics={() => setIsAdminAnalyticsOpen(true)}
        onOpenAboutCreator={() => setIsAboutCreatorModalOpen(true)}
        onOpenAuth={openAuthWithFeature}
        onOpenAdminModal={handleOpenAdminPanel}
        onOpenPricingModal={() => setIsPricingModalOpen(true)}
        onLogout={handleLogout}
        currentUser={currentUser}
        currentMode={currentMode}
        onSelectMode={(mode) => setCurrentMode(mode)}
        lang={detectedLang}
      />

      {/* Main Content Area */}
      {(() => {
        const activeChatTheme: ChatTheme = appSettings.chatTheme || 'cosmic';
        const isLightTheme = activeChatTheme === 'light';
        const themeSurfaceClass =
          activeChatTheme === 'light'
            ? 'bg-[#f4f5f7] text-neutral-900 theme-light'
            : activeChatTheme === 'midnight'
            ? 'bg-[#0b0d13] text-neutral-100'
            : activeChatTheme === 'emerald'
            ? 'bg-[#071713] text-neutral-100'
            : activeChatTheme === 'ocean'
            ? 'bg-[#081221] text-neutral-100'
            : activeChatTheme === 'sunset'
            ? 'bg-[#1a1019] text-neutral-100'
            : 'bg-[#1a1a1e] text-neutral-100';

        const themeGradientStyle: React.CSSProperties | undefined =
          activeChatTheme === 'midnight'
            ? { background: 'radial-gradient(circle at 50% 15%, rgba(59,130,246,0.12), transparent 65%)' }
            : activeChatTheme === 'emerald'
            ? { background: 'radial-gradient(circle at 50% 15%, rgba(16,185,129,0.16), transparent 65%)' }
            : activeChatTheme === 'ocean'
            ? { background: 'radial-gradient(circle at 50% 15%, rgba(6,182,212,0.16), transparent 65%)' }
            : activeChatTheme === 'sunset'
            ? { background: 'radial-gradient(circle at 50% 15%, rgba(249,115,22,0.16), transparent 65%)' }
            : activeChatTheme === 'light'
            ? { background: 'radial-gradient(circle at 50% 0%, rgba(37,99,235,0.08), transparent 65%)' }
            : undefined;

        return (
          <div className={`flex-1 flex flex-col min-w-0 h-full relative overflow-hidden transition-colors duration-300 ${themeSurfaceClass}`}>
            {isMapsQuotaExceeded && (
              <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm shrink-0">
                <span>
                  Google Maps Platform quota reached. If you are the app owner, visit{' '}
                  <a
                    href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-amber-950 hover:text-amber-800"
                  >
                    maps developer site
                  </a>{' '}
                  for instructions to update your account.
                </span>
              </div>
            )}
            {/* Dynamic Chat Theme Backdrop */}
            <div
              className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden"
              aria-hidden="true"
            >
              {activeChatTheme === 'cosmic' ? (
                <>
                  <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
                    style={{
                      backgroundImage: 'url(/orbi-bg.jpg)',
                      opacity: messages.length === 0 ? 0.38 : 0.16,
                      filter: messages.length === 0 ? 'brightness(0.92) contrast(1.1)' : 'brightness(0.65) blur(1px)',
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a1e]/80 via-transparent to-[#1a1a1e]/90" />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#1a1a1e]/30 to-[#1a1a1e]/90" />
                </>
              ) : (
                <div className="absolute inset-0" style={themeGradientStyle} />
              )}
            </div>

            {/* ChatGPT / Claude Style Header */}
            <Header
              currentMode={currentMode}
              currentModel={currentModel}
              activeDialect={activeDialect}
              chatTheme={activeChatTheme}
              onSelectChatTheme={(t) =>
                setAppSettings((prev) => ({
                  ...prev,
                  chatTheme: t,
                  theme: t === 'light' ? 'light' : 'dark',
                }))
              }
              onOpenModelSelector={() => setIsModelSelectorOpen(true)}
              onSelectMode={(mode) => setCurrentMode(mode)}
              voiceOutputEnabled={voiceOutputEnabled}
              onToggleVoiceOutput={() => {
                if (voiceOutputEnabled) {
                  handleStopSpeaking();
                  setVoiceOutputEnabled(false);
                } else {
                  setVoiceOutputEnabled(true);
                }
              }}
              onOpenVoiceCall={() => setIsVoiceCallModalOpen(true)}
              onOpenMediaStudio={() => setIsMediaStudioOpen(true)}
              onOpenDomainModal={() => setIsDomainModalOpen(true)}
              onOpenSelfHealingModal={() => setIsSelfHealingModalOpen(true)}
              onOpenDoctorModal={() => setIsDoctorModalOpen(true)}
              onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
              onOpenTeacherModal={() => setIsTeacherModalOpen(true)}
              onOpenDeepSearch={() => setIsDeepSearchModalOpen(true)}
              onOpenLinguistics={() => setIsLinguisticsModalOpen(true)}
              onOpenMemory={() => setIsMemoryModalOpen(true)}
              onOpen3DStudio={() => {
                setActive3DCode('');
                setIs3DStudioModalOpen(true);
              }}
              onOpenCICD={() => {
                setActiveCICDCode('');
                setIsCICDModalOpen(true);
              }}
              onOpenAnalytics={() => setIsAdminAnalyticsOpen(true)}
              onOpenAboutCreator={() => setIsAboutCreatorModalOpen(true)}
              onOpenCowork={() => setIsCoworkStudioOpen(true)}
              onOpenAuth={openAuthWithFeature}
              onLogout={handleLogout}
              onOpenPricingModal={() => setIsPricingModalOpen(true)}
              onOpenAdminModal={handleOpenAdminPanel}
              onOpenPlugins={() => setIsPluginsModalOpen(true)}
              onOpenLanding={() => setViewMode('landing')}
              currentUser={currentUser}
              showDoctorInHeader={appSettings.showDoctorInHeader}
              showSelfHealingInHeader={appSettings.showSelfHealingInHeader}
              activeErrorsCount={totalActiveErrors}
              onNewChat={handleNewChat}
              onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
              lang={detectedLang}
              activeSessionTitle={activeSession?.title}
              activeSessionFlag={activeSession ? getSessionLanguageFlag(activeSession) : undefined}
            />

            {/* 0.1s Real-Time Deep Search Market Ticker Bar */}
            {(appSettings.showMarketTicker ?? showMarketTicker) && (
              <MarketTickerBar
                onSelectTicker={(t) => {
                  handleSendMessage(`${t.name} (${t.symbol}) bo'yicha so'nggi real-vaqt kotirovkasi, bozor dinamikasi va qisqa tahlili.`);
                }}
              />
            )}

            {/* Gemini Chatbot Role & Model Selector Bar */}
            {appSettings.showRoleSelectorBar && (
              <ChatbotRoleSelector
                activeRoleId={activeRoleId}
                onSelectRole={handleSelectChatbotRole}
                currentModel={currentModel}
                onOpenLiveVoice={() => setIsVoiceCallModalOpen(true)}
              />
            )}

            {/* Chat / Messages Canvas */}
            <main
              className={`flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col relative z-10 ${
                messages.length === 0 ? 'items-center justify-center' : 'justify-between'
              }`}
            >
              {messages.length === 0 && !isVoiceCallModalOpen ? (
                <div className="w-full max-w-2xl sm:max-w-3xl my-auto flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
                  <EmptyState
                    currentModel={currentModel}
                    currentUser={currentUser}
                    isLightTheme={isLightTheme}
                    onOpenModelSelector={() => setIsModelSelectorOpen(true)}
                    onOpenAboutCreator={() => setIsAboutCreatorModalOpen(true)}
                    lang={detectedLang}
                    selectedTopic={
                      activeSession &&
                      activeSession.messages.length === 0 &&
                      activeSession.title &&
                      activeSession.title !== 'Yangi suhbat'
                        ? activeSession.title
                        : undefined
                    }
                    onSelectTopic={handleSelectStarterTopic}
                  />

                  <div className="w-full mt-3 sm:mt-5">
                    <InputArea
                      onSendMessage={handleSendMessage}
                      isLoading={isLoading}
                      onStopGenerating={handleStopGeneration}
                      currentMode={currentMode}
                      currentModel={currentModel}
                      currentDialect={activeDialect}
                      onOpenModelSelector={() => setIsModelSelectorOpen(true)}
                      onSelectMode={(mode) => setCurrentMode(mode)}
                      onSelectDialect={(d) => setActiveDialect(d)}
                      onOpenLinguisticsModal={() => setIsLinguisticsModalOpen(true)}
                      onOpenDeepSearchModal={() => setIsDeepSearchModalOpen(true)}
                      onOpenVoiceCall={() => setIsVoiceCallModalOpen(true)}
                      onOpenMediaStudio={() => setIsMediaStudioOpen(true)}
                      onOpenPluginsModal={() => setIsPluginsModalOpen(true)}
                      connectedPlugins={connectedPlugins}
                      activePlugin={activePlugin}
                      onSelectActivePlugin={(pl) => setActivePlugin(pl)}
                      onOpenAuth={openAuthWithFeature}
                      onOpenPricingModal={() => setIsPricingModalOpen(true)}
                      currentUser={currentUser}
                      isCentered={true}
                      lang={detectedLang}
                    />
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-3xl mx-auto flex-1 flex flex-col">
                  {/* Active Role & Model Thread Header */}
                  <div
                    className={`mb-4 flex items-center justify-between px-3.5 py-2 rounded-2xl border text-xs backdrop-blur-sm ${
                      isLightTheme
                        ? 'bg-white/80 border-neutral-200 text-neutral-700'
                        : 'bg-[#1c1d24]/70 border-white/[0.08] text-neutral-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="font-medium">
                        Rol:{' '}
                        <span className={`font-semibold ${isLightTheme ? 'text-neutral-900' : 'text-white'}`}>
                          {getChatbotRoleMeta(activeRoleId).name}
                        </span>
                      </span>
                      <span className="text-neutral-500">•</span>
                      <span className="text-indigo-400 font-medium text-[11px] bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/25">
                        {getModelMeta(currentModel).name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsModelSelectorOpen(true)}
                      className={`transition-colors text-[11px] underline underline-offset-2 cursor-pointer ${
                        isLightTheme ? 'text-neutral-600 hover:text-black' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Modelni almaştiriş
                    </button>
                  </div>

                  <div className="space-y-4">
                {messages.map((msg) => (
                  <MessageItem
                    key={msg.id}
                    message={msg}
                    isSpeaking={speakingMessageId === msg.id}
                    onSpeak={handleSpeak}
                    onStopSpeaking={handleStopSpeaking}
                    onPreviewCode={(code, lang) => {
                      setPreviewCodeModal({
                        isOpen: true,
                        code,
                        language: lang,
                      });
                    }}
                    onRetry={() => {
                      if (lastRequestRef.current) {
                        handleSendMessage(
                          lastRequestRef.current.content,
                          lastRequestRef.current.attachments
                        );
                      }
                    }}
                    onAutoFix={handleAutoFix}
                    onOpenLink={(url, title) => setActiveWebLink({ url, title, initialTab: 'web' })}
                    onInspectWebsite={(url, tab, title) => setActiveWebLink({ url, title, initialTab: tab })}
                    onStopGenerating={handleStopGeneration}
                  />
                ))}

                {/* Loading State Pill (Shown only when not streaming inline) */}
                {isLoading && !messages.some((m) => m.isStreaming) && (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#2f2f2f] border border-[#383838] w-fit shadow-sm animate-pulse">
                    <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                    <span className="text-xs text-neutral-300 font-medium">
                      Orbi AI javob yozmoqda...
                    </span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>
          )}
        </main>

        {/* Bottom Area: either Voice Call Inline OR Normal Input Area */}
        {isVoiceCallModalOpen ? (
          <div className={`shrink-0 pt-1 animate-in fade-in duration-200 relative ${isLightTheme ? 'bg-gradient-to-t from-[#f4f5f7] via-[#f4f5f7]/95 to-transparent' : 'bg-gradient-to-t from-[#212121] via-[#212121]/95 to-transparent'}`}>
            <VoiceCallModal
              isOpen={isVoiceCallModalOpen}
              onClose={() => setIsVoiceCallModalOpen(false)}
              activeSessionId={activeSessionId}
              messages={activeSession?.messages || []}
              onAddVoiceMessage={handleAddVoiceMessage}
              onEditMessage={handleEditMessage}
              onDeleteMessage={handleDeleteMessage}
              onSendMessage={(text) => handleSendMessage(text, [])}
              onSyncSessionId={(id) => setActiveSessionId(id)}
              activeSessionTitle={activeSession?.title || "Yangi suhbat"}
            />
          </div>
        ) : messages.length > 0 ? (
          <div className={`shrink-0 pt-2 animate-in fade-in duration-200 relative ${isLightTheme ? 'bg-gradient-to-t from-[#f4f5f7] via-[#f4f5f7]/95 to-transparent' : 'bg-gradient-to-t from-[#212121] via-[#212121]/95 to-transparent'}`}>
            {isLoading && (
              <div className="flex justify-center mb-1">
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2a2a2a]/95 hover:bg-[#383838] border border-white/[0.12] text-xs font-semibold text-neutral-200 hover:text-white shadow-xl backdrop-blur-md transition-all active:scale-95 cursor-pointer"
                  title="Javob yozişni töxtatiş"
                >
                  <Square className="w-3 h-3 fill-red-400 text-red-400" />
                  <span>Töxtatiş</span>
                </button>
              </div>
            )}
            <InputArea
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              onStopGenerating={handleStopGeneration}
              currentMode={currentMode}
              currentModel={currentModel}
              currentDialect={activeDialect}
              onOpenModelSelector={() => setIsModelSelectorOpen(true)}
              onSelectMode={(mode) => setCurrentMode(mode)}
              onSelectDialect={(d) => setActiveDialect(d)}
              onOpenLinguisticsModal={() => setIsLinguisticsModalOpen(true)}
              onOpenDeepSearchModal={() => setIsDeepSearchModalOpen(true)}
              onOpenVoiceCall={() => setIsVoiceCallModalOpen(true)}
              onOpenMediaStudio={() => setIsMediaStudioOpen(true)}
              onOpenPluginsModal={() => setIsPluginsModalOpen(true)}
              connectedPlugins={connectedPlugins}
              activePlugin={activePlugin}
              onSelectActivePlugin={(pl) => setActivePlugin(pl)}
              onOpenAuth={openAuthWithFeature}
              onOpenPricingModal={() => setIsPricingModalOpen(true)}
              currentUser={currentUser}
              isCentered={false}
              lang={detectedLang}
            />
          </div>
        ) : null}
          </div>
        );
      })()}

      {/* Bottom-right badge: "Made in Nozimjonov ai" - Opens Creator Profile or Instagram */}
      <div
        id="badge-made-in-nozimjonov-ai"
        className={`fixed right-3.5 sm:right-4 z-30 select-none pointer-events-auto flex items-center gap-1.5 transition-all ${
          messages.length > 0 ? 'bottom-[134px]' : 'bottom-4'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsAboutCreatorModalOpen(true)}
          title="Men haqimda — Orbi AI yaratuvchisi Muhammadqodir Nozimjonov profili"
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#14151a]/95 border border-[#3e3e3e] shadow-2xl text-neutral-200 text-xs sm:text-[13.5px] font-semibold backdrop-blur hover:border-pink-500/60 hover:text-white transition-all group-hover:shadow-[0_0_20px_rgba(236,72,153,0.3)] active:scale-95 cursor-pointer"
        >
          <div className="w-5 h-5 rounded-lg bg-gradient-to-tr from-[#f09433] via-[#e6683c] via-[#dc2743] via-[#cc2366] to-[#bc1888] flex items-center justify-center p-0.5 shadow-sm shrink-0">
            <Instagram className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="tracking-normal font-medium text-neutral-100 group-hover:text-white">Made in Nozimjonov ai</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-pink-500/20 text-pink-300 font-semibold border border-pink-500/30">
            Men haqimda
          </span>
        </button>
      </div>

      {/* AI Self-Healing Diagnostics & Guard Modal */}
      <SelfHealingModal
        isOpen={isSelfHealingModalOpen}
        onClose={() => setIsSelfHealingModalOpen(false)}
        failedCount={activeSession?.messages.filter((m) => m.isError).length || 0}
        onRepairChatErrors={async () => {
          if (!activeSession) return;
          const errorMsgs = activeSession.messages.filter((m) => m.isError);
          for (const errM of errorMsgs) {
            await handleAutoFix(errM.id, errM.content);
          }
        }}
      />

      {/* AI Website Doctor & Error Inspector Modal */}
      <WebsiteDoctorModal
        isOpen={isDoctorModalOpen}
        onClose={() => setIsDoctorModalOpen(false)}
        capturedErrors={capturedErrors}
        onClearErrors={() => setCapturedErrors([])}
        onAutoFixAll={handleAutoFixAllSiteIssues}
        failedChatMessagesCount={activeSession?.messages.filter((m) => m.isError).length || 0}
      />

      {/* Settings (Nastroyka) Modal - Orbi AI & Controls */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={appSettings}
        onUpdateSettings={(newSettings) =>
          setAppSettings((prev) => ({ ...prev, ...newSettings }))
        }
        voiceOutputEnabled={voiceOutputEnabled}
        onToggleVoiceOutput={() => {
          if (voiceOutputEnabled) {
            handleStopSpeaking();
            setVoiceOutputEnabled(false);
          } else {
            setVoiceOutputEnabled(true);
          }
        }}
        onOpenDoctorModal={() => setIsDoctorModalOpen(true)}
        onOpenSelfHealingModal={() => setIsSelfHealingModalOpen(true)}
        onRunAutoFixAll={handleAutoFixAllSiteIssues}
        onOpenTeacherModal={() => setIsTeacherModalOpen(true)}
        onOpenMemoryModal={() => setIsMemoryModalOpen(true)}
        onOpen3DStudioModal={() => setIs3DStudioModalOpen(true)}
        onOpenCICDModal={() => setIsCICDModalOpen(true)}
        onOpenDomainModal={() => setIsDomainModalOpen(true)}
        onOpenLinguisticsModal={() => setIsLinguisticsModalOpen(true)}
        onOpenDeepSearchModal={() => setIsDeepSearchModalOpen(true)}
        onOpenModelSelectorModal={() => setIsModelSelectorOpen(true)}
        onOpenVoiceCallModal={() => setIsVoiceCallModalOpen(true)}
        onOpenAboutCreatorModal={() => setIsAboutCreatorModalOpen(true)}
        onOpenMediaStudioModal={() => setIsMediaStudioOpen(true)}
        onOpenMapsModal={() => setIsMapsModalOpen(true)}
        onOpenGameStudioModal={() => setIsGameStudioModalOpen(true)}
        onOpenAnalyticsModal={() => setIsAdminAnalyticsOpen(true)}
        onOpenPluginsModal={() => setIsPluginsModalOpen(true)}
        onOpenAdminModal={handleOpenAdminPanel}
        onOpenAuthModal={openAuthWithFeature}
        currentUser={currentUser}
        onLogout={handleLogout}
        currentModel={currentModel}
        onSelectModel={(modelId) => {
          setCurrentModel(modelId);
          if (activeSessionId) {
            setSessions((prev) =>
              prev.map((s) => (s.id === activeSessionId ? { ...s, model: modelId } : s))
            );
          }
        }}
        activeRoleId={activeRoleId}
        onSelectRole={handleSelectChatbotRole}
        currentMode={currentMode}
        onSelectMode={(mode) => setCurrentMode(mode)}
      />

      {/* Free Domain / Cloud Run Setup Modal */}
      <DomainModal
        isOpen={isDomainModalOpen}
        onClose={() => setIsDomainModalOpen(false)}
      />

      {/* AI Teacher (AI O'qituvchi) Module Modal */}
      <AITeacherModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
      />

      {/* Live Sandbox Preview Modal for Code */}
      <CodePreviewModal
        isOpen={previewCodeModal.isOpen}
        code={previewCodeModal.code}
        language={previewCodeModal.language}
        onClose={() => setPreviewCodeModal({ isOpen: false, code: '', language: 'html' })}
      />

      {/* Built-in In-App Web Browser Modal for Links */}
      <WebBrowserModal
        isOpen={Boolean(activeWebLink)}
        url={activeWebLink?.url || null}
        title={activeWebLink?.title}
        initialTab={activeWebLink?.initialTab}
        onClose={() => setActiveWebLink(null)}
        onAskAI={(prompt) => {
          setActiveWebLink(null);
          handleSendMessage(prompt, []);
        }}
      />


      {/* AI Image Generation & Video Studio (Gemini & Veo) */}
      <MediaStudioModal
        isOpen={isMediaStudioOpen}
        onClose={() => setIsMediaStudioOpen(false)}
        onInsertMediaToChat={handleInsertMediaToChat}
      />

      {/* AI Model Selector Modal (Claude 3.7, GPT-4o, DeepSeek-R1, Gemini) */}
      <ModelSelectorModal
        isOpen={isModelSelectorOpen}
        onClose={() => setIsModelSelectorOpen(false)}
        currentModel={currentModel}
        onSelectModel={(modelId) => {
          setCurrentModel(modelId);
          if (activeSessionId) {
            setSessions((prev) =>
              prev.map((s) => (s.id === activeSessionId ? { ...s, model: modelId } : s))
            );
          }
        }}
      />

      {/* 0.1s Real-Time Deep Search Modal */}
      <DeepSearchModal
        isOpen={isDeepSearchModalOpen}
        onClose={() => setIsDeepSearchModalOpen(false)}
        onInsertToChat={(query) => {
          setIsDeepSearchModalOpen(false);
          setCurrentMode('deep_search');
          handleSendMessage(query, []);
        }}
      />

      {/* Uzbek Linguistics & Dialects Deep Neural Modal */}
      <UzbekLinguisticsModal
        isOpen={isLinguisticsModalOpen}
        onClose={() => setIsLinguisticsModalOpen(false)}
        activeDialect={activeDialect}
        onSelectDialect={(d) => setActiveDialect(d)}
        onInsertToChat={(text) => {
          setIsLinguisticsModalOpen(false);
          handleSendMessage(text, []);
        }}
      />

      {/* Contextual Memory Modal (Memory Expansion) */}
      <ContextMemoryModal
        isOpen={isMemoryModalOpen}
        onClose={() => setIsMemoryModalOpen(false)}
      />

      {/* Advanced 3D WebGL Studio Modal (Three.js Engine) */}
      <Advanced3DStudioModal
        isOpen={is3DStudioModalOpen}
        onClose={() => setIs3DStudioModalOpen(false)}
        initialCode={active3DCode}
      />

      {/* CI/CD Test & Automatic Deploy Modal (GitHub Actions & Vercel) */}
      <CICDDeployModal
        isOpen={isCICDModalOpen}
        onClose={() => setIsCICDModalOpen(false)}
        initialCode={activeCICDCode}
      />

      {/* User Registration & Login Gate Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        requiredFeatureName={authFeaturePrompt}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          try { localStorage.setItem('orbi_has_visited', 'true'); } catch {}
          setViewMode('chat');
        }}
      />

      {/* Admin Panel Modal: Manually Change Any User's Subscription Plan */}
      <AdminUsersModal
        isOpen={isAdminUsersModalOpen}
        onClose={() => setIsAdminUsersModalOpen(false)}
        currentUserEmail={currentUser?.email}
        onPlanChanged={() => {
          // Trigger local refresh if needed
        }}
      />

      {/* Subscription Plans & Limits Modal (Free, Pro, Plus, VIP) */}
      <SubscriptionPricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        currentUser={currentUser as any}
        onOpenAuth={() => {
          setIsPricingModalOpen(false);
          openAuthWithFeature("Tarifni oshirish");
        }}
      />

      {/* Admin Real-Time Analytics & User Query Trends Modal */}
      <AdminAnalyticsModal
        isOpen={isAdminAnalyticsOpen}
        onClose={() => setIsAdminAnalyticsOpen(false)}
      />

      {/* Men haqimda (About Creator: Muhammadqodir Nozimjonov) Modal */}
      <AboutCreatorModal
        isOpen={isAboutCreatorModalOpen}
        onClose={() => setIsAboutCreatorModalOpen(false)}
        onAskInChat={(prompt) => {
          handleSendMessage(prompt, []);
        }}
        onOpenVoiceCall={() => setIsVoiceCallModalOpen(true)}
      />

      {/* Claude Code & Cowork Studio: Real Multi-File Workspace, Interactive Terminal & ReAct Agent */}
      <ClaudeCoworkStudio
        isOpen={isCoworkStudioOpen}
        onClose={() => setIsCoworkStudioOpen(false)}
        initialProjectId={coworkProjectId}
        onSendToChat={(prompt) => {
          setIsCoworkStudioOpen(false);
          setCurrentMode('agent');
          handleSendMessage(prompt, []);
        }}
      />

      {/* Play Market & Universal App Plugins Modal */}
      <AppPluginsModal
        isOpen={isPluginsModalOpen}
        onClose={() => {
          setIsPluginsModalOpen(false);
          refreshConnectedPlugins();
        }}
        onPluginsUpdated={refreshConnectedPlugins}
        onRunPluginPrompt={(prompt, selectedPl) => {
          if (selectedPl) setActivePlugin(selectedPl);
          handleSendMessage(prompt, [], selectedPl);
        }}
        onOpenWebAgent={(prompt, selectedPl) => {
          if (selectedPl) setActivePlugin(selectedPl);
          setCurrentMode('computer_use');
          handleSendMessage(prompt, [], selectedPl, 'computer_use');
        }}
      />

      {/* Interactive Google Maps Platform Explorer Modal */}
      <MapsExplorerModal
        isOpen={isMapsModalOpen}
        onClose={() => setIsMapsModalOpen(false)}
        currentUser={currentUser}
        onRequireAuth={() => openAuthWithFeature("Xarita Qidiruvidan to'liq foydalaniş")}
      />

      {/* Interactive Arcade Game Studio Modal ("Orbi: Orbita Himoyasi") */}
      <GameStudioModal
        isOpen={isGameStudioModalOpen}
        onClose={() => setIsGameStudioModalOpen(false)}
        currentUser={currentUser}
      />
    </div>
  );
}
