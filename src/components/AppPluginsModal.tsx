import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Smartphone,
  Plug,
  Search,
  Plus,
  CheckCircle2,
  ExternalLink,
  Share2,
  Send,
  Sparkles,
  Download,
  Copy,
  Check,
  Terminal,
  Trash2,
  Loader2,
  Zap,
  LogIn,
  LogOut,
  ShieldCheck,
  AlertCircle,
  Play,
  Globe,
  UserCheck,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  connectGoogleWorkspaceAccount,
  getWorkspaceAccessToken,
  getWorkspaceConnectedEmail,
} from '../firebase';
import {
  PlayMarketPluginApp,
  PluginConnectionMode,
  PluginAppConfig,
  PluginAccountInfo,
  DEFAULT_PLAY_MARKET_APPS,
  loadConnectedPluginIds,
  saveConnectedPluginIds,
  loadCustomPluginApps,
  saveCustomPluginApps,
  loadPluginConfigs,
  savePluginConfigs,
  PluginConfigMap,
} from '../utils/plugins';

export type { PlayMarketPluginApp };

interface AppPluginsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunPluginPrompt: (prompt: string, selectedPlugin?: PlayMarketPluginApp) => void;
  onOpenWebAgent?: (prompt: string, selectedPlugin?: PlayMarketPluginApp) => void;
  onPluginsUpdated?: () => void;
}

export const AppPluginsModal: React.FC<AppPluginsModalProps> = ({
  isOpen,
  onClose,
  onRunPluginPrompt,
  onOpenWebAgent,
  onPluginsUpdated,
}) => {
  const { isInstallable, isInstalled, installApp } = usePWAInstall();
  const [searchQuery, setSearchQuery] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [customName, setCustomName] = useState('');
  const [isAddingApp, setIsAddingApp] = useState(false);

  const [customApps, setCustomApps] = useState<PlayMarketPluginApp[]>(() =>
    loadCustomPluginApps()
  );
  const [connectedIds, setConnectedIds] = useState<string[]>(() =>
    loadConnectedPluginIds()
  );
  const [pluginConfigs, setPluginConfigs] = useState<PluginConfigMap>(() =>
    loadPluginConfigs()
  );

  const [selectedAppId, setSelectedAppId] = useState<string | null>('gmail');
  const [listFilter, setListFilter] = useState<'all' | 'connected' | 'disconnected'>('all');
  const [rightTab, setRightTab] = useState<'connect' | 'run'>('connect');
  const [actionInput, setActionInput] = useState('');
  const [isTestingPlugin, setIsTestingPlugin] = useState(false);
  const [isVerifyingConn, setIsVerifyingConn] = useState(false);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);

  // Live Play Market universal app discovery state
  interface LivePlayAppResult {
    name: string;
    packageName: string;
    iconUrl?: string;
    description?: string;
    category?: string;
    playStoreUrl: string;
  }
  const [livePlayApps, setLivePlayApps] = useState<LivePlayAppResult[]>([]);
  const [isSearchingPlayStore, setIsSearchingPlayStore] = useState(false);

  const rightPanelRef = useRef<HTMLDivElement>(null);
  const accountInputRef = useRef<HTMLInputElement>(null);
  const pendingPromptRef = useRef<{ appId: string; message: string } | null>(null);

  const [pluginResult, setPluginResult] = useState<{
    resultText: string;
    intentUrl?: string;
    webActionUrl?: string;
    playStoreUrl?: string;
    delivered?: boolean;
    deliveryInfo?: string;
  } | null>(null);

  // Account & connection draft fields for currently selected plugin
  const [draftMode, setDraftMode] = useState<PluginConnectionMode>('google_workspace');
  const [draftConfig, setDraftConfig] = useState<PluginAppConfig>({});
  const [draftIdentifier, setDraftIdentifier] = useState<string>('');
  const [draftWebsiteUrl, setDraftWebsiteUrl] = useState<string>('');

  useEffect(() => {
    savePluginConfigs(pluginConfigs);
    saveConnectedPluginIds(connectedIds);
    onPluginsUpdated?.();
  }, [connectedIds, pluginConfigs]);

  useEffect(() => {
    saveCustomPluginApps(customApps);
    onPluginsUpdated?.();
  }, [customApps]);

  const allApps: PlayMarketPluginApp[] = [
    ...customApps,
    ...DEFAULT_PLAY_MARKET_APPS,
  ].map((app) => {
    const saved = pluginConfigs[app.id];
    if (!saved) return app;
    return {
      ...app,
      websiteUrl: saved.config?.websiteUrl || app.websiteUrl,
      connectionMode: saved.connectionMode || app.connectionMode,
      config: { ...(app.config || {}), ...(saved.config || {}) },
      account: saved.account || app.account,
      verified: saved.verified ?? app.verified,
      verifiedInfo: saved.verifiedInfo ?? app.verifiedInfo,
      lastVerifiedAt: saved.lastVerifiedAt ?? app.lastVerifiedAt,
    };
  });

  const selectedApp = allApps.find((a) => a.id === selectedAppId) || null;

  useEffect(() => {
    if (selectedApp) {
      setDraftMode(
        selectedApp.connectionMode ||
          (selectedApp.supportsGoogleOAuth ? 'google_workspace' : 'web_bridge')
      );
      setDraftConfig(selectedApp.config || {});
      setDraftIdentifier(
        selectedApp.account?.identifier ||
          selectedApp.config?.accountUsername ||
          selectedApp.config?.emailTo ||
          selectedApp.config?.whatsappPhone ||
          ''
      );
      setDraftWebsiteUrl(
        selectedApp.config?.websiteUrl || selectedApp.websiteUrl || ''
      );

      const pending = pendingPromptRef.current;
      if (pending && pending.appId === selectedApp.id) {
        pendingPromptRef.current = null;
        setRightTab('connect');
        setVerifyStatus({ ok: false, message: pending.message });
      } else {
        setRightTab(selectedApp.account?.identifier ? 'run' : 'connect');
        setVerifyStatus(
          selectedApp.verifiedInfo
            ? { ok: true, message: selectedApp.verifiedInfo }
            : null
        );
      }
    }
  }, [selectedAppId]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!isOpen || q.length < 2) {
      setLivePlayApps([]);
      setIsSearchingPlayStore(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingPlayStore(true);
      try {
        const res = await fetch('/api/plugin/search-playstore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.apps)) {
            setLivePlayApps(data.apps);
          } else {
            setLivePlayApps([]);
          }
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setLivePlayApps([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingPlayStore(false);
        }
      }
    }, 420);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, isOpen]);

  if (!isOpen) return null;

  const isAppConnected = (app: PlayMarketPluginApp) =>
    Boolean(connectedIds.includes(app.id) && app.account?.identifier);

  const connectedAppsList = allApps.filter(isAppConnected);
  const disconnectedAppsList = allApps.filter((app) => !isAppConnected(app));

  const matchesSearch = (app: PlayMarketPluginApp) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      app.name.toLowerCase().includes(q) ||
      app.packageName.toLowerCase().includes(q) ||
      app.websiteUrl.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q) ||
      (app.account?.identifier || '').toLowerCase().includes(q)
    );
  };

  const filteredConnectedApps = connectedAppsList.filter(matchesSearch);
  const filteredDisconnectedApps = disconnectedAppsList.filter(matchesSearch);

  const handleStartLoginForApp = (app: PlayMarketPluginApp) => {
    const promptMsg = `${app.name} ga kiriş uçun quyidagi maydonga akkauntingizni (Email, @username yoki telefon) kiriting va "Akkaunt bilan Ulaş & Saqlaş" tugmasini bosing.`;
    pendingPromptRef.current = { appId: app.id, message: promptMsg };
    setSelectedAppId(app.id);
    setPluginResult(null);
    setRightTab('connect');
    setVerifyStatus({ ok: false, message: promptMsg });
    setTimeout(() => {
      rightPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      accountInputRef.current?.focus();
    }, 60);
  };

  const handleDisconnectPlugin = (appId: string) => {
    setPluginConfigs((prev) => {
      const next = { ...prev };
      if (next[appId]) {
        const { account: _removed, ...rest } = next[appId];
        next[appId] = { ...rest, verified: false, verifiedInfo: undefined };
      }
      return next;
    });
    setConnectedIds((prev) => prev.filter((id) => id !== appId));
    if (selectedAppId === appId) {
      setDraftIdentifier('');
      setVerifyStatus(null);
      setRightTab('connect');
    }
  };

  const handleGoogleSignInForPlugin = async () => {
    if (!selectedApp || isGoogleSigningIn) return;
    setIsGoogleSigningIn(true);
    setVerifyStatus(null);

    try {
      const result = await connectGoogleWorkspaceAccount();
      const accountInfo: PluginAccountInfo = {
        identifier: result.email,
        authType: 'google_oauth',
        displayName: result.displayName,
        avatarUrl: result.photoURL,
        connectedAt: Date.now(),
      };

      const infoMsg = `Google akkaunt ulandi: ${result.email}`;
      const googleWorkspaceIds = ['gmail', 'docs', 'drive'];
      const idsToActivate = googleWorkspaceIds.includes(selectedApp.id)
        ? Array.from(new Set([...googleWorkspaceIds, selectedApp.id]))
        : [selectedApp.id];

      setPluginConfigs((prev) => {
        const next = { ...prev };
        for (const id of idsToActivate) {
          const targetApp = allApps.find((a) => a.id === id);
          next[id] = {
            ...(next[id] || {}),
            connectionMode:
              targetApp?.connectionMode ||
              (id === 'youtube' || id === 'chrome'
                ? 'web_bridge'
                : 'google_workspace'),
            config: {
              ...(next[id]?.config || {}),
              emailTo: result.email,
              websiteUrl:
                id === selectedApp.id
                  ? draftWebsiteUrl || targetApp?.websiteUrl
                  : targetApp?.websiteUrl,
            },
            account: accountInfo,
            verified: true,
            verifiedInfo: infoMsg,
            lastVerifiedAt: Date.now(),
          };
        }
        return next;
      });

      setConnectedIds((prev) => Array.from(new Set([...prev, ...idsToActivate])));
      setDraftIdentifier(result.email);
      setVerifyStatus({ ok: true, message: infoMsg });
      setRightTab('run');
    } catch (err: any) {
      const code = String(err?.code || '');
      const fallbackHint =
        code.includes('popup-blocked') || code.includes('popup-closed')
          ? "Brauzer Google oynasini blokladi yoki yopildi. Qalqib çiquvçi oynalarga ruxsat bering YOKI quyidagi maydonga Gmail manzilingizni yozib darhol ulang!"
          : err?.message ||
            "Google akkaunt bilan kiriş amalga oşmadi. Quyidagi maydonga email yozib ulanişingiz mumkin.";
      setVerifyStatus({
        ok: false,
        message: fallbackHint,
      });
      setTimeout(() => accountInputRef.current?.focus(), 60);
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  const handleSaveAccountAndConnect = async () => {
    if (!selectedApp || isVerifyingConn) return;

    const cleanId =
      draftIdentifier.trim() ||
      draftConfig.telegramChatId?.trim() ||
      draftConfig.whatsappPhone?.trim() ||
      draftConfig.emailTo?.trim() ||
      '';

    if (!cleanId && !draftConfig.webhookUrl?.trim()) {
      setVerifyStatus({
        ok: false,
        message:
          'Ulaş uçun avval akkauntingizni (Email, @username, telefon raqam yoki Bot/Webhook) kiriting!',
      });
      return;
    }

    setIsVerifyingConn(true);
    setVerifyStatus(null);

    const normalizedWebsite = draftWebsiteUrl.trim()
      ? /^https?:\/\//i.test(draftWebsiteUrl.trim())
        ? draftWebsiteUrl.trim()
        : `https://${draftWebsiteUrl.trim()}`
      : selectedApp.websiteUrl;

    const nextConfig: PluginAppConfig = {
      ...draftConfig,
      websiteUrl: normalizedWebsite,
      accountUsername: cleanId,
      whatsappPhone:
        selectedApp.id === 'whatsapp'
          ? cleanId.replace(/[^0-9+]/g, '') || draftConfig.whatsappPhone
          : draftConfig.whatsappPhone,
    };

    try {
      let infoMsg = `Akkaunt ulandi: ${cleanId || 'Webhook API'}`;
      let botUsername = draftConfig.telegramBotUsername;

      // Test live connection on backend when Bot Token or Webhook URL is supplied
      if (
        (draftConfig.telegramBotToken && draftConfig.telegramChatId) ||
        draftConfig.webhookUrl
      ) {
        const res = await fetch('/api/plugin/test-connection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appPackage: selectedApp.packageName,
            connectionMode: draftMode,
            config: nextConfig,
          }),
        });
        const data = await res.json();
        if (!data.ok) {
          setVerifyStatus({
            ok: false,
            message: data.error || 'Ulanişni tekşirişda xatolik yuz berdi.',
          });
          setIsVerifyingConn(false);
          return;
        }
        botUsername = data.botUsername || botUsername;
        infoMsg = data.info || infoMsg;
      }

      const finalConfig: PluginAppConfig = {
        ...nextConfig,
        telegramBotUsername: botUsername,
      };

      const accountInfo: PluginAccountInfo = {
        identifier: cleanId || finalConfig.webhookUrl || selectedApp.name,
        authType: finalConfig.telegramBotToken
          ? 'telegram_bot'
          : finalConfig.webhookUrl
          ? 'webhook'
          : 'credentials',
        displayName: cleanId || selectedApp.name,
        connectedAt: Date.now(),
      };

      setPluginConfigs((prev) => ({
        ...prev,
        [selectedApp.id]: {
          ...(prev[selectedApp.id] || {}),
          connectionMode: draftMode,
          config: finalConfig,
          account: accountInfo,
          verified: true,
          verifiedInfo: infoMsg,
          lastVerifiedAt: Date.now(),
        },
      }));

      setConnectedIds((prev) =>
        prev.includes(selectedApp.id) ? prev : [...prev, selectedApp.id]
      );
      setVerifyStatus({ ok: true, message: infoMsg });
      setRightTab('run');
    } catch {
      setVerifyStatus({
        ok: false,
        message: "Server bilan boğlanişda xatolik yuz berdi.",
      });
    } finally {
      setIsVerifyingConn(false);
    }
  };

  const handleAddLivePlayApp = (liveApp: {
    name: string;
    packageName: string;
    iconUrl?: string;
    description?: string;
    category?: string;
    playStoreUrl: string;
  }) => {
    const existing = allApps.find(
      (a) => a.packageName.toLowerCase() === liveApp.packageName.toLowerCase()
    );
    if (existing) {
      handleStartLoginForApp(existing);
      return;
    }

    const newId = `custom_${liveApp.packageName}_${Date.now()}`;
    const newApp: PlayMarketPluginApp = {
      id: newId,
      name: liveApp.name,
      packageName: liveApp.packageName,
      category: liveApp.category || 'Play Market Ilovasi',
      icon: '📱',
      iconUrl: liveApp.iconUrl || undefined,
      websiteUrl:
        liveApp.playStoreUrl ||
        `https://play.google.com/store/apps/details?id=${encodeURIComponent(liveApp.packageName)}`,
      actionUrlTemplate: `https://play.google.com/store/apps/details?id=${encodeURIComponent(liveApp.packageName)}`,
      description:
        liveApp.description ||
        `${liveApp.name} (${liveApp.packageName}) uçun Orbi AI Universal Play Market Plugini`,
      defaultAction: `${liveApp.name} ilovasi bilan işlaş va başqariş`,
      connectionMode: 'web_bridge',
      isCustom: true,
    };

    setCustomApps((prev) => [newApp, ...prev]);
    pendingPromptRef.current = {
      appId: newId,
      message: `${liveApp.name} qöşildi! Ulaniş uçun akkauntingizni kiriting va Saqlang.`,
    };
    setSelectedAppId(newId);
    setRightTab('connect');
    setVerifyStatus({
      ok: false,
      message: `${liveApp.name} qöşildi! Ulaniş uçun akkauntingizni kiriting va Saqlang.`,
    });
    setTimeout(() => {
      rightPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      accountInputRef.current?.focus();
    }, 80);
  };

  const handleAddCustomAppOrWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = customInput.trim();
    if (!raw || isAddingApp) return;

    setIsAddingApp(true);
    try {
      const looksLikeUrl =
        /^https?:\/\//i.test(raw) ||
        /\.(uz|com|org|net|io|ai|ru|me|app|co|dev|info|biz|tv|kz|kg|tj)(\/|$|\?|#)/i.test(raw);
      const looksLikePlayStoreUrlOrPkg =
        raw.includes('play.google.com') ||
        /^[a-z][a-z0-9_]*(\.[a-z0-9_]+){1,4}$/i.test(raw);
      const isPlainAppName = !looksLikeUrl && !looksLikePlayStoreUrlOrPkg;

      if (looksLikeUrl && !raw.includes('play.google.com')) {
        // Any Website URL -> Instant Web AI Agent Plugin (account entry required next)
        const normalizedUrl = /^https?:\/\//i.test(raw)
          ? raw
          : `https://${raw.replace(/^\/+/, '')}`;
        let hostname = raw;
        try {
          hostname = new URL(normalizedUrl).hostname.replace(/^www\./, '');
        } catch {}

        const siteTitle =
          customName.trim() ||
          hostname.split('.')[0].charAt(0).toUpperCase() +
            hostname.split('.')[0].slice(1);
        const newId = `web_${hostname.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}`;

        const newWebApp: PlayMarketPluginApp = {
          id: newId,
          name: siteTitle,
          packageName: `web.${hostname}`,
          category: 'Veb-Sayt Plugini',
          icon: '🌐',
          iconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
            hostname
          )}&sz=64`,
          websiteUrl: normalizedUrl,
          description: `${hostname} veb-sayti uçun Orbi Web AI Agent plugini (kiriş va başqariş)`,
          defaultAction: `${hostname} saytiga kirib ma'lumotlarni tahlil qiliş`,
          connectionMode: 'web_bridge',
          isCustom: true,
        };

        setCustomApps((prev) => [newWebApp, ...prev]);
        pendingPromptRef.current = {
          appId: newId,
          message:
            'Sayt qöşildi! Endi işlatiş uçun quyida akkauntingizni (login/email/@username) kiriting.',
        };
        setSelectedAppId(newId);
        setRightTab('connect');
        setVerifyStatus({
          ok: false,
          message:
            'Sayt qöşildi! Endi işlatiş uçun quyida akkauntingizni (login/email/@username) kiriting.',
        });
        setCustomInput('');
        setCustomName('');
        setTimeout(() => accountInputRef.current?.focus(), 80);
        return;
      }

      if (isPlainAppName) {
        // Plain app name (e.g. "FC Mobile", "CapCut", "PUBG") -> Search live Google Play Market
        const searchRes = await fetch('/api/plugin/search-playstore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: raw }),
        });
        if (searchRes.ok) {
          const searchData = await searchRes.json();
          const topHit = Array.isArray(searchData?.apps) ? searchData.apps[0] : null;
          if (topHit?.packageName) {
            handleAddLivePlayApp({
              ...topHit,
              name: customName.trim() || topHit.name,
            });
            setCustomInput('');
            setCustomName('');
            return;
          }
        }
      }

      // Direct Play Market URL / Package ID resolution
      const res = await fetch('/api/plugin/resolve-playstore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: raw, name: customName.trim() }),
      });
      const data = await res.json();
      const resolved = data?.app || {};
      const pkg = resolved.packageName || raw.replace(/[^a-zA-Z0-9._]/g, '');
      const appName = resolved.name || customName.trim() || pkg;
      const newId = `custom_${pkg}_${Date.now()}`;

      const newApp: PlayMarketPluginApp = {
        id: newId,
        name: appName,
        packageName: pkg,
        category: 'Play Market Ilovasi',
        icon: '📱',
        iconUrl: resolved.iconUrl || undefined,
        websiteUrl: `https://play.google.com/store/apps/details?id=${encodeURIComponent(
          pkg
        )}`,
        description:
          resolved.description ||
          `${appName} (${pkg}) uçun Orbi AI Universal Plugin`,
        defaultAction: `${appName} ilovasi bilan işlaş va başqariş`,
        connectionMode: 'web_bridge',
        isCustom: true,
      };

      setCustomApps((prev) => [newApp, ...prev]);
      pendingPromptRef.current = {
        appId: newId,
        message: 'Ilova qöşildi! Ulaniş uçun akkauntingizni kiriting va Saqlang.',
      };
      setSelectedAppId(newId);
      setRightTab('connect');
      setVerifyStatus({
        ok: false,
        message:
          'Ilova qöşildi! Ulaniş uçun akkauntingizni kiriting va Saqlang.',
      });
      setCustomInput('');
      setCustomName('');
      setTimeout(() => accountInputRef.current?.focus(), 80);
    } catch {
      const cleanPkg = raw.replace(/[^a-zA-Z0-9._]/g, '');
      const fallbackName = customName.trim() || raw;
      const newId = `custom_${cleanPkg || Date.now()}_${Date.now()}`;
      const pkg = cleanPkg.includes('.')
        ? cleanPkg
        : `com.app.${(cleanPkg || 'custom').toLowerCase()}`;
      const newApp: PlayMarketPluginApp = {
        id: newId,
        name: fallbackName,
        packageName: pkg,
        category: 'Play Market Ilovasi',
        icon: '📱',
        websiteUrl: /^https?:\/\//i.test(raw)
          ? raw
          : `https://play.google.com/store/search?q=${encodeURIComponent(fallbackName)}&c=apps`,
        description: `${fallbackName} uçun maxsus Orbi AI plugini`,
        defaultAction: `${fallbackName} ilovasi uçun topşiriq bajariş`,
        connectionMode: 'web_bridge',
        isCustom: true,
      };
      setCustomApps((prev) => [newApp, ...prev]);
      setSelectedAppId(newId);
      setRightTab('connect');
    } finally {
      setIsAddingApp(false);
    }
  };

  const handleRemoveCustomApp = (id: string) => {
    setCustomApps((prev) => prev.filter((a) => a.id !== id));
    handleDisconnectPlugin(id);
    if (selectedAppId === id) setSelectedAppId('gmail');
  };

  const handleExecutePlugin = async (executeSend: boolean = false) => {
    if (!selectedApp) return;
    if (!selectedApp.account?.identifier) {
      setRightTab('connect');
      setVerifyStatus({
        ok: false,
        message: 'Ishlatishdan oldin ilova akkauntiga kiring!',
      });
      return;
    }

    const task = actionInput.trim() || selectedApp.defaultAction;
    setIsTestingPlugin(true);
    setPluginResult(null);

    const activeConfig =
      pluginConfigs[selectedApp.id]?.config || selectedApp.config || {};

    try {
      const res = await fetch('/api/plugin/invoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appPackage: selectedApp.packageName,
          appName: selectedApp.name,
          action: task,
          payload: actionInput.trim(),
          config: activeConfig,
          executeSend,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPluginResult({
          resultText: data.resultText,
          intentUrl: data.intentUrl,
          webActionUrl: data.webActionUrl || data.webFallbackUrl || selectedApp.websiteUrl,
          playStoreUrl: data.playStoreUrl,
          delivered: data.delivered,
          deliveryInfo: data.deliveryInfo,
        });
      } else {
        setPluginResult({
          resultText: data.error || 'Plugin xizmati javob bermadi.',
        });
      }
    } catch {
      setPluginResult({
        resultText: "Server bilan boğlanişda xatolik yuz berdi.",
      });
    } finally {
      setIsTestingPlugin(false);
    }
  };

  const ensureAccountOrPrompt = (app: PlayMarketPluginApp): boolean => {
    if (app.account?.identifier && connectedIds.includes(app.id)) {
      return true;
    }
    setSelectedAppId(app.id);
    setRightTab('connect');
    setVerifyStatus({
      ok: false,
      message: `${app.name} ni işlatiş uçun avval akkauntingizga kiring!`,
    });
    return false;
  };

  const hasDirectSendConfigured = Boolean(
    selectedApp &&
      ((selectedApp.id === 'telegram' &&
        selectedApp.config?.telegramBotToken &&
        selectedApp.config?.telegramChatId) ||
        selectedApp.config?.webhookUrl)
  );

  const isSelectedConnected = Boolean(
    selectedApp &&
      connectedIds.includes(selectedApp.id) &&
      selectedApp.account?.identifier
  );

  const hasLiveGoogleToken = Boolean(getWorkspaceAccessToken());
  const workspaceEmail = getWorkspaceConnectedEmail();
  const needsGoogleRefresh = Boolean(
    selectedApp?.supportsGoogleOAuth &&
      selectedApp?.account?.authType === 'google_oauth' &&
      !hasLiveGoogleToken
  );

  const pluginEndpoint = `${window.location.origin}/api/plugin/invoke`;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-[#111319] border border-white/[0.1] shadow-2xl overflow-hidden text-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#161922] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Plug className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
                  Web AI Agent & Ilova Pluginlari
                </h2>
                <span className="text-xs text-emerald-400 font-medium">
                  · {connectedIds.length} ta akkaunt ulangan
                </span>
              </div>
              <p className="text-xs text-neutral-400 truncate">
                Har bir plugin uçun avval akkaunt kiriting — keyin Orbi AI sayt yoki ilovaga kirib buyruğingizni bajaradi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopiş"
            className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* 1. PWA / Android System Integration Banner */}
          <div className="p-4 rounded-xl bg-[#161c24] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Play Marketdagi BARCHA (millionlab) ilovalar & Istalgan Veb-Sayt
                </h3>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  Bu faqat 13 ta ilova bilan çeklanmaydi: quyida Play Marketdan istalgan ilovani (masalan, FC Mobile, CapCut, PUBG) nomi bilan qidiring yoki sayt manzilini qöşing va Web Agentga buyruq bering.
                </p>
              </div>
            </div>

            <div className="shrink-0 flex sm:flex-col sm:items-end gap-2">
              {isInstalled ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Tizim plugini faol</span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={() => installApp()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Orbi AI ni Örnatiş</span>
                </button>
              ) : (
                <span className="text-[11px] text-neutral-400 max-w-[230px] sm:text-right">
                  Brauzer menyusi (⋮) → <strong className="text-neutral-200">“Ilovani örnatiş”</strong>
                </span>
              )}
            </div>
          </div>

          {/* 2. Add ANY Website URL or Play Market App by Name/Link/Package */}
          <form
            onSubmit={handleAddCustomAppOrWebsite}
            className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.08] space-y-3"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-sky-400" />
                <span>Play Marketdan istalgan ilova yoki Veb-Sayt qöşiş</span>
              </label>
              <span className="text-[11px] text-neutral-500">
                Masalan: FC Mobile, CapCut, https://kun.uz yoki com.duolingo
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Nomi (ixtiyoriy)"
                className="sm:w-40 px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500/60"
              />
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Ilova nomi (FC Mobile), sayt (https://...) yoki paket ID"
                className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500/60"
              />
              <button
                type="submit"
                disabled={!customInput.trim() || isAddingApp}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 flex items-center justify-center gap-1.5"
              >
                {isAddingApp ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span>{isAddingApp ? 'Qidirilmoqda...' : 'Topiş va Qöşiş'}</span>
              </button>
            </div>
          </form>

          {/* 3. Main Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Apps Catalog (Separated into Ulangan & Ulanmagan + Live Play Market Search) */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Play Marketdan qidiriş (FC Mobile, PUBG, CapCut, Gmail)..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
                />
                {isSearchingPlayStore && (
                  <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                )}
              </div>

              {/* Explicit Filter Tabs: Barchasi / Ulangan / Ulanmagan */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/40 border border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setListFilter('all')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    listFilter === 'all'
                      ? 'bg-white/[0.12] text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Barçasi ({allApps.length})
                </button>
                <button
                  type="button"
                  onClick={() => setListFilter('connected')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                    listFilter === 'connected'
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                      : 'text-neutral-400 hover:text-emerald-300'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Ulangan ({connectedAppsList.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setListFilter('disconnected')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                    listFilter === 'disconnected'
                      ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                      : 'text-neutral-400 hover:text-amber-300'
                  }`}
                >
                  <LogIn className="w-3 h-3" />
                  <span>Ulanmagan ({disconnectedAppsList.length})</span>
                </button>
              </div>

              <div className="space-y-4 max-h-[430px] overflow-y-auto pr-1">
                {/* SECTION 1: ULANGAN PLUGINLAR */}
                {(listFilter === 'all' || listFilter === 'connected') && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Ulangan pluginlar ({filteredConnectedApps.length})
                      </span>
                    </div>

                    {filteredConnectedApps.length === 0 ? (
                      <div className="p-3 rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015] text-[11px] text-neutral-400 text-center">
                        {listFilter === 'connected'
                          ? "Hali birorta plugin ulanmagan. \"Ulanmagan\" bölimidan ilovani tanlab \"Kiriş\" tugmasini bosing."
                          : "Hozirça ulangan pluginlar yöq — quyidan istalgan ilovada \"Kiriş\" ni bosing."}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {filteredConnectedApps.map((app) => {
                          const isSelected = selectedApp?.id === app.id;
                          return (
                            <div
                              key={app.id}
                              onClick={() => {
                                setSelectedAppId(app.id);
                                setPluginResult(null);
                              }}
                              className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isSelected
                                  ? 'bg-emerald-500/15 border-emerald-400/60'
                                  : 'bg-emerald-500/[0.05] border-emerald-500/25 hover:bg-emerald-500/10'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {app.iconUrl ? (
                                    <img
                                      src={app.iconUrl}
                                      alt={app.name}
                                      className="w-8 h-8 rounded-lg object-cover shrink-0 border border-emerald-500/30 bg-black/30"
                                    />
                                  ) : (
                                    <span className="text-xl shrink-0">{app.icon}</span>
                                  )}
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
                                      <span className="truncate">{app.name}</span>
                                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    </div>
                                    <div className="text-[10px] text-emerald-300 truncate font-medium">
                                      {app.account?.identifier}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  {app.isCustom && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveCustomApp(app.id);
                                      }}
                                      title="Öçiriş"
                                      className="p-1 text-neutral-500 hover:text-rose-400 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDisconnectPlugin(app.id);
                                    }}
                                    title="Akkauntni uziş"
                                    className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition-colors cursor-pointer"
                                  >
                                    Ulangan
                                  </button>
                                </div>
                              </div>
                              <p className="text-[11px] text-neutral-300 line-clamp-2 leading-snug">
                                {app.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* SECTION 2: ULANMAGAN PLUGINLAR */}
                {(listFilter === 'all' || listFilter === 'disconnected') && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-semibold text-amber-400 flex items-center gap-1.5">
                        <LogIn className="w-3.5 h-3.5" />
                        Ulanmagan pluginlar ({filteredDisconnectedApps.length})
                      </span>
                    </div>

                    {filteredDisconnectedApps.length === 0 ? (
                      <div className="p-3 rounded-xl border border-dashed border-white/[0.08] text-[11px] text-neutral-400 text-center">
                        Barça mos pluginlar allaqaçon ulangan!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {filteredDisconnectedApps.map((app) => {
                          const isSelected = selectedApp?.id === app.id;
                          return (
                            <div
                              key={app.id}
                              onClick={() => handleStartLoginForApp(app)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isSelected
                                  ? 'bg-sky-500/12 border-sky-400/60'
                                  : 'bg-white/[0.025] border-white/[0.07] hover:bg-white/[0.05]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {app.iconUrl ? (
                                    <img
                                      src={app.iconUrl}
                                      alt={app.name}
                                      className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10 bg-black/30"
                                    />
                                  ) : (
                                    <span className="text-xl shrink-0">{app.icon}</span>
                                  )}
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white truncate">
                                      {app.name}
                                    </div>
                                    <div className="text-[10px] text-amber-300/80 truncate">
                                      Ulanmagan · Akkaunt kiritiş kerak
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  {app.isCustom && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveCustomApp(app.id);
                                      }}
                                      title="Öçiriş"
                                      className="p-1 text-neutral-500 hover:text-rose-400 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleStartLoginForApp(app);
                                    }}
                                    className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-neutral-950 border border-sky-500/40 transition-colors cursor-pointer"
                                  >
                                    Kiriş
                                  </button>
                                </div>
                              </div>
                              <p className="text-[11px] text-neutral-400 line-clamp-2 leading-snug">
                                {app.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* SECTION 3: PLAY MARKET JONLI QIDIRUV NATIJALARI (BARCHA ILOVALAR) */}
                {searchQuery.trim().length >= 2 && (isSearchingPlayStore || livePlayApps.length > 0) && (
                  <div className="space-y-2 pt-2 border-t border-white/[0.07]">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-semibold text-sky-400 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" />
                        <span>Play Marketdagi barcha ilovalar ({livePlayApps.length})</span>
                      </span>
                      {isSearchingPlayStore && (
                        <span className="text-[10px] text-neutral-400">Qidirilmoqda...</span>
                      )}
                    </div>

                    {livePlayApps.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {livePlayApps.map((item) => {
                          const alreadyAdded = allApps.some(
                            (a) => a.packageName.toLowerCase() === item.packageName.toLowerCase()
                          );
                          return (
                            <div
                              key={item.packageName}
                              onClick={() => handleAddLivePlayApp(item)}
                              className="p-3 rounded-xl border border-sky-500/25 bg-sky-500/[0.04] hover:bg-sky-500/[0.1] transition-all cursor-pointer flex flex-col justify-between gap-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  {item.iconUrl ? (
                                    <img
                                      src={item.iconUrl}
                                      alt={item.name}
                                      className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10 bg-black/30"
                                    />
                                  ) : (
                                    <span className="text-xl shrink-0">📱</span>
                                  )}
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white truncate">
                                      {item.name}
                                    </div>
                                    <div className="text-[10px] text-sky-300/80 truncate font-mono">
                                      {item.packageName}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddLivePlayApp(item);
                                  }}
                                  className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-sky-500/25 hover:bg-sky-500 text-sky-200 hover:text-neutral-950 border border-sky-500/40 transition-colors cursor-pointer shrink-0"
                                >
                                  {alreadyAdded ? 'Tanlaş' : '+ Qöşiş & Ulaş'}
                                </button>
                              </div>
                              {item.description && (
                                <p className="text-[10px] text-neutral-400 line-clamp-2 leading-snug">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Mandatory Account Login + Live Runner */}
            <div
              ref={rightPanelRef}
              className="lg:col-span-6 flex flex-col rounded-xl bg-[#161923] border border-white/[0.09] p-4 space-y-4"
            >
              {selectedApp ? (
                <>
                  {/* App Header */}
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {selectedApp.iconUrl ? (
                        <img
                          src={selectedApp.iconUrl}
                          alt={selectedApp.name}
                          className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/10"
                        />
                      ) : (
                        <span className="text-2xl shrink-0">{selectedApp.icon}</span>
                      )}
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-white truncate">
                          {selectedApp.name}
                        </h4>
                        <div className="text-[11px] text-neutral-400 truncate">
                          {selectedApp.websiteUrl} · {selectedApp.category}
                        </div>
                      </div>
                    </div>

                    <a
                      href={selectedApp.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[11px] text-neutral-200 shrink-0"
                    >
                      <span>Saytni oçiş</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Segmented Tab Switcher */}
                  <div className="flex items-center gap-1 p-1 bg-black/40 rounded-lg border border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => setRightTab('connect')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        rightTab === 'connect'
                          ? 'bg-sky-500 text-neutral-950 font-semibold'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>
                        {isSelectedConnected ? 'Akkaunt & Sozlaş' : '1. Akkaunt bilan kiriş'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRightTab('run')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        rightTab === 'run'
                          ? 'bg-emerald-500 text-neutral-950 font-semibold'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>2. Buyruq beriş</span>
                    </button>
                  </div>

                  {rightTab === 'connect' ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSaveAccountAndConnect();
                      }}
                      className="space-y-3 flex-1"
                    >
                      {/* Connected Account Banner */}
                      {isSelectedConnected && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {selectedApp.account?.avatarUrl ? (
                              <img
                                src={selectedApp.account.avatarUrl}
                                alt=""
                                className="w-7 h-7 rounded-full shrink-0"
                              />
                            ) : (
                              <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-emerald-200 truncate">
                                {selectedApp.account?.identifier}
                              </div>
                              <div className="text-[10px] text-emerald-400/80">
                                Ulangan akkaunt ({selectedApp.account?.authType})
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDisconnectPlugin(selectedApp.id)}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <LogOut className="w-3 h-3" />
                            <span>Uziş</span>
                          </button>
                        </div>
                      )}

                      {/* Refresh Google OAuth warning if token cleared on page reload */}
                      {needsGoogleRefresh && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] flex items-center justify-between gap-2">
                          <span>
                            Sahifa yangilangani sababli Google kiriş tokenini qayta tasdiqlang ({workspaceEmail || selectedApp.account?.identifier}).
                          </span>
                          <button
                            type="button"
                            onClick={handleGoogleSignInForPlugin}
                            className="px-2.5 py-1 rounded-lg bg-amber-500 text-neutral-950 font-semibold shrink-0 cursor-pointer"
                          >
                            Qayta ulaş
                          </button>
                        </div>
                      )}

                      {/* Google Workspace Sign-In Box */}
                      {selectedApp.supportsGoogleOAuth && (
                        <div className="p-3 rounded-xl bg-black/35 border border-white/[0.08] space-y-2.5">
                          <div className="text-xs font-medium text-white">
                            Google Akkaunt orqali tezkor ulaniş (Gmail, Docs, Drive, YouTube)
                          </div>
                          <button
                            type="button"
                            disabled={isGoogleSigningIn}
                            onClick={handleGoogleSignInForPlugin}
                            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-neutral-100 disabled:opacity-60 text-neutral-900 font-semibold text-xs flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
                          >
                            {isGoogleSigningIn ? (
                              <Loader2 className="w-4 h-4 animate-spin text-neutral-700" />
                            ) : (
                              <svg className="w-4 h-4" viewBox="0 0 24 24">
                                <path
                                  fill="#4285F4"
                                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                                />
                                <path
                                  fill="#34A853"
                                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                                />
                                <path
                                  fill="#FBBC05"
                                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                                />
                                <path
                                  fill="#EA4335"
                                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                                />
                              </svg>
                            )}
                            <span>
                              {isGoogleSigningIn
                                ? 'Google bilan kirilmoqda...'
                                : hasLiveGoogleToken
                                ? 'Boşqa Google akkaunt bilan kiriş'
                                : 'Google akkaunt bilan kiriş'}
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Standard / Custom Account Identifier & Website URL */}
                      <div className="space-y-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-neutral-300 mb-1">
                            Akkaunt (@username, Email yoki Telefon raqam) *
                          </label>
                          <input
                            ref={accountInputRef}
                            type="text"
                            value={draftIdentifier}
                            onChange={(e) => setDraftIdentifier(e.target.value)}
                            placeholder={
                              selectedApp.id === 'telegram'
                                ? '@username yoki telefon (+998...)'
                                : selectedApp.id === 'whatsapp'
                                ? '+998901234567'
                                : 'Akkaunt email yoki @login'
                            }
                            className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/[0.15] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-neutral-300 mb-1 flex items-center gap-1">
                            <Globe className="w-3 h-3 text-sky-400" />
                            <span>Veb-sayt manzili (Orbi AI şunga kirib başqaradi)</span>
                          </label>
                          <input
                            type="text"
                            value={draftWebsiteUrl}
                            onChange={(e) => setDraftWebsiteUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/[0.12] text-xs font-mono text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-sky-500"
                          />
                        </div>
                      </div>

                      {/* Optional App-Specific Bot / Webhook Credentials */}
                      {selectedApp.id === 'telegram' && (
                        <div className="space-y-2 p-3 rounded-xl bg-black/30 border border-white/[0.06]">
                          <div className="text-[11px] text-sky-300 font-medium">
                            Telegram Bot orqali avto-yuboriş (ixtiyoriy):
                          </div>
                          <input
                            type="password"
                            value={draftConfig.telegramBotToken || ''}
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                telegramBotToken: e.target.value,
                              })
                            }
                            placeholder="Bot Token (masalan: 123456:ABC...)"
                            className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/[0.1] text-xs text-white placeholder-neutral-500"
                          />
                          <input
                            type="text"
                            value={draftConfig.telegramChatId || ''}
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                telegramChatId: e.target.value,
                              })
                            }
                            placeholder="Chat ID yoki Kanal (@kanal)"
                            className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/[0.1] text-xs text-white placeholder-neutral-500"
                          />
                        </div>
                      )}

                      {draftMode === 'webhook_api' && (
                        <div className="space-y-2 p-3 rounded-xl bg-black/30 border border-white/[0.06]">
                          <input
                            type="url"
                            value={draftConfig.webhookUrl || ''}
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                webhookUrl: e.target.value,
                              })
                            }
                            placeholder="Webhook POST URL (https://hook.eu1.make.com/...)"
                            className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/[0.1] text-xs text-white placeholder-neutral-500"
                          />
                        </div>
                      )}

                      {verifyStatus && (
                        <div
                          className={`p-2.5 rounded-xl text-xs flex items-start gap-2 border ${
                            verifyStatus.ok
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                              : 'bg-sky-500/10 border-sky-500/30 text-sky-200'
                          }`}
                        >
                          {verifyStatus.ok ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                          ) : (
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-sky-400" />
                          )}
                          <span>{verifyStatus.message}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isVerifyingConn}
                        className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isVerifyingConn ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Tekşirilmoqda...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            <span>Akkaunt bilan Ulaş & Saqlaş</span>
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    /* Tab 2: Run Commands & Launch Web AI Agent */
                    <div className="space-y-3 flex-1 flex flex-col">
                      {!isSelectedConnected && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center justify-between gap-2">
                          <span>
                            Avval ushbu plugin uçun akkauntingizni ulang!
                          </span>
                          <button
                            type="button"
                            onClick={() => setRightTab('connect')}
                            className="px-2.5 py-1 rounded-lg bg-amber-500 text-neutral-950 font-semibold shrink-0 cursor-pointer"
                          >
                            Akkaunt kiritiş
                          </button>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                          Orbi AI {selectedApp.name} ichida nima bajarsin?
                        </label>
                        <textarea
                          value={actionInput}
                          onChange={(e) => setActionInput(e.target.value)}
                          placeholder={selectedApp.defaultAction}
                          rows={3}
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/60 resize-none"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!ensureAccountOrPrompt(selectedApp)) return;
                            const task =
                              actionInput.trim() || selectedApp.defaultAction;
                            if (onOpenWebAgent) {
                              onOpenWebAgent(task, selectedApp);
                            } else {
                              onRunPluginPrompt(task, selectedApp);
                            }
                            onClose();
                          }}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Web Agentda başqariş</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (!ensureAccountOrPrompt(selectedApp)) return;
                            const task =
                              actionInput.trim() || selectedApp.defaultAction;
                            onRunPluginPrompt(task, selectedApp);
                            onClose();
                          }}
                          className="py-2.5 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Çatga ulaş</span>
                        </button>

                        <button
                          type="button"
                          disabled={isTestingPlugin}
                          onClick={() => handleExecutePlugin(false)}
                          className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          {isTestingPlugin ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Zap className="w-3.5 h-3.5" />
                          )}
                          <span>Tez tayyorlaş</span>
                        </button>

                        {hasDirectSendConfigured && (
                          <button
                            type="button"
                            disabled={isTestingPlugin}
                            onClick={() => handleExecutePlugin(true)}
                            className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Yuboriş</span>
                          </button>
                        )}
                      </div>

                      {pluginResult && (
                        <div className="p-3 rounded-xl bg-black/45 border border-emerald-500/30 space-y-2.5 text-xs max-h-[200px] overflow-y-auto">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>
                                {pluginResult.delivered ? 'Yuborildi!' : 'Tayyor natija:'}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(pluginResult.resultText);
                                setCopiedPayload(true);
                                setTimeout(() => setCopiedPayload(false), 1800);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] text-neutral-300 hover:text-white cursor-pointer"
                            >
                              {copiedPayload ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>{copiedPayload ? 'Nusxalandi' : 'Nusxa'}</span>
                            </button>
                          </div>

                          {pluginResult.deliveryInfo && (
                            <div className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1.5 rounded-lg">
                              {pluginResult.deliveryInfo}
                            </div>
                          )}

                          <p className="text-neutral-200 whitespace-pre-wrap leading-relaxed">
                            {pluginResult.resultText}
                          </p>

                          <div className="flex flex-wrap gap-2 pt-1">
                            <a
                              href={
                                pluginResult.webActionUrl ||
                                pluginResult.playStoreUrl ||
                                selectedApp.websiteUrl
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px]"
                            >
                              <Share2 className="w-3 h-3" />
                              <span>{selectedApp.name} da oçiş</span>
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-neutral-400 space-y-2">
                  <Plug className="w-8 h-8 text-emerald-400/70" />
                  <p className="text-xs font-semibold text-white">Ilovani tanlang</p>
                  <p className="text-[11px] max-w-[230px]">
                    Çap tomondan ilovani tanlang yoki veb-sayt / Play Market havolasini qöşing.
                  </p>
                </div>
              )}

              {/* REST API Footer */}
              <div className="mt-auto pt-3 border-t border-white/[0.08] space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1 font-medium text-neutral-300">
                    <Terminal className="w-3.5 h-3.5 text-sky-400" />
                    Universal Plugin REST API
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(pluginEndpoint);
                      setCopiedEndpoint(true);
                      setTimeout(() => setCopiedEndpoint(false), 2000);
                    }}
                    className="flex items-center gap-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    {copiedEndpoint ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedEndpoint ? 'Nusxalandi' : 'Nusxa oliş'}</span>
                  </button>
                </div>
                <div className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/[0.06] font-mono text-[10px] text-neutral-400 truncate">
                  POST {pluginEndpoint}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
