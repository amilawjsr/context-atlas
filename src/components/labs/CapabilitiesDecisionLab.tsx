import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, CheckCircle2, Compass, XCircle } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type ViewTab = 'builder' | 'matrix';
type CorpusSize = 'small' | 'medium' | 'massive';
type QueryNature = 'factoid' | 'multihop' | 'global' | 'code';
type LatencyReq = 'realtime' | 'interactive' | 'async';

export const CapabilitiesDecisionLab: React.FC = () => {
  const [tab, setTab] = useState<ViewTab>('builder');
  const [corpus, setCorpus] = useState<CorpusSize>('medium');
  const [queryType, setQueryType] = useState<QueryNature>('multihop');
  const [latency, setLatency] = useState<LatencyReq>('interactive');
  const [strictAcl, setStrictAcl] = useState<boolean>(true);

  const rec = useMemo(() => {
    if (queryType === 'code') {
      return {
        title: 'Filesystem / ripgrep / AST Agentic Search',
        badge: 'Zero Vector DB',
        flow: ['Glob Tree', 'ripgrep + AST', 'Exact Line Read', 'Grounded LLM'],
        why: 'Zero stale embeddings and exact symbol tracing across live git repositories.',
        avoid: 'Avoid heavy GraphRAG or fixed 512-token chunking over fast-changing code.',
      };
    }
    if (corpus === 'small' && !strictAcl && latency !== 'async') {
      return {
        title: 'Cache-Augmented Generation (CAG)',
        badge: 'Preloaded KV-Cache',
        flow: ['Corpus (<80K)', 'Preload KV-Cache', 'Bookend Prompt', 'Direct Answer'],
        why: 'Eliminates retrieval misses completely when the whole corpus fits under 80K tokens.',
        avoid: 'Do not build a vector DB and reranker stack for 40 stable Markdown pages.',
      };
    }
    if (queryType === 'global') {
      return {
        title: 'Hierarchical GraphRAG (Leiden / LightRAG)',
        badge: 'Global Sensemaking',
        flow: ['Entity KG', 'Leiden Clusters', 'Pre-Summaries', 'Map-Reduce LLM'],
        why: 'Pre-aggregated community summaries solve corpus-wide trend questions that Top-K search misses.',
        avoid: 'Budget for 10x to 28x indexing cost and slower incremental updates.',
      };
    }
    if (queryType === 'multihop' && latency === 'async') {
      return {
        title: 'Agentic RAG (A-RAG) + HippoRAG 2 PPR',
        badge: 'Deep Reasoning',
        flow: ['Agent Planner', 'Hybrid + PPR Hop', 'Full Doc Read', 'Claim Verifier'],
        why: 'Combines autonomous search pivots with fast associative PageRank hops for multi-doc audits.',
        avoid: 'Always enforce max turn limits and sandbox read-only tools against prompt injection.',
      };
    }
    return {
      title: 'Hybrid RAG + Contextual Chunks + Cross-Encoder',
      badge: 'Production Workhorse',
      flow: [
        strictAcl ? 'ACL Bitmap Filter' : 'Metadata Filter',
        'Contextual Dense + BM25',
        'Cross-Encoder Top-5',
        'Bookend Prompt',
      ],
      why: 'Best accuracy per dollar and sub-2s p95 latency across millions of enterprise files.',
      avoid: 'Never skip Cross-Encoder reranking or stuff 25 raw chunks into the prompt.',
    };
  }, [corpus, queryType, latency, strictAcl]);

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Studio 10"
        title="Capabilities Matrix & Stack Builder"
        oneLiner="Dial in your real constraints to generate a clean target stack, or inspect hard RAG boundaries."
        accent="emerald"
        rightSlot={
          <SegmentedControl
            layoutId="cap-tab"
            value={tab}
            onChange={setTab}
            accent="emerald"
            size="sm"
            options={[
              { id: 'builder', label: 'Architecture Builder' },
              { id: 'matrix', label: 'Can / Cannot Matrix' },
            ]}
          />
        }
      />

      {tab === 'builder' ? (
        <div className="studio-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-r border-[var(--border-color)] space-y-4 bg-[var(--bg-card)]">
            <div>
              <div className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] mb-2">
                1. Corpus Scale
              </div>
              <SegmentedControl
                layoutId="c-scale"
                value={corpus}
                onChange={setCorpus}
                size="sm"
                options={[
                  { id: 'small', label: '<80K tok' },
                  { id: 'medium', label: '1K to 500K' },
                  { id: 'massive', label: '1M+ docs' },
                ]}
              />
            </div>

            <div>
              <div className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] mb-2">
                2. Query Pattern
              </div>
              <SegmentedControl
                layoutId="c-query"
                value={queryType}
                onChange={setQueryType}
                accent="violet"
                size="sm"
                options={[
                  { id: 'factoid', label: 'Factoid' },
                  { id: 'multihop', label: 'Multi-Hop' },
                  { id: 'global', label: 'Global Trends' },
                  { id: 'code', label: 'Codebase' },
                ]}
              />
            </div>

            <div>
              <div className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] mb-2">
                3. Latency Budget (p95)
              </div>
              <SegmentedControl
                layoutId="c-lat"
                value={latency}
                onChange={setLatency}
                accent="emerald"
                size="sm"
                options={[
                  { id: 'realtime', label: '<1.2s' },
                  { id: 'interactive', label: '1.5s to 3s' },
                  { id: 'async', label: '5s to 30s' },
                ]}
              />
            </div>

            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-subtle)]/75 border border-[var(--border-color)] cursor-pointer">
              <span className="text-sm font-bold">Strict Per-User Document ACLs?</span>
              <input
                type="checkbox"
                checked={strictAcl}
                onChange={(e) => setStrictAcl(e.target.checked)}
                className="w-5 h-5 accent-blue-600 cursor-pointer"
              />
            </label>
          </div>

          <motion.div
            key={rec.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7 p-6 studio-canvas flex flex-col justify-between gap-5"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-600 text-white mb-3">
                <Compass className="w-3.5 h-3.5" />
                {rec.badge}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-tight">
                {rec.title}
              </h3>

              <div className="mt-4 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] flex flex-wrap items-center gap-2">
                {rec.flow.map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-sm font-mono font-bold">
                      {step}
                    </span>
                    {i < rec.flow.length - 1 && <ArrowRight className="w-4 h-4 text-[var(--accent-blue)]" />}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                <div className="text-xs font-mono font-bold uppercase text-emerald-700 dark:text-emerald-300 mb-1">
                  Why It Wins
                </div>
                <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">{rec.why}</p>
              </div>
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
                <div className="text-xs font-mono font-bold uppercase text-rose-700 dark:text-rose-300 mb-1">
                  Avoid This Trap
                </div>
                <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">{rec.avoid}</p>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="studio-card p-5 border-t-4 border-t-emerald-500 space-y-3">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-extrabold uppercase">
              <CheckCircle2 className="w-4 h-4" /> RAG Excels At (CAN DO)
            </div>
            {[
              'Fresh private enterprise knowledge without retraining',
              'Verifiable inline citations and audit trails',
              'Filtering 10M docs down to 5 crisp chunks to stop Context Rot',
              'Enforcing dynamic per-user RBAC access permissions',
            ].map((item) => (
              <div key={item} className="p-3 rounded-xl bg-emerald-500/8 text-sm sm:text-[15px] font-semibold">
                {item}
              </div>
            ))}
          </div>

          <div className="studio-card p-5 border-t-4 border-t-amber-500 space-y-3">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-extrabold uppercase">
              <AlertCircle className="w-4 h-4" /> Needs Graph or Agent Loops
            </div>
            {[
              'Multi-hop chains spanning 3+ separate documents',
              'Global corpus trends across thousands of reports',
              'Temporal conflict resolution across superseded drafts',
              'Visual PDFs with charts and diagrams (needs ColPali / VLM)',
            ].map((item) => (
              <div key={item} className="p-3 rounded-xl bg-amber-500/8 text-sm sm:text-[15px] font-semibold">
                {item}
              </div>
            ))}
          </div>

          <div className="studio-card p-5 border-t-4 border-t-rose-500 space-y-3">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-mono text-xs font-extrabold uppercase">
              <XCircle className="w-4 h-4" /> RAG Cannot Do (STOP!)
            </div>
            {[
              'Exact SQL aggregations across 80,000 rows (use Text-to-SQL)',
              'Teaching new reasoning skills or writing styles (use Fine-Tuning)',
              'Fixing contradictory or corrupted ground-truth source files',
              'Proving universal negatives from approximate Top-K search',
            ].map((item) => (
              <div key={item} className="p-3 rounded-xl bg-rose-500/8 text-sm sm:text-[15px] font-semibold">
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
