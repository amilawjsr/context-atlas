import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  StepForward,
  Terminal,
  XCircle,
} from 'lucide-react';

type ScenarioId = 'audit' | 'codebase' | 'policy';
type ArchitectureId = 'static' | 'crag' | 'agentic';

interface TraceStep {
  actor: 'Router' | 'Vector DB' | 'SLM Grader' | 'Agent' | 'Tool' | 'Verifier' | 'LLM';
  action: string;
  detail: string;
  status: 'ok' | 'warn' | 'fail' | 'pivot';
  latencyMs: number;
}

interface ScenarioRun {
  outcome: 'success' | 'partial' | 'fail';
  totalLatency: string;
  tokenCost: string;
  finalVerdict: string;
  steps: TraceStep[];
}

interface Scenario {
  id: ScenarioId;
  title: string;
  query: string;
  whyHard: string;
  runs: Record<ArchitectureId, ScenarioRun>;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'audit',
    title: 'Multi-Hop Vendor Risk Audit',
    query: '“Did any vendor acquired in 2025 break our SOC-2 encryption SLA?”',
    whyHard: 'Requires finding 2025 acquisitions FIRST, then looking up each vendor’s SLA audit report.',
    runs: {
      static: {
        outcome: 'fail',
        totalLatency: '0.9s',
        tokenCost: '1.0x',
        finalVerdict:
          'HALLUCINATED / INCOMPLETE: Top-5 vector search pulled generic SOC-2 templates because no single chunk mentions both "2025 acquisition" and "encryption breach".',
        steps: [
          { actor: 'Vector DB', action: 'Single Dense Top-5 Search', detail: 'Returned 4 generic SOC-2 policy docs + 1 Q1 acquisition press release.', status: 'warn', latencyMs: 42 },
          { actor: 'LLM', action: 'Generate Answer', detail: 'Confidently states "No evidence of SLA breach found" — misses Kestrel Labs completely!', status: 'fail', latencyMs: 840 },
        ],
      },
      crag: {
        outcome: 'partial',
        totalLatency: '2.4s',
        tokenCost: '2.8x',
        finalVerdict:
          'PARTIAL RECOVERY: CRAG grader catches low relevance and rewrites the query, surfacing Kestrel Labs, but single retry misses the second subsidiary.',
        steps: [
          { actor: 'Vector DB', action: 'Initial Hybrid Search', detail: 'Top-5 chunks lack specific vendor incident data.', status: 'warn', latencyMs: 55 },
          { actor: 'SLM Grader', action: 'CRAG Relevance Grade -> AMBIGUOUS', detail: 'Score 0.41 < 0.70 threshold. Triggers query rewrite + external/broad fallback.', status: 'pivot', latencyMs: 140 },
          { actor: 'Vector DB', action: 'Rewritten Search ("2025 acquired vendors")', detail: 'Finds Kestrel Labs acquisition memo + partial audit excerpt.', status: 'ok', latencyMs: 65 },
          { actor: 'LLM', action: 'Synthesize', detail: 'Identifies Kestrel Labs breach, but stops before checking subsidiary "VektorIO".', status: 'warn', latencyMs: 980 },
        ],
      },
      agentic: {
        outcome: 'success',
        totalLatency: '5.8s',
        tokenCost: '9.4x',
        finalVerdict:
          'GROUNDED & COMPLETE: Iteratively resolved 2025 acquisitions -> looped over each vendor -> read exact incident logs -> verified citations.',
        steps: [
          { actor: 'Agent', action: 'Plan & Decompose', detail: 'Step 1: List all 2025 vendor acquisitions. Step 2: Query SOC-2 incidents per vendor.', status: 'ok', latencyMs: 620 },
          { actor: 'Tool', action: 'sql_or_metadata_filter(year=2025, type="acquisition")', detail: 'Found 2 entities: [Kestrel Labs, VektorIO].', status: 'ok', latencyMs: 85 },
          { actor: 'Tool', action: 'hybrid_search("Kestrel Labs OR VektorIO encryption SLA")', detail: 'Hit Incident #IR-884 (Kestrel AES-128 fallback) & Clean Audit (VektorIO).', status: 'ok', latencyMs: 110 },
          { actor: 'Tool', action: 'read_full_document(doc_id="IR-884")', detail: 'Confirms 14-hour TLS 1.1 downgrade on Nov 12, violating SOC-2 §4.3.', status: 'ok', latencyMs: 90 },
          { actor: 'Verifier', action: 'Claim-to-Evidence Check', detail: 'All claims grounded with exact doc IDs & dates. Emit final answer.', status: 'ok', latencyMs: 950 },
        ],
      },
    },
  },
  {
    id: 'codebase',
    title: 'Production Timeout Bug in Codebase',
    query: '“Why does checkout retry forever when Redis returns READONLY?”',
    whyHard: 'Vector chunks split call stacks across 4 files; exact symbol references & import chains matter more than fuzzy cosine similarity.',
    runs: {
      static: {
        outcome: 'fail',
        totalLatency: '0.8s',
        tokenCost: '1.0x',
        finalVerdict:
          'WRONG FILE: Vector embeddings matched a stale README mentioning Redis failover instead of the actual retry decorator in `payment/backoff.ts`.',
        steps: [
          { actor: 'Vector DB', action: 'Code Chunk Cosine Search', detail: 'Returned stale docs/redis.md + unrelated unit test mocks.', status: 'fail', latencyMs: 38 },
          { actor: 'LLM', action: 'Guess Root Cause', detail: 'Suggests increasing Redis socket timeout — completely misses the infinite retry bug.', status: 'fail', latencyMs: 790 },
        ],
      },
      crag: {
        outcome: 'partial',
        totalLatency: '2.1s',
        tokenCost: '2.5x',
        finalVerdict:
          'FINDS SYMPTOM, MISSES CALLER: Grader rejects README and pulls `backoff.ts`, but cannot trace which error class catches `READONLY` two files upstream.',
        steps: [
          { actor: 'Vector DB', action: 'Initial Search', detail: 'Pulled docs/redis.md (low code relevance).', status: 'warn', latencyMs: 45 },
          { actor: 'SLM Grader', action: 'Grade -> INCORRECT (Filter Out Docs)', detail: 'Re-queries with filter ext=.ts for retry logic.', status: 'pivot', latencyMs: 120 },
          { actor: 'Vector DB', action: 'Filtered Code Search', detail: 'Returns 40-line chunk of `backoff.ts`, truncated before error classifier.', status: 'warn', latencyMs: 52 },
          { actor: 'LLM', action: 'Partial Diagnosis', detail: 'Spots missing maxRetries cap, misses upstream `isTransientError()` bug.', status: 'warn', latencyMs: 910 },
        ],
      },
      agentic: {
        outcome: 'success',
        totalLatency: '4.6s',
        tokenCost: '7.2x',
        finalVerdict:
          'EXACT ROOT CAUSE (ZERO VECTOR DB): Agent used ripgrep + AST symbol jump + direct file reads to trace `READONLY` -> `isTransientError()` -> unbounded loop.',
        steps: [
          { actor: 'Tool', action: 'ripgrep("READONLY", path="src/")', detail: 'Exact hit at src/cache/redisErrors.ts:44 inside `classifyRedisError()`.', status: 'ok', latencyMs: 28 },
          { actor: 'Tool', action: 'read_lines("src/cache/redisErrors.ts", 35..75)', detail: 'Sees READONLY mapped to `ErrorKind.TRANSIENT` (bug!).', status: 'ok', latencyMs: 15 },
          { actor: 'Tool', action: 'ripgrep("ErrorKind.TRANSIENT", path="src/checkout")', detail: 'Traces caller to `src/checkout/retryLoop.ts:112`.', status: 'ok', latencyMs: 30 },
          { actor: 'Tool', action: 'read_lines("src/checkout/retryLoop.ts", 98..140)', detail: 'Confirms `while (err.kind === TRANSIENT)` has no max-attempt exit!', status: 'ok', latencyMs: 18 },
          { actor: 'LLM', action: 'Grounded Patch & Line Citations', detail: 'Pinpoints both exact lines and proposes bounded exponential backoff.', status: 'ok', latencyMs: 880 },
        ],
      },
    },
  },
  {
    id: 'policy',
    title: 'Conflicting Policy Amendment',
    query: '“Can EU contractors use personal laptops for staging DB access?”',
    whyHard: '2023 Handbook says YES (high lexical match); a terse 2026 Security Addendum revoked it without repeating "personal laptops".',
    runs: {
      static: {
        outcome: 'fail',
        totalLatency: '0.9s',
        tokenCost: '1.0x',
        finalVerdict:
          'DANGEROUSLY OUTDATED: 2023 Handbook scored 0.91 cosine similarity and dominated Top-3; terse 2026 BYOD revocation ranked #19 and was dropped.',
        steps: [
          { actor: 'Vector DB', action: 'Dense Top-5 Search', detail: 'Rank #1: 2023 Contractor Handbook ("personal laptops permitted for staging").', status: 'fail', latencyMs: 40 },
          { actor: 'LLM', action: 'Generate Answer', detail: 'Answers "Yes, EU contractors may use personal laptops" — violates 2026 security mandate!', status: 'fail', latencyMs: 820 },
        ],
      },
      crag: {
        outcome: 'partial',
        totalLatency: '2.6s',
        tokenCost: '3.1x',
        finalVerdict:
          'FLAGS CONFLICT: Grader notices document date is 2023 and runs a fresh temporal check, surfacing the 2026 BYOD addendum.',
        steps: [
          { actor: 'Vector DB', action: 'Hybrid Search', detail: 'Returns 2023 Handbook at Rank #1.', status: 'warn', latencyMs: 50 },
          { actor: 'SLM Grader', action: 'Staleness Check -> AMBIGUOUS', detail: 'Detected 3-year-old policy! Triggers date>=2025 query.', status: 'pivot', latencyMs: 160 },
          { actor: 'Vector DB', action: 'Temporal Filtered Search (year>=2025)', detail: 'Surfaces 2026-04 Security Addendum banning unmanaged BYOD on staging.', status: 'ok', latencyMs: 55 },
          { actor: 'LLM', action: 'Reconcile & Answer', detail: 'Correctly cites 2026 revocation superseding the 2023 handbook.', status: 'ok', latencyMs: 960 },
        ],
      },
      agentic: {
        outcome: 'success',
        totalLatency: '4.9s',
        tokenCost: '8.1x',
        finalVerdict:
          'AUDIT-GRADE RECONCILIATION: Explicitly searches for superseding amendments, detects terminology shift ("personal laptops" -> "unmanaged BYOD"), and cites precedence.',
        steps: [
          { actor: 'Agent', action: 'Initial Search + Synonym Expansion', detail: 'Searches both "personal laptop" AND security synonym "BYOD / unmanaged device".', status: 'ok', latencyMs: 510 },
          { actor: 'Tool', action: 'hybrid_search("BYOD staging DB EU contractor", sort="date_desc")', detail: 'Pulls both 2023 Handbook AND 2026-04 Security Addendum §2.1.', status: 'ok', latencyMs: 80 },
          { actor: 'Agent', action: 'Detect Contradiction -> Check Supersedes Metadata', detail: 'Reads header of 2026-04 Addendum confirming it overrides 2023 §6.4.', status: 'pivot', latencyMs: 640 },
          { actor: 'Verifier', action: 'Temporal Authority Verification', detail: 'Outputs definitive NO with superseding clause + effective date.', status: 'ok', latencyMs: 890 },
        ],
      },
    },
  },
];

export const AgenticSearchLab: React.FC = () => {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('audit');
  const [archId, setArchId] = useState<ArchitectureId>('agentic');
  const [visibleSteps, setVisibleSteps] = useState<number>(5);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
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
    const timer = window.setTimeout(() => {
      setVisibleSteps((v) => v + 1);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleSteps, run.steps.length]);

  const startReplay = () => {
    setVisibleSteps(1);
    setIsPlaying(true);
  };

  return (
    <div className="space-y-6">
      {/* Scenario Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          return (
            <button
              key={sc.id}
              onClick={() => setScenarioId(sc.id)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-blue-500/60'
              }`}
            >
              <div className="text-base font-extrabold">{sc.title}</div>
              <div
                className={`text-sm mt-1 line-clamp-2 ${
                  active ? 'text-blue-100' : 'text-[var(--text-secondary)]'
                }`}
              >
                {sc.query}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Execution Simulator */}
      <div className="atlas-card overflow-hidden">
        {/* Controls Header */}
        <div className="p-5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'static', label: '1. Static One-Shot RAG' },
              { id: 'crag', label: '2. CRAG / Self-Corrective' },
              { id: 'agentic', label: '3. Agentic Search Loop' },
            ].map((arch) => (
              <button
                key={arch.id}
                onClick={() => setArchId(arch.id as ArchitectureId)}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  archId === arch.id
                    ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                    : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-violet-500'
                }`}
              >
                {arch.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={startReplay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Play className="w-4 h-4" /> Replay Trace
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setVisibleSteps((v) => (v < run.steps.length ? v + 1 : 1));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <StepForward className="w-4 h-4" /> Step
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setVisibleSteps(run.steps.length);
              }}
              className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] cursor-pointer"
              title="Show all steps"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Query Context Strip */}
        <div className="px-5 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono font-bold uppercase text-[var(--accent-blue)] mr-2">
              USER QUERY:
            </span>
            <span className="text-base font-bold text-[var(--text-primary)]">{scenario.query}</span>
            <div className="text-sm text-[var(--text-muted)] mt-0.5">
              Why naive retrieval fails: {scenario.whyHard}
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Total Latency</div>
              <div className="text-lg font-extrabold font-mono text-[var(--text-primary)]">{run.totalLatency}</div>
            </div>
            <div className="h-8 w-px bg-[var(--border-color)]" />
            <div className="text-right">
              <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Token Spend</div>
              <div className="text-lg font-extrabold font-mono text-amber-600 dark:text-amber-400">
                {run.tokenCost}
              </div>
            </div>
          </div>
        </div>

        {/* Animated Execution Trace Flow */}
        <div className="p-5 sm:p-6 blueprint-grid">
          <div className="space-y-3 max-w-4xl mx-auto">
            {run.steps.slice(0, visibleSteps).map((step, idx) => {
              const badgeColor =
                step.status === 'ok'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : step.status === 'pivot'
                  ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30'
                  : step.status === 'warn'
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';

              return (
                <div key={idx} className="relative">
                  {idx > 0 && (
                    <div className="ml-6 h-3 w-0.5 bg-[var(--border-strong)] -mt-3 mb-0" />
                  )}
                  <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-strong)] flex items-center justify-center font-mono text-xs font-extrabold text-[var(--text-primary)] shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold border ${badgeColor}`}>
                            {step.actor}
                          </span>
                          <span className="font-mono text-sm font-bold text-[var(--text-primary)]">
                            {step.action}
                          </span>
                        </div>
                        <p className="text-sm sm:text-[15.5px] text-[var(--text-secondary)]">
                          {step.detail}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-xs font-semibold text-[var(--text-muted)] shrink-0 self-end sm:self-center">
                      +{step.latencyMs}ms
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Final Verdict Banner */}
            {visibleSteps >= run.steps.length && (
              <div
                className={`mt-4 p-4 sm:p-5 rounded-xl border-2 flex items-start gap-3.5 ${
                  run.outcome === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : run.outcome === 'partial'
                    ? 'bg-amber-500/10 border-amber-500/40'
                    : 'bg-rose-500/10 border-rose-500/40'
                }`}
              >
                {run.outcome === 'success' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : run.outcome === 'partial' ? (
                  <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Execution Outcome
                  </div>
                  <p className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                    {run.finalVerdict}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Where Agentic Search Breaks (Honest Engineering Tradeoffs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: Bot,
            color: 'text-amber-500',
            title: 'Loop Thrashing & Cost Spikes',
            body: 'Without strict step caps & circuit breakers, an agent searching for a non-existent fact can burn 15 turns and $0.80+ per query.',
          },
          {
            icon: Terminal,
            color: 'text-blue-500',
            title: 'Unpredictable p99 Latency',
            body: 'Static RAG finishes in ~1s reliably; Agentic loops swing wildly from 2s to 40s—unacceptable for live autocomplete or high-QPS search.',
          },
          {
            icon: ShieldAlert,
            color: 'text-rose-500',
            title: 'Indirect Prompt Injection',
            body: 'An attacker hiding instructions inside an indexed PDF or web page can hijack an autonomous agent’s subsequent tool calls!',
          },
          {
            icon: AlertTriangle,
            color: 'text-violet-500',
            title: 'Compounding Tool Errors',
            body: 'If Step 2 returns a subtly wrong entity ID, every subsequent reasoning hop builds confidently on a poisoned premise.',
          },
        ].map((item) => (
          <div key={item.title} className="atlas-card p-4 sm:p-5">
            <item.icon className={`w-5 h-5 ${item.color} mb-2`} />
            <h4 className="text-base font-extrabold text-[var(--text-primary)] mb-1">
              {item.title}
            </h4>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
