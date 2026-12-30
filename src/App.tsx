import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Compass,
  Cpu,
  Flame,
  Heart,
  Layers,
  LayoutGrid,
  Map,
  Moon,
  Network,
  PlayCircle,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Workflow,
  X,
} from 'lucide-react';
import { PROJECT_LINKS } from './config/links';
import { ContextAtlasLogo } from './components/ui/ContextAtlasLogo';
import { InteractiveRagSandbox } from './components/labs/InteractiveRagSandbox';
import { PageId, ReactFlowAtlasMap } from './components/labs/ReactFlowAtlasMap';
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
  title: string;
  phase: 'Start Here' | 'Core Retrieval' | 'Advanced AI' | 'Mastery';
  icon: React.ComponentType<{ className?: string }>;
}

const PAGES: PageDef[] = [
  { id: 'basics', num: '01', title: 'How RAG Works', phase: 'Start Here', icon: PlayCircle },
  { id: 'overview', num: '02', title: 'System Map', phase: 'Start Here', icon: Map },
  { id: 'pipeline', num: '03', title: 'Failure Cascade', phase: 'Core Retrieval', icon: Workflow },
  { id: 'chunking', num: '04', title: 'Chunking Lab', phase: 'Core Retrieval', icon: Scissors },
  { id: 'embeddings', num: '05', title: 'Embedding Space', phase: 'Core Retrieval', icon: Compass },
  { id: 'graphrag', num: '06', title: 'GraphRAG', phase: 'Advanced AI', icon: Network },
  { id: 'context-rot', num: '07', title: 'Context Rot', phase: 'Advanced AI', icon: Brain },
  { id: 'agentic', num: '08', title: 'Agentic Search', phase: 'Advanced AI', icon: Sparkles },
  { id: 'taxonomy', num: '09', title: '23 Techniques', phase: 'Mastery', icon: Layers },
  { id: 'myths', num: '10', title: 'Myth Buster', phase: 'Mastery', icon: Flame },
  { id: 'systems', num: '11', title: 'SLMs & Systems', phase: 'Mastery', icon: Cpu },
  { id: 'capabilities', num: '12', title: 'Can / Cannot', phase: 'Mastery', icon: ShieldCheck },
  { id: 'papers', num: '13', title: 'Research Papers', phase: 'Mastery', icon: BookOpen },
];

const PHASES: PageDef['phase'][] = ['Start Here', 'Core Retrieval', 'Advanced AI', 'Mastery'];

const getInitialPage = (): PageId => {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return PAGES.some((p) => p.id === hash) ? hash : 'basics';
};

export default function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [direction, setDirection] = useState<number>(1);
  const [visited, setVisited] = useState<Set<PageId>>(() => new Set([getInitialPage()]));
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialPage();
      setPage(next);
      setVisited((prev) => new Set(prev).add(next));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const currentIdx = PAGES.findIndex((p) => p.id === page);
  const currentMeta = PAGES[currentIdx] || PAGES[0];
  const prevPage = currentIdx > 0 ? PAGES[currentIdx - 1] : null;
  const nextPage = currentIdx < PAGES.length - 1 ? PAGES[currentIdx + 1] : null;

  const navigate = (target: PageId) => {
    const nextIdx = PAGES.findIndex((p) => p.id === target);
    setDirection(nextIdx >= currentIdx ? 1 : -1);
    setPage(target);
    setVisited((prev) => new Set(prev).add(target));
    setSheetOpen(false);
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
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (page === 'overview') return;
    if (e.touches.length === 1) {
      touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (page === 'overview' || !touchRef.current) return;
    const dx = e.changedTouches[0].clientX - touchRef.current.x;
    const dy = e.changedTouches[0].clientY - touchRef.current.y;
    touchRef.current = null;
    if (Math.abs(dx) > 78 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0 && nextPage) navigate(nextPage.id);
      if (dx > 0 && prevPage) navigate(prevPage.id);
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'basics':
        return <InteractiveRagSandbox onNavigate={navigate} />;
      case 'overview':
        return <ReactFlowAtlasMap onNavigate={navigate} />;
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
      {/* MODERN ULTRA-CLEAN TOP BAR (APPLE / LINEAR STYLE) */}
      <header className="sticky top-0 z-40 bg-[var(--bg-page)]/90 backdrop-blur-xl border-b border-[var(--border-color)]">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <ContextAtlasLogo size={30} onClick={() => navigate('basics')} />

          {/* Center Modern Segmented Navigation Pills */}
          <nav className="hidden min-[940px]:flex items-center gap-1 p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)]">
            {[
              { id: 'basics' as PageId, label: 'Start' },
              { id: 'overview' as PageId, label: 'Map' },
              { id: 'graphrag' as PageId, label: 'GraphRAG' },
              { id: 'myths' as PageId, label: 'Myths' },
            ].map((item) => {
              const active = item.id === page;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              All 13 Labs
            </button>
          </nav>

          {/* Right Subtle Action Pills */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="min-[940px]:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              aria-label="Open all 13 visual labs"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
              <span>{currentMeta.num}/13</span>
            </button>

            <a
              href={PROJECT_LINKS.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors"
              title="Star Context Atlas on GitHub"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span className="hidden sm:inline">Star</span>
            </a>

            <a
              href={PROJECT_LINKS.paypalDonate}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-85 text-xs sm:text-sm font-semibold transition-opacity"
              title="Support via PayPal"
            >
              <Heart className="w-3.5 h-3.5 fill-current text-rose-400 dark:text-rose-600" />
              <span className="hidden sm:inline">Donate</span>
            </a>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-[var(--text-primary)] cursor-pointer transition-colors"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="h-[2px] w-full bg-[var(--bg-subtle)]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="h-full bg-blue-600"
          />
        </div>
      </header>

      {/* MODERN FULL-SCREEN / BOTTOM SHEET LAB PICKER */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheetOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="All 13 Visual Labs"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:top-20 sm:bottom-auto z-50 w-auto sm:w-[760px] max-h-[82vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#121318] border border-[var(--border-color)] p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-color)]">
                <div>
                  <div className="font-display font-extrabold text-lg">All 13 Visual Labs</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {visited.size} of {PAGES.length} explored
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="p-2 rounded-full bg-[var(--bg-subtle)] cursor-pointer"
                  aria-label="Close labs sheet"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-5">
                {PHASES.map((phase) => (
                  <div key={phase}>
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      {phase}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PAGES.filter((p) => p.phase === phase).map((p) => {
                        const Icon = p.icon;
                        const active = p.id === page;
                        const seen = visited.has(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => navigate(p.id)}
                            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              active
                                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 border-transparent'
                                : 'bg-[var(--bg-subtle)]/70 text-[var(--text-primary)] border-transparent hover:border-[var(--border-color)]'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Icon className="w-4 h-4 shrink-0" />
                              <span className="text-sm font-bold truncate">{p.title}</span>
                            </span>
                            {seen && !active && (
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* CLEAN FULL-WIDTH CENTERED STAGE (NO CLUNKY SIDEBAR!) */}
      <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 py-6 sm:py-9">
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

      {/* CLEAN NON-OVERLAPPING BOTTOM STEPPER */}
      <footer className="mt-6 border-t border-[var(--border-color)] bg-[var(--bg-page)]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-3">
          {prevPage ? (
            <button
              type="button"
              onClick={() => navigate(prevPage.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{prevPage.title}</span>
              <span className="sm:hidden">Prev</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>All Labs</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="font-mono text-xs font-bold px-3.5 py-1.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {currentMeta.num} / {PAGES.length} ({currentMeta.title})
          </button>

          {nextPage ? (
            <button
              type="button"
              onClick={() => navigate(nextPage.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-sm font-semibold cursor-pointer transition-opacity"
            >
              <span className="hidden sm:inline">Next: {nextPage.title}</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('basics')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold cursor-pointer transition-colors"
            >
              <span>Restart</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
