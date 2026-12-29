import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Compass,
  Maximize2,
  Minus,
  Move,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';

export type PageId =
  | 'overview'
  | 'pipeline'
  | 'chunking'
  | 'embeddings'
  | 'graphrag'
  | 'context-rot'
  | 'agentic'
  | 'taxonomy'
  | 'systems'
  | 'myths'
  | 'capabilities'
  | 'papers';

interface UniverseCanvasMapProps {
  onNavigate: (page: PageId) => void;
}

type SignalTrace = 'naive' | 'graph' | 'agentic';

interface MapNode {
  id: PageId;
  num: string;
  title: string;
  visualTag: string;
  zone: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  activeIn: SignalTrace[];
  hasRiskInNaive?: boolean;
}

const WORLD_W = 1660;
const WORLD_H = 920;

const MAP_NODES: MapNode[] = [
  // Zone 1: Ingest & Signal Cascade
  {
    id: 'pipeline',
    num: '01',
    title: '7-Stage Cascade',
    visualTag: 'P = P1 × ... × P7 Decay',
    zone: 'INGEST',
    x: 68,
    y: 120,
    w: 235,
    h: 124,
    color: '#38bdf8',
    activeIn: ['naive', 'graph', 'agentic'],
    hasRiskInNaive: true,
  },
  {
    id: 'chunking',
    num: '02',
    title: 'Chunking Lab',
    visualTag: 'Fixed vs Contextual vs Late',
    zone: 'INGEST',
    x: 68,
    y: 325,
    w: 235,
    h: 124,
    color: '#8b5cf6',
    activeIn: ['naive', 'graph', 'agentic'],
    hasRiskInNaive: true,
  },

  // Zone 2: Retrieval Engines
  {
    id: 'embeddings',
    num: '03',
    title: 'Latent Space & ANN',
    visualTag: 'Anisotropy, RRF, ColBERT',
    zone: 'RETRIEVE',
    x: 418,
    y: 95,
    w: 250,
    h: 128,
    color: '#06b6d4',
    activeIn: ['naive', 'graph', 'agentic'],
    hasRiskInNaive: true,
  },
  {
    id: 'graphrag',
    num: '04',
    title: 'GraphRAG & Limits',
    visualTag: 'Leiden, HippoRAG, Supernodes',
    zone: 'GRAPH',
    x: 418,
    y: 288,
    w: 250,
    h: 128,
    color: '#a855f7',
    activeIn: ['graph', 'agentic'],
  },
  {
    id: 'agentic',
    num: '06',
    title: 'Agentic Search',
    visualTag: 'CRAG, ripgrep, Tool Loops',
    zone: 'AGENT',
    x: 418,
    y: 482,
    w: 250,
    h: 128,
    color: '#10b981',
    activeIn: ['agentic'],
  },

  // Zone 3: Systems Filter & LLM Attention
  {
    id: 'systems',
    num: '08',
    title: 'SLMs & Hard Systems',
    visualTag: 'ACLs, CDC, p99, Injection',
    zone: 'SYSTEMS',
    x: 800,
    y: 190,
    w: 250,
    h: 132,
    color: '#f59e0b',
    activeIn: ['graph', 'agentic'],
  },
  {
    id: 'context-rot',
    num: '05',
    title: 'Context Rot Lab',
    visualTag: 'Attention Trough & RULER',
    zone: 'ATTENTION',
    x: 1170,
    y: 190,
    w: 255,
    h: 132,
    color: '#f43f5e',
    activeIn: ['naive', 'graph', 'agentic'],
    hasRiskInNaive: true,
  },

  // Zone 4: Truth, Myths, Taxonomy & Architecture (Lower Orbit)
  {
    id: 'myths',
    num: '09',
    title: 'Myth-Busting Arena',
    visualTag: '7 Viral RAG Myths Visualized',
    zone: 'TRUTH',
    x: 800,
    y: 468,
    w: 265,
    h: 134,
    color: '#ec4899',
    activeIn: ['naive', 'graph', 'agentic'],
  },
  {
    id: 'taxonomy',
    num: '07',
    title: '23-Technique Atlas',
    visualTag: 'Full Constellation Map',
    zone: 'ATLAS',
    x: 1170,
    y: 468,
    w: 255,
    h: 134,
    color: '#6366f1',
    activeIn: ['naive', 'graph', 'agentic'],
  },
  {
    id: 'capabilities',
    num: '10',
    title: 'Can / Cannot & Stack',
    visualTag: 'Decision Engine & Limits',
    zone: 'DECIDE',
    x: 418,
    y: 695,
    w: 265,
    h: 124,
    color: '#14b8a6',
    activeIn: ['naive', 'graph', 'agentic'],
  },
  {
    id: 'papers',
    num: '11',
    title: 'Research Paper Atlas',
    visualTag: '16 Landmark Papers (2020-26)',
    zone: 'PAPERS',
    x: 800,
    y: 695,
    w: 265,
    h: 124,
    color: '#64748b',
    activeIn: ['naive', 'graph', 'agentic'],
  },
];

interface Conduit {
  id: string;
  d: string;
  color: string;
  traces: SignalTrace[];
  speed?: string;
}

const CONDUITS: Conduit[] = [
  { id: 'c1', d: 'M 185 244 L 185 325', color: '#38bdf8', traces: ['naive', 'graph', 'agentic'], speed: '2.2s' },
  { id: 'c2', d: 'M 303 182 C 360 182, 360 158, 418 158', color: '#06b6d4', traces: ['naive', 'graph', 'agentic'], speed: '2.4s' },
  { id: 'c3', d: 'M 303 386 C 360 386, 360 352, 418 352', color: '#a855f7', traces: ['graph', 'agentic'], speed: '2.6s' },
  { id: 'c4', d: 'M 303 408 C 350 408, 350 546, 418 546', color: '#10b981', traces: ['agentic'], speed: '2.8s' },
  { id: 'c5', d: 'M 668 158 C 734 158, 734 235, 800 235', color: '#06b6d4', traces: ['graph', 'agentic'], speed: '2.5s' },
  { id: 'c5n', d: 'M 668 140 C 890 55, 1010 70, 1295 190', color: '#f43f5e', traces: ['naive'], speed: '2.1s' },
  { id: 'c6', d: 'M 668 352 C 734 352, 734 265, 800 265', color: '#a855f7', traces: ['graph', 'agentic'], speed: '2.5s' },
  { id: 'c7', d: 'M 668 546 C 740 546, 740 292, 800 292', color: '#10b981', traces: ['agentic'], speed: '2.7s' },
  { id: 'c8', d: 'M 1050 256 L 1170 256', color: '#f59e0b', traces: ['graph', 'agentic'], speed: '1.9s' },
  // Agentic self-critique feedback arc
  { id: 'c-loop', d: 'M 1297 322 C 1297 418, 740 432, 543 482', color: '#10b981', traces: ['agentic'], speed: '3.2s' },
  // Conceptual bridges to Myth-Buster & Taxonomy
  { id: 'c9', d: 'M 1297 322 L 1297 468', color: '#6366f1', traces: ['naive', 'graph', 'agentic'], speed: '3s' },
  { id: 'c10', d: 'M 925 322 L 925 468', color: '#ec4899', traces: ['naive', 'graph', 'agentic'], speed: '3s' },
  { id: 'c11', d: 'M 1065 535 L 1170 535', color: '#ec4899', traces: ['naive', 'graph', 'agentic'], speed: '2.6s' },
  { id: 'c12', d: 'M 932 602 L 932 695', color: '#64748b', traces: ['naive', 'graph', 'agentic'], speed: '3.2s' },
  { id: 'c13', d: 'M 683 757 L 800 757', color: '#14b8a6', traces: ['naive', 'graph', 'agentic'], speed: '2.8s' },
];

const TRACE_SUMMARY: Record<SignalTrace, { recall: string; p95: string; note: string; color: string }> = {
  naive: {
    recall: '31%',
    p95: '0.9s',
    note: 'Naive bypass skips reranking and ACL gates, slamming raw noisy chunks straight into Context Rot.',
    color: '#f43f5e',
  },
  graph: {
    recall: '79%',
    p95: '2.1s',
    note: 'Hybrid Vector + GraphRAG routes through SLM Rerank and ACL gates before clean attention packing.',
    color: '#a855f7',
  },
  agentic: {
    recall: '93%',
    p95: '5.4s',
    note: 'Agentic loop queries Vector, Graph, and ripgrep tools iteratively with self-critique verification.',
    color: '#10b981',
  },
};

export const UniverseCanvasMap: React.FC<UniverseCanvasMapProps> = ({ onNavigate }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [trace, setTrace] = useState<SignalTrace>('graph');
  const [hovered, setHovered] = useState<PageId | null>(null);
  const [cam, setCam] = useState<{ x: number; y: number; scale: number }>({
    x: 0,
    y: 0,
    scale: 0.72,
  });

  // Pointer & pinch tracking refs
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; camX: number; camY: number; moved: boolean } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number; midX: number; midY: number; camX: number; camY: number } | null>(null);

  const fitToViewport = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const padX = rect.width < 640 ? 20 : 48;
    const padY = rect.width < 640 ? 115 : 120;
    const fitScale = Math.min(
      (rect.width - padX) / WORLD_W,
      (rect.height - padY) / WORLD_H,
    );
    const scale = Math.max(0.22, Math.min(0.95, fitScale));
    const x = (rect.width - WORLD_W * scale) / 2;
    const y = (rect.height - WORLD_H * scale) / 2 + 16;
    setCam({ x, y, scale });
  }, []);

  useEffect(() => {
    fitToViewport();
    const onResize = () => fitToViewport();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitToViewport]);

  const flyToRegion = (worldCenterX: number, worldCenterY: number, targetScale = 1.05) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = Math.max(0.45, Math.min(1.65, targetScale));
    setCam({
      scale: s,
      x: rect.width / 2 - worldCenterX * s,
      y: rect.height / 2 - worldCenterY * s,
    });
  };

  const zoomBy = (factor: number, originX?: number, originY?: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ox = originX ?? rect.width / 2;
    const oy = originY ?? rect.height / 2;
    setCam((prev) => {
      const nextScale = Math.max(0.32, Math.min(2.0, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: ox - (ox - prev.x) * ratio,
        y: oy - (oy - prev.y) * ratio,
      };
    });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    zoomBy(factor, e.clientX - rect.left, e.clientY - rect.top);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        camX: cam.x,
        camY: cam.y,
        moved: false,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = containerRef.current?.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        scale: cam.scale,
        midX,
        midY,
        camX: cam.x,
        camY: cam.y,
      };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const p = pinchStartRef.current;
      const nextScale = Math.max(0.22, Math.min(2.0, p.scale * (dist / p.dist)));
      const ratio = nextScale / p.scale;
      setCam({
        scale: nextScale,
        x: p.midX - (p.midX - p.camX) * ratio,
        y: p.midY - (p.midY - p.camY) * ratio,
      });
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (!dragStartRef.current.moved && Math.hypot(dx, dy) > 6) {
        dragStartRef.current.moved = true;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore if unsupported
        }
      }
      if (dragStartRef.current.moved) {
        setCam((prev) => ({
          ...prev,
          x: dragStartRef.current!.camX + dx,
          y: dragStartRef.current!.camY + dy,
        }));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      window.setTimeout(() => {
        dragStartRef.current = null;
      }, 20);
    }
  };

  const handleNodeClick = (id: PageId) => {
    if (dragStartRef.current?.moved) return;
    onNavigate(id);
  };

  const activeInfo = TRACE_SUMMARY[trace];

  return (
    <div className="space-y-3.5">
      {/* Artistic Top Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/12 border border-cyan-500/30 text-[11px] font-mono font-bold text-[var(--accent-blue)] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            INTERACTIVE PAN &amp; ZOOM UNIVERSE ATLAS
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            The Entire Context Engineering Universe
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            layoutId="universe-trace"
            value={trace}
            onChange={setTrace}
            accent={trace === 'naive' ? 'crimson' : trace === 'graph' ? 'violet' : 'emerald'}
            size="sm"
            options={[
              { id: 'naive', label: 'Trace Naive RAG', badge: '31%' },
              { id: 'graph', label: 'Hybrid + GraphRAG', badge: '79%' },
              { id: 'agentic', label: 'Agentic Loop', badge: '93%' },
            ]}
          />
          <button
            type="button"
            onClick={() => onNavigate('myths')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-500 hover:to-violet-500 text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Myth Buster
          </button>
        </div>
      </div>

      {/* HUGE INTERACTIVE PAN / ZOOM WORLD CANVAS */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative studio-card studio-canvas overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing h-[calc(100vh-248px)] min-h-[410px] max-h-[640px]"
      >
        {/* Top Floating Signal Telemetry Pill */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        >
          <div className="pointer-events-auto glass-dock px-3.5 py-2 rounded-2xl flex items-center gap-2.5 max-w-xl">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
              style={{ backgroundColor: activeInfo.color }}
            />
            <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] leading-snug">
              {activeInfo.note}
            </span>
          </div>

          {/* Quick-Fly Zone Pills */}
          <div className="pointer-events-auto hidden md:flex items-center gap-1 p-1 rounded-2xl glass-dock">
            {[
              { label: 'Fit All', fn: fitToViewport },
              { label: 'Ingest', fn: () => flyToRegion(200, 290, 1.05) },
              { label: 'Vectors', fn: () => flyToRegion(540, 200, 1.05) },
              { label: 'GraphRAG', fn: () => flyToRegion(540, 400, 1.05) },
              { label: 'Attention', fn: () => flyToRegion(1160, 260, 1.05) },
              { label: 'Myths', fn: () => flyToRegion(940, 540, 1.05) },
            ].map((z) => (
              <button
                key={z.label}
                type="button"
                onClick={z.fn}
                className="px-2.5 py-1 rounded-xl text-xs font-mono font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        {/* TRANSFORMABLE WORLD LAYER */}
        <div
          style={{
            width: WORLD_W,
            height: WORLD_H,
            transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`,
            transformOrigin: '0 0',
          }}
          className="absolute top-0 left-0 will-change-transform"
        >
          <svg
            viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
            width={WORLD_W}
            height={WORLD_H}
            className="overflow-visible"
          >
            <defs>
              <filter id="nodeGlow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Constellation Ambient Backplates */}
            <rect x="40" y="65" width="290" height="415" rx="28" fill="rgba(56,189,248,0.04)" stroke="rgba(56,189,248,0.18)" strokeDasharray="6 6" />
            <text x="64" y="96" fill="#38bdf8" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              I. INGEST &amp; SIGNAL FRACTURE
            </text>

            <rect x="388" y="55" width="312" height="585" rx="28" fill="rgba(168,85,247,0.04)" stroke="rgba(168,85,247,0.18)" strokeDasharray="6 6" />
            <text x="412" y="82" fill="#a855f7" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              II. RETRIEVAL &amp; GRAPH PARADIGMS
            </text>

            <rect x="768" y="132" width="688" height="222" rx="28" fill="rgba(244,63,94,0.04)" stroke="rgba(244,63,94,0.20)" strokeDasharray="6 6" />
            <text x="794" y="164" fill="#fb7185" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              III. SYSTEMS GATES &amp; LLM ATTENTION WINDOW
            </text>

            <rect x="768" y="415" width="688" height="218" rx="28" fill="rgba(236,72,153,0.04)" stroke="rgba(236,72,153,0.18)" strokeDasharray="6 6" />
            <text x="794" y="446" fill="#f472b6" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              IV. MYTH BUSTING &amp; FULL TAXONOMY
            </text>

            {/* Animated Signal Conduits + Orbiting Light Particles */}
            {CONDUITS.map((c) => {
              const isActive = c.traces.includes(trace);
              return (
                <g key={c.id} opacity={isActive ? 1 : 0.16}>
                  <path
                    d={c.d}
                    fill="none"
                    stroke={c.color}
                    strokeWidth={isActive ? 3.5 : 2}
                    strokeLinecap="round"
                    className={isActive ? 'animate-dash-flow' : ''}
                  />
                  {isActive && (
                    <circle r="5" fill={c.color} filter="url(#nodeGlow)">
                      <animateMotion dur={c.speed || '2.5s'} repeatCount="indefinite" path={c.d} />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Naive Bypass Callout */}
            {trace === 'naive' && (
              <g>
                <rect x="822" y="64" width="236" height="28" rx="14" fill="#e11d48" />
                <text x="940" y="82" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                  BYPASSES RERANK &amp; ACL GATES
                </text>
              </g>
            )}

            {/* Agentic Feedback Label */}
            {trace === 'agentic' && (
              <g>
                <rect x="862" y="380" width="248" height="28" rx="14" fill="#059669" />
                <text x="986" y="398" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                  SELF-CRITIQUE &amp; RETRY LOOP
                </text>
              </g>
            )}

            {/* Clickable Studio World Nodes */}
            {MAP_NODES.map((node) => {
              const isActive = node.activeIn.includes(trace);
              const isHov = hovered === node.id;
              const border = isHov ? node.color : isActive ? node.color : 'var(--border-strong)';

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => setHovered(node.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => handleNodeClick(node.id)}
                  className="cursor-pointer"
                  opacity={isActive || isHov ? 1 : 0.42}
                >
                  {/* Hover Halo */}
                  {isHov && (
                    <rect
                      x={node.x - 5}
                      y={node.y - 5}
                      width={node.w + 10}
                      height={node.h + 10}
                      rx={24}
                      fill="none"
                      stroke={node.color}
                      strokeWidth="2.5"
                      strokeOpacity="0.65"
                    />
                  )}

                  {/* Card Body */}
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={node.h}
                    rx={20}
                    fill="var(--bg-card)"
                    stroke={border}
                    strokeWidth={isHov ? 3 : 2}
                  />

                  {/* Top Accent Strip */}
                  <rect
                    x={node.x + 16}
                    y={node.y + 15}
                    width={78}
                    height={22}
                    rx={8}
                    fill={node.color}
                  />
                  <text
                    x={node.x + 55}
                    y={node.y + 30}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.num} {node.zone}
                  </text>

                  {/* Risk beacon when Naive RAG fails here */}
                  {trace === 'naive' && node.hasRiskInNaive && (
                    <g>
                      <circle cx={node.x + node.w - 22} cy={node.y + 26} r="9" fill="#e11d48" />
                      <text x={node.x + node.w - 22} y={node.y + 30} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">
                        !
                      </text>
                    </g>
                  )}

                  {/* Title */}
                  <text
                    x={node.x + 16}
                    y={node.y + 66}
                    fill="var(--text-primary)"
                    fontSize="18"
                    fontWeight="800"
                    fontFamily="Satoshi, sans-serif"
                  >
                    {node.title}
                  </text>

                  {/* Compact Visual Tag */}
                  <text
                    x={node.x + 16}
                    y={node.y + 90}
                    fill="var(--text-secondary)"
                    fontSize="12.5"
                    fontWeight="500"
                  >
                    {node.visualTag}
                  </text>

                  {/* Launch Callout */}
                  <text
                    x={node.x + 16}
                    y={node.y + node.h - 14}
                    fill={node.color}
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Click to open studio →
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom-Left Futuristic Zoom & Gesture HUD */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-2"
        >
          <div className="glass-dock p-1 rounded-2xl inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => zoomBy(0.84)}
              className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Zoom out"
              title="Zoom out"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs font-bold px-2 min-w-[48px] text-center">
              {Math.round(cam.scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(1.18)}
              className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Zoom in"
              title="Zoom in"
            >
              <Plus className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-[var(--border-strong)] mx-0.5" />
            <button
              type="button"
              onClick={fitToViewport}
              className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Fit entire map"
              title="Fit entire map"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl glass-dock text-xs font-mono text-[var(--text-muted)]">
            <Move className="w-3.5 h-3.5 text-[var(--accent-blue)]" />
            Drag to pan, Scroll or Pinch to zoom, Tap any node
          </div>
        </div>

        {/* Bottom-Right Radar Minimap */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="hidden sm:block absolute bottom-3 right-3 z-20 glass-dock p-2 rounded-2xl"
        >
          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[var(--text-muted)] mb-1 px-0.5">
            <span className="flex items-center gap-1">
              <Compass className="w-3 h-3 text-[var(--accent-blue)]" /> RADAR
            </span>
            <span>11 STUDIOS</span>
          </div>
          <svg viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} width="136" height="75" className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-color)]">
            {MAP_NODES.map((n) => (
              <rect
                key={`mm-${n.id}`}
                x={n.x}
                y={n.y}
                width={n.w}
                height={n.h}
                rx={24}
                fill={n.color}
                fillOpacity={n.activeIn.includes(trace) ? 0.85 : 0.25}
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};
