import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Move, Plus } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';

export type PageId =
  | 'basics'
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
const WORLD_H = 900;

const MAP_NODES: MapNode[] = [
  { id: 'pipeline', num: '03', title: '7-Stage Cascade', visualTag: 'Compounding Error Decay', zone: 'INGEST', x: 64, y: 112, w: 240, h: 124, color: '#1d4ed8', activeIn: ['naive', 'graph', 'agentic'], hasRiskInNaive: true },
  { id: 'chunking', num: '04', title: 'Chunking Lab', visualTag: 'Fixed vs Contextual vs Late', zone: 'INGEST', x: 64, y: 316, w: 240, h: 124, color: '#6d28d9', activeIn: ['naive', 'graph', 'agentic'], hasRiskInNaive: true },
  { id: 'embeddings', num: '05', title: 'Latent Space & ANN', visualTag: 'Anisotropy, RRF, ColBERT', zone: 'VECTORS', x: 416, y: 92, w: 254, h: 126, color: '#0e7490', activeIn: ['naive', 'graph', 'agentic'], hasRiskInNaive: true },
  { id: 'graphrag', num: '06', title: 'GraphRAG & Limits', visualTag: 'Leiden, HippoRAG, Supernodes', zone: 'GRAPH', x: 416, y: 282, w: 254, h: 126, color: '#6d28d9', activeIn: ['graph', 'agentic'] },
  { id: 'agentic', num: '08', title: 'Agentic Search', visualTag: 'CRAG, ripgrep, Tool Loops', zone: 'AGENT', x: 416, y: 472, w: 254, h: 126, color: '#047857', activeIn: ['agentic'] },
  { id: 'systems', num: '11', title: 'SLMs & Hard Systems', visualTag: 'ACLs, CDC, p99, Injection', zone: 'SYSTEMS', x: 796, y: 186, w: 254, h: 130, color: '#b45309', activeIn: ['graph', 'agentic'] },
  { id: 'context-rot', num: '07', title: 'Context Rot Lab', visualTag: 'Attention Trough & RULER', zone: 'ATTENTION', x: 1168, y: 186, w: 258, h: 130, color: '#be123c', activeIn: ['naive', 'graph', 'agentic'], hasRiskInNaive: true },
  { id: 'myths', num: '10', title: 'Myth-Busting Arena', visualTag: '7 Viral RAG Myths Visualized', zone: 'TRUTH', x: 796, y: 462, w: 266, h: 130, color: '#be123c', activeIn: ['naive', 'graph', 'agentic'] },
  { id: 'taxonomy', num: '09', title: '23-Technique Atlas', visualTag: 'Full Constellation Map', zone: 'ATLAS', x: 1168, y: 462, w: 258, h: 130, color: '#4338ca', activeIn: ['naive', 'graph', 'agentic'] },
  { id: 'capabilities', num: '12', title: 'Can / Cannot & Stack', visualTag: 'Decision Engine & Limits', zone: 'DECIDE', x: 416, y: 682, w: 266, h: 124, color: '#047857', activeIn: ['naive', 'graph', 'agentic'] },
  { id: 'papers', num: '13', title: 'Research Paper Atlas', visualTag: '16 Landmark Papers (2020-26)', zone: 'PAPERS', x: 796, y: 682, w: 266, h: 124, color: '#18181b', activeIn: ['naive', 'graph', 'agentic'] },
];

interface Conduit {
  id: string;
  d: string;
  color: string;
  traces: SignalTrace[];
  speed?: string;
}

const CONDUITS: Conduit[] = [
  { id: 'c1', d: 'M 184 236 L 184 316', color: '#1d4ed8', traces: ['naive', 'graph', 'agentic'], speed: '2.2s' },
  { id: 'c2', d: 'M 304 174 C 360 174, 360 154, 416 154', color: '#0e7490', traces: ['naive', 'graph', 'agentic'], speed: '2.4s' },
  { id: 'c3', d: 'M 304 378 C 360 378, 360 345, 416 345', color: '#6d28d9', traces: ['graph', 'agentic'], speed: '2.6s' },
  { id: 'c4', d: 'M 304 400 C 350 400, 350 535, 416 535', color: '#047857', traces: ['agentic'], speed: '2.8s' },
  { id: 'c5', d: 'M 670 154 C 734 154, 734 232, 796 232', color: '#0e7490', traces: ['graph', 'agentic'], speed: '2.5s' },
  { id: 'c5n', d: 'M 670 138 C 890 48, 1010 66, 1296 186', color: '#be123c', traces: ['naive'], speed: '2.1s' },
  { id: 'c6', d: 'M 670 345 C 734 345, 734 260, 796 260', color: '#6d28d9', traces: ['graph', 'agentic'], speed: '2.5s' },
  { id: 'c7', d: 'M 670 535 C 740 535, 740 288, 796 288', color: '#047857', traces: ['agentic'], speed: '2.7s' },
  { id: 'c8', d: 'M 1050 251 L 1168 251', color: '#b45309', traces: ['graph', 'agentic'], speed: '1.9s' },
  { id: 'c-loop', d: 'M 1297 316 C 1297 412, 740 426, 543 472', color: '#047857', traces: ['agentic'], speed: '3.2s' },
  { id: 'c9', d: 'M 1297 316 L 1297 462', color: '#4338ca', traces: ['naive', 'graph', 'agentic'], speed: '3s' },
  { id: 'c10', d: 'M 924 316 L 924 462', color: '#be123c', traces: ['naive', 'graph', 'agentic'], speed: '3s' },
  { id: 'c11', d: 'M 1062 527 L 1168 527', color: '#be123c', traces: ['naive', 'graph', 'agentic'], speed: '2.6s' },
  { id: 'c12', d: 'M 929 592 L 929 682', color: '#52525b', traces: ['naive', 'graph', 'agentic'], speed: '3.2s' },
  { id: 'c13', d: 'M 682 744 L 796 744', color: '#047857', traces: ['naive', 'graph', 'agentic'], speed: '2.8s' },
];

const TRACE_NOTE: Record<SignalTrace, { color: string; text: string }> = {
  naive: {
    color: '#be123c',
    text: 'Naive RAG skips reranking and ACL gates, pushing raw noisy chunks straight into Context Rot.',
  },
  graph: {
    color: '#6d28d9',
    text: 'Hybrid Vector + GraphRAG filters through SLM Reranking and ACLs before attention packing.',
  },
  agentic: {
    color: '#047857',
    text: 'Agentic Search loops dynamically across Vector, Graph, and ripgrep tools with verification.',
  },
};

export const UniverseCanvasMap: React.FC<UniverseCanvasMapProps> = ({ onNavigate }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [trace, setTrace] = useState<SignalTrace>('graph');
  const [hovered, setHovered] = useState<PageId | null>(null);
  const [cam, setCam] = useState<{ x: number; y: number; scale: number }>({ x: 0, y: 0, scale: 0.7 });

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; camX: number; camY: number; moved: boolean } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number; midX: number; midY: number; camX: number; camY: number } | null>(null);

  const fitToViewport = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fitScale = Math.min((rect.width - 32) / WORLD_W, (rect.height - 32) / WORLD_H);
    const scale = Math.max(0.22, Math.min(0.95, fitScale));
    setCam({
      scale,
      x: (rect.width - WORLD_W * scale) / 2,
      y: (rect.height - WORLD_H * scale) / 2,
    });
  }, []);

  useEffect(() => {
    fitToViewport();
    window.addEventListener('resize', fitToViewport);
    return () => window.removeEventListener('resize', fitToViewport);
  }, [fitToViewport]);

  const flyToRegion = (wx: number, wy: number, targetScale = 1.05) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCam({
      scale: targetScale,
      x: rect.width / 2 - wx * targetScale,
      y: rect.height / 2 - wy * targetScale,
    });
  };

  const zoomBy = (factor: number, ox?: number, oy?: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = ox ?? rect.width / 2;
    const cy = oy ?? rect.height / 2;
    setCam((prev) => {
      const nextScale = Math.max(0.22, Math.min(2.0, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    zoomBy(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - rect.left, e.clientY - rect.top);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      dragStartRef.current = { x: e.clientX, y: e.clientY, camX: cam.x, camY: cam.y, moved: false };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      const pts = Array.from(pointersRef.current.values());
      const rect = containerRef.current?.getBoundingClientRect();
      pinchStartRef.current = {
        dist: Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
        scale: cam.scale,
        midX: (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0),
        midY: (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0),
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
          // ignore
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
    if (pointersRef.current.size < 2) pinchStartRef.current = null;
    if (pointersRef.current.size === 0) {
      window.setTimeout(() => {
        dragStartRef.current = null;
      }, 20);
    }
  };

  const info = TRACE_NOTE[trace];

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 mb-2">
            Big Picture Atlas (Pan &amp; Zoom)
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Complete System Map of RAG, GraphRAG &amp; Agentic Search
          </h1>
        </div>
        <SegmentedControl
          layoutId="map-trace"
          value={trace}
          onChange={setTrace}
          accent={trace === 'naive' ? 'crimson' : trace === 'graph' ? 'violet' : 'emerald'}
          size="sm"
          options={[
            { id: 'naive', label: 'Naive RAG', badge: '31%' },
            { id: 'graph', label: 'Hybrid + GraphRAG', badge: '79%' },
            { id: 'agentic', label: 'Agentic Search', badge: '93%' },
          ]}
        />
      </div>

      {/* ZERO-OVERLAP DEDICATED MAP FRAME: Toolbar Above, Pure Unobstructed Canvas Below */}
      <div className="studio-card-bold overflow-hidden">
        {/* Solid Non-Overlapping Control Toolbar */}
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/75 flex flex-wrap items-center justify-between gap-3">
          {/* Quick-Fly Zone Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Fit All', fn: fitToViewport },
              { label: 'Ingest', fn: () => flyToRegion(200, 280, 1.05) },
              { label: 'Vectors', fn: () => flyToRegion(540, 190, 1.05) },
              { label: 'GraphRAG', fn: () => flyToRegion(540, 390, 1.05) },
              { label: 'Attention', fn: () => flyToRegion(1160, 250, 1.05) },
              { label: 'Myths', fn: () => flyToRegion(940, 520, 1.05) },
            ].map((z) => (
              <button
                key={z.label}
                type="button"
                onClick={z.fn}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-zinc-950 dark:hover:border-white text-[var(--text-primary)] cursor-pointer transition-colors"
              >
                {z.label}
              </button>
            ))}
          </div>

          {/* Dedicated Non-Overlapping Zoom Bar */}
          <div className="inline-flex items-center gap-1 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => zoomBy(0.84)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Zoom out"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-xs font-bold px-2 min-w-[46px] text-center">
              {Math.round(cam.scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(1.18)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Zoom in"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-[var(--border-color)]" />
            <button
              type="button"
              onClick={fitToViewport}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Fit entire map"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Pure Unobstructed Interactive Canvas */}
        <div
          ref={containerRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative studio-canvas overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing h-[540px] sm:h-[580px]"
        >
          <div
            style={{
              width: WORLD_W,
              height: WORLD_H,
              transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`,
              transformOrigin: '0 0',
            }}
            className="absolute top-0 left-0 will-change-transform"
          >
            <svg viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} width={WORLD_W} height={WORLD_H} className="overflow-visible">
              {/* Architectural Zone Frames */}
              <rect x="38" y="60" width="292" height="408" rx="22" fill="rgba(29,78,216,0.03)" stroke="var(--border-color)" strokeWidth="2" strokeDasharray="6 6" />
              <text x="62" y="90" fill="var(--text-muted)" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I. INGEST &amp; SIGNAL DECAY
              </text>

              <rect x="388" y="52" width="312" height="574" rx="22" fill="rgba(109,40,217,0.03)" stroke="var(--border-color)" strokeWidth="2" strokeDasharray="6 6" />
              <text x="412" y="78" fill="var(--text-muted)" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                II. RETRIEVAL PARADIGMS
              </text>

              <rect x="768" y="132" width="688" height="214" rx="22" fill="rgba(190,18,60,0.03)" stroke="var(--border-color)" strokeWidth="2" strokeDasharray="6 6" />
              <text x="794" y="162" fill="var(--text-muted)" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                III. SYSTEMS GATES &amp; LLM ATTENTION
              </text>

              <rect x="768" y="410" width="688" height="210" rx="22" fill="rgba(4,120,87,0.03)" stroke="var(--border-color)" strokeWidth="2" strokeDasharray="6 6" />
              <text x="794" y="440" fill="var(--text-muted)" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                IV. MYTH BUSTING &amp; TAXONOMY
              </text>

              {/* Animated Data Conduits */}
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
                      <circle r="5" fill={c.color}>
                        <animateMotion dur={c.speed || '2.5s'} repeatCount="indefinite" path={c.d} />
                      </circle>
                    )}
                  </g>
                );
              })}

              {trace === 'naive' && (
                <g>
                  <rect x="822" y="64" width="236" height="28" rx="8" fill="#be123c" />
                  <text x="940" y="82" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    BYPASSES RERANK &amp; ACLS
                  </text>
                </g>
              )}

              {trace === 'agentic' && (
                <g>
                  <rect x="862" y="376" width="248" height="28" rx="8" fill="#047857" />
                  <text x="986" y="394" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    SELF-CRITIQUE &amp; RETRY LOOP
                  </text>
                </g>
              )}

              {/* Clickable World Nodes */}
              {MAP_NODES.map((node) => {
                const isActive = node.activeIn.includes(trace);
                const isHov = hovered === node.id;
                return (
                  <g
                    key={node.id}
                    onMouseEnter={() => setHovered(node.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => {
                      if (dragStartRef.current?.moved) return;
                      onNavigate(node.id);
                    }}
                    className="cursor-pointer"
                    opacity={isActive || isHov ? 1 : 0.4}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={node.w}
                      height={node.h}
                      rx={16}
                      fill="var(--bg-card)"
                      stroke={isHov ? '#09090b' : isActive ? node.color : 'var(--border-color)'}
                      strokeWidth={isHov ? 3.5 : 2.2}
                    />
                    <rect x={node.x + 16} y={node.y + 15} width={86} height={22} rx={6} fill={node.color} />
                    <text x={node.x + 59} y={node.y + 30} textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {node.num} {node.zone}
                    </text>

                    {trace === 'naive' && node.hasRiskInNaive && (
                      <g>
                        <circle cx={node.x + node.w - 22} cy={node.y + 26} r="9" fill="#be123c" />
                        <text x={node.x + node.w - 22} y={node.y + 30} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
                          !
                        </text>
                      </g>
                    )}

                    <text x={node.x + 16} y={node.y + 66} fill="var(--text-primary)" fontSize="18" fontWeight="700" fontFamily="Fraunces, Georgia, serif">
                      {node.title}
                    </text>
                    <text x={node.x + 16} y={node.y + 90} fill="var(--text-secondary)" fontSize="12.5" fontWeight="500">
                      {node.visualTag}
                    </text>
                    <text x={node.x + 16} y={node.y + node.h - 12} fill={node.color} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      Open studio →
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Dedicated Non-Overlapping Footer Caption Strip */}
        <div className="px-4 py-3 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--text-primary)]">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: info.color }} />
            <span>{info.text}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)]">
            <Move className="w-3.5 h-3.5" />
            Drag to pan, Scroll or Pinch to zoom, Click any node
          </div>
        </div>
      </div>
    </div>
  );
};
