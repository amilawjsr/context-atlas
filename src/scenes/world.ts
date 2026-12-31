import { rng } from '../engine/paint';
import type { V3 } from '../engine/types';

/** A small real index: 1,200 points, layered links, and a true greedy search over them. */
export interface Hop { layer: number; i: number }
export interface Index {
  pts: [number, number][];
  layers: number[][];
  links: Map<number, number[]>[];
  path: Hop[];
  checked: number;
  target: [number, number];
  nearest: number;
}

let cached: Index | null = null;
export function index(): Index {
  if (cached) return cached;
  const r = rng(41);
  const pts: [number, number][] = [];
  while (pts.length < 1200) pts.push([r() * 2 - 1, r() * 2 - 1]);
  const layers = [pts.map((_, i) => i), [] as number[], [] as number[]];
  for (let i = 0; i < 1200; i++) {
    if (r() < 0.085) {
      layers[1].push(i);
      if (r() < 0.13) layers[2].push(i);
    }
  }
  const d = (a: [number, number], b: [number, number]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const links = layers.map((ids, l) => {
    const m = new Map<number, number[]>(ids.map((i) => [i, []]));
    const k = l === 0 ? 6 : 4;
    for (const i of ids) {
      const near = ids.filter((j) => j !== i).sort((a, b) => d(pts[a], pts[i]) - d(pts[b], pts[i])).slice(0, k);
      for (const j of near) {
        if (!m.get(i)!.includes(j)) m.get(i)!.push(j);
        if (!m.get(j)!.includes(i)) m.get(j)!.push(i);
      }
    }
    return m;
  });
  const target: [number, number] = [0.62, -0.5];
  let cur = [...layers[2]].sort((a, b) => pts[a][0] - pts[a][1] - pts[b][0] + pts[b][1])[0];
  const seen = new Set<number>([cur]);
  const path: Hop[] = [{ layer: 2, i: cur }];
  for (const layer of [2, 1, 0]) {
    if (layer < 2) path.push({ layer, i: cur });
    for (;;) {
      let best = cur;
      for (const j of links[layer].get(cur) ?? []) {
        seen.add(j);
        if (d(pts[j], target) < d(pts[best], target)) best = j;
      }
      if (best === cur) break;
      cur = best;
      path.push({ layer, i: cur });
    }
  }
  const nearest = pts.reduce((b, p, i) => (d(p, target) < d(pts[b], target) ? i : b), 0);
  cached = { pts, layers, links, path, checked: seen.size, target, nearest };
  return cached;
}

/** Towns of linked nodes for the global question. */
export interface Town { c: V3; nodes: V3[]; links: [number, number][] }
export function towns(seed: number, centers: V3[], per: number, spread: number): Town[] {
  const r = rng(seed);
  return centers.map((c) => {
    const nodes: V3[] = [];
    for (let i = 0; i < per; i++) {
      const a = i * 2.399963 + r() * 0.4;
      const q = Math.sqrt((i + 0.5) / per) * spread;
      nodes.push([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * 0.85, c[2] + (r() - 0.5) * spread * 0.8]);
    }
    const links: [number, number][] = [];
    nodes.forEach((n, i) => {
      const near = nodes.map((m, j) => ({ j, d: Math.hypot(n[0] - m[0], n[1] - m[1], n[2] - m[2]) })).filter((x) => x.j !== i).sort((a, b) => a.d - b.d).slice(0, 2);
      near.forEach((x) => links.push([i, x.j]));
    });
    return { c, nodes, links };
  });
}
