// Lightweight Web Audio API retro sci-fi sound effects (no external files needed)
// Muted by default for UK college classroom use — students can enable via the HUD toggle.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = true;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.055,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.tone(540, 0.045, 'square', 0.022);
  }

  robotStep() {
    this.tone(260, 0.055, 'triangle', 0.045, 0);
    this.tone(360, 0.06, 'square', 0.022, 0.045);
  }

  machineActivate() {
    this.tone(330, 0.08, 'sawtooth', 0.025, 0);
    this.tone(495, 0.09, 'triangle', 0.04, 0.07);
    this.tone(660, 0.14, 'sine', 0.045, 0.14);
  }

  energyCollect() {
    this.tone(740, 0.07, 'sine', 0.045, 0);
    this.tone(987.77, 0.09, 'triangle', 0.045, 0.06);
    this.tone(1318.5, 0.16, 'sine', 0.05, 0.12);
  }

  doorOpen() {
    this.tone(180, 0.12, 'sawtooth', 0.03, 0);
    this.tone(270, 0.14, 'triangle', 0.04, 0.09);
    this.tone(440, 0.2, 'sine', 0.045, 0.18);
  }

  run() {
    this.tone(420, 0.055, 'square', 0.024, 0);
    this.tone(580, 0.07, 'triangle', 0.04, 0.05);
  }

  hint() {
    this.tone(660, 0.08, 'sine', 0.04, 0);
    this.tone(880, 0.13, 'triangle', 0.04, 0.075);
  }

  error() {
    this.tone(220, 0.1, 'sawtooth', 0.032, 0);
    this.tone(165, 0.16, 'sawtooth', 0.03, 0.09);
  }

  success() {
    this.tone(523.25, 0.09, 'square', 0.026, 0);
    this.tone(659.25, 0.09, 'square', 0.026, 0.085);
    this.tone(783.99, 0.11, 'triangle', 0.05, 0.17);
    this.tone(1046.5, 0.24, 'triangle', 0.055, 0.26);
  }

  worldComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, idx) => {
      this.tone(
        n,
        idx === notes.length - 1 ? 0.38 : 0.09,
        idx % 2 === 0 ? 'square' : 'triangle',
        idx % 2 === 0 ? 0.028 : 0.055,
        idx * 0.08
      );
    });
  }
}

export const sound = new SoundEngine();
