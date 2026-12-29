import React, { useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Database,
  DollarSign,
  GitFork,
  Network,
  Zap,
} from 'lucide-react';

type GraphParadigm = 'vector' | 'ms-graphrag' | 'hipporag' | 'lightrag';
type GraphFailure = 'none' | 'entity-split' | 'supernode' | 'cypher-drift' | 'db-limits';

interface ParadigmSpec {
  id: GraphParadigm;
  name: string;
  badge: string;
  indexCost: string;
  queryLatency: string;
  multiHopScore: number;
  globalSenseScore: number;
  updateEase: number;
  howItWorks: string;
}

const PARADIGMS: ParadigmSpec[] = [
  {
    id: 'vector',
    name: 'Flat Vector RAG',
    badge: 'Baseline',
    indexCost: '1x ($)',
    queryLatency: '~0.9s',
    multiHopScore: 34,
    globalSenseScore: 18,
    updateEase: 95,
    howItWorks:
      'Matches query vector directly against isolated chunks. Finds "Project Atlas" chunk, but NEVER traverses the bridge link to its supplier "Helios Lithography" or EU export rule.',
  },
  {
    id: 'ms-graphrag',
    name: 'Microsoft GraphRAG',
    badge: 'Leiden Communities',
    indexCost: '28x ($$$$)',
    queryLatency: '~6.8s (Global)',
    multiHopScore: 84,
    globalSenseScore: 95,
    updateEase: 22,
    howItWorks:
      'Clusters entities hierarchically using Leiden community detection and pre-generates LLM summaries per community. Excels at global sensemaking—but incremental updates force painful community re-summarization.',
  },
  {
    id: 'hipporag',
    name: 'HippoRAG 2 (Dual-Node PPR)',
    badge: 'Associative Memory',
    indexCost: '4.5x ($$)',
    queryLatency: '~1.7s',
    multiHopScore: 93,
    globalSenseScore: 72,
    updateEase: 68,
    howItWorks:
      'Links Phrase (Entity) nodes directly to full Passage nodes. Personalized PageRank (PPR) fires an associative activation wave from query seeds across 2–3 hops in milliseconds without heavy community summaries!',
  },
  {
    id: 'lightrag',
    name: 'LightRAG (Dual-Level)',
    badge: 'Lightweight',
    indexCost: '3.5x ($$)',
    queryLatency: '~1.5s',
    multiHopScore: 78,
    globalSenseScore: 81,
    updateEase: 82,
    howItWorks:
      'Extracts low-level entity keys + high-level thematic keys into a hybrid vector-graph index. Supports clean incremental appends—but shallow 1-hop context misses deep 3-hop chains.',
  },
];

const FAILURES: { id: GraphFailure; label: string; severity: string; summary: string }[] = [
  {
    id: 'none',
    label: 'Healthy Graph',
    severity: 'Nominal',
    summary: 'Clean canonical entities, bounded node degree, valid schema — multi-hop path resolves cleanly.',
  },
  {
    id: 'entity-split',
    label: 'Entity Resolution Fracture',
    severity: 'Critical Failure',
    summary:
      'LLM extracts "Helios Litho", "Helios Lithography GmbH", and "HLG" as 3 disconnected nodes! The multi-hop bridge silently snaps and returns ZERO supply-chain risk.',
  },
  {
    id: 'supernode',
    label: 'Supernode O(d²) Explosion',
    severity: 'Latency & Noise',
    summary:
      'A high-degree hub node like "European Union" or "AWS" has 40,000+ edges. Unpruned 2-hop traversal explodes into millions of paths—blowing RAM, p99 latency, and context token budgets.',
  },
  {
    id: 'cypher-drift',
    label: 'Text-to-Cypher / Schema Drift',
    severity: 'Silent 0-Results',
    summary:
      'Query LLM generates `MATCH (a)-[:SUPPLIES_TO]->(b)` when actual graph edge is `<-[:DEPENDS_ON]-` or uses camelCase `riskLevel` instead of `risk_score`. Query returns empty [] with no error!',
  },
  {
    id: 'db-limits',
    label: 'Graph DB & Update Cliff',
    severity: 'Systems Ceiling',
    summary:
      'Property graph DBs suffer random pointer-chasing disk I/O, distributed sharding edge-cuts across servers, and massive write amplification when 1 edited document invalidates Leiden community summaries.',
  },
];

export const GraphRAGLab: React.FC = () => {
  const [paradigm, setParadigm] = useState<GraphParadigm>('hipporag');
  const [failure, setFailure] = useState<GraphFailure>('none');

  const activeSpec = PARADIGMS.find((p) => p.id === paradigm)!;
  const activeFailure = FAILURES.find((f) => f.id === failure)!;

  return (
    <div className="space-y-6">
      {/* Paradigm Selector Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PARADIGMS.map((p) => {
          const selected = p.id === paradigm;
          return (
            <button
              key={p.id}
              onClick={() => setParadigm(p.id)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                selected
                  ? 'bg-violet-600 text-white border-violet-600 shadow-md'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-violet-500/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-extrabold">{p.name}</span>
              </div>
              <div className="flex items-center justify-between mt-2 text-xs font-mono">
                <span className={selected ? 'text-violet-100' : 'text-[var(--text-muted)]'}>
                  {p.badge}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-bold ${
                    selected ? 'bg-white/20 text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {p.indexCost}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Graph Interactive Canvas + Failure Injector */}
      <div className="atlas-card overflow-hidden">
        {/* Failure Mode Injector Toolbar */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              Inject Real-World GraphRAG Failure Mode (“Break the Graph!”)
            </span>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Query: “Which Q4 products face EU export delays via upstream chip suppliers?”
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {FAILURES.map((f) => {
              const active = f.id === failure;
              const isHealthy = f.id === 'none';
              return (
                <button
                  key={f.id}
                  onClick={() => setFailure(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all cursor-pointer ${
                    active
                      ? isHealthy
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-rose-600 text-white border-rose-600 shadow-sm'
                      : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-rose-500/50'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Graph Visualization SVG */}
          <div className="lg:col-span-7 p-4 sm:p-6 blueprint-grid border-b lg:border-b-0 lg:border-r border-[var(--border-color)]">
            <svg
              viewBox="0 0 640 370"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive Knowledge Graph traversal and failure visualization"
            >
              {/* Leiden Community Clusters (visible in MS GraphRAG) */}
              {paradigm === 'ms-graphrag' && (
                <g>
                  <ellipse
                    cx="155"
                    cy="170"
                    rx="125"
                    ry="110"
                    fill="rgba(124, 58, 237, 0.10)"
                    stroke="#7c3aed"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="155"
                    y="75"
                    textAnchor="middle"
                    fill="#7c3aed"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    COMMUNITY C1 (LLM Summary)
                  </text>

                  <ellipse
                    cx="465"
                    cy="170"
                    rx="145"
                    ry="115"
                    fill="rgba(37, 99, 235, 0.10)"
                    stroke="#2563eb"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="465"
                    y="72"
                    textAnchor="middle"
                    fill="#2563eb"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    COMMUNITY C2 (LLM Summary)
                  </text>
                </g>
              )}

              {/* Supernode Explosion Fan of 18 noisy edges */}
              {failure === 'supernode' && (
                <g>
                  {Array.from({ length: 18 }).map((_, i) => {
                    const ang = (i / 18) * Math.PI * 2;
                    const tx = 470 + Math.cos(ang) * 125;
                    const ty = 175 + Math.sin(ang) * 125;
                    return (
                      <g key={`sn-${i}`}>
                        <line
                          x1="470"
                          y1="175"
                          x2={tx}
                          y2={ty}
                          stroke="#ef4444"
                          strokeOpacity="0.55"
                          strokeWidth="1.5"
                          className="animate-dash-flow"
                        />
                        <circle cx={tx} cy={ty} r="4.5" fill="#ef4444" fillOpacity="0.7" />
                      </g>
                    );
                  })}
                  <rect x="304" y="18" width="322" height="28" rx="8" fill="#dc2626" />
                  <text
                    x="465"
                    y="36"
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    SUPERNODE: 42,800 EDGES → OOM / NOISE
                  </text>
                </g>
              )}

              {/* Graph Edges (Base 3-Hop Reasoning Chain) */}
              {/* Edge 1: Project Atlas -> Helios Litho */}
              <line
                x1="125"
                y1="175"
                x2={failure === 'entity-split' ? '248' : '295'}
                y2={failure === 'entity-split' ? '132' : '175'}
                stroke={
                  paradigm === 'vector'
                    ? 'var(--border-strong)'
                    : failure === 'cypher-drift'
                    ? '#ef4444'
                    : '#7c3aed'
                }
                strokeWidth={paradigm === 'vector' ? 1.5 : 3.5}
                strokeDasharray={paradigm === 'vector' || failure === 'cypher-drift' ? '5 5' : undefined}
                className={paradigm !== 'vector' && failure === 'none' ? 'animate-dash-flow' : ''}
              />
              <text
                x="208"
                y={failure === 'entity-split' ? '138' : '162'}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {failure === 'cypher-drift' ? '✖ :SUPPLIES?' : 'USES_CHIP'}
              </text>

              {/* Edge 2: Helios Litho -> EU Export Rule (SNAPPED during Entity Split!) */}
              {failure !== 'entity-split' ? (
                <>
                  <line
                    x1="295"
                    y1="175"
                    x2="470"
                    y2="175"
                    stroke={
                      paradigm === 'vector'
                        ? 'var(--border-strong)'
                        : failure === 'cypher-drift'
                        ? '#ef4444'
                        : '#2563eb'
                    }
                    strokeWidth={paradigm === 'vector' ? 1.5 : 3.5}
                    strokeDasharray={
                      paradigm === 'vector' || failure === 'cypher-drift' ? '5 5' : undefined
                    }
                    className={
                      paradigm !== 'vector' && failure === 'none' ? 'animate-dash-flow' : ''
                    }
                  />
                  <text
                    x="383"
                    y="162"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {failure === 'cypher-drift' ? '✖ WRONG DIR' : 'REGULATED_BY'}
                  </text>
                </>
              ) : (
                <g>
                  {/* Broken Entity Resolution Gap */}
                  <line
                    x1="298"
                    y1="138"
                    x2="345"
                    y2="225"
                    stroke="#ef4444"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />
                  <rect x="242" y="168" width="144" height="24" rx="6" fill="#dc2626" />
                  <text
                    x="314"
                    y="184"
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    NO EDGE (ALIAS SPLIT!)
                  </text>
                  <line
                    x1="348"
                    y1="230"
                    x2="470"
                    y2="175"
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                </g>
              )}

              {/* Dual-Node Passage Cards in HippoRAG 2 */}
              {paradigm === 'hipporag' && failure === 'none' && (
                <g>
                  {[
                    { px: 125, py: 295, label: 'Passage #104', sub: 'Q4 Launch Memo' },
                    { px: 295, py: 295, label: 'Passage #418', sub: 'BOM Supplier Doc' },
                    { px: 470, py: 295, label: 'Passage #892', sub: 'EU Export Notice' },
                  ].map((pas) => (
                    <g key={pas.label}>
                      <line
                        x1={pas.px}
                        y1="205"
                        x2={pas.px}
                        y2="268"
                        stroke="#10b981"
                        strokeWidth="2.5"
                        className="animate-dash-flow-slow"
                      />
                      <rect
                        x={pas.px - 62}
                        y={pas.py - 26}
                        width="124"
                        height="48"
                        rx="10"
                        fill="var(--bg-card)"
                        stroke="#10b981"
                        strokeWidth="2"
                      />
                      <text
                        x={pas.px}
                        y={pas.py - 6}
                        textAnchor="middle"
                        fill="#059669"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {pas.label}
                      </text>
                      <text
                        x={pas.px}
                        y={pas.py + 12}
                        textAnchor="middle"
                        fill="var(--text-secondary)"
                        fontSize="10.5"
                      >
                        {pas.sub}
                      </text>
                    </g>
                  ))}
                  <text
                    x="320"
                    y="352"
                    textAnchor="middle"
                    fill="#059669"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    HIPPORAG 2: PPR ACTIVATION WAVE LIGHTS UP ALL 3 GROUNDING PASSAGES
                  </text>
                </g>
              )}

              {/* Node 1: Query Seed — Project Atlas */}
              <g>
                {paradigm === 'vector' && (
                  <circle
                    cx="125"
                    cy="175"
                    r="56"
                    fill="rgba(37, 99, 235, 0.12)"
                    stroke="#2563eb"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                )}
                {paradigm === 'hipporag' && failure === 'none' && (
                  <circle
                    cx="125"
                    cy="175"
                    r="38"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="3"
                    className="animate-pulse-ring"
                  />
                )}
                <circle
                  cx="125"
                  cy="175"
                  r="34"
                  fill="var(--bg-card)"
                  stroke="#2563eb"
                  strokeWidth="3.5"
                />
                <text
                  x="125"
                  y="171"
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="12"
                  fontWeight="800"
                >
                  Project
                </text>
                <text
                  x="125"
                  y="186"
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="12"
                  fontWeight="800"
                >
                  Atlas
                </text>
                <text
                  x="125"
                  y="128"
                  textAnchor="middle"
                  fill="#2563eb"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  HOP 0 (SEED)
                </text>
              </g>

              {/* Node 2: Bridge Entity (or Split Aliases!) */}
              {failure === 'entity-split' ? (
                <g>
                  <circle cx="272" cy="122" r="28" fill="var(--bg-card)" stroke="#ef4444" strokeWidth="3" />
                  <text x="272" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">
                    Helios
                  </text>
                  <text x="272" y="133" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">
                    Litho
                  </text>

                  <circle cx="348" cy="235" r="30" fill="var(--bg-card)" stroke="#f59e0b" strokeWidth="3" />
                  <text x="348" y="232" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">
                    Helios GmbH
                  </text>
                  <text x="348" y="245" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                    (Orphan)
                  </text>
                </g>
              ) : (
                <g>
                  <circle
                    cx="295"
                    cy="175"
                    r="34"
                    fill="var(--bg-card)"
                    stroke={paradigm === 'vector' ? '#94a3b8' : '#7c3aed'}
                    strokeWidth="3.5"
                  />
                  <text
                    x="295"
                    y="171"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="11.5"
                    fontWeight="800"
                  >
                    Helios
                  </text>
                  <text
                    x="295"
                    y="186"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="11.5"
                    fontWeight="800"
                  >
                    Litho
                  </text>
                  <text
                    x="295"
                    y="128"
                    textAnchor="middle"
                    fill={paradigm === 'vector' ? '#94a3b8' : '#7c3aed'}
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {paradigm === 'vector' ? 'MISSED!' : 'HOP 1 (BRIDGE)'}
                  </text>
                </g>
              )}

              {/* Node 3: Target Regulation / Supernode */}
              <g>
                <circle
                  cx="470"
                  cy="175"
                  r={failure === 'supernode' ? 40 : 35}
                  fill="var(--bg-card)"
                  stroke={
                    failure === 'supernode'
                      ? '#dc2626'
                      : paradigm === 'vector'
                      ? '#94a3b8'
                      : '#059669'
                  }
                  strokeWidth="3.5"
                />
                <text
                  x="470"
                  y="171"
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="11.5"
                  fontWeight="800"
                >
                  EU Export
                </text>
                <text
                  x="470"
                  y="186"
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="11.5"
                  fontWeight="800"
                >
                  Control #9
                </text>
                {failure === 'supernode' ? (
                  <g>
                    <rect
                      x="412"
                      y="108"
                      width="116"
                      height="20"
                      rx="6"
                      fill="var(--bg-card)"
                      stroke="#dc2626"
                      strokeWidth="1.5"
                    />
                    <text
                      x="470"
                      y="122"
                      textAnchor="middle"
                      fill="#dc2626"
                      fontSize="10"
                      fontWeight="800"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      HUB EXPLOSION
                    </text>
                  </g>
                ) : (
                  <text
                    x="470"
                    y="124"
                    textAnchor="middle"
                    fill={paradigm === 'vector' ? '#94a3b8' : '#059669'}
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {paradigm === 'vector' ? 'UNREACHABLE' : 'HOP 2 (ANSWER)'}
                  </text>
                )}
              </g>

              {/* Cypher Drift Code Overlay */}
              {failure === 'cypher-drift' && (
                <g>
                  <rect
                    x="32"
                    y="272"
                    width="576"
                    height="78"
                    rx="12"
                    fill="#0f172a"
                    stroke="#ef4444"
                    strokeWidth="2"
                  />
                  <text x="48" y="296" fill="#f87171" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    HALLUCINATED CYPHER (SCHEMA DRIFT):
                  </text>
                  <text x="48" y="317" fill="#e2e8f0" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                    MATCH (p:Product)-[:SUPPLIES_TO]-&gt;(r:Rule) RETURN r  // 0 rows!
                  </text>
                  <text x="48" y="337" fill="#34d399" fontSize="11" fontFamily="JetBrains Mono, monospace">
                    ACTUAL SCHEMA: (:Product)-[:USES_CHIP]-&gt;(:Vendor)-[:REGULATED_BY]-&gt;(:Rule)
                  </text>
                </g>
              )}

              {/* Graph DB Physical Limits Overlay */}
              {failure === 'db-limits' && (
                <g>
                  <rect
                    x="32"
                    y="264"
                    width="576"
                    height="90"
                    rx="12"
                    fill="var(--bg-card)"
                    stroke="#d97706"
                    strokeWidth="2"
                  />
                  <text x="48" y="287" fill="#d97706" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    GRAPH DB PHYSICAL LIMITS (NEO4J / DISTRIBUTED KGs):
                  </text>
                  <text x="48" y="308" fill="var(--text-primary)" fontSize="11.5">
                    • Pointer-chasing causes random RAM/NVMe misses at multi-hop scale
                  </text>
                  <text x="48" y="327" fill="var(--text-primary)" fontSize="11.5">
                    • Distributed sharding cuts edges across network hops (10x tail latency)
                  </text>
                  <text x="48" y="346" fill="var(--text-primary)" fontSize="11.5">
                    • Deleting 1 doc triggers expensive Leiden re-clustering + summary rebuilds
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Right Panel: Metrics, Architecture Reality & Hard Limitations */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[var(--bg-card)] flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--accent-violet)] flex items-center gap-1.5">
                  <Network className="w-4 h-4" />
                  {activeSpec.name}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                  Latency: {activeSpec.queryLatency}
                </span>
              </div>

              <p className="text-base text-[var(--text-secondary)] leading-relaxed mb-5">
                {activeSpec.howItWorks}
              </p>

              {/* Active Failure Box */}
              <div
                className={`p-4 rounded-xl border mb-5 ${
                  failure === 'none'
                    ? 'bg-emerald-500/8 border-emerald-500/30'
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-xs font-mono font-bold uppercase ${
                      failure === 'none'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {activeFailure.label}
                  </span>
                  <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                    {activeFailure.severity}
                  </span>
                </div>
                <p className="text-sm sm:text-[15px] text-[var(--text-primary)] leading-snug">
                  {activeFailure.summary}
                </p>
              </div>

              {/* Capability Gauges */}
              <div className="space-y-3">
                {[
                  { label: 'Multi-Hop Associative Reasoning', value: activeSpec.multiHopScore, color: 'bg-violet-500' },
                  { label: 'Global Corpus Sensemaking', value: activeSpec.globalSenseScore, color: 'bg-blue-500' },
                  { label: 'Incremental Write / Update Ease', value: activeSpec.updateEase, color: 'bg-emerald-500' },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between text-sm font-bold mb-1">
                      <span className="text-[var(--text-primary)]">{m.label}</span>
                      <span className="font-mono text-[var(--text-primary)]">{m.value}/100</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden border border-[var(--border-color)]">
                      <div className={`h-full rounded-full transition-all duration-500 ${m.color}`} style={{ width: `${m.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Graph Engineering Truth Strip */}
            <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-[var(--border-color)]">
              <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] text-center">
                <DollarSign className="w-4 h-4 mx-auto text-amber-500 mb-1" />
                <div className="text-xs font-mono font-bold text-[var(--text-primary)]">
                  {activeSpec.indexCost}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">Index Cost</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] text-center">
                <GitFork className="w-4 h-4 mx-auto text-violet-500 mb-1" />
                <div className="text-xs font-mono font-bold text-[var(--text-primary)]">
                  {paradigm === 'vector' ? '0 Hops' : paradigm === 'lightrag' ? '1–2 Hops' : '2–4 Hops'}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">Reach Depth</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] text-center">
                <Database className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                <div className="text-xs font-mono font-bold text-[var(--text-primary)]">
                  {paradigm === 'vector' ? 'ANN Only' : 'KG + Vec'}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">Infra Stack</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Engineering Deep-Dive Cards: Graph DB & Retrieval Limitations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: Cpu,
            title: '1. The Extraction Quality Bottleneck',
            body: 'GraphRAG is only as smart as its ingestion NER/triple extractor. Using cheap SLMs causes 25–40% silent edge loss and duplicate aliases; using Frontier LLMs costs 10x–50x normal vector indexing.',
          },
          {
            icon: Database,
            title: '2. Graph DB Scaling Reality',
            body: 'Native Graph DBs (Neo4j, Neptune) struggle with horizontal sharding because connected graphs resist clean partitioning (minimum-cut problem). Many teams now run Postgres + pgvector + Apache AGE or in-memory sparse PPR matrices (HippoRAG).',
          },
          {
            icon: Zap,
            title: '3. When GraphRAG Loses to Hybrid + Agent',
            body: 'For single-hop lookups, exact code search, or rapidly mutating tickets/docs, GraphRAG adds massive engineering overhead and stale summaries while scoring EQUAL or WORSE than Hybrid + Rerank.',
          },
        ].map((card) => (
          <div key={card.title} className="atlas-card p-5">
            <card.icon className="w-5 h-5 text-[var(--accent-violet)] mb-2.5" />
            <h4 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] mb-1.5">
              {card.title}
            </h4>
            <p className="text-sm sm:text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
              {card.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
