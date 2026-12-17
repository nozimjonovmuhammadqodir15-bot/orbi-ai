import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  X, 
  Plus, 
  Check, 
  Send
} from 'lucide-react';
import { Message } from '../types';
import { stopSpeech, speakText, requestMicrophoneAccess, SpeechLanguage } from '../utils/speechEngine';
import { LiveAudioPlayer, pcmToBase64, floatTo16BitPCMBuffer } from '../utils/liveAudioStream';
import { VOICE_PROFILES, VoiceProfile, getVoiceProfileById } from '../data/voiceProfiles';
import { ChatGPTVoiceOrb } from './ChatGPTVoiceOrb';

interface VoiceCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSessionId?: string | null;
  messages?: Message[];
  onAddVoiceMessage?: (userText: string, aiText: string, sessionId?: string) => string | void;
  onEditMessage?: (messageId: string, newContent: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  onSendMessage?: (text: string) => void;
  onSyncSessionId?: (sessionId: string) => void;
  activeSessionTitle?: string;
}

type CallState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'permission_denied' | 'unsupported';

export const VoiceCallModal: React.FC<VoiceCallModalProps> = ({
  isOpen,
  onClose,
  activeSessionId,
  messages = [],
  onAddVoiceMessage,
  onSendMessage,
  onSyncSessionId,
}) => {
  const currentSessionIdRef = useRef<string>(activeSessionId || '');

  useEffect(() => {
    currentSessionIdRef.current = activeSessionId || '';
  }, [activeSessionId]);

  const [callState, setCallState] = useState<CallState>('idle');
  const [speechLanguage] = useState<SpeechLanguage>('uz-UZ');
  const [selectedVoiceProfileId, setSelectedVoiceProfileId] = useState<string>(() => {
    try {
      return localStorage.getItem('orbi_voice_profile') || 'aoede';
    } catch {
      return 'aoede';
    }
  });
  const [isVoiceSettingsOpen, setIsVoiceSettingsOpen] = useState(false);

  const activeVoiceProfile = getVoiceProfileById(selectedVoiceProfileId);
  const activeVoiceProfileRef = useRef<VoiceProfile>(activeVoiceProfile);
  activeVoiceProfileRef.current = activeVoiceProfile;

  const [isMuted, setIsMuted] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [lastAIResponse, setLastAIResponse] = useState('');
  const [userVolume, setUserVolume] = useState(0);
  const [aiVolume, setAiVolume] = useState(0);
  const [liveApiStatus, setLiveApiStatus] = useState<'connecting' | 'connected' | 'error' | 'idle'>('idle');
  const [, setErrorMessage] = useState<string | null>(null);

  // Quick text input inside ChatGPT Voice dock (matching image_c60a27ec.png "+ Type" input)
  const [quickInput, setQuickInput] = useState('');

  const isComponentMounted = useRef(false);
  const isMutedRef = useRef(false);
  isMutedRef.current = isMuted;

  const latestUserSpeechRef = useRef('');
  const frozenUserTurnRef = useRef('');
  const accumulatedAiTextRef = useRef('');
  const activeSessionCounterRef = useRef(0);
  const isAiSpeakingRef = useRef(false);
  const lastAiSpokeTimeRef = useRef(0);
  const hasPlayedAudioInTurnRef = useRef(false);
  const isTurnCompleteReceivedRef = useRef(false);
  const callStateRef = useRef<CallState>('idle');
  callStateRef.current = callState;

  // Live API WebSocket & Audio references
  const wsRef = useRef<WebSocket | null>(null);
  const livePlayerRef = useRef<LiveAudioPlayer | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);

  // VAD (Voice Activity Detection) tracking
  const vadSpeakingRef = useRef(false);
  const vadSpeechFramesRef = useRef(0);
  const vadSilenceFramesRef = useRef(0);

  // Real-time browser speech recognition for instant user subtitles & transcription
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!isOpen || isMuted) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
        recognitionRef.current = null;
      }
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = speechLanguage;

      rec.onresult = (e: any) => {
        // STRICT ACOUSTIC ISOLATION & ECHO CANCELLATION:
        // If Orbi AI is currently speaking (or ended less than 800ms ago),
        // any sound picked up by the microphone is speaker bleed from the device!
        // We drop it completely so AI's speech is NEVER recorded under "Siz"!
        if (
          isAiSpeakingRef.current ||
          callStateRef.current === 'speaking' ||
          (livePlayerRef.current && livePlayerRef.current.isPlaying()) ||
          (Date.now() - lastAiSpokeTimeRef.current < 800)
        ) {
          return;
        }

        let interim = '';
        let final = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const trans = e.results[i][0].transcript;
          if (e.results[i].isFinal) {
            final += trans;
          } else {
            interim += trans;
          }
        }
        const activeText = final || interim;
        if (activeText.trim()) {
          setUserTranscript(activeText.trim());
          latestUserSpeechRef.current = activeText.trim();
        }
      };

      rec.onerror = () => {};
      rec.onend = () => {
        if (isComponentMounted.current && isOpen && !isMutedRef.current) {
          try { rec.start(); } catch {}
        }
      };

      rec.start();
      recognitionRef.current = rec;
    } catch {}

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
        recognitionRef.current = null;
      }
    };
  }, [isOpen, isMuted, speechLanguage]);

  // Global escape key handler to safely close voice mode and return to normal chat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleEndCall();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Cleanup on unmount
  useEffect(() => {
    isComponentMounted.current = true;
    return () => {
      isComponentMounted.current = false;
      stopAllVoiceActivity();
    };
  }, []);

  // Start call session whenever voice mode opens
  useEffect(() => {
    if (isOpen) {
      stopSpeech();
      setErrorMessage(null);
      startCallSession();
    } else {
      stopAllVoiceActivity();
      setCallState('idle');
      setLiveApiStatus('idle');
      setUserTranscript('');
      setLastAIResponse('');
      latestUserSpeechRef.current = '';
      frozenUserTurnRef.current = '';
      accumulatedAiTextRef.current = '';
      isAiSpeakingRef.current = false;
      lastAiSpokeTimeRef.current = 0;
      setErrorMessage(null);
      setUserVolume(0);
      setAiVolume(0);
    }
  }, [isOpen]);

  const commitTurnToChat = () => {
    isTurnCompleteReceivedRef.current = false;
    const rawUser = (frozenUserTurnRef.current || latestUserSpeechRef.current || userTranscript).trim();
    const rawAi = (accumulatedAiTextRef.current || lastAIResponse).trim();

    // Only commit if there is actual AI text to preserve in chat history
    if (!rawAi) {
      return;
    }

    // Prevent speaker echo bleed from corrupting user message:
    // If what was captured as user speech is a copy or part of what the AI spoke, discard it!
    let cleanUser = rawUser;
    if (rawAi && rawUser) {
      const uNorm = rawUser.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
      const aNorm = rawAi.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
      if (uNorm && aNorm && (aNorm.includes(uNorm) || uNorm.includes(aNorm.slice(0, 25)))) {
        cleanUser = '';
      }
    }

    const userContent = cleanUser || "🎙️ Ovozli xabar";
    const aiContent = rawAi;

    // Synchronize with main chat session in App.tsx directly!
    if (onAddVoiceMessage) {
      const resolvedId = onAddVoiceMessage(userContent, aiContent, currentSessionIdRef.current);
      if (typeof resolvedId === 'string' && resolvedId) {
        currentSessionIdRef.current = resolvedId;
        if (onSyncSessionId) {
          onSyncSessionId(resolvedId);
        }
      }
    }

    latestUserSpeechRef.current = '';
    frozenUserTurnRef.current = '';
    accumulatedAiTextRef.current = '';
    hasPlayedAudioInTurnRef.current = false;
    setUserTranscript('');
    setLastAIResponse('');
  };

  const stopAllVoiceActivity = () => {
    stopSpeech();
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    if (livePlayerRef.current) {
      try { livePlayerRef.current.stopAll(); } catch {}
      livePlayerRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micProcessorRef.current) {
      try { micProcessorRef.current.disconnect(); } catch {}
      micProcessorRef.current = null;
    }
    if (micAnalyserRef.current) {
      try { micAnalyserRef.current.disconnect(); } catch {}
      micAnalyserRef.current = null;
    }
    if (micAudioCtxRef.current) {
      try { micAudioCtxRef.current.close(); } catch {}
      micAudioCtxRef.current = null;
    }

    setUserVolume(0);
    setAiVolume(0);

    if (wsRef.current) {
      try {
        wsRef.current.onopen = null;
        wsRef.current.onmessage = null;
        wsRef.current.onerror = null;
        wsRef.current.onclose = null;
        wsRef.current.close();
      } catch {}
      wsRef.current = null;
    }
  };

  const handleEndCall = () => {
    commitTurnToChat();
    if (currentSessionIdRef.current && onSyncSessionId) {
      onSyncSessionId(currentSessionIdRef.current);
    }
    activeSessionCounterRef.current++;
    stopAllVoiceActivity();
    setCallState('idle');
    setLiveApiStatus('idle');
    onClose();
  };

  const startCallSession = async () => {
    stopAllVoiceActivity();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.resume(); } catch {}
    }
    const currentSessionId = ++activeSessionCounterRef.current;
    setErrorMessage(null);

    const micGranted = await requestMicrophoneAccess();
    if (!isComponentMounted.current || currentSessionId !== activeSessionCounterRef.current) {
      return;
    }

    if (!micGranted) {
      setCallState('permission_denied');
      return;
    }

    initLiveApiSession(currentSessionId);
  };

  // GEMINI 3.8 LIVE API (Real-Time Voice)
  const initLiveApiSession = async (sessionId: number) => {
    if (!isComponentMounted.current || sessionId !== activeSessionCounterRef.current) return;
    setLiveApiStatus('connecting');
    setCallState('thinking');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      
      // Pass previous chat messages so Orbi AI fully remembers the ongoing conversation!
      const recentContext = (messages || [])
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));
      const contextParam = encodeURIComponent(JSON.stringify(recentContext));

      const wsUrl = `${protocol}//${window.location.host}/api/live?voice=${activeVoiceProfileRef.current.geminiVoice}&context=${contextParam}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      const player = new LiveAudioPlayer();
      player.onVolumeUpdate = (vol) => {
        if (isComponentMounted.current && sessionId === activeSessionCounterRef.current) {
          setAiVolume(vol);
        }
      };

      player.onAllPlaybackEnded = () => {
        if (isComponentMounted.current && sessionId === activeSessionCounterRef.current) {
          lastAiSpokeTimeRef.current = Date.now();
          setAiVolume(0);
          // CRITICAL: Only finalize turn if server turnComplete has actually arrived!
          // This avoids cutting long sentences into multiple fragmented chat bubbles.
          if (isTurnCompleteReceivedRef.current) {
            setCallState('listening');
            setTimeout(() => {
              if (isComponentMounted.current && (!livePlayerRef.current || !livePlayerRef.current.isPlaying())) {
                isAiSpeakingRef.current = false;
                commitTurnToChat();
              }
            }, 300);
          }
        }
      };
      livePlayerRef.current = player;

      ws.onopen = async () => {
        if (!isComponentMounted.current || sessionId !== activeSessionCounterRef.current) {
          try { ws.close(); } catch {}
          return;
        }
        setLiveApiStatus('connected');
        setCallState('listening');
        await player.resume();
        await setupMicCapture(ws, sessionId);
      };

      ws.onmessage = (event) => {
        if (!isComponentMounted.current || sessionId !== activeSessionCounterRef.current) return;
        try {
          const data = JSON.parse(event.data);

          if (data.error) {
            console.warn("Live API message error:", data.error);
            setErrorMessage("Aloqa barqarorlashtirilmoqda...");
            return;
          }

          if (data.ready) {
            setLiveApiStatus('connected');
            setCallState('listening');
          }

          if (data.userText) {
            isTurnCompleteReceivedRef.current = false;
            // Server-side Gemini transcription of actual user speech
            if (!isAiSpeakingRef.current && callStateRef.current !== 'speaking') {
              setUserTranscript(data.userText);
              latestUserSpeechRef.current = data.userText;
            }
          }

          if (data.audio) {
            hasPlayedAudioInTurnRef.current = true;
            isAiSpeakingRef.current = true;
            setCallState('speaking');
            if (latestUserSpeechRef.current.trim() && !frozenUserTurnRef.current) {
              frozenUserTurnRef.current = latestUserSpeechRef.current.trim();
            }
            setUserTranscript('');
            player.playChunk(data.audio);
          }

          if (data.text) {
            accumulatedAiTextRef.current += (accumulatedAiTextRef.current ? " " : "") + data.text;
            setLastAIResponse(accumulatedAiTextRef.current);
          }

          if (data.interrupted) {
            player.stopAll();
            stopSpeech();
            isTurnCompleteReceivedRef.current = false;
            isAiSpeakingRef.current = false;
            lastAiSpokeTimeRef.current = Date.now();
            setCallState('listening');
          }

          if (data.turnComplete) {
            isTurnCompleteReceivedRef.current = true;
            if (!hasPlayedAudioInTurnRef.current && accumulatedAiTextRef.current.trim()) {
              // Binary PCM audio was not emitted by the model; speak aloud via speech synthesis!
              const textToSpeak = accumulatedAiTextRef.current;
              isAiSpeakingRef.current = true;
              setCallState('speaking');
              speakText(textToSpeak, {
                lang: speechLanguage,
                onStart: () => {
                  isAiSpeakingRef.current = true;
                  setCallState('speaking');
                },
                onEnd: () => {
                  isAiSpeakingRef.current = false;
                  lastAiSpokeTimeRef.current = Date.now();
                  setCallState('listening');
                  commitTurnToChat();
                },
                onError: () => {
                  isAiSpeakingRef.current = false;
                  lastAiSpokeTimeRef.current = Date.now();
                  setCallState('listening');
                  commitTurnToChat();
                }
              });
            } else {
              // Wait until all queued audio chunks are done playing before committing
              setTimeout(() => {
                if (isComponentMounted.current && (!livePlayerRef.current || !livePlayerRef.current.isPlaying())) {
                  lastAiSpokeTimeRef.current = Date.now();
                  isAiSpeakingRef.current = false;
                  setCallState('listening');
                  commitTurnToChat();
                }
              }, 400);
            }
          }
        } catch (e) {
          console.warn("Live API parse error:", e);
        }
      };

      ws.onerror = () => {
        if (isComponentMounted.current && sessionId === activeSessionCounterRef.current) {
          setLiveApiStatus('error');
          setErrorMessage("Aloqa qayta ulanmoqda...");
        }
      };

      ws.onclose = () => {
        if (isComponentMounted.current && sessionId === activeSessionCounterRef.current && liveApiStatus === 'connecting') {
          setLiveApiStatus('idle');
        }
      };

    } catch (err: any) {
      console.warn("Failed to initialize Live API session:", err);
      if (isComponentMounted.current && sessionId === activeSessionCounterRef.current) {
        setErrorMessage("Aloqa o'rnatishda xatolik yuz berdi. Qayta urinib ko'rilmoqda...");
      }
    }
  };

  const setupMicCapture = async (ws: WebSocket, sessionId: number) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!isComponentMounted.current || sessionId !== activeSessionCounterRef.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      micStreamRef.current = stream;

      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const micAudioCtx = new AudioCtxClass({ sampleRate: 16000 });
      micAudioCtxRef.current = micAudioCtx;

      const source = micAudioCtx.createMediaStreamSource(stream);

      const micAnalyser = micAudioCtx.createAnalyser();
      micAnalyser.fftSize = 64;
      micAnalyser.smoothingTimeConstant = 0.75;
      source.connect(micAnalyser);
      micAnalyserRef.current = micAnalyser;

      const processor = micAudioCtx.createScriptProcessor(1024, 1, 1);
      micProcessorRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (!isComponentMounted.current || isMutedRef.current || sessionId !== activeSessionCounterRef.current) return;
        if (ws.readyState !== WebSocket.OPEN) return;

        const channelData = e.inputBuffer.getChannelData(0);
        
        let sum = 0;
        for (let i = 0; i < channelData.length; i += 4) {
          sum += channelData[i] * channelData[i];
        }
        const rms = Math.sqrt(sum / (channelData.length / 4));
        const vol = Math.min(100, Math.round(rms * 260));
        setUserVolume(vol);

        // Acoustic Echo Suppression:
        // When Orbi AI is speaking, suppress low/moderate audio so device speaker bleed
        // does not loop back to the server. Only allow loud intentional interruption.
        const isAiActive = isAiSpeakingRef.current || (livePlayerRef.current && livePlayerRef.current.isPlaying());
        if (isAiActive) {
          const INTERRUPT_THRESHOLD = 0.048;
          if (rms < INTERRUPT_THRESHOLD) {
            return;
          } else {
            // Intentional interruption
            isAiSpeakingRef.current = false;
            if (livePlayerRef.current) {
              livePlayerRef.current.stopAll();
            }
            setCallState('listening');
          }
        }

        try {
          const pcmBuf = floatTo16BitPCMBuffer(channelData);
          ws.send(pcmBuf);
        } catch {
          const base64Audio = pcmToBase64(channelData);
          ws.send(JSON.stringify({ audio: base64Audio }));
        }

        const VAD_VOICE_THRESHOLD = 0.012;
        if (rms >= VAD_VOICE_THRESHOLD && !isAiActive) {
          vadSpeechFramesRef.current++;
          if (!vadSpeakingRef.current && vadSpeechFramesRef.current >= 2) {
            vadSpeakingRef.current = true;
            if (livePlayerRef.current) {
              livePlayerRef.current.stopAll();
            }
            if (isComponentMounted.current) {
              setCallState('listening');
            }
          }
        } else {
          vadSpeechFramesRef.current = 0;
          if (vadSpeakingRef.current) {
            vadSilenceFramesRef.current++;
            if (vadSilenceFramesRef.current >= 4) {
              vadSpeakingRef.current = false;
              vadSilenceFramesRef.current = 0;
            }
          }
        }
      };

      source.connect(processor);
      processor.connect(micAudioCtx.destination);
    } catch (err) {
      console.warn("Could not capture microphone for Live API:", err);
    }
  };

  const handleSelectVoiceProfile = (profile: VoiceProfile) => {
    setSelectedVoiceProfileId(profile.id);
    activeVoiceProfileRef.current = profile;
    try {
      localStorage.setItem('orbi_voice_profile', profile.id);
    } catch {}

    if (callState !== 'idle' && callState !== 'permission_denied') {
      startCallSession();
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      isMutedRef.current = false;
      if (callState === 'idle') {
        setCallState('listening');
      }
    } else {
      setIsMuted(true);
      isMutedRef.current = true;
      if (callState === 'listening') {
        setCallState('idle');
      }
    }
  };

  const handleInterruptOrRepeat = () => {
    if (livePlayerRef.current) {
      livePlayerRef.current.stopAll();
    }
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        wsRef.current.send(JSON.stringify({ activityStart: true }));
      } catch {}
    }
    setCallState('listening');
  };

  // Send quick text via the ChatGPT bottom dock input
  const handleSendQuickText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    
    const textMsg = quickInput.trim();
    setQuickInput('');
    setUserTranscript(textMsg);
    latestUserSpeechRef.current = textMsg;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        wsRef.current.send(JSON.stringify({ text: textMsg }));
        setCallState('thinking');
        return;
      } catch (err) {
        console.warn("Failed to send quick text via WS:", err);
      }
    }

    // Fallback: send via unified chat handler
    if (onSendMessage) {
      onSendMessage(textMsg);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="relative w-full flex flex-col items-center justify-end z-30 pointer-events-auto select-none pt-1 pb-2 animate-in fade-in zoom-in-95 duration-200">
      
      {/* Live Speech Subtitle Strip */}
      {(userTranscript || lastAIResponse || callState === 'listening' || callState === 'thinking' || callState === 'speaking') && (
        <div className="mb-3 px-4 py-1.5 rounded-full bg-[#18181b]/95 border border-white/[0.12] shadow-2xl backdrop-blur-md max-w-md mx-4 text-center animate-in fade-in duration-200">
          <p className="text-xs sm:text-[13px] text-neutral-200 truncate font-medium">
            {callState === 'speaking'
              ? (lastAIResponse ? `“${lastAIResponse}”` : "Orbi AI gapirmoqda...")
              : userTranscript
              ? `“${userTranscript}”`
              : callState === 'thinking'
              ? "Orbi AI javob tayyorlamoqda..."
              : isMuted
              ? "Mikrofon o'chiq"
              : "Sizni tinglamoqdaman..."}
          </p>
        </div>
      )}

      {/* The dynamic marble orb in the middle, exactly where the stop button sits */}
      <div 
        className="mb-4 cursor-pointer transition-transform hover:scale-105 active:scale-95" 
        title={callState === 'speaking' ? "To'xtatish uchun bosing" : "Ovozli muloqot faol"}
      >
        <ChatGPTVoiceOrb
          callState={callState}
          userVolume={userVolume}
          aiVolume={aiVolume}
          size={84}
          onClick={callState === 'speaking' ? handleInterruptOrRepeat : toggleMute}
        />
      </div>

      {/* The ChatGPT bottom dock matching image_c60a27ec.png */}
      <div className="w-full max-w-2xl px-3 flex justify-center">
        <div className="w-full flex items-center gap-2 p-1.5 pr-2 rounded-full bg-[#2a2a2a] border border-[#3e3e3e] shadow-2xl backdrop-blur-xl">
          {/* '+' Plus button with quick voice selection popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsVoiceSettingsOpen((prev) => !prev)}
              className="p-2.5 rounded-full text-neutral-400 hover:text-white hover:bg-[#383838] transition-colors shrink-0 cursor-pointer"
              title="Ovoz parametrlari (+)"
            >
              <Plus className="w-5 h-5" />
            </button>

            {isVoiceSettingsOpen && (
              <div className="absolute left-0 bottom-12 w-64 rounded-2xl bg-[#1e1e24] border border-white/[0.12] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2.5 py-1.5 text-[11px] font-bold text-neutral-400 uppercase tracking-wider border-b border-white/[0.06] flex items-center justify-between">
                  <span>Ovoz tanlash</span>
                  <button onClick={() => setIsVoiceSettingsOpen(false)} className="text-neutral-500 hover:text-white">
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="py-1 space-y-1">
                  {VOICE_PROFILES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        handleSelectVoiceProfile(p);
                        setIsVoiceSettingsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                        selectedVoiceProfileId === p.id
                          ? 'bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30'
                          : 'text-neutral-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="text-left">
                        <div>{p.name} ({p.uzbekName})</div>
                        <div className="text-[10px] text-neutral-400">{p.gender === 'female' ? "Ayol ovozi" : "Erkak ovozi"}</div>
                      </div>
                      {selectedVoiceProfileId === p.id && <Check className="w-3.5 h-3.5 text-blue-400" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 'Type' / 'Xabar yozing...' Input Form matching image_c60a27ec.png */}
          <form onSubmit={handleSendQuickText} className="flex-1 flex items-center min-w-0">
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Type"
              className="w-full bg-transparent border-none text-[14px] text-white placeholder-neutral-400 focus:outline-none px-2"
            />
            {quickInput.trim() && (
              <button
                type="submit"
                className="p-1.5 rounded-full bg-white text-black hover:bg-neutral-200 transition-all shrink-0 cursor-pointer mr-1"
                title="Yuborish"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Microphone Mute/Unmute Button */}
          <button
            type="button"
            onClick={toggleMute}
            className={`p-2.5 rounded-full transition-all shrink-0 cursor-pointer ${
              isMuted 
                ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' 
                : 'text-neutral-300 hover:text-white hover:bg-[#383838]'
            }`}
            title={isMuted ? "Mikrofonni yoqish" : "Mikrofonni o'chirish"}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Blue Circular Close Button '✕' matching ChatGPT screenshot */}
          <button
            type="button"
            onClick={handleEndCall}
            className="w-9 h-9 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white flex items-center justify-center transition-all shadow-md active:scale-95 shrink-0 cursor-pointer"
            title="Ovozli muloqotni yakunlash"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
};
