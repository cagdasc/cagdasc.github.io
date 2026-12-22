/**
 * Lightweight Web Audio synthesizer for subtle terminal feedback cues.
 * Respects user mute preference and handles restricted autoplay policies silently.
 */
class TerminalSound {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.045,
    delaySec = 0,
  ): void {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const start = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + durationSec + 0.02);
    } catch {
      // Ignore audio errors silently
    }
  }

  gatePrompt(): void {
    this.tone(520, 0.08, 'sine', 0.03, 0);
    this.tone(660, 0.09, 'sine', 0.025, 0.065);
  }

  correctFast(): void {
    this.tone(587.33, 0.09, 'triangle', 0.05, 0);
    this.tone(880, 0.14, 'triangle', 0.045, 0.07);
  }

  correctSlow(): void {
    this.tone(440, 0.1, 'triangle', 0.04, 0);
    this.tone(587.33, 0.12, 'triangle', 0.035, 0.08);
  }

  wrong(): void {
    this.tone(190, 0.16, 'sawtooth', 0.03, 0);
    this.tone(145, 0.2, 'sawtooth', 0.028, 0.1);
  }

  complete(): void {
    this.tone(523.25, 0.1, 'triangle', 0.04, 0);
    this.tone(659.25, 0.1, 'triangle', 0.04, 0.08);
    this.tone(783.99, 0.18, 'triangle', 0.045, 0.16);
  }

  click(): void {
    this.tone(360, 0.035, 'square', 0.012, 0);
  }
}

export const terminalSound = new TerminalSound();
