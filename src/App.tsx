import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Compass,
  Cpu,
  Flame,
  Heart,
  Layers,
  Map,
  Moon,
  Network,
  PlayCircle,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Type,
  Workflow,
} from 'lucide-react';
import { PROJECT_LINKS } from './config/links';
import { ContextAtlasLogo } from './components/ui/ContextAtlasLogo';
import { FirstPrinciplesWalkthrough } from './components/labs/FirstPrinciplesWalkthrough';
import { PageId, UniverseCanvasMap } from './components/labs/UniverseCanvasMap';
import { PipelineCascadeLab } from './components/labs/PipelineCascadeLab';
import { ChunkingLab } from './components/labs/ChunkingLab';
import { EmbeddingSpaceLab } from './components/labs/EmbeddingSpaceLab';
import { GraphRAGLab } from './components/labs/GraphRAGLab';
import { ContextRotLab } from './components/labs/ContextRotLab';
import { AgenticSearchLab } from './components/labs/AgenticSearchLab';
import { TaxonomyExplorer } from './components/labs/TaxonomyExplorer';
import { SLMAndEngineeringLab } from './components/labs/SLMAndEngineeringLab';
import { MythBusterStudio } from './components/labs/MythBusterStudio';
import { CapabilitiesDecisionLab } from './components/labs/CapabilitiesDecisionLab';
import { ResearchPapersAtlas } from './components/labs/ResearchPapersAtlas';

interface PageDef {
  id: PageId;
  num: string;
  label: string;
  short: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PAGES: PageDef[] = [
  { id: 'basics', num: '01', label: 'How RAG Works (Start Here)', short: '1. How RAG Works', group: 'Basics', icon: PlayCircle },
  { id: 'overview', num: '02', label: 'Big Picture Map', short: '2. Big Map', group: 'Basics', icon: Map },
  { id: 'pipeline', num: '03', label: '7-Stage Failure Cascade', short: '3. Cascade', group: 'Core', icon: Workflow },
  { id: 'chunking', num: '04', label: 'Chunking Studio', short: '4. Chunking', group: 'Core', icon: Scissors },
  { id: 'embeddings', num: '05', label: 'Embeddings & ANN', short: '5. Embeddings', group: 'Core', icon: Compass },
  { id: 'graphrag', num: '06', label: 'GraphRAG & Limits', short: '6. GraphRAG', group: 'Advanced', icon: Network },
  { id: 'context-rot', num: '07', label: 'Context Rot Lab', short: '7. Context Rot', group: 'Advanced', icon: Brain },
  { id: 'agentic', num: '08', label: 'Agentic Search', short: '8. Agentic', group: 'Advanced', icon: Sparkles },
  { id: 'taxonomy', num: '09', label: 'All 23 Techniques', short: '9. Taxonomy', group: 'Mastery', icon: Layers },
  { id: 'myths', num: '10', label: 'Myth-Busting Arena', short: '10. Myths', group: 'Mastery', icon: Flame },
  { id: 'systems', num: '11', label: 'SLMs & Hard Systems', short: '11. Systems', group: 'Mastery', icon: Cpu },
  { id: 'capabilities', num: '12', label: 'Can / Cannot & Stack', short: '12. Stack', group: 'Mastery', icon: ShieldCheck },
  { id: 'papers', num: '13', label: 'Research Papers', short: '13. Papers', group: 'Mastery', icon: BookOpen },
];

const getInitialPage = (): PageId => {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return PAGES.some((p) => p.id === hash) ? hash : 'basics';
};

export default function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [direction, setDirection] = useState<number>(1);
  const [visited, setVisited] = useState<Set<PageId>>(() => new Set([getInitialPage()]));
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(true);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialPage();
      setPage(next);
      setVisited((prev) => new Set(prev).add(next));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [page]);

  const currentIdx = PAGES.findIndex((p) => p.id === page);
  const prevPage = currentIdx > 0 ? PAGES[currentIdx - 1] : null;
  const nextPage = currentIdx < PAGES.length - 1 ? PAGES[currentIdx + 1] : null;

  const navigate = (target: PageId) => {
    const nextIdx = PAGES.findIndex((p) => p.id === target);
    setDirection(nextIdx >= currentIdx ? 1 : -1);
    setPage(target);
    setVisited((prev) => new Set(prev).add(target));
    window.history.replaceState(null, '', `#/${target}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (e.key === 'ArrowRight' && nextPage) navigate(nextPage.id);
      if (e.key === 'ArrowLeft' && prevPage) navigate(prevPage.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (page === 'overview') return;
    if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (page === 'overview' || !touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 76 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0 && nextPage) navigate(nextPage.id);
      if (dx > 0 && prevPage) navigate(prevPage.id);
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'basics':
        return <FirstPrinciplesWalkthrough onNavigate={navigate} />;
      case 'overview':
        return <UniverseCanvasMap onNavigate={navigate} />;
      case 'pipeline':
        return <PipelineCascadeLab />;
      case 'chunking':
        return <ChunkingLab />;
      case 'embeddings':
        return <EmbeddingSpaceLab />;
      case 'graphrag':
        return <GraphRAGLab />;
      case 'context-rot':
        return <ContextRotLab />;
      case 'agentic':
        return <AgenticSearchLab />;
      case 'taxonomy':
        return <TaxonomyExplorer />;
      case 'systems':
        return <SLMAndEngineeringLab />;
      case 'myths':
        return <MythBusterStudio />;
      case 'capabilities':
        return <CapabilitiesDecisionLab />;
      case 'papers':
        return <ResearchPapersAtlas />;
    }
  };

  const progressPct = Math.round(((currentIdx + 1) / PAGES.length) * 100);

  return (
    <div
      className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* CRISP HIGH-CONTRAST EDITORIAL HEADER (SOLID, ZERO OVERLAP) */}
      <header className="sticky top-0 z-40 bg-[var(--bg-page)] border-b border-[var(--border-color)]">
        {/* Top Solid Row: Brand + Actions */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <ContextAtlasLogo size={36} onClick={() => navigate('basics')} />

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={PROJECT_LINKS.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] hover:bg-zinc-950 hover:text-white dark:hover:bg-white dark:hover:text-zinc-950 text-xs sm:text-sm font-bold transition-colors"
              title="Star Context Atlas on GitHub"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span className="hidden sm:inline">Star Repo</span>
            </a>

            <a
              href={PROJECT_LINKS.paypalDonate}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-85 text-xs sm:text-sm font-bold transition-opacity"
              title="Support via PayPal"
            >
              <Heart className="w-3.5 h-3.5 fill-current text-rose-400 dark:text-rose-600" />
              <span className="hidden sm:inline">Donate</span>
            </a>

            <button
              type="button"
              onClick={() => setLargeText((v) => !v)}
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors ${
                largeText
                  ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-strong)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)]'
              }`}
              aria-label="Toggle text size"
              title="Toggle generous large text"
            >
              <Type className="w-3.5 h-3.5" />
              <span>{largeText ? 'A+' : 'A'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer transition-colors"
              aria-label="Switch Light or Dark Theme"
              title="Switch Light / Dark theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* VISIBLE STRUCTURED LEARNING TRACK BAR (1-CLICK ACCESS, DUMMY-FRIENDLY) */}
        <nav
          aria-label="Learning modules"
          className="border-t border-[var(--border-color)] bg-[var(--bg-subtle)]/65"
        >
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {PAGES.map((p) => {
              const Icon = p.icon;
              const active = p.id === page;
              const seen = visited.has(p.id);
              return (
                <button
                  key={p.id}
                  ref={active ? activeTabRef : null}
                  type="button"
                  onClick={() => navigate(p.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-bold transition-all cursor-pointer border ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 border-zinc-950 dark:border-white shadow-xs'
                      : seen
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-zinc-500'
                      : 'bg-transparent text-[var(--text-secondary)] border-transparent hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{p.short}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Crisp Progress Line */}
        <div className="h-[2px] w-full bg-[var(--border-color)]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="h-full bg-zinc-950 dark:bg-white"
          />
        </div>
      </header>

      {/* MAIN GENEROUS WHITE-SPACE STUDIO STAGE */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* SOLID NON-OVERLAPPING BOTTOM LESSON FOOTER (NORMAL FLOW, NEVER COVERS CONTENT) */}
      <footer className="mt-8 border-t border-[var(--border-color)] bg-[var(--bg-subtle)]/55">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          {prevPage ? (
            <button
              type="button"
              onClick={() => navigate(prevPage.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous: {prevPage.short}</span>
            </button>
          ) : (
            <div className="text-xs font-mono text-[var(--text-muted)]">
              Tip: Use Left / Right arrow keys or swipe on mobile
            </div>
          )}

          <div className="font-mono text-xs font-bold text-[var(--text-muted)]">
            Module {currentIdx + 1} of {PAGES.length} ({visited.size} explored)
          </div>

          {nextPage ? (
            <button
              type="button"
              onClick={() => navigate(nextPage.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-sm font-bold cursor-pointer transition-opacity"
            >
              <span>Next: {nextPage.short}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('basics')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-sm font-bold cursor-pointer"
            >
              <span>Restart From Step 1</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
