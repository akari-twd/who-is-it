// Synthesized tactile Web Audio sound effects (no external audio files required)

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  place() {
    this.playTone(420, 0.08, 'triangle', 0.14, 0, 560);
    this.playTone(680, 0.06, 'sine', 0.07, 0.025);
  }

  pickup() {
    this.playTone(320, 0.06, 'sine', 0.08, 0, 420);
  }

  markX() {
    this.playTone(260, 0.045, 'triangle', 0.07, 0, 210);
  }

  blocked() {
    this.playTone(170, 0.12, 'sawtooth', 0.07, 0, 115);
  }

  mistake() {
    this.playTone(280, 0.16, 'triangle', 0.12, 0, 210);
    this.playTone(210, 0.22, 'triangle', 0.12, 0.12, 160);
  }

  boardSolved() {
    this.playTone(523.25, 0.14, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.12, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.13, 0.18);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.42 : 0.14, 'triangle', 0.13, i * 0.09);
    });
  }

  hint() {
    this.playTone(587.33, 0.1, 'sine', 0.09, 0);
    this.playTone(880, 0.16, 'sine', 0.09, 0.08);
  }
}

export const sound = new SoundEngine();
