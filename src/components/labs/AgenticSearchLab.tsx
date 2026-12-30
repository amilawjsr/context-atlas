import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  StepForward,
  XCircle,
} from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type ScenarioId = 'audit' | 'codebase' | 'policy';
type ArchId = 'static' | 'crag' | 'agentic';
type ActiveToolNode = 'planner' | 'vector' | 'grader' | 'grep' | 'reader' | 'verifier';

interface TraceStep {
  node: ActiveToolNode;
  actor: string;
  action: string;
  result: string;
  status: 'ok' | 'warn' | 'fail' | 'pivot';
  ms: number;
}

interface RunData {
  outcome: 'success' | 'partial' | 'fail';
  latency: string;
  cost: string;
  verdict: string;
  steps: TraceStep[];
}

const SCENARIOS: Record<ScenarioId, { label: string; query: string; runs: Record<ArchId, RunData> }> = {
  audit: {
    label: 'Vendor Audit',
    query: 'Did any vendor acquired in 2025 break our SOC-2 encryption SLA?',
    runs: {
      static: {
        outcome: 'fail',
        latency: '0.9s',
        cost: '1x',
        verdict: 'Misses Kestrel Labs completely. Top-5 vector search pulled generic SOC-2 templates.',
        steps: [
          { node: 'vector', actor: 'Vector DB', action: 'Single Top-5 Cosine Search', result: 'Pulled 4 generic SOC-2 policies and 1 press release.', status: 'warn', ms: 42 },
          { node: 'verifier', actor: 'LLM', action: 'One-Shot Synthesis', result: 'Hallucinates "No breaches found".', status: 'fail', ms: 840 },
        ],
      },
      crag: {
        outcome: 'partial',
        latency: '2.4s',
        cost: '2.8x',
        verdict: 'Catches bad initial hits and finds Kestrel Labs, yet stops before checking second subsidiary.',
        steps: [
          { node: 'vector', actor: 'Hybrid DB', action: 'Initial Search', result: 'Low relevance chunks returned.', status: 'warn', ms: 55 },
          { node: 'grader', actor: 'CRAG Grader', action: 'Grade 0.41 (AMBIGUOUS)', result: 'Triggers query rewrite for 2025 acquisitions.', status: 'pivot', ms: 140 },
          { node: 'vector', actor: 'Hybrid DB', action: 'Rewritten Search', result: 'Finds Kestrel Labs memo and partial log.', status: 'ok', ms: 65 },
          { node: 'verifier', actor: 'LLM', action: 'Synthesize', result: 'Reports Kestrel Labs, misses subsidiary VektorIO.', status: 'warn', ms: 980 },
        ],
      },
      agentic: {
        outcome: 'success',
        latency: '5.8s',
        cost: '9.4x',
        verdict: 'Resolves both 2025 acquisitions, reads full incident IR-884, and cites exact TLS downgrade.',
        steps: [
          { node: 'planner', actor: 'Agent Brain', action: 'Decompose into 2 hops', result: 'Hop 1: List 2025 acquisitions. Hop 2: Audit each vendor.', status: 'ok', ms: 620 },
          { node: 'vector', actor: 'Metadata Tool', action: 'filter(year=2025, acquisition)', result: 'Found [Kestrel Labs, VektorIO].', status: 'ok', ms: 85 },
          { node: 'grep', actor: 'Hybrid Tool', action: 'search(Kestrel OR VektorIO SLA)', result: 'Hit Incident #IR-884 (AES-128 fallback).', status: 'ok', ms: 110 },
          { node: 'reader', actor: 'Doc Reader', action: 'read_full(IR-884)', result: 'Confirms 14h TLS 1.1 downgrade on Nov 12.', status: 'ok', ms: 90 },
          { node: 'verifier', actor: 'Verifier', action: 'Verify Grounding', result: 'All claims verified with exact doc IDs.', status: 'ok', ms: 950 },
        ],
      },
    },
  },
  codebase: {
    label: 'Codebase Bug',
    query: 'Why does checkout retry forever when Redis returns READONLY?',
    runs: {
      static: {
        outcome: 'fail',
        latency: '0.8s',
        cost: '1x',
        verdict: 'Matches a stale Redis README instead of the actual retry loop across 2 TypeScript files.',
        steps: [
          { node: 'vector', actor: 'Vector DB', action: 'Code Chunk Search', result: 'Returned stale docs/redis.md and mocks.', status: 'fail', ms: 38 },
          { node: 'verifier', actor: 'LLM', action: 'Guess Cause', result: 'Suggests socket timeout fix, misses infinite loop.', status: 'fail', ms: 790 },
        ],
      },
      crag: {
        outcome: 'partial',
        latency: '2.1s',
        cost: '2.5x',
        verdict: 'Filters out Markdown docs and finds backoff.ts, yet misses upstream error classifier.',
        steps: [
          { node: 'vector', actor: 'Hybrid DB', action: 'Initial Search', result: 'Pulled docs/redis.md.', status: 'warn', ms: 45 },
          { node: 'grader', actor: 'CRAG Grader', action: 'Reject Docs, Filter .ts', result: 'Re-queries TypeScript files only.', status: 'pivot', ms: 120 },
          { node: 'vector', actor: 'Hybrid DB', action: 'Filtered Code Search', result: 'Truncated 40-line chunk of backoff.ts.', status: 'warn', ms: 52 },
          { node: 'verifier', actor: 'LLM', action: 'Partial Diagnosis', result: 'Misses classifyRedisError() bug 2 files up.', status: 'warn', ms: 910 },
        ],
      },
      agentic: {
        outcome: 'success',
        latency: '4.6s',
        cost: '7.2x',
        verdict: 'Zero vector DB needed. ripgrep + exact file reads trace READONLY straight into unbounded while loop.',
        steps: [
          { node: 'grep', actor: 'ripgrep', action: 'rg("READONLY", src/)', result: 'Exact hit at src/cache/redisErrors.ts:44.', status: 'ok', ms: 28 },
          { node: 'reader', actor: 'File Read', action: 'read(redisErrors.ts, 35..75)', result: 'READONLY wrongly mapped to TRANSIENT.', status: 'ok', ms: 15 },
          { node: 'grep', actor: 'ripgrep', action: 'rg("TRANSIENT", src/checkout)', result: 'Traces caller to retryLoop.ts:112.', status: 'ok', ms: 30 },
          { node: 'reader', actor: 'File Read', action: 'read(retryLoop.ts, 98..140)', result: 'while(TRANSIENT) has zero maxRetries cap.', status: 'ok', ms: 18 },
          { node: 'verifier', actor: 'LLM Patch', action: 'Emit Exact Fix', result: 'Pinpoints both files with line citations.', status: 'ok', ms: 880 },
        ],
      },
    },
  },
  policy: {
    label: 'Policy Conflict',
    query: 'Can EU contractors use personal laptops for staging DB access?',
    runs: {
      static: {
        outcome: 'fail',
        latency: '0.9s',
        cost: '1x',
        verdict: 'Outdated 2023 Handbook scores 0.91 cosine and overrides the terse 2026 BYOD revocation.',
        steps: [
          { node: 'vector', actor: 'Vector DB', action: 'Dense Top-5', result: 'Rank #1: 2023 Handbook ("laptops allowed").', status: 'fail', ms: 40 },
          { node: 'verifier', actor: 'LLM', action: 'Generate', result: 'Answers YES, violating 2026 security rule.', status: 'fail', ms: 820 },
        ],
      },
      crag: {
        outcome: 'partial',
        latency: '2.6s',
        cost: '3.1x',
        verdict: 'Flags 2023 staleness and pulls 2026 Security Addendum.',
        steps: [
          { node: 'vector', actor: 'Hybrid DB', action: 'Initial Search', result: 'Returns 2023 Handbook at #1.', status: 'warn', ms: 50 },
          { node: 'grader', actor: 'CRAG Grader', action: 'Staleness Alert (2023)', result: 'Triggers temporal search year >= 2025.', status: 'pivot', ms: 160 },
          { node: 'vector', actor: 'Hybrid DB', action: 'Filtered Date Search', result: 'Finds 2026-04 BYOD revocation addendum.', status: 'ok', ms: 55 },
          { node: 'verifier', actor: 'LLM', action: 'Reconcile', result: 'Cites 2026 update overriding 2023 text.', status: 'ok', ms: 960 },
        ],
      },
      agentic: {
        outcome: 'success',
        latency: '4.9s',
        cost: '8.1x',
        verdict: 'Expands "personal laptop" to "unmanaged BYOD", detects contradiction, verifies superseding date.',
        steps: [
          { node: 'planner', actor: 'Agent Brain', action: 'Expand Synonyms', result: 'Adds "BYOD" and "unmanaged device" terms.', status: 'ok', ms: 510 },
          { node: 'vector', actor: 'Hybrid Tool', action: 'search(BYOD staging, date_desc)', result: 'Pulls 2023 Handbook + 2026-04 Addendum.', status: 'ok', ms: 80 },
          { node: 'reader', actor: 'Doc Reader', action: 'Check Supersedes Header', result: 'Confirms 2026-04 §2.1 revokes 2023 §6.4.', status: 'pivot', ms: 640 },
          { node: 'verifier', actor: 'Verifier', action: 'Temporal Verification', result: 'Outputs definitive NO with superseding clause.', status: 'ok', ms: 890 },
        ],
      },
    },
  },
};

const TOOL_NODES: { id: ActiveToolNode; label: string; x: number; y: number }[] = [
  { id: 'planner', label: 'Agent Plan', x: 96, y: 80 },
  { id: 'vector', label: 'Vector / DB', x: 280, y: 60 },
  { id: 'grader', label: 'CRAG Grade', x: 464, y: 80 },
  { id: 'grep', label: 'Grep / Tool', x: 148, y: 215 },
  { id: 'reader', label: 'Full Reader', x: 320, y: 225 },
  { id: 'verifier', label: 'Synthesize', x: 492, y: 215 },
];

export const AgenticSearchLab: React.FC = () => {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('audit');
  const [archId, setArchId] = useState<ArchId>('agentic');
  const [visibleSteps, setVisibleSteps] = useState<number>(5);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const scenario = SCENARIOS[scenarioId];
  const run = scenario.runs[archId];

  useEffect(() => {
    setVisibleSteps(run.steps.length);
    setIsPlaying(false);
  }, [scenarioId, archId, run.steps.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleSteps >= run.steps.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setVisibleSteps((v) => v + 1), 850);
    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleSteps, run.steps.length]);

  const activeSteps = run.steps.slice(0, visibleSteps);
  const currentStep = activeSteps[activeSteps.length - 1];

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 08"
        title="Agentic Search & Iterative Self-Correction"
        oneLiner="Watch the live control graph execute real queries across Static RAG, CRAG, and Agentic tool loops."
        analogy="Static RAG is a junior clerk who makes one blind trip to the archive and hands you whatever they grabbed. Agentic Search is a senior detective who checks a file, spots it is outdated, runs a second search, and verifies the final date."
        accent="emerald"
        rightSlot={
          <SegmentedControl
            layoutId="agent-scenario"
            value={scenarioId}
            onChange={setScenarioId}
            accent="emerald"
            size="sm"
            options={[
              { id: 'audit', label: 'Vendor Audit' },
              { id: 'codebase', label: 'Codebase Bug' },
              { id: 'policy', label: 'Policy Conflict' },
            ]}
          />
        }
      />

      <div className="studio-card overflow-hidden">
        {/* Architecture & Replay Controls */}
        <div className="px-5 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/55 flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            layoutId="agent-arch"
            value={archId}
            onChange={setArchId}
            accent="violet"
            size="sm"
            options={[
              { id: 'static', label: 'Static RAG', badge: '1x' },
              { id: 'crag', label: 'CRAG', badge: '2.8x' },
              { id: 'agentic', label: 'Agentic Loop', badge: '8x' },
            ]}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setVisibleSteps(1);
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Replay
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setVisibleSteps((v) => (v < run.steps.length ? v + 1 : 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[var(--bg-card)] border border-[var(--border-color)] cursor-pointer"
            >
              <StepForward className="w-3.5 h-3.5" /> Step
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setVisibleSteps(run.steps.length);
              }}
              className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] cursor-pointer"
              aria-label="Show full trace"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Animated Control Flow Graph (6 cols) */}
          <div className="lg:col-span-6 p-4 sm:p-5 studio-canvas border-b lg:border-b-0 lg:border-r border-[var(--border-color)] flex flex-col justify-between gap-4">
            <div className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-sm font-bold text-[var(--text-primary)]">
              <span className="font-mono text-xs text-[var(--accent-blue)] mr-2">QUERY</span>
              {scenario.query}
            </div>

            <svg viewBox="0 0 580 290" className="w-full h-auto select-none">
              {/* Dynamic Animated Edges Connecting Executed Steps */}
              {activeSteps.slice(0, -1).map((step, i) => {
                const from = TOOL_NODES.find((n) => n.id === step.node)!;
                const to = TOOL_NODES.find((n) => n.id === activeSteps[i + 1].node)!;
                const isLatest = i === activeSteps.length - 2;
                return (
                  <line
                    key={`e-${i}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={isLatest ? '#059669' : '#6366f1'}
                    strokeWidth={isLatest ? 4 : 2.5}
                    className="animate-dash-flow"
                  />
                );
              })}

              {/* 6 Interactive Tool Nodes */}
              {TOOL_NODES.map((node) => {
                const visited = activeSteps.some((s) => s.node === node.id);
                const isCurrent = currentStep?.node === node.id;
                const stroke = isCurrent
                  ? '#059669'
                  : visited
                  ? '#6366f1'
                  : 'var(--border-strong)';

                return (
                  <g key={node.id} opacity={visited ? 1 : 0.42}>
                    {isCurrent && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="42"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="3"
                        className="animate-pulse-ring"
                      />
                    )}
                    <rect
                      x={node.x - 56}
                      y={node.y - 24}
                      width="112"
                      height="48"
                      rx="14"
                      fill="var(--bg-card)"
                      stroke={stroke}
                      strokeWidth={isCurrent ? 3 : 2}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="12"
                      fontWeight="800"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Latency / Cost / Risk Micro Strip */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                <div className="font-mono text-base font-extrabold">{run.latency}</div>
                <div className="text-[11px] text-[var(--text-muted)]">Latency</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                <div className="font-mono text-base font-extrabold text-amber-600 dark:text-amber-400">
                  {run.cost}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">Token Spend</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                <div className="font-mono text-base font-extrabold text-violet-600 dark:text-violet-400">
                  {run.steps.length} hops
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">Tool Calls</div>
              </div>
            </div>
          </div>

          {/* Right Compact Step Trace + Verdict (6 cols) */}
          <div className="lg:col-span-6 p-4 sm:p-5 bg-[var(--bg-card)] flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              {activeSteps.map((st, idx) => (
                <motion.div
                  key={`${archId}-${idx}`}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3 rounded-xl bg-[var(--bg-subtle)]/65 border border-[var(--border-color)] flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--accent-blue)]">
                        {idx + 1}. {st.actor}
                      </span>
                      <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                        {st.action}
                      </span>
                    </div>
                    <div className="text-sm text-[var(--text-secondary)] mt-1">{st.result}</div>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                    +{st.ms}ms
                  </span>
                </motion.div>
              ))}
            </div>

            {visibleSteps >= run.steps.length && (
              <div
                className={`p-4 rounded-2xl border-2 flex items-start gap-3 ${
                  run.outcome === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : run.outcome === 'partial'
                    ? 'bg-amber-500/10 border-amber-500/40'
                    : 'bg-rose-500/10 border-rose-500/40'
                }`}
              >
                {run.outcome === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : run.outcome === 'partial' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                )}
                <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  {run.verdict}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
