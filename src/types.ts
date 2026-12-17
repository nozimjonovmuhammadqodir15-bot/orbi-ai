export type AIMode = 
  | 'general' 
  | 'web_search' 
  | 'deep_search'
  | 'agent'
  | 'computer_use'
  | 'code' 
  | 'data_analysis' 
  | 'video_search'
  | 'maps_grounding';

export interface ComputerUseAction {
  id: string;
  stepNumber: number;
  type: 'mouse_move' | 'click' | 'type' | 'scroll' | 'screenshot' | 'navigate' | 'finish';
  target?: string;
  value?: string;
  x?: number; // percentage coordinates 0-100%
  y?: number;
  description: string;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  screenshotUrl?: string;
  timestamp: number;
}

export interface ComputerUseLiveItem {
  title: string;
  subtitle?: string;
  url?: string;
  x: number;
  y: number;
}

export interface ComputerUsePendingConfirmation {
  id: string;
  service: 'gmail_send' | 'docs_create';
  title: string;
  description: string;
  payload: Record<string, any>;
  status?: 'pending' | 'confirmed' | 'cancelled';
  resultUrl?: string;
}

export interface ComputerUseExecution {
  id: string;
  deviceType: 'desktop' | 'phone';
  goal: string;
  currentUrl: string;
  browserTitle: string;
  status: 'planning' | 'running' | 'paused' | 'completed' | 'failed';
  actions: ComputerUseAction[];
  cursorX: number;
  cursorY: number;
  isClicking: boolean;
  viewportContent?: string;
  summary?: string;
  pluginId?: string;
  pluginName?: string;
  accountIdentifier?: string;
  livePageData?: {
    title: string;
    url: string;
    domain: string;
    excerpt: string;
    items: ComputerUseLiveItem[];
    isRealFetch: boolean;
  };
  pendingConfirmation?: ComputerUsePendingConfirmation;
}

export type SubscriptionPlan = 'free' | 'pro' | 'plus' | 'vip';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
  joinedAt: number;
  plan: SubscriptionPlan;
  messagesToday?: number;
  lastResetDate?: string;
}

export interface AdminAnalyticsSummary {
  totalVisitors: number;
  todayVisitors: number;
  totalMessages: number;
  registeredUsersCount: number;
  activeNow: number;
  modeStats: Record<string, number>;
  topTopics: { topic: string; count: number; category: string }[];
  recentQueries: {
    id: string;
    query: string;
    mode: string;
    time: string;
    userType: 'guest' | 'registered';
  }[];
}

export type EmotionType = 
  | 'joy' 
  | 'curious' 
  | 'anxious' 
  | 'frustrated' 
  | 'sad' 
  | 'calm' 
  | 'neutral';

export interface EmotionAnalysis {
  emotion: EmotionType;
  label: string;
  emoji: string;
  sentimentScore: number; // -1.0 to 1.0
  toneAdvice: string;
  confidence: number;
}

export type UzbekDialect = 
  | 'adabiy'
  | 'toshkent'
  | 'samarqand_buxoro'
  | 'vodiy'
  | 'xorazm'
  | 'surxon_qashqa'
  | 'navoiy_mumtoz'
  | 'qodiriy_nasr';

export interface MarketTicker {
  symbol: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
  category: 'crypto' | 'forex' | 'metal' | 'index' | 'uzbekistan';
}

export interface DeepSearchItem {
  id: string;
  title: string;
  snippet: string;
  url: string;
  source: string;
  publishedTime?: string;
  category?: 'news' | 'market' | 'academic' | 'general';
}

export interface AgentStep {
  id: string;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  actionType: 'plan' | 'tool_call' | 'verify' | 'execute' | 'output';
  detail?: string;
  thought?: string;
  tool?: string;
  toolInput?: any;
  observation?: any;
  timestamp?: number;
}

export interface AgentArtifact {
  id: string;
  type: 'email' | 'calendar' | 'code' | 'report' | 'deploy';
  title: string;
  fileName: string;
  content: string;
  actionUrl?: string;
}

export interface AgentExecutionResult {
  taskId: string;
  goal: string;
  status: 'completed' | 'in_progress' | 'failed';
  steps: AgentStep[];
  summary: string;
  artifacts?: AgentArtifact[];
}

export type AIModelId =
  | 'gemini-3.5-flash-lite'
  | 'gemini-3.1-pro-preview'
  | 'gemini-3.5-flash'
  | 'gemini-3.1-flash-lite'
  | 'gemini-3.8-live'
  | 'gemini-3.8-flash'
  | 'gemini-thinking'
  | 'gpt-6-astra'
  | 'meshy-4-ultra'
  | 'rodin-gen2'
  | 'tripo-2-0'
  | 'claude-3-7-sonnet'
  | 'claude-3-5-haiku'
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'o3-mini'
  | 'deepseek-r1'
  | 'deepseek-v3';

export type ChatbotRoleId = 
  | 'general'
  | 'code_expert'
  | 'fast_assistant'
  | 'tutor'
  | 'translator'
  | 'live_voice';

export interface ChatbotRoleMeta {
  id: ChatbotRoleId;
  name: string;
  badge: string;
  description: string;
  recommendedModel: AIModelId;
  systemInstruction: string;
  icon: string;
}

export interface AIModelMeta {
  id: AIModelId;
  name: string;
  provider: 'Orbi AI' | 'Anthropic' | 'OpenAI' | 'Google' | 'DeepSeek' | string;
  category: string;
  badge?: string;
  description: string;
  color: string;
  bgLight: string;
  tag: string;
}

export interface WebSource {
  title: string;
  url: string;
  snippet?: string;
}

export interface MapsSource {
  title: string;
  uri: string;
  placeId?: string;
  reviewSnippets?: {
    text: string;
    author?: string;
    rating?: number;
  }[];
}

export interface VideoItem {
  title: string;
  channel?: string;
  url: string;
  youtubeId?: string;
  description?: string;
  duration?: string;
}

export interface ChartDataBlock {
  type: 'bar' | 'line' | 'pie' | 'area';
  title: string;
  data: { label: string; value: number }[];
}

export interface FileAttachment {
  name: string;
  type: string;
  size: number;
  text?: string;
  data?: string;
  mimeType?: string;
  previewUrl?: string;
}

export interface ThinkingStep {
  id: string;
  type: 'thinking' | 'search' | 'fetch' | 'verify';
  title: string;
  detail?: string;
  timestamp?: number;
  duration?: number;
  sourceUrl?: string;
  sourceDomain?: string;
}

export interface CognitiveTrace {
  elapsedSeconds: number;
  statusText?: string;
  isCompleted?: boolean;
  searchQuery?: string;
  fetchedSource?: {
    title: string;
    url?: string;
    domain?: string;
  };
  steps: ThinkingStep[];
}

export interface WebsiteTechItem {
  name: string;
  category: 'framework' | 'library' | 'cms' | 'styling' | 'analytics' | 'hosting' | 'server' | 'other';
  version?: string;
  icon?: string;
  description?: string;
}

export interface WebsiteInspectionData {
  url: string;
  domain: string;
  title: string;
  description?: string;
  statusCode: number;
  responseTimeMs: number;
  favicon?: string;
  techStack: WebsiteTechItem[];
  metaTags: Record<string, string>;
  headings: { level: number; text: string }[];
  scriptsCount: number;
  stylesheetsCount: number;
  imagesCount: number;
  formsCount: number;
  rawHtmlSnippet: string;
  fullHtmlLength: number;
  plainTextPreview: string;
  server?: string;
  contentType?: string;
  isHttps: boolean;
  inspectedAt: number;
}

export interface PluginExecutionData {
  pluginId: string;
  appName: string;
  packageName: string;
  actionTitle: string;
  payloadText: string;
  searchQuery?: string;
  connectionMode?: 'google_workspace' | 'intent_share' | 'telegram_bot' | 'whatsapp_direct' | 'email_compose' | 'webhook_api' | 'web_bridge';
  intentUrl?: string;
  webActionUrl?: string;
  playStoreUrl?: string;
  canDirectSend?: boolean;
  delivered?: boolean;
  deliveryInfo?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  mode?: AIMode;
  model?: AIModelId;
  sources?: WebSource[];
  mapsSources?: MapsSource[];
  videos?: VideoItem[];
  chartData?: ChartDataBlock;
  attachments?: FileAttachment[];
  emotion?: EmotionAnalysis;
  dialect?: UzbekDialect;
  cognitiveTrace?: CognitiveTrace;
  agentResult?: AgentExecutionResult;
  computerExecution?: ComputerUseExecution;
  deepSearchResults?: DeepSearchItem[];
  pluginExecution?: PluginExecutionData;
  generatedImage?: {
    url: string;
    prompt: string;
    aspectRatio?: string;
    style?: string;
  };
  generatedVideo?: {
    url: string;
    prompt: string;
    aspectRatio?: string;
    duration?: string;
  };
  generatedMusic?: {
    url: string;
    prompt: string;
    lyrics?: string;
    model?: string;
    mimeType?: string;
  };
  websiteInspection?: WebsiteInspectionData;
  isError?: boolean;
  isQuotaExceeded?: boolean;
  isAutoFixed?: boolean;
  isStreaming?: boolean;
  preparingStep?: 'analyzing' | 'searching' | 'writing' | 'done';
  hasSearch?: boolean;
  searchQuery?: string;
  thoughts?: string;
  originalError?: string;
  autoFixNote?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  mode: AIMode;
  model?: AIModelId;
  messages: Message[];
}
