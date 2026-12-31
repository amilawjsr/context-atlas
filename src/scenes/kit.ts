import { FX, type Paint } from '../engine/paint';
import type { Frame, Label, Line, V3 } from '../engine/types';

/** Main axis runs left to right on wide screens and top to bottom on tall ones. */
export const flow = (f: Frame, u: number, v = 0, z = 0): V3 => (f.tall ? [v * f.hx, -u * f.hy, z] : [u * f.hx, v * f.hy, z]);
/** Plain screen axes, from -1 to 1. */
export const at = (f: Frame, x: number, y: number, z = 0): V3 => [x * f.hx, y * f.hy, z];

export const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

/** Follow stops one after another, with an optional pause, then start over. */
export function route(stops: V3[], seg = 0.9, rest = 0.35, tail = 2.5) {
  const n = stops.length - 1;
  const total = n * (seg + rest) + tail;
  return (t: number): V3 => {
    const x = t % total;
    const i = Math.min(n - 1, Math.floor(x / (seg + rest)));
    if (n < 1) return stops[0];
    const k = ease(Math.min(1, (x - i * (seg + rest)) / seg));
    const a = stops[i], b = stops[i + 1];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  };
}

export const hover = (p: V3, r = 0.1) => (t: number): V3 => [p[0] + Math.sin(t * 1.3) * r, p[1] + Math.cos(t * 1.7) * r, p[2]];

export function chain(stops: V3[], c: string, opt: Partial<Line> = {}, step = 0.45): Line[] {
  return stops.slice(1).map((b, i) => ({ a: stops[i], b, c, w: 1.8, d: 0.5, t: 0.2 + i * step, ...opt }));
}

export function mind(p: Paint, f: Frame, c: V3, r: number, opt: { frozen?: boolean; share?: number; lit?: boolean } = {}) {
  const n = p.share(opt.share ?? 0.22);
  p.sphere(c, r * 0.86, Math.floor(n * 0.62), 2.6, f.c.a, 0.75, { color2: opt.lit ? f.c.ember : f.c.b });
  p.sphere(c, r, Math.floor(n * 0.38), 2.1, f.c.b, opt.frozen ? 0.95 : 0.55, { shell: 0.985 });
}

/** A page made of particles with a words label riding on it. */
export function card(p: Paint, f: Frame, c: V3, w: number, h: number, alpha = 0.6, color?: string) {
  p.outline(c, w, h, Math.floor(60 + (w + h) * 26), 1.7, color ?? f.c.b, alpha);
}

export function sea(p: Paint, f: Frame, share: number, y = -1.35, alpha = 0.6) {
  const n = p.share(share);
  const cols = Math.ceil(Math.sqrt(n * 1.5));
  const rows = Math.floor(n / cols);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const v = Math.pow(j / rows, 1.35);
      const z = 7 - v * 28;
      const x = (i / (cols - 1) - 0.5) * (15 + v * 30) + (p.rand() - 0.5) * 0.3;
      p.dot(x, y, z + (p.rand() - 0.5) * 0.3, 1.9 + p.rand() * 1.8, p.rand() > 0.88 ? f.c.b : f.c.a, alpha * (0.35 + 0.65 * p.rand()) * (1 - v * 0.55), FX.sea);
    }
}

/** The lighthouse. Returns where its lamp is. */
export function tower(p: Paint, f: Frame, base: V3, h: number, share: number): V3 {
  const n = p.share(share);
  const [x, y, z] = base;
  const surf = (count: number, y0: number, y1: number, r0: number, r1: number, col: (t: number) => string, size: number, al = 1) => {
    for (let k = 0; k < count; k++) {
      const t = Math.sqrt(p.rand());
      const tt = r1 < r0 ? 1 - t : t;
      const r = r0 + (r1 - r0) * tt;
      const a = p.rand() * 6.283;
      const side = 0.35 + 0.65 * Math.max(0, Math.cos(a - 0.6));
      p.dot(x + Math.cos(a) * r, y + y0 + (y1 - y0) * tt, z + Math.sin(a) * r, size, col(tt), al * side);
    }
  };
  const R = h * 0.115;
  surf(Math.floor(n * 0.6), 0, h * 0.78, R, R * 0.6, (t) => (Math.floor(t * 5) % 2 ? f.c.bad : f.c.b), 2.3);
  surf(Math.floor(n * 0.08), h * 0.78, h * 0.81, R * 1.02, R * 1.0, () => f.c.b, 2.2);
  surf(Math.floor(n * 0.07), h * 0.81, h * 0.92, R * 0.5, R * 0.48, () => f.c.ember, 2.2, 0.8);
  surf(Math.floor(n * 0.08), h * 0.92, h * 1.03, R * 0.66, 0.01, () => f.c.bad, 2.2);
  for (let k = 0; k < n * 0.17; k++) {
    const a = p.rand() * 6.283, r = Math.sqrt(p.rand());
    const bump = (1 - r) * 0.42 * (0.7 + 0.5 * Math.sin(a * 5) * r);
    p.dot(x + Math.cos(a) * r * h * 0.36, y - 0.16 + bump, z + Math.sin(a) * r * h * 0.3, 2.6, f.c.a, 0.45 + 0.4 * p.rand());
  }
  return [x, y + h * 0.865, z];
}

export const L = (id: string, text: string, at: V3, kind: Label['kind'], delay?: number): Label => ({ id, text, at, kind, delay });

/** Simple icon silhouettes for tools and stages, drawn in particles. */
export function glyph(p: Paint, f: Frame, kind: 'word' | 'cloud' | 'graph' | 'page' | 'web' | 'cut' | 'rank' | 'window' | 'mind', c: V3, r: number, color = f.c.a) {
  const [x, y, z] = c;
  const seg = (ax: number, ay: number, bx: number, by: number, n = 26) => {
    for (let i = 0; i <= n; i++) p.dot(x + (ax + ((bx - ax) * i) / n) * r, y + (ay + ((by - ay) * i) / n) * r, z, 2.3, color, 0.95);
  };
  const blob = (ax: number, ay: number, s = 0.2, n = 34) => {
    for (let i = 0; i < n; i++) { const a = p.rand() * 6.283, q = Math.sqrt(p.rand()) * s; p.dot(x + (ax + Math.cos(a) * q) * r, y + (ay + Math.sin(a) * q) * r, z, 2.4, color, 0.95); }
  };
  if (kind === 'word') { seg(-0.6, -0.55, -0.1, 0.65, 34); seg(-0.1, 0.65, 0.4, -0.55, 34); seg(-0.4, -0.12, 0.2, -0.12, 16); seg(0.55, -0.55, 0.9, -0.55, 8); }
  if (kind === 'cloud') p.cloud(c, r * 0.36, r * 0.32, r * 0.2, 150, 2.6, color, 0.95);
  if (kind === 'graph') { blob(-0.6, -0.4); blob(0.1, 0.6); blob(0.65, -0.3); blob(0, -0.1, 0.14); seg(-0.6, -0.4, 0, -0.1); seg(0, -0.1, 0.1, 0.6); seg(0, -0.1, 0.65, -0.3); }
  if (kind === 'page') { seg(-0.5, -0.7, -0.5, 0.7); seg(-0.5, 0.7, 0.5, 0.7); seg(0.5, 0.7, 0.5, -0.7); seg(0.5, -0.7, -0.5, -0.7); seg(-0.3, 0.35, 0.3, 0.35, 14); seg(-0.3, 0.05, 0.3, 0.05, 14); seg(-0.3, -0.25, 0.1, -0.25, 9); }
  if (kind === 'web') { p.ring(c, r * 0.7, 90, 2.3, color, 0.95); seg(-0.7, 0, 0.7, 0, 34); for (const s of [-1, 1]) for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI - Math.PI / 2; p.dot(x + Math.cos(a) * 0.32 * s * r, y + Math.sin(a) * 0.7 * r, z, 2.2, color, 0.9); } }
  if (kind === 'cut') { for (const s of [-1, 0, 1]) { seg(-0.6, s * 0.5 + 0.17, 0.6, s * 0.5 + 0.17); seg(-0.6, s * 0.5 - 0.17, 0.6, s * 0.5 - 0.17); seg(-0.6, s * 0.5 - 0.17, -0.6, s * 0.5 + 0.17, 8); seg(0.6, s * 0.5 - 0.17, 0.6, s * 0.5 + 0.17, 8); } }
  if (kind === 'rank') [0.65, 0.5, 0.35, 0.2].forEach((w, i) => { seg(-0.6, 0.55 - i * 0.36, -0.6 + w * 1.9, 0.55 - i * 0.36, 30); seg(-0.6, 0.5 - i * 0.36, -0.6 + w * 1.9, 0.5 - i * 0.36, 30); });
  if (kind === 'window') { p.outline(c, r * 1.4, r * 1.2, 110, 2.4, color, 0.95); seg(-0.45, 0.2, 0.45, 0.2, 18); seg(-0.45, -0.1, 0.2, -0.1, 14); }
  if (kind === 'mind') p.sphere(c, r * 0.62, 260, 2.4, color, 0.9, { color2: f.c.b });
}
