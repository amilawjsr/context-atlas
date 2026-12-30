import React, { useEffect, useRef, useState } from 'react';

export type EngineScene =
  | { kind: 'journey'; chapter: number; solved: boolean }
  | { kind: 'map'; injectFailure: boolean; hoveredNode: number | null }
  | { kind: 'myth'; mythIndex: number; showReality: boolean };

export interface MapConstellationNode {
  id: number;
  chapterIndex: number;
  shortLabel: string;
  subLabel: string;
  nx: number; // normalized -1..1
  ny: number; // normalized -1..1
}

export const LIVING_MAP_NODES: MapConstellationNode[] = [
  { id: 0, chapterIndex: 0, shortLabel: '01 Live World', subLabel: 'Why RAG', nx: -0.78, ny: -0.18 },
  { id: 1, chapterIndex: 2, shortLabel: '02 Slicing', subLabel: 'Chunking', nx: -0.46, ny: -0.48 },
  { id: 2, chapterIndex: 3, shortLabel: '03 Hybrid', subLabel: 'BM25 + Vectors', nx: -0.1, ny: -0.52 },
  { id: 3, chapterIndex: 4, shortLabel: '04 GraphRAG', subLabel: 'Multi-Hop Web', nx: 0.28, ny: -0.42 },
  { id: 4, chapterIndex: 5, shortLabel: '05 Agentic', subLabel: 'Verify Loops', nx: 0.64, ny: -0.12 },
  { id: 5, chapterIndex: 6, shortLabel: '06 Shield', subLabel: 'ACL & SLMs', nx: 0.36, ny: 0.44 },
  { id: 6, chapterIndex: 1, shortLabel: '07 Attention', subLabel: 'Context Lens', nx: -0.14, ny: 0.48 },
  { id: 7, chapterIndex: 7, shortLabel: '08 Cascade', subLabel: 'Error Ripple', nx: -0.58, ny: 0.36 },
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  r: number;
  tr: number;
  role: 'ink' | 'accent' | 'signal' | 'danger' | 'muted';
  phase: number;
  group: number;
}

function hash01(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function assignTargets(
  particles: Particle[],
  scene: EngineScene,
  w: number,
  h: number,
  t: number,
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const s = Math.min(w * 0.42, h * 0.41);

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const u = i / particles.length;
    const angle = u * Math.PI * 2;
    const r1 = hash01(i, 1);
    const r2 = hash01(i, 2);

    if (scene.kind === 'map') {
      // UNIFIED LIVING PIPELINE MAP: 8 orbiting ink constellations + flowing query stream
      const nCount = LIVING_MAP_NODES.length;
      if (i < 168) {
        const nIdx = i % nCount;
        const node = LIVING_MAP_NODES[nIdx];
        const hx = cx + node.nx * s * 1.18;
        const hy = cy + node.ny * s * 0.96;
        const isHovered = scene.hoveredNode === nIdx;
        const rad = (isHovered ? 16 : 10) + r1 * (isHovered ? 38 : 26);
        const a = r2 * Math.PI * 2 + t * (isHovered ? 0.55 : 0.22) * (nIdx % 2 === 0 ? 1 : -1);
        p.tx = hx + Math.cos(a) * rad;
        p.ty = hy + Math.sin(a) * rad;
        p.tr = isHovered ? 3.2 : 2.1;
        if (scene.injectFailure && nIdx >= 1) {
          p.role = nIdx === 1 || nIdx === 6 || nIdx === 7 ? 'danger' : 'muted';
        } else {
          p.role = isHovered ? 'accent' : nIdx === 3 || nIdx === 4 ? 'signal' : 'ink';
        }
        p.group = nIdx;
      } else {
        // Flowing query particles streaming sequentially from node to node
        const seg = (i - 168) % nCount;
        const from = LIVING_MAP_NODES[seg];
        const to = LIVING_MAP_NODES[(seg + 1) % nCount];
        const prog = (t * (scene.injectFailure ? 0.55 : 0.42) + (i % 9) / 9) % 1;
        const fx = cx + from.nx * s * 1.18;
        const fy = cy + from.ny * s * 0.96;
        const tx = cx + to.nx * s * 1.18;
        const ty = cy + to.ny * s * 0.96;
        p.tx = fx * (1 - prog) + tx * prog + Math.sin(prog * Math.PI) * (r1 - 0.5) * 14;
        p.ty = fy * (1 - prog) + ty * prog + Math.sin(prog * Math.PI) * -10;
        p.tr = 3.1;
        p.role = scene.injectFailure && seg >= 1 ? 'danger' : 'signal';
        p.group = 20;
      }
      continue;
    }

    if (scene.kind === 'myth') {
      // VISUAL MYTH BUSTER: Each myth uses a distinct sculptural particle contrast
      const reality = scene.showReality;
      const m = scene.mythIndex;
      if (m === 0) {
        // Long Context Kills RAG -> Myth: flat calm bar; Reality: deep U-shaped middle collapse
        const xNorm = u * 2 - 1;
        p.tx = cx + xNorm * s * 1.25;
        p.ty = reality
          ? cy + (xNorm * xNorm) * -s * 0.6 + s * 0.25 + (r1 - 0.5) * (1 - Math.abs(xNorm)) * 60
          : cy + (r1 - 0.5) * 26;
        const mid = Math.abs(xNorm) < 0.35;
        p.tr = reality && mid ? 1.6 : 2.5;
        p.role = reality ? (mid ? 'danger' : 'ink') : 'accent';
        p.group = mid ? 1 : 0;
      } else if (m === 1) {
        // Bigger Chunks Better -> Myth: one giant blob; Reality: crisp modular constellations
        if (!reality) {
          const rad = Math.sqrt(r1) * s * 0.72;
          const a = r2 * Math.PI * 2 + t * 0.08;
          p.tx = cx + Math.cos(a) * rad;
          p.ty = cy + Math.sin(a) * rad;
          p.tr = 2.6;
          p.role = i < 20 ? 'signal' : 'muted';
          p.group = 0;
        } else {
          const g = i % 5;
          const ga = (g / 5) * Math.PI * 2 + t * 0.14;
          const rad = 12 + r1 * 26;
          const a = r2 * Math.PI * 2;
          p.tx = cx + Math.cos(ga) * s * 0.58 + Math.cos(a) * rad;
          p.ty = cy + Math.sin(ga) * s * 0.48 + Math.sin(a) * rad;
          p.tr = g === 0 ? 3.1 : 2.2;
          p.role = g === 0 ? 'signal' : 'ink';
          p.group = g;
        }
      } else if (m === 2) {
        // Vectors Understand Everything -> Myth: neat circle; Reality: narrow collapsed cone
        if (!reality) {
          const a = angle + t * 0.1;
          const rad = s * (0.28 + r1 * 0.52);
          p.tx = cx + Math.cos(a) * rad;
          p.ty = cy + Math.sin(a) * rad;
          p.tr = 2.3;
          p.role = 'accent';
          p.group = 0;
        } else {
          const cone = -0.28 + r1 * 0.36;
          const dist = s * (0.18 + r2 * 0.95);
          p.tx = cx - s * 0.52 + Math.cos(cone) * dist;
          p.ty = cy + s * 0.1 + Math.sin(cone) * dist;
          p.tr = i < 25 ? 3.2 : 2.1;
          p.role = i < 25 ? 'danger' : 'ink';
          p.group = 1;
        }
      } else if (m === 3) {
        // GraphRAG Fixes Everything -> Myth: clean web; Reality: supernode hairball explosion
        if (!reality) {
          const g = i % 4;
          const ga = (g / 4) * Math.PI * 2 + 0.4;
          p.tx = cx + Math.cos(ga) * s * 0.62 + (r1 - 0.5) * 34;
          p.ty = cy + Math.sin(ga) * s * 0.46 + (r2 - 0.5) * 34;
          p.tr = 2.4;
          p.role = 'signal';
          p.group = g;
        } else {
          // Chaotic supernode explosion from center
          const rad = (i < 40 ? r1 * 18 : 26 + r1 * s * 0.82);
          const a = angle * 3 + t * 0.35;
          p.tx = cx + Math.cos(a) * rad;
          p.ty = cy + Math.sin(a) * rad;
          p.tr = i < 40 ? 3.6 : 1.9;
          p.role = i < 40 ? 'danger' : 'muted';
          p.group = 0;
        }
      } else {
        // More Docs = Better Answers / One-Shot -> Myth: piling stack; Reality: focused orbital filter
        if (!reality) {
          p.tx = cx + (r1 - 0.5) * s * 1.8;
          p.ty = cy + (r2 - 0.5) * s * 1.1;
          p.tr = 2.2;
          p.role = i < 12 ? 'signal' : 'muted';
          p.group = 0;
        } else {
          const a = angle + t * 0.45;
          const inner = i < 45;
          p.tx = cx + Math.cos(a) * (inner ? s * 0.28 : s * 0.88);
          p.ty = cy + Math.sin(a) * (inner ? s * 0.28 : s * 0.56);
          p.tr = inner ? 3.4 : 1.7;
          p.role = inner ? 'signal' : 'ink';
          p.group = inner ? 1 : 2;
        }
      }
      continue;
    }

    // JOURNEY SCENES (9 FIRST-PRINCIPLES CHAPTERS)
    const ch = scene.chapter;
    const solved = scene.solved;

    if (ch === 0) {
      // 01: FROZEN MIND VS LIVING WORLD
      if (i < 115) {
        const rad = Math.sqrt(r1) * s * 0.46;
        const a = r2 * Math.PI * 2 + t * (solved ? 0.14 : 0.03);
        p.tx = cx - s * 0.3 + Math.cos(a) * rad;
        p.ty = cy + Math.sin(a) * rad;
        p.tr = 2.1 + r1 * 1.3;
        p.role = i < 20 && solved ? 'signal' : 'ink';
        p.group = 0;
      } else if (i < 185) {
        const orbitR = s * (0.72 + (i % 5) * 0.07);
        const a = angle * 2.2 + t * 0.42;
        if (solved && i < 148) {
          const prog = (t * 0.55 + (i - 115) / 33) % 1;
          p.tx = (cx + s * 0.68) * (1 - prog) + (cx - s * 0.3) * prog;
          p.ty = cy + Math.sin(prog * Math.PI) * -s * 0.26 + (r1 - 0.5) * 16;
          p.tr = 3.1;
          p.role = 'signal';
          p.group = 1;
        } else {
          p.tx = cx + s * 0.68 + Math.cos(a) * (orbitR * 0.35);
          p.ty = cy + Math.sin(a) * (orbitR * 0.5);
          p.tr = 2.2;
          p.role = solved ? 'accent' : 'danger';
          p.group = 2;
        }
      } else {
        const idx = i - 185;
        if (!solved) {
          p.tx = cx + s * 0.22 + (r1 - 0.5) * 6;
          p.ty = cy + (idx / 35 - 0.5) * s * 1.3;
          p.tr = 2.5;
          p.role = 'danger';
          p.group = 3;
        } else {
          const a2 = (idx / 35) * Math.PI * 2 + t * 0.5;
          const cr = s * 0.22 * (0.65 + 0.35 * Math.cos(a2 * 3));
          p.tx = cx + s * 0.72 + Math.cos(a2) * cr;
          p.ty = cy + Math.sin(a2) * cr;
          p.tr = 2.9;
          p.role = 'signal';
          p.group = 3;
        }
      }
    } else if (ch === 1) {
      // 02: THE CONTEXT PROBLEM
      if (!solved) {
        const xNorm = u * 2 - 1;
        const uCurve = xNorm * xNorm * -s * 0.6 + s * 0.24;
        const scatter = (r1 - 0.5) * (1 - Math.abs(xNorm) * 0.65) * s * 0.46;
        p.tx = cx + xNorm * s * 1.28;
        p.ty = cy + uCurve + scatter + Math.sin(t * 1.6 + p.phase) * 3;
        const mid = Math.abs(xNorm) < 0.34;
        if (i >= 106 && i <= 114) {
          p.tr = 3.8;
          p.role = 'danger';
          p.group = 9;
        } else {
          p.tr = mid ? 1.6 : 2.7;
          p.role = mid ? 'muted' : 'ink';
          p.group = mid ? 1 : 0;
        }
      } else {
        if (i < 150) {
          const cluster = i % 5;
          const cAngle = (cluster / 5) * Math.PI * 2 - Math.PI / 2 + t * 0.14;
          const spread = r1 * 22;
          const sa = r2 * Math.PI * 2;
          p.tx = cx + Math.cos(cAngle) * s * 0.52 + Math.cos(sa) * spread;
          p.ty = cy + Math.sin(cAngle) * s * 0.52 + Math.sin(sa) * spread;
          p.tr = cluster === 0 ? 3.2 : 2.5;
          p.role = cluster === 0 ? 'signal' : 'ink';
          p.group = cluster;
        } else {
          const a = angle + t * 0.08;
          p.tx = cx + Math.cos(a) * s * 1.24;
          p.ty = cy + Math.sin(a) * s * 0.88;
          p.tr = 1.4;
          p.role = 'muted';
          p.group = 8;
        }
      }
    } else if (ch === 2) {
      // 03: CHUNKING
      if (!solved) {
        const col = Math.floor(u * 4);
        const colX = cx + (col - 1.5) * (s * 0.66);
        const localIdx = i % 55;
        const row = Math.floor(localIdx / 5);
        const c = localIdx % 5;
        const cut = c === 0 || c === 4;
        p.tx = colX + (c - 2) * 17 + (cut ? (c === 0 ? -7 : 7) : 0);
        p.ty = cy + (row - 5) * 16 + Math.sin(t * 2 + col) * (cut ? 4 : 1);
        p.tr = cut ? 3.0 : 2.1;
        p.role = cut ? 'danger' : 'ink';
        p.group = col;
      } else {
        const g = i % 4;
        const gx = cx + (g - 1.5) * (s * 0.66);
        const gy = cy + (g % 2 === 0 ? -s * 0.14 : s * 0.14);
        const head = i < 16;
        const rad = head ? 0 : 16 + r1 * 46;
        const a = r2 * Math.PI * 2 + t * 0.22 * (g % 2 === 0 ? 1 : -1);
        p.tx = gx + Math.cos(a) * rad;
        p.ty = gy + Math.sin(a) * rad;
        p.tr = head ? 5.0 : 2.3;
        p.role = head ? 'signal' : g === 1 ? 'accent' : 'ink';
        p.group = g;
      }
    } else if (ch === 3) {
      // 04: HYBRID SEARCH & ANISOTROPY
      if (!solved) {
        const cone = -0.32 + r1 * 0.42;
        const dist = s * (0.22 + r2 * 0.94);
        p.tx = cx - s * 0.54 + Math.cos(cone) * dist;
        p.ty = cy + s * 0.12 + Math.sin(cone) * dist;
        p.tr = i < 12 ? 3.4 : 2.1;
        p.role = i < 12 ? 'accent' : i < 36 ? 'danger' : 'ink';
        p.group = 0;
      } else {
        if (i < 24) {
          const slot = i % 3;
          const a = (slot / 3) * Math.PI * 2 + t * 0.4;
          p.tx = cx + Math.cos(a) * s * 0.28 + (r1 - 0.5) * 14;
          p.ty = cy + Math.sin(a) * s * 0.28 + (r2 - 0.5) * 14;
          p.tr = 3.5;
          p.role = 'signal';
          p.group = 1;
        } else {
          const cluster = i % 6;
          const ca = (cluster / 6) * Math.PI * 2 + 0.3;
          p.tx = cx + Math.cos(ca) * s * 0.86 + (r1 - 0.5) * 52;
          p.ty = cy + Math.sin(ca) * s * 0.66 + (r2 - 0.5) * 42;
          p.tr = 2.0;
          p.role = cluster === 0 ? 'accent' : 'muted';
          p.group = cluster + 2;
        }
      }
    } else if (ch === 4) {
      // 05: GRAPHRAG
      const hubs = [
        { x: cx - s * 0.9, y: cy + s * 0.08 },
        { x: cx, y: cy - s * 0.3 },
        { x: cx + s * 0.9, y: cy + s * 0.1 },
      ];
      if (solved && i >= 180) {
        const hop = i < 200 ? 0 : 1;
        const from = hubs[hop];
        const to = hubs[hop + 1];
        const prog = (t * 0.65 + (i % 20) / 20) % 1;
        p.tx = from.x * (1 - prog) + to.x * prog;
        p.ty = from.y * (1 - prog) + to.y * prog + Math.sin(prog * Math.PI) * -14;
        p.tr = 3.3;
        p.role = 'signal';
        p.group = 5;
      } else {
        const hIdx = i % 3;
        const hub = hubs[hIdx];
        const rad = 14 + r1 * (s * 0.32);
        const a = r2 * Math.PI * 2 + t * 0.18 * (hIdx === 1 ? -1 : 1);
        p.tx = hub.x + Math.cos(a) * rad;
        p.ty = hub.y + Math.sin(a) * rad;
        const active = hIdx === 0 || solved;
        p.tr = i < 9 ? 4.4 : active ? 2.5 : 1.7;
        p.role = !active ? 'muted' : hIdx === 0 ? 'accent' : hIdx === 1 ? 'ink' : 'signal';
        p.group = hIdx;
      }
    } else if (ch === 5) {
      // 06: AGENTIC LOOPS
      if (!solved) {
        if (u < 0.72) {
          p.tx = cx - s * 1.12 + u * s * 2.5;
          p.ty = cy + (r1 - 0.5) * 16;
          p.tr = 2.4;
          p.role = 'ink';
        } else {
          p.tx = cx + s * 0.72 + (r1 - 0.5) * 44;
          p.ty = cy + (r2 - 0.5) * s * 0.86;
          p.tr = 2.6;
          p.role = 'danger';
        }
        p.group = 0;
      } else {
        const loopT = angle + t * 0.65;
        if (i < 160) {
          p.tx = cx + Math.cos(loopT) * s * 0.92 + (r1 - 0.5) * 16;
          p.ty = cy + Math.sin(loopT) * s * 0.5 + (r2 - 0.5) * 16;
          p.tr = i % 8 === 0 ? 3.8 : 2.3;
          p.role = i % 8 === 0 ? 'signal' : 'ink';
          p.group = 1;
        } else {
          const a2 = (i / 60) * Math.PI * 2 - t * 0.4;
          const cr = s * 0.22 * (0.65 + 0.35 * Math.sin(a2 * 4));
          p.tx = cx + Math.cos(a2) * cr;
          p.ty = cy + Math.sin(a2) * cr;
          p.tr = 2.8;
          p.role = 'accent';
          p.group = 2;
        }
      }
    } else if (ch === 6) {
      // 07: SECURITY ACL SHIELD & SLM ROUTING
      if (!solved) {
        // Mixed confidential red + public ink leaking freely into center answer
        const a = angle + t * 0.35;
        const rad = s * (0.14 + r1 * 0.68);
        p.tx = cx + Math.cos(a) * rad;
        p.ty = cy + Math.sin(a) * rad;
        p.tr = i % 3 === 0 ? 3.0 : 2.1;
        p.role = i % 3 === 0 ? 'danger' : 'ink';
        p.group = 0;
      } else {
        // Crisp circular ACL shield: red restricted particles deflected cleanly outside, authorized green enter center
        const isSecret = i % 3 === 0;
        if (isSecret) {
          const a = angle + t * 0.25;
          const rad = s * (0.78 + r1 * 0.24);
          p.tx = cx + Math.cos(a) * rad;
          p.ty = cy + Math.sin(a) * rad;
          p.tr = 2.2;
          p.role = 'danger';
          p.group = 2;
        } else {
          const a = angle - t * 0.32;
          const rad = Math.sqrt(r1) * s * 0.44;
          p.tx = cx + Math.cos(a) * rad;
          p.ty = cy + Math.sin(a) * rad;
          p.tr = 2.5;
          p.role = i % 5 === 0 ? 'signal' : 'ink';
          p.group = 1;
        }
      }
    } else {
      // 08: COMPOUNDING ERROR CASCADE
      const stages = 5;
      const st = Math.floor(u * stages);
      const sx = cx + (st - 2) * (s * 0.56);
      if (!solved) {
        // Tiny red fracture at stage 0 expands wildly across stages 1..4
        const spread = 14 + st * st * 9.5;
        p.tx = sx + (r1 - 0.5) * 28;
        p.ty = cy + (r2 - 0.5) * spread * 1.4 + Math.sin(t * 2 + st) * (st * 2);
        p.tr = st >= 3 ? 2.9 : 2.2;
        p.role = st === 0 ? 'accent' : st >= 2 ? 'danger' : 'ink';
        p.group = st;
      } else {
        // Guardrailed narrow laminar beam from stage 0 to stage 4
        const prog = (t * 0.48 + u) % 1;
        p.tx = cx - s * 1.12 + prog * s * 2.24;
        p.ty = cy + (r1 - 0.5) * 22 + Math.sin(prog * Math.PI * 4) * 6;
        p.tr = 2.6;
        p.role = prog > 0.78 ? 'signal' : 'ink';
        p.group = 1;
      }
    }
  }
}

interface UnifiedParticleEngineProps {
  scene: EngineScene;
  zoom: number;
  className?: string;
}

export const UnifiedParticleEngine: React.FC<UnifiedParticleEngineProps> = ({
  scene,
  zoom,
  className = 'w-full h-full',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [darkMode, setDarkMode] = useState<boolean>(false);

  useEffect(() => {
    const sync = () => setDarkMode(document.documentElement.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || 800;
      height = container.clientHeight || 360;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    if (particlesRef.current.length === 0) {
      particlesRef.current = Array.from({ length: 220 }, (_, i) => ({
        x: width * 0.5 + (hash01(i, 7) - 0.5) * width * 0.55,
        y: height * 0.5 + (hash01(i, 8) - 0.5) * height * 0.55,
        vx: 0,
        vy: 0,
        tx: width * 0.5,
        ty: height * 0.5,
        r: 2.2,
        tr: 2.2,
        role: 'ink',
        phase: hash01(i, 9) * Math.PI * 2,
        group: 0,
      }));
    }

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      const t = (now - startTime) * 0.001;
      const particles = particlesRef.current;

      assignTargets(particles, scene, width, height, t);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      ctx.translate(width * 0.5, height * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-width * 0.5, -height * 0.5);

      const isDark = darkMode;
      const inkColor = isDark ? 'rgba(250,250,250,0.88)' : 'rgba(9,9,11,0.86)';
      const mutedColor = isDark ? 'rgba(161,161,170,0.32)' : 'rgba(113,113,122,0.30)';
      const accentColor = isDark ? '#60A5FA' : '#2563EB';
      const signalColor = isDark ? '#34D399' : '#059669';
      const dangerColor = isDark ? '#FB7185' : '#E11D48';
      const lineStroke = isDark ? 'rgba(255,255,255,0.085)' : 'rgba(9,9,11,0.08)';

      const cx = width * 0.5;
      const cy = height * 0.5;
      const s = Math.min(width * 0.42, height * 0.41);

      // Subtle architectural guide circle
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(9,9,11,0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.92, 0, Math.PI * 2);
      ctx.stroke();

      // Scene-specific hairline geometric guides
      if (scene.kind === 'map') {
        ctx.strokeStyle = scene.injectFailure
          ? 'rgba(225,29,72,0.28)'
          : isDark
          ? 'rgba(255,255,255,0.14)'
          : 'rgba(9,9,11,0.14)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        LIVING_MAP_NODES.forEach((n, idx) => {
          const x = cx + n.nx * s * 1.18;
          const y = cy + n.ny * s * 0.96;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.stroke();
      } else if (scene.kind === 'journey' && scene.chapter === 6 && scene.solved) {
        // Crisp circular ACL security perimeter ring
        ctx.strokeStyle = signalColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (scene.kind === 'journey' && scene.chapter === 4 && scene.solved) {
        const hubs = [
          { x: cx - s * 0.9, y: cy + s * 0.08 },
          { x: cx, y: cy - s * 0.3 },
          { x: cx + s * 0.9, y: cy + s * 0.1 },
        ];
        ctx.strokeStyle = isDark ? 'rgba(52,211,153,0.45)' : 'rgba(5,150,105,0.42)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hubs[0].x, hubs[0].y);
        ctx.lineTo(hubs[1].x, hubs[1].y);
        ctx.lineTo(hubs[2].x, hubs[2].y);
        ctx.stroke();
      }

      // Spring-damping physics + gentle cursor ripple
      const ptr = pointerRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx = (p.vx + (p.tx - p.x) * 0.068) * 0.78;
        p.vy = (p.vy + (p.ty - p.y) * 0.068) * 0.78;

        if (ptr.active) {
          const mx = (ptr.x - width * 0.5) / zoom + width * 0.5;
          const my = (ptr.y - height * 0.5) / zoom + height * 0.5;
          const rx = p.x - mx;
          const ry = p.y - my;
          const d2 = rx * rx + ry * ry;
          if (d2 < 6400 && d2 > 1) {
            const dist = Math.sqrt(d2);
            const f = (1 - dist / 80) * 1.9;
            p.vx += (rx / dist) * f;
            p.vy += (ry / dist) * f;
          }
        }

        p.x += p.vx;
        p.y += p.vy;
        p.r += (p.tr - p.r) * 0.12;
      }

      // Hairline proximity links
      ctx.strokeStyle = lineStroke;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i += 2) {
        const a = particles[i];
        for (let j = i + 1; j < Math.min(i + 14, particles.length); j++) {
          const b = particles[j];
          if (a.group !== b.group) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < 2300) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.stroke();

      // Render crisp particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle =
          p.role === 'signal'
            ? signalColor
            : p.role === 'accent'
            ? accentColor
            : p.role === 'danger'
            ? dangerColor
            : p.role === 'muted'
            ? mutedColor
            : inkColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [scene, zoom, darkMode]);

  return (
    <div
      ref={containerRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className={`relative overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
