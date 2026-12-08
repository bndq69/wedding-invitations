/**
 * Real instrumental wedding music controller (Canon in D Major, Strings & Harp)
 * using HTMLAudioElement with graceful browser autoplay handling.
 */

class WeddingAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private playing = false;
  private listeners = new Set<(playing: boolean) => void>();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.audio) {
      const base = import.meta.env.BASE_URL || '/';
      const src = `${base.endsWith('/') ? base : `${base}/`}audio/wedding.mp3`;
      this.audio = new Audio(src);
      this.audio.loop = true;
      this.audio.preload = 'auto';
      this.audio.volume = 0.48;
      this.audio.addEventListener('play', () => {
        this.playing = true;
        this.notify();
      });
      this.audio.addEventListener('pause', () => {
        this.playing = false;
        this.notify();
      });
    }
    return this.audio;
  }

  public async tryAutoStart(): Promise<boolean> {
    const audio = this.ensureAudio();
    if (!audio) return false;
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
      // Browser blocked unmuted autoplay prior to first user tap; will start on Envelope tap
      return false;
    }
  }

  public start(): void {
    void this.tryAutoStart();
  }

  public stop(): void {
    if (!this.audio) return;
    this.audio.pause();
    this.playing = false;
    this.notify();
  }

  public toggle(): boolean {
    const audio = this.ensureAudio();
    if (!audio) return false;
    if (!audio.paused) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public subscribe(fn: (playing: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.playing));
  }

  public playCelebrationChime(): void {
    // Ensure main wedding music is playing upon celebratory interaction
    if (!this.playing) {
      this.start();
    }
  }
}

export const weddingAudio = new WeddingAudioEngine();
