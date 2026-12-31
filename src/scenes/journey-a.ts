import { FX } from '../engine/paint';
import type { Frame, Label, Line, SceneFn, V3 } from '../engine/types';
import { L, at, card, chain, flow, hover, mind, route, sea, tower } from './kit';
import { index } from './world';

/* ---------- 1. The light ---------- */

const shore = (f: Frame): { base: V3; h: number } => (f.tall ? { base: [0, -1.35, -1], h: 2.9 } : { base: [2.2, -1.35, -1], h: 3.5 });

const hero: SceneFn = (f) => {
  const { base, h } = shore(f);
  const lamp: V3 = [base[0], base[1] + h * 0.865, base[2]];
  return {
    paint: (p) => { sea(p, f, 0.56); tower(p, f, base, h, 0.27); },
    spark: () => lamp,
    beam: { at: lamp, on: 1, sweep: 0.85, angle: f.tall ? 1.9 : 2.5 },
    cam: { pitch: 0.05, sway: 0.05 },
  };
};

const seaPages = ['Ferry times', 'Bread prices', 'Harbour log', 'Storm report', 'Tide table'];
const beam: SceneFn = (f) => {
  const { base, h } = shore(f);
  const lamp: V3 = [base[0], base[1] + h * 0.865, base[2]];
  const spots: V3[] = f.tall ? [[-1.1, -0.95, 3], [0.95, -0.8, 1], [-0.75, -0.1, -5], [1.6, 0.1, -7], [-2.6, 0.25, -9]] : [[-3.4, -1, 2], [-1.2, -0.9, 3], [-4.6, -0.35, -3], [-1.4, -0.45, -3], [-7, 0.1, -8]];
  return {
    paint: (p) => { sea(p, f, 0.56); tower(p, f, base, h, 0.27); },
    labels: spots.map((s, i) => L(`sea${i}`, seaPages[i], s, 'dim', 0.3 + i * 0.15)),
    spark: () => lamp,
    beam: { at: lamp, on: 1, sweep: 1.1, angle: f.tall ? 1.9 : 2.5 },
    cam: { pitch: 0.12, sway: 0.05, dist: 1.02 },
  };
};

const aim: SceneFn = (f) => {
  const { base, h } = shore(f);
  const lamp: V3 = [base[0], base[1] + h * 0.865, base[2]];
  const page: V3 = f.tall ? [-0.85, -0.7, 2.2] : [-2.7, -0.7, 1.8];
  const ang = Math.atan2(page[2] - lamp[2], page[0] - lamp[0]);
  return {
    paint: (p) => { sea(p, f, 0.56); tower(p, f, base, h, 0.27); },
    labels: [L('sea2', 'The right page', page, 'good', 0.4)],
    lines: [{ a: lamp, b: page, c: f.c.ember, w: 1.4, alpha: 0.5, d: 1, pulse: 0.5 }],
    spark: route([lamp, [page[0], page[1] + 0.35, page[2]]], 1.4, 0.2, 5),
    beam: { at: lamp, on: 1.15, sweep: 0.015, angle: ang, slope: (page[1] - lamp[1]) / Math.hypot(page[0] - lamp[0], page[2] - lamp[2]) },
    cam: { pitch: 0.09, sway: 0.04, dist: 0.95 },
  };
};

/* ---------- 2. A frozen mind ---------- */

const O: V3 = [0, 0, 0];

const train: SceneFn = (f) => ({
  paint: (p) => {
    mind(p, f, O, 0.95, { share: 0.2 });
    const n = p.share(0.5);
    for (let k = 0; k < n; k++) {
      const a = p.rand() * 6.283, b = Math.acos(2 * p.rand() - 1), r = 3 + p.rand() * 3.2;
      p.dot(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r * 0.7, Math.sin(b) * Math.sin(a) * r * 0.7, 2.4, p.rand() > 0.7 ? f.c.b : f.c.a, 0.75, FX.inward);
    }
  },
  labels: ['Books', 'News', 'Code', 'Letters', 'Maps', 'Songs'].map((t, i) => {
    const a = (i / 6) * 6.283 + 0.5;
    return L(`src${i}`, t, [Math.cos(a) * f.hx * 0.82, Math.sin(a) * f.hy * 0.78, 0], 'word', 0.2 + i * 0.1);
  }),
  cam: { sway: 0.14 },
});

const freeze: SceneFn = (f) => {
  const c = flow(f, f.tall ? -0.5 : -0.42), r = f.tall ? 0.78 : 0.95;
  return {
    paint: (p) => {
      mind(p, f, c, r, { share: 0.24, frozen: true });
      p.ring(c, r * 1.18, 150, 2.2, f.c.b, 0.9, 1.2);
      p.ring(c, r * 1.18, 150, 2.2, f.c.b, 0.9, 0.2);
      const n = p.share(0.34), w = flow(f, f.tall ? 0.78 : 0.55);
      for (let k = 0; k < n; k++) p.dot(w[0] + p.gauss() * (f.tall ? 0.5 : 0.8), w[1] - (f.tall ? 0 : 0.6) + p.gauss() * (f.tall ? 0.24 : 0.42), w[2] + p.gauss() * 0.5, 2.5, p.rand() > 0.6 ? f.c.ember : f.c.b, 0.85, FX.rise);
    },
    labels: [L('mind', 'Stopped learning', [c[0], c[1] - r - 0.35, 0], 'tag', 0.3), L('today', 'Still happening', f.tall ? [0, -2.15, 0] : [flow(f, 0.55)[0], -1.3, 0], 'tag', 0.6)],
    cam: { sway: 0.1 },
  };
};

const guess: SceneFn = (f) => {
  const c = O, q = f.tall ? at(f, 0, 0.86) : at(f, -0.72, 0.15), a = f.tall ? at(f, 0, -0.82) : at(f, 0.7, 0.05);
  return {
    paint: (p) => mind(p, f, c, 1, { share: 0.26, frozen: true }),
    labels: [L('q', 'Who fixed the light last night?', q, 'ask', 0.1), L('a', 'The harbour master, for sure.', a, 'bad', 1.9)],
    lines: [
      { a: [q[0] + (f.tall ? 0 : 0.9), q[1] - (f.tall ? 0.35 : 0), 0], b: [f.tall ? 0 : -1, f.tall ? 1 : 0, 0], c: f.c.ember, d: 0.6, t: 0.2 },
      { a: [f.tall ? 0 : 1, f.tall ? -1 : 0, 0], b: [a[0] - (f.tall ? 0 : 0.9), a[1] + (f.tall ? 0.35 : 0), 0], c: f.c.bad, d: 0.5, t: 1.4 },
    ],
    spark: route([q, O, [0.5, 0.4, 0], [-0.4, -0.3, 0.3], [0.3, -0.5, 0], a], 0.42, 0.02, 4),
    cam: { sway: 0.08 },
  };
};

const hand: SceneFn = (f) => {
  const c = flow(f, f.tall ? 0.12 : 0.1), pg = f.tall ? at(f, 0, 0.62) : at(f, -0.66, 0.1), a = f.tall ? at(f, 0, -0.9) : at(f, 0.8, 0.1);
  const r = f.tall ? 0.8 : 1;
  return {
    paint: (p) => {
      mind(p, f, c, r, { share: 0.24, lit: true });
      card(p, f, pg, f.tall ? 2.1 : 2.3, 1.1, 0.35);
    },
    labels: [
      L('q', 'Who fixed the light last night?', f.tall ? at(f, 0, 1) : at(f, -0.66, 0.72), 'ask', 0.1),
      L('mira', 'Mira Voss repaired the lamp at dawn.', pg, 'page', 0.4),
      L('a', 'Mira Voss.', a, 'good', 2.2),
    ],
    lines: [
      { a: pg, b: c, c: f.c.ember, w: 2.4, d: 0.7, t: 0.8, pulse: 0.6 },
      { a: c, b: a, c: f.c.good, w: 2.4, d: 0.5, t: 1.8 },
    ],
    spark: route([f.tall ? at(f, 0, 0.9) : at(f, -0.66, 0.6), pg, c, a], 0.65, 0.12, 5),
    cam: { sway: 0.06 },
  };
};

/* ---------- 3. One small window ---------- */

const winW = (f: Frame) => (f.tall ? f.hx * 1.7 : 3.4);
const frame: SceneFn = (f) => {
  const w = winW(f), h = 3.7;
  const parts = ['Rules', 'Tools', 'History', 'Pages', 'Your question'];
  const frac = [0.13, 0.14, 0.27, 0.3, 0.12];
  let y = h / 2 - 0.08;
  const rows = parts.map((t, i) => {
    const hh = frac[i] * h;
    const c: V3 = [0, y - hh / 2, 0];
    y -= hh + 0.03;
    return { t, c, hh };
  });
  return {
    paint: (p) => {
      for (const z of [0, -0.12]) p.outline([0, 0, z], w + 0.3, h + 0.3, 420, 2.4, f.c.b, 0.9);
      const share = p.share(0.5);
      rows.forEach((r, i) => {
        const n = share * frac[i];
        const cols = Math.round(Math.sqrt((n * w) / r.hh));
        p.sheet(r.c, w - 0.1, r.hh - 0.12, cols, Math.max(2, Math.round(n / cols)), 2.7, i === 4 ? f.c.ember : i % 2 ? f.c.a : f.c.b, i === 4 ? 0.95 : 0.42, 0.12);
      });
    },
    labels: rows.map((r, i) => L(`w${i}`, r.t, [r.c[0], r.c[1], 0.1], i === 4 ? 'ask' : 'big', 0.3 + i * 0.22)),
    cam: { yaw: -0.32, pitch: 0.05, sway: 0.12 },
  };
};

const pagesIn = [3, 30, 300];
const fade: SceneFn = (f, v) => {
  const N = pagesIn[v];
  const depth = [0, 0.62, 0.9][v];
  const bright = (u: number) => 1 - depth * Math.pow(Math.sin(u * Math.PI), 0.55);
  const spots: V3[] = [];
  const cols = v === 0 ? 3 : v === 1 ? (f.tall ? 5 : 10) : f.tall ? 12 : 25;
  const rows = N / cols;
  const W = f.hx * 1.8, H = v === 0 ? 1.4 : v === 1 ? (f.tall ? 3.6 : 2.4) : f.tall ? 4.2 : 2.9;
  for (let i = 0; i < N; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    spots.push([((c + 0.5) / cols - 0.5) * W, H / 2 - ((r + 0.5) / rows) * H, 0]);
  }
  const mid = Math.floor(rows / 2) * cols + Math.floor(cols / 2);
  const cw = (W / cols) * 0.8, ch = (H / rows) * 0.76;
  return {
    paint: (p) => {
      const each = Math.max(12, Math.floor(p.share(0.8) / N));
      const cc = Math.max(3, Math.round(Math.sqrt((each * cw) / ch)));
      const rr = Math.max(3, Math.round(each / cc));
      spots.forEach((s, i) => {
        const b = bright(N === 1 ? 0 : i / (N - 1));
        p.sheet(s, cw, ch, cc, rr, v === 2 ? 2.2 : 2.9, i === mid ? f.c.ember : b > 0.72 ? f.c.b : f.c.a, i === mid ? Math.max(0.3, b) : b * 0.8, 0.1);
      });
    },
    labels: [L('needle', v === 2 ? 'The answer is in here' : 'The answer', [spots[mid][0], spots[mid][1] - ch / 2 - (v === 0 ? 0.3 : 0.24), 0.2], v === 2 ? 'bad' : 'ask', 0.8)],
    spark: v === 0 ? hover(spots[mid], 0.05) : (t) => [Math.sin(t * 0.9) * W * 0.42, Math.sin(t * 1.7) * H * 0.4, 0.3],
    cam: { sway: 0.07, yaw: v === 2 ? 0.12 : 0 },
  };
};

const less: SceneFn = (f) => {
  const w = f.tall ? 1.9 : 2.6, h = f.tall ? 2.5 : 2.6;
  const ys = [0.72, 0, -0.72];
  return {
    paint: (p) => {
      p.outline([0, 0, 0], w + 0.3, h + 0.3, 420, 2.5, f.c.b, 0.95);
      const n = p.share(0.42);
      for (let k = 0; k < n; k++) {
        const a = p.rand() * 6.283, r = 1.9 + p.rand() * 3.2;
        p.dot(Math.cos(a) * r * (f.tall ? 0.8 : 1.15), Math.sin(a) * r * (f.tall ? 0.95 : 0.7), -0.8 - p.rand() * 2, 2.6, f.c.a, 0.32, FX.orbit);
      }
      ys.forEach((y) => p.sheet([0, y, 0], w - 0.1, 0.54, 60, 10, 2.5, f.c.b, 0.22, 0.2));
    },
    labels: ['The lamp broke in the storm.', 'Mira Voss repaired it at dawn.', 'Part KP-7 was fitted.'].map((t, i) => L(`p${i}`, t, [0, ys[i], 0.1], 'page', 0.3 + i * 0.25)),
    spark: hover([0, ys[1] + 0.02, 0.3], 0.03),
    cam: { sway: 0.1 },
  };
};

/* ---------- 4. Cut the book ---------- */

const grid = (f: Frame) => (f.tall ? { c: 3, r: 5, W: f.hx * 1.7, H: 4.4 } : { c: 6, r: 3, W: 7.6, H: 3.7 });
const slice: SceneFn = (f) => {
  const g = grid(f);
  const cells: V3[] = [];
  for (let r = 0; r < g.r; r++) for (let c = 0; c < g.c; c++) cells.push([((c + 0.5) / g.c - 0.5) * g.W, (0.5 - (r + 0.5) / g.r) * g.H, Math.sin(c * 2.1 + r * 1.7) * 0.12]);
  const w = (g.W / g.c) * 0.76, h = (g.H / g.r) * 0.72;
  return {
    paint: (p) => {
      cells.forEach((c) => { p.outline(c, w + 0.1, h + 0.12, 90, 1.7, f.c.a, 0.6); p.page(c, w - 0.1, h - 0.06, 6, 2.3, f.c.b, 0.85); });
    },
    lines: [
      ...Array.from({ length: g.c - 1 }, (_, i): Line => { const x = ((i + 1) / g.c - 0.5) * g.W; return { a: [x, g.H / 2 + 0.25, 0], b: [x, -g.H / 2 - 0.25, 0], c: f.c.ember, w: 1.3, alpha: 0.7, t: 0.1 + i * 0.12, d: 0.4 }; }),
      ...Array.from({ length: g.r - 1 }, (_, i): Line => { const y = ((i + 1) / g.r - 0.5) * g.H; return { a: [-g.W / 2 - 0.25, y, 0], b: [g.W / 2 + 0.25, y, 0], c: f.c.ember, w: 1.3, alpha: 0.7, t: 0.7 + i * 0.12, d: 0.4 }; }),
    ],
    cam: { yaw: 0.2, pitch: 0.08, sway: 0.1 },
  };
};

const size: SceneFn = (f, v) => {
  const sets = [
    ['The storm', 'broke the', 'lamp. Mira', 'Voss rowed', 'out. She', 'repaired it', 'by dawn.'],
    ['The storm broke the lamp.', 'Mira Voss rowed out and repaired it by dawn.', 'The ferry was cancelled.'],
    ['The storm broke the lamp. Bread rose to two coins. Mira Voss rowed out and repaired it by dawn. The ferry was cancelled. A cat had kittens. The choir met on Sunday. Tides were high.'],
  ][v];
  const pos: V3[] = v === 0
    ? sets.map((_, i) => (f.tall ? at(f, i % 2 ? 0.48 : -0.48, 0.88 - i * 0.29) : at(f, -0.78 + i * 0.26, i % 2 ? -0.32 : 0.32)))
    : v === 1 ? sets.map((_, i) => (f.tall ? at(f, 0, 0.68 - i * 0.66) : at(f, -0.66 + i * 0.66, 0))) : [O];
  const good = v === 1 ? 1 : -1;
  return {
    paint: (p) => {
      const n = p.share(0.5) / sets.length;
      pos.forEach((c, i) => p.cloud(c, v === 2 ? 1.25 : v === 1 ? 0.42 : 0.13, v === 2 ? 0.95 : v === 1 ? 0.34 : 0.13, 0.35, n, 2.6, i === good ? f.c.good : v === 2 ? f.c.quiet : f.c.a, v === 1 ? (i === good ? 0.9 : 0.4) : 0.5));
    },
    labels: sets.map((t, i) => L(`s${v}${i}`, t, pos[i], 'page', 0.15 + i * 0.08)),
    spark: v === 1 ? hover([pos[1][0], pos[1][1] + 0.62, 0.2], 0.05) : hover(at(f, 0, v === 2 ? 0.8 : 0.02), 0.25),
    cam: { sway: 0.08 },
  };
};

const orphan: SceneFn = (f) => ({
  paint: (p) => {
    card(p, f, O, f.tall ? 2.4 : 3, 1.1, 0.7);
    p.cloud(O, 1.6, 1.1, 0.8, p.share(0.25), 2.4, f.c.quiet, 0.3);
  },
  labels: [
    L('frag', 'She repaired it by dawn.', O, 'page', 0.1),
    L('who', 'Who is she?', f.tall ? at(f, -0.45, 0.62) : [-1.7, 1.45, 0.4], 'bad', 0.8),
    L('what', 'What is it?', f.tall ? at(f, 0.45, -0.58) : [1.7, -1.35, 0.4], 'bad', 1.2),
  ],
  lines: [
    { a: f.tall ? at(f, -0.42, 0.52) : [-1.6, 1.25, 0.3], b: [-0.55, 0.2, 0], c: f.c.bad, t: 0.7, d: 0.4 },
    { a: f.tall ? at(f, 0.42, -0.48) : [1.6, -1.15, 0.3], b: [0.35, -0.2, 0], c: f.c.bad, t: 1.1, d: 0.4 },
  ],
  cam: { sway: 0.1 },
});

const pin: SceneFn = (f) => ({
  paint: (p) => {
    card(p, f, O, f.tall ? 2.4 : 3, 1.1, 0.8, f.c.good);
    p.cloud(O, 0.9, 0.5, 0.4, p.share(0.25), 2.4, f.c.good, 0.35);
  },
  labels: [
    L('frag', 'She repaired it by dawn.', O, 'page', 0),
    L('note', 'About Mira Voss and the lighthouse lamp', [0, 0.95, 0.1], 'good', 0.6),
  ],
  lines: [{ a: [0, 0.72, 0], b: [0, 0.3, 0], c: f.c.good, w: 2.4, t: 0.9, d: 0.3 }],
  spark: route([at(f, 0.8, 0.9), [0, 0.95, 0.2], [0, 0.35, 0.2]], 0.7, 0.2, 6),
  cam: { sway: 0.1 },
});

/* ---------- 5. Meaning has a place ---------- */

const numbers: SceneFn = (f) => {
  const pg = f.tall ? at(f, 0, 0.72) : at(f, -0.7, 0.05), pt = f.tall ? at(f, 0.2, -0.62) : at(f, 0.62, 0.15);
  const nums = ['0.21', '-0.70', '0.88'];
  const ns: V3[] = nums.map((_, i) => (f.tall ? at(f, -0.62 + i * 0.62, 0.1) : [-0.55 + i * 0.12, 0.75 - i * 0.7, 0]));
  const ax = f.tall ? 0.95 : 1.4;
  const o: V3 = [pt[0] - ax * 0.4, pt[1] - ax * 0.55, 0];
  return {
    paint: (p) => {
      p.cloud(pt, 0.05, 0.05, 0.05, 160, 3.4, f.c.ember, 0.9);
      p.cloud([o[0] + ax * 0.5, o[1] + ax * 0.5, 0], 0.7, 0.55, 0.7, p.share(0.12), 2.6, f.c.a, 0.5);
      p.page(pg, f.tall ? 2.2 : 2, 0.9, 6, 2.1, f.c.a, 0.25);
    },
    labels: [L('mira', 'Mira Voss repaired the lamp.', pg, 'page', 0), ...nums.map((n, i) => L(`n${i}`, n, ns[i], 'token', 0.7 + i * 0.2))],
    lines: [
      ...ns.map((n, i): Line => ({ a: [pg[0] + (f.tall ? 0 : 0.7), pg[1] - (f.tall ? 0.3 : 0), 0], b: n, c: f.c.a, w: 1.4, t: 0.4 + i * 0.12, d: 0.4 })),
      ...ns.map((n, i): Line => ({ a: n, b: pt, c: f.c.ember, w: 1.6, t: 1.3 + i * 0.12, d: 0.5, pulse: 0.4 })),
      ...([[1, 0, 0], [0, 1, 0], [-0.5, -0.35, 0.9]] as V3[]).map((d, i): Line => ({ a: o, b: [o[0] + d[0] * ax * 1.3, o[1] + d[1] * ax * 1.3, d[2] * ax], c: f.c.b, w: 1.2, alpha: 0.6, t: 0.2 + i * 0.1, d: 0.6 })),
    ],
    spark: route([pg, ns[1], pt], 0.8, 0.25, 6),
    cam: { sway: 0.1, yaw: -0.12 },
  };
};

const groups = (f: Frame) => {
  const k = f.tall ? 0.6 : 1, y = f.tall ? 1 : 0.86;
  return [
    { c: [-2.05 * k * (f.tall ? 0.72 : 1.25), 1.1 * y * (f.tall ? 1.25 : 1), 0.5] as V3, words: ['lamp', 'lantern', 'light'], col: 'ember' as const },
    { c: [2.05 * k * (f.tall ? 0.72 : 1.25), 0.95 * y * (f.tall ? 0.7 : 1), -0.9] as V3, words: ['ferry', 'boat', 'ship'], col: 'a' as const },
    { c: [-2 * k * (f.tall ? 0.65 : 1.05), -1.05 * y * (f.tall ? 0.72 : 1), -0.7] as V3, words: ['bread', 'oven', 'flour'], col: 'b' as const },
    { c: [2 * k * (f.tall ? 0.68 : 1.05), -1.1 * y * (f.tall ? 1.42 : 1), 0.7] as V3, words: ['storm', 'gale', 'rain'], col: 'good' as const },
  ];
};
const spreadW = (f: Frame, i: number): V3 => (f.tall ? ([[-0.28, 0.42, 0], [0.32, 0, 0.3], [-0.2, -0.4, -0.2]] as V3[])[i] : ([[-0.62, 0.42, 0.2], [0.58, 0.05, 0.5], [-0.3, -0.45, -0.4]] as V3[])[i]);

const near: SceneFn = (f) => ({
  paint: (p) => groups(f).forEach((g) => p.cloud(g.c, f.tall ? 0.34 : 0.55, f.tall ? 0.36 : 0.42, 0.5, p.share(0.15), 2.8, f.c[g.col], 0.75)),
  labels: groups(f).flatMap((g, i) => g.words.map((w, j) => { const s = spreadW(f, j); return L(`g${i}${j}`, w, [g.c[0] + s[0], g.c[1] + s[1], g.c[2] + s[2]], 'word', 0.1 + i * 0.15 + j * 0.08); })),
  cam: { sway: 0.28, pitch: 0.08 },
});

const drops = [
  { g: 0, pages: ['Mira repaired the lamp.', 'The beam is back.', 'New glass was fitted.'] },
  { g: 1, pages: ['The boat leaves at nine.', 'Crossings stop in fog.', 'Two sailings on Sunday.'] },
  { g: 2, pages: ['The oven is lit at five.', 'Loaves cost two coins.', 'Flour arrives Mondays.'] },
];
const drop: SceneFn = (f, v) => {
  const gs = groups(f), g = gs[drops[v].g];
  const from: V3 = f.tall ? at(f, 0, 0.04) : [0, 0.1, 1.6];
  // The camera leans in, so the chosen group comes to the middle.
  const m: V3 = f.tall ? [g.c[0] * 0.25, g.c[1] * 0.55, 0.6] : [g.c[0] * 0.45, g.c[1] * 0.4, 0.8];
  const shift: V3 = [m[0] - g.c[0], m[1] - g.c[1], m[2] - g.c[2]];
  const ps: V3[] = f.tall ? [[m[0] - 0.1, m[1] + 0.85, 0.7], [m[0] + 0.25, m[1] - 0.6, 0.9], [m[0] - 0.3, m[1] - 1.15, 0.5]] : [[m[0] - 1.35, m[1] + 0.85, 0.7], [m[0] + 1.45, m[1] + 0.35, 1], [m[0] - 0.7, m[1] - 0.95, 0.5]];
  const inward = f.tall ? 0.35 : 0;
  void shift;
  return {
    paint: (p) => gs.forEach((x) => { const on = x === g; p.cloud(on ? m : [x.c[0] * 1.25, x.c[1] * 1.15, x.c[2] - 1.5], on ? 0.6 : 0.45, on ? 0.5 : 0.4, 0.5, p.share(0.15), 2.8, f.c[x.col], on ? 0.9 : 0.3); }),
    labels: ps.map((q, i) => L(`d${v}${i}`, drops[v].pages[i], [q[0] * (1 - inward), q[1], q[2]], 'page', 1 + i * 0.2)),
    lines: ps.map((q, i): Line => ({ a: m, b: [q[0] * (1 - inward), q[1], q[2]], c: f.c.ember, w: 2, t: 0.8 + i * 0.2, d: 0.4, pulse: 0.5 })),
    spark: route([from, m], 0.8, 0, 9),
    cam: { sway: 0.14, pitch: 0.05 },
  };
};

const close: SceneFn = (f) => {
  const a = f.tall ? at(f, 0, 0.62) : at(f, -0.42, 0.42), b = f.tall ? at(f, 0, -0.52) : at(f, 0.42, -0.36);
  const p1: V3 = [-0.17, 0.09, 0], p2: V3 = [0.17, -0.07, 0];
  return {
    paint: (p) => { p.cloud(O, 1.5, 1.1, 1, p.share(0.22), 2.4, f.c.quiet, 0.35); p.orb(p1, 0.11, f.c.good); p.orb(p2, 0.11, f.c.bad); },
    labels: [L('yes', 'The lamp was repaired.', a, 'good', 0.3), L('no', 'The lamp was never repaired.', b, 'bad', 0.7), L('same', 'Almost the same spot', f.tall ? at(f, 0, 0.27) : [0, -0.52, 0], 'tag', 1.2)],
    lines: [{ a, b: p1, c: f.c.good, t: 0.3, d: 0.5 }, { a: b, b: p2, c: f.c.bad, t: 0.7, d: 0.5 }],
    cam: { sway: 0.16 },
  };
};

/* ---------- 6. Find it fast ---------- */

const plane = (f: Frame, x: number, z: number, y: number): V3 => [x * f.hx * (f.tall ? 0.95 : 0.72), y, z * (f.tall ? 1.7 : 2.2)];
const flat = (f: Frame, x: number, y: number): V3 => [x * f.hx * 0.96, y * f.hy * 0.92, 0];

const brute: SceneFn = (f) => {
  const ix = index(), q = flat(f, ix.target[0], ix.target[1]);
  const sorted = ix.pts.map((s, i) => ({ s, i, d: Math.hypot(s[0] - ix.target[0], s[1] - ix.target[1]) })).sort((a, b) => b.d - a.d);
  return {
    paint: (p) => ix.pts.forEach((s, i) => { const c = flat(f, s[0], s[1]); p.dot(c[0], c[1], 0, i === ix.nearest ? 6 : 3.3, i === ix.nearest ? f.c.good : f.c.a, 0.9); }),
    lines: sorted.map((x, k): Line => ({ a: q, b: flat(f, x.s[0], x.s[1]), c: f.c.ember, w: 0.9, alpha: 0.16, t: 0.3 + (k / sorted.length) * 4.5, d: 0.15 })),
    labels: [L('count', `${ix.pts.length.toLocaleString('en-US')} points checked`, at(f, 0, 0.99), 'bad', 4.6)],
    spark: hover(q, 0.02),
    cam: { sway: 0.06 },
  };
};

const ys = [-1.6, 0.1, 1.75];
const roads = (f: Frame, dim: number): Line[] => {
  const ix = index();
  return [0, 1, 2].flatMap((l) => {
    const out: Line[] = [];
    ix.links[l].forEach((js, i) => js.forEach((j) => {
      if (j < i || (l === 0 && i % 2)) return;
      out.push({ a: plane(f, ix.pts[i][0], ix.pts[i][1], ys[l]), b: plane(f, ix.pts[j][0], ix.pts[j][1], ys[l]), c: l === 2 ? f.c.b : f.c.a, w: [0.8, 1.1, 1.8][l], alpha: [0.22, 0.42, 0.85][l] * dim, t: (2 - l) * 0.5, d: 0.6 });
    }));
    return out;
  });
};
const drawLayers = (f: Frame, p: import('../engine/paint').Paint, dim = 1) => {
  const ix = index();
  ix.layers.forEach((ids, l) => ids.forEach((i) => { const c = plane(f, ix.pts[i][0], ix.pts[i][1], ys[l]); p.dot(c[0], c[1], c[2], [2.7, 4.2, 6.5][l], l === 2 ? f.c.b : f.c.a, dim * [0.7, 0.9, 1][l]); }));
};
const layerTags = (f: Frame): Label[] => ['Streets', 'Roads', 'Highways'].map((t, l) => L(`lay${l}`, t, plane(f, f.tall ? -0.62 : -1.22, f.tall ? 1.05 : 0.6, ys[l] + (f.tall ? 0.22 : 0)), 'tag', 0.3 + (2 - l) * 0.4));

const layers: SceneFn = (f) => ({
  paint: (p) => drawLayers(f, p),
  lines: roads(f, 1),
  labels: layerTags(f),
  cam: { yaw: 0.35, pitch: 0.42, sway: 0.16, dist: f.tall ? 1.05 : 1 },
});

const hop: SceneFn = (f) => {
  const ix = index();
  const stops = ix.path.map((h) => plane(f, ix.pts[h.i][0], ix.pts[h.i][1], ys[h.layer]));
  const seg = 0.42, rest = 0.1;
  return {
    paint: (p) => { drawLayers(f, p, 0.55); const e = stops[stops.length - 1]; p.sphere(e, 0.09, 140, 3, f.c.good, 1); },
    lines: [...roads(f, 0.35), ...stops.slice(1).map((b, i): Line => ({ a: stops[i], b, c: f.c.ember, w: 3, t: 0.05 + i * (seg + rest), d: seg, pulse: 0.3 }))],
    labels: [...layerTags(f), L('count', `Only ${ix.checked} points checked`, at(f, 0, 1.02), 'good', 0.4 + stops.length * (seg + rest))],
    spark: route(stops, seg, rest, 60),
    cam: { yaw: 0.35, pitch: 0.42, sway: 0.12, dist: f.tall ? 1.05 : 1 },
  };
};

const filter: SceneFn = (f, v) => {
  const ix = index(), q = flat(f, ix.target[0] - 0.5, ix.target[1] + 0.5);
  const ok = (i: number) => (v === 0 ? true : v === 1 ? (i * 7) % 3 === 0 : (i * 13) % 5 === 0);
  const near3 = ix.pts.map((s, i) => ({ i, c: flat(f, s[0], s[1]) })).filter((x) => ok(x.i)).map((x) => ({ ...x, d: Math.hypot(x.c[0] - q[0], x.c[1] - q[1]) })).sort((a, b) => a.d - b.d).slice(0, 5);
  return {
    paint: (p) => ix.pts.forEach((s, i) => { const c = flat(f, s[0], s[1]); const y = ok(i); p.dot(c[0], c[1], y ? 0 : -1.2, y ? 4.4 : 2.4, y ? (v === 2 ? f.c.good : v === 1 ? f.c.b : (i * 7) % 3 === 0 ? f.c.b : (i * 13) % 5 === 0 ? f.c.good : f.c.a) : f.c.quiet, y ? 0.95 : 0.16); }),
    lines: near3.map((x, k): Line => ({ a: q, b: x.c, c: f.c.ember, w: 2, t: 0.5 + k * 0.12, d: 0.35, pulse: 0.5 })),
    labels: [L('m0', (near3[0].i * 7) % 3 === 0 ? '2026' : '2025', near3[0].c.map((n, k) => n + [0.1, 0.42, 0][k]) as V3, 'tag', 0.9), L('m1', v === 2 ? 'Yours' : 'Harbour log', near3[4].c.map((n, k) => n + [0.2, -0.38, 0][k]) as V3, 'tag', 1.1)],
    spark: hover(q, 0.03),
    cam: { sway: 0.1 },
  };
};

export const sceneA: Record<string, SceneFn> = { hero, beam, aim, train, freeze, guess, hand, frame, fade, less, slice, size, orphan, pin, numbers, near, drop, close, brute, layers, hop, filter };
