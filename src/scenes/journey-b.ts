import { FX, type Paint } from '../engine/paint';
import type { Frame, Label, Line, SceneFn, V3 } from '../engine/types';
import { L, at, card, chain, flow, glyph, hover, mind, route, sea, tower } from './kit';
import { towns, type Town } from './world';

const O: V3 = [0, 0, 0];

/* ---------- 7. Two kinds of search ---------- */

const blur: SceneFn = (f) => {
  const names = ['KP-1', 'KP-7', 'KP-9', 'KP-3'];
  const r = f.tall ? 0.82 : 1.15;
  const ps = names.map((_, i): V3 => { const a = i * 1.571 + 0.6; return [Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.85, Math.sin(a * 2) * 0.4]; });
  return {
    paint: (p) => { p.cloud(O, r * 0.72, r * 0.62, 0.5, p.share(0.42), 3, f.c.a, 0.6); ps.forEach((c) => p.orb(c, 0.09, f.c.b)); },
    labels: [L('q', 'Where is part KP-7?', at(f, 0, 0.98), 'ask', 0), ...names.map((n, i) => L(`k${n}`, n, [ps[i][0], ps[i][1] + 0.27, ps[i][2]], 'word', 0.3 + i * 0.12)), L('hm', 'All of these look the same', at(f, 0, -0.9), 'bad', 1.8)],
    lines: ps.map((c, i): Line => ({ a: O, b: c, c: f.c.quiet, w: 1.4, alpha: 0.6, t: 1 + i * 0.12, d: 0.3 })),
    spark: (t) => { const k = Math.min(1, t / 0.9); const y = f.hy * 0.9 * (1 - k) * (1 - k); return t < 0.9 ? [0, y, 0.3] : [Math.sin(t * 2.3) * 0.42, Math.sin(t * 3.1) * 0.32, 0.3]; },
    cam: { sway: 0.16 },
  };
};

const exact: SceneFn = (f, v) => {
  const words = ['bread', 'ferry', 'KP-7', 'lamp', 'storm', 'tide'];
  const pages = ['Stores log', 'Harbour log', 'Ferry notes', 'Storm report'];
  const to = [[2], [2, 1], [0], [1, 0], [3, 1], [2, 3]];
  const wx = f.tall ? -0.68 : -0.5, px = f.tall ? 0.55 : 0.52;
  const wp = words.map((_, i) => at(f, wx, 0.66 - i * 0.29));
  const pp = pages.map((_, i) => at(f, px, 0.56 - i * 0.39));
  const hit = v === 0 ? 2 : -1;
  return {
    paint: (p) => { p.cloud(O, 1.6, 1.1, 1, p.share(0.12), 2.2, f.c.quiet, 0.25); if (v === 0) p.sphere(pp[0], 0.5, p.share(0.08), 2.4, f.c.good, 0.5); },
    labels: [
      L('q', v === 0 ? 'KP-7' : 'fixed the light', at(f, 0, 1), 'ask', 0),
      ...words.map((w, i) => L(`ix${i}`, w, wp[i], i === hit ? 'good' : 'word', 0.1 + i * 0.05)),
      ...pages.map((t, i) => L(`pg${i}`, t, pp[i], i === 0 && v === 0 ? 'good' : 'dim', 0.2 + i * 0.05)),
      ...(v === 1 ? [L('none', 'No page says "fixed"', at(f, 0, -1.02), 'bad', 1.7)] : []),
    ],
    lines: words.flatMap((_, i) => to[i].map((j): Line => ({ a: [wp[i][0] + 0.32, wp[i][1], 0], b: [pp[j][0] - (f.tall ? 0.5 : 0.6), pp[j][1], 0], c: i === hit ? f.c.ember : f.c.a, w: i === hit ? 3.2 : 1.1, alpha: i === hit ? 1 : 0.35, t: i === hit ? 0.9 : 0.1, d: 0.45, pulse: i === hit ? 0.8 : 0 }))),
    spark: v === 0 ? route([at(f, 0, 0.9), wp[2], pp[0]], 0.7, 0.15, 6) : route([at(f, 0, 0.9), ...wp.map((w): V3 => [w[0] - 0.42, w[1], 0.2])], 0.22, 0.04, 4),
    cam: { sway: 0.05 },
  };
};

const fuse: SceneFn = (f) => {
  const names: Record<string, string> = { A: 'Harbour log', B: 'Stores log', C: 'Storm report', D: 'Ferry notes' };
  const word = ['B', 'A', 'D', 'C'], mean = ['C', 'A', 'B', 'D'];
  const score = (k: string) => 1 / (60 + word.indexOf(k) + 1) + 1 / (60 + mean.indexOf(k) + 1);
  const out = Object.keys(names).sort((a, b) => score(b) - score(a));
  const X = f.tall ? 0.7 : 0.62;
  const y = (i: number) => 0.52 - i * 0.36;
  const ends = f.tall ? 0.36 : 0.75;
  // On phones the three lists stack as two rows on top and the winner list below.
  const wp = (i: number): V3 => (f.tall ? at(f, -0.52, 0.8 - i * 0.22) : at(f, -X, y(i)));
  const mp = (i: number): V3 => (f.tall ? at(f, 0.52, 0.8 - i * 0.22) : at(f, X, y(i)));
  const op = (i: number): V3 => (f.tall ? at(f, 0, -0.34 - i * 0.21) : at(f, 0, y(i)));
  return {
    paint: (p) => { p.cloud(op(0), 0.5, 0.2, 0.3, p.share(0.1), 2.6, f.c.ember, 0.55); p.cloud(O, 2, 1.2, 1, p.share(0.12), 2.2, f.c.quiet, 0.25); },
    labels: [
      L('h1', 'By words', f.tall ? at(f, -0.52, 1.02) : at(f, -X, 0.88), 'tag', 0), L('h2', 'By meaning', f.tall ? at(f, 0.52, 1.02) : at(f, X, 0.88), 'tag', 0), L('h3', 'Together', f.tall ? at(f, 0, -0.16) : at(f, 0, 0.88), 'tag', 0.8),
      ...word.map((k, i) => L(`fw${k}`, names[k], wp(i), 'dim', 0.1 + i * 0.06)), ...mean.map((k, i) => L(`fm${k}`, names[k], mp(i), 'dim', 0.1 + i * 0.06)),
      ...out.map((k, i) => L(`fo${k}`, names[k], op(i), i === 0 ? 'good' : 'word', 1.1 + i * 0.15)),
    ],
    lines: out.flatMap((k, i): Line[] => { const c = i === 0 ? f.c.ember : f.c.a, w = i === 0 ? 3 : 1.3, al = i === 0 ? 1 : 0.45; const a = wp(word.indexOf(k)), b = mp(mean.indexOf(k)), o = op(i); return f.tall ? (i ? [] : [a, b].map((s) => ({ a: [s[0] * (1 - ends), s[1] - 0.16, 0], b: [s[0] * 0.18, o[1] + 0.2, 0], c, w, t: 0.6, d: 0.6, pulse: 0.6 }))) : [{ a: [a[0] + ends, a[1], 0], b: [o[0] - ends, o[1], 0], c, w, alpha: al, t: 0.6 + i * 0.15, d: 0.5, pulse: i ? 0 : 0.6 }, { a: [b[0] - ends, b[1], 0], b: [o[0] + ends, o[1], 0], c, w, alpha: al, t: 0.6 + i * 0.15, d: 0.5, pulse: i ? 0 : 0.6 }]; }),
    spark: hover([op(0)[0], op(0)[1] + 0.28, 0.2], 0.04),
    cam: { sway: 0.05 },
  };
};

/* ---------- 8. Look twice ---------- */

const net: SceneFn = (f) => {
  const r = f.tall ? 1.15 : 1.4;
  return {
    paint: (p) => {
      p.ring(O, r, 420, 2.6, f.c.ember, 0.95);
      p.ring([0, 0, 0.12], r * 1.03, 220, 1.8, f.c.ember, 0.6);
      for (let i = 0; i < 50; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 50) * r * 0.9; p.dot(Math.cos(a) * q, Math.sin(a) * q, 0, i === 23 ? 8 : 6, i === 23 ? f.c.good : f.c.b, 0.95); }
      const n = p.share(0.3);
      for (let k = 0; k < n; k++) { const a = p.rand() * 6.283, q = r * 1.12 + p.rand() * 4.2; p.dot(Math.cos(a) * q, Math.sin(a) * q * 0.85, -p.rand() * 1.2, 3, f.c.a, 0.42); }
    },
    labels: [L('n', '50 caught', at(f, 0, f.tall ? 0.66 : 0.78), 'ask', 0.5), L('n2', 'The right one is in there', at(f, 0, f.tall ? -0.68 : -0.8), 'good', 1.2)],
    spark: hover(O, 0.12),
    cam: { sway: 0.1, dist: 0.95 },
  };
};

const side: SceneFn = (f) => {
  const q = ['Who', 'fixed', 'the', 'light?'], d = ['Mira', 'repaired', 'the', 'lamp'];
  const y1 = 0.52, y2 = -0.52;
  const X = (i: number) => (f.tall ? -0.78 + i * 0.52 : -0.6 + i * 0.4) * f.hx;
  const pairs: [number, number, number][] = [[0, 0, 1], [1, 1, 1], [3, 3, 1], [0, 2, 0], [1, 3, 0], [2, 2, 0], [3, 1, 0], [2, 0, 0]];
  return {
    paint: (p) => {
      card(p, f, [0, y1 * f.hy, 0], f.hx * (f.tall ? 2.05 : 1.65), 0.72, 0.6, f.c.ember);
      card(p, f, [0, y2 * f.hy, 0], f.hx * (f.tall ? 2.05 : 1.65), 0.72, 0.6);
      p.cloud(O, 1.8, 0.5, 0.6, p.share(0.18), 2.4, f.c.a, 0.35);
    },
    labels: [...q.map((w, i) => L(`qw${i}`, w, [X(i), y1 * f.hy, 0.1], 'ask', 0.05 * i)), ...d.map((w, i) => L(`dw${i}`, w, [X(i), y2 * f.hy, 0.1], 'word', 0.15 + 0.05 * i))],
    lines: pairs.map(([a, b, s], i): Line => ({ a: [X(a), y1 * f.hy - 0.24, 0], b: [X(b), y2 * f.hy + 0.24, 0], c: s ? f.c.ember : f.c.a, w: s ? 4 : 1.1, alpha: s ? 1 : 0.35, t: s ? 0.9 + i * 0.35 : 0.3, d: 0.45, pulse: s ? 0.7 : 0 })),
    cam: { sway: 0.1 },
  };
};

const keep: SceneFn = (f) => {
  const names = ['Harbour log', 'Repair notes', 'Stores log'];
  const w = f.tall ? 1.4 : 2.3;
  return {
    paint: (p) => {
      const n = p.share(0.42);
      for (let k = 0; k < n; k++) { const t = p.rand(), a = p.rand() * 6.283, y = 2 - t * 2.6, r = w * Math.pow(1 - t, 1.4) + 0.16; p.dot(Math.cos(a) * r, y, Math.sin(a) * r * 0.55, 2.2, f.c.a, 0.6); }
      for (let i = 0; i < 50; i++) p.dot((p.rand() - 0.5) * w * 1.5, 1.7 + p.rand() * 0.5, (p.rand() - 0.5) * 0.7, 6, i < 3 ? f.c.good : f.c.b, 0.9);
      for (let i = 0; i < 70; i++) p.dot((p.rand() - 0.5) * f.hx * 2.2, -2.3 + p.rand() * 1.6, -1.6, 4, f.c.quiet, 0.35);
    },
    labels: names.map((t, i) => L(`keep${i}`, t, f.tall ? [0, -0.95 - i * 0.48, 0.2] : [(i - 1) * 2.05, -1.5, 0.2], i === 0 ? 'good' : 'page', 0.7 + i * 0.25)),
    lines: names.map((_, i): Line => ({ a: [0, -0.55, 0], b: f.tall ? [0, -0.8 - i * 0.48, 0] : [(i - 1) * 2.05, -1.25, 0], c: f.c.ember, w: 2.2, t: 0.4 + i * 0.2, d: 0.4 })),
    spark: route([[0, 2.2, 0.2], [0, -0.45, 0.2], [0, f.tall ? -0.7 : -1.2, 0.3]], 0.7, 0.05, 5),
    cam: { pitch: 0.16, sway: 0.1 },
  };
};

const ask: SceneFn = (f) => {
  const from = flow(f, -0.82), mid = flow(f, -0.3);
  const to = [-0.62, 0, 0.62].map((v) => (f.tall ? at(f, 0, -0.18 - (v + 0.62) * 0.62) : at(f, 0.5, -v)));
  const t = ['Kestrel lamp repair', 'Storm damage, Friday', 'Mira fixed the lamp?'];
  return {
    paint: (p) => { p.sphere(mid, 0.42, p.share(0.12), 2.6, f.c.b, 0.7, { color2: f.c.a }); to.forEach((c) => p.cloud(c, 0.7, 0.16, 0.3, p.share(0.09), 2.5, f.c.a, 0.45)); },
    labels: [L('q', 'Who fixed the light?', from, 'ask', 0), ...t.map((x, i) => L(`rw${i}`, x, to[i], i === 2 ? 'ask' : 'word', 0.8 + i * 0.25))],
    lines: [{ a: from, b: mid, c: f.c.ember, w: 2, d: 0.4 }, ...to.map((c, i): Line => ({ a: mid, b: f.tall ? c : [c[0] - 1, c[1], 0], c: f.c.ember, w: 2.4, t: 0.5 + i * 0.25, d: 0.45, pulse: 0.6 }))],
    spark: route([from, mid, to[2]], 0.6, 0.15, 5),
    cam: { sway: 0.08 },
  };
};

/* ---------- 9. Between the pages ---------- */

const gapPos = (f: Frame): V3[] => (f.tall ? [at(f, -0.2, 0.55), at(f, 0.2, -0.08), at(f, -0.15, -0.72)] : [at(f, -0.66, 0.2), at(f, 0, -0.32), at(f, 0.66, 0.2)]);
const gapText = ['Mira Voss repaired the lamp.', 'Mira trained under Tomas Reed.', 'Tomas runs the Quay Street workshop.'];
const gap: SceneFn = (f) => {
  const ps = gapPos(f);
  return {
    paint: (p) => ps.forEach((c) => p.cloud(c, 0.62, 0.38, 0.4, p.share(0.12), 2.5, f.c.a, 0.45)),
    labels: [L('q', 'Who taught the person who fixed the light?', at(f, 0, f.tall ? 1 : 0.9), 'ask', 0), ...ps.map((c, i) => L(`gp${i}`, gapText[i], c, 'page', 0.4 + i * 0.25))],
    spark: route([at(f, 0, 0.8), ps[0], ps[1], ps[2]], 0.8, 0.35, 1.5),
    cam: { sway: 0.14 },
  };
};

const G = (f: Frame) => {
  const s = (x: number, y: number, z = 0) => (f.tall ? at(f, y * 1.05, -x * 0.95, z) : at(f, x, y, z));
  return { lamp: s(-0.72, 0.05), mira: s(-0.2, 0.34, 0.3), tomas: s(0.34, -0.12, -0.1), shop: s(0.84, 0.3), storm: s(-0.62, -0.72, -0.3), kp7: s(-0.1, -0.62, 0.2) };
};
type Node = keyof ReturnType<typeof G>;
const nodeName: Record<Node, string> = { lamp: 'Lamp', mira: 'Mira', tomas: 'Tomas', shop: 'Workshop', storm: 'Storm', kp7: 'KP-7' };
const facts: [Node, Node, string][] = [['mira', 'lamp', 'repaired'], ['mira', 'tomas', 'learned from'], ['tomas', 'shop', 'runs'], ['storm', 'lamp', 'broke'], ['kp7', 'lamp', 'fits']];
/** Tall screens stack the walk downwards, so these names sit beside their points and clear of the links. */
const BESIDE: Record<string, number> = { mira: 0.52, tomas: -0.6, shop: -0.78 };
const namePlace = (f: Frame, k: string, c: V3): V3 => (f.tall && BESIDE[k] ? [c[0] + BESIDE[k], c[1], c[2]] : [c[0], c[1] + 0.36, c[2]]);
const nodeLabels = (f: Frame, lit: Node[] = [], kind: Label['kind'] = 'word'): Label[] => Object.entries(G(f)).map(([k, c], i) => L(`node-${k}`, nodeName[k as Node], namePlace(f, k, c), lit.includes(k as Node) ? 'good' : kind, 0.1 + i * 0.08));
const paintNodes = (p: Paint, f: Frame, lit: Node[] = [], dim = 1) => Object.entries(G(f)).forEach(([k, c]) => p.orb(c, 0.17, lit.includes(k as Node) ? f.c.good : f.c.b, lit.includes(k as Node) ? 1 : 0.4 + 0.6 * dim, p.share(0.012)));
const mid3 = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

const link: SceneFn = (f) => {
  const g = G(f);
  return {
    paint: (p) => paintNodes(p, f),
    labels: [...nodeLabels(f), ...facts.map(([a, b, t], i) => { const m = mid3(g[a], g[b]); return L(`rel${i}`, t, [m[0], m[1], m[2] + 0.1], 'tag', 0.8 + i * 0.2); })],
    lines: facts.map(([a, b], i): Line => ({ a: g[a], b: g[b], c: f.c.a, w: 2.2, t: 0.6 + i * 0.2, d: 0.45, pulse: 0.25 })),
    cam: { sway: 0.2, pitch: 0.06 },
  };
};

const walk: SceneFn = (f, v) => {
  const g = G(f);
  const path: Node[] = (['lamp', 'mira', 'tomas'] as Node[]).slice(0, v + 1);
  return {
    paint: (p) => { paintNodes(p, f, path, 0.4); p.cloud(g[path[v]], 0.4, 0.4, 0.4, p.share(0.1), 2.6, f.c.good, 0.6); },
    labels: [...nodeLabels(f, path, 'dim'), ...(v === 2 ? [L('ans', 'Tomas Reed taught her', f.tall ? [0, g.tomas[1] - 0.45, 0.4] : [g.tomas[0] + 0.3, g.tomas[1] - 0.52, 0.2], 'good', 1.3)] : [])],
    lines: facts.map(([a, b], i): Line => { const on = i < v; const [x, y] = i === 0 ? [b, a] : [a, b]; return { a: g[x], b: g[y], c: on ? f.c.ember : f.c.quiet, w: on ? 4 : 1.2, alpha: on ? 1 : 0.35, t: on && i === v - 1 ? 0.3 : 0, d: on ? 0.6 : 0.2, pulse: on ? 0.5 : 0 }; }),
    spark: v === 0 ? route([at(f, 0, 1), g.lamp], 0.8, 0, 30) : route([g[path[v - 1]], g[path[v]]], 0.7, 0.1, 30),
    cam: { sway: 0.16, pitch: 0.06 },
  };
};

const step: SceneFn = (f) => {
  const a = flow(f, -0.52), b = flow(f, 0.52);
  const w = f.tall ? 2.6 : 3.2, h = f.tall ? 1.6 : 2.7, rows = 9;
  const y = (i: number) => a[1] + h / 2 - ((i + 0.5) / rows) * h;
  const k = f.tall ? 0.62 : 1;
  const ns: V3[] = [[-1.15, 0.7, 0], [-0.2, -0.35, 0.4], [1.05, 0.45, 0], [0.55, -1, 0.2], [-1.2, -0.85, -0.2], [0.35, 1.05, -0.3]].map((n) => [b[0] + n[0] * (f.tall ? 0.95 : 1), b[1] + n[1] * k, n[2]] as V3);
  const es: [number, number][] = [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [0, 5]];
  return {
    paint: (p) => {
      for (let i = 0; i < rows; i++) p.sheet([a[0], y(i), 0], w, (h / rows) * 0.5, 58, 3, 2.3, f.c.a, 0.6, 0.25);
      ns.forEach((n, i) => p.orb(n, 0.14, i < 3 ? f.c.good : f.c.b, 1, 60));
    },
    labels: [L('t1', 'Table', [a[0], a[1] + h / 2 + 0.28, 0], 'tag', 0), L('t2', 'Graph', [b[0], b[1] + (f.tall ? 0.95 : h / 2 + 0.28), 0], 'tag', 0)],
    lines: [
      ...Array.from({ length: rows * 2 }, (_, i): Line => ({ a: [a[0] - w / 2 - 0.15, y(i % rows), 0.1], b: [a[0] + w / 2 + 0.15, y(i % rows), 0.1], c: f.c.bad, w: 2, alpha: 0.7, t: 0.2 + i * 0.2, d: 0.18 })),
      ...es.map(([i, j], q): Line => ({ a: ns[i], b: ns[j], c: q < 2 ? f.c.ember : f.c.quiet, w: q < 2 ? 4 : 1.4, alpha: q < 2 ? 1 : 0.5, t: q < 2 ? 0.4 + q * 0.5 : 0, d: 0.4, pulse: q < 2 ? 0.5 : 0 })),
    ],
    spark: route([ns[0], ns[1], ns[2]], 0.45, 0.1, 3),
    cam: { sway: 0.08 },
  };
};

const door: SceneFn = (f) => {
  const c = flow(f, -0.6), g = [flow(f, -0.5, 0.05, 0.4), flow(f, 0.02, 0.35), flow(f, 0.42, -0.2, 0.3), flow(f, 0.86, 0.25)];
  const extra: V3[] = [flow(f, 0.1, -0.55), flow(f, 0.6, 0.62), flow(f, 0.82, -0.5)];
  return {
    paint: (p) => { p.cloud(c, 0.62, 0.62, 0.6, p.share(0.4), 2.8, f.c.a, 0.6); g.forEach((n, i) => p.orb(n, 0.15, i === 3 ? f.c.good : f.c.b, 1, 70)); extra.forEach((n) => p.orb(n, 0.1, f.c.b, 0.6, 30)); },
    labels: [L('v', 'Find by meaning', f.tall ? at(f, 0, 0.98) : [c[0], 1.75, 0], 'tag', 0.2), L('gr', 'Walk the links', f.tall ? at(f, 0, -1.04) : [flow(f, 0.44)[0], 1.75, 0], 'tag', 0.9)],
    lines: [...chain(g, f.c.ember, { w: 3.4, pulse: 0.5 }, 0.6).map((l) => ({ ...l, t: (l.t ?? 0) + 0.7 })), { a: g[1], b: extra[0], c: f.c.quiet, w: 1.3, alpha: 0.6 }, { a: g[2], b: extra[1], c: f.c.quiet, w: 1.3, alpha: 0.6 }, { a: g[2], b: extra[2], c: f.c.quiet, w: 1.3, alpha: 0.6 }],
    spark: route([flow(f, -1.05), g[0], g[1], g[2], g[3]], 0.6, 0.12, 3),
    cam: { sway: 0.14, pitch: 0.05 },
  };
};

/* ---------- 10. See the whole shore ---------- */

const centers = (f: Frame): V3[] => (f.tall ? [[-0.85, 1.45, 0], [0.85, 1.05, -0.5], [-0.75, 0.05, 0.4], [0.9, -0.4, 0], [-0.7, -1.3, -0.3], [0.65, -1.75, 0.3]] : [[-3.2, 0.95, 0], [-0.3, 1.25, -0.6], [2.9, 0.95, 0.2], [-2.6, -1.1, 0.5], [0.4, -0.95, 0.3], [3.3, -1.15, -0.4]]);
let townCache: { tall: boolean; t: Town[] } | null = null;
const getTowns = (f: Frame) => { if (townCache?.tall !== f.tall) townCache = { tall: f.tall, t: towns(5, centers(f), 26, f.tall ? 0.6 : 0.95) }; return townCache.t; };
const topics = ['The storm', 'Repairs', 'Ferries', 'Bread', 'Families', 'Trade'];
const hues = (f: Frame) => [f.c.ember, f.c.good, '#8fd3ff', f.c.b, '#ff9fb8', '#d6b3ff'];
const bridges = (f: Frame): [V3, V3][] => { const t = getTowns(f); return [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5]].map(([a, b]) => [t[a].nodes[3], t[b].nodes[5]] as [V3, V3]); };
const townScene = (f: Frame, tint: boolean, dim = 1): { paint: (p: Paint) => void; lines: Line[] } => ({
  paint: (p) => getTowns(f).forEach((t, i) => { p.cloud(t.c, f.tall ? 0.34 : 0.55, f.tall ? 0.3 : 0.48, 0.4, p.share(0.07), 2.4, tint ? hues(f)[i] : f.c.a, 0.32 * dim); t.nodes.forEach((n) => p.orb(n, tint ? 0.065 : 0.05, tint ? hues(f)[i] : f.c.b, 0.95 * dim, 8)); }),
  lines: [...getTowns(f).flatMap((t, i) => t.links.map(([a, b]): Line => ({ a: t.nodes[a], b: t.nodes[b], c: tint ? hues(f)[i] : f.c.a, w: 1.2, alpha: 0.5 * dim, t: tint ? 0.1 + i * 0.15 : 0.1, d: 0.6 }))), ...bridges(f).map(([a, b]): Line => ({ a, b, c: f.c.quiet, w: 1, alpha: 0.4 * dim }))],
});

const forest: SceneFn = (f) => ({
  ...townScene(f, false),
  spark: (t) => { const n = getTowns(f); const k = Math.floor(t / 0.55); const a = n[(k * 5) % 6].nodes[(k * 7) % 26]; return a; },
  cam: { sway: 0.22, dist: 1.05 },
});
const townsS: SceneFn = (f) => ({
  ...townScene(f, true),
  labels: centers(f).map((c, i) => L(`tw${i}`, topics[i], [c[0], c[1], c[2] + 0.6], 'word', 0.6 + i * 0.16)),
  cam: { sway: 0.18, dist: 1.05 },
});
const climb: SceneFn = (f) => {
  const xs = topics.map((_, i): V3 => (f.tall ? [((i % 3) - 1) * 1.12, i < 3 ? -0.95 : -1.75, i < 3 ? -0.3 : 0.4] : [(i - 2.5) * 1.72, -1.7, Math.sin(i * 2) * 0.4]));
  const m: V3[] = f.tall ? [[-0.75, 0.35, 0], [0.75, 0.35, 0]] : [[-2.4, 0.05, 0], [2.4, 0.05, 0]];
  const top: V3 = [0, f.tall ? 1.6 : 1.75, 0];
  const g = (i: number) => (f.tall ? (i % 3 === 0 || i === 1 ? 0 : 1) : i < 3 ? 0 : 1);
  return {
    paint: (p) => { xs.forEach((c, i) => p.cloud(c, 0.3, 0.22, 0.3, p.share(0.05), 2.8, hues(f)[i], 0.75)); m.forEach((c) => p.sphere(c, 0.36, p.share(0.05), 2.7, f.c.b, 0.85)); p.sphere(top, 0.52, p.share(0.1), 2.8, f.c.ember, 0.75); },
    labels: [...topics.map((t, i) => L(`tw${i}`, t, [xs[i][0], xs[i][1] - 0.3, xs[i][2]], 'word', 0)), L('mm0', 'Damage and repair', m[0], 'page', 1), L('mm1', 'Food and trade', m[1], 'page', 1.2), L('top', 'A harbour learning to rebuild', top, 'good', 2)],
    lines: [...xs.map((c, i): Line => ({ a: c, b: m[g(i)], c: hues(f)[i], w: 1.8, t: 0.4 + i * 0.08, d: 0.6, pulse: 0.35 })), ...m.map((c, i): Line => ({ a: c, b: top, c: f.c.ember, w: 2.6, t: 1.4 + i * 0.1, d: 0.6, pulse: 0.4 }))],
    cam: { sway: 0.14, pitch: 0.04 },
  };
};
const price: SceneFn = (f) => {
  const a = flow(f, -0.55), b = flow(f, 0.4), k = f.tall ? 0.72 : 1;
  const base = f.tall ? 0 : -1.4;
  return {
    paint: (p) => {
      for (let i = 0; i < 9; i++) p.orb([a[0] + ((i % 3) - 1) * 0.2, a[1] + base + Math.floor(i / 3) * 0.2, 0], 0.075, f.c.good, 1, 6);
      const n = p.share(0.55), s = Math.ceil(Math.cbrt(n / 1.9));
      let c = 0;
      for (let y = 0; y < s * 1.9; y++) for (let x = 0; x < s; x++) for (let z = 0; z < s; z++) { if (c++ > n) return; p.dot(b[0] + (x / s - 0.5) * 1.9 * k, b[1] + base * k + (y / s) * 1.75 * k - (f.tall ? 0.9 : 0), (z / s - 0.5) * 1.9 * k, 3, p.rand() > 0.75 ? f.c.ember : f.c.a, 0.3); }
    },
    labels: [L('c1', 'Plain search', [a[0], a[1] + base - 0.36, 0], 'tag', 0.2), L('c2', 'Graph of everything', [b[0], b[1] + base * k - (f.tall ? 1.25 : 0.36), 0.6], 'tag', 0.6)],
    cam: { yaw: 0.4, pitch: 0.16, sway: 0.12 },
  };
};

/* ---------- 11. Let it steer ---------- */

const railStops = (f: Frame) => [-0.86, -0.3, 0.27, 0.84].map((u) => flow(f, u, f.tall ? -0.45 : 0));
const rail: SceneFn = (f) => {
  const s = railStops(f), names = ['Question', 'Search', 'Rank', 'Answer'], kinds = ['page', 'cloud', 'rank', 'mind'] as const;
  return {
    paint: (p) => s.forEach((c, i) => glyph(p, f, kinds[i], c, 0.5, i === 3 ? f.c.b : f.c.a)),
    labels: s.map((c, i) => L(`rl${i}`, names[i], f.tall ? [c[0] + 1.15, c[1], 0] : [c[0], c[1] - 0.75, 0], 'word', 0.1 + i * 0.1)),
    lines: s.slice(1).flatMap((b, i): Line[] => { const a = s[i]; const g = 0.55; const d: V3 = f.tall ? [0, -g, 0] : [g, 0, 0]; const e: V3 = f.tall ? [0.12, 0, 0] : [0, 0.12, 0]; return [1, -1].map((q) => ({ a: [a[0] + d[0] + e[0] * q, a[1] + d[1] + e[1] * q, 0], b: [b[0] - d[0] + e[0] * q, b[1] - d[1] + e[1] * q, 0], c: f.c.b, w: 2, alpha: 0.8, t: 0.1 * i, d: 0.4 })); }),
    spark: route(s, 0.8, 0.1, 0.8),
    cam: { sway: 0.05 },
  };
};

const toolSet = [['word', 'Words'], ['cloud', 'Meaning'], ['graph', 'Links'], ['page', 'Read'], ['web', 'Web']] as const;
const toolPos = (f: Frame): V3[] => toolSet.map((_, i) => { const a = Math.PI / 2 - (i / 5) * 6.283; return [Math.cos(a) * (f.tall ? 1.18 : 2.9), Math.sin(a) * (f.tall ? 1.5 : 1.62) - (f.tall ? 0.16 : 0.1), Math.sin(a * 2) * 0.25]; });
const toolLabels = (f: Frame) => toolPos(f).map((c, i) => L(`tl${i}`, toolSet[i][1], [c[0], c[1] - 0.55, c[2]], 'word', 0.2 + i * 0.08));
const tools: SceneFn = (f) => {
  const t = toolPos(f);
  return {
    paint: (p) => { p.sphere(O, 0.55, p.share(0.16), 2.8, f.c.a, 0.85, { color2: f.c.ember }); t.forEach((c, i) => glyph(p, f, toolSet[i][0], c, 0.44)); },
    labels: toolLabels(f),
    lines: t.map((c, i): Line => ({ a: [c[0] * 0.24, c[1] * 0.36, 0], b: [c[0] * 0.8, c[1] * 0.72, c[2]], c: f.c.b, w: 1.5, alpha: 0.55, t: 0.2 + i * 0.1, d: 0.4 })),
    spark: (x) => [Math.cos(x * 1.4) * 0.75, Math.sin(x * 1.4) * 0.75, Math.sin(x) * 0.3],
    cam: { sway: 0.12 },
  };
};

const loop: SceneFn = (f, v) => {
  const t = toolPos(f);
  const go = v === 0 ? [1] : [1, 0, 2, 4];
  const note = v === 0 ? [['Mira fixed it', 'good']] : [['Lamp repaired', 'good'], ['No part listed', 'bad'], ['KP-7 is fitted', 'good'], ['Gale at nine', 'good']];
  const leg = 1.25;
  const stops: V3[] = [O, ...go.flatMap((i) => [t[i], O])];
  return {
    paint: (p) => { p.sphere(O, 0.55, p.share(0.16), 2.8, f.c.a, 0.85, { color2: f.c.ember }); t.forEach((c, i) => glyph(p, f, toolSet[i][0], c, 0.44, go.includes(i) ? f.c.ember : f.c.quiet)); },
    labels: [
      L('q', v === 0 ? 'Who fixed the light?' : 'Is it safe to relight tonight?', f.tall ? at(f, 0, 1.06) : at(f, -0.72, 1.02), 'ask', 0),
      ...go.map((i, k) => L(`nt${v}${k}`, note[k][0], [t[i][0], t[i][1] - 0.55, t[i][2] + 0.1], note[k][1] as Label['kind'], (k * 2 + 1) * leg * 0.62 + 0.4)),
      L('fin', v === 0 ? 'Mira Voss.' : 'No. Wait for the gale.', [0, f.tall ? -0.72 : -0.02, 0.8], 'good', go.length * 2 * leg * 0.62 + 0.6),
    ],
    lines: go.map((i, k): Line => ({ a: O, b: [t[i][0] * 0.86, t[i][1] * 0.8, t[i][2]], c: note[k][1] === 'bad' ? f.c.bad : f.c.ember, w: 3, t: k * 2 * leg * 0.62 + 0.1, d: 0.6 })),
    spark: route(stops, 0.62, leg * 0.62 - 0.62 + 0.14, 5),
    cam: { sway: 0.07 },
  };
};

const judge: SceneFn = (f) => {
  const gate = flow(f, 0), inn = [-0.5, 0, 0.5].map((v) => flow(f, -0.72, v * (f.tall ? 1.25 : 1.15))), out = flow(f, f.tall ? 0.68 : 0.72);
  const t = ['Harbour log', 'Cake recipe', 'Repair notes'], ok = [1, 0, 1];
  const ip = f.tall ? [at(f, -0.45, 0.98), at(f, 0.45, 0.72), at(f, -0.45, 0.46)] : inn;
  return {
    paint: (p) => { p.ring(gate, 0.75, 360, 2.8, f.c.b, 0.95, 0); p.ring(gate, 0.68, 200, 2, f.c.ember, 0.9, 0); mind(p, f, out, f.tall ? 0.5 : 0.6, { share: 0.16 }); },
    labels: [...t.map((x, i) => L(`jd${i}`, x, ip[i], ok[i] ? 'good' : 'bad', 0.1 + i * 0.12)), L('jg', 'Does it help?', gate, 'big', 0.3), L('jr', 'Search again', f.tall ? at(f, 0.66, -0.36) : [gate[0], -1.75, 0], 'tag', 1.9)],
    lines: [
      ...ip.map((c, i): Line => ({ a: [c[0] + (f.tall ? 0 : 0.75), c[1] - (f.tall ? 0.2 : 0), 0], b: gate, c: ok[i] ? f.c.good : f.c.bad, w: 2.6, t: 0.5 + i * 0.3, d: 0.5, pulse: 0.5 })),
      { a: gate, b: out, c: f.c.good, w: 3.4, t: 1.6, d: 0.5, pulse: 0.5 },
      { a: [gate[0], gate[1] - 0.75, 0], b: f.tall ? [gate[0] + 0.75, gate[1] - 0.8, 0] : [gate[0], -1.5, 0], c: f.c.bad, w: 2.4, t: 1.6, d: 0.4 },
    ],
    spark: route([ip[0], gate, out], 0.7, 0.3, 4),
    cam: { sway: 0.08 },
  };
};

/* ---------- 12. Tend the light ---------- */

const W = (f: Frame) => (f.tall ? 2 : 2.7), H = 3;
const win = (p: Paint, f: Frame, c: V3 = O, k = 1) => { p.outline(c, W(f) * k + 0.25, H * k + 0.25, Math.round(460 * k), 2.8, f.c.b, 1); p.outline([c[0], c[1], c[2] - 0.1], W(f) * k + 0.32, H * k + 0.32, Math.round(300 * k), 2, f.c.a, 0.7); };
const clutter: SceneFn = (f) => ({
  paint: (p) => { win(p, f); p.sheet(O, W(f), H, 58, 66, 2.6, f.c.a, () => 0.35 + p.rand() * 0.45, 0.08); },
  labels: ['Old search', 'Tool output', 'Tried this', 'Same page', 'Old plan', 'More logs'].map((t, i) => L(`cl${i}`, t, [((i % 2) - 0.5) * (f.tall ? 0.85 : 1.1), 1.15 - i * 0.44, 0.2], 'dim', 0.1 + i * 0.14)),
  spark: (t) => [Math.sin(t * 1.1) * 0.7, Math.sin(t * 0.8) * 1.1, 0.4],
  cam: { yaw: -0.18, sway: 0.1 },
});
const moves: SceneFn = (f, v) => {
  const outAt: V3 = f.tall ? [0, -1.35, 0] : ([3.4, 0, 0] as V3);
  const wc: V3 = f.tall ? [0, 0.72, 0] : [v === 3 ? -1.7 : -0.7, 0, 0];
  const k = f.tall ? 0.74 : 1;
  const row = (i: number): V3 => [wc[0], wc[1] + (1 - i * 0.66) * k, 0.1];
  const base = (p: Paint) => win(p, f, wc, k);
  if (v === 0) return {
    paint: (p) => { base(p); glyph(p, f, 'page', outAt, f.tall ? 0.42 : 0.8, f.c.ember); p.sheet(row(0), W(f) * k * 0.9, 0.4, 46, 8, 2.6, f.c.a, 0.45); },
    labels: [L('mv1', 'Working now', row(0), 'big', 0), L('mv2', 'Notes', f.tall ? [outAt[0] + 0.75, outAt[1], 0] : [outAt[0], -1.05, 0], 'word', 0.4)],
    lines: [{ a: row(2), b: outAt, c: f.c.ember, w: 3, t: 0.3, d: 0.6, pulse: 0.5, bend: f.tall ? 0 : 0.6 }, { a: outAt, b: row(3), c: f.c.good, w: 3, t: 1.6, d: 0.6, pulse: 0.5, bend: f.tall ? 0 : -0.5 }],
    spark: route([row(2), outAt, row(3)], 0.9, 0.35, 1.5), cam: { sway: 0.08 },
  };
  if (v === 1) {
    const many = Array.from({ length: 12 }, (_, i): V3 => (f.tall ? [((i % 6) - 2.5) * 0.5, -1.05 - Math.floor(i / 6) * 0.55, 0] : [2.2 + (i % 3) * 0.95, 1.35 - Math.floor(i / 3) * 0.9, 0]));
    return {
      paint: (p) => { base(p); many.forEach((c, i) => glyph(p, f, 'page', c, f.tall ? 0.27 : 0.4, i === 4 || i === 7 ? f.c.ember : f.c.quiet)); [0, 1].forEach((i) => p.sheet(row(i + 1), W(f) * k * 0.8, 0.42, 40, 7, 2.8, f.c.ember, 0.85)); },
      lines: [4, 7].map((i, q): Line => ({ a: many[i], b: row(q + 1), c: f.c.ember, w: 3, t: 0.4 + q * 0.4, d: 0.5, pulse: 0.5 })),
      spark: route([many[4], row(1), many[7], row(2)], 0.7, 0.2, 2), cam: { sway: 0.08 },
    };
  }
  if (v === 2) return {
    paint: (p) => { base(p); p.sheet(row(2), W(f) * k * 0.8, 0.26, 46, 7, 3, f.c.ember, 1); const n = p.share(0.2); for (let i = 0; i < n; i++) p.dot(wc[0] + (p.rand() - 0.5) * W(f) * k * 0.9, wc[1] + (p.rand() - 0.5) * H * k * 0.9, 0, 2.2, f.c.a, 0.2); },
    labels: [L('mv3', 'The whole story, in one line', [row(2)[0], row(2)[1] - 0.42, 0.2], 'good', 0.8)],
    lines: [1.35, -1.35].flatMap((y) => [-0.7, 0, 0.7].map((x): Line => ({ a: [wc[0] + x, wc[1] + y * k, 0], b: [wc[0] + x, row(2)[1] + Math.sign(y) * 0.28, 0], c: f.c.ember, w: 2.4, t: 0.2, d: 0.7 }))),
    spark: hover([row(2)[0], row(2)[1], 0.3], 0.05), cam: { sway: 0.08 },
  };
  const subs: V3[] = f.tall ? [[-1.05, -1.3, 0], [0, -1.3, 0], [1.05, -1.3, 0]] : [[2, 1.35, 0], [3.5, 0, 0], [2, -1.35, 0]];
  return {
    paint: (p) => { base(p); subs.forEach((c) => { win(p, f, c, f.tall ? 0.3 : 0.36); p.sheet(c, W(f) * 0.28, H * 0.28, 20, 24, 2.3, f.c.a, 0.6, 0.15); }); [0, 1, 2].forEach((i) => p.sheet(row(i + 0.6), W(f) * k * 0.75, 0.18, 40, 4, 2.8, f.c.good, 0.9)); },
    lines: subs.map((c, i): Line => ({ a: c, b: row(i + 0.6), c: f.c.good, w: 2.8, t: 0.7 + i * 0.3, d: 0.5, pulse: 0.5 })),
    labels: [L('mv4', 'Only the findings come back', [wc[0], wc[1] + 1.12 * k, 0.2], 'good', 1.6)],
    spark: route([wc, subs[1], row(1.6)], 0.8, 0.4, 1.5), cam: { sway: 0.08 },
  };
};
const clear: SceneFn = (f) => {
  const t = ['The rules', 'What we know so far', 'Two right pages', 'The question'];
  return {
    paint: (p) => { win(p, f); t.forEach((_, i) => p.sheet([0, 1.05 - i * 0.7, 0], W(f) * 0.9, 0.42, 52, 9, 2.6, i === 3 ? f.c.ember : f.c.a, i === 3 ? 0.85 : 0.4)); p.ring(O, 2.35, 260, 1.8, f.c.ember, 0.5); },
    labels: t.map((x, i) => L(`cr${i}`, x, [0, 1.05 - i * 0.7, 0.2], i === 3 ? 'ask' : 'big', 0.1 + i * 0.2)),
    spark: (x) => [Math.cos(x * 0.8) * 2.35, Math.sin(x * 0.8) * 2.35, 0],
    cam: { sway: 0.1 },
  };
};

/* ---------- 13. Rewind ---------- */

const stages = [['cut', 'Cut'], ['cloud', 'Search'], ['rank', 'Rank'], ['window', 'Window'], ['mind', 'Answer']] as const;
const stagePos = (f: Frame) => stages.map((_, i) => flow(f, -0.86 + i * 0.43, f.tall ? -0.55 : 0));
const under = (f: Frame, c: V3, d = 1): V3 => (f.tall ? [f.hx * 0.38, c[1], 0.1] : [c[0], c[1] - 0.8 * d, 0]);
const rail5 = (f: Frame, c: string, from = 0, step = 0, pulse = 0): Line[] => { const s = stagePos(f); return s.slice(1).map((b, i) => ({ a: f.tall ? [s[i][0], s[i][1] - 0.42, 0] : [s[i][0] + 0.52, s[i][1], 0], b: f.tall ? [b[0], b[1] + 0.42, 0] : [b[0] - 0.52, b[1], 0], c, w: 2.4, alpha: 0.9, t: from + i * step, d: 0.35, pulse })); };
const wrong: SceneFn = (f) => {
  const s = stagePos(f);
  return {
    paint: (p) => s.forEach((c, i) => glyph(p, f, stages[i][0], c, 0.46, i === 4 ? f.c.bad : f.c.a)),
    labels: [...s.map((c, i) => (f.tall && i === 4 ? L('st4', 'The harbour master did', under(f, c), 'bad', 0.7) : L(`st${i}`, stages[i][1], under(f, c), 'word', i * 0.06))), ...(f.tall ? [] : [L('bad', 'The harbour master fixed it.', [0, 1.5, 0], 'bad', 0.7)])],
    lines: rail5(f, f.c.quiet),
    spark: hover([s[4][0], s[4][1] + 0.1, 0.5], 0.08),
    cam: { sway: 0.05 },
  };
};
const back: SceneFn = (f) => {
  const s = stagePos(f), rs = [...s].reverse();
  const say = ['Never saw her name', 'Mira was missing', 'Best of a bad lot', 'Wrong page inside', 'Trusted its pages'];
  return {
    paint: (p) => s.forEach((c, i) => glyph(p, f, stages[i][0], c, 0.46, i === 0 ? f.c.bad : f.c.a)),
    labels: s.map((c, i) => L(`st${i}`, say[i], under(f, c, !f.tall && i % 2 ? 1.5 : 1), i === 0 ? 'bad' : 'page', 0.3 + (4 - i) * 0.95)),
    lines: rs.slice(1).map((b, i): Line => ({ a: f.tall ? [rs[i][0], rs[i][1] + 0.42, 0] : [rs[i][0] - 0.52, rs[i][1], 0], b: f.tall ? [b[0], b[1] - 0.42, 0] : [b[0] + 0.52, b[1], 0], c: f.c.ember, w: 3, t: 0.4 + i * 0.95, d: 0.6 })),
    spark: route(rs.map((c): V3 => [c[0], c[1] + 0.1, 0.5]), 0.62, 0.33, 6),
    cam: { sway: 0.05 },
  };
};
const found: SceneFn = (f) => {
  const a: V3 = f.tall ? [0, 0.62, 0] : [-1.95, 0.1, 0], b: V3 = f.tall ? [0, -0.75, 0] : [1.95, -0.1, 0];
  return {
    paint: (p) => { p.page([a[0], a[1], -0.1], 2.4, 1, 5, 2.2, f.c.a, 0.22); p.page([b[0], b[1], -0.1], 2.4, 1, 5, 2.2, f.c.a, 0.22); },
    labels: [L('f1', 'Mira Voss reached the tower.', a, 'page', 0), L('f2', 'She repaired it by dawn.', b, 'page', 0.1), L('f3', 'She?', [b[0] - 0.4, b[1] - 0.68, 0.2], 'bad', 1.1)],
    lines: [{ a: f.tall ? [-1.6, -0.06, 0] : [0, 1.7, 0], b: f.tall ? [1.6, -0.06, 0] : [0, -1.7, 0], c: f.c.bad, w: 5, t: 0.3, d: 0.45 }],
    spark: hover([0, f.tall ? -0.06 : 0, 0.3], 0.12),
    cam: { sway: 0.08 },
  };
};
const heal: SceneFn = (f) => {
  const s = stagePos(f);
  return {
    paint: (p) => s.forEach((c, i) => glyph(p, f, stages[i][0], c, 0.46, f.c.good)),
    labels: [...s.map((c, i) => (f.tall && i === 4 ? L('st4', 'Mira Voss, at dawn', under(f, c), 'good', 2.7) : L(`st${i}`, stages[i][1], under(f, c), 'word', 0))), ...(f.tall ? [] : [L('ok', 'Mira Voss fixed it, at dawn.', [0, 1.5, 0], 'good', 2.7)])],
    lines: rail5(f, f.c.good, 0.4, 0.5, 0.5),
    spark: route(s.map((c): V3 => [c[0], c[1] + 0.1, 0.5]), 0.45, 0.08, 5),
    cam: { sway: 0.05 },
  };
};

/* ---------- 14. Daylight ---------- */

const answer: SceneFn = (f) => {
  const base: V3 = f.tall ? [1.35, -1.35, -3.5] : [3, -1.35, -1], h = f.tall ? 2.6 : 3.5;
  const x = f.tall ? -0.25 : -1.5;
  return {
    paint: (p) => { sea(p, f, 0.52, -1.35, 0.75); tower(p, f, base, h, 0.27); },
    labels: [L('q', 'Who fixed the light?', [x, 1.85, 0], 'ask', 0.2), L('mira', 'Mira Voss repaired the lamp at dawn.', [x, 0.75, 0], 'page', 0.8), L('a', 'Mira Voss, at dawn.', [x, -0.4, 0], 'good', 1.6), L('src', 'Source, the harbour log', [x, -0.86, 0], 'tag', 2)],
    lines: [{ a: [x, 1.6, 0], b: [x, 1.12, 0], c: f.c.ember, w: 2.6, t: 0.5, d: 0.3 }, { a: [x, 0.4, 0], b: [x, -0.18, 0], c: f.c.good, w: 2.6, t: 1.2, d: 0.3 }],
    spark: route([[x, 1.6, 0.2], [x, 1.1, 0.2], [x, -0.15, 0.2], [base[0], base[1] + h * 0.865, base[2]]], 0.7, 0.2, 9),
    cam: { sway: 0.05, pitch: 0.05 },
  };
};
const end: SceneFn = (f) => {
  const base: V3 = [0, -1.35, -5], h = 3.4;
  return {
    paint: (p) => { sea(p, f, 0.6, -1.35, 0.75); tower(p, f, base, h, 0.22); for (let k = 0; k < p.share(0.08); k++) p.dot((p.rand() - 0.5) * 16, 0.6 + p.rand() * 2.4, -6 - p.rand() * 6, 3, '#ffffff', 0.7, FX.twinkle); },
    spark: () => [base[0], base[1] + h * 0.865, base[2]],
    cam: { pitch: 0.16, sway: 0.09, dist: 1.05 },
  };
};

export const sceneB: Record<string, SceneFn> = { blur, exact, fuse, net, side, keep, ask, gap, link, walk, step, door, forest, towns: townsS, climb, price, rail, tools, loop, judge, clutter, moves, clear, wrong, back, found, heal, answer, end };
