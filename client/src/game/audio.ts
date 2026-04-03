/** Web Audio procedural SFX — substituir por assets em produção. */

export class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;

  resume(): void {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    void this.ctx.resume();
  }

  private beep(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    freqEnd?: number,
    gain = 0.2,
  ): void {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), this.ctx.currentTime + dur);
    }
    g.gain.setValueAtTime(gain, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start();
    osc.stop(this.ctx.currentTime + dur + 0.02);
  }

  private noiseBurst(dur: number, gain = 0.08): void {
    if (!this.ctx || !this.master) return;
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 800;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start();
  }

  playMelee(): void {
    this.beep(180, 0.04, 'triangle', 90, 0.25);
    this.noiseBurst(0.06, 0.06);
  }

  playFire(): void {
    this.beep(400, 0.08, 'sawtooth', 1200, 0.12);
    this.beep(200, 0.12, 'square', 100, 0.05);
  }

  playAncestral(): void {
    this.beep(220, 0.15, 'sine', 880, 0.18);
    this.beep(330, 0.2, 'sine', 660, 0.12);
  }

  playDash(): void {
    this.noiseBurst(0.12, 0.1);
    this.beep(600, 0.1, 'triangle', 200, 0.1);
  }

  playWhirlwind(): void {
    for (let i = 0; i < 3; i++) {
      const t = i * 0.05;
      setTimeout(() => this.beep(300 + i * 80, 0.08, 'sawtooth', 150, 0.08), t * 1000);
    }
  }

  playShield(): void {
    this.beep(520, 0.2, 'sine', 260, 0.15);
    this.beep(780, 0.15, 'triangle', 390, 0.08);
  }

  playShieldBreak(): void {
    this.beep(200, 0.1, 'square', 80, 0.15);
  }

  playHitPlayer(): void {
    this.beep(120, 0.12, 'sawtooth', 60, 0.2);
    this.noiseBurst(0.08, 0.07);
  }

  playLevelUp(): void {
    this.beep(392, 0.12, 'sine', 784, 0.12);
    setTimeout(() => this.beep(523, 0.15, 'sine', 1046, 0.1), 80);
  }

  playWave(): void {
    this.beep(165, 0.25, 'triangle', 330, 0.1);
  }
}
