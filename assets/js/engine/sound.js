// @ts-check
/** Small synth. Every sound is made on the fly, so there are no audio files. */

/** name: [wave, start Hz, end Hz, seconds, volume] */
const EFFECTS = {
  jump: ['square', 220, 440, 0.12, 0.05],
  land: ['triangle', 130, 70, 0.08, 0.12],
  bounce: ['square', 180, 720, 0.2, 0.05],
  tag: ['square', 660, 990, 0.1, 0.05],
  act: ['triangle', 330, 494, 0.12, 0.12],
  place: ['square', 150, 110, 0.06, 0.06],
  zap: ['sawtooth', 900, 160, 0.14, 0.04],
  hurt: ['sawtooth', 160, 60, 0.25, 0.05],
  win: ['square', 523, 1046, 0.35, 0.05],
};

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const ROOTS = { day: 220, night: 164.8 };

export class Sound {
  constructor() {
    /** @type {AudioContext|null} */
    this.ctx = null;
    this.on = false;
    this.night = false;
    this.step = 0;
    this.timer = 0;
  }

  /** Browsers only allow audio after a click, so this is wired to a button. */
  toggle() {
    this.on = !this.on;
    if (this.on) {
      this.ctx ??= new AudioContext();
      this.ctx.resume();
      this.timer = window.setInterval(() => this.#music(), 260);
      this.play('tag');
    } else {
      clearInterval(this.timer);
      this.ctx?.suspend();
    }
    return this.on;
  }

  play(name) {
    const effect = EFFECTS[name];
    if (effect) this.#tone(.../** @type {[OscillatorType, number, number, number, number]} */ (effect));
  }

  /** A slow pentatonic walk that drops lower once it gets dark. */
  #music() {
    this.step++;
    if (document.hidden || this.step % 2 || Math.random() < 0.3) return;
    const root = this.night ? ROOTS.night : ROOTS.day;
    const note = SCALE[Math.floor(Math.random() * SCALE.length)];
    const hz = root * 2 ** (note / 12);
    this.#tone('triangle', hz, hz, 0.9, 0.035);
    if (this.step % 16 === 0) this.#tone('sine', root / 2, root / 2, 2.4, 0.07);
  }

  #tone(/** @type {OscillatorType} */ wave, from, to, seconds, volume) {
    if (!this.on || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }
}
