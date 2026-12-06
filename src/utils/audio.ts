// Self-contained Web Audio API synthesizer for UI feedback and optional ambient lab soundscape

class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private musicInterval: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(soundEnabled: boolean, musicEnabled: boolean) {
    this.soundEnabled = soundEnabled;
    if (musicEnabled !== this.musicEnabled) {
      this.musicEnabled = musicEnabled;
      if (musicEnabled) {
        this.startAmbient();
      } else {
        this.stopAmbient();
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click() {
    this.playTone(540, 0.055, 'triangle', 0.04);
  }

  public place() {
    this.playTone(440, 0.08, 'sine', 0.05);
    this.playTone(660, 0.09, 'sine', 0.04, 0.04);
  }

  public success() {
    this.playTone(523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.09, 0.16);
  }

  public error() {
    this.playTone(220, 0.14, 'sawtooth', 0.045, 0);
    this.playTone(174.61, 0.2, 'sawtooth', 0.045, 0.1);
  }

  public levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.08, idx * 0.09);
    });
  }

  public bossHit() {
    this.playTone(160, 0.12, 'square', 0.06, 0);
    this.playTone(320, 0.18, 'triangle', 0.07, 0.05);
  }

  private startAmbient() {
    if (this.musicInterval !== null || typeof window === 'undefined') return;
    const scale = [220, 261.63, 329.63, 392.0, 440, 329.63, 293.66, 261.63];
    const playPad = () => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const freq = scale[this.stepIndex % scale.length];
      this.stepIndex++;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    };
    playPad();
    this.musicInterval = window.setInterval(playPad, 2200);
  }

  private stopAmbient() {
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundFX = new SoundEngine();
