import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Flame, ShieldAlert, Zap } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

interface MythCard {
  id: string;
  short: string;
  mythTitle: string;
  truthTitle: string;
  metricLeft: { label: string; mythVal: string; truthVal: string };
  metricRight: { label: string; mythVal: string; truthVal: string };
  takeaway: string;
}

const MYTHS: MythCard[] = [
  {
    id: 'long-ctx',
    short: '1M Context',
    mythTitle: '1-Million-Token Context Windows Killed RAG',
    truthTitle: 'Chroma Context Rot: More Tokens Actively Degrade Reasoning',
    metricLeft: { label: 'Effective Recall', mythVal: '99% Assumed', truthVal: '44% Under Distractors' },
    metricRight: { label: 'Cost per Query', mythVal: 'Cheap?', truthVal: '$1.20 vs $0.02 RAG' },
    takeaway: 'RAG is now an attention shield. Feeding 5 crisp reranked chunks beats dumping 200K raw tokens.',
  },
  {
    id: 'cosine',
    short: 'Cosine 0.85',
    mythTitle: 'A 0.85 Cosine Similarity Score Means High Relevance',
    truthTitle: 'Anisotropic Cone Crowding Makes Unrelated Docs Score 0.80+',
    metricLeft: { label: 'Unrelated HR Doc', mythVal: '0.10 Expected', truthVal: '0.82 Inside Cone' },
    metricRight: { label: 'Real Fix', mythVal: 'Fixed Cutoff', truthVal: 'Cross-Encoder Rerank' },
    takeaway: 'Raw cosine thresholds break across embedding models. Always normalize or score pairs with a Cross-Encoder.',
  },
  {
    id: 'graphrag',
    short: 'GraphRAG Always',
    mythTitle: 'GraphRAG Always Beats Vector Search',
    truthTitle: 'GraphRAG Brings 28x Ingest Cost, Supernodes, and Update Lag',
    metricLeft: { label: 'Single-Hop Factoid', mythVal: 'Graph Wins?', truthVal: 'Hybrid + Rerank Wins' },
    metricRight: { label: 'Indexing Bill', mythVal: 'Same Cost?', truthVal: '10x to 28x Tokens' },
    takeaway: 'Use GraphRAG (HippoRAG / LightRAG) for multi-hop bridges and global trends, not simple lookups.',
  },
  {
    id: 'topk',
    short: 'Top-20 Safe',
    mythTitle: 'Retrieve Top-20 Chunks So You Never Miss the Answer',
    truthTitle: 'Chunks #6 to #20 Flood the Prompt With Semantic Distractors',
    metricLeft: { label: 'Signal Ratio', mythVal: 'More = Better', truthVal: 'Diluted Attention' },
    metricRight: { label: 'Optimal Pattern', mythVal: 'Direct Top-20', truthVal: 'Top-50 -> Rerank Top-5' },
    takeaway: 'High recall happens in Stage 1 (Top-50). High precision MUST happen before generation (Top-5).',
  },
  {
    id: 'slm',
    short: '8B Everywhere',
    mythTitle: 'Swap In a Cheap 8B SLM Across the Whole RAG Stack',
    truthTitle: 'SLMs Crush Routing & Grading, Then Collapse on Extraction & Synthesis',
    metricLeft: { label: 'Router / Grader', mythVal: 'SLM Wins', truthVal: '18ms & 94% Quality' },
    metricRight: { label: 'Graph / Conflicts', mythVal: 'SLM Wins?', truthVal: '58% (Alias Fracture)' },
    takeaway: 'Use a tiered model stack: SLMs for routing and reranking, Frontier LLMs for hard synthesis.',
  },
  {
    id: 'code-vec',
    short: 'Code Vectors',
    mythTitle: 'Vector Embeddings Are Best for Searching Codebases',
    truthTitle: 'ripgrep + AST Agentic Search Beats Vector DBs on Live Code',
    metricLeft: { label: 'Exact Symbol Trace', mythVal: 'Fuzzy Cosine', truthVal: '100% Exact Line Hit' },
    metricRight: { label: 'Index Staleness', mythVal: 'Re-embed Lag', truthVal: '0ms Fresh on Git' },
    takeaway: 'Vectors blur ERR-4092 vs ERR-4091 and sever call stacks. Agentic grep + file reads win codebases.',
  },
  {
    id: 'rag-all',
    short: 'RAG Does All',
    mythTitle: 'RAG Replaces SQL Databases and Model Fine-Tuning',
    truthTitle: 'RAG Fails Exact Aggregations and Cannot Teach New Skills',
    metricLeft: { label: 'Sum 80K Invoices', mythVal: 'Top-10 Chunks', truthVal: 'Text-to-SQL / Python' },
    metricRight: { label: 'Tone & Behavior', mythVal: 'Stuff Examples', truthVal: 'Fine-Tuning (SFT/RL)' },
    takeaway: 'Route cleanly: RAG for private unstructured facts, SQL for math, Fine-Tuning for behavior.',
  },
];

export const MythBusterStudio: React.FC = () => {
  const [mythIdx, setMythIdx] = useState<number>(0);
  const [view, setView] = useState<'myth' | 'truth'>('truth');

  const item = MYTHS[mythIdx];
  const isTruth = view === 'truth';

  return (
    <div className="space-y-4">
      <StudioPageHeader
        stepBadge="Module 10"
        title="Community Myth-Busting Visual Arena"
        oneLiner="Flip between viral industry myths and first-principles engineering truth across 7 core battlegrounds."
        accent="crimson"
        rightSlot={
          <SegmentedControl
            layoutId="myth-mode"
            value={view}
            onChange={setView}
            accent={isTruth ? 'emerald' : 'crimson'}
            size="sm"
            options={[
              { id: 'myth', label: 'The Viral Myth' },
              { id: 'truth', label: 'Bust It: Ground Truth' },
            ]}
          />
        }
      />

      {/* Myth Selector Strip */}
      <div className="flex flex-wrap gap-1.5">
        {MYTHS.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMythIdx(i);
              setView('truth');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
              i === mythIdx
                ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white border-transparent shadow-sm'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]'
            }`}
          >
            0{i + 1} {m.short}
          </button>
        ))}
      </div>

      {/* Main Visual Battle Canvas */}
      <div className="studio-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Animated SVG Stage (7 cols) */}
          <div className="lg:col-span-7 p-5 studio-canvas border-b lg:border-b-0 lg:border-r border-[var(--border-color)] flex items-center justify-center">
            <motion.svg
              key={`${item.id}-${view}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              viewBox="0 0 600 310"
              className="w-full h-auto select-none"
            >
              {/* Status Ribbon */}
              <rect
                x="20"
                y="16"
                width="178"
                height="28"
                rx="14"
                fill={isTruth ? '#059669' : '#e11d48'}
              />
              <text
                x="109"
                y="34"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="11.5"
                fontWeight="800"
                fontFamily="JetBrains Mono, monospace"
              >
                {isTruth ? 'VERIFIED REALITY' : 'POPULAR MYTH'}
              </text>

              {/* Visual Diagram Per Myth */}
              {item.id === 'long-ctx' && (
                <g>
                  <rect x="30" y="72" width="540" height="58" rx="14" fill="var(--bg-card)" stroke={isTruth ? '#e11d48' : '#38bdf8'} strokeWidth="2.5" />
                  <text x="48" y="96" fill="var(--text-primary)" fontSize="13" fontWeight="800">
                    1,000,000 Token Dump
                  </text>
                  <rect x="48" y="106" width={isTruth ? 210 : 500} height="12" rx="6" fill={isTruth ? '#e11d48' : '#10b981'} />
                  <text x="554" y="96" textAnchor="end" fill={isTruth ? '#fb7185' : '#34d399'} fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    {isTruth ? '44% Recall / 14s' : '99% Assumed'}
                  </text>

                  <rect x="30" y="165" width="540" height="58" rx="14" fill="var(--bg-card)" stroke="#10b981" strokeWidth="2.5" />
                  <text x="48" y="189" fill="var(--text-primary)" fontSize="13" fontWeight="800">
                    Lean Reranked Top-5 RAG (3K Tokens)
                  </text>
                  <rect x="48" y="199" width="465" height="12" rx="6" fill="#10b981" />
                  <text x="554" y="189" textAnchor="end" fill="#10b981" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    92% Recall / 1.1s
                  </text>
                </g>
              )}

              {item.id === 'cosine' && (
                <g>
                  <circle cx="290" cy="175" r="102" fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
                  {isTruth ? (
                    <>
                      <path d="M 290 175 L 368 106 A 102 102 0 0 1 388 198 Z" fill="rgba(225,29,72,0.18)" stroke="#e11d48" strokeDasharray="5 4" strokeWidth="2" />
                      <line x1="290" y1="175" x2="380" y2="140" stroke="#38bdf8" strokeWidth="3.5" />
                      <circle cx="380" cy="140" r="8" fill="#38bdf8" />
                      <text x="396" y="136" fill="#38bdf8" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono, monospace">QUERY</text>
                      <circle cx="372" cy="166" r="8" fill="#e11d48" />
                      <text x="390" y="170" fill="#fb7185" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono, monospace">HR FAQ: 0.84!</text>
                      <circle cx="352" cy="192" r="8" fill="#10b981" />
                      <text x="370" y="198" fill="#34d399" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono, monospace">TRUE DOC: 0.83</text>
                    </>
                  ) : (
                    <>
                      <line x1="290" y1="175" x2="380" y2="140" stroke="#38bdf8" strokeWidth="3.5" />
                      <circle cx="380" cy="140" r="8" fill="#38bdf8" />
                      <circle cx="374" cy="154" r="8" fill="#10b981" />
                      <text x="394" y="158" fill="#10b981" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono, monospace">TRUE: 0.90</text>
                      <circle cx="200" cy="215" r="8" fill="#94a3b8" />
                      <text x="112" y="218" fill="var(--text-muted)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">HR: 0.12</text>
                    </>
                  )}
                </g>
              )}

              {item.id !== 'long-ctx' && item.id !== 'cosine' && (
                <g>
                  {/* Universal Animated Side-by-Side Comparison Visual */}
                  <rect x="28" y="74" width="252" height="196" rx="18" fill="var(--bg-card)" stroke={isTruth ? '#e11d48' : '#38bdf8'} strokeWidth="2.5" />
                  <text x="48" y="106" fill={isTruth ? '#fb7185' : '#38bdf8'} fontSize="12" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    {isTruth ? 'NAIVE ASSUMPTION FAILS' : 'WHAT PEOPLE EXPECT'}
                  </text>
                  <rect x="48" y="128" width="212" height="44" rx="12" fill="var(--bg-subtle)" />
                  <text x="154" y="155" textAnchor="middle" fill="var(--text-primary)" fontSize="13.5" fontWeight="800">
                    {item.metricLeft.mythVal}
                  </text>
                  <rect x="48" y="190" width="212" height="44" rx="12" fill="var(--bg-subtle)" />
                  <text x="154" y="217" textAnchor="middle" fill="var(--text-secondary)" fontSize="13" fontWeight="700">
                    {item.metricRight.mythVal}
                  </text>

                  <path d="M 284 172 L 316 172" stroke={isTruth ? '#10b981' : '#94a3b8'} strokeWidth="4" className="animate-dash-flow" />

                  <rect x="320" y="74" width="252" height="196" rx="18" fill="var(--bg-card)" stroke="#10b981" strokeWidth="2.5" />
                  <text x="340" y="106" fill="#10b981" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    PRODUCTION REALITY
                  </text>
                  <rect x="340" y="128" width="212" height="44" rx="12" fill="rgba(16,185,129,0.14)" />
                  <text x="446" y="155" textAnchor="middle" fill="var(--text-primary)" fontSize="13.5" fontWeight="800">
                    {item.metricLeft.truthVal}
                  </text>
                  <rect x="340" y="190" width="212" height="44" rx="12" fill="rgba(56,189,248,0.14)" />
                  <text x="446" y="217" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">
                    {item.metricRight.truthVal}
                  </text>
                </g>
              )}
            </motion.svg>
          </div>

          {/* Right High-Signal Card (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[var(--bg-card)] flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
                <div className="text-xs font-mono font-bold uppercase text-rose-500 flex items-center gap-1.5 mb-1">
                  <ShieldAlert className="w-4 h-4" /> Myth #{mythIdx + 1}
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] leading-snug">
                  {item.mythTitle}
                </h3>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/35">
                <div className="text-xs font-mono font-bold uppercase text-emerald-500 flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="w-4 h-4" /> Ground Truth
                </div>
                <h4 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] leading-snug">
                  {item.truthTitle}
                </h4>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-subtle)]/80 border border-[var(--border-color)] flex items-start gap-2.5">
              {isTruth ? (
                <Zap className="w-5 h-5 text-[var(--accent-blue)] shrink-0 mt-0.5" />
              ) : (
                <Flame className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              )}
              <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                {item.takeaway}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
