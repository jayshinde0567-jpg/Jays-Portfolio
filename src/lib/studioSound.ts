/**
 * Generative Web Audio soothing, melodious ambient chord + felt-bell soundscape
 * with stereo-style delay & tactile UI click/scroll audio.
 */
class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicBus: GainNode | null = null;
  private enabled = false;
  private userMuted = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(next: boolean, explicitUserAction = true): void {
    if (explicitUserAction && !next) {
      this.userMuted = true;
    } else if (next) {
      this.userMuted = false;
    }
    this.enabled = next;

    if (next) {
      this.startMusic();
      this.playClick();
    } else {
      this.stopMusic();
    }
  }

  public startOnFirstGesture(): void {
    if (this.enabled || this.userMuted) return;
    this.setEnabled(true, false);
  }

  private playFeltNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const env = ctx.createGain();

    // Pure warm sine + gentle octave shimmer at very low level
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.14, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.085);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    harmonic.connect(harmGain);
    harmGain.connect(env);
    env.connect(dest);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + duration + 0.05);
    harmonic.stop(startTime + duration + 0.05);
  }

  private startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.musicTimer !== null) return;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bus.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 1.4);

    // Warm low-pass filter so highs are silky and never piercing
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(980, ctx.currentTime);
    toneFilter.Q.setValueAtTime(0.6, ctx.currentTime);

    // Gentle echoing delay loop for lush spaciousness
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.42, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.36, ctx.currentTime);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(750, ctx.currentTime);

    toneFilter.connect(bus);
    toneFilter.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(bus);
    bus.connect(this.masterGain);

    this.musicBus = bus;

    // Soothing 4-chord lo-fi / ambient progression (Em9 -> Cmaj9 -> Gmaj7 -> D6/9)
    const progression = [
      {
        chord: [164.81, 246.94, 293.66, 369.99], // Em9
        melody: [493.88, 587.33, 739.99, 587.33], // B4, D5, F#5, D5
      },
      {
        chord: [130.81, 246.94, 293.66, 329.63], // Cmaj9
        melody: [659.25, 587.33, 493.88, 392.0], // E5, D5, B4, G4
      },
      {
        chord: [196.0, 246.94, 293.66, 369.99], // Gmaj7
        melody: [493.88, 587.33, 659.25, 493.88], // B4, D5, E5, B4
      },
      {
        chord: [146.83, 220.0, 293.66, 329.63], // D6/9
        melody: [587.33, 493.88, 440.0, 369.99], // D5, B4, A4, F#4
      },
    ];

    let barIndex = 0;

    const scheduleBar = () => {
      if (!this.enabled || !this.ctx || !this.musicBus) return;
      const now = this.ctx.currentTime + 0.05;
      const bar = progression[barIndex % progression.length];
      barIndex += 1;

      // Soft warm broken chord pad
      bar.chord.forEach((freq, i) => {
        this.playFeltNote(this.ctx!, toneFilter, freq, now + i * 0.14, 3.8, 0.065);
      });

      // Gentle pentatonic felt-piano melody notes spaced across the 4-second bar
      bar.melody.forEach((noteFreq, i) => {
        this.playFeltNote(this.ctx!, toneFilter, noteFreq, now + 0.45 + i * 0.9, 1.9, 0.048);
      });
    };

    scheduleBar();
    this.musicTimer = window.setInterval(scheduleBar, 4000);
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicBus && this.ctx) {
      const bus = this.musicBus;
      const now = this.ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
      bus.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      this.musicBus = null;
      setTimeout(() => {
        try {
          bus.disconnect();
        } catch {
          // Ignore
        }
      }, 500);
    }
  }

  public playClick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.03);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playScrollNotch(velocityRatio = 0.5): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const baseFreq = 380 + Math.min(1, Math.abs(velocityRatio)) * 280;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.02);

    gain.gain.setValueAtTime(0.024, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  public playTick(freq = 560, gainLevel = 0.018): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.026);

    gain.gain.setValueAtTime(gainLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.034);
  }

  public playClaspFlip(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.075);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playDropCatch(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.15);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }
}

export const studioSound = new StudioSoundEngine();
