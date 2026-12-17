// Utilities for Gemini 3.8 Live API audio streaming (PCM 16kHz input, PCM 24kHz output)

export function floatTo16BitPCM(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return output;
}

export function floatTo16BitPCMBuffer(input: Float32Array): ArrayBuffer {
  const int16 = floatTo16BitPCM(input);
  return int16.buffer as ArrayBuffer;
}

export function pcmToBase64(channelData: Float32Array): string {
  const int16Array = floatTo16BitPCM(channelData);
  const bytes = new Uint8Array(int16Array.buffer);
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToFloat32Array(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16Array = new Int16Array(bytes.buffer);
  const float32Array = new Float32Array(int16Array.length);
  for (let i = 0; i < int16Array.length; i++) {
    float32Array[i] = int16Array[i] / 32768.0;
  }
  return float32Array;
}

export class LiveAudioPlayer {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private nextStartTime: number = 0;
  private activeSources: AudioBufferSourceNode[] = [];
  public onVolumeUpdate?: (volume: number) => void;
  public onAllPlaybackEnded?: () => void;

  constructor() {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass({ sampleRate: 24000 });
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.75;
        this.analyser.connect(this.audioCtx.destination);
      }
    } catch (e) {
      console.warn("Could not create 24kHz AudioContext for Live API:", e);
    }
  }

  public getFrequencyData(array: Uint8Array): void {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(array as any);
    }
  }

  public async resume() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }
  }

  public playChunk(base64Audio: string) {
    if (!this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    try {
      const float32Data = base64ToFloat32Array(base64Audio);
      if (float32Data.length === 0) return;

      // Calculate approximate RMS volume for UI animation
      let sum = 0;
      for (let i = 0; i < float32Data.length; i += 8) {
        sum += float32Data[i] * float32Data[i];
      }
      const rms = Math.sqrt(sum / (float32Data.length / 8));
      const volume = Math.min(100, Math.round(rms * 220));
      if (this.onVolumeUpdate) {
        this.onVolumeUpdate(volume);
      }

      const buffer = this.audioCtx.createBuffer(1, float32Data.length, 24000);
      buffer.getChannelData(0).set(float32Data);

      const source = this.audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.analyser || this.audioCtx.destination);

      const currentTime = this.audioCtx.currentTime;
      // Strict sequential scheduling: never overlap audio chunks!
      // If previous chunk ended in the past or this is the start of a response, schedule immediately.
      // Otherwise, queue right at the exact end of the previous chunk.
      if (this.nextStartTime < currentTime) {
        this.nextStartTime = currentTime + 0.015;
      }

      source.start(this.nextStartTime);
      this.nextStartTime += buffer.duration;

      this.activeSources.push(source);
      source.onended = () => {
        const idx = this.activeSources.indexOf(source);
        if (idx !== -1) {
          this.activeSources.splice(idx, 1);
        }
        if (this.activeSources.length === 0) {
          if (this.onVolumeUpdate) {
            this.onVolumeUpdate(0);
          }
          if (this.onAllPlaybackEnded) {
            this.onAllPlaybackEnded();
          }
        }
      };
    } catch (err) {
      console.warn("LiveAudioPlayer playback error:", err);
    }
  }

  public isPlaying(): boolean {
    return this.activeSources.length > 0;
  }

  public stopAll() {
    for (const source of this.activeSources) {
      try {
        source.onended = null;
        source.stop();
        source.disconnect();
      } catch {}
    }
    this.activeSources = [];
    if (this.audioCtx) {
      this.nextStartTime = this.audioCtx.currentTime;
    }
    if (this.onVolumeUpdate) {
      this.onVolumeUpdate(0);
    }
  }

  public close() {
    this.stopAll();
    if (this.audioCtx) {
      try {
        this.audioCtx.close();
      } catch {}
      this.audioCtx = null;
    }
  }
}
