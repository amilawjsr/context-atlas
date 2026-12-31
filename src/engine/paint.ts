import type { V3 } from './types';

/** Deterministic random so every visit and every rebuild draws the same world. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hexCache = new Map<string, V3>();
export function rgb(hex: string): V3 {
  let c = hexCache.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    hexCache.set(hex, c);
  }
  return c;
}

export const FX = { still: 0, sea: 1, stream: 2, orbit: 3, twinkle: 4, inward: 5, rise: 6 } as const;

/**
 * One frame of the particle world. A scene calls dot() and the shape helpers.
 * Particles the scene does not use become dust, so matter is never created or
 * destroyed between scenes, it only rearranges.
 */
export class Paint {
  pos: Float32Array;
  col: Uint8Array;
  fx: Float32Array;
  used = 0;
  rand = rng(7);
  constructor(readonly n: number, private order: Uint32Array) {
    this.pos = new Float32Array(n * 4);
    this.col = new Uint8Array(n * 4);
    this.fx = new Float32Array(n);
  }

  dot(x: number, y: number, z: number, size: number, color: string, alpha = 1, fx: number = FX.still) {
    if (this.used >= this.n) return;
    const i = this.order[this.used++];
    this.pos.set([x, y, z, size], i * 4);
    const c = rgb(color);
    this.col.set([c[0], c[1], c[2], Math.round(Math.min(1, alpha) * 255)], i * 4);
    this.fx[i] = fx;
  }

  /** Share of the particle budget, so scenes scale from phones to desktops. */
  share(f: number) {
    return Math.floor(this.n * f);
  }

  sphere(c: V3, r: number, count: number, size: number, color: string, alpha = 1, opt: { shell?: number; fx?: number; color2?: string } = {}) {
    const shell = opt.shell ?? 0;
    for (let k = 0; k < count; k++) {
      const y = 1 - (2 * (k + 0.5)) / count;
      const a = k * 2.399963;
      const s = Math.sqrt(1 - y * y);
      const rr = r * (shell + (1 - shell) * Math.cbrt(this.rand()));
      const col = opt.color2 && this.rand() > 0.62 ? opt.color2 : color;
      this.dot(c[0] + Math.cos(a) * s * rr, c[1] + y * rr, c[2] + Math.sin(a) * s * rr, size * (0.6 + this.rand() * 0.8), col, alpha * (0.5 + this.rand() * 0.5), opt.fx ?? FX.still);
    }
  }

  /** One clean round body with a little weather around it. */
  orb(c: V3, r: number, color: string, alpha = 1, sparks = 26) {
    this.dot(c[0], c[1], c[2], r * 101, color, alpha);
    for (let k = 0; k < sparks; k++) {
      const a = this.rand() * 6.283, q = r * (1.25 + this.rand() * this.rand() * 2.4);
      this.dot(c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, c[2] + (this.rand() - 0.5) * r * 2, 2, color, alpha * 0.55);
    }
  }

  gauss() {
    return Math.sqrt(-2 * Math.log(this.rand() + 1e-6)) * Math.cos(6.283 * this.rand());
  }

  cloud(c: V3, sx: number, sy: number, sz: number, count: number, size: number, color: string, alpha = 1, fx: number = FX.still) {
    for (let k = 0; k < count; k++) {
      this.dot(c[0] + this.gauss() * sx, c[1] + this.gauss() * sy, c[2] + this.gauss() * sz, size * (0.6 + this.rand() * 0.8), color, alpha * (0.45 + this.rand() * 0.55), fx);
    }
  }

  /** A filled sheet of dots. Reads as a page or a slab of tokens. */
  sheet(c: V3, w: number, h: number, cols: number, rows: number, size: number, color: string, alpha: number | ((u: number, v: number) => number) = 1, gap = 0) {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (gap && this.rand() < gap) continue;
        const u = cols > 1 ? i / (cols - 1) : 0.5;
        const v = rows > 1 ? j / (rows - 1) : 0.5;
        this.dot(c[0] + (u - 0.5) * w, c[1] + (0.5 - v) * h, c[2], size, color, typeof alpha === 'number' ? alpha : alpha(u, v));
      }
  }

  /** A page seen as rows of text with ragged line ends. */
  page(c: V3, w: number, h: number, rows: number, size: number, color: string, alpha = 1) {
    const step = size * 0.028;
    for (let j = 0; j < rows; j++) {
      const len = w * (j % 4 === 3 ? 0.45 + this.rand() * 0.2 : 0.86 + this.rand() * 0.14);
      const y = c[1] + h / 2 - ((j + 0.5) / rows) * h;
      for (let x = 0; x < len; x += step) {
        if (this.rand() < 0.14) { x += step; continue; }
        this.dot(c[0] - w / 2 + x, y, c[2], size, color, alpha);
      }
    }
  }

  outline(c: V3, w: number, h: number, count: number, size: number, color: string, alpha = 1) {
    const per = 2 * (w + h);
    for (let k = 0; k < count; k++) {
      let d = (k / count) * per;
      let x = -w / 2, y = -h / 2;
      if (d < w) x += d;
      else if ((d -= w) < h) { x = w / 2; y += d; }
      else if ((d -= h) < w) { x = w / 2 - d; y = h / 2; }
      else { d -= w; y = h / 2 - d; }
      this.dot(c[0] + x, c[1] + y, c[2], size, color, alpha);
    }
  }

  ring(c: V3, r: number, count: number, size: number, color: string, alpha = 1, tilt = 0) {
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const y = Math.sin(a) * r;
      this.dot(c[0] + Math.cos(a) * r, c[1] + y * Math.cos(tilt), c[2] + y * Math.sin(tilt), size, color, alpha);
    }
  }

  /** Everything left over drifts far behind the scene as faint dust. */
  dust(color: string, alpha: number) {
    while (this.used < this.n) {
      const a = this.rand() * 6.283;
      const r = 5 + this.rand() * 16;
      this.dot(Math.cos(a) * r, (this.rand() - 0.42) * 15, -5 - this.rand() * 18, 1.3 + this.rand() * 2.2, color, alpha * this.rand(), FX.twinkle);
    }
  }
}
