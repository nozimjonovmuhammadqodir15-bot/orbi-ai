import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Video, 
  X, 
  RotateCcw, 
  Check, 
  FlipHorizontal, 
  AlertCircle,
  Square,
  Sparkles
} from 'lucide-react';
import { FileAttachment } from '../types';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (attachment: FileAttachment) => void;
  initialMode?: 'photo' | 'video';
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  initialMode = 'photo',
}) => {
  const [mode, setMode] = useState<'photo' | 'video'>(initialMode);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [capturedVideoUrl, setCapturedVideoUrl] = useState<string | null>(null);
  const [capturedAttachment, setCapturedAttachment] = useState<FileAttachment | null>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setCapturedPhotoUrl(null);
      setCapturedVideoUrl(null);
      setCapturedAttachment(null);
      setErrorMsg(null);
      startCamera();
    } else {
      stopCamera();
    }
  }, [isOpen, facingMode]);

  const startCamera = async () => {
    stopCamera();
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      };
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = mediaStream;
        videoPreviewRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      try {
        // Fallback to video only if mic is blocked
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facingMode },
        });
        setStream(fallbackStream);
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = fallbackStream;
          videoPreviewRef.current.play().catch(() => {});
        }
      } catch (e2) {
        setErrorMsg("Kameraga ulanish imkoni bo'lmadi. Iltimos brauzer sozlamalarida kameraga ruxsat bering.");
      }
    }
  };

  const stopCamera = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
  };

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  // 1. Photo Capture
  const handleTakePhoto = () => {
    if (!videoPreviewRef.current) return;
    const video = videoPreviewRef.current;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Flip horizontally if front camera for natural selfie feel
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const base64Data = dataUrl.split(',')[1];
    const sizeInBytes = Math.round((base64Data.length * 3) / 4);

    const attachment: FileAttachment = {
      name: `orbi_kamera_${Date.now()}.jpg`,
      type: 'image/jpeg',
      size: sizeInBytes,
      data: base64Data,
      mimeType: 'image/jpeg',
      previewUrl: dataUrl,
    };

    setCapturedPhotoUrl(dataUrl);
    setCapturedAttachment(attachment);
    stopCamera();
  };

  // 2. Video Capture
  const handleStartVideoRecording = () => {
    if (!stream) return;
    videoChunksRef.current = [];
    setRecordingDuration(0);

    try {
      const mimeTypes = ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4'];
      let chosenMime = 'video/webm';
      for (const m of mimeTypes) {
        if (MediaRecorder.isTypeSupported(m)) {
          chosenMime = m;
          break;
        }
      }

      const recorder = new MediaRecorder(stream, { mimeType: chosenMime });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          videoChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(videoChunksRef.current, { type: chosenMime });
        const videoUrl = URL.createObjectURL(blob);
        setCapturedVideoUrl(videoUrl);

        // Convert blob to base64
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64Data = result.split(',')[1];

          const attachment: FileAttachment = {
            name: `orbi_video_${Date.now()}.${chosenMime.includes('mp4') ? 'mp4' : 'webm'}`,
            type: chosenMime,
            size: blob.size,
            data: base64Data,
            mimeType: chosenMime,
            previewUrl: videoUrl,
          };
          setCapturedAttachment(attachment);
        };
        reader.readAsDataURL(blob);
        stopCamera();
      };

      recorder.start(250);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordingDuration((prev) => {
          if (prev >= 60) {
            handleStopVideoRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (e) {
      console.warn('Video record init failed:', e);
      setErrorMsg("Video yozishni boshlab bo'lmadi.");
    }
  };

  const handleStopVideoRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleConfirmAttach = () => {
    if (capturedAttachment) {
      onCapture(capturedAttachment);
      handleClose();
    }
  };

  const handleRetake = () => {
    setCapturedPhotoUrl(null);
    setCapturedVideoUrl(null);
    setCapturedAttachment(null);
    setIsRecording(false);
    setRecordingDuration(0);
    startCamera();
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#18181f] border border-white/[0.12] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between bg-black/30">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
              {mode === 'photo' ? <Camera className="w-4 h-4 text-purple-400" /> : <Video className="w-4 h-4 text-rose-400" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {mode === 'photo' ? 'Kameradan rasm olish' : 'Kameradan video yozish'}
              </h3>
              <p className="text-[10px] text-neutral-400">
                Orbi AI ga darhol tahlil qilish uchun yuboriladi
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs (only when not showing preview) */}
        {!capturedPhotoUrl && !capturedVideoUrl && (
          <div className="px-4 pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!isRecording) {
                  setMode('photo');
                }
              }}
              disabled={isRecording}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                mode === 'photo'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-white/[0.05] text-neutral-400 hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Surat (Rasm)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isRecording) {
                  setMode('video');
                }
              }}
              disabled={isRecording}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                mode === 'video'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'bg-white/[0.05] text-neutral-400 hover:text-white'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video rolik</span>
            </button>
          </div>
        )}

        {/* Viewfinder Canvas / Video Container */}
        <div className="relative w-full aspect-[4/3] bg-black overflow-hidden flex items-center justify-center my-2 mx-auto max-w-[480px] rounded-2xl border border-white/[0.08]">
          {errorMsg ? (
            <div className="p-6 text-center text-xs text-amber-300 flex flex-col items-center gap-2">
              <AlertCircle className="w-8 h-8 text-amber-400" />
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={startCamera}
                className="mt-2 px-3 py-1.5 rounded-xl bg-white/[0.1] hover:bg-white/[0.15] text-white"
              >
                Qayta urinish
              </button>
            </div>
          ) : capturedPhotoUrl ? (
            <img
              src={capturedPhotoUrl}
              alt="Olingan rasm"
              className="w-full h-full object-contain"
            />
          ) : capturedVideoUrl ? (
            <video
              src={capturedVideoUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <>
              <video
                ref={videoPreviewRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
              />

              {/* Recording indicator */}
              {isRecording && (
                <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-600/90 text-white text-xs font-bold shadow-lg animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-white" />
                  <span>
                    REC {Math.floor(recordingDuration / 60).toString().padStart(2, '0')}:
                    {(recordingDuration % 60).toString().padStart(2, '0')}
                  </span>
                </div>
              )}

              {/* Flip camera button */}
              <button
                type="button"
                onClick={handleFlipCamera}
                disabled={isRecording}
                title="Kamerani almashtirish"
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all active:scale-90"
              >
                <FlipHorizontal className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Bottom Action Controls */}
        <div className="p-4 bg-black/30 border-t border-white/[0.08] flex items-center justify-between gap-3">
          {capturedPhotoUrl || capturedVideoUrl ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] text-neutral-300 hover:text-white text-xs font-semibold transition-all active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Qayta olish</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmAttach}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>AI ga yuborish uchun biriktirish</span>
              </button>
            </>
          ) : mode === 'photo' ? (
            <div className="w-full flex items-center justify-center">
              <button
                type="button"
                onClick={handleTakePhoto}
                title="Suratga olish"
                className="group relative p-1 rounded-full border-2 border-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <div className="w-14 h-14 rounded-full bg-white group-hover:bg-purple-200 transition-colors flex items-center justify-center shadow-lg">
                  <Camera className="w-6 h-6 text-black" />
                </div>
              </button>
            </div>
          ) : (
            <div className="w-full flex items-center justify-center gap-4">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={handleStartVideoRecording}
                  title="Video yozishni boshlash"
                  className="group relative p-1 rounded-full border-2 border-red-500 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2 pr-4 bg-red-500/20"
                >
                  <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center shadow-lg">
                    <Video className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs font-bold text-white">Yozishni boshlash</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopVideoRecording}
                  title="Videoni to'xtatish"
                  className="group relative p-1 rounded-full border-2 border-white transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2 pr-4 bg-white/20"
                >
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg">
                    <Square className="w-5 h-5 text-red-600 fill-red-600" />
                  </div>
                  <span className="text-xs font-bold text-white">To'xtatish & Saqlash</span>
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
