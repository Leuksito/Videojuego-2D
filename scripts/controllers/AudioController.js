/** Procedural audio (Web Audio API): ambient wind, typing blips and sound effects. */
class AudioController {
  constructor() {
    this.context = null;
    this.master = null;
    this.music = null;
    this.muted = false;
    this.volume = 0.5;
  }

  /** Must be called after a user gesture. */
  init() {
    if (this.context) return;
    try { this.context = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    this.master = this.context.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.context.destination);
    this.music = this.context.createGain();
    this.music.gain.value = this.muted ? 0 : 1;
    this.music.connect(this.master);
    this.startAmbient();
  }

  startAmbient() {
    const ctx = this.context;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 250;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    const windGain = ctx.createGain();
    windGain.gain.value = 0.5;
    noise.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.music);
    noise.start();
    [55, 82.4].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.value = 0.06 / (i + 1);
      osc.connect(gain);
      gain.connect(this.music);
      osc.start();
    });
  }

  setVolume(percent) {
    this.volume = percent / 100;
    if (this.master) this.master.gain.value = this.volume;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.music) this.music.gain.value = this.muted ? 0 : 1;
    return this.muted;
  }

  playTone(freq, delay, duration, type, volume) {
    if (!this.context) return;
    const ctx = this.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  playBlip() { this.playTone(220 + Math.random() * 60, 0, 0.04, 'square', 0.025); }

  playEffect(name) {
    const melodies = {
      ok: [[440, 0], [660, 0.08]],
      bad: [[220, 0], [165, 0.1]],
      win: [[523, 0], [659, 0.15], [784, 0.3], [1046, 0.45]],
      lose: [[220, 0], [196, 0.2], [147, 0.4], [110, 0.6]]
    };
    (melodies[name] || []).forEach(([freq, delay]) => this.playTone(freq, delay, 0.35, 'triangle', 0.12));
  }
}
