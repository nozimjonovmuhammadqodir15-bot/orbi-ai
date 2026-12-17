export type PluginConnectionMode =
  | 'google_workspace'
  | 'intent_share'
  | 'telegram_bot'
  | 'whatsapp_direct'
  | 'email_compose'
  | 'webhook_api'
  | 'web_bridge';

export type PluginAuthType = 'google_oauth' | 'telegram_bot' | 'credentials' | 'webhook';

export interface PluginAccountInfo {
  identifier: string; // email, @username, phone number, or webhook label
  authType: PluginAuthType;
  displayName?: string;
  avatarUrl?: string;
  connectedAt: number;
  requiresGoogleRefresh?: boolean;
}

export interface PluginAppConfig {
  telegramBotToken?: string;
  telegramChatId?: string;
  telegramBotUsername?: string;
  whatsappPhone?: string;
  emailTo?: string;
  webhookUrl?: string;
  webhookSecret?: string;
  customActionUrlTemplate?: string;
  websiteUrl?: string;
  accountUsername?: string;
  accountLoginUrl?: string;
}

export interface PlayMarketPluginApp {
  id: string;
  name: string;
  packageName: string;
  category: string;
  icon: string;
  iconUrl?: string;
  description: string;
  defaultAction: string;
  websiteUrl: string;
  supportsGoogleOAuth?: boolean;
  actionUrlTemplate?: string;
  connectionMode?: PluginConnectionMode;
  config?: PluginAppConfig;
  account?: PluginAccountInfo;
  verified?: boolean;
  verifiedInfo?: string;
  lastVerifiedAt?: number;
  isCustom?: boolean;
}

export const DEFAULT_PLAY_MARKET_APPS: PlayMarketPluginApp[] = [
  {
    id: 'play_store',
    name: 'Google Play Market',
    packageName: 'com.android.vending',
    category: 'Ilovalar Dökoni',
    icon: '🛍️',
    websiteUrl: 'https://play.google.com/store/apps',
    supportsGoogleOAuth: true,
    description: 'Play Marketdagi BARCHA (millionlab) ilovalarni qidiriş, topiş, tavsiya qiliş va yuklab oliş sahifasini oçiş',
    defaultAction: 'Play Marketdan ilova yoki öyin qidiriş va yuklaş',
    actionUrlTemplate: 'https://play.google.com/store/search?q={query}&c=apps',
    connectionMode: 'web_bridge',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    packageName: 'com.google.android.gm',
    category: 'Google Workspace',
    icon: '✉️',
    websiteUrl: 'https://mail.google.com',
    supportsGoogleOAuth: true,
    description: 'Google akkauntingizga kirib xatlarni öqiş, tahlil qiliş va tasdiq bilan xat yuboriş',
    defaultAction: 'Oxirgi kelgan email xatlarni öqib tahlil qiliş',
    actionUrlTemplate: 'https://mail.google.com/mail/?view=cm&fs=1&to={email}&su={subject}&body={text}',
    connectionMode: 'google_workspace',
  },
  {
    id: 'docs',
    name: 'Google Docs',
    packageName: 'com.google.android.apps.docs.editors.docs',
    category: 'Google Workspace',
    icon: '📄',
    websiteUrl: 'https://docs.google.com',
    supportsGoogleOAuth: true,
    description: 'Google akkaunt orqali yangi hujjat yaratiş va Drive fayllarini başqariş',
    defaultAction: 'Yangi Google Docs hujjati yaratiş',
    actionUrlTemplate: 'https://docs.google.com/document/u/0/create',
    connectionMode: 'google_workspace',
  },
  {
    id: 'drive',
    name: 'Google Drive',
    packageName: 'com.google.android.apps.docs',
    category: 'Google Workspace',
    icon: '📁',
    websiteUrl: 'https://drive.google.com',
    supportsGoogleOAuth: true,
    description: 'Google Drive fayllarini qidiriş, röyxatini oliş va tahlil qiliş',
    defaultAction: 'Google Drivedagi oxirgi fayllarni körsatiş',
    actionUrlTemplate: 'https://drive.google.com/drive/search?q={query}',
    connectionMode: 'google_workspace',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    packageName: 'org.telegram.messenger',
    category: 'Messenjer',
    icon: '✈️',
    websiteUrl: 'https://web.telegram.org',
    description: 'Telegram akkaunt/bot orqali xabar, post va kanal başqaruvi',
    defaultAction: 'Telegramga xabar tayyorlaş va yuboriş',
    actionUrlTemplate: 'https://t.me/share/url?url=https://orbi.ai&text={text}',
    connectionMode: 'telegram_bot',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    packageName: 'com.whatsapp',
    category: 'Messenjer',
    icon: '💬',
    websiteUrl: 'https://web.whatsapp.com',
    description: 'Telefon raqamingiz bilan ulab mijozlarga tezkor xabar jönatiş',
    defaultAction: 'WhatsApp xabarini tuziş va oçiş',
    actionUrlTemplate: 'https://wa.me/{phone}?text={text}',
    connectionMode: 'whatsapp_direct',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    packageName: 'com.google.android.youtube',
    category: 'Video',
    icon: '▶️',
    websiteUrl: 'https://www.youtube.com',
    supportsGoogleOAuth: true,
    description: 'YouTube saytida video qidiriş, kanallarni tahlil qiliş va ssenariy tuziş',
    defaultAction: 'YouTubedan video qidiriş va tahlil qiliş',
    actionUrlTemplate: 'https://www.youtube.com/results?search_query={query}',
    connectionMode: 'web_bridge',
  },
  {
    id: 'uzum',
    name: 'Uzum Market',
    packageName: 'uz.uzum.app',
    category: 'E-tijorat',
    icon: '🍇',
    websiteUrl: 'https://uzum.uz',
    description: 'Uzum Market saytiga kirib mahsulotlar, narxlar va şarhlarni tahlil qiliş',
    defaultAction: 'Uzum Marketdan mahsulot qidiriş',
    actionUrlTemplate: 'https://uzum.uz/uz/search?query={query}',
    connectionMode: 'web_bridge',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    packageName: 'com.instagram.android',
    category: 'Ijtimoiy tarmoq',
    icon: '📸',
    websiteUrl: 'https://www.instagram.com',
    description: 'Instagram akkaunt bilan ulab Reels ssenariysi va postlar tayyorlaş',
    defaultAction: 'Instagram post va Reels tavsifi yozish',
    actionUrlTemplate: 'https://www.instagram.com/',
    connectionMode: 'web_bridge',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    packageName: 'com.zhiliaoapp.musically',
    category: 'Video',
    icon: '🎵',
    websiteUrl: 'https://www.tiktok.com',
    description: 'TikTok akkaunt bilan ulab trend videolar va ssenariylar tayyorlaş',
    defaultAction: 'TikTok trend qidiruvi va skript',
    actionUrlTemplate: 'https://www.tiktok.com/search?q={query}',
    connectionMode: 'web_bridge',
  },
  {
    id: 'chrome',
    name: 'Web Browser / Sayt',
    packageName: 'com.android.chrome',
    category: 'Veb-Agent',
    icon: '🌐',
    websiteUrl: 'https://www.google.com',
    supportsGoogleOAuth: true,
    description: 'Istalgan veb-saytga kirib sahifani öqiş, qidiriş va agent orqali başqariş',
    defaultAction: 'Saytga kirib ma\'lumotlarni tahlil qiliş',
    actionUrlTemplate: 'https://www.google.com/search?q={query}',
    connectionMode: 'web_bridge',
  },
  {
    id: 'yandex',
    name: 'Yandex Go / Maps',
    packageName: 'ru.yandex.taxi',
    category: 'Xizmat',
    icon: '🚕',
    websiteUrl: 'https://yandex.uz/maps',
    description: 'Manzillarni xaritadan topiş va marshrut rejasini tuziş',
    defaultAction: 'Manzilni Yandex Mapsda qidiriş',
    actionUrlTemplate: 'https://yandex.uz/maps/?text={query}',
    connectionMode: 'web_bridge',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    packageName: 'com.spotify.music',
    category: 'Musiqa',
    icon: '🎧',
    websiteUrl: 'https://open.spotify.com',
    description: 'Musiqa va podkast qidiriş, pleylistlar tavsiyasi',
    defaultAction: 'Spotifyda qöşiq qidiriş',
    actionUrlTemplate: 'https://open.spotify.com/search/{query}',
    connectionMode: 'web_bridge',
  },
];

export const PLUGINS_STORAGE_KEY = 'orbi_connected_play_plugins_v3';
export const CUSTOM_APPS_STORAGE_KEY = 'orbi_custom_play_apps_v3';
export const PLUGIN_CONFIGS_STORAGE_KEY = 'orbi_play_plugin_configs_v3';

export type PluginConfigMap = Record<
  string,
  {
    connectionMode?: PluginConnectionMode;
    config?: PluginAppConfig;
    account?: PluginAccountInfo;
    verified?: boolean;
    verifiedInfo?: string;
    lastVerifiedAt?: number;
  }
>;

export function loadPluginConfigs(): PluginConfigMap {
  try {
    const saved = localStorage.getItem(PLUGIN_CONFIGS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export function savePluginConfigs(configs: PluginConfigMap) {
  try {
    localStorage.setItem(PLUGIN_CONFIGS_STORAGE_KEY, JSON.stringify(configs));
  } catch {}
}

export function loadCustomPluginApps(): PlayMarketPluginApp[] {
  try {
    const saved = localStorage.getItem(CUSTOM_APPS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveCustomPluginApps(apps: PlayMarketPluginApp[]) {
  try {
    localStorage.setItem(CUSTOM_APPS_STORAGE_KEY, JSON.stringify(apps));
  } catch {}
}

export function loadConnectedPluginIds(): string[] {
  try {
    const saved = localStorage.getItem(PLUGINS_STORAGE_KEY);
    const ids: string[] = saved ? JSON.parse(saved) : [];
    const configs = loadPluginConfigs();
    // STRICT ACCOUNT REQUIREMENT: Only plugins with an entered/verified account stay connected!
    return ids.filter((id) => Boolean(configs[id]?.account?.identifier));
  } catch {
    return [];
  }
}

export function saveConnectedPluginIds(ids: string[]) {
  try {
    const configs = loadPluginConfigs();
    const validIds = ids.filter((id) => Boolean(configs[id]?.account?.identifier));
    localStorage.setItem(PLUGINS_STORAGE_KEY, JSON.stringify(validIds));
  } catch {}
}

export function getMergedPluginApps(): PlayMarketPluginApp[] {
  const custom = loadCustomPluginApps();
  const configs = loadPluginConfigs();
  const all = [...custom, ...DEFAULT_PLAY_MARKET_APPS];
  return all.map((app) => {
    const savedCfg = configs[app.id];
    if (!savedCfg) return app;
    return {
      ...app,
      connectionMode: savedCfg.connectionMode || app.connectionMode,
      config: { ...(app.config || {}), ...(savedCfg.config || {}) },
      account: savedCfg.account || app.account,
      verified: savedCfg.verified ?? app.verified,
      verifiedInfo: savedCfg.verifiedInfo ?? app.verifiedInfo,
      lastVerifiedAt: savedCfg.lastVerifiedAt ?? app.lastVerifiedAt,
    };
  });
}

export function getConnectedPluginsList(): PlayMarketPluginApp[] {
  const ids = loadConnectedPluginIds();
  return getMergedPluginApps().filter((a) => ids.includes(a.id) && Boolean(a.account?.identifier));
}

export function buildPluginActionUrls(params: {
  app: Pick<PlayMarketPluginApp, 'id' | 'name' | 'packageName' | 'websiteUrl' | 'actionUrlTemplate' | 'config'>;
  payloadText: string;
  searchQuery?: string;
}) {
  const { app, payloadText, searchQuery } = params;
  const cleanText = (payloadText || '').slice(0, 1200);
  const cleanQuery = (searchQuery || payloadText || app.name).slice(0, 140).trim();
  const encText = encodeURIComponent(cleanText);
  const encQuery = encodeURIComponent(cleanQuery);
  const phone = (app.config?.whatsappPhone || '').replace(/[^0-9]/g, '');
  const email = encodeURIComponent(app.config?.emailTo || '');
  const subject = encodeURIComponent(`Orbi AI — ${app.name}`);

  const template = app.config?.customActionUrlTemplate || app.actionUrlTemplate;
  let webActionUrl = app.config?.websiteUrl || app.websiteUrl || `https://www.google.com/search?q=${encodeURIComponent(`${app.name} ${cleanQuery}`)}`;

  if (template) {
    webActionUrl = template
      .replace('{text}', encText)
      .replace('{query}', encQuery)
      .replace('{phone}', phone)
      .replace('{email}', email)
      .replace('{subject}', subject);
  }

  const pkg = app.packageName || 'com.android.chrome';
  const playStoreUrl = `https://play.google.com/store/apps/details?id=${encodeURIComponent(pkg)}`;

  let intentUrl = `intent://#Intent;action=android.intent.action.SEND;type=text/plain;package=${encodeURIComponent(pkg)};S.android.intent.extra.TEXT=${encText};S.browser_fallback_url=${encodeURIComponent(webActionUrl)};end`;

  const pkgLower = pkg.toLowerCase();
  if (pkgLower.includes('telegram')) {
    intentUrl = `tg://msg?text=${encText}`;
  } else if (pkgLower.includes('whatsapp')) {
    intentUrl = `whatsapp://send?${phone ? `phone=${phone}&` : ''}text=${encText}`;
  }

  return {
    webActionUrl,
    intentUrl,
    playStoreUrl,
  };
}
