// Generated sound: a wandering folk tune plus small effects, all WebAudio.
export class ValeAudio {
  constructor() { this.ctx = null; this.muted = false; this.step = 0; this.nextNote = 0; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.nextNote = this.ctx.currentTime + 0.1;
  }
  tone(freq, dur, type = "sine", vol = 0.12, when = 0, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, vol = 0.08, freq = 800) {
    if (!this.ctx || this.muted) return;
    const n = this.ctx.sampleRate * dur, buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master); src.start();
  }
  pickup() { this.tone(880, 0.14, "triangle", 0.14); this.tone(1318, 0.2, "triangle", 0.12, 0.07); }
  coin() { this.tone(1568, 0.09, "square", 0.05); this.tone(2093, 0.16, "square", 0.045, 0.06); }
  swing() { this.noise(0.14, 0.1, 1800); }
  hit() { this.tone(160, 0.16, "sawtooth", 0.1, 0, -70); this.noise(0.1, 0.08, 500); }
  hurt() { this.tone(320, 0.22, "sawtooth", 0.09, 0, -160); }
  quest() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.34, "triangle", 0.13, i * 0.11)); }
  bell() { this.tone(659, 1.4, "sine", 0.16); this.tone(988, 1.0, "sine", 0.07); this.tone(1318, 0.7, "sine", 0.04); }
  board() { this.noise(0.3, 0.07, 700); this.tone(392, 0.25, "triangle", 0.1, 0.05); }
  chest() { [392, 523, 659].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.12, i * 0.09)); }
  updateMusic(night, raining) {
    if (!this.ctx || this.muted) return;
    // A slow D-major pentatonic wander over a soft root drone.
    const scale = night ? [293.7, 349.2, 440, 523.3, 587.3, 698.5] : [293.7, 369.99, 440, 493.9, 587.3, 739.99];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 3, 4, 2, 1, 0, -1];
    while (this.nextNote < this.ctx.currentTime + 0.35) {
      const idx = pattern[this.step % pattern.length];
      const when = Math.max(0, this.nextNote - this.ctx.currentTime);
      if (idx >= 0) this.tone(scale[idx], 0.85, "triangle", 0.055, when);
      if (this.step % 8 === 0) this.tone(146.8, 2.6, "sine", 0.05, when);
      if (this.step % 8 === 4) this.tone(220, 2.2, "sine", 0.035, when);
      if (raining && this.step % 2 === 0) this.noise(0.4, 0.012, 2600);
      this.step++; this.nextNote += 0.46;
    }
  }
}
