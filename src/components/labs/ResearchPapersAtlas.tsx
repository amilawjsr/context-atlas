import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, GitPullRequest } from 'lucide-react';
import { RESEARCH_PAPERS, ResearchPaper } from '../../data/ragData';

const CATEGORIES: ('All' | ResearchPaper['category'])[] = [
  'All',
  'Foundations',
  'Failure & Context Rot',
  'Retrieval & Chunking',
  'GraphRAG',
  'Agentic & Adaptive',
];

export const ResearchPapersAtlas: React.FC = () => {
  const [cat, setCat] = useState<'All' | ResearchPaper['category']>('All');

  const papers = useMemo(() => {
    if (cat === 'All') return RESEARCH_PAPERS;
    return RESEARCH_PAPERS.filter((p) => p.category === cat);
  }, [cat]);

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
              cat === c
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-blue-500/60'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Papers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {papers.map((paper) => (
          <a
            key={paper.id}
            href={paper.arxivOrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="atlas-card p-5 hover:border-blue-500/70 transition-all group flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-[var(--bg-subtle)] text-[var(--accent-blue)]">
                  {paper.category}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {paper.venue} · {paper.year}
                </span>
              </div>
              <h4 className="text-lg font-extrabold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)] transition-colors leading-snug">
                {paper.title}
              </h4>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
                {paper.authors}
              </div>
              <p className="text-sm sm:text-[15.5px] text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                {paper.keyFinding}
              </p>
            </div>

            <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between text-xs font-mono font-bold text-[var(--accent-blue)]">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Read Paper / Technical Report
              </span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </a>
        ))}
      </div>

      {/* Open Source PR Contribution Banner */}
      <div className="atlas-card p-6 sm:p-8 bg-gradient-to-br from-blue-600/10 via-violet-600/8 to-emerald-600/10 border-blue-500/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-blue)] mb-2">
            <GitPullRequest className="w-4 h-4" /> Open-Source Living Atlas
          </div>
          <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
            Spot a new 2026 RAG paper, failure mode, or visualization idea?
          </h3>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-2">
            Context Atlas is open-source and designed for community Pull Requests—add new papers to{' '}
            <code className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-color)] text-sm">
              src/data/ragData.ts
            </code>{' '}
            or contribute new interactive visual labs.
          </p>
        </div>

        <a
          href="https://github.com/amilawjsr/context-atlas"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--text-primary)] text-[var(--bg-page)] font-bold text-base hover:opacity-90 transition-opacity shrink-0"
        >
          <GitPullRequest className="w-5 h-5" />
          Open GitHub Repo &amp; PRs
        </a>
      </div>
    </div>
  );
};
