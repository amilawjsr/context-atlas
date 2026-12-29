import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sliders,
  XCircle,
} from 'lucide-react';

type CorpusSize = 'small' | 'medium' | 'massive';
type QueryNature = 'factoid' | 'multihop' | 'global' | 'code';
type LatencyReq = 'realtime' | 'interactive' | 'async';

export const CapabilitiesDecisionLab: React.FC = () => {
  const [corpus, setCorpus] = useState<CorpusSize>('medium');
  const [queryType, setQueryType] = useState<QueryNature>('multihop');
  const [latency, setLatency] = useState<LatencyReq>('interactive');
  const [strictAcl, setStrictAcl] = useState<boolean>(true);

  const recommendation = useMemo(() => {
    if (queryType === 'code') {
      return {
        title: 'Filesystem / Grep / AST Agentic Search (Zero Vector DB)',
        badge: 'Agentic Code Runtime',
        flow: ['Glob / Tree Map', 'ripgrep + AST Symbols', 'Exact File Line Read', 'Grounded LLM'],
        why: 'Codebases have strict lexical symbols, call graphs, and constant git churn. Agentic ripgrep + direct reads achieve >93% accuracy with zero stale embeddings.',
        avoid: 'Do NOT build a heavy Microsoft GraphRAG or naive 512-token vector chunker over rapidly changing source code.',
      };
    }

    if (corpus === 'small' && !strictAcl && latency !== 'async') {
      return {
        title: 'Cache-Augmented Generation (CAG) + Prompt Caching',
        badge: 'Zero-Retrieval Architecture',
        flow: ['Full Corpus (<80K tok)', 'Precomputed KV-Cache', 'Direct Bookend Context', 'LLM'],
        why: 'When your entire knowledge base fits comfortably under ~80K tokens with low distractor density, preloading into KV-Cache eliminates retrieval misses AND cuts latency.',
        avoid: 'Do NOT over-engineer a vector database, chunking pipeline, and reranker for 40 Markdown pages!',
      };
    }

    if (queryType === 'global') {
      return {
        title: 'Hierarchical GraphRAG (Leiden / LightRAG) + Map-Reduce',
        badge: 'Global Sensemaking Stack',
        flow: ['Entity + Community KG', 'Hierarchical Summaries', 'Map-Reduce / DRIFT', 'Synthesis LLM'],
        why: 'Corpus-wide thematic questions ("Top 5 recurring risks across 10,000 audits") cannot be solved by Top-K vector chunks—you need pre-aggregated community summaries.',
        avoid: 'Do NOT use flat Top-10 vector RAG for global aggregation, and budget for 10x–30x indexing cost + incremental update lag.',
      };
    }

    if (queryType === 'multihop' && latency === 'async') {
      return {
        title: 'Agentic RAG (A-RAG) + HippoRAG 2 Dual-Node PPR',
        badge: 'Deep Reasoning Stack',
        flow: ['Agent Planner', 'Hybrid + PPR Graph Hop', 'Full Doc Reader', 'NLI Claim Verifier'],
        why: 'With relaxed latency budgets, exposing hierarchical search + associative graph hops + full document reading lets the model iterate until multi-hop chains are 100% verified.',
        avoid: 'Never ship unbounded loops—cap tool turns (max 6–8), enforce strict token budgets, and sandbox against prompt injection.',
      };
    }

    return {
      title: 'Production Hybrid RAG + Contextual Chunks + Cross-Encoder Rerank',
      badge: 'Enterprise Workhorse',
      flow: [
        strictAcl ? 'ACL Bitmap Pre-Filter' : 'Clean Metadata Filter',
        'Contextual Dense + BM25 (RRF)',
        'Cross-Encoder Top-5',
        'Bookend Prompt + Citations',
      ],
      why: 'Delivers the highest accuracy-per-dollar and sub-2s p95 latency across millions of enterprise documents—solving 85%+ of real-world retrieval needs cleanly.',
      avoid: 'Do NOT skip Cross-Encoder reranking or stuff Top-25 raw chunks into the prompt (triggers immediate Context Rot).',
    };
  }, [corpus, queryType, latency, strictAcl]);

  return (
    <div className="space-y-8">
      {/* Honest Capability Boundaries: CAN / FRAGILE / CANNOT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="atlas-card p-5 border-t-4 border-t-emerald-500">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-extrabold uppercase tracking-wider mb-2">
            <CheckCircle2 className="w-4 h-4" /> What RAG Excels At (CAN DO)
          </div>
          <ul className="space-y-2.5 text-sm sm:text-[15.5px] text-[var(--text-secondary)]">
            <li className="flex gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>
                <strong className="text-[var(--text-primary)]">Dynamic, private enterprise facts</strong> updated daily without expensive model retraining.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>
                <strong className="text-[var(--text-primary)]">Verifiable citations &amp; audit trails</strong> pinning claims back to exact source paragraphs.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>
                <strong className="text-[var(--text-primary)]">Attention protection:</strong> filtering 10M documents down to 5 crisp chunks so LLMs avoid Context Rot.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>
                <strong className="text-[var(--text-primary)]">Per-user access control:</strong> restricting retrieved evidence dynamically to what the caller may see.
              </span>
            </li>
          </ul>
        </div>

        <div className="atlas-card p-5 border-t-4 border-t-amber-500">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-extrabold uppercase tracking-wider mb-2">
            <AlertCircle className="w-4 h-4" /> Fragile / Needs Graph or Agents
          </div>
          <ul className="space-y-2.5 text-sm sm:text-[15.5px] text-[var(--text-secondary)]">
            <li className="flex gap-2">
              <span className="text-amber-500 font-bold">▲</span>
              <span>
                <strong className="text-[var(--text-primary)]">Multi-hop reasoning chains</strong> linking 3+ separate documents (needs HippoRAG / Agentic loops).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-amber-500 font-bold">▲</span>
              <span>
                <strong className="text-[var(--text-primary)]">Corpus-wide thematic synthesis</strong> ("trends across 5,000 tickets" — needs hierarchical summaries).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-amber-500 font-bold">▲</span>
              <span>
                <strong className="text-[var(--text-primary)]">Temporal conflict resolution</strong> when old &amp; new versions coexist without strict superseding metadata.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-amber-500 font-bold">▲</span>
              <span>
                <strong className="text-[var(--text-primary)]">Dense visual PDFs &amp; schematics</strong> (fails with plain OCR; requires VLM / ColPali indexing).
              </span>
            </li>
          </ul>
        </div>

        <div className="atlas-card p-5 border-t-4 border-t-rose-500">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-mono text-xs font-extrabold uppercase tracking-wider mb-2">
            <XCircle className="w-4 h-4" /> What RAG Cannot Do (STOP!)
          </div>
          <ul className="space-y-2.5 text-sm sm:text-[15.5px] text-[var(--text-secondary)]">
            <li className="flex gap-2">
              <span className="text-rose-500 font-bold">✖</span>
              <span>
                <strong className="text-[var(--text-primary)]">Exact math / SQL aggregations</strong> ("sum revenue across 80,000 invoices") → use Text-to-SQL or Code Execution!
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-rose-500 font-bold">✖</span>
              <span>
                <strong className="text-[var(--text-primary)]">Teach new reasoning skills, tone, or domain syntax</strong> → that requires Fine-Tuning (SFT/RL), not retrieval.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-rose-500 font-bold">✖</span>
              <span>
                <strong className="text-[var(--text-primary)]">Invent missing truth or fix corrupted source data</strong> — garbage docs guarantee confident hallucinations.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-rose-500 font-bold">✖</span>
              <span>
                <strong className="text-[var(--text-primary)]">Prove universal negatives</strong> ("Verify NO contract ever had clause X") from Top-K approximate search!
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Interactive Architecture Decision Engine */}
      <div className="atlas-card overflow-hidden">
        <div className="p-5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60">
          <div className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--accent-blue)] flex items-center gap-1.5">
            <Sliders className="w-4 h-4" />
            Interactive Production Architecture Recommender
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] mt-1">
            Configure Your Constraints → Get the Right Retrieval Stack
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Controls */}
          <div className="lg:col-span-5 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[var(--border-color)] space-y-5 bg-[var(--bg-card)]">
            <div>
              <div className="text-sm font-bold text-[var(--text-primary)] mb-2">1. Corpus Scale</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'small', label: '<80K tok' },
                  { id: 'medium', label: '1K–500K docs' },
                  { id: 'massive', label: '1M+ docs' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setCorpus(opt.id as CorpusSize)}
                    className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
                      corpus === opt.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-sm font-bold text-[var(--text-primary)] mb-2">2. Primary Query Pattern</div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'factoid', label: 'Factoid / Lookup' },
                  { id: 'multihop', label: 'Multi-Hop Analysis' },
                  { id: 'global', label: 'Global Corpus Trends' },
                  { id: 'code', label: 'Codebase / Repo' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setQueryType(opt.id as QueryNature)}
                    className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
                      queryType === opt.id
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-sm font-bold text-[var(--text-primary)] mb-2">3. Latency Budget (p95)</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'realtime', label: '<1.2s Fast' },
                  { id: 'interactive', label: '1.5–3s Chat' },
                  { id: 'async', label: '5–30s Deep' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setLatency(opt.id as LatencyReq)}
                    className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
                      latency === opt.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] cursor-pointer">
              <span className="text-sm font-bold text-[var(--text-primary)]">
                Strict Per-User Document ACLs / RBAC?
              </span>
              <input
                type="checkbox"
                checked={strictAcl}
                onChange={(e) => setStrictAcl(e.target.checked)}
                className="w-5 h-5 accent-blue-600 cursor-pointer"
              />
            </label>
          </div>

          {/* Output Recommendation Blueprint */}
          <div className="lg:col-span-7 p-5 sm:p-7 blueprint-grid flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-600 text-white mb-3">
                <Compass className="w-3.5 h-3.5" />
                RECOMMENDED: {recommendation.badge}
              </span>
              <h4 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-tight">
                {recommendation.title}
              </h4>

              {/* Visual Recommended Pipeline */}
              <div className="mt-5 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)]">
                <div className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] mb-3">
                  Target Architecture Flow
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {recommendation.flow.map((step, i) => (
                    <React.Fragment key={step}>
                      <span className="px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/30 text-sm font-mono font-bold text-[var(--text-primary)]">
                        {step}
                      </span>
                      {i < recommendation.flow.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-[var(--accent-blue)]" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/25">
                <div className="text-xs font-mono font-bold uppercase text-emerald-700 dark:text-emerald-300 mb-1">
                  Why This Architecture Wins Here
                </div>
                <p className="text-base text-[var(--text-primary)]">{recommendation.why}</p>
              </div>

              <div className="p-4 rounded-xl bg-rose-500/8 border border-rose-500/25">
                <div className="text-xs font-mono font-bold uppercase text-rose-700 dark:text-rose-300 mb-1">
                  Anti-Pattern To Avoid
                </div>
                <p className="text-base text-[var(--text-primary)]">{recommendation.avoid}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
