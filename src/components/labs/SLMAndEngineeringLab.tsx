import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Clock,
  Cpu,
  DollarSign,
  FileWarning,
  Lock,
  RefreshCw,
  ShieldAlert,
  TrendingDown,
} from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type StudioTab = 'slm' | 'hard-deps';
type ModelTier = 'slm' | 'mid' | 'frontier';

interface StageSlot {
  id: string;
  name: string;
  best: ModelTier;
  slmWarning?: string;
  metrics: Record<ModelTier, { ms: number; cost: number; qual: number }>;
}

const SLOTS: StageSlot[] = [
  {
    id: 'router',
    name: '1. Complexity Router',
    best: 'slm',
    metrics: { slm: { ms: 18, cost: 12, qual: 94 }, mid: { ms: 140, cost: 120, qual: 96 }, frontier: { ms: 620, cost: 1400, qual: 97 } },
  },
  {
    id: 'rewrite',
    name: '2. Query Rewriter',
    best: 'slm',
    metrics: { slm: { ms: 45, cost: 28, qual: 87 }, mid: { ms: 210, cost: 240, qual: 94 }, frontier: { ms: 780, cost: 2200, qual: 96 } },
  },
  {
    id: 'rerank',
    name: '3. Cross-Encoder / Grader',
    best: 'slm',
    metrics: { slm: { ms: 65, cost: 40, qual: 93 }, mid: { ms: 320, cost: 480, qual: 95 }, frontier: { ms: 1100, cost: 3800, qual: 96 } },
  },
  {
    id: 'kg',
    name: '4. GraphRAG Entity Extract',
    best: 'mid',
    slmWarning: 'SLM Alert: 3B to 8B models drop 30%+ entity aliases and fracture your Knowledge Graph.',
    metrics: { slm: { ms: 0, cost: 35, qual: 58 }, mid: { ms: 0, cost: 310, qual: 89 }, frontier: { ms: 0, cost: 2900, qual: 96 } },
  },
  {
    id: 'synth',
    name: '5. Multi-Doc Synthesis',
    best: 'frontier',
    slmWarning: 'SLM Alert: Small models hallucinate heavily when reconciling conflicting clauses across 5+ docs.',
    metrics: { slm: { ms: 190, cost: 85, qual: 62 }, mid: { ms: 540, cost: 750, qual: 85 }, frontier: { ms: 1350, cost: 6400, qual: 97 } },
  },
];

const HARD_DEPS = [
  {
    id: 'acl',
    label: 'ACLs & RBAC',
    icon: Lock,
    tag: 'Blocker #1',
    cards: [
      { kind: 'bad', title: 'Post-Filter Trap', body: 'Search Top-20 first, then strip private docs, leaving 0 results.' },
      { kind: 'warn', title: 'Pre-Filter HNSW Break', body: 'Strict 1% tenant filters shatter HNSW graph edges and drop recall.' },
      { kind: 'good', title: 'Filtered ANN Bitmaps', body: 'Store group bitmaps inside Qdrant/Vespa with live IdP sync.' },
    ],
  },
  {
    id: 'cdc',
    label: 'Freshness & CDC',
    icon: RefreshCw,
    tag: 'Silent Decay',
    cards: [
      { kind: 'warn', title: 'Stale Embeddings', body: 'Edited wikis and Slack threads leave outdated vectors live.' },
      { kind: 'bad', title: 'HNSW Tombstones', body: 'Soft deletes accumulate dead graph nodes that slow ANN search.' },
      { kind: 'good', title: 'CDC + Compaction', body: 'Hash-based Change Data Capture, version tags, and rolling rebuilds.' },
    ],
  },
  {
    id: 'pdf',
    label: 'Dirty PDFs',
    icon: FileWarning,
    tag: 'Garbage In',
    cards: [
      { kind: 'bad', title: 'Plain PyPDF Text', body: 'Reads two columns sideways and destroys financial tables.' },
      { kind: 'warn', title: 'Layout Markdown', body: 'Docling/Marker fixes tables yet still drops charts and schematics.' },
      { kind: 'good', title: 'VLM + ColPali', body: 'Embeds PDF pages directly as vision patches or VLM captions.' },
    ],
  },
  {
    id: 'latency',
    label: 'p99 Waterfall',
    icon: Clock,
    tag: 'UX Killer',
    cards: [
      { kind: 'good', title: 'Embed + ANN (65ms)', body: 'Vector and BM25 lookup is rarely your actual bottleneck.' },
      { kind: 'warn', title: 'Rewrite + Rerank (420ms)', body: 'Serial pre-retrieval LLM calls delay first token immediately.' },
      { kind: 'bad', title: 'Prefill + Loops (3s to 25s)', body: 'Bloated prompts and agent loops explode p99 tail latency.' },
    ],
  },
  {
    id: 'eval',
    label: 'Eval Drift',
    icon: TrendingDown,
    tag: 'Flying Blind',
    cards: [
      { kind: 'good', title: 'Decouple Retrieval Eval', body: 'Measure Recall@K and MRR separately from LLM wording.' },
      { kind: 'warn', title: 'LLM Judge Bias', body: 'Auto-judges favor verbose answers over terse accurate facts.' },
      { kind: 'good', title: 'CI Golden Hard Negatives', body: 'Gate every chunking or model change against real prod failures.' },
    ],
  },
  {
    id: 'inject',
    label: 'Prompt Injection',
    icon: ShieldAlert,
    tag: 'Security',
    cards: [
      { kind: 'bad', title: 'Poisoned Indexed PDF', body: 'Hidden text inside vendor docs injects malicious instructions.' },
      { kind: 'bad', title: 'Hijacked Tool Loop', body: 'Agent executes unauthorized outbound calls using user rights.' },
      { kind: 'good', title: 'Sandboxed Read-Only', body: 'Treat retrieved chunks as untrusted data and gate write tools.' },
    ],
  },
];

export const SLMAndEngineeringLab: React.FC = () => {
  const [tab, setTab] = useState<StudioTab>('slm');
  const [tiers, setTiers] = useState<Record<string, ModelTier>>({
    router: 'slm',
    rewrite: 'slm',
    rerank: 'slm',
    kg: 'mid',
    synth: 'frontier',
  });
  const [depId, setDepId] = useState<string>('acl');

  const totals = useMemo(() => {
    let ms = 0;
    let cost = 0;
    let qual = 0;
    const warnings: string[] = [];
    SLOTS.forEach((s) => {
      const t = tiers[s.id];
      ms += s.metrics[t].ms;
      cost += s.metrics[t].cost;
      qual += s.metrics[t].qual;
      if (t === 'slm' && s.slmWarning) warnings.push(s.slmWarning);
    });
    return { ms, cost, qual: Math.round(qual / SLOTS.length), warnings };
  }, [tiers]);

  const activeDep = HARD_DEPS.find((d) => d.id === depId)!;

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 11"
        title="SLMs in the Stack & Hard Production Systems"
        oneLiner="Assign Small vs Frontier models per stage, then switch to the 6 brutal enterprise engineering barriers."
        accent="amber"
        rightSlot={
          <SegmentedControl
            layoutId="sys-tab"
            value={tab}
            onChange={setTab}
            accent="blue"
            size="sm"
            options={[
              { id: 'slm', label: 'SLM Pipeline Router' },
              { id: 'hard-deps', label: '6 Hard Dependencies' },
            ]}
          />
        }
      />

      {tab === 'slm' ? (
        <div className="studio-card overflow-hidden">
          {/* Live Telemetry & Presets */}
          <div className="px-5 py-4 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/55 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5">
              <div>
                <div className="text-[11px] font-mono uppercase text-[var(--text-muted)] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-500" /> Online p95
                </div>
                <div className="text-2xl font-extrabold font-mono">{(totals.ms / 1000).toFixed(2)}s</div>
              </div>
              <div className="h-8 w-px bg-[var(--border-color)]" />
              <div>
                <div className="text-[11px] font-mono uppercase text-[var(--text-muted)] flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-amber-500" /> Spend / 1M
                </div>
                <div className="text-2xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
                  ${totals.cost.toLocaleString()}
                </div>
              </div>
              <div className="h-8 w-px bg-[var(--border-color)]" />
              <div>
                <div className="text-[11px] font-mono uppercase text-[var(--text-muted)] flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5 text-emerald-500" /> Quality
                </div>
                <div
                  className={`text-2xl font-extrabold font-mono ${
                    totals.qual >= 88
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : totals.qual >= 78
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {totals.qual}%
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTiers({ router: 'slm', rewrite: 'slm', rerank: 'slm', kg: 'slm', synth: 'slm' })}
                className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-[var(--bg-card)] border border-[var(--border-color)] cursor-pointer"
              >
                All SLM
              </button>
              <button
                type="button"
                onClick={() => setTiers({ router: 'slm', rewrite: 'slm', rerank: 'slm', kg: 'mid', synth: 'frontier' })}
                className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-emerald-600 text-white cursor-pointer"
              >
                Optimal Hybrid
              </button>
              <button
                type="button"
                onClick={() =>
                  setTiers({ router: 'frontier', rewrite: 'frontier', rerank: 'frontier', kg: 'frontier', synth: 'frontier' })
                }
                className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-[var(--bg-card)] border border-[var(--border-color)] cursor-pointer"
              >
                All Frontier
              </button>
            </div>
          </div>

          {/* 5 Stage Allocator Rows */}
          <div className="p-5 space-y-2.5 bg-[var(--bg-card)]">
            {SLOTS.map((slot) => {
              const cur = tiers[slot.id];
              const m = slot.metrics[cur];
              const danger = cur === 'slm' && Boolean(slot.slmWarning);
              return (
                <div
                  key={slot.id}
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    danger
                      ? 'bg-rose-500/8 border-rose-500/40'
                      : 'bg-[var(--bg-subtle)]/45 border-[var(--border-color)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm sm:text-base font-extrabold">{slot.name}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)]">
                      Ideal: {slot.best.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <SegmentedControl
                      layoutId={`tier-${slot.id}`}
                      value={cur}
                      onChange={(val) => setTiers({ ...tiers, [slot.id]: val })}
                      accent={danger ? 'crimson' : 'blue'}
                      size="sm"
                      options={[
                        { id: 'slm', label: 'SLM 3-8B' },
                        { id: 'mid', label: 'Mid' },
                        { id: 'frontier', label: 'Frontier' },
                      ]}
                    />
                    <span className="font-mono text-xs font-bold min-w-[92px] text-right">
                      {m.qual}% ({m.ms ? `${m.ms}ms` : 'Ingest'})
                    </span>
                  </div>
                </div>
              );
            })}

            {totals.warnings.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/35 space-y-1">
                {totals.warnings.map((w, i) => (
                  <div key={i} className="text-sm font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="studio-card overflow-hidden">
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/55 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {HARD_DEPS.map((d) => {
              const Icon = d.icon;
              const active = d.id === depId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDepId(d.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600 shadow-sm'
                      : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs sm:text-sm font-bold truncate">{d.label}</span>
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeDep.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 sm:p-6 studio-canvas space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xl sm:text-2xl font-extrabold">{activeDep.label}</h3>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300">
                {activeDep.tag}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeDep.cards.map((c, idx) => {
                const style =
                  c.kind === 'bad'
                    ? 'border-rose-500/50'
                    : c.kind === 'warn'
                    ? 'border-amber-500/50'
                    : 'border-emerald-500/50';
                const badge =
                  c.kind === 'bad'
                    ? 'bg-rose-600 text-white'
                    : c.kind === 'warn'
                    ? 'bg-amber-600 text-white'
                    : 'bg-emerald-600 text-white';
                return (
                  <div key={c.title} className={`p-4 rounded-2xl bg-[var(--bg-card)] border-2 ${style} space-y-2`}>
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${badge}`}>
                        {c.kind === 'bad' ? 'FAILURE' : c.kind === 'warn' ? 'LIMIT' : 'FIX'}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">0{idx + 1}</span>
                    </div>
                    <div className="text-base font-extrabold text-[var(--text-primary)]">{c.title}</div>
                    <p className="text-sm text-[var(--text-secondary)]">{c.body}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
