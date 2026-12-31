import { contours } from 'd3-contour';
import { ISLANDS, PLACES, type Island } from '../data/atlas';
import { PAPERS } from '../data/papers';

export interface Spot {
  id: string;
  name: string;
  kind: 'idea' | 'technique' | 'paper';
  island: Island;
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
}
export interface Chart { W: number; H: number; spots: Spot[]; byId: Map<string, Spot>; edges: [Spot, Spot][]; land: { path: Path2D; level: number }[]; route: [number, number][]; islands: (Island & { x: number; y: number })[] }

const SIZE = { idea: 25, technique: 18, paper: 14.5 };
const cache = new Map<boolean, Chart>();

/** Lays the whole field out as a sea chart. Tall screens get the chart turned on its side. */
export function chart(tall: boolean): Chart {
  const hit = cache.get(tall);
  if (hit) return hit;
  const W = tall ? 1560 : 2400, H = tall ? 2400 : 1560;
  const islands = ISLANDS.map((s) => ({ ...s, x: tall ? s.at[1] + 30 : s.at[0] + 20, y: tall ? s.at[0] + 20 : s.at[1] + 40 }));
  const isle = new Map(islands.map((s) => [s.id, s]));
  const home = (pid: string) => PLACES.find((p) => p.papers?.[0] === pid)?.island ?? PLACES.find((p) => p.papers?.includes(pid))?.island ?? 'mind';
  const raw = [
    ...PLACES.map((p) => ({ id: p.id, name: p.name, kind: p.kind, on: p.island })),
    ...PAPERS.map((p) => ({ id: `paper-${p.id}`, name: p.short, kind: 'paper' as const, on: home(p.id) })),
  ];
  const seen = new Map<string, number>();
  const spots: Spot[] = raw.map((r) => {
    const s = isle.get(r.on)!;
    const n = seen.get(r.on) ?? 0;
    seen.set(r.on, n + 1);
    const a = n * 2.399963 + s.x, q = Math.sqrt(n + 0.3) * 48;
    const size = SIZE[r.kind];
    return { id: r.id, name: r.name, kind: r.kind, island: s, x: s.x + Math.cos(a) * q * 1.25, y: s.y + 26 + Math.sin(a) * q * 0.85, w: r.name.length * size * 0.53 + 34, h: size + 21, size };
  });
  // Push overlapping labels apart, pull everything gently home.
  for (let step = 0; step < 420; step++) {
    for (const s of spots) {
      const i = s.island as Island & { x: number; y: number };
      s.x += (i.x - s.x) * 0.012;
      s.y += (i.y + 26 - s.y) * 0.016;
      // Keep the name of the island clear.
      const nx = i.name.length * 9.5 + s.w / 2, ny = 30 + s.h / 2, dy = s.y - (i.y - i.r * 0.72);
      if (Math.abs(s.x - i.x) < nx && Math.abs(dy) < ny) s.y += (ny - Math.abs(dy)) * 0.5;
    }
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++) {
        const a = spots[i], b = spots[j];
        const ox = (a.w + b.w) / 2 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        if (oy < ox) { const d = (oy / 2) * (a.y < b.y ? -1 : 1); a.y += d; b.y -= d; }
        else { const d = (ox / 2) * (a.x < b.x ? -1 : 1); a.x += d; b.x -= d; }
      }
    for (const s of spots) { s.x = Math.max(s.w / 2 + 20, Math.min(W - s.w / 2 - 20, s.x)); s.y = Math.max(50, Math.min(H - 40, s.y)); }
  }
  const byId = new Map(spots.map((s) => [s.id, s]));
  const edges: [Spot, Spot][] = [];
  const had = new Set<string>();
  const link = (a: string, b: string) => {
    const k = [a, b].sort().join('|');
    const x = byId.get(a), y = byId.get(b);
    if (!x || !y || had.has(k)) return;
    had.add(k);
    edges.push([x, y]);
  };
  PLACES.forEach((p) => { p.links?.forEach((l) => link(p.id, l)); p.papers?.forEach((l) => link(p.id, `paper-${l}`)); });

  // Sea depth. Land rises under the labels, with a little weather in the coastline.
  const cell = 12, gw = Math.ceil(W / cell) + 1, gh = Math.ceil(H / cell) + 1;
  const field = new Float64Array(gw * gh);
  const wave = (x: number, y: number) => Math.sin(x * 0.013 + y * 0.009) * 0.5 + Math.sin(x * 0.031 - y * 0.022 + 2) * 0.3 + Math.sin(x * 0.009 - y * 0.037 + 5) * 0.35 + Math.sin(x * 0.061 + y * 0.053) * 0.12;
  const bumps = [...spots.map((s) => ({ x: s.x, y: s.y, rx: s.w * 0.62 + 30, ry: 62, k: 0.72 })), ...islands.map((s) => ({ x: s.x, y: s.y - s.r * 0.6, rx: s.r * 0.95, ry: 80, k: 0.8 }))];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x = i * cell, y = j * cell;
    let v = 0;
    for (const b of bumps) { const dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry, d = dx * dx + dy * dy; if (d < 9) v += b.k * Math.exp(-d * 0.9); }
    field[j * gw + i] = v + wave(x, y) * 0.1;
  }
  const levels = [0.08, 0.2, 0.36, 0.56, 0.95, 1.45];
  const land = contours().size([gw, gh]).thresholds(levels)(Array.from(field)).map((c, level) => {
    const path = new Path2D();
    c.coordinates.forEach((poly) => poly.forEach((ring) => { ring.forEach(([x, y], k) => (k ? path.lineTo((x - 0.5) * cell, (y - 0.5) * cell) : path.moveTo((x - 0.5) * cell, (y - 0.5) * cell))); path.closePath(); }));
    return { path, level };
  });
  const route = ['mind', 'window', 'cut', 'place', 'search', 'graph', 'agent', 'craft'].map((id) => { const s = isle.get(id)!; return [s.x, s.y] as [number, number]; });
  const out: Chart = { W, H, spots, byId, edges, land, route, islands };
  cache.set(tall, out);
  return out;
}
