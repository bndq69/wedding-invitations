export interface AudioTrackOption {
  id: string;
  labelAr: string;
  descAr: string;
  src: string;
}

const base = import.meta.env.BASE_URL || '/';
const DEFAULT_AUDIO_SRC = `${base.endsWith('/') ? base : `${base}/`}audio/wedding.mp3`;

export const AUDIO_TRACKS: AudioTrackOption[] = [
  { id: 'zaffah', labelAr: 'زفة كلاسيك هادية', descAr: 'مقطع زفة احتفالي', src: DEFAULT_AUDIO_SRC },
];

export interface AudioPlaybackState {
  playing: boolean;
  mode: 'preset' | 'custom' | 'none';
  track: string;
}

class WeddingAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private currentSrc = DEFAULT_AUDIO_SRC;
  private loadedSrc = '';
  private objectUrl: string | null = null;
  private enabled = true;
  private mode: 'preset' | 'custom' | 'none' = 'preset';
  private trackId = 'zaffah';
  private playing = false;
  private listeners = new Set<(playing: boolean) => void>();
  private stateListeners = new Set<(state: AudioPlaybackState) => void>();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.audio) {
      this.loadedSrc = this.currentSrc;
      this.audio = new Audio(this.loadedSrc);
      this.audio.loop = true;
      this.audio.preload = 'auto';
      this.audio.volume = 0.85;
      this.audio.addEventListener('play', () => {
        this.playing = true;
        this.notify();
      });
      this.audio.addEventListener('pause', () => {
        this.playing = false;
        this.notify();
      });
      this.audio.addEventListener('ended', () => {
        this.playing = false;
        this.notify();
      });
    }
    return this.audio;
  }

  public configure(mode?: 'preset' | 'custom' | 'none', track?: string): void {
    if (mode === 'none') {
      this.enabled = false;
      this.mode = 'none';
      this.trackId = '';
      this.stop();
      return;
    }

    this.enabled = true;
    this.mode = mode || 'preset';
    this.trackId = track || 'zaffah';

    const nextSrc =
      this.mode === 'custom' && track
        ? track.startsWith('http') || track.startsWith('/media/') || track.startsWith('blob:')
          ? track
          : `/media/${track}`
        : AUDIO_TRACKS.find((t) => t.id === track)?.src || DEFAULT_AUDIO_SRC;

    if (nextSrc !== this.currentSrc) {
      const wasPlaying = this.playing;
      this.stop();
      this.currentSrc = nextSrc;
      if (this.audio) {
        this.loadedSrc = nextSrc;
        this.audio.src = nextSrc;
      }
      if (wasPlaying) {
        this.start();
      } else {
        this.notify();
      }
    } else {
      this.notify();
    }
  }

  public previewPreset(trackId: string): void {
    this.configure('preset', trackId);
    this.start();
  }

  public togglePreset(trackId: string): boolean {
    if (this.playing && this.mode === 'preset' && this.trackId === trackId) {
      this.stop();
      return false;
    }
    this.previewPreset(trackId);
    return true;
  }

  public previewCustomFile(file: File): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    this.objectUrl = URL.createObjectURL(file);
    this.configure('custom', this.objectUrl);
    this.start();
  }

  public toggleCustomFile(file: File): boolean {
    if (this.playing && this.mode === 'custom') {
      this.stop();
      return false;
    }
    this.previewCustomFile(file);
    return true;
  }

  public async tryAutoStart(): Promise<boolean> {
    if (!this.enabled) return false;
    const audio = this.ensureAudio();
    if (!audio) return false;
    if (this.loadedSrc !== this.currentSrc) {
      this.loadedSrc = this.currentSrc;
      audio.src = this.currentSrc;
    }
    if (!audio.paused) {
      this.playing = true;
      this.notify();
      return true;
    }
    try {
      await audio.play();
      this.playing = true;
      this.notify();
      return true;
    } catch {
      return false;
    }
  }

  public start(): void {
    if (!this.enabled) return;
    void this.tryAutoStart();
  }

  public stop(): void {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
    this.playing = false;
    this.notify();
  }

  public toggle(): boolean {
    if (!this.enabled) return false;
    if (this.playing) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public getState(): AudioPlaybackState {
    return {
      playing: this.playing,
      mode: this.mode,
      track: this.trackId,
    };
  }

  public subscribe(fn: (playing: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public subscribeState(fn: (state: AudioPlaybackState) => void): () => void {
    this.stateListeners.add(fn);
    fn(this.getState());
    return () => {
      this.stateListeners.delete(fn);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(this.playing));
    this.stateListeners.forEach((fn) => fn(state));
  }

  public playCelebrationChime(): void {
    if (this.enabled && !this.playing) {
      this.start();
    }
  }
}

export const weddingAudio = new WeddingAudioEngine();
