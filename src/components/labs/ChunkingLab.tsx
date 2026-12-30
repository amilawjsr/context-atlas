import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Link2, Scissors, Unlink } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type ChunkStrategyId =
  | 'fixed'
  | 'recursive'
  | 'semantic'
  | 'parent-child'
  | 'contextual'
  | 'late';

interface VisualBlock {
  id: string;
  tag: string;
  prefix?: string;
  content: string;
  state: 'broken' | 'warn' | 'good';
  caption: string;
}

interface StrategyData {
  id: ChunkStrategyId;
  label: string;
  paper: string;
  survives: boolean;
  coreference: number;
  tableScore: number;
  recall: number;
  speed: number;
  verdict: string;
  blocks: VisualBlock[];
}

const STRATEGIES: StrategyData[] = [
  {
    id: 'fixed',
    label: 'Fixed 512',
    paper: 'Naive Baseline',
    survives: false,
    coreference: 18,
    tableScore: 15,
    recall: 44,
    speed: 96,
    verdict: 'Pronoun "It" is orphaned and the Q3 table splits right through its column header.',
    blocks: [
      {
        id: 'f1',
        tag: 'Chunk 1',
        content: '## 4.2 Helix Cloud (Q3 FY25)\nHelix Cloud launched Project Nova across EU regions.',
        state: 'warn',
        caption: 'Has company name, zero financial numbers.',
      },
      {
        id: 'f2',
        tag: 'Chunk 2 (Torn!)',
        content: 'It surged 42% YoY to $184M ARR.\n| Quarter | Revenue | Gross Mar',
        state: 'broken',
        caption: 'Orphaned pronoun "It" and sheared table header.',
      },
      {
        id: 'f3',
        tag: 'Chunk 3 (Anonymous!)',
        content: 'gin |\n| Q3 2025 | $184M | 74.6% |\nExcludes legacy on-prem.',
        state: 'broken',
        caption: 'No company name anywhere inside this chunk.',
      },
    ],
  },
  {
    id: 'recursive',
    label: 'Recursive',
    paper: 'Markdown Boundary',
    survives: false,
    coreference: 42,
    tableScore: 76,
    recall: 64,
    speed: 92,
    verdict: 'Tables stay intact, yet the table chunk still loses its parent division name.',
    blocks: [
      {
        id: 'r1',
        tag: 'Chunk 1 (Heading)',
        content: '## 4.2 Helix Cloud (Q3 FY25)\nHelix Cloud launched Project Nova across EU regions.',
        state: 'good',
        caption: 'Clean paragraph cut.',
      },
      {
        id: 'r2',
        tag: 'Chunk 2 (Paragraph)',
        content: 'It surged 42% YoY to $184M ARR while onboarding spiked.',
        state: 'warn',
        caption: 'Pronoun "It" still detached from Helix Cloud.',
      },
      {
        id: 'r3',
        tag: 'Chunk 3 (Intact Table)',
        content: '| Quarter | Revenue | Gross Margin |\n| Q3 2025 | $184M | 74.6% |',
        state: 'warn',
        caption: 'Intact table, completely anonymous across 5 divisions.',
      },
    ],
  },
  {
    id: 'semantic',
    label: 'Semantic',
    paper: 'Cosine Drop Cut',
    survives: true,
    coreference: 72,
    tableScore: 74,
    recall: 75,
    speed: 68,
    verdict: 'Groups sentences with high cosine continuity so "Helix Cloud -> It" stays together.',
    blocks: [
      {
        id: 's1',
        tag: 'Topic Cluster A (cos 0.84)',
        content: '## 4.2 Helix Cloud (Q3 FY25)\nHelix Cloud launched Project Nova. It surged 42% YoY to $184M ARR.',
        state: 'good',
        caption: 'Pronoun stays bound to its subject.',
      },
      {
        id: 's2',
        tag: 'Topic Cluster B (cos dip 0.39)',
        content: '| Quarter | Revenue | Gross Margin |\n| Q3 2025 | $184M | 74.6% |',
        state: 'warn',
        caption: 'Prose to table drop still isolates the table.',
      },
    ],
  },
  {
    id: 'parent-child',
    label: 'Parent-Child',
    paper: 'Small to Big Pattern',
    survives: true,
    coreference: 84,
    tableScore: 94,
    recall: 81,
    speed: 80,
    verdict: 'Matches tight child span ("74.6% margin"), returns the entire Parent section to LLM.',
    blocks: [
      {
        id: 'p1',
        tag: 'PARENT §4.2 Returned to LLM',
        prefix: 'Indexed Children: [C1: Project Nova] [C2: 42% ARR] [C3: Q3 74.6% Margin]',
        content:
          '## 4.2 Helix Cloud (Q3 FY25)\nHelix Cloud launched Project Nova. It surged 42% YoY to $184M ARR.\n| Quarter | Revenue | Gross Margin |\n| Q3 2025 | $184M | 74.6% |',
        state: 'good',
        caption: 'Clean match + full context. Watch out for bloated parent size.',
      },
    ],
  },
  {
    id: 'contextual',
    label: 'Contextual',
    paper: 'Anthropic (2024)',
    survives: true,
    coreference: 98,
    tableScore: 96,
    recall: 95,
    speed: 52,
    verdict: 'Prepends a cached LLM context tag to every chunk, cutting retrieval failures by 67%.',
    blocks: [
      {
        id: 'c1',
        tag: 'Contextual Chunk 1',
        prefix: '[CONTEXT] ACME FY25 Q3 Filing, Section 4.2 Helix Cloud Division.',
        content: 'It surged 42% YoY to $184M ARR across EU sovereign regions.',
        state: 'good',
        caption: 'Pronoun disambiguated before embedding.',
      },
      {
        id: 'c2',
        tag: 'Contextual Chunk 2 (Table)',
        prefix: '[CONTEXT] Helix Cloud Division Q2 and Q3 FY2025 Revenue and Gross Margin.',
        content: '| Quarter | Revenue | Gross Margin |\n| Q3 2025 | $184M | 74.6% |',
        state: 'good',
        caption: 'Ranks #1 in both Dense and BM25 search.',
      },
    ],
  },
  {
    id: 'late',
    label: 'Late Chunk',
    paper: 'Jina AI (2024)',
    survives: true,
    coreference: 91,
    tableScore: 88,
    recall: 89,
    speed: 88,
    verdict: 'Embeds full 8K document FIRST so self-attention links pronouns, then pools chunk spans.',
    blocks: [
      {
        id: 'l1',
        tag: 'Full-Doc Transformer Pass -> Span Pool',
        prefix: 'Self-Attention Bond: "Helix Cloud" -> "It" (0.68) -> "Q3 74.6%" (0.54)',
        content:
          '[Span 1] ## 4.2 Helix Cloud Division\n[Span 2] It surged 42% YoY to $184M ARR\n[Span 3] | Q3 2025 | $184M | 74.6% |',
        state: 'good',
        caption: 'Zero extra LLM cost. Limited to embedder max window (~8K tokens).',
      },
    ],
  },
];

export const ChunkingLab: React.FC = () => {
  const [strategyId, setStrategyId] = useState<ChunkStrategyId>('fixed');
  const strategy = STRATEGIES.find((s) => s.id === strategyId)!;

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 04"
        title="Chunking Studio: Watch Documents Fracture or Heal"
        oneLiner="Test Query: What was Helix Cloud's Q3 2025 gross margin? Switch strategies to see how slicing alters meaning."
        analogy="Think of tearing a cookbook blindly every 500 letters: Card 1 lists flour and eggs, while Card 2 says 'Bake it at 400F' without naming the cake."
        accent="violet"
        rightSlot={
          <SegmentedControl
            layoutId="chunk-strategy"
            value={strategyId}
            onChange={setStrategyId}
            accent="violet"
            size="sm"
            options={STRATEGIES.map((s) => ({ id: s.id, label: s.label }))}
          />
        }
      />

      <div className="studio-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Visual Slicing Stage (7 cols) */}
          <div className="lg:col-span-7 p-5 studio-canvas border-b lg:border-b-0 lg:border-r border-[var(--border-color)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-[var(--accent-violet)] flex items-center gap-1.5">
                <Scissors className="w-4 h-4" />
                {strategy.label} ({strategy.paper})
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold ${
                  strategy.survives
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}
              >
                {strategy.survives ? <Link2 className="w-3.5 h-3.5" /> : <Unlink className="w-3.5 h-3.5" />}
                {strategy.survives ? 'QUERY SURVIVES' : 'CONTEXT BROKEN'}
              </span>
            </div>

            {/* Visual Attention Arc when Late Chunking is active */}
            {strategyId === 'late' && (
              <div className="p-3.5 rounded-xl bg-[var(--bg-card)] border border-violet-500/35">
                <svg viewBox="0 0 560 82" className="w-full h-auto">
                  <path d="M 85 52 Q 185 6 285 52" fill="none" stroke="#7c3aed" strokeWidth="3" className="animate-dash-flow" />
                  <path d="M 85 52 Q 275 -8 465 52" fill="none" stroke="#2563eb" strokeWidth="2.5" className="animate-dash-flow-slow" />
                  {[
                    { x: 18, w: 136, label: 'Helix Cloud', c: '#7c3aed' },
                    { x: 214, w: 142, label: '"It" surged 42%', c: '#2563eb' },
                    { x: 396, w: 146, label: 'Q3 | 74.6%', c: '#059669' },
                  ].map((node) => (
                    <g key={node.label}>
                      <rect x={node.x} y="46" width={node.w} height="30" rx="9" fill="var(--bg-subtle)" stroke={node.c} strokeWidth="2" />
                      <text x={node.x + node.w / 2} y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="700" fontFamily="Geist Mono, monospace">
                        {node.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            )}

            {/* Animated Visual Chunks */}
            <motion.div
              key={strategy.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="space-y-3"
            >
              {strategy.blocks.map((blk) => {
                const borderColor =
                  blk.state === 'broken'
                    ? 'border-rose-500'
                    : blk.state === 'warn'
                    ? 'border-amber-500'
                    : 'border-emerald-500';
                const tagBg =
                  blk.state === 'broken'
                    ? 'bg-rose-600'
                    : blk.state === 'warn'
                    ? 'bg-amber-600'
                    : 'bg-emerald-600';

                return (
                  <div key={blk.id} className={`rounded-2xl bg-[var(--bg-card)] border-2 ${borderColor} p-3.5 shadow-xs`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold text-white ${tagBg}`}>
                        {blk.tag}
                      </span>
                      <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1">
                        {blk.state === 'good' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <AlertCircle className={`w-3.5 h-3.5 ${blk.state === 'broken' ? 'text-rose-500' : 'text-amber-500'}`} />
                        )}
                        {blk.caption}
                      </span>
                    </div>

                    {blk.prefix && (
                      <div className="mb-2 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/25 text-xs font-mono font-semibold text-violet-700 dark:text-violet-300">
                        {blk.prefix}
                      </div>
                    )}

                    <pre className="whitespace-pre-wrap font-mono text-xs sm:text-[13px] leading-relaxed text-[var(--text-primary)] bg-[var(--bg-subtle)]/75 p-3 rounded-xl border border-[var(--border-color)]">
                      {blk.content}
                    </pre>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right Live Gauges (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[var(--bg-card)] flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Live Structural Gauges
              </div>

              {[
                { label: 'Pronoun Coreference', val: strategy.coreference },
                { label: 'Table Integrity', val: strategy.tableScore },
                { label: 'Retrieval Recall@5', val: strategy.recall },
                { label: 'Indexing Speed & Cost', val: strategy.speed },
              ].map((m) => {
                const fill =
                  m.val >= 80 ? 'bg-emerald-500' : m.val >= 55 ? 'bg-amber-500' : 'bg-rose-500';
                return (
                  <div key={m.label}>
                    <div className="flex justify-between text-sm font-bold mb-1.5">
                      <span className="text-[var(--text-primary)]">{m.label}</span>
                      <span className="font-mono text-[var(--text-primary)]">{m.val}%</span>
                    </div>
                    <div className="h-3 rounded-full bg-[var(--bg-subtle)] overflow-hidden border border-[var(--border-color)]">
                      <motion.div
                        initial={false}
                        animate={{ width: `${m.val}%` }}
                        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                        className={`h-full rounded-full ${fill}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                strategy.survives
                  ? 'bg-emerald-500/8 border-emerald-500/30'
                  : 'bg-rose-500/8 border-rose-500/30'
              }`}
            >
              <div className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] mb-1">
                Visual Takeaway
              </div>
              <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                {strategy.verdict}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
