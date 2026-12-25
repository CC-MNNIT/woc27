export type Place = "castle" | "devjam" | "codestart" | "turing" | "page";
export type Sound = "seal" | "ink" | "page" | "owl";

/** wind: how loud. tone: how bright the wind is, in Hz. fire: crackles a second. storm: far thunder, how loud. */
const PLACES: Record<Place, { wind: number; tone: number; fire: number; storm: number }> = {
  castle: { wind: 0.3, tone: 520, fire: 0, storm: 0 },
  devjam: { wind: 0.07, tone: 240, fire: 7, storm: 0 },
  codestart: { wind: 0.13, tone: 320, fire: 2, storm: 0.5 },
  turing: { wind: 0.09, tone: 700, fire: 1.2, storm: 0 },
  page: { wind: 0.06, tone: 260, fire: 1.5, storm: 0 },
};

const LOUDNESS = 0.5;
// Background music: quiet, and it dips under every sound effect so they never collide.
const MUSIC = { src: "/audio/theme.mp3", loud: 0.18, ducked: 0.04 };
// How long each effect keeps the music down, in seconds
const DUCK: Record<Sound, number> = { seal: 0.5, ink: 1.6, page: 0.5, owl: 1.6 };
const random = (from: number, to: number) => from + Math.random() * (to - from);

export class Mixer {
  private out: GainNode;
  private wind: { gain: GainNode; tone: BiquadFilterNode };
  private music: GainNode;
  private noise: AudioBuffer;
  private place: Place = "castle";
  private awake = false;
  private fire = 0;
  private storm = 0;

  constructor(private context: AudioContext) {
    this.out = new GainNode(context, { gain: 0 });
    this.out.connect(context.destination);
    this.noise = softNoise(context);

    // Wind: one loop of noise, whose brightness and loudness rise and fall slowly and out of step
    const source = new AudioBufferSourceNode(context, { buffer: this.noise, loop: true });
    const tone = new BiquadFilterNode(context, { type: "bandpass", Q: 0.7 });
    const gust = new GainNode(context, { gain: 1 });
    const gain = new GainNode(context, { gain: 0 });
    source.connect(tone).connect(gust).connect(gain).connect(this.out);
    for (const [seconds, depth, target] of [[11, 0.35, gust.gain], [17, 0.2, gust.gain], [13, 500, tone.detune], [29, 400, tone.detune]] as const) {
      const wave = new OscillatorNode(context, { frequency: 1 / seconds });
      wave.connect(new GainNode(context, { gain: depth })).connect(target);
      wave.start();
    }
    source.start();
    this.wind = { gain, tone };

    this.music = new GainNode(context, { gain: 0 });
    this.music.connect(this.out);
    void this.loadMusic();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) void context.suspend();
      else if (this.awake) void context.resume();
    });
  }

  wake(place: Place) {
    this.awake = true;
    void this.context.resume();
    // At once, or the seal cracks unheard. The wind fades in by itself.
    this.fade(this.out.gain, LOUDNESS, 0.02);
    this.fade(this.music.gain, MUSIC.loud, 2);
    this.go(place);
  }

  rest() {
    this.awake = false;
    clearTimeout(this.fire);
    clearTimeout(this.storm);
    this.fade(this.out.gain, 0, 0.15);
    this.fade(this.wind.gain.gain, 0, 0.15);
    this.fade(this.music.gain, 0, 0.15);
    setTimeout(() => this.awake || void this.context.suspend(), 700);
  }

  go(place: Place) {
    this.place = place;
    const { wind, tone } = PLACES[place];
    this.fade(this.wind.gain.gain, wind, 1);
    this.fade(this.wind.tone.frequency, tone, 1);
    clearTimeout(this.fire);
    clearTimeout(this.storm);
    this.crackle();
    this.thunder();
  }

  play(sound: Sound) {
    const at = this.context.currentTime + 0.02;
    this.duck(DUCK[sound]);
    if (sound === "seal") {
      // wax: a dry snap, then smaller ones as it splits
      this.burst(at, { length: 0.05, tone: 2600, q: 1.2, gain: 1.1 });
      this.burst(at, { length: 0.14, tone: 420, q: 0.9, gain: 1 });
      for (let i = 0; i < 6; i++) this.burst(at + random(0.03, 0.3), { length: 0.02, tone: random(1800, 4200), q: 2, gain: random(0.2, 0.5) });
    }
    if (sound === "ink") {
      // a heavy drop, then liquid running out over paper
      this.tone(at, { from: 190, to: 62, length: 0.28, gain: 0.7 });
      this.burst(at, { length: 0.3, tone: 700, q: 0.7, gain: 0.7 });
      this.burst(at + 0.1, { length: 1.5, tone: 950, to: 320, q: 0.8, gain: 0.35, attack: 0.25 });
      for (let i = 0; i < 9; i++) {
        const pitch = random(320, 760);
        this.tone(at + random(0.15, 1.1), { from: pitch, to: pitch * 1.7, length: 0.06, gain: random(0.03, 0.09) });
      }
    }
    if (sound === "page") {
      this.burst(at, { length: 0.34, tone: 1500, to: 3800, q: 0.6, gain: 0.35, attack: 0.12 });
      this.burst(at + 0.27, { length: 0.09, tone: 900, q: 0.7, gain: 0.45 });
    }
    if (sound === "owl") {
      // hoo, hu-hoo
      for (const [wait, length, pitch] of [[0, 0.34, 1], [0.62, 0.13, 0.97], [0.82, 0.62, 1.02]] as const) {
        const start = at + wait;
        this.tone(start, { from: 352 * pitch, to: 330 * pitch, length, gain: 0.3, attack: 0.06 });
        this.tone(start, { from: 704 * pitch, to: 660 * pitch, length, gain: 0.03, attack: 0.06 });
        this.burst(start, { length, tone: 500, q: 1.5, gain: 0.05, attack: 0.05 });
      }
    }
  }

  private crackle() {
    const { fire } = PLACES[this.place];
    if (!fire || !this.awake) return;
    this.burst(this.context.currentTime + 0.01, { length: random(0.004, 0.022), tone: random(1100, 5200), q: 2.5, gain: random(0.04, 0.3) ** 1.3 });
    // Embers snap in small groups, not evenly.
    const wait = Math.random() < 0.3 ? random(20, 90) : (random(0.4, 1.9) * 1000) / fire;
    this.fire = window.setTimeout(() => this.crackle(), wait);
  }

  private thunder() {
    const { storm } = PLACES[this.place];
    if (!storm || !this.awake) return;
    this.storm = window.setTimeout(() => {
      this.burst(this.context.currentTime + 0.01, { length: random(3, 5), tone: 95, to: 48, q: 0.5, gain: storm, attack: 0.9 });
      this.thunder();
    }, random(9000, 22000));
  }

  /** Loads the music after sound is turned on, so visitors who never turn it on never download it. */
  private async loadMusic() {
    try {
      const response = await fetch(MUSIC.src);
      const buffer = await this.context.decodeAudioData(await response.arrayBuffer());
      const source = new AudioBufferSourceNode(this.context, { buffer, loop: true });
      source.connect(this.music);
      source.start();
    } catch {
      // No music, but the effects and wind still work.
    }
  }

  private duck(seconds: number) {
    if (!this.awake) return;
    const now = this.context.currentTime;
    const gain = this.music.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(MUSIC.ducked, now, 0.04);
    gain.setTargetAtTime(MUSIC.loud, now + seconds, 0.5);
  }

  /** A short piece of noise through a filter */
  private burst(at: number, { length, tone, to = tone, q, gain, attack = 0.002 }: { length: number; tone: number; to?: number; q: number; gain: number; attack?: number }) {
    const { context } = this;
    const source = new AudioBufferSourceNode(context, { buffer: this.noise, loop: true });
    const filter = new BiquadFilterNode(context, { type: "bandpass", Q: q, frequency: tone });
    filter.frequency.setValueAtTime(tone, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(filter).connect(this.envelope(at, length, gain * 3, attack));
    source.start(at, random(0, this.noise.duration - 1));
    source.stop(at + attack + length + 0.05);
  }

  private tone(at: number, { from, to, length, gain, attack = 0.004 }: { from: number; to: number; length: number; gain: number; attack?: number }) {
    const source = new OscillatorNode(this.context, { type: "sine", frequency: from });
    source.frequency.setValueAtTime(from, at);
    source.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(this.envelope(at, length, gain, attack));
    source.start(at);
    source.stop(at + attack + length + 0.05);
  }

  private envelope(at: number, length: number, loud: number, attack: number) {
    const gain = new GainNode(this.context, { gain: 0 });
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(loud, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + length);
    gain.connect(this.out);
    return gain;
  }

  private fade(param: AudioParam, value: number, seconds: number) {
    param.setTargetAtTime(value, this.context.currentTime, seconds / 3);
  }
}

/** Eight seconds of pink noise, softer at the top like real wind. Its ends are blended, so the loop has no click. */
function softNoise(context: AudioContext) {
  const rate = context.sampleRate;
  const length = rate * 8;
  const blend = rate / 2;
  const raw = new Float32Array(length + blend);
  let a = 0;
  let b = 0;
  let c = 0;
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1;
    a = 0.99765 * a + white * 0.099046;
    b = 0.963 * b + white * 0.2965164;
    c = 0.57 * c + white * 1.0526913;
    raw[i] = (a + b + c + white * 0.1848) * 0.12;
  }
  const buffer = new AudioBuffer({ length, sampleRate: rate });
  const data = buffer.getChannelData(0);
  data.set(raw.subarray(0, length));
  for (let i = 0; i < blend; i++) {
    const t = i / blend;
    data[i] = raw[i] * Math.sqrt(t) + raw[length + i] * Math.sqrt(1 - t);
  }
  return buffer;
}
