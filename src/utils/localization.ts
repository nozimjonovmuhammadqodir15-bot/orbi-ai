// ======================================================================
// ORBI AI INTERFACE LOCALIZATION UTILITY (i18n & Dynamic Script Adaptation)
// Automatically reflects the language detected in conversation history.
// When Uzbek ('uz') is active, strictly uses the 2026 NEW Uzbek Latin
// alphabet (Ç ç, Ğ ğ, Ö ö, Ş ş).
// ======================================================================

export type SupportedLanguage = 'uz' | 'en' | 'ru' | 'tr';

export interface UIStrings {
  // Navigation & Header
  brandName: string;
  newChat: string;
  sidebar: string;
  login: string;
  coworkAndCode: string;
  adminPanel: string;
  settings: string;
  home: string;
  searchPlaceholder: string;
  voiceCall: string;

  // Empty State & Greeting
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  defaultFriendName: string;
  changeModel: string;

  // Chat Modes & Tabs
  modeChat: string;
  modeComputerUse: string;
  modeDeepSearch: string;
  modeAgent: string;
  modeSandbox3D: string;
  modeWeb: string;
  modeCode: string;
  modeMapsGrounding: string;
  audioTranscribe: string;
  musicStudio: string;
  gameStudio: string;

  // Input & Send
  inputPlaceholder: string;
  inputSending: string;
  send: string;
  disclaimer: string;

  // History & Sidebar
  chatHistory: string;
  today: string;
  yesterday: string;
  previous: string;
  deleteChat: string;

  // Cowork & Studio
  coworkTitle: string;
  editorTab: string;
  terminalTab: string;
  chromeTab: string;
  previewTab: string;
  runTest: string;
  save: string;
  saved: string;
  downloadZip: string;
  agentCommandPrompt: string;
  executeBtn: string;
  executing: string;
  quickCalculator: string;
  quickSecurity: string;
  quickTerminal: string;
  reactFlowchartTitle: string;
  statusThink: string;
  statusAct: string;
  statusObserve: string;
  statusFinish: string;

  // Common Actions
  cancel: string;
  confirm: string;
  close: string;
  error: string;
  success: string;
  copy: string;
  copied: string;
}

// 2026 Yangi O'zbek lotin alifbosi (Ç ç, Ğ ğ, Ö ö, Ş ş)
export const STRINGS_UZ: UIStrings = {
  brandName: 'Orbi AI',
  newChat: 'Yangi suhbat',
  sidebar: 'Yon panel',
  login: 'Kiriş',
  coworkAndCode: 'Cowork & Kod',
  adminPanel: 'Admin Paneli',
  settings: 'Sozlamalar',
  home: 'Boş sahifa',
  searchPlaceholder: 'Qidiriş...',
  voiceCall: 'Ovozli muloqot',

  greetingMorning: 'Xayrli tong',
  greetingAfternoon: 'Xayrli kun',
  greetingEvening: 'Xayrli oqşom',
  defaultFriendName: 'Döstimiz',
  changeModel: 'Özgartiiriş',

  modeChat: 'Çat',
  modeComputerUse: 'Kompyuter Boşqaruvi',
  modeDeepSearch: 'Çuqur Qidiriş (0.1s)',
  modeAgent: 'AI-Agent',
  modeSandbox3D: '3D Sandbox',
  modeWeb: 'Veb',
  modeCode: 'Kod Studiyasi',
  modeMapsGrounding: 'Xarita (Maps)',
  audioTranscribe: 'Ovozni matnga',
  musicStudio: 'Musiqa Studiyasi',
  gameStudio: 'Öyin Studiyasi',

  inputPlaceholder: 'Orbi AIga savol yoki topşiriq bering...',
  inputSending: 'Javob tayyorlanmoqda...',
  send: 'Yuboriş',
  disclaimer: 'Orbi AI xato qilişi mumkin. Muhim ma\'lumotlarni tekşiring.',

  chatHistory: 'Suhbatlar tarixi',
  today: 'Bugun',
  yesterday: 'Keça',
  previous: 'Oldingi',
  deleteChat: 'Öçiriş',

  coworkTitle: 'Cowork & Kod Muharriri',
  editorTab: 'Kod Muharriri',
  terminalTab: 'Terminal',
  chromeTab: 'Chrome (Dual-Cursor)',
  previewTab: 'Jonli Köriniş',
  runTest: 'Sinovdan ötqaziş',
  save: 'Saqlaş',
  saved: 'Saqlangan',
  downloadZip: 'ZIP yuklab oliş',
  agentCommandPrompt: 'Orbi Agentiga topşiriq bering (masalan: "Kalkulyator yoz va işlat")...',
  executeBtn: 'Bajariş',
  executing: 'Işlamoqda...',
  quickCalculator: '🚀 Kalkulyator dasturi',
  quickSecurity: '🛡️ Kiberxavfsizlik testi',
  quickTerminal: '⚡ Terminalda işlatiş',
  reactFlowchartTitle: 'Agent ReAct Sikli (Think-Act-Observe)',
  statusThink: '1. THINK (Fikrlaş)',
  statusAct: '2. ACT (Harakat)',
  statusObserve: '3. OBSERVE (Kuzatiş)',
  statusFinish: '4. REFINEMENT (Yakun)',

  cancel: 'Bekor qiliş',
  confirm: 'Tasdiqlaş',
  close: 'Yopiş',
  error: 'Xatolik',
  success: 'Muvaffaqiyatli',
  copy: 'Nusxa oliş',
  copied: 'Nusxalandi',
};

export const STRINGS_EN: UIStrings = {
  brandName: 'Orbi AI',
  newChat: 'New chat',
  sidebar: 'Sidebar',
  login: 'Log in',
  coworkAndCode: 'Cowork & Code',
  adminPanel: 'Admin Panel',
  settings: 'Settings',
  home: 'Home',
  searchPlaceholder: 'Search...',
  voiceCall: 'Voice Call',

  greetingMorning: 'Good morning',
  greetingAfternoon: 'Good afternoon',
  greetingEvening: 'Good evening',
  defaultFriendName: 'Friend',
  changeModel: 'Change',

  modeChat: 'Chat',
  modeComputerUse: 'Computer Use',
  modeDeepSearch: 'Deep Search (0.1s)',
  modeAgent: 'AI-Agent',
  modeSandbox3D: 'Sandbox 3D',
  modeWeb: 'Web',
  modeCode: 'Code Studio',
  modeMapsGrounding: 'Maps AI',
  audioTranscribe: 'Audio Transcribe',
  musicStudio: 'Music Studio',
  gameStudio: 'Game Studio',

  inputPlaceholder: 'Ask Orbi AI anything or give a task...',
  inputSending: 'Generating response...',
  send: 'Send',
  disclaimer: 'Orbi AI can make mistakes. Verify important info.',

  chatHistory: 'Chat history',
  today: 'Today',
  yesterday: 'Yesterday',
  previous: 'Previous',
  deleteChat: 'Delete',

  coworkTitle: 'Cowork & Code Studio',
  editorTab: 'Code Editor',
  terminalTab: 'Terminal',
  chromeTab: 'Chrome (Dual-Cursor)',
  previewTab: 'Live Preview',
  runTest: 'Run & Test',
  save: 'Save',
  saved: 'Saved',
  downloadZip: 'Download ZIP',
  agentCommandPrompt: 'Instruct Orbi Agent (e.g. "Create a calculator script and run")...',
  executeBtn: 'Execute',
  executing: 'Working...',
  quickCalculator: '🚀 Calculator script',
  quickSecurity: '🛡️ Security test',
  quickTerminal: '⚡ Run in terminal',
  reactFlowchartTitle: 'Agent ReAct Cycle (Think-Act-Observe)',
  statusThink: '1. THINK (Planning)',
  statusAct: '2. ACT (Coding)',
  statusObserve: '3. OBSERVE (Testing)',
  statusFinish: '4. REFINEMENT (Complete)',

  cancel: 'Cancel',
  confirm: 'Confirm',
  close: 'Close',
  error: 'Error',
  success: 'Success',
  copy: 'Copy',
  copied: 'Copied',
};

export const STRINGS_RU: UIStrings = {
  brandName: 'Orbi AI',
  newChat: 'Новый чат',
  sidebar: 'Боковая панель',
  login: 'Войти',
  coworkAndCode: 'Cowork & Код',
  adminPanel: 'Панель администратора',
  settings: 'Настройки',
  home: 'Главная',
  searchPlaceholder: 'Поиск...',
  voiceCall: 'Голосовой звонок',

  greetingMorning: 'Доброе утро',
  greetingAfternoon: 'Добрый день',
  greetingEvening: 'Добрый вечер',
  defaultFriendName: 'Друг',
  changeModel: 'Сменить',

  modeChat: 'Чат',
  modeComputerUse: 'Управление компьютером',
  modeDeepSearch: 'Глубокий поиск (0.1с)',
  modeAgent: 'AI-Агент',
  modeSandbox3D: 'Песочница 3D',
  modeWeb: 'Веб',
  modeCode: 'Студия кода',
  modeMapsGrounding: 'Карты (Maps)',
  audioTranscribe: 'Транскрибация',
  musicStudio: 'Студия музыки',
  gameStudio: 'Игровая студия',

  inputPlaceholder: 'Задайте вопрос или дайте задачу Orbi AI...',
  inputSending: 'Генерация ответа...',
  send: 'Отправить',
  disclaimer: 'Orbi AI может ошибаться. Проверяйте важную информацию.',

  chatHistory: 'История чатов',
  today: 'Сегодня',
  yesterday: 'Вчера',
  previous: 'Ранее',
  deleteChat: 'Удалить',

  coworkTitle: 'Студия Cowork & Код',
  editorTab: 'Редактор кода',
  terminalTab: 'Терминал',
  chromeTab: 'Chrome (Два курсора)',
  previewTab: 'Предпросмотр',
  runTest: 'Запустить тест',
  save: 'Сохранить',
  saved: 'Сохранено',
  downloadZip: 'Скачать ZIP',
  agentCommandPrompt: 'Дайте задачу агенту Orbi (напр.: "Напиши калькулятор и запусти")...',
  executeBtn: 'Выполнить',
  executing: 'Выполняется...',
  quickCalculator: '🚀 Скрипт калькулятора',
  quickSecurity: '🛡️ Тест безопасности',
  quickTerminal: '⚡ Запустить в терминале',
  reactFlowchartTitle: 'Цикл ReAct агента (Think-Act-Observe)',
  statusThink: '1. THINK (Анализ)',
  statusAct: '2. ACT (Действие)',
  statusObserve: '3. OBSERVE (Наблюдение)',
  statusFinish: '4. REFINEMENT (Завершение)',

  cancel: 'Отмена',
  confirm: 'Подтвердить',
  close: 'Закрыть',
  error: 'Ошибка',
  success: 'Успешно',
  copy: 'Копировать',
  copied: 'Скопировано',
};

export const STRINGS_TR: UIStrings = {
  brandName: 'Orbi AI',
  newChat: 'Yeni sohbet',
  sidebar: 'Kenar çubuğu',
  login: 'Giriş yap',
  coworkAndCode: 'Cowork & Kod',
  adminPanel: 'Yönetici Paneli',
  settings: 'Ayarlar',
  home: 'Ana sayfa',
  searchPlaceholder: 'Ara...',
  voiceCall: 'Sesli Arama',

  greetingMorning: 'Günaydın',
  greetingAfternoon: 'Tünaydın',
  greetingEvening: 'İyi akşamlar',
  defaultFriendName: 'Dostum',
  changeModel: 'Değiştir',

  modeChat: 'Sohbet',
  modeComputerUse: 'Bilgisayar Kullanımı',
  modeDeepSearch: 'Derin Arama (0.1s)',
  modeAgent: 'AI-Ajan',
  modeSandbox3D: '3D Sandbox',
  modeWeb: 'Web',
  modeCode: 'Kod Stüdyosu',
  modeMapsGrounding: 'Harita (Maps)',
  audioTranscribe: 'Sesi Yazıya Çevir',
  musicStudio: 'Müzik Stüdyosu',
  gameStudio: 'Oyun Stüdyosu',

  inputPlaceholder: 'Orbi AI\'a bir soru sorun veya görev verin...',
  inputSending: 'Cevap hazırlanıyor...',
  send: 'Gönder',
  disclaimer: 'Orbi AI hata yapabilir. Önemli bilgileri doğrulayın.',

  chatHistory: 'Sohbet geçmişi',
  today: 'Bugün',
  yesterday: 'Dün',
  previous: 'Önceki',
  deleteChat: 'Sil',

  coworkTitle: 'Cowork & Kod Stüdyosu',
  editorTab: 'Kod Düzenleyici',
  terminalTab: 'Terminal',
  chromeTab: 'Chrome (Çift İmleç)',
  previewTab: 'Canlı Önizleme',
  runTest: 'Testi Çalıştır',
  save: 'Kaydet',
  saved: 'Kaydedildi',
  downloadZip: 'ZIP İndir',
  agentCommandPrompt: 'Orbi Ajanına görev verin (örn: "Hesap makinesi yaz ve çalıştır")...',
  executeBtn: 'Çalıştır',
  executing: 'Çalışıyor...',
  quickCalculator: '🚀 Hesap makinesi',
  quickSecurity: '🛡️ Güvenlik testi',
  quickTerminal: '⚡ Terminalde çalıştır',
  reactFlowchartTitle: 'Ajan ReAct Döngüsü (Think-Act-Observe)',
  statusThink: '1. THINK (Planlama)',
  statusAct: '2. ACT (Eylem & Kod)',
  statusObserve: '3. OBSERVE (Gözlem)',
  statusFinish: '4. REFINEMENT (Sonuç)',

  cancel: 'İptal',
  confirm: 'Onayla',
  close: 'Kapat',
  error: 'Hata',
  success: 'Başarılı',
  copy: 'Kopyala',
  copied: 'Kopyalandı',
};

export const LOCALIZATION_DICTIONARY: Record<SupportedLanguage, UIStrings> = {
  uz: STRINGS_UZ,
  en: STRINGS_EN,
  ru: STRINGS_RU,
  tr: STRINGS_TR,
};

/**
 * Robust Language Detector from text or message history.
 * Detects Russian (Cyrillic), English, Turkish, or Uzbek.
 */
export function detectLanguage(text: string): SupportedLanguage {
  if (!text || typeof text !== 'string') return 'uz';
  const clean = text.trim();
  if (!clean) return 'uz';

  // 1. Russian / Cyrillic Detection:
  // If there are 3+ Cyrillic letters or prominent Russian words
  const cyrillicMatch = clean.match(/[а-яА-ЯёЁ]/g);
  if (cyrillicMatch && cyrillicMatch.length >= 3) {
    // Check if it's Russian or Uzbek Cyrillic (ў, ғ, ҳ, қ)
    const uzCyrillic = clean.match(/[ўғҳқЎҒҲҚ]/g);
    if (!uzCyrillic || cyrillicMatch.length > (uzCyrillic.length * 3)) {
      return 'ru';
    }
  }

  // 2. Turkish specific characters & frequent particles
  if (/[çğıöşüÇĞİÖŞÜ]/i.test(clean)) {
    const trWords = /\b(ve|bir|bu|ne|için|ile|nasıl|merhaba|lütfen|tamam|evet|hayır|yap|et|güzel)\b/i;
    if (trWords.test(clean) || /\b(nasılsın|teşekkür|ederim|selam)\b/i.test(clean)) {
      return 'tr';
    }
  }

  // 3. Uzbek specific words & 2026/classic markers
  const uzPatterns = [
    /\b(men|sen|u|biz|siz|ular|va|ham|uchun|bilan|qanday|qanaqa|nima|qil|qilish|yoz|salom|kerak|xullas|hop|ha|yo'q|rahmat|toshkent|o'zbek|o'zbekiston|yaxshi|ishla)\b/i,
    /\b(meni|seni|menga|senga|buni|shuni|shu|o'sha|qachon|qayerda|bor|yoq|dastur|savol|buyruq|yarat)\b/i,
    /\b(men|sen|uçun|qanday|qanaqa|yoz|qil|yaxşi|döst|şahar|toğ|çoy|ğoya|örgan|öquvçi|işla)\b/i,
    /(\bo'|\bg'|\bsh|\bch|oʻ|gʻ|ö|ğ|ş|ç)/i
  ];
  let uzScore = 0;
  for (const p of uzPatterns) {
    if (p.test(clean)) uzScore++;
  }

  // 4. English frequent markers
  const enPatterns = [
    /\b(the|is|are|am|was|were|have|has|had|do|does|did|will|would|can|could|should|what|how|why|when|where|who|which)\b/i,
    /\b(this|that|these|those|there|here|and|but|or|not|with|from|for|about|into|through|after|before)\b/i,
    /\b(create|write|code|make|generate|build|help|please|hello|hi|hey|thanks|thank|you|show|explain)\b/i,
  ];
  let enScore = 0;
  for (const p of enPatterns) {
    if (p.test(clean)) enScore++;
  }

  if (uzScore > 0 && uzScore >= enScore) {
    return 'uz';
  }
  if (enScore > uzScore) {
    return 'en';
  }

  // Default to uz if ambiguous
  return 'uz';
}

/**
 * Detect language from conversation history (checks last user messages first).
 */
export function detectLanguageFromHistory(
  messages: Array<{ text?: string; content?: string; role?: string; sender?: string }>
): SupportedLanguage {
  if (!messages || messages.length === 0) return 'uz';

  // Check from most recent user messages backwards
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const isUser = msg.role === 'user' || msg.sender === 'user';
    const text = msg.text || msg.content || '';
    if (isUser && text.trim().length > 2) {
      const detected = detectLanguage(text);
      return detected;
    }
  }

  // If no user messages found, check any message
  for (let i = messages.length - 1; i >= 0; i--) {
    const text = messages[i].text || messages[i].content || '';
    if (text.trim().length > 3) {
      return detectLanguage(text);
    }
  }

  return 'uz';
}

/**
 * Get localized strings for given language
 */
export function getUIStrings(lang: SupportedLanguage = 'uz'): UIStrings {
  return LOCALIZATION_DICTIONARY[lang] || STRINGS_UZ;
}

/**
 * Transform text into 2026 New Uzbek Latin Orthography
 * Safely preserves code blocks, inline code, URLs, and HTML tags.
 */
export function transformToNewUzbekAlphabet(text: string): string {
  if (!text || typeof text !== 'string') return '';

  // Protect code fences, inline code, URLs, and markdown links
  const placeholders: string[] = [];
  let tokenIndex = 0;

  // 1. Triple-backtick code blocks
  let protectedText = text.replace(/```[\s\S]*?```/g, (match) => {
    const token = `__CODE_BLOCK_${tokenIndex++}__`;
    placeholders.push(match);
    return token;
  });

  // 2. Single-backtick inline code
  protectedText = protectedText.replace(/`[^`\n]+`/g, (match) => {
    const token = `__INLINE_CODE_${tokenIndex++}__`;
    placeholders.push(match);
    return token;
  });

  // 3. URLs (https://... or http://...)
  protectedText = protectedText.replace(/https?:\/\/[^\s\)\>\]]+/g, (match) => {
    const token = `__URL_LINK_${tokenIndex++}__`;
    placeholders.push(match);
    return token;
  });

  // 4. HTML tags (<...>)
  protectedText = protectedText.replace(/<\/?[a-zA-Z][^>\n]*>/g, (match) => {
    const token = `__HTML_TAG_${tokenIndex++}__`;
    placeholders.push(match);
    return token;
  });

  // Apply 2026 4 substitution rules:
  // Sh / sh -> Ş / ş
  // Ch / ch -> Ç / ç
  // O' / o' -> Ö / ö
  // G' / g' -> Ğ / ğ

  // Uppercase variations
  protectedText = protectedText
    .replace(/SH/g, 'Ş')
    .replace(/Sh/g, 'Ş')
    .replace(/sh/g, 'ş')
    .replace(/CH/g, 'Ç')
    .replace(/Ch/g, 'Ç')
    .replace(/ch/g, 'ç')
    // O' variations: O', Oʻ, O‘, O’
    .replace(/O['ʻ‘`’]/g, 'Ö')
    .replace(/o['ʻ‘`’]/g, 'ö')
    // G' variations: G', Gʻ, G‘, G’
    .replace(/G['ʻ‘`’]/g, 'Ğ')
    .replace(/g['ʻ‘`’]/g, 'ğ');

  // Restore protected blocks in reverse order
  for (let i = tokenIndex - 1; i >= 0; i--) {
    protectedText = protectedText
      .replace(`__CODE_BLOCK_${i}__`, placeholders[i] || '')
      .replace(`__INLINE_CODE_${i}__`, placeholders[i] || '')
      .replace(`__URL_LINK_${i}__`, placeholders[i] || '')
      .replace(`__HTML_TAG_${i}__`, placeholders[i] || '');
  }

  return protectedText;
}

/**
 * Til kodi bo'yicha bayroq emojisini qaytaruvchi lug'at va funksiya
 */
export const LANGUAGE_FLAGS: Record<string, string> = {
  uz: '🇺🇿',
  en: '🇺🇸',
  ru: '🇷🇺',
  tr: '🇹🇷',
  ar: '🇸🇦',
  de: '🇩🇪',
  fr: '🇫🇷',
  es: '🇪🇸',
  zh: '🇨🇳',
  ja: '🇯🇵',
  ko: '🇰🇷',
  it: '🇮🇹',
  default: '🇺🇿',
};

export function getLanguageFlag(lang?: string): string {
  if (!lang) return '🇺🇿';
  const clean = lang.trim().toLowerCase();
  return LANGUAGE_FLAGS[clean] || '🇺🇿';
}

/**
 * Har bir chat sessiyasi uchun sarlavha yoniga ushbu suhbat olib borilayotgan tilni
 * bildiruvchi bayroq emoji qo'shadigan funksiya.
 * 
 * @param session Chat sessiyasi obyekti (xabarlar ro'yxati, sarlavha va ixtiyoriy til kodi)
 * @returns Suhbat tili bayroq emojisi (masalan: 🇺🇿, 🇷🇺, 🇺🇸, 🇹🇷, 🇸🇦)
 */
export function getSessionLanguageFlag(session: {
  messages?: Array<{ content?: string; role?: string }>;
  title?: string;
  language?: string;
}): string {
  if (!session) return '🇺🇿';

  // 1. Agar sessiyada bevosita til ko'rsatilgan bo'lsa
  if (session.language) {
    return getLanguageFlag(session.language);
  }

  // 2. Sessiyadagi xabarlar (foydalanuvchi va assistent yozishmalari) asosida tilni aniqlash
  if (session.messages && session.messages.length > 0) {
    const detected = detectLanguageFromHistory(session.messages);
    return getLanguageFlag(detected);
  }

  // 3. Agar hali xabarlar bo'lmasa, sessiya sarlavhasidan tilni aniqlash
  if (session.title && session.title !== 'Yangi suhbat' && session.title !== 'New chat') {
    const detected = detectLanguage(session.title);
    return getLanguageFlag(detected);
  }

  return '🇺🇿';
}

/**
 * Chat sessiyasi sarlavhasiga ushbu suhbat olib borilayotgan til bayrog'ini
 * avtomatik qo'shib formatlovchi yordamchi funksiya.
 */
export function formatSessionTitleWithFlag(session: {
  messages?: Array<{ content?: string; role?: string }>;
  title?: string;
  language?: string;
}): string {
  const flag = getSessionLanguageFlag(session);
  const rawTitle = session.title || 'Yangi suhbat';
  const cleanTitle = rawTitle.replace(/^[\p{Emoji}\u200d\s]+/u, '').trim();
  return `${flag} ${cleanTitle || rawTitle}`;
}
