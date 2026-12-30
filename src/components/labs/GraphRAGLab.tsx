import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Database, DollarSign, GitFork } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type GraphParadigm = 'vector' | 'ms-graphrag' | 'hipporag' | 'lightrag';
type GraphFailure = 'none' | 'entity-split' | 'supernode' | 'cypher-drift' | 'db-limits';

interface ParadigmSpec {
  id: GraphParadigm;
  label: string;
  cost: string;
  latency: string;
  multiHop: number;
  globalSense: number;
  updateEase: number;
  caption: string;
}

const PARADIGMS: ParadigmSpec[] = [
  {
    id: 'vector',
    label: 'Flat Vector',
    cost: '1x',
    latency: '0.9s',
    multiHop: 34,
    globalSense: 18,
    updateEase: 95,
    caption: 'Matches isolated chunks only. Never follows bridge links across supplier and export docs.',
  },
  {
    id: 'ms-graphrag',
    label: 'MS GraphRAG',
    cost: '28x',
    latency: '6.8s',
    multiHop: 84,
    globalSense: 95,
    updateEase: 22,
    caption: 'Leiden clusters and LLM community summaries win global themes at massive indexing cost.',
  },
  {
    id: 'hipporag',
    label: 'HippoRAG 2',
    cost: '4.5x',
    latency: '1.7s',
    multiHop: 93,
    globalSense: 72,
    updateEase: 68,
    caption: 'Dual Phrase + Passage graph fires a fast Personalized PageRank wave across 2 to 3 hops.',
  },
  {
    id: 'lightrag',
    label: 'LightRAG',
    cost: '3.5x',
    latency: '1.5s',
    multiHop: 78,
    globalSense: 81,
    updateEase: 82,
    caption: 'Dual low and high level keys allow fast incremental inserts, limited to shallow 1-hop reach.',
  },
];

const FAILURES: { id: GraphFailure; label: string; note: string }[] = [
  { id: 'none', label: 'Healthy', note: 'Canonical entities, bounded degree, valid edge schema.' },
  {
    id: 'entity-split',
    label: 'Entity Split',
    note: 'LLM splits "Helios Litho" and "Helios GmbH" into 2 disconnected nodes. Multi-hop bridge snaps.',
  },
  {
    id: 'supernode',
    label: 'Supernode O(d²)',
    note: 'Hub node with 42,800 edges explodes 2-hop traversal into RAM spikes and noisy context.',
  },
  {
    id: 'cypher-drift',
    label: 'Cypher Drift',
    note: 'LLM invents wrong edge direction (:SUPPLIES_TO vs :USES_CHIP) and silently returns 0 rows.',
  },
  {
    id: 'db-limits',
    label: 'Graph DB Limits',
    note: 'Pointer-chasing disk misses, distributed shard edge cuts, and Leiden community rebuild storms.',
  },
];

export const GraphRAGLab: React.FC = () => {
  const [paradigm, setParadigm] = useState<GraphParadigm>('hipporag');
  const [failure, setFailure] = useState<GraphFailure>('none');

  const spec = PARADIGMS.find((p) => p.id === paradigm)!;
  const failObj = FAILURES.find((f) => f.id === failure)!;

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 06"
        title="GraphRAG Architecture & Brutal Failure Modes"
        oneLiner="Compare graph traversal engines, then flip the fault switchboard to break entity resolution, hubs, and Cypher."
        analogy="Think of a detective's red-string evidence board: Vector Search only finds sticky notes with similar words, while GraphRAG follows the red string across 3 separate clues. A Supernode is tying 40,000 strings to one pin until the board collapses."
        accent="violet"
        rightSlot={
          <SegmentedControl
            layoutId="graph-paradigm"
            value={paradigm}
            onChange={setParadigm}
            accent="violet"
            size="sm"
            options={PARADIGMS.map((p) => ({ id: p.id, label: p.label, badge: p.cost }))}
          />
        }
      />

      <div className="studio-card overflow-hidden">
        {/* Fault Switchboard Ribbon */}
        <div className="px-5 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/55 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            Fault Switchboard
          </span>
          <SegmentedControl
            layoutId="graph-fault"
            value={failure}
            onChange={setFailure}
            accent={failure === 'none' ? 'emerald' : 'crimson'}
            size="sm"
            options={FAILURES.map((f) => ({ id: f.id, label: f.label }))}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Knowledge Graph SVG (7 cols) */}
          <div className="lg:col-span-7 p-4 sm:p-5 studio-canvas border-b lg:border-b-0 lg:border-r border-[var(--border-color)]">
            <svg viewBox="0 0 640 365" className="w-full h-auto select-none" role="img" aria-label="Knowledge graph traversal simulation">
              {/* Leiden Clusters for MS GraphRAG */}
              {paradigm === 'ms-graphrag' && (
                <g>
                  <ellipse cx="155" cy="170" rx="125" ry="108" fill="rgba(124,58,237,0.10)" stroke="#7c3aed" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="155" y="76" textAnchor="middle" fill="#7c3aed" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                    COMMUNITY C1 (SUMMARY)
                  </text>
                  <ellipse cx="465" cy="170" rx="145" ry="112" fill="rgba(37,99,235,0.10)" stroke="#2563eb" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="465" y="74" textAnchor="middle" fill="#2563eb" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                    COMMUNITY C2 (SUMMARY)
                  </text>
                </g>
              )}

              {/* Supernode Fan */}
              {failure === 'supernode' && (
                <g>
                  {Array.from({ length: 18 }).map((_, i) => {
                    const ang = (i / 18) * Math.PI * 2;
                    const tx = 470 + Math.cos(ang) * 120;
                    const ty = 175 + Math.sin(ang) * 120;
                    return (
                      <g key={`sn-${i}`}>
                        <line x1="470" y1="175" x2={tx} y2={ty} stroke="#e11d48" strokeOpacity="0.55" strokeWidth="1.6" className="animate-dash-flow" />
                        <circle cx={tx} cy={ty} r="4.5" fill="#e11d48" fillOpacity="0.72" />
                      </g>
                    );
                  })}
                  <rect x="304" y="16" width="322" height="28" rx="9" fill="#e11d48" />
                  <text x="465" y="34" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                    SUPERNODE: 42,800 EDGES TO OOM NOISE
                  </text>
                </g>
              )}

              {/* Edge 1 */}
              <line
                x1="125"
                y1="175"
                x2={failure === 'entity-split' ? '248' : '295'}
                y2={failure === 'entity-split' ? '130' : '175'}
                stroke={paradigm === 'vector' ? 'var(--border-strong)' : failure === 'cypher-drift' ? '#e11d48' : '#7c3aed'}
                strokeWidth={paradigm === 'vector' ? 1.5 : 3.5}
                strokeDasharray={paradigm === 'vector' || failure === 'cypher-drift' ? '5 5' : undefined}
                className={paradigm !== 'vector' && failure === 'none' ? 'animate-dash-flow' : ''}
              />
              <text x="208" y={failure === 'entity-split' ? '134' : '160'} textAnchor="middle" fill="var(--text-muted)" fontSize="10.5" fontFamily="Geist Mono, monospace" fontWeight="700">
                {failure === 'cypher-drift' ? 'WRONG :SUPPLIES' : 'USES_CHIP'}
              </text>

              {/* Edge 2 */}
              {failure !== 'entity-split' ? (
                <>
                  <line
                    x1="295"
                    y1="175"
                    x2="470"
                    y2="175"
                    stroke={paradigm === 'vector' ? 'var(--border-strong)' : failure === 'cypher-drift' ? '#e11d48' : '#2563eb'}
                    strokeWidth={paradigm === 'vector' ? 1.5 : 3.5}
                    strokeDasharray={paradigm === 'vector' || failure === 'cypher-drift' ? '5 5' : undefined}
                    className={paradigm !== 'vector' && failure === 'none' ? 'animate-dash-flow' : ''}
                  />
                  <text x="383" y="160" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5" fontFamily="Geist Mono, monospace" fontWeight="700">
                    {failure === 'cypher-drift' ? 'WRONG DIR' : 'REGULATED_BY'}
                  </text>
                </>
              ) : (
                <g>
                  <line x1="298" y1="138" x2="345" y2="224" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="4 4" />
                  <rect x="238" y="166" width="150" height="24" rx="7" fill="#e11d48" />
                  <text x="313" y="182" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700" fontFamily="Geist Mono, monospace">
                    NO EDGE (ALIAS SPLIT)
                  </text>
                  <line x1="348" y1="228" x2="470" y2="175" stroke="#94a3b8" strokeWidth="2" />
                </g>
              )}

              {/* Dual-Node Passage Cards in HippoRAG 2 */}
              {paradigm === 'hipporag' && failure === 'none' && (
                <g>
                  {[
                    { px: 125, label: 'Passage #104', sub: 'Q4 Memo' },
                    { px: 295, label: 'Passage #418', sub: 'Chip BOM' },
                    { px: 470, label: 'Passage #892', sub: 'EU Rule' },
                  ].map((pas) => (
                    <g key={pas.label}>
                      <line x1={pas.px} y1="208" x2={pas.px} y2="266" stroke="#10b981" strokeWidth="2.5" className="animate-dash-flow-slow" />
                      <rect x={pas.px - 60} y="266" width="120" height="46" rx="11" fill="var(--bg-card)" stroke="#10b981" strokeWidth="2" />
                      <text x={pas.px} y="286" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                        {pas.label}
                      </text>
                      <text x={pas.px} y="302" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">
                        {pas.sub}
                      </text>
                    </g>
                  ))}
                  <text x="320" y="344" textAnchor="middle" fill="#059669" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                    PPR WAVE ACTIVATES ALL 3 GROUNDING PASSAGES
                  </text>
                </g>
              )}

              {/* Node 1: Seed */}
              <g>
                {paradigm === 'vector' && (
                  <circle cx="125" cy="175" r="56" fill="rgba(37,99,235,0.12)" stroke="#2563eb" strokeWidth="2" strokeDasharray="4 4" />
                )}
                {paradigm === 'hipporag' && failure === 'none' && (
                  <circle cx="125" cy="175" r="38" fill="none" stroke="#7c3aed" strokeWidth="3" className="animate-pulse-ring" />
                )}
                <circle cx="125" cy="175" r="34" fill="var(--bg-card)" stroke="#2563eb" strokeWidth="3.5" />
                <text x="125" y="171" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="800">Project</text>
                <text x="125" y="186" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="800">Atlas</text>
                <text x="125" y="128" textAnchor="middle" fill="#2563eb" fontSize="10.5" fontWeight="700" fontFamily="Geist Mono, monospace">HOP 0 SEED</text>
              </g>

              {/* Node 2: Bridge */}
              {failure === 'entity-split' ? (
                <g>
                  <circle cx="272" cy="122" r="28" fill="var(--bg-card)" stroke="#e11d48" strokeWidth="3" />
                  <text x="272" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">Helios</text>
                  <text x="272" y="133" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">Litho</text>
                  <circle cx="348" cy="234" r="30" fill="var(--bg-card)" stroke="#f59e0b" strokeWidth="3" />
                  <text x="348" y="232" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">Helios GmbH</text>
                  <text x="348" y="245" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="Geist Mono, monospace">Orphan</text>
                </g>
              ) : (
                <g>
                  <circle cx="295" cy="175" r="34" fill="var(--bg-card)" stroke={paradigm === 'vector' ? '#94a3b8' : '#7c3aed'} strokeWidth="3.5" />
                  <text x="295" y="171" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="800">Helios</text>
                  <text x="295" y="186" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="800">Litho</text>
                  <text x="295" y="128" textAnchor="middle" fill={paradigm === 'vector' ? '#94a3b8' : '#7c3aed'} fontSize="10.5" fontWeight="700" fontFamily="Geist Mono, monospace">
                    {paradigm === 'vector' ? 'MISSED' : 'HOP 1 BRIDGE'}
                  </text>
                </g>
              )}

              {/* Node 3: Target */}
              <g>
                <circle cx="470" cy="175" r={failure === 'supernode' ? 40 : 35} fill="var(--bg-card)" stroke={failure === 'supernode' ? '#e11d48' : paradigm === 'vector' ? '#94a3b8' : '#059669'} strokeWidth="3.5" />
                <text x="470" y="171" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="800">EU Export</text>
                <text x="470" y="186" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="800">Rule #9</text>
                {failure === 'supernode' ? (
                  <g>
                    <rect x="412" y="106" width="116" height="20" rx="6" fill="var(--bg-card)" stroke="#e11d48" strokeWidth="1.5" />
                    <text x="470" y="120" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="800" fontFamily="Geist Mono, monospace">HUB EXPLOSION</text>
                  </g>
                ) : (
                  <text x="470" y="124" textAnchor="middle" fill={paradigm === 'vector' ? '#94a3b8' : '#059669'} fontSize="10.5" fontWeight="700" fontFamily="Geist Mono, monospace">
                    {paradigm === 'vector' ? 'UNREACHABLE' : 'HOP 2 ANSWER'}
                  </text>
                )}
              </g>

              {/* Cypher Drift Visual Banner */}
              {failure === 'cypher-drift' && (
                <g>
                  <rect x="28" y="274" width="584" height="72" rx="12" fill="#0f172a" stroke="#e11d48" strokeWidth="2" />
                  <text x="44" y="297" fill="#fb7185" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                    HALLUCINATED CYPHER RETURNS 0 ROWS:
                  </text>
                  <text x="44" y="317" fill="#e2e8f0" fontSize="11" fontFamily="Geist Mono, monospace">
                    MATCH (p)-[:SUPPLIES_TO]-&gt;(r) RETURN r   // Actual edge: :USES_CHIP
                  </text>
                </g>
              )}

              {/* Graph DB Physical Limits Visual Banner */}
              {failure === 'db-limits' && (
                <g>
                  <rect x="28" y="266" width="584" height="82" rx="12" fill="var(--bg-card)" stroke="#d97706" strokeWidth="2" />
                  <text x="44" y="289" fill="#d97706" fontSize="11" fontWeight="800" fontFamily="Geist Mono, monospace">
                    GRAPH DB PHYSICAL CEILINGS (NEO4J / DISTRIBUTED KGS)
                  </text>
                  <text x="44" y="310" fill="var(--text-primary)" fontSize="11.5">
                    1. Pointer chasing causes random RAM/NVMe misses at multi-hop depth
                  </text>
                  <text x="44" y="331" fill="var(--text-primary)" fontSize="11.5">
                    2. Distributed sharding cuts edges across servers and 1 edit forces community rebuilds
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Right Live Specs & Fault Readout (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[var(--bg-card)] flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <p className="text-base font-medium text-[var(--text-primary)]">{spec.caption}</p>

              <div
                className={`p-3.5 rounded-2xl border ${
                  failure === 'none'
                    ? 'bg-emerald-500/8 border-emerald-500/30'
                    : 'bg-rose-500/10 border-rose-500/35'
                }`}
              >
                <div className="text-xs font-mono font-bold uppercase mb-1 text-[var(--text-muted)]">
                  Active State: {failObj.label}
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{failObj.note}</p>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Multi-Hop Reasoning', val: spec.multiHop, color: 'bg-violet-500' },
                  { label: 'Global Corpus Themes', val: spec.globalSense, color: 'bg-blue-500' },
                  { label: 'Incremental Update Ease', val: spec.updateEase, color: 'bg-emerald-500' },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between text-sm font-bold mb-1">
                      <span>{m.label}</span>
                      <span className="font-mono">{m.val}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${m.val}%` }}
                        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                        className={`h-full rounded-full ${m.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border-color)] text-center">
              <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)]/70">
                <DollarSign className="w-4 h-4 mx-auto text-amber-500 mb-0.5" />
                <div className="font-mono text-sm font-extrabold">{spec.cost}</div>
                <div className="text-[11px] text-[var(--text-muted)]">Ingest Cost</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)]/70">
                <GitFork className="w-4 h-4 mx-auto text-violet-500 mb-0.5" />
                <div className="font-mono text-sm font-extrabold">{spec.latency}</div>
                <div className="text-[11px] text-[var(--text-muted)]">Query p95</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)]/70">
                <Database className="w-4 h-4 mx-auto text-blue-500 mb-0.5" />
                <div className="font-mono text-sm font-extrabold">
                  {paradigm === 'vector' ? 'ANN' : 'KG + Vec'}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">Storage</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
