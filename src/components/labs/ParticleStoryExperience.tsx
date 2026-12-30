import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Maximize2,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PageId } from './ReactFlowAtlasMap';

interface ParticleStoryExperienceProps {
  onNavigate: (page: PageId) => void;
}

interface ChapterSpec {
  id: number;
  num: string;
  navLabel: string;
  kicker: string;
  title: string;
  whyProblem: string;
  whySolved: string;
  analogy: string;
  stateALabel: string;
  stateBLabel: string;
  deepLab?: { page: PageId; label: string };
}

const CHAPTERS: ChapterSpec[] = [
  {
    id: 0,
    num: '01',
    navLabel: 'Why RAG',
    kicker: 'FIRST PRINCIPLES: PHILOSOPHY & BUSINESS',
    title: 'A Frozen Mind in a Living World',
    whyProblem:
      'AI weights freeze the day training ends, while business prices, contracts, and laws change every hour. Retraining a frontier model daily is financially impossible.',
    whySolved:
      'RAG separates reasoning from memory. Keep the AI brain static, and stream live, verified facts into it only at the exact second a question is asked.',
    analogy: 'Analogy: A brilliant surgeon reading your live chart instead of guessing from memory.',
    stateALabel: 'Frozen Memory (No RAG)',
    stateBLabel: 'Live Retrieval (RAG On)',
    deepLab: { page: 'overview', label: 'Open Live Pipeline Map' },
  },
  {
    id: 1,
    num: '02',
    navLabel: 'Context Problem',
    kicker: 'THE ATTENTION BOTTLENECK',
    title: 'Why You Cannot Just Paste Everything',
    whyProblem:
      'Attention links every token to every other token. Flooding a prompt with 100K noisy words dilutes focus, spikes cost, and buries critical facts in a foggy middle.',
    whySolved:
      'Precision retrieval acts as an attention lens. Handing the model 5 laser-focused facts beats dumping 500 pages in accuracy, speed, and reliability.',
    analogy: 'Analogy: Finding one clause on 3 sticky notes vs a 400-page binder in 5 seconds.',
    stateALabel: 'Context Flood (Brain Fog)',
    stateBLabel: 'Focused Signal (Top 5)',
    deepLab: { page: 'context-rot', label: 'Open Context Rot Lab' },
  },
  {
    id: 2,
    num: '03',
    navLabel: 'Chunking',
    kicker: 'SLICING KNOWLEDGE WITHOUT BREAKING IT',
    title: 'Where You Cut Decides What AI Sees',
    whyProblem:
      'Blindly slicing documents every 500 characters severs warnings from numbers and subjects from clauses, leaving orphaned fragments that mislead search.',
    whySolved:
      'Semantic and contextual chunking respects natural thought boundaries and stamps each slice with its parent header so every fragment stands complete.',
    analogy: 'Analogy: Cutting a contract by complete clauses instead of slicing across mid-sentence.',
    stateALabel: 'Blind Fixed Cut (Broken)',
    stateBLabel: 'Semantic Constellations',
    deepLab: { page: 'chunking', label: 'Open Chunking Lab' },
  },
  {
    id: 3,
    num: '04',
    navLabel: 'Hybrid Search',
    kicker: 'MEANING SPACE + EXACT PRECISION',
    title: 'Vectors Alone Collapse in Narrow Cones',
    whyProblem:
      'Dense embeddings pack domain jargon into a tight cone (anisotropy) and blur exact product codes or legal clause numbers like SKU-4092.',
    whySolved:
      'Hybrid retrieval fuses keyword precision (BM25) with semantic meaning (Vectors), then a cross-encoder Reranker pulls only the true gold matches to the center.',
    analogy: 'Analogy: A librarian who knows both exact book call-numbers and deep subject themes.',
    stateALabel: 'Crowded Vector Cone',
    stateBLabel: 'Hybrid + Reranker Lock',
    deepLab: { page: 'embeddings', label: 'Open Embedding Canvas' },
  },
  {
    id: 4,
    num: '05',
    navLabel: 'GraphRAG',
    kicker: 'CONNECTED MULTI-HOP REASONING',
    title: 'Truth Often Lives Between Documents',
    whyProblem:
      'Standard search grabs isolated paragraphs. When a supplier delay in File A triggers a revenue clause in File B and a compliance penalty in File C, flat search stops at File A.',
    whySolved:
      'GraphRAG maps entities and relationships into a connected web, letting retrieval hop across linked facts to reveal hidden multi-document impact.',
    analogy: 'Analogy: Connecting strings across a detective board instead of reading one isolated page.',
    stateALabel: 'Isolated Islands (Vector)',
    stateBLabel: 'Multi-Hop Graph Web',
    deepLab: { page: 'graphrag', label: 'Open Break GraphRAG Lab' },
  },
  {
    id: 5,
    num: '06',
    navLabel: 'Agentic Loops',
    kicker: 'FROM ONE-SHOT SEARCH TO ITERATION',
    title: 'Search, Critique, Refine, Verify',
    whyProblem:
      'One-shot retrieval fires a single guess. If the first lookup returns ambiguous or partial evidence, the pipeline blindly generates a flawed answer.',
    whySolved:
      'Agentic search plans sub-queries, inspects what came back, spots missing evidence, loops back with sharper tools, and verifies before speaking.',
    analogy: 'Analogy: An investigative analyst double-checking leads instead of trusting the first hit.',
    stateALabel: 'One-Shot Blind Fire',
    stateBLabel: 'Agentic Verify Loop',
    deepLab: { page: 'agentic', label: 'Open Agentic Control Lab' },
  },
  {
    id: 6,
    num: '07',
    navLabel: 'Holistic Atlas',
    kicker: 'THE COMPLETE ARCHITECTURE MAP',
    title: 'Zoom Into Any Pillar of the RAG Universe',
    whyProblem:
      'Production RAG is a living chain: a 10% error at chunking, retrieval, permissions, or attention compounds into system failure. Click any constellation node to dive deeper.',
    whySolved:
      'Master every layer visually: click any orbiting constellation below to enter its live interactive simulator, or zoom in and out to inspect the full flow.',
    analogy: 'Click any constellation node on the canvas to launch its interactive engineering lab.',
    stateALabel: 'Overview Constellations',
    stateBLabel: 'Live Query Flow',
    deepLab: { page: 'compare', label: 'Open Myths & 23 Techniques' },
  },
];

interface AtlasNodeHotspot {
  id: string;
  label: string;
  sub: string;
  page: PageId;
  nx: number; // normalized -1..1
  ny: number; // normalized -1..1
  color: string;
}

const ATLAS_HOTSPOTS: AtlasNodeHotspot[] = [
  { id: 'chunk', label: 'Chunking', sub: 'Boundary Slicing', page: 'chunking', nx: -0.66, ny: -0.34, color: '#7C3AED' },
  { id: 'embed', label: 'Embeddings', sub: 'Hybrid & Cones', page: 'embeddings', nx: -0.22, ny: -0.52, color: '#2563EB' },
  { id: 'graph', label: 'GraphRAG', sub: 'Multi-Hop Web', page: 'graphrag', nx: 0.28, ny: -0.46, color: '#059669' },
  { id: 'agent', label: 'Agentic AI', sub: 'Verify Loops', page: 'agentic', nx: 0.68, ny: -0.14, color: '#0891B2' },
  { id: 'rot', label: 'Context Rot', sub: 'Attention Dip', page: 'context-rot', nx: 0.42, ny: 0.46, color: '#E11D48' },
  { id: 'acl', label: 'ACL & SLMs', sub: 'Security & Cost', page: 'systems', nx: -0.12, ny: 0.52, color: '#D97706' },
  { id: 'myths', label: 'Myths & 23', sub: 'Full Taxonomy', page: 'compare', nx: -0.62, ny: 0.34, color: '#111113' },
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

const PARTICLE_COUNT = 220;

// Deterministic pseudo-random helper so formations stay sculptural and clean
function hash01(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function assignFormationTargets(
  particles: Particle[],
  chapter: number,
  solved: boolean,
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

    if (chapter === 0) {
      // CHAPTER 1: FROZEN MIND VS LIVING WORLD
      if (i < 115) {
        // Dense static core sphere (AI weights)
        const rad = Math.sqrt(r1) * s * 0.46;
        const a = r2 * Math.PI * 2 + t * (solved ? 0.14 : 0.03);
        p.tx = cx - s * 0.28 + Math.cos(a) * rad;
        p.ty = cy + Math.sin(a) * rad;
        p.tr = 2.1 + r1 * 1.4;
        p.role = i < 18 && solved ? 'signal' : 'ink';
        p.group = 0;
      } else if (i < 185) {
        // Living outer world facts orbiting outside
        const orbitR = s * (0.72 + (i % 5) * 0.08);
        const a = angle * 2.2 + t * 0.42;
        if (solved && i < 145) {
          // Streaming bridge into the AI brain!
          const prog = ((t * 0.55 + (i - 115) / 30) % 1);
          const bx = (cx + s * 0.68) * (1 - prog) + (cx - s * 0.28) * prog;
          const by = cy + Math.sin(prog * Math.PI) * -s * 0.28 + (r1 - 0.5) * 18;
          p.tx = bx;
          p.ty = by;
          p.tr = 3.1;
          p.role = 'signal';
          p.group = 1;
        } else {
          p.tx = cx + s * 0.68 + Math.cos(a) * (orbitR * 0.36);
          p.ty = cy + Math.sin(a) * (orbitR * 0.52);
          p.tr = 2.2;
          p.role = solved ? 'accent' : 'danger';
          p.group = 2;
        }
      } else {
        // Barrier wall (broken in solved mode -> Answer crystal)
        const idx = i - 185;
        if (!solved) {
          p.tx = cx + s * 0.24 + (r1 - 0.5) * 6;
          p.ty = cy + ((idx / 35) - 0.5) * s * 1.35;
          p.tr = 2.6;
          p.role = 'danger';
          p.group = 3;
        } else {
          const a2 = (idx / 35) * Math.PI * 2 + t * 0.5;
          const cr = s * 0.24 * (0.6 + 0.4 * Math.cos(a2 * 3));
          p.tx = cx + s * 0.72 + Math.cos(a2) * cr;
          p.ty = cy + Math.sin(a2) * cr;
          p.tr = 2.9;
          p.role = 'signal';
          p.group = 3;
        }
      }
    } else if (chapter === 1) {
      // CHAPTER 2: THE CONTEXT PROBLEM (U-SHAPED ATTENTION DIP VS FOCUSED LENS)
      if (!solved) {
        // Flood of noisy tokens forming a U-shaped attention wave
        const xNorm = u * 2 - 1; // -1 to 1
        const px = cx + xNorm * s * 1.32;
        const uCurve = (xNorm * xNorm) * -s * 0.62 + s * 0.26;
        const scatter = (r1 - 0.5) * (1 - Math.abs(xNorm) * 0.65) * s * 0.48;
        p.tx = px;
        p.ty = cy + uCurve + scatter + Math.sin(t * 1.6 + p.phase) * 3;
        const inMiddle = Math.abs(xNorm) < 0.34;
        if (i >= 106 && i <= 114) {
          // Gold answer buried and faded in the middle!
          p.tr = 3.8;
          p.role = 'danger';
          p.group = 9;
        } else {
          p.tr = inMiddle ? 1.7 : 2.8;
          p.role = inMiddle ? 'muted' : 'ink';
          p.group = inMiddle ? 1 : 0;
        }
      } else {
        // 5 sharp focused clusters around center spotlight
        if (i < 150) {
          const cluster = i % 5;
          const cAngle = (cluster / 5) * Math.PI * 2 - Math.PI / 2 + t * 0.12;
          const dist = s * 0.52;
          const spread = (r1 * 22);
          const sa = r2 * Math.PI * 2;
          p.tx = cx + Math.cos(cAngle) * dist + Math.cos(sa) * spread;
          p.ty = cy + Math.sin(cAngle) * dist + Math.sin(sa) * spread;
          p.tr = cluster === 0 ? 3.2 : 2.5;
          p.role = cluster === 0 ? 'signal' : 'ink';
          p.group = cluster;
        } else {
          // Discarded noise pushed softly to far faint rim
          const a = angle + t * 0.08;
          p.tx = cx + Math.cos(a) * s * 1.28;
          p.ty = cy + Math.sin(a) * s * 0.92;
          p.tr = 1.4;
          p.role = 'muted';
          p.group = 8;
        }
      }
    } else if (chapter === 2) {
      // CHAPTER 3: CHUNKING (BLIND FIXED CUTS VS SEMANTIC CONSTELLATIONS)
      if (!solved) {
        // Rigid 4 columns severed with red fault gaps
        const col = Math.floor(u * 4);
        const colX = cx + (col - 1.5) * (s * 0.68);
        const localIdx = i % 55;
        const row = Math.floor(localIdx / 5);
        const c = localIdx % 5;
        const isCutEdge = c === 0 || c === 4;
        p.tx = colX + (c - 2) * 18 + (isCutEdge ? (c === 0 ? -7 : 7) : 0);
        p.ty = cy + (row - 5) * 17 + Math.sin(t * 2 + col) * (isCutEdge ? 4 : 1);
        p.tr = isCutEdge ? 3.0 : 2.1;
        p.role = isCutEdge ? 'danger' : 'ink';
        p.group = col;
      } else {
        // 4 organic, cohesive semantic constellations with bright header stars
        const g = i % 4;
        const gx = cx + (g - 1.5) * (s * 0.68);
        const gy = cy + (g % 2 === 0 ? -s * 0.14 : s * 0.14);
        const isHeader = i < 16;
        const rad = isHeader ? 0 : (16 + r1 * 48);
        const a = r2 * Math.PI * 2 + t * 0.22 * (g % 2 === 0 ? 1 : -1);
        p.tx = gx + Math.cos(a) * rad;
        p.ty = gy + Math.sin(a) * rad;
        p.tr = isHeader ? 5.2 : 2.3;
        p.role = isHeader ? 'signal' : g === 1 ? 'accent' : 'ink';
        p.group = g;
      }
    } else if (chapter === 3) {
      // CHAPTER 4: EMBEDDINGS (ANISOTROPY CROWDED CONE VS HYBRID + RERANKER)
      if (!solved) {
        // Narrow congested wedge (anisotropy!)
        const coneAngle = -0.32 + r1 * 0.44;
        const dist = s * (0.22 + r2 * 0.96);
        p.tx = cx - s * 0.55 + Math.cos(coneAngle) * dist;
        p.ty = cy + s * 0.12 + Math.sin(coneAngle) * dist;
        p.tr = i < 12 ? 3.4 : 2.2;
        p.role = i < 12 ? 'accent' : i < 36 ? 'danger' : 'ink';
        p.group = 0;
      } else {
        // Full 360 gallery bloom + 3 Reranked Gold stars locked to center query
        if (i < 24) {
          // Top 3 Reranked Gold clusters locked onto Query
          const slot = i % 3;
          const a = (slot / 3) * Math.PI * 2 + t * 0.4;
          p.tx = cx + Math.cos(a) * s * 0.28 + (r1 - 0.5) * 14;
          p.ty = cy + Math.sin(a) * s * 0.28 + (r2 - 0.5) * 14;
          p.tr = 3.5;
          p.role = 'signal';
          p.group = 1;
        } else {
          // Cleanly separated domain neighborhoods around perimeter
          const cluster = i % 6;
          const ca = (cluster / 6) * Math.PI * 2 + 0.3;
          const px = cx + Math.cos(ca) * s * 0.88 + (r1 - 0.5) * 56;
          const py = cy + Math.sin(ca) * s * 0.68 + (r2 - 0.5) * 44;
          p.tx = px;
          p.ty = py;
          p.tr = 2.0;
          p.role = cluster === 0 ? 'accent' : 'muted';
          p.group = cluster + 2;
        }
      }
    } else if (chapter === 4) {
      // CHAPTER 5: GRAPHRAG (3 ISOLATED ISLANDS VS CONNECTED MULTI-HOP WEB)
      const hubs = [
        { x: cx - s * 0.92, y: cy + s * 0.1 },
        { x: cx, y: cy - s * 0.32 },
        { x: cx + s * 0.92, y: cy + s * 0.12 },
      ];
      if (solved && i >= 180) {
        // Animated signal particles traveling across the 2 graph bridges!
        const hop = i < 200 ? 0 : 1;
        const from = hubs[hop];
        const to = hubs[hop + 1];
        const prog = ((t * 0.65 + (i % 20) / 20) % 1);
        p.tx = from.x * (1 - prog) + to.x * prog;
        p.ty = from.y * (1 - prog) + to.y * prog + Math.sin(prog * Math.PI) * -14;
        p.tr = 3.3;
        p.role = 'signal';
        p.group = 5;
      } else {
        const hIdx = i % 3;
        const hub = hubs[hIdx];
        const rad = 14 + r1 * (s * 0.34);
        const a = r2 * Math.PI * 2 + t * 0.18 * (hIdx === 1 ? -1 : 1);
        p.tx = hub.x + Math.cos(a) * rad;
        p.ty = hub.y + Math.sin(a) * rad;
        const active = hIdx === 0 || solved;
        p.tr = i < 9 ? 4.6 : active ? 2.5 : 1.7;
        p.role = !active ? 'muted' : hIdx === 0 ? 'accent' : hIdx === 1 ? 'ink' : 'signal';
        p.group = hIdx;
      }
    } else if (chapter === 5) {
      // CHAPTER 6: AGENTIC LOOPS (ONE-SHOT STRAIGHT BEAM VS ORBITAL VERIFY LOOP)
      if (!solved) {
        // Straight line firing left -> hits dead wall at right and scatters
        const prog = u;
        if (prog < 0.72) {
          p.tx = cx - s * 1.15 + prog * s * 2.55;
          p.ty = cy + (r1 - 0.5) * 16;
          p.tr = 2.4;
          p.role = 'ink';
        } else {
          // Dead end splash
          p.tx = cx + s * 0.74 + (r1 - 0.5) * 44;
          p.ty = cy + (r2 - 0.5) * s * 0.9;
          p.tr = 2.6;
          p.role = 'danger';
        }
        p.group = 0;
      } else {
        // Elegant figure-eight / orbital verification loop (Plan -> Search -> Critique -> Verify)
        const loopT = angle + t * 0.65;
        const rx = s * 0.95;
        const ry = s * 0.52;
        if (i < 160) {
          p.tx = cx + Math.cos(loopT) * rx + (r1 - 0.5) * 18;
          p.ty = cy + Math.sin(loopT) * ry + (r2 - 0.5) * 18;
          p.tr = i % 8 === 0 ? 3.8 : 2.3;
          p.role = i % 8 === 0 ? 'signal' : 'ink';
          p.group = 1;
        } else {
          // Verified inner crystal core
          const a2 = (i / 60) * Math.PI * 2 - t * 0.4;
          const cr = s * 0.22 * (0.65 + 0.35 * Math.sin(a2 * 4));
          p.tx = cx + Math.cos(a2) * cr;
          p.ty = cy + Math.sin(a2) * cr;
          p.tr = 2.8;
          p.role = 'accent';
          p.group = 2;
        }
      }
    } else {
      // CHAPTER 7: HOLISTIC ATLAS CONSTELLATION UNIVERSE
      if (i < 175) {
        const hIdx = i % ATLAS_HOTSPOTS.length;
        const spot = ATLAS_HOTSPOTS[hIdx];
        const hx = cx + spot.nx * s * 1.25;
        const hy = cy + spot.ny * s * 0.98;
        const rad = 12 + r1 * 34;
        const a = r2 * Math.PI * 2 + t * 0.25;
        p.tx = hx + Math.cos(a) * rad;
        p.ty = hy + Math.sin(a) * rad;
        p.tr = 2.2;
        p.role = hIdx === 2 || hIdx === 3 ? 'signal' : hIdx === 4 ? 'danger' : 'ink';
        p.group = hIdx;
      } else {
        // Flowing orbital stream linking all constellations
        const seg = (i - 175) % ATLAS_HOTSPOTS.length;
        const aSpot = ATLAS_HOTSPOTS[seg];
        const bSpot = ATLAS_HOTSPOTS[(seg + 1) % ATLAS_HOTSPOTS.length];
        const prog = ((t * 0.4 + (i % 7) / 7) % 1);
        p.tx = cx + (aSpot.nx * (1 - prog) + bSpot.nx * prog) * s * 1.25;
        p.ty = cy + (aSpot.ny * (1 - prog) + bSpot.ny * prog) * s * 0.98;
        p.tr = 2.8;
        p.role = solved ? 'signal' : 'accent';
        p.group = 9;
      }
    }
  }
}

export const ParticleStoryExperience: React.FC<ParticleStoryExperienceProps> = ({
  onNavigate,
}) => {
  const [chapter, setChapter] = useState<number>(0);
  const [solved, setSolved] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const touchStartXRef = useRef<number | null>(null);

  const current = CHAPTERS[chapter];

  // Track dark mode class cleanly so Canvas colors stay razor-sharp
  useEffect(() => {
    const sync = () => setDarkMode(document.documentElement.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setChapter((c) => Math.min(CHAPTERS.length - 1, c + 1));
        setSolved(false);
      } else if (e.key === 'ArrowLeft') {
        setChapter((c) => Math.max(0, c - 1));
        setSolved(false);
      } else if (e.key === ' ') {
        e.preventDefault();
        setSolved((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Reset zoom softly when switching chapters
  const goToChapter = (next: number) => {
    setChapter(next);
    setSolved(false);
    setZoom(1);
  };

  // 60fps Particle Morphing Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 420;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || 800;
      height = container.clientHeight || 420;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Initialize particles once
    if (particlesRef.current.length === 0) {
      particlesRef.current = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        x: width * 0.5 + (hash01(i, 7) - 0.5) * width * 0.6,
        y: height * 0.5 + (hash01(i, 8) - 0.5) * height * 0.6,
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

      assignFormationTargets(particles, chapter, solved, width, height, t);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Apply smooth center zoom transform
      ctx.translate(width * 0.5, height * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-width * 0.5, -height * 0.5);

      const isDark = darkMode;
      const inkColor = isDark ? 'rgba(250,250,250,0.88)' : 'rgba(9,9,11,0.86)';
      const mutedColor = isDark ? 'rgba(161,161,170,0.34)' : 'rgba(113,113,122,0.32)';
      const accentColor = isDark ? '#60A5FA' : '#2563EB';
      const signalColor = isDark ? '#34D399' : '#059669';
      const dangerColor = isDark ? '#FB7185' : '#E11D48';
      const lineStroke = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(9,9,11,0.085)';

      // Subtle architectural guide rings & chapter-specific minimalism annotations
      const cx = width * 0.5;
      const cy = height * 0.5;
      const s = Math.min(width * 0.42, height * 0.41);

      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(9,9,11,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.92, 0, Math.PI * 2);
      ctx.stroke();

      // Chapter-specific clean geometric anchors
      if (chapter === 0) {
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = isDark ? '#A1A1AA' : '#52525B';
        ctx.fillText('FROZEN AI WEIGHTS', cx - s * 0.28, cy + s * 0.8);
        ctx.fillStyle = solved ? signalColor : dangerColor;
        ctx.fillText(solved ? 'LIVE VERIFIED FACTS' : 'UNSEEN LIVE WORLD', cx + s * 0.68, cy + s * 0.8);
      } else if (chapter === 1) {
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = solved ? signalColor : dangerColor;
        ctx.fillText(
          solved ? 'TOP 5 RERANKED SIGNALS (94% RECALL)' : 'MIDDLE ATTENTION FOG (46% RECALL)',
          cx,
          cy + s * 0.84,
        );
      } else if (chapter === 2) {
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = solved ? signalColor : dangerColor;
        ctx.fillText(
          solved ? 'INTACT SEMANTIC CONSTELLATIONS' : 'SEVERED BOUNDARIES (ORPHANED MEANING)',
          cx,
          cy + s * 0.86,
        );
      } else if (chapter === 3) {
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = solved ? signalColor : dangerColor;
        ctx.fillText(
          solved ? 'HYBRID BM25 + VECTOR + RERANK LOCK' : 'ANISOTROPIC CONE COLLAPSE',
          cx,
          cy + s * 0.88,
        );
      } else if (chapter === 4) {
        const hubs = [
          { x: cx - s * 0.92, y: cy + s * 0.1, label: 'FILE A: SUPPLIER' },
          { x: cx, y: cy - s * 0.32, label: 'FILE B: DELAY' },
          { x: cx + s * 0.92, y: cy + s * 0.12, label: 'FILE C: PENALTY' },
        ];
        if (solved) {
          ctx.strokeStyle = isDark ? 'rgba(52,211,153,0.45)' : 'rgba(5,150,105,0.42)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(hubs[0].x, hubs[0].y);
          ctx.lineTo(hubs[1].x, hubs[1].y);
          ctx.lineTo(hubs[2].x, hubs[2].y);
          ctx.stroke();
        }
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        hubs.forEach((hb, idx) => {
          ctx.fillStyle = idx === 0 || solved ? (isDark ? '#FAFAFA' : '#09090B') : mutedColor;
          ctx.fillText(hb.label, hb.x, hb.y + s * 0.48);
        });
      } else if (chapter === 5) {
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = solved ? signalColor : dangerColor;
        ctx.fillText(
          solved ? 'PLAN -> SEARCH -> CRITIQUE -> VERIFY' : 'ONE-SHOT LOOKUP STOPS AT DEAD END',
          cx,
          cy + s * 0.84,
        );
      }

      // Spring-damping physics update + gentle cursor ripple
      const ptr = pointerRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        p.vx = (p.vx + dx * 0.068) * 0.78;
        p.vy = (p.vy + dy * 0.068) * 0.78;

        if (ptr.active) {
          const mx = (ptr.x - width * 0.5) / zoom + width * 0.5;
          const my = (ptr.y - height * 0.5) / zoom + height * 0.5;
          const rx = p.x - mx;
          const ry = p.y - my;
          const d2 = rx * rx + ry * ry;
          if (d2 < 6400 && d2 > 1) {
            const f = (1 - Math.sqrt(d2) / 80) * 1.9;
            p.vx += (rx / Math.sqrt(d2)) * f;
            p.vy += (ry / Math.sqrt(d2)) * f;
          }
        }

        p.x += p.vx;
        p.y += p.vy;
        p.r += (p.tr - p.r) * 0.12;
      }

      // Crisp hairline constellation edges between nearby particles of same group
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
          if (dx * dx + dy * dy < 2400) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.stroke();

      // Render crisp minimalist particles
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
  }, [chapter, solved, zoom, darkMode]);

  return (
    <div
      className="w-full max-w-[1120px] mx-auto flex flex-col gap-3 sm:gap-4"
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const diff = endX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(diff) > 54) {
          if (diff < 0 && chapter < CHAPTERS.length - 1) goToChapter(chapter + 1);
          if (diff > 0 && chapter > 0) goToChapter(chapter - 1);
        }
      }}
    >
      {/* Minimalist Top Chapter Rail */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <div className="flex items-center gap-1 sm:gap-1.5">
          {CHAPTERS.map((c) => {
            const active = c.id === chapter;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => goToChapter(c.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="font-mono opacity-65 mr-1">{c.num}</span>
                <span>{c.navLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Holistic Atlas Jump */}
        <button
          type="button"
          onClick={() => goToChapter(6)}
          className={`hidden sm:inline-flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
            chapter === 6
              ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
              : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-zinc-950 dark:hover:border-white'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Full Atlas</span>
        </button>
      </div>

      {/* Main Gallery Stage Card (Minimalist Monochrome + Live 60fps Particle Canvas) */}
      <div className="studio-card-bold overflow-hidden flex flex-col">
        {/* Compact Editorial Header */}
        <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-color)]">
          <div className="space-y-1">
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {current.num} / 07 &nbsp; {current.kicker}
            </div>
            <AnimatePresence mode="wait">
              <motion.h1
                key={current.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-tight"
              >
                {current.title}
              </motion.h1>
            </AnimatePresence>
          </div>

          {/* Primary State Morph Switch */}
          <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)] self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setSolved(false)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                !solved
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {current.stateALabel}
            </button>
            <button
              type="button"
              onClick={() => setSolved(true)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                solved
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {current.stateBLabel}
            </button>
          </div>
        </div>

        {/* Interactive 60fps Particle Canvas Stage */}
        <div
          ref={containerRef}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current = {
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              active: true,
            };
          }}
          onMouseLeave={() => {
            pointerRef.current.active = false;
          }}
          className="relative w-full h-[310px] sm:h-[380px] bg-[var(--bg-page)] overflow-hidden select-none"
        >
          <canvas ref={canvasRef} className="block w-full h-full" />

          {/* Interactive Clickable Constellation Hotspots on Chapter 7 */}
          {chapter === 6 && (
            <>
              {/* Desktop: Orbital Constellation Pills */}
              <div className="hidden sm:block absolute inset-0 pointer-events-none">
                {ATLAS_HOTSPOTS.map((spot) => {
                  const leftPct = 50 + spot.nx * 36 * zoom;
                  const topPct = 50 + spot.ny * 36 * zoom;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => onNavigate(spot.page)}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full bg-[var(--bg-card)]/92 backdrop-blur-md border border-[var(--border-color)] hover:border-zinc-950 dark:hover:border-white shadow-sm hover:scale-105 transition-all cursor-pointer text-center"
                    >
                      <div className="text-xs font-bold text-[var(--text-primary)] leading-none whitespace-nowrap">
                        {spot.label}
                      </div>
                      <div className="text-[9.5px] font-mono text-[var(--text-muted)] mt-0.5 leading-none whitespace-nowrap">
                        {spot.sub}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Mobile: Clean Zero-Overlap Pill Cloud over Live Particles */}
              <div className="sm:hidden absolute inset-0 flex flex-wrap items-center justify-center content-center gap-2 px-3 pb-10">
                {ATLAS_HOTSPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => onNavigate(spot.page)}
                    className="px-3 py-1.5 rounded-full bg-[var(--bg-card)]/92 backdrop-blur-md border border-[var(--border-color)] shadow-xs active:scale-95 transition-transform cursor-pointer text-center"
                  >
                    <div className="text-[11.5px] font-bold text-[var(--text-primary)] leading-none whitespace-nowrap">
                      {spot.label}
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Subtle Gallery Zoom Controls (Bottom Right of Canvas) */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1 p-1 rounded-full bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-color)] shadow-xs">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Zoom out canvas"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[10.5px] font-bold px-1 text-[var(--text-muted)]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Zoom in canvas"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-pointer"
                aria-label="Reset zoom"
                title="Reset zoom"
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Subtle Interactive Hint (Bottom Left of Canvas) */}
          <div className="hidden sm:flex items-center gap-1.5 absolute bottom-3 left-4 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] pointer-events-none">
            <Sparkles className="w-3 h-3" />
            <span>Move cursor to ripple particles &nbsp; Space to morph</span>
          </div>
        </div>

        {/* Crisp 1-Sentence Philosophical / Technical Why + Navigation Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <p className="text-sm sm:text-[15px] text-[var(--text-primary)] leading-snug font-medium">
                {solved ? current.whySolved : current.whyProblem}
              </p>
              <p className="text-xs font-mono text-[var(--text-muted)]">
                {current.analogy}
              </p>
            </div>

            {current.deepLab && (
              <button
                type="button"
                onClick={() => onNavigate(current.deepLab!.page)}
                className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--border-color)] hover:border-zinc-950 dark:hover:border-white text-xs font-bold text-[var(--text-primary)] cursor-pointer transition-colors"
              >
                <span>{current.deepLab.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Ultra-Smooth Prev / Progress / Next Bar */}
          <div className="pt-2 border-t border-[var(--border-color)]/70 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={chapter === 0}
              onClick={() => goToChapter(Math.max(0, chapter - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] disabled:opacity-35 text-xs sm:text-sm font-bold text-[var(--text-primary)] cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('papers')}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Research Papers</span>
              </button>
              <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                {chapter + 1} / {CHAPTERS.length}
              </span>
            </div>

            {chapter < CHAPTERS.length - 1 ? (
              <button
                type="button"
                onClick={() => goToChapter(chapter + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs sm:text-sm font-bold cursor-pointer transition-opacity"
              >
                <span>Next: {CHAPTERS[chapter + 1].navLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs sm:text-sm font-bold cursor-pointer transition-opacity"
              >
                <span>Enter Live Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
