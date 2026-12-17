// Reliable, cross-browser Web Speech API engine for Orbi AI
// Supports Text-to-Speech (TTS) with auto-resume & voice fallbacks,
// and Speech-to-Text (STT) with auto-retry and multi-language support.

export type SpeechLanguage = 'uz-UZ' | 'ru-RU' | 'en-US';

export type VoiceEmotion = 'insoniy' | 'vibe_coder' | 'muloyim' | 'donishmand';

export interface TTSOptions {
  lang?: SpeechLanguage | string;
  rate?: number;
  pitch?: number;
  gender?: 'female' | 'male';
  voiceURI?: string;
  emotion?: VoiceEmotion;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

// Clean markdown, code blocks and raw URLs before speaking
export function cleanTextForSpeech(text: string): string {
  if (!text) return '';
  return text
    // Replace code blocks with short description
    .replace(/```[\s\S]*?```/g, "Keltirilgan kod bloki mavjud.")
    .replace(/`([^`]+)`/g, '$1')
    // Remove links [title](url) -> title
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove raw URLs
    .replace(/https?:\/\/\S+/g, 'havola')
    // Strip markdown formatting symbols
    .replace(/[*_~#>-]/g, ' ')
    // Replace multiple spaces/newlines
    .replace(/\s+/g, ' ')
    .trim();
}

let keepAliveInterval: any = null;

function clearKeepAlive() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
    keepAliveInterval = null;
  }
}

// Get best available voice for language with optional gender preference
export function getBestVoice(lang: string, gender?: 'female' | 'male', voiceURI?: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // 0. If exact voiceURI specified
  if (voiceURI) {
    const byUri = voices.find((v) => v.voiceURI === voiceURI);
    if (byUri) return byUri;
  }

  const prefix = lang.slice(0, 2).toLowerCase();

  const isFemaleName = (name: string) =>
    /female|woman|girl|zira|susan|samantha|victoria|karen|alice|helena|anna|elena|daria|tatyana|seda|ayse/i.test(name);
  const isMaleName = (name: string) =>
    /male|man|boy|david|george|mark|alex|daniel|oliver|dmitry|pavel|maksim|ahmet|mehmet/i.test(name);

  const filterByGender = (list: SpeechSynthesisVoice[]) => {
    if (!gender) return list;
    const filtered = list.filter((v) => (gender === 'female' ? isFemaleName(v.name) : isMaleName(v.name)));
    return filtered.length > 0 ? filtered : list;
  };

  // 1. Exact language match
  const exact = voices.filter((v) => v.lang.toLowerCase() === lang.toLowerCase());
  if (exact.length > 0) return filterByGender(exact)[0];

  // 2. Starts with same prefix
  const prefixMatch = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (prefixMatch.length > 0) return filterByGender(prefixMatch)[0];

  // 3. For Uzbek (uz), Turkish (tr) voices sound remarkably natural and accurate phonetically
  if (prefix === 'uz') {
    const trVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('tr'));
    if (trVoices.length > 0) return filterByGender(trVoices)[0];
    const ruVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ru'));
    if (ruVoices.length > 0) return filterByGender(ruVoices)[0];
  }

  // 4. Default system voice
  const defaultVoice = voices.find((v) => v.default);
  if (defaultVoice) return defaultVoice;

  return voices[0] || null;
}

// Stop any active speech synthesis
export function stopSpeech(): void {
  clearKeepAlive();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.warn('stopSpeech error:', e);
    }
  }
}

// Speak text reliably across Chrome, Safari, Edge, Android
export function speakText(text: string, options: TTSOptions = {}): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis not supported');
    options.onError?.(new Error("Brauzeringizda ovozli o'qish qo'llab-quvvatlanmaydi"));
    return false;
  }

  stopSpeech();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    options.onEnd?.();
    return true;
  }

  // Split into chunks if too long (prevents Chrome 15s freeze bug)
  const maxChunkLength = 200;
  const sentences = cleaned.match(/[^.!?]+[.!?]+|\S+/g) || [cleaned];
  const chunks: string[] = [];
  let currentChunk = '';

  for (const s of sentences) {
    if ((currentChunk + ' ' + s).length > maxChunkLength && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = s;
    } else {
      currentChunk = currentChunk ? `${currentChunk} ${s}` : s;
    }
  }
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  if (chunks.length === 0) {
    options.onEnd?.();
    return true;
  }

  const lang = options.lang || 'uz-UZ';
  const targetVoice = getBestVoice(lang, options.gender, options.voiceURI);

  let currentIdx = 0;

  function speakNextChunk() {
    if (currentIdx >= chunks.length) {
      clearKeepAlive();
      options.onEnd?.();
      return;
    }

    const chunkText = chunks[currentIdx];
    currentIdx++;

    // Dynamic emotional prosody calculation
    let calculatedRate = options.rate ?? 1.0;
    let calculatedPitch = options.pitch ?? 1.0;
    const emotion = options.emotion || 'insoniy';

    // Base emotion presets
    if (emotion === 'vibe_coder') {
      calculatedRate *= 1.07;
      calculatedPitch *= 1.05;
    } else if (emotion === 'muloyim') {
      calculatedRate *= 0.93;
      calculatedPitch *= 0.98;
    } else if (emotion === 'donishmand') {
      calculatedRate *= 0.95;
      calculatedPitch *= 0.90;
    }

    // Sentence-level emotional intonation
    const trimmedChunk = chunkText.trim().toLowerCase();
    const isQuestion = trimmedChunk.endsWith('?');
    const isExclamation = trimmedChunk.endsWith('!') || /^(voy|ajoyib|qoyil|qarang|zo'r|ha|albatta|tabriklayman)\b/.test(trimmedChunk);
    const isEmpathetic = /(xavotir|xotirjam|hechqisi yo'q|do'stim|tushunaman|salomat|qo'rqmang)/.test(trimmedChunk);

    if (isQuestion) {
      // Human question intonation: slight rise in pitch at the end
      calculatedPitch += 0.12;
    } else if (isExclamation) {
      // Energetic human exclamation
      calculatedPitch += 0.14;
      calculatedRate += 0.04;
    } else if (isEmpathetic) {
      // Warm, gentle human comforting tone
      calculatedPitch -= 0.05;
      calculatedRate -= 0.05;
    } else if (emotion === 'insoniy') {
      // Micro-variance across sentences to eliminate flat robot monotone
      const microShift = (currentIdx % 2 === 0 ? 0.03 : -0.03);
      calculatedPitch += microShift;
    }

    // Bound values safely within SpeechSynthesis limits (0.1 to 2.0)
    calculatedRate = Math.min(1.8, Math.max(0.6, calculatedRate));
    calculatedPitch = Math.min(1.8, Math.max(0.6, calculatedPitch));

    const utterance = new SpeechSynthesisUtterance(chunkText);
    utterance.lang = lang;
    utterance.rate = calculatedRate;
    utterance.pitch = calculatedPitch;

    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    if (currentIdx === 1) {
      utterance.onstart = () => {
        options.onStart?.();
      };
    }

    utterance.onend = () => {
      speakNextChunk();
    };

    utterance.onerror = (e) => {
      // Chrome fires 'interrupted' or 'canceled' when stopSpeech is called, which is normal
      if (e.error === 'interrupted' || e.error === 'canceled') {
        clearKeepAlive();
        return;
      }
      console.warn('TTS chunk error:', e);
      // Try next chunk instead of dying
      if (currentIdx < chunks.length) {
        speakNextChunk();
      } else {
        clearKeepAlive();
        options.onError?.(e);
      }
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('TTS speak error:', err);
      clearKeepAlive();
      options.onError?.(err);
    }
  }

  // Workaround for Chrome browser bug: resume every 5 seconds so it doesn't freeze
  clearKeepAlive();
  keepAliveInterval = setInterval(() => {
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }
  }, 5000);

  speakNextChunk();
  return true;
}

// Request microphone permission explicitly
export async function requestMicrophoneAccess(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return true; // May still work with webkitSpeechRecognition
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Stop tracks immediately after getting permission
    stream.getTracks().forEach((track) => track.stop());
    return true;
  } catch (err) {
    console.warn('Microphone permission request failed:', err);
    return false;
  }
}

// Speech Recognition helper
export function checkSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  );
}
