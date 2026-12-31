import type { Line, SceneFn, V3 } from '../engine/types';
import { L, at, card, flow, glyph, hover, mind, route } from './kit';
import { towns } from './world';

const O: V3 = [0, 0, 0];

const huge: SceneFn = (f, v) => {
  const w = f.hx * 1.85, h = f.tall ? 2.9 : 2.5;
  return {
    paint: (p) => {
      p.outline(O, w + 0.2, h + 0.2, 480, 2.6, f.c.b, 0.9);
      const c = Math.round(Math.sqrt((p.share(0.7) * w) / h));
      p.sheet(O, w, h, c, Math.round((c * h) / w), 2.7, f.c.a, (_, y) => (v ? 0.95 - 0.86 * Math.pow(Math.sin(y * 3.1416), 0.5) : 0.85), 0.06);
    },
    labels: v ? [L('m1', 'Read', [0, h * 0.42, 0.2], 'good', 0.5), L('m2', 'Skimmed', O, 'bad', 0.8), L('m3', 'Read', [0, -h * 0.42, 0.2], 'good', 1.1)] : [L('m1', 'A million words, all in', O, 'word', 0.3)],
    spark: hover([0, v ? 0.45 : h / 2 + 0.45, 0.3], 0.06),
    cam: { sway: 0.1 },
  };
};

const cure: SceneFn = (f, v) => {
  const pg = f.tall ? at(f, 0, 0.72) : flow(f, -0.66), a = f.tall ? at(f, 0, -0.82) : flow(f, 0.7);
  const c = v ? f.c.bad : f.c.good;
  return {
    paint: (p) => { mind(p, f, O, 0.85, { share: 0.24 }); card(p, f, pg, 2.4, 1, 0.5, c); },
    labels: [L('pg', v ? 'Harbour master mends nets.' : 'Mira repaired the lamp.', pg, 'page', 0.1), L('an', v ? 'The harbour master did it. See page 3.' : 'Mira Voss.', a, v ? 'bad' : 'good', 1.2), ...(v ? [L('wp', 'The wrong page', [pg[0], pg[1] + (f.tall ? 0.6 : 0.72), 0], 'tag', 0.4)] : [])],
    lines: [{ a: pg, b: O, c, w: 3, t: 0.3, d: 0.5, pulse: 0.5 }, { a: O, b: a, c, w: 3, t: 0.9, d: 0.4, pulse: 0.5 }],
    spark: route([pg, O, a], 0.6, 0.15, 4),
    cam: { sway: 0.08 },
  };
};

const old: SceneFn = (f, v) => {
  const base = -1.3;
  const x = f.tall ? 0.85 : 1.7, hs = v ? [2.75, 0.45] : [0.8, 2.75];
  const w = f.tall ? 0.95 : 1.3;
  return {
    paint: (p) => [0, 1].forEach((i) => { const c = 34, r = Math.round((c * hs[i]) / w); p.sheet([(i ? 1 : -1) * x, base + hs[i] / 2, 0], w, hs[i], c, Math.max(6, r), 2.8, i ? f.c.a : f.c.ember, 0.85, 0.05); }),
    labels: [L('b1', 'BM25, 1990s', [-x, base - 0.32, 0], 'word', 0), L('b2', 'Embeddings, 2020s', [x, base - 0.32, 0], 'word', 0), L('b3', v ? 'LIMIT test, not to scale' : 'What people expect', [0, 2.15, 0], 'tag', 0.4)],
    lines: [{ a: [-f.hx, base, 0], b: [f.hx, base, 0], c: f.c.b, w: 1.4, alpha: 0.6 }],
    spark: hover([v ? -x : x, base + 3.05, 0.2], 0.05),
    cam: { sway: 0.06 },
  };
};

const more: SceneFn = (f, v) => {
  const n = v ? 60 : 3;
  const ps = Array.from({ length: n }, (_, i): V3 => { if (!v) return f.tall ? [0, 1.1 - i * 1.1, 0] : [(i - 1) * 2.3, 0, 0]; const a = i * 2.4, q = Math.sqrt((i + 0.5) / n); return [Math.cos(a) * q * f.hx * 0.92, Math.sin(a) * q * f.hy * 0.86, Math.sin(i * 3) * 0.6]; });
  const it = v ? 31 : 1;
  return {
    paint: (p) => ps.forEach((c, i) => { const k = v ? 0.42 : f.tall ? 0.9 : 1.3; p.page(c, k, k * 0.7, v ? 4 : 6, 2.4, i === it ? f.c.ember : f.c.a, i === it ? 1 : 0.6); p.outline(c, k + 0.1, k * 0.7 + 0.14, v ? 40 : 110, 2, i === it ? f.c.ember : f.c.a, i === it ? 1 : 0.5); }),
    labels: [L('mo', v ? 'Still in here somewhere' : 'The one that matters', [ps[it][0], ps[it][1] - (v ? 0.35 : 0.72), 0.3], v ? 'bad' : 'good', 0.8)],
    spark: v ? (t) => { const a = ps[Math.floor(t / 0.35) % n]; return [a[0], a[1], a[2] + 0.2]; } : hover([ps[it][0], ps[it][1] + 0.68, 0.2], 0.05),
    cam: { sway: 0.14 },
  };
};

const similar: SceneFn = (f, v) => {
  const a: V3 = [-0.16, 0.1, 0], b: V3 = [0.2, -0.1, 0];
  const la = f.tall ? at(f, 0, 0.62) : at(f, -0.44, 0.5), lb = f.tall ? at(f, 0, -0.62) : at(f, 0.44, -0.5);
  return {
    paint: (p) => { p.cloud(O, 1.6, 1.2, 1, p.share(0.3), 2.5, f.c.quiet, 0.4); p.orb(a, 0.12, v ? f.c.bad : f.c.good); p.orb(b, 0.12, v ? f.c.good : f.c.a); },
    labels: [L('s1', v ? 'The lamp is safe. 2019' : 'Closest match', la, v ? 'bad' : 'good', 0.4), ...(v ? [L('s2', 'The lamp is not safe. 2026', lb, 'good', 0.8)] : [])],
    lines: [{ a: la, b: a, c: v ? f.c.bad : f.c.good, w: 2, t: 0.3 }, ...(v ? [{ a: lb, b, c: f.c.good, w: 2, t: 0.7 } as Line] : [])],
    spark: hover([-0.1, 0.3, 0.3], 0.05),
    cam: { sway: 0.18 },
  };
};

const order: SceneFn = (f, v) => {
  const n = 9, it = v ? 4 : 0;
  const ps = Array.from({ length: n }, (_, i) => flow(f, -0.88 + i * 0.22));
  const b = (i: number) => 1 - 0.88 * Math.pow(Math.sin((i / (n - 1)) * 3.1416), 0.7);
  return {
    paint: (p) => ps.forEach((c, i) => p.sheet(c, f.tall ? 1.9 : 0.72, f.tall ? 0.34 : 2, f.tall ? 48 : 20, f.tall ? 8 : 50, 2.8, i === it ? f.c.ember : f.c.a, i === it ? Math.max(0.3, b(i)) : b(i) * 0.7, 0.06)),
    labels: [L('o1', v ? 'Same page, missed' : 'Right page, first', f.tall ? [0, ps[it][1] + (v ? 0 : 0.42), 0.3] : [ps[it][0] + (v ? 0 : 0.3), 1.42, 0], v ? 'bad' : 'good', 0.8)],
    spark: hover([ps[it][0] - (f.tall ? 1.15 : 0), ps[it][1] - (f.tall ? 0 : 1.3), 0.3], 0.04),
    cam: { sway: 0.08 },
  };
};

const graphs: SceneFn = (f, v) => {
  const a = flow(f, -0.85, f.tall ? 0 : -0.3), b = flow(f, 0.85, f.tall ? 0 : -0.3);
  const t = towns(9, [[0, 0, 0]], 90, f.tall ? 1.5 : 2.1)[0];
  return {
    paint: (p) => { p.orb(a, 0.18, f.c.ember, 1, 60); p.orb(b, 0.18, f.c.good, 1, 60); t.nodes.forEach((n) => p.orb([n[0], n[1] + (v ? 0.5 : 0), n[2]], 0.055, f.c.a, v ? 0.35 : 0.95, 10)); },
    labels: [L('g1', 'Question', f.tall ? [a[0] - 0.95, a[1], 0] : [a[0], a[1] - 0.45, 0], 'word', 0), L('g2', 'Answer', f.tall ? [b[0] - 0.9, b[1], 0] : [b[0], b[1] - 0.45, 0], 'word', 0), ...(v ? [L('g3', 'One step was enough', f.tall ? [0, 0, 0.8] : [0, -1.3, 0.4], 'good', 0.8)] : [])],
    lines: [...t.links.map(([i, j]): Line => ({ a: [t.nodes[i][0], t.nodes[i][1] + (v ? 0.5 : 0), t.nodes[i][2]], b: [t.nodes[j][0], t.nodes[j][1] + (v ? 0.5 : 0), t.nodes[j][2]], c: f.c.a, w: 1.2, alpha: v ? 0.16 : 0.55 })), ...(v ? [{ a, b, c: f.c.good, w: 4.5, t: 0.4, d: 0.6, pulse: 0.6 } as Line] : [])],
    spark: v ? route([a, b], 0.9, 0.2, 1.5) : route([a, ...[60, 20, 5, 33, 12, 47].map((i) => t.nodes[i]), b], 0.45, 0.05, 1.5),
    cam: { sway: 0.14 },
  };
};

const agents: SceneFn = (f, v) => {
  const k = ['word', 'cloud', 'graph', 'page'] as const, n = ['Words', 'Meaning', 'Links', 'Read'];
  const ps = k.map((_, i): V3 => { const a = (i / 4) * 6.283 + 0.785; return [Math.cos(a) * (f.tall ? 1.05 : 1.75), Math.sin(a) * (f.tall ? 1.35 : 1.25) + 0.2, 0.2]; });
  return {
    paint: (p) => { if (v) { p.sphere(O, f.tall ? 1.95 : 2.2, p.share(0.16), 2, f.c.b, 0.5, { shell: 0.99 }); ps.forEach((c, i) => glyph(p, f, k[i], c, 0.5, f.c.ember)); } else mind(p, f, O, 1.5, { share: 0.45 }); },
    labels: v ? ps.map((c, i) => L(`ag${i}`, n[i], [c[0], c[1] - 0.6, 0.3], 'word', 0.5 + i * 0.12)) : [L('ag', 'Agent', [0, f.tall ? -2 : -1.9, 0], 'word', 0.2)],
    spark: v ? route([...ps, ps[0]], 0.6, 0.15, 0.1) : hover([0, 0, 1.5], 0.6),
    cam: { sway: 0.16 },
  };
};

const tune: SceneFn = (f, v) => {
  const m = flow(f, v ? (f.tall ? -0.55 : -0.4) : 0), pg = flow(f, f.tall ? 0.28 : 0.5);
  return {
    paint: (p) => { mind(p, f, m, v ? 0.85 : 1.15, { share: 0.3, frozen: true }); if (v) { p.page(pg, f.tall ? 1.8 : 2.2, 1.2, 6, 2.4, f.c.a, 0.4); card(p, f, pg, f.tall ? 2 : 2.4, 1.5, 0.9, f.c.good); } },
    labels: v ? [L('t1', 'Habits', [m[0] + (f.tall ? 1.3 : 0), m[1] - (f.tall ? 0 : 1.05), 0], 'word', 0.3), L('t2', 'Ferry leaves at ten.', pg, 'page', 0.5), L('t3', 'Edit any time', [pg[0], pg[1] - 1, 0], 'good', 0.9)] : [L('t1', 'Ferry leaves at nine.', [0, 0, 1.2], 'page', 0.2), L('t0', 'Baked in, and already out of date', [0, -1.55, 0], 'bad', 1)],
    lines: v ? [{ a: pg, b: m, c: f.c.good, w: 3, t: 0.5, pulse: 0.5 }] : [],
    spark: v ? route([pg, m], 0.8, 0.2, 2) : hover([0, 0.4, 1.3], 0.2),
    cam: { sway: 0.1 },
  };
};

export const sceneM: Record<string, SceneFn> = { huge, cure, old, more, similar, order, graphs, agents, tune };
