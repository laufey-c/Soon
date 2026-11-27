import { SimEvent } from './simulation';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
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

  public unlock(): void {
    this.ensureContext();
  }

  private jitter(base: number): number {
    return base * (0.92 + Math.random() * 0.16);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'square',
    gainVal = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(this.jitter(freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public handleEvent(ev: SimEvent): void {
    if (this.muted) return;

    switch (ev.type) {
      case 'chomp':
        this.playTone(220, 110, 0.12, 'triangle', 0.14, 0);
        this.playTone(260, 140, 0.12, 'square', 0.09, 0.13);
        break;
      case 'fruit_awakened':
        this.playTone(330, 520, 0.14, 'square', 0.08, 0.24);
        this.playTone(520, 780, 0.22, 'triangle', 0.11, 0.34);
        break;
      case 'windup':
        if (ev.ability === 'bazooka' || ev.ability === 'pistol') {
          this.playTone(180, 320, 0.11, 'triangle', 0.07);
        } else if (ev.ability === 'balloon') {
          this.playTone(140, 440, 0.18, 'sine', 0.11);
        } else if (ev.ability === 'gear2') {
          this.playTone(110, 440, 0.16, 'sawtooth', 0.08);
        }
        break;
      case 'cast':
        if (ev.ability === 'gear2') {
          this.playTone(220, 660, 0.18, 'sawtooth', 0.11, 0);
          this.playTone(440, 880, 0.24, 'triangle', 0.11, 0.05);
          this.playTone(130, 55, 0.25, 'sine', 0.12, 0.02);
        } else if (ev.ability === 'pistol' || ev.ability === 'rocket') {
          this.playTone(260, 640, 0.14, 'sawtooth', 0.07);
        } else if (ev.ability === 'gatling') {
          for (let i = 0; i < 4; i++) {
            this.playTone(300, 160, 0.06, 'square', 0.05, i * 0.08);
          }
        } else if (ev.ability === 'bazooka') {
          this.playTone(180, 65, 0.22, 'sawtooth', 0.12);
        } else if (ev.ability === 'balloon') {
          this.playTone(220, 420, 0.2, 'sine', 0.1);
        } else {
          this.playTone(240, 130, 0.09, 'square', 0.06);
        }
        break;
      case 'hit':
        if (ev.heavy) {
          this.playTone(160, 48, 0.18, 'square', 0.12);
        } else {
          this.playTone(240, 95, 0.08, 'square', 0.07);
        }
        break;
      case 'ko':
        this.playTone(360, 120, 0.16, 'triangle', 0.1);
        this.playTone(520, 740, 0.12, 'square', 0.06, 0.08);
        break;
      case 'bounce':
        this.playTone(180, 520, 0.16, 'sine', 0.11);
        break;
      case 'hurt':
        this.playTone(190, 75, 0.22, 'sawtooth', 0.11);
        break;
      case 'pickup':
        this.playTone(520, 880, 0.12, 'square', 0.07);
        break;
      case 'wave_clear':
        this.playTone(440, 440, 0.1, 'triangle', 0.09, 0);
        this.playTone(554, 554, 0.1, 'triangle', 0.09, 0.1);
        this.playTone(659, 880, 0.24, 'triangle', 0.11, 0.2);
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
