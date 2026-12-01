// Lightweight Web Audio API sound effects (no external files needed)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.06, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.tone(520, 0.05, 'triangle', 0.035);
  }

  run() {
    this.tone(420, 0.06, 'sine', 0.04, 0);
    this.tone(580, 0.07, 'sine', 0.04, 0.055);
  }

  hint() {
    this.tone(660, 0.09, 'sine', 0.045, 0);
    this.tone(880, 0.14, 'sine', 0.045, 0.08);
  }

  error() {
    this.tone(240, 0.11, 'triangle', 0.05, 0);
    this.tone(195, 0.14, 'triangle', 0.045, 0.09);
  }

  success() {
    this.tone(523.25, 0.1, 'triangle', 0.06, 0);
    this.tone(659.25, 0.1, 'triangle', 0.06, 0.09);
    this.tone(783.99, 0.12, 'triangle', 0.06, 0.18);
    this.tone(1046.5, 0.24, 'triangle', 0.07, 0.28);
  }

  worldComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.35 : 0.1, 'triangle', 0.065, idx * 0.085);
    });
  }
}

export const sound = new SoundEngine();
