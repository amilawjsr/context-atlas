import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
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
  | 'capabilities'
  | 'papers';

interface BigPictureMapProps {
  onNavigate: (page: PageId) => void;
}

type PathMode = 'naive' | 'graph' | 'agentic';

const MODE_META: Record<
  PathMode,
  {
    signalPct: string;
    latency: string;
    headline: string;
    color: string;
  }
> = {
  naive: {
    signalPct: '31%',
    latency: '0.9s',
    headline: 'Single pass through fixed chunks and dense cosine search. Fast, yet fragile to domain shift and noise.',
    color: '#e11d48',
  },
  graph: {
    signalPct: '79%',
    latency: '2.1s',
    headline: 'Fuses Hybrid Dense/BM25 with Entity Graphs and Cross-Encoder filtering before attention packing.',
    color: '#7c3aed',
  },
  agentic: {
    signalPct: '93%',
    latency: '5.4s',
    headline: 'Reasoning loop chooses search, grep, or graph tools dynamically, critiques bad hits, and verifies citations.',
    color: '#059669',
  },
};

export const BigPictureMap: React.FC<BigPictureMapProps> = ({ onNavigate }) => {
  const [mode, setMode] = useState<PathMode>('graph');
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const meta = MODE_META[mode];

  return (
    <div className="space-y-5">
      {/* Compact Visual Header + Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 text-xs font-mono font-bold text-[var(--accent-blue)] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            INTERACTIVE SYSTEM MAP
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.12]">
            The Full Picture of Context Engineering
          </h1>
          <p className="mt-1.5 text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl">
            Watch how knowledge travels from raw enterprise files into an LLM brain. Click any module on the map to launch its interactive studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            layoutId="big-picture-mode"
            value={mode}
            onChange={setMode}
            accent={mode === 'naive' ? 'crimson' : mode === 'graph' ? 'violet' : 'emerald'}
            options={[
              { id: 'naive', label: 'Naive RAG' },
              { id: 'graph', label: 'Hybrid + GraphRAG' },
              { id: 'agentic', label: 'Agentic Search' },
            ]}
          />
        </div>
      </div>

      {/* Main Living Architecture Canvas */}
      <div className="studio-card overflow-hidden">
        {/* Live Telemetry Ribbon */}
        <div className="px-5 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/55 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
              style={{ backgroundColor: meta.color }}
            />
            <span className="text-sm sm:text-[15px] font-semibold text-[var(--text-primary)]">
              {meta.headline}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0 font-mono text-xs sm:text-sm">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] font-bold">
              Recall <strong style={{ color: meta.color }}>{meta.signalPct}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] font-bold text-[var(--text-primary)]">
              p95 {meta.latency}
            </span>
          </div>
        </div>

        {/* Interactive Clickable Architecture SVG */}
        <div className="studio-canvas px-4 py-3 sm:px-5 sm:py-4 overflow-x-auto">
          <div className="min-w-[820px] max-w-[960px] mx-auto">
            <svg
              viewBox="0 0 1020 415"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive Big Picture Map of RAG, GraphRAG, and Agentic Search"
            >
              <defs>
                <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Layer Labels */}
              <text x="108" y="24" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                1. INGEST &amp; SLICE
              </text>
              <text x="385" y="24" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                2. RETRIEVAL PARADIGMS
              </text>
              <text x="665" y="24" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                3. FILTER &amp; PROTECT
              </text>
              <text x="900" y="24" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                4. REASON &amp; VERIFY
              </text>

              {/* CONNECTING ANIMATED PATHS */}
              {/* Parse/Chunk -> Embeddings */}
              <path
                d="M 192 145 C 242 145, 242 102, 290 102"
                fill="none"
                stroke={mode === 'naive' ? '#e11d48' : '#2563eb'}
                strokeWidth="3.5"
                className="animate-dash-flow"
              />
              {/* Parse/Chunk -> GraphRAG */}
              <path
                d="M 192 195 C 242 195, 242 212, 290 212"
                fill="none"
                stroke={mode === 'graph' || mode === 'agentic' ? '#7c3aed' : 'var(--border-strong)'}
                strokeWidth={mode === 'graph' || mode === 'agentic' ? 3.5 : 2}
                strokeOpacity={mode === 'naive' ? 0.35 : 1}
                className={mode === 'graph' || mode === 'agentic' ? 'animate-dash-flow' : ''}
              />
              {/* Parse/Chunk -> Agentic */}
              <path
                d="M 192 230 C 235 230, 235 322, 290 322"
                fill="none"
                stroke={mode === 'agentic' ? '#059669' : 'var(--border-strong)'}
                strokeWidth={mode === 'agentic' ? 3.5 : 2}
                strokeOpacity={mode === 'agentic' ? 1 : 0.3}
                className={mode === 'agentic' ? 'animate-dash-flow' : ''}
              />

              {/* Embeddings -> Rerank/ACL Gate (or bypassed in naive!) */}
              <path
                d="M 480 102 C 530 102, 535 162, 580 162"
                fill="none"
                stroke={mode === 'naive' ? '#e11d48' : '#2563eb'}
                strokeWidth="3.5"
                className="animate-dash-flow"
              />
              {/* Graph -> Rerank Gate */}
              <path
                d="M 480 212 L 580 190"
                fill="none"
                stroke={mode === 'graph' || mode === 'agentic' ? '#7c3aed' : 'var(--border-strong)'}
                strokeWidth={mode === 'graph' || mode === 'agentic' ? 3.5 : 2}
                strokeOpacity={mode === 'naive' ? 0.3 : 1}
                className={mode === 'graph' || mode === 'agentic' ? 'animate-dash-flow' : ''}
              />
              {/* Agentic -> Rerank Gate */}
              <path
                d="M 480 322 C 535 322, 540 225, 580 215"
                fill="none"
                stroke={mode === 'agentic' ? '#059669' : 'var(--border-strong)'}
                strokeWidth={mode === 'agentic' ? 3.5 : 2}
                strokeOpacity={mode === 'agentic' ? 1 : 0.3}
                className={mode === 'agentic' ? 'animate-dash-flow' : ''}
              />

              {/* Gate -> Context Window */}
              <path
                d="M 748 188 L 806 188"
                fill="none"
                stroke={meta.color}
                strokeWidth="4"
                className="animate-dash-flow"
              />

              {/* Agentic Feedback Loop Arc (visible & glowing in Agentic Mode!) */}
              <path
                d="M 900 264 C 900 388, 385 398, 385 362"
                fill="none"
                stroke={mode === 'agentic' ? '#059669' : 'var(--border-strong)'}
                strokeWidth={mode === 'agentic' ? 3.5 : 1.5}
                strokeDasharray="6 6"
                strokeOpacity={mode === 'agentic' ? 1 : 0.28}
                className={mode === 'agentic' ? 'animate-dash-flow' : ''}
              />
              <rect
                x="568"
                y="372"
                width="206"
                height="24"
                rx="12"
                fill={mode === 'agentic' ? '#059669' : 'var(--bg-card)'}
                stroke={mode === 'agentic' ? '#059669' : 'var(--border-color)'}
              />
              <text
                x="671"
                y="388"
                textAnchor="middle"
                fill={mode === 'agentic' ? '#ffffff' : 'var(--text-muted)'}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="Geist Mono, monospace"
              >
                SELF-CRITIQUE &amp; RETRY LOOP
              </text>

              {/* CLICKABLE STUDIO NODES */}
              {/* Node 1: Pipeline & Chunking */}
              <g
                onClick={() => onNavigate('chunking')}
                onMouseEnter={() => setHoveredNode('chunking')}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer"
              >
                <rect
                  x="22"
                  y="98"
                  width="170"
                  height="156"
                  rx="18"
                  fill="var(--bg-card)"
                  stroke={hoveredNode === 'chunking' ? '#2563eb' : 'var(--border-strong)'}
                  strokeWidth={hoveredNode === 'chunking' ? 3 : 2}
                />
                <rect x="36" y="112" width="66" height="20" rx="6" fill="#2563eb" />
                <text x="69" y="126" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="Geist Mono, monospace">
                  02 CHUNK
                </text>
                <text x="36" y="156" fill="var(--text-primary)" fontSize="15.5" fontWeight="800">
                  Parse &amp; Slice
                </text>
                <text x="36" y="176" fill="var(--text-secondary)" fontSize="11.5">
                  PDFs, Tables, Code
                </text>
                {/* Mini Visual Sliced Blocks */}
                <rect x="36" y="192" width="40" height="16" rx="4" fill="#3b82f6" fillOpacity="0.22" stroke="#3b82f6" />
                <rect x="82" y="192" width="40" height="16" rx="4" fill={mode === 'naive' ? '#e11d48' : '#10b981'} fillOpacity="0.22" stroke={mode === 'naive' ? '#e11d48' : '#10b981'} />
                <rect x="128" y="192" width="48" height="16" rx="4" fill="#7c3aed" fillOpacity="0.22" stroke="#7c3aed" />
                <text x="36" y="236" fill="var(--accent-blue)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                  Open Studio →
                </text>
              </g>

              {/* Node 2: Latent Space / Vector */}
              <g
                onClick={() => onNavigate('embeddings')}
                onMouseEnter={() => setHoveredNode('embeddings')}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer"
              >
                <rect
                  x="290"
                  y="54"
                  width="190"
                  height="96"
                  rx="18"
                  fill="var(--bg-card)"
                  stroke={hoveredNode === 'embeddings' || mode === 'naive' ? '#2563eb' : 'var(--border-strong)'}
                  strokeWidth={hoveredNode === 'embeddings' ? 3 : 2}
                />
                <rect x="304" y="67" width="84" height="20" rx="6" fill="#0891b2" />
                <text x="346" y="81" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="Geist Mono, monospace">
                  03 VECTORS
                </text>
                {mode === 'naive' && (
                  <g>
                    <circle cx="458" cy="77" r="7" fill="#e11d48" />
                    <text x="458" y="81" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">!</text>
                  </g>
                )}
                <text x="304" y="109" fill="var(--text-primary)" fontSize="15" fontWeight="800">
                  Latent Space &amp; ANN
                </text>
                <text x="304" y="130" fill="var(--text-secondary)" fontSize="11.5">
                  Anisotropy, Hybrid RRF, ColBERT
                </text>
              </g>

              {/* Node 3: GraphRAG */}
              <g
                onClick={() => onNavigate('graphrag')}
                onMouseEnter={() => setHoveredNode('graphrag')}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer"
                opacity={mode === 'naive' ? 0.55 : 1}
              >
                <rect
                  x="290"
                  y="164"
                  width="190"
                  height="96"
                  rx="18"
                  fill="var(--bg-card)"
                  stroke={hoveredNode === 'graphrag' || mode === 'graph' ? '#7c3aed' : 'var(--border-strong)'}
                  strokeWidth={hoveredNode === 'graphrag' || mode === 'graph' ? 3 : 2}
                />
                <rect x="304" y="177" width="88" height="20" rx="6" fill="#7c3aed" />
                <text x="348" y="191" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="Geist Mono, monospace">
                  04 GRAPHRAG
                </text>
                <text x="304" y="219" fill="var(--text-primary)" fontSize="15" fontWeight="800">
                  Knowledge Graphs
                </text>
                <text x="304" y="240" fill="var(--text-secondary)" fontSize="11.5">
                  Leiden, HippoRAG PPR, Supernodes
                </text>
              </g>

              {/* Node 4: Agentic Search */}
              <g
                onClick={() => onNavigate('agentic')}
                onMouseEnter={() => setHoveredNode('agentic')}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer"
                opacity={mode === 'agentic' ? 1 : 0.62}
              >
                <rect
                  x="290"
                  y="274"
                  width="190"
                  height="88"
                  rx="18"
                  fill="var(--bg-card)"
                  stroke={hoveredNode === 'agentic' || mode === 'agentic' ? '#059669' : 'var(--border-strong)'}
                  strokeWidth={hoveredNode === 'agentic' || mode === 'agentic' ? 3 : 2}
                />
                <rect x="304" y="286" width="84" height="20" rx="6" fill="#059669" />
                <text x="346" y="300" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="Geist Mono, monospace">
                  06 AGENTIC
                </text>
                <text x="304" y="326" fill="var(--text-primary)" fontSize="15" fontWeight="800">
                  Agentic Tool Loops
                </text>
                <text x="304" y="346" fill="var(--text-secondary)" fontSize="11.5">
                  CRAG, ripgrep, Iterative Verify
                </text>
              </g>

              {/* Node 5: Rerank, ACL & Systems Gate */}
              <g
                onClick={() => onNavigate('systems')}
                onMouseEnter={() => setHoveredNode('systems')}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer"
              >
                <rect
                  x="580"
                  y="112"
                  width="168"
                  height="152"
                  rx="18"
                  fill="var(--bg-card)"
                  stroke={hoveredNode === 'systems' ? '#d97706' : 'var(--border-strong)'}
                  strokeWidth={hoveredNode === 'systems' ? 3 : 2}
                />
                <rect x="594" y="126" width="88" height="20" rx="6" fill="#d97706" />
                <text x="638" y="140" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="Geist Mono, monospace">
                  08 SYSTEMS
                </text>
                <text x="594" y="168" fill="var(--text-primary)" fontSize="15" fontWeight="800">
                  Rerank &amp; ACLs
                </text>
                <text x="594" y="188" fill="var(--text-secondary)" fontSize="11.5">
                  SLM Grading &amp; RBAC
                </text>
                <rect
                  x="594"
                  y="204"
                  width="140"
                  height="24"
                  rx="8"
                  fill={mode === 'naive' ? 'rgba(225,29,72,0.12)' : 'rgba(5,150,105,0.12)'}
                />
                <text
                  x="664"
                  y="220"
                  textAnchor="middle"
                  fill={mode === 'naive' ? '#e11d48' : '#059669'}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="Geist Mono, monospace"
                >
                  {mode === 'naive' ? 'BYPASSED (NOISY)' : 'DISTRACTORS CUT'}
                </text>
                <text x="594" y="250" fill="var(--accent-amber)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                  Inspect Stack →
                </text>
              </g>

              {/* Node 6: Context Window & Attention */}
              <g
                onClick={() => onNavigate('context-rot')}
                onMouseEnter={() => setHoveredNode('context-rot')}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer"
              >
                <rect
                  x="806"
                  y="100"
                  width="192"
                  height="164"
                  rx="18"
                  fill="var(--bg-card)"
                  stroke={hoveredNode === 'context-rot' ? '#e11d48' : 'var(--border-strong)'}
                  strokeWidth={hoveredNode === 'context-rot' ? 3 : 2}
                />
                <rect x="820" y="114" width="102" height="20" rx="6" fill="#e11d48" />
                <text x="871" y="128" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="Geist Mono, monospace">
                  05 CONTEXT ROT
                </text>
                <text x="820" y="156" fill="var(--text-primary)" fontSize="15" fontWeight="800">
                  LLM Attention
                </text>
                {/* Live Mini U-Curve inside LLM card */}
                <path
                  d={mode === 'naive' ? 'M 824 176 Q 902 228 980 176' : 'M 824 178 Q 902 198 980 178'}
                  fill="none"
                  stroke={mode === 'naive' ? '#e11d48' : '#10b981'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <text x="902" y="232" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5" fontFamily="Geist Mono, monospace">
                  {mode === 'naive' ? 'SEVERE MIDDLE DIP' : 'CLEAN SIGNAL PACK'}
                </text>
                <text x="820" y="252" fill="var(--accent-crimson)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                  Test Attention →
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom Quick Launch Strip */}
        <div className="px-5 py-4 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'pipeline' as PageId, label: '01 Failure Cascade', color: 'bg-blue-600' },
              { id: 'taxonomy' as PageId, label: '07 All 23 Techniques', color: 'bg-violet-600' },
              { id: 'capabilities' as PageId, label: '09 Can / Cannot Matrix', color: 'bg-emerald-600' },
              { id: 'papers' as PageId, label: '10 Research Papers', color: 'bg-slate-700' },
            ].map((item) => (
              <motion.button
                key={item.id}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate(item.id)}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-[var(--text-primary)] border border-[var(--border-color)] flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span className={`w-2 h-2 rounded-full ${item.color}`} />
                {item.label}
              </motion.button>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('pipeline')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm sm:text-base shadow-md cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Start Guided Visual Journey
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};
