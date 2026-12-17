import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  ArrowUp, 
  Plus, 
  Mic, 
  MicOff, 
  X, 
  FileText, 
  Sparkles,
  Paperclip,
  Radio,
  Image as ImageIcon,
  FileSpreadsheet,
  FileCode,
  File,
  Upload,
  AlertCircle,
  Zap,
  Bot,
  Code2,
  Globe,
  MessageSquare,
  Languages,
  Smile,
  ChevronDown,
  Monitor,
  Lock,
  Camera,
  Video,
  Square,
  Plug,
  MapPin,
  AudioLines,
  Loader2
} from 'lucide-react';
import { AIMode, FileAttachment, AIModelId, UzbekDialect, EmotionAnalysis, UserAccount } from '../types';
import { PlayMarketPluginApp } from '../utils/plugins';
import { VoiceWaveVisualizer } from './VoiceWaveVisualizer';
import { requestMicrophoneAccess } from '../utils/speechEngine';
import { getModelMeta } from '../data/aiModels';
import { CameraCaptureModal } from './CameraCaptureModal';
import { getUIStrings, SupportedLanguage } from '../utils/localization';

interface InputAreaProps {
  onSendMessage: (message: string, attachments: FileAttachment[]) => void;
  isLoading: boolean;
  currentMode: AIMode;
  currentModel?: AIModelId;
  currentDialect?: UzbekDialect;
  lang?: SupportedLanguage;
  onOpenModelSelector?: () => void;
  onSelectMode: (mode: AIMode) => void;
  onSelectDialect?: (dialect: UzbekDialect) => void;
  onOpenLinguisticsModal?: () => void;
  onOpenDeepSearchModal?: () => void;
  onOpenVoiceCall?: () => void;
  onOpenMediaStudio?: () => void;
  onOpenPluginsModal?: () => void;
  connectedPlugins?: PlayMarketPluginApp[];
  activePlugin?: PlayMarketPluginApp | null;
  onSelectActivePlugin?: (plugin: PlayMarketPluginApp | null) => void;
  onOpenAuth?: (featureName?: string) => void;
  onOpenPricingModal?: () => void;
  onStopGenerating?: () => void;
  currentUser?: UserAccount | null;
  isCentered?: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({
  onSendMessage,
  isLoading,
  currentMode,
  currentModel = 'gemini-3.8-flash',
  currentDialect = 'adabiy',
  lang = 'uz',
  onOpenModelSelector,
  onSelectMode,
  onSelectDialect,
  onOpenLinguisticsModal,
  onOpenDeepSearchModal,
  onOpenVoiceCall,
  onOpenMediaStudio,
  onOpenPluginsModal,
  connectedPlugins = [],
  activePlugin = null,
  onSelectActivePlugin,
  onOpenAuth,
  onOpenPricingModal,
  onStopGenerating,
  currentUser,
  isCentered = false,
}) => {
  const modelMeta = getModelMeta(currentModel);
  const ui = getUIStrings(lang);
  const [showPluginsMenu, setShowPluginsMenu] = useState(false);
  const pluginsMenuRef = useRef<HTMLDivElement>(null);
  const userPlanKey = (currentUser?.plan || 'free') as 'free' | 'pro' | 'plus' | 'vip';
  const planLimitsMap: Record<'free' | 'pro' | 'plus' | 'vip', { daily: number; maxChars: number; name: string }> = {
    free: { daily: 10, maxChars: 500, name: 'Free' },
    pro: { daily: 50, maxChars: 1500, name: 'Pro' },
    plus: { daily: 150, maxChars: 3000, name: 'Plus' },
    vip: { daily: 500, maxChars: 6000, name: 'VIP' },
  };
  const activePlanLimit = planLimitsMap[userPlanKey] || planLimitsMap.free;
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [inputVoiceLang, setInputVoiceLang] = useState<'uz-UZ' | 'ru-RU' | 'en-US'>('uz-UZ');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [cameraInitialMode, setCameraInitialMode] = useState<'photo' | 'video'>('photo');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraPhotoRef = useRef<HTMLInputElement>(null);
  const nativeCameraVideoRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const [showDialectDropdown, setShowDialectDropdown] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioUploadRef = useRef<HTMLInputElement>(null);

  // Real-time frontend emotional intelligence detection for voice & text
  const liveEmotion = useMemo(() => {
    const activeInput = (speechTranscript || text).toLowerCase();
    if (!activeInput.trim() || activeInput.length < 3) return null;
    if (/(rahmat|zo'r|ajoyib|qoyil|barakalla|xursand|super|yaxshi|sevaman|muvaffaqiyat|salom)/.test(activeInput)) {
      return { label: 'Mamnun & Quvonchli', emoji: '😊', color: 'text-amber-300 border-amber-500/30 bg-amber-500/10' };
    }
    if (/(xato|ishlamayapti|buzildi|yomon|jahl|asab|achig'|muammo|bo'lmayapti|charchadim)/.test(activeInput)) {
      return { label: 'Asabiylashgan / Norozi', emoji: '😤', color: 'text-red-300 border-red-500/30 bg-red-500/10' };
    }
    if (/(qo'rq|xavotir|vahima|tashvish|shoshil|stress|ulgur)/.test(activeInput)) {
      return { label: 'Xavotirli', emoji: '😟', color: 'text-orange-300 border-orange-500/30 bg-orange-500/10' };
    }
    if (/(qanday|nima|nega|qanaqa|qanday qilib|iloji bormi|tushunmadim|bormi|qayerda)/.test(activeInput)) {
      return { label: 'Qiziquvchan', emoji: '🧐', color: 'text-sky-300 border-sky-500/30 bg-sky-500/10' };
    }
    return { label: 'Vazmin & Xotirjam', emoji: '😌', color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' };
  }, [speechTranscript, text]);

  // Close attach & plugins menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        attachMenuRef.current &&
        !attachMenuRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest('#btn-attach-file')
      ) {
        setShowAttachMenu(false);
      }
      if (
        pluginsMenuRef.current &&
        !pluginsMenuRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest('#btn-input-plugins')
      ) {
        setShowPluginsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = inputVoiceLang;

        recognition.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          const currentSpoken = finalTranscript || interimTranscript;
          if (currentSpoken) {
            setSpeechTranscript(currentSpoken);
          }

          if (finalTranscript.trim()) {
            setText((prev) => (prev ? `${prev} ${finalTranscript.trim()}` : finalTranscript.trim()));
          }
        };

        recognition.onerror = (e: any) => {
          console.warn('Speech recognition error:', e.error);
          if (e.error === 'not-allowed') {
            setIsListening(false);
            setSpeechTranscript('');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      } catch (err) {
        console.warn('SpeechRecognition setup error:', err);
      }
    }
  }, [inputVoiceLang]);

  const toggleVoiceInput = async () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsListening(false);
      setSpeechTranscript('');
    } else {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Brauzeringizda ovozni aniqlash (Speech Recognition) qo'llab-quvvatlanmadi. Google Chrome yoki Safari brauzeridan foydalanish tavsiya etiladi.");
        return;
      }

      const micAccess = await requestMicrophoneAccess();
      if (!micAccess) {
        alert("Mikrofondan foydalanishga ruxsat berilmadi. Iltimos brauzer manzil qatoridagi qulf belgisini bosib, mikrofonga ruxsat bering.");
        return;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.lang = inputVoiceLang;
          recognitionRef.current.start();
          setIsListening(true);
        } catch {
          try {
            recognitionRef.current.stop();
          } catch {}
          setTimeout(() => {
            try {
              recognitionRef.current.start();
              setIsListening(true);
            } catch (err) {
              console.error('Recognition start retry failed:', err);
            }
          }, 150);
        }
      }
    }
  };

  const transcribeAudioBlobOrDataUrl = async (audioBase64: string, mimeType: string) => {
    setIsTranscribingAudio(true);
    setFileError(null);
    try {
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64, mimeType, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Audioni matnga aylantirib bölmadi.");
      }
      if (data.text) {
        setText((prev) => (prev ? `${prev} ${data.text}` : data.text));
      }
    } catch (err: any) {
      setFileError(err?.message || 'Transkripsiya xatoligi.');
    } finally {
      setIsTranscribingAudio(false);
    }
  };

  const toggleOrbiAudioTranscribe = async () => {
    if (isRecordingAudio) {
      try {
        mediaRecorderRef.current?.stop();
      } catch {}
      setIsRecordingAudio(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setFileError('Brauzer audio yozuvini qöllab-quvvatlamaydi.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          void transcribeAudioBlobOrDataUrl(dataUrl, mimeType);
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingAudio(true);
    } catch {
      setFileError('Mikrofonga ruxsat berilmadi.');
    }
  };

  // Process files (images, PDFs, text, code, CSV, JSON)
  const processFiles = (files: FileList | File[]) => {
    setFileError(null);
    const MAX_SIZE = 20 * 1024 * 1024; // 20 MB

    Array.from(files).forEach((file) => {
      if (file.size > MAX_SIZE) {
        setFileError(`"${file.name}" fayli hajmi 20MB dan oshadi. Iltimos kichikroq fayl yuklang.`);
        return;
      }

      // 1. Image Files (PNG, JPG, WEBP, GIF, SVG, etc.)
      const isImage =
        file.type.startsWith('image/') ||
        /\.(png|jpe?g|webp|gif|bmp|svg|heic|heif)$/i.test(file.name);

      if (isImage) {
        const reader = new FileReader();
        reader.onload = () => {
          const resultStr = reader.result as string;
          const base64String = resultStr.split(',')[1] || '';
          setAttachments((prev) => [
            ...prev,
            {
              name: file.name || 'rasm.png',
              type: file.type || 'image/jpeg',
              mimeType: file.type || 'image/jpeg',
              size: file.size,
              data: base64String,
              previewUrl: resultStr,
            },
          ]);
        };
        reader.readAsDataURL(file);
        return;
      }

      // 2. PDF Documents
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (isPdf) {
        const reader = new FileReader();
        reader.onload = () => {
          const resultStr = reader.result as string;
          const base64String = resultStr.split(',')[1] || '';
          setAttachments((prev) => [
            ...prev,
            {
              name: file.name,
              type: 'application/pdf',
              mimeType: 'application/pdf',
              size: file.size,
              data: base64String,
            },
          ]);
        };
        reader.readAsDataURL(file);
        return;
      }

      // 3. Text, Code, CSV, JSON Data
      const isTextOrCode =
        file.type.startsWith('text/') ||
        file.name.endsWith('.csv') ||
        file.name.endsWith('.json') ||
        file.name.endsWith('.ts') ||
        file.name.endsWith('.tsx') ||
        file.name.endsWith('.js') ||
        file.name.endsWith('.jsx') ||
        file.name.endsWith('.py') ||
        file.name.endsWith('.txt') ||
        file.name.endsWith('.md') ||
        file.name.endsWith('.html') ||
        file.name.endsWith('.css') ||
        file.name.endsWith('.sql');

      if (isTextOrCode) {
        const reader = new FileReader();
        reader.onload = () => {
          setAttachments((prev) => [
            ...prev,
            {
              name: file.name,
              type: file.type || 'text/plain',
              mimeType: file.type || 'text/plain',
              size: file.size,
              text: reader.result as string,
            },
          ]);
          if (file.name.endsWith('.csv') || file.name.endsWith('.json')) {
            onSelectMode('data_analysis');
          }
        };
        reader.readAsText(file);
      } else {
        // 4. Other binary attachments
        const reader = new FileReader();
        reader.onload = () => {
          const resultStr = reader.result as string;
          const base64String = resultStr.split(',')[1] || '';
          setAttachments((prev) => [
            ...prev,
            {
              name: file.name,
              type: file.type || 'application/octet-stream',
              mimeType: file.type || 'application/octet-stream',
              size: file.size,
              data: base64String,
            },
          ]);
        };
        reader.readAsDataURL(file);
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    processFiles(files);
  };

  const triggerFileInput = (acceptType: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = acceptType;
      fileInputRef.current.click();
    }
    setShowAttachMenu(false);
  };

  // Clipboard Paste support (e.g. Ctrl+V screenshot)
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const filesToProcess: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) {
          filesToProcess.push(file);
        }
      }
    }

    if (filesToProcess.length > 0) {
      processFiles(filesToProcess);
    }
  };

  const handleRemoveAttachment = (idx: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentUser) {
      onOpenAuth?.("Orbi AI bilan suhbatlashish uchun tizimga kiring");
      return;
    }
    if ((!text.trim() && attachments.length === 0) || isLoading) return;

    const trimmedText = text.trim();
    const currentChars = trimmedText.length;
    const messagesToday = currentUser?.messagesToday || 0;

    // Check daily message limit
    if (messagesToday >= activePlanLimit.daily) {
      setFileError("Bugungi limit tugadi, tarifni oshiring");
      onOpenPricingModal?.();
      return;
    }

    // Check max character length
    if (currentChars > activePlanLimit.maxChars) {
      setFileError(`Xabar uzunligi ${activePlanLimit.name} tarifi uchun belgilangan limitdan oshib ketdi (${currentChars}/${activePlanLimit.maxChars} belgi). Iltimos, xabarni qisqartiring yoki tarifni oshiring.`);
      return;
    }

    onSendMessage(trimmedText, attachments);
    setText('');
    setAttachments([]);
    setFileError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!currentUser) {
        onOpenAuth?.("Orbi AI bilan suhbatlashish uchun tizimga kiring");
        return;
      }
      handleSubmit();
    }
  };

  const hasContent = text.trim().length > 0 || attachments.length > 0;

  return (
    <>
      <VoiceWaveVisualizer
        isListening={isListening}
        transcript={speechTranscript}
        onStop={toggleVoiceInput}
        currentLang={inputVoiceLang}
        onToggleLang={() => {
          setInputVoiceLang((prev) => (prev === 'uz-UZ' ? 'ru-RU' : prev === 'ru-RU' ? 'en-US' : 'uz-UZ'));
        }}
        onSend={() => {
          const messageToSend = text.trim() 
            ? `${text} ${speechTranscript}`.trim() 
            : speechTranscript.trim();
          if (messageToSend || attachments.length > 0) {
            try {
              recognitionRef.current?.stop();
            } catch {}
            setIsListening(false);
            setSpeechTranscript('');
            onSendMessage(messageToSend, attachments);
            setText('');
            setAttachments([]);
            if (textareaRef.current) textareaRef.current.style.height = 'auto';
          }
        }}
      />

      <div className={`w-full ${isCentered ? 'max-w-2xl sm:max-w-3xl px-0' : 'max-w-3xl mx-auto px-4 pb-3 sm:pb-4'}`}>
        {/* File Error Notification */}
        {fileError && (
          <div className="mb-2 px-3 py-2 rounded-xl bg-red-950/40 border border-red-500/30 flex items-center justify-between text-xs text-red-200 animate-in fade-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{fileError}</span>
            </div>
            <button
              onClick={() => setFileError(null)}
              className="p-1 hover:text-white text-red-300 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {/* Mode Selector & Emotional Intelligence Bar */}
        <div className="flex items-center justify-between mb-2 px-1 text-xs select-none">
          {/* Modes Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: 'general', label: ui.modeChat, icon: MessageSquare, isPro: false },
              { id: 'computer_use', label: ui.modeComputerUse, icon: Monitor, isPro: true, highlightComp: true },
              { id: 'deep_search', label: ui.modeDeepSearch, icon: Zap, isPro: true, highlight: true },
              { id: 'agent', label: ui.modeAgent, icon: Bot, isPro: true, isAgent: true },
              { id: 'code', label: ui.modeSandbox3D, icon: Code2, isPro: true },
              { id: 'web_search', label: ui.modeWeb, icon: Globe, isPro: true },
              { id: 'maps_grounding', label: ui.modeMapsGrounding, icon: MapPin, isPro: true },
            ].map((m) => {
              const Icon = m.icon;
              const isActive = currentMode === m.id;
              const isLocked = m.isPro && !currentUser;

              const handleClick = () => {
                if (isLocked && onOpenAuth) {
                  onOpenAuth(m.label);
                  return;
                }
                onSelectMode(m.id as AIMode);
              };

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={handleClick}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all active:scale-95 shrink-0 cursor-pointer ${
                    isActive
                      ? m.highlightComp
                        ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                        : m.highlight
                        ? 'bg-sky-500 text-black font-semibold shadow-sm'
                        : m.isAgent
                        ? 'bg-purple-600 text-white font-semibold shadow-sm'
                        : 'bg-white text-black font-semibold shadow-sm'
                      : 'bg-white/[0.04] text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.08] border border-white/[0.05]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{m.label}</span>
                  {isLocked && <Lock className="w-2.5 h-2.5 text-amber-400 ml-0.5" />}
                </button>
              );
            })}
          </div>

          {/* Right: Live EQ Pulse / Dialect indicator */}
          <div className="flex items-center gap-2 shrink-0 ml-2">
            {liveEmotion ? (
              <div
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all animate-in fade-in ${liveEmotion.color}`}
                title="Hissiy Intellekt (EQ) faol: Sizning kayfiyatingiz tahlil qilinmoqda"
              >
                <span>{liveEmotion.emoji}</span>
                <span className="hidden sm:inline">{liveEmotion.label}</span>
              </div>
            ) : null}

            {onSelectDialect && (
              <button
                type="button"
                onClick={() => onOpenLinguisticsModal ? onOpenLinguisticsModal() : null}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold transition-all active:scale-95 cursor-pointer"
                title="O'zbek tili shevalari va Alisher Navoiy mumtoz adabiy tili"
              >
                <Languages className="w-3 h-3 text-emerald-400" />
                <span className="max-w-[75px] truncate">
                  {currentDialect === 'toshkent' ? 'Toshkent' :
                   currentDialect === 'vodiy' ? 'Vodiy' :
                   currentDialect === 'samarqand_buxoro' ? 'Samarqand' :
                   currentDialect === 'xorazm' ? 'Xorazm' :
                   currentDialect === 'surxon_qashqa' ? 'Surxon' :
                   currentDialect === 'navoiy_mumtoz' ? 'Navoiy' :
                   currentDialect === 'qodiriy_nasr' ? 'Qodiriy' : 'Adabiy til'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Claude Style Input Box with Drag & Drop */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              processFiles(e.dataTransfer.files);
            }
          }}
          className={`relative rounded-[24px] sm:rounded-[28px] bg-[#2a2a2a] border transition-all ${
            isCentered
              ? 'p-1 border-[#3e3e3e] shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:border-[#4f4f4f] focus-within:border-emerald-500/50 focus-within:ring-1 focus-within:ring-emerald-500/20'
              : 'border-[#383838] shadow-lg focus-within:border-[#555]'
          } ${
            isDragging
              ? 'border-emerald-500 bg-[#252c28] ring-2 ring-emerald-500/20'
              : ''
          }`}
        >
          {/* Drag & Drop Overlay */}
          {isDragging && (
            <div className="absolute inset-0 z-30 rounded-[26px] bg-[#1c2420]/95 backdrop-blur-sm border-2 border-dashed border-emerald-400 flex items-center justify-center gap-3 text-emerald-300 pointer-events-none">
              <Upload className="w-6 h-6 animate-bounce text-emerald-400" />
              <span className="text-sm font-semibold">Fayl yoki rasmlarni bu yerga tashlang</span>
            </div>
          )}

          {/* Active Selected Play Market Plugin Banner */}
          {activePlugin && (
            <div className="mx-3 mt-2.5 px-3 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                {activePlugin.iconUrl ? (
                  <img src={activePlugin.iconUrl} alt={activePlugin.name} className="w-4 h-4 rounded object-cover shrink-0" />
                ) : (
                  <span className="text-sm shrink-0">{activePlugin.icon}</span>
                )}
                <span className="font-semibold text-emerald-300 truncate">
                  {activePlugin.name} plugini faol
                </span>
                <span className="text-[10px] font-mono text-neutral-400 truncate hidden sm:inline">
                  · {activePlugin.packageName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectActivePlugin?.(null)}
                className="p-0.5 rounded text-neutral-400 hover:text-white cursor-pointer shrink-0"
                title="Pluginni bekor qilish"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Attachments Preview Gallery */}
          {attachments.length > 0 && (
            <div className="p-3 pb-1 flex flex-wrap gap-2.5 max-h-[140px] overflow-y-auto">
              {attachments.map((att, idx) => {
                const isImage = att.type?.startsWith('image/') || att.previewUrl;
                if (isImage) {
                  return (
                    <div
                      key={idx}
                      className="relative group flex items-center gap-2 p-1.5 pr-2.5 rounded-2xl bg-[#222] border border-[#3d3d3d] hover:border-emerald-500/40 transition-all shadow-sm"
                    >
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-neutral-800 shrink-0 border border-neutral-700">
                        <img
                          src={att.previewUrl || `data:${att.type};base64,${att.data}`}
                          alt={att.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col min-w-0 pr-1">
                        <span className="truncate max-w-[130px] text-xs font-medium text-neutral-200">
                          {att.name}
                        </span>
                        <span className="text-[10px] text-neutral-400">
                          {(att.size / 1024).toFixed(0)} KB • Rasm
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(idx)}
                        className="p-1 rounded-full bg-neutral-800/80 hover:bg-red-500/20 text-neutral-400 hover:text-red-300 transition-colors ml-0.5"
                        title="O'chirish"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                }

                const isVideo = att.type?.startsWith('video/') || att.name.toLowerCase().endsWith('.mp4') || att.name.toLowerCase().endsWith('.webm');
                if (isVideo) {
                  return (
                    <div
                      key={idx}
                      className="relative group flex items-center gap-2 p-1.5 pr-2.5 rounded-2xl bg-[#222] border border-rose-500/35 hover:border-rose-500/60 transition-all shadow-sm"
                    >
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-rose-950/40 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
                        <Video className="w-5 h-5 text-rose-400" />
                      </div>
                      <div className="flex flex-col min-w-0 pr-1">
                        <span className="truncate max-w-[130px] text-xs font-medium text-neutral-200">
                          {att.name}
                        </span>
                        <span className="text-[10px] text-rose-300">
                          {(att.size / 1024).toFixed(0)} KB • Video
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(idx)}
                        className="p-1 rounded-full bg-neutral-800/80 hover:bg-red-500/20 text-neutral-400 hover:text-red-300 transition-colors ml-0.5"
                        title="O'chirish"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                }

                const isPdf = att.type === 'application/pdf' || att.name.toLowerCase().endsWith('.pdf');
                const isData = att.name.endsWith('.csv') || att.name.endsWith('.json');
                const isCode = /\.(ts|tsx|js|jsx|py|html|css|sql)$/i.test(att.name);

                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#242424] text-xs text-neutral-200 border border-[#3d3d3d] hover:border-neutral-500 transition-colors"
                  >
                    {isPdf ? (
                      <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                    ) : isData ? (
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isCode ? (
                      <FileCode className="w-4 h-4 text-sky-400 shrink-0" />
                    ) : (
                      <File className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="truncate max-w-[150px] font-medium text-neutral-200">{att.name}</span>
                      <span className="text-[10px] text-neutral-400">{(att.size / 1024).toFixed(0)} KB</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(idx)}
                      className="p-1 hover:text-red-400 transition-colors ml-1"
                      title="O'chirish"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Textarea & Controls */}
          <div className="p-2.5 flex items-end gap-1.5 sm:gap-2">
            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,.pdf,.csv,.json,.txt,.ts,.tsx,.js,.jsx,.py,.md,.html,.css,.sql,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
            />
            {/* Native Camera Capture Inputs for Mobile Fallback */}
            <input
              ref={nativeCameraPhotoRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
            <input
              ref={nativeCameraVideoRef}
              type="file"
              accept="video/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
            <input
              ref={audioUploadRef}
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  void transcribeAudioBlobOrDataUrl(
                    String(reader.result || ''),
                    file.type || 'audio/mp3'
                  );
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
            />

            {/* Interactive '+' Plus Button with Action Popover */}
            <div className="relative">
              <button
                id="btn-attach-file"
                type="button"
                onClick={() => setShowAttachMenu((prev) => !prev)}
                title="Fayl yoki rasm yuklash (+)"
                className={`p-2 rounded-full transition-all shrink-0 ${
                  showAttachMenu
                    ? 'bg-[#404040] text-emerald-400 rotate-45 shadow-sm'
                    : 'text-neutral-400 hover:text-white hover:bg-[#383838]'
                }`}
              >
                <Plus className="w-5 h-5 transition-transform duration-200" />
              </button>

              {/* Plus Menu Popover */}
              {showAttachMenu && (
                <div
                  ref={attachMenuRef}
                  className="absolute bottom-12 left-0 z-50 w-72 rounded-2xl bg-[#222222] border border-[#3d3d3d] shadow-2xl p-1.5 flex flex-col gap-0.5 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 border-b border-neutral-800 flex items-center justify-between">
                    <span>Fayl yoki media</span>
                    <span className="text-purple-400 font-bold">Kamera & Studio</span>
                  </div>

                  {/* 1. Camera Photo Capture Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowAttachMenu(false);
                      setCameraInitialMode('photo');
                      setIsCameraModalOpen(true);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 transition-all text-left group my-0.5 mx-0.5 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Camera className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-purple-200 flex items-center gap-1.5">
                        <span>Kamera orqali rasmga olish</span>
                        <span className="text-[9px] bg-purple-500/30 text-purple-300 px-1 rounded font-bold">Kamera</span>
                      </div>
                      <div className="text-[10px] text-neutral-400 truncate">Jonli suratga olib AI ga yuborish</div>
                    </div>
                  </button>

                  {/* 2. Camera Video Recording Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowAttachMenu(false);
                      setCameraInitialMode('video');
                      setIsCameraModalOpen(true);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all text-left group my-0.5 mx-0.5 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Video className="w-4 h-4 text-rose-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-rose-200 flex items-center gap-1.5">
                        <span>Kameradan video yozish</span>
                        <span className="text-[9px] bg-rose-500/30 text-rose-300 px-1 rounded font-bold">Video</span>
                      </div>
                      <div className="text-[10px] text-neutral-400 truncate">Video rolik olib AI ga yuborish</div>
                    </div>
                  </button>

                  {onOpenMediaStudio && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowAttachMenu(false);
                        onOpenMediaStudio();
                      }}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-neutral-200 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 transition-all text-left group my-1 mx-1 cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Sparkles className="w-4 h-4 text-purple-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-purple-200 flex items-center gap-1.5">
                          <span>Media Studio</span>
                          <span className="text-[9px] bg-purple-500/30 text-purple-300 px-1 rounded font-bold">Orbi Studio</span>
                        </div>
                        <div className="text-[10px] text-neutral-400 truncate">Rasm chizish, tahrirlash & video yaratish</div>
                      </div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => triggerFileInput('image/*')}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 hover:bg-[#2e2e2e] hover:text-white transition-all text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-neutral-100">Rasm yoki fotosurat</div>
                      <div className="text-[10px] text-neutral-400">PNG, JPG, WEBP • AI tahlili</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerFileInput('.pdf,.doc,.docx,.txt,.md')}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 hover:bg-[#2e2e2e] hover:text-white transition-all text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-neutral-100">Hujjat yoki PDF</div>
                      <div className="text-[10px] text-neutral-400">PDF, TXT, Word matnlari</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerFileInput('.csv,.json')}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 hover:bg-[#2e2e2e] hover:text-white transition-all text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-neutral-100">Jadval va Data</div>
                      <div className="text-[10px] text-neutral-400">CSV, JSON • Ma'lumot tahlili</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerFileInput('.ts,.tsx,.js,.jsx,.py,.html,.css,.sql')}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 hover:bg-[#2e2e2e] hover:text-white transition-all text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
                      <FileCode className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-neutral-100">Kod fayli</div>
                      <div className="text-[10px] text-neutral-400">Python, JS, TS, SQL, HTML</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerFileInput('*/*')}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 hover:bg-[#2e2e2e] hover:text-white transition-all text-left border-t border-neutral-800/80 mt-0.5"
                  >
                    <div className="w-7 h-7 rounded-lg bg-neutral-800 text-neutral-300 flex items-center justify-center shrink-0">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-neutral-100">Barcha fayllar...</div>
                      <div className="text-[10px] text-neutral-400">Ixtiyoriy format</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAttachMenu(false);
                      audioUploadRef.current?.click();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-200 hover:bg-[#2e2e2e] hover:text-white transition-all text-left border-t border-neutral-800/80"
                  >
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
                      <AudioLines className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-neutral-100">Audioni matnga aylantiriş</div>
                      <div className="text-[10px] text-neutral-400">MP3, WAV, M4A • Orbi Transcribe</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Expanding Textarea with Paste support */}
            <textarea
              ref={textareaRef}
              id="main-user-input"
              value={text}
              onChange={(e) => {
                if (!currentUser) {
                  onOpenAuth?.("Orbi AI bilan suhbatlashish uchun tizimga kiring");
                  return;
                }
                setText(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 220)}px`;
              }}
              onClick={() => {
                if (!currentUser && onOpenAuth) {
                  onOpenAuth("Orbi AI bilan suhbatlashish uchun tizimga kiring");
                }
              }}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={currentUser ? ui.inputPlaceholder : (lang === 'en' ? 'Sign in to chat with Orbi AI 🔒' : lang === 'ru' ? 'Войдите в аккаунт для общения с Orbi AI 🔒' : 'Orbi AI bilan suhbatlaşiş uçun avval akkauntingizga kiring 🔒')}
              rows={isCentered ? 2 : 1}
              className={`flex-1 max-h-[220px] bg-transparent text-sm sm:text-[15px] text-neutral-100 placeholder:text-neutral-500 focus:outline-none resize-none py-2 px-1 leading-relaxed selection:bg-neutral-600 ${
                isCentered ? 'min-h-[52px]' : ''
              }`}
            />

            {/* Model Selector Pill inside Input Area */}
            {onOpenModelSelector && (
              <button
                type="button"
                id="btn-input-model-selector"
                onClick={onOpenModelSelector}
                title={`Joriy model: ${modelMeta.name} (${modelMeta.provider}). O'zgartirish uchun bosing.`}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#282830] hover:bg-[#32323c] border border-[#3b3b47] hover:border-[#4d4d5c] text-[11px] text-neutral-300 transition-all shrink-0 active:scale-95 group cursor-pointer"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0 group-hover:scale-125 transition-transform"
                  style={{ backgroundColor: modelMeta.color }}
                />
                <span className="font-semibold text-neutral-200 max-w-[85px] truncate">
                  {modelMeta.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-colors" />
              </button>
            )}

            {/* Play Market App Plugins Quick Picker Button */}
            {(onOpenPluginsModal || onSelectActivePlugin) && (
              <div className="relative">
                <button
                  id="btn-input-plugins"
                  type="button"
                  onClick={() => setShowPluginsMenu((prev) => !prev)}
                  title="Play Market & Ilovalar Plugini (Telegram, WhatsApp, YouTube, Uzum va b.)"
                  className={`flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl border transition-all shrink-0 cursor-pointer text-[11px] font-medium ${
                    activePlugin || showPluginsMenu
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-white/[0.04] hover:bg-white/[0.08] text-emerald-400 border-emerald-500/25'
                  }`}
                >
                  <Plug className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline max-w-[75px] truncate">
                    {activePlugin ? activePlugin.name : `Plugin (${connectedPlugins.length})`}
                  </span>
                </button>

                {showPluginsMenu && (
                  <div
                    ref={pluginsMenuRef}
                    className="absolute bottom-12 right-0 z-50 w-72 rounded-2xl bg-[#191c24] border border-white/[0.12] shadow-2xl p-2 space-y-1 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 border-b border-white/[0.08] flex items-center justify-between">
                      <span>Ulangan ilovalar</span>
                      <span className="text-emerald-400">{connectedPlugins.length} ta</span>
                    </div>

                    <div className="max-h-56 overflow-y-auto space-y-0.5 py-0.5">
                      {connectedPlugins.length === 0 ? (
                        <div className="px-3 py-3 text-xs text-neutral-400 text-center">
                          Hali ilova ulanmagan. Pastdagi tugma orqali Play Market ilovasini ulang.
                        </div>
                      ) : (
                        connectedPlugins.map((pl) => {
                          const isSel = activePlugin?.id === pl.id;
                          return (
                            <button
                              key={pl.id}
                              type="button"
                              onClick={() => {
                                onSelectActivePlugin?.(isSel ? null : pl);
                                setShowPluginsMenu(false);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                                isSel
                                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/35'
                                  : 'text-neutral-200 hover:bg-white/[0.07]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {pl.iconUrl ? (
                                  <img src={pl.iconUrl} alt={pl.name} className="w-5 h-5 rounded object-cover shrink-0" />
                                ) : (
                                  <span className="text-base shrink-0">{pl.icon}</span>
                                )}
                                <div className="min-w-0">
                                  <div className="font-medium truncate">{pl.name}</div>
                                  <div className="text-[10px] text-neutral-400 font-mono truncate">{pl.packageName}</div>
                                </div>
                              </div>
                              {isSel && (
                                <span className="text-[10px] font-semibold text-emerald-300 shrink-0">Faol</span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>

                    {onOpenPluginsModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowPluginsMenu(false);
                          onOpenPluginsModal();
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plug className="w-3.5 h-3.5" />
                        <span>Play Market ilovalarini sozlaş</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* AI Media Studio Button */}
            {onOpenMediaStudio && (
              <button
                id="btn-open-media-studio"
                type="button"
                onClick={onOpenMediaStudio}
                title="AI Media Studio (Rasm yaratish, fotosuratlarni tahrirlash va Orbi MP4 video generatsiyasi)"
                className="p-2 rounded-full text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 transition-all shrink-0 border border-purple-500/25 active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
              </button>
            )}

            {/* Live Voice Call Button */}
            {onOpenVoiceCall && (
              <button
                id="btn-open-voice-call"
                type="button"
                onClick={onOpenVoiceCall}
                title="Jonli Ovozli Muloqot (Real-time Ovozli Suhbat)"
                className="p-2 rounded-full text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition-all shrink-0 border border-emerald-500/20 active:scale-95 cursor-pointer"
              >
                <Radio className="w-5 h-5" />
              </button>
            )}

            {/* Orbi Audio Transcription Record Button */}
            <button
              id="btn-audio-transcribe"
              type="button"
              onClick={toggleOrbiAudioTranscribe}
              disabled={isTranscribingAudio}
              title={
                isRecordingAudio
                  ? 'Ovoz yozuvini töxtatiş va matnga aylantiriş'
                  : 'Ovoz yozib matnga aylantiriş (Orbi Voice Transcribe)'
              }
              className={`p-2 rounded-full transition-all shrink-0 cursor-pointer ${
                isRecordingAudio
                  ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50'
                  : 'text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 border border-cyan-500/20'
              }`}
            >
              {isTranscribingAudio ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <AudioLines className="w-4 h-4" />
              )}
            </button>

            {/* Voice Input Microphone Button */}
            <button
              id="btn-voice-input"
              type="button"
              onClick={toggleVoiceInput}
              title={isListening ? "Ovozni to'xtatish" : "Ovozli kiritish (Diktovka)"}
              className={`p-2 rounded-full transition-all shrink-0 ${
                isListening
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                  : 'text-neutral-400 hover:text-white hover:bg-[#383838]'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Live Character Count Indicator */}
            {text.length > 0 && (
              <span
                className={`text-[10px] font-mono shrink-0 px-2 py-0.5 rounded-lg border transition-all ${
                  text.length > activePlanLimit.maxChars
                    ? 'text-rose-400 bg-rose-500/10 font-bold border-rose-500/40 animate-pulse'
                    : text.length > activePlanLimit.maxChars * 0.85
                    ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
                    : 'text-neutral-400 bg-white/[0.03] border-white/10'
                }`}
                title={`Xabar uzunligi: ${text.length} ta belgi (Tarif limiti: ${activePlanLimit.maxChars} ta)`}
              >
                {text.length}/{activePlanLimit.maxChars}
              </span>
            )}

            {/* Send / Stop Button */}
            {isLoading ? (
              <button
                id="btn-stop-generating"
                type="button"
                onClick={onStopGenerating}
                title="Javobni to'xtatish"
                className="p-2 rounded-full transition-all shrink-0 flex items-center justify-center bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 shadow-md active:scale-95 cursor-pointer animate-in fade-in duration-150"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                id="btn-send-message"
                type="button"
                onClick={() => handleSubmit()}
                disabled={!hasContent}
                className={`p-2 rounded-full transition-all shrink-0 flex items-center justify-center ${
                  hasContent
                    ? 'bg-white text-black hover:bg-neutral-200 shadow-md active:scale-95'
                    : 'bg-[#3d3d3d] text-neutral-500 cursor-not-allowed'
                }`}
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-2 text-center text-[11px] text-neutral-400">
          {ui.disclaimer}
        </div>
      </div>

      {/* Interactive Camera Photo & Video Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        initialMode={cameraInitialMode}
        onCapture={(att) => {
          setAttachments((prev) => [...prev, att]);
        }}
      />
    </>
  );
};
