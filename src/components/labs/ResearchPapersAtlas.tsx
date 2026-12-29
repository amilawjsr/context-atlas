import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, GitPullRequest } from 'lucide-react';
import { RESEARCH_PAPERS, ResearchPaper } from '../../data/ragData';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

const CATEGORIES: ('All' | ResearchPaper['category'])[] = [
  'All',
  'Foundations',
  'Context Rot & Failures',
  'Chunking & Retrieval',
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
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Studio 10"
        title="Landmark Research Paper Atlas (2020 to 2026)"
        oneLiner="Primary literature behind every simulation in Context Atlas. Open a PR on GitHub to add new 2026 papers."
        accent="blue"
      />

      <SegmentedControl
        layoutId="paper-cat"
        value={cat}
        onChange={setCat}
        size="sm"
        options={CATEGORIES.map((c) => ({ id: c, label: c }))}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {papers.map((paper) => (
          <a
            key={paper.id}
            href={paper.arxivOrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="studio-card p-4 hover:border-blue-500/70 transition-all group flex flex-col justify-between gap-2.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-[var(--bg-subtle)] text-[var(--accent-blue)]">
                  {paper.category}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {paper.venue} ({paper.year})
                </span>
              </div>
              <h4 className="text-base font-extrabold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)] transition-colors leading-snug">
                {paper.title}
              </h4>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-snug">
                {paper.keyFinding}
              </p>
            </div>
            <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between text-xs font-mono font-bold text-[var(--accent-blue)]">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> {paper.authors}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </div>
          </a>
        ))}
      </div>

      <div className="studio-card p-5 bg-gradient-to-r from-blue-600/10 via-violet-600/8 to-emerald-600/10 border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-bold uppercase text-[var(--accent-blue)] mb-1">
            Community Driven Atlas
          </div>
          <div className="text-lg font-extrabold text-[var(--text-primary)]">
            Contribute a new paper, technique, or visual simulation via Pull Request
          </div>
        </div>
        <a
          href="https://github.com/amilawjsr/context-atlas"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--text-primary)] text-[var(--bg-page)] font-bold text-sm hover:opacity-90 shrink-0"
        >
          <GitPullRequest className="w-4 h-4" />
          Open GitHub Repo
        </a>
      </div>
    </div>
  );
};
