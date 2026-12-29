import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileWarning,
  Layers,
  Scissors,
  Sparkles,
} from 'lucide-react';

type ChunkStrategyId =
  | 'fixed'
  | 'recursive'
  | 'semantic'
  | 'parent-child'
  | 'contextual'
  | 'late';

interface VisualChunk {
  id: string;
  label: string;
  prefix?: string;
  body: string;
  status: 'broken' | 'warning' | 'healthy';
  note: string;
  color: string;
}

interface StrategyConfig {
  id: ChunkStrategyId;
  name: string;
  short: string;
  paper: string;
  tagline: string;
  scores: {
    coreference: number;
    tableIntegrity: number;
    retrievalRecall: number;
    indexEfficiency: number;
  };
  queryMatchResult: {
    matchedChunk: string;
    canAnswerCorrectly: boolean;
    explanation: string;
  };
  chunks: VisualChunk[];
}

const STRATEGIES: StrategyConfig[] = [
  {
    id: 'fixed',
    name: 'Fixed-Size Token Split (512 tok)',
    short: 'Fixed Split',
    paper: 'Naive RAG Baseline',
    tagline: 'Blindly slices every N characters/tokens—ripping pronouns from subjects and shearing tables right down the middle.',
    scores: {
      coreference: 18,
      tableIntegrity: 15,
      retrievalRecall: 44,
      indexEfficiency: 96,
    },
    queryMatchResult: {
      matchedChunk: 'Chunk #2 (Orphaned Pronoun!)',
      canAnswerCorrectly: false,
      explanation:
        'User asks: "What was Helix Cloud Q3 gross margin?" Chunk #2 says "It surged 42%..." without naming Helix Cloud, AND the Q3 table row got sheared into Chunk #3!',
    },
    chunks: [
      {
        id: 'c1',
        label: 'Chunk 1 (0–180 chars)',
        body: '## 4.2 Helix Cloud Division — FY2025 Q3 Filing\nHelix Cloud launched Project Nova across EU sovereign regions in August.',
        status: 'warning',
        note: 'Has entity name ("Helix Cloud") & date, but zero financial figures.',
        color: '#f59e0b',
      },
      {
        id: 'c2',
        label: 'Chunk 2 (180–360 chars)',
        body: 'It surged 42% YoY to $184M ARR, though onboarding latency spiked 3x.\n| Quarter | Revenue | Gross Mar',
        status: 'broken',
        note: 'ORPHANED PRONOUN ("It") + TORN TABLE HEADER! Embedding vector has no idea who "It" is.',
        color: '#ef4444',
      },
      {
        id: 'c3',
        label: 'Chunk 3 (360–540 chars)',
        body: 'gin |\n| Q2 2025 | $142M | 68.1% |\n| Q3 2025 | $184M | 74.6% |\nNote: Excludes legacy on-prem contracts.',
        status: 'broken',
        note: 'Table column header sheared off ("gin |"). No company or division name anywhere inside chunk!',
        color: '#ef4444',
      },
    ],
  },
  {
    id: 'recursive',
    name: 'Recursive Character / Markdown Split',
    short: 'Recursive',
    paper: 'LangChain / Standard',
    tagline: 'Respects paragraph & newline boundaries so tables stay intact, but chunks STILL lose their parent heading & entity identity.',
    scores: {
      coreference: 42,
      tableIntegrity: 76,
      retrievalRecall: 64,
      indexEfficiency: 92,
    },
    queryMatchResult: {
      matchedChunk: 'Chunk #3 (Table without Entity)',
      canAnswerCorrectly: false,
      explanation:
        'Table stayed intact, but if the filing has 5 divisions, Chunk #3 has NO mention of "Helix Cloud"—so it loses to another division’s table!',
    },
    chunks: [
      {
        id: 'c1',
        label: 'Chunk 1 (Heading + Para 1)',
        body: '## 4.2 Helix Cloud Division — FY2025 Q3 Filing\nHelix Cloud launched Project Nova across EU sovereign regions in August.',
        status: 'healthy',
        note: 'Clean paragraph boundary.',
        color: '#3b82f6',
      },
      {
        id: 'c2',
        label: 'Chunk 2 (Para 2)',
        body: 'It surged 42% YoY to $184M ARR, though onboarding latency spiked 3x during regional cutover.',
        status: 'warning',
        note: 'Clean sentence, but "It" is STILL detached from "Helix Cloud".',
        color: '#f59e0b',
      },
      {
        id: 'c3',
        label: 'Chunk 3 (Table Block)',
        body: '| Quarter | Revenue | Gross Margin |\n| Q2 2025 | $142M | 68.1% |\n| Q3 2025 | $184M | 74.6% |\nNote: Excludes legacy on-prem contracts.',
        status: 'warning',
        note: 'Intact table—but completely anonymous! Missing division name.',
        color: '#f59e0b',
      },
    ],
  },
  {
    id: 'semantic',
    name: 'Semantic Boundary Chunking',
    short: 'Semantic',
    paper: 'Embedding Cosine Drop-Off',
    tagline: 'Embeds every sentence, plots cosine similarity between adjacent sentences, and cuts only where topic similarity drops sharply.',
    scores: {
      coreference: 72,
      tableIntegrity: 74,
      retrievalRecall: 75,
      indexEfficiency: 68,
    },
    queryMatchResult: {
      matchedChunk: 'Chunk #1 (Topic Cluster)',
      canAnswerCorrectly: true,
      explanation:
        'Because Sentences 1 & 2 share semantic continuity, they stay grouped! However, semantic boundaries can be noisy on terse tables and cost extra embedding passes.',
    },
    chunks: [
      {
        id: 'c1',
        label: 'Semantic Cluster A (cos = 0.84 -> keep)',
        body: '## 4.2 Helix Cloud Division — FY2025 Q3 Filing\nHelix Cloud launched Project Nova across EU sovereign regions in August. It surged 42% YoY to $184M ARR, though onboarding latency spiked 3x.',
        status: 'healthy',
        note: 'Coreference "Helix Cloud -> It" survived inside one coherent topic cluster!',
        color: '#10b981',
      },
      {
        id: 'c2',
        label: 'Semantic Cluster B (cos dip 0.41 -> CUT)',
        body: '| Quarter | Revenue | Gross Margin |\n| Q2 2025 | $142M | 68.1% |\n| Q3 2025 | $184M | 74.6% |\nNote: Excludes legacy on-prem contracts.',
        status: 'warning',
        note: 'Sharp cosine drop between prose and tabular markdown still isolates the table.',
        color: '#f59e0b',
      },
    ],
  },
  {
    id: 'parent-child',
    name: 'Hierarchical Parent-Child Retrieval',
    short: 'Parent-Child',
    paper: 'Small-to-Big Retrieval Pattern',
    tagline: 'Indexes small laser-focused child spans for crisp search matching, then returns the full Parent section to the LLM.',
    scores: {
      coreference: 84,
      tableIntegrity: 94,
      retrievalRecall: 81,
      indexEfficiency: 80,
    },
    queryMatchResult: {
      matchedChunk: 'Child #3 -> Returns Full Parent §4.2',
      canAnswerCorrectly: true,
      explanation:
        'Small child hits "Gross Margin 74.6%"; system automatically expands to Parent §4.2 so the LLM receives "Helix Cloud", the caveat, AND the full table.',
    },
    chunks: [
      {
        id: 'p1',
        label: 'PARENT §4.2 (Returned to LLM) — Contains 3 Indexed Children',
        prefix: 'CHILD VECTOR INDEX -> [C1: Project Nova] [C2: 42% YoY ARR] [C3: Q3 Gross Margin 74.6%]',
        body: '## 4.2 Helix Cloud Division — FY2025 Q3 Filing\nHelix Cloud launched Project Nova across EU sovereign regions in August. It surged 42% YoY to $184M ARR, though onboarding latency spiked 3x.\n| Quarter | Revenue | Gross Margin |\n| Q2 2025 | $142M | 68.1% |\n| Q3 2025 | $184M | 74.6% |\nNote: Excludes legacy on-prem contracts.',
        status: 'healthy',
        note: 'Clean generation context! Tradeoff: if Parent sections are huge (4K tokens), expanding pulls in distractor noise.',
        color: '#10b981',
      },
    ],
  },
  {
    id: 'contextual',
    name: 'Contextual Retrieval (Anthropic)',
    short: 'Contextual',
    paper: 'Anthropic Engineering (2024)',
    tagline: 'At index time, a prompt-cached LLM prepends a concise 1-sentence situational summary to EVERY chunk before Dense + BM25 indexing.',
    scores: {
      coreference: 98,
      tableIntegrity: 96,
      retrievalRecall: 95,
      indexEfficiency: 52,
    },
    queryMatchResult: {
      matchedChunk: 'Chunk #3 (Self-Contained Context!)',
      canAnswerCorrectly: true,
      explanation:
        'Even retrieved completely alone, Chunk #3 explicitly carries "Helix Cloud Division FY2025 Q3 filing"—reducing Top-20 retrieval failures by 49% (67% with rerank)!',
    },
    chunks: [
      {
        id: 'c1',
        label: 'Contextualized Chunk 1',
        prefix: '[LLM CONTEXT]: From ACME Corp FY2025 Q3 SEC filing, Section 4.2 covering Helix Cloud Division EU expansion.',
        body: 'Helix Cloud launched Project Nova across EU sovereign regions in August.',
        status: 'healthy',
        note: 'Fully self-describing for both BM25 keywords & Dense embeddings.',
        color: '#10b981',
      },
      {
        id: 'c2',
        label: 'Contextualized Chunk 2',
        prefix: '[LLM CONTEXT]: Financial performance of Helix Cloud Division in FY2025 Q3 following EU Project Nova launch.',
        body: 'It surged 42% YoY to $184M ARR, though onboarding latency spiked 3x.',
        status: 'healthy',
        note: 'Pronoun "It" is disambiguated BEFORE embedding!',
        color: '#10b981',
      },
      {
        id: 'c3',
        label: 'Contextualized Chunk 3 (Table)',
        prefix: '[LLM CONTEXT]: Quarterly revenue and gross margin breakdown for Helix Cloud Division (Q2–Q3 FY2025).',
        body: '| Quarter | Revenue | Gross Margin |\n| Q2 2025 | $142M | 68.1% |\n| Q3 2025 | $184M | 74.6% |\nNote: Excludes legacy on-prem contracts.',
        status: 'healthy',
        note: 'Both BM25 ("Helix Cloud gross margin") and Dense hit Rank #1 immediately!',
        color: '#10b981',
      },
    ],
  },
  {
    id: 'late',
    name: 'Late Chunking (Jina AI)',
    short: 'Late Chunking',
    paper: 'Günther et al. (2024)',
    tagline: 'Feeds the ENTIRE 8K-token document through the embedding transformer FIRST so self-attention binds "It" -> "Helix Cloud", THEN pools token embeddings per chunk!',
    scores: {
      coreference: 91,
      tableIntegrity: 88,
      retrievalRecall: 89,
      indexEfficiency: 88,
    },
    queryMatchResult: {
      matchedChunk: 'Pooled Span #2 & #3 (Attention-Linked)',
      canAnswerCorrectly: true,
      explanation:
        'Zero LLM ingestion cost! Self-attention inside the long-context embedder mathematically injects "Helix Cloud" into the token vectors of "It" and the table rows before pooling.',
    },
    chunks: [
      {
        id: 'c1',
        label: 'Step 1: Full-Doc Transformer Pass -> Step 2: Span Pool',
        prefix: 'SELF-ATTENTION LINKS: "Helix Cloud" ══► "It" (w=0.68) ══► "Q3 2025 | 74.6%" (w=0.54)',
        body: '[Span 1 Vector] ## 4.2 Helix Cloud Division — Project Nova...\n[Span 2 Vector ← attends to Span 1] It surged 42% YoY to $184M ARR...\n[Span 3 Vector ← attends to Span 1] | Q3 2025 | $184M | 74.6% | (Excludes on-prem)',
        status: 'healthy',
        note: 'Requires long-context embedding backbone (e.g., Jina-v3 / BGE-M3) and fails if doc exceeds embedder max window (~8K tokens).',
        color: '#7c3aed',
      },
    ],
  },
];

// Sentence cosine similarity profile for visual Semantic Chunking illustration
const SIMILARITY_PROFILE = [
  { label: 'S1→S2', val: 0.86, cut: false },
  { label: 'S2→S3', val: 0.82, cut: false },
  { label: 'S3→Tbl', val: 0.39, cut: true },
  { label: 'Tbl→Note', val: 0.78, cut: false },
];

export const ChunkingLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState<ChunkStrategyId>('fixed');
  const strategy = STRATEGIES.find((s) => s.id === selectedId)!;

  return (
    <div className="space-y-6">
      {/* Strategy Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {STRATEGIES.map((s) => {
          const active = s.id === selectedId;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-violet-600 text-white border-violet-600 shadow-md'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-violet-500/60'
              }`}
            >
              <div className="text-sm font-bold leading-tight">{s.short}</div>
              <div
                className={`text-xs font-mono mt-1 ${
                  active ? 'text-violet-100' : 'text-[var(--text-muted)]'
                }`}
              >
                Recall: {s.scores.retrievalRecall}%
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="atlas-card overflow-hidden">
        {/* Header Bar */}
        <div className="p-5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Scissors className="w-4 h-4 text-[var(--accent-violet)]" />
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent-violet)] font-bold">
                {strategy.paper}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
              {strategy.name}
            </h3>
            <p className="text-base text-[var(--text-secondary)] mt-1">{strategy.tagline}</p>
          </div>

          <div
            className={`px-4 py-2.5 rounded-xl border flex items-center gap-2.5 ${
              strategy.queryMatchResult.canAnswerCorrectly
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            {strategy.queryMatchResult.canAnswerCorrectly ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <FileWarning className="w-5 h-5 shrink-0" />
            )}
            <div className="text-sm font-bold">
              Test Query:{' '}
              {strategy.queryMatchResult.canAnswerCorrectly ? 'SURVIVES' : 'FRACTURES'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 cols: Live Chunk Visualization */}
          <div className="lg:col-span-7 p-5 sm:p-6 blueprint-grid border-b lg:border-b-0 lg:border-r border-[var(--border-color)]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Live Chunk Output on Real Q3 Financial + Table Excerpt
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)]">
                {strategy.chunks.length} chunk{strategy.chunks.length > 1 ? 's' : ''}
              </span>
            </div>

            {/* Extra Visual: Semantic Cosine Drop Chart when Semantic mode selected */}
            {selectedId === 'semantic' && (
              <div className="mb-4 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                <div className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] mb-2">
                  Adjacent Sentence Cosine Similarity (Threshold = 0.55)
                </div>
                <div className="grid grid-cols-4 gap-3 items-end h-24 pt-3">
                  {SIMILARITY_PROFILE.map((pt) => (
                    <div key={pt.label} className="flex flex-col items-center h-full justify-end">
                      <span
                        className={`text-xs font-mono font-bold mb-1 ${
                          pt.cut ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {pt.val.toFixed(2)} {pt.cut ? '✂' : ''}
                      </span>
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          pt.cut ? 'bg-rose-500' : 'bg-blue-500'
                        }`}
                        style={{ height: `${pt.val * 70}%` }}
                      />
                      <span className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
                        {pt.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Extra Visual: Late Chunking Attention Arc SVG */}
            {selectedId === 'late' && (
              <div className="mb-4 p-4 rounded-xl bg-[var(--bg-card)] border border-violet-500/30">
                <div className="text-xs font-mono font-bold uppercase text-violet-600 dark:text-violet-300 mb-2">
                  Full-Document Self-Attention Before Chunk Pooling
                </div>
                <svg viewBox="0 0 560 90" className="w-full h-auto">
                  <path
                    d="M 85 58 Q 185 6 285 58"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="3"
                    className="animate-dash-flow"
                  />
                  <path
                    d="M 85 58 Q 275 -10 465 58"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    className="animate-dash-flow-slow"
                  />
                  {[
                    { x: 20, w: 130, label: '"Helix Cloud"', sub: 'Tokens 1–18', c: '#7c3aed' },
                    { x: 215, w: 140, label: '"It surged 42%"', sub: 'Tokens 19–42', c: '#2563eb' },
                    { x: 395, w: 150, label: '"Q3 | 74.6%"', sub: 'Tokens 43–78', c: '#059669' },
                  ].map((b) => (
                    <g key={b.label}>
                      <rect
                        x={b.x}
                        y={52}
                        width={b.w}
                        height={32}
                        rx={8}
                        fill="var(--bg-subtle)"
                        stroke={b.c}
                        strokeWidth="2"
                      />
                      <text
                        x={b.x + b.w / 2}
                        y={67}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="11.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {b.label}
                      </text>
                      <text
                        x={b.x + b.w / 2}
                        y={80}
                        textAnchor="middle"
                        fill="var(--text-muted)"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {b.sub}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            )}

            {/* Chunk Blocks */}
            <div className="space-y-3.5">
              {strategy.chunks.map((chunk) => (
                <div
                  key={chunk.id}
                  className="rounded-xl bg-[var(--bg-card)] border-2 p-4 shadow-sm transition-all"
                  style={{ borderColor: chunk.color }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span
                      className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md text-white"
                      style={{ backgroundColor: chunk.color }}
                    >
                      {chunk.label}
                    </span>
                    <span className="text-xs font-mono font-semibold text-[var(--text-muted)] uppercase">
                      {chunk.status === 'broken'
                        ? '✖ Context Broken'
                        : chunk.status === 'warning'
                        ? '▲ Partial Loss'
                        : '✓ Context Preserved'}
                    </span>
                  </div>

                  {chunk.prefix && (
                    <div className="mb-2.5 px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-500/25 text-xs sm:text-sm font-mono text-violet-700 dark:text-violet-300 font-semibold">
                      {chunk.prefix}
                    </div>
                  )}

                  <pre className="whitespace-pre-wrap font-mono text-xs sm:text-[13.5px] leading-relaxed text-[var(--text-primary)] bg-[var(--bg-subtle)]/70 p-3 rounded-lg border border-[var(--border-color)]">
                    {chunk.body}
                  </pre>

                  <p className="mt-2.5 text-sm font-medium text-[var(--text-secondary)] flex items-start gap-2">
                    {chunk.status === 'broken' ? (
                      <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    ) : chunk.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    )}
                    <span>{chunk.note}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Quality Telemetry & Query Simulation */}
          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-6 bg-[var(--bg-card)]">
            <div>
              <h4 className="text-sm font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--accent-blue)]" />
                Structural Quality Metrics
              </h4>

              <div className="space-y-4">
                {[
                  {
                    label: 'Pronoun / Coreference Survival',
                    value: strategy.scores.coreference,
                    desc: 'Does "It" still know it refers to Helix Cloud?',
                  },
                  {
                    label: 'Table & Schema Integrity',
                    value: strategy.scores.tableIntegrity,
                    desc: 'Are column headers bound to their numbers?',
                  },
                  {
                    label: 'Retrieval Recall@5',
                    value: strategy.scores.retrievalRecall,
                    desc: 'Likelihood the right chunk ranks in Top-5.',
                  },
                  {
                    label: 'Indexing Speed & Cost Efficiency',
                    value: strategy.scores.indexEfficiency,
                    desc: 'Higher = cheaper & faster to re-index.',
                  },
                ].map((metric) => {
                  const barColor =
                    metric.value >= 80
                      ? 'bg-emerald-500'
                      : metric.value >= 55
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                  return (
                    <div key={metric.label}>
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                          {metric.label}
                        </span>
                        <span className="font-mono text-sm font-bold text-[var(--text-primary)]">
                          {metric.value}/100
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-[var(--bg-subtle)] overflow-hidden border border-[var(--border-color)]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${metric.value}%` }}
                        />
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                        {metric.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Simulated Query Box */}
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] space-y-2.5">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-blue)]">
                Simulated User Query
              </div>
              <div className="text-base font-bold text-[var(--text-primary)]">
                “What was Helix Cloud’s Q3 2025 gross margin?”
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)]">
                Top Hit: <strong className="text-[var(--text-primary)]">{strategy.queryMatchResult.matchedChunk}</strong>
              </div>
              <p className="text-sm sm:text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
                {strategy.queryMatchResult.explanation}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-500/8 border border-blue-500/20 text-sm text-[var(--text-secondary)] flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[var(--accent-blue)] shrink-0 mt-0.5" />
              <span>
                <strong>Engineering Rule:</strong> Chunking is an <em>irreversible lossy compression</em>.
                No prompt trick or bigger LLM can recover a table header or entity name that was severed before indexing.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
