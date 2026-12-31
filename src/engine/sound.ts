/** A quiet generated score. One slow chord per chapter, one soft note per scene. */
const ROOTS = [110, 98, 110, 123.47, 130.81, 146.83, 123.47, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 164.81];
const CHORD = [1, 1.5, 2, 2.5];
const NOTES = [2, 2.25, 2.5, 3, 3.375, 4, 4.5];

export class Score {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private pads: OscillatorNode[] = [];
  private root = 110;

  start(chapter: number) {
    const ctx = new AudioContext();
    this.ctx = ctx;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 3);
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 900;
    out.connect(low).connect(ctx.destination);
    this.out = out;
    this.root = ROOTS[chapter % ROOTS.length];
    CHORD.forEach((m, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = i ? 'sine' : 'triangle';
      o.frequency.value = this.root * m;
      o.detune.value = i * 3 - 4;
      g.gain.value = 0.055;
      l.frequency.value = 0.05 + i * 0.03;
      lg.gain.value = 0.03;
      l.connect(lg).connect(g.gain);
      o.connect(g).connect(out);
      o.start();
      l.start();
      this.pads.push(o);
    });
  }

  chapter(i: number) {
    if (!this.ctx) return;
    this.root = ROOTS[i % ROOTS.length];
    this.pads.forEach((o, k) => o.frequency.setTargetAtTime(this.root * CHORD[k], this.ctx!.currentTime, 0.9));
  }

  note(i: number) {
    if (!this.ctx || !this.out) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.value = this.root * NOTES[(i * 3) % NOTES.length];
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.13, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 2.4);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + 2.5);
  }

  stop() {
    this.ctx?.close();
    this.ctx = null;
    this.pads = [];
  }
}
