import React, { useEffect, useState } from 'react';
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
  Map,
  Menu,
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
  phase: '1. Start Here' | '2. Core Retrieval' | '3. Advanced AI' | '4. Mastery & Truth';
  icon: React.ComponentType<{ className?: string }>;
}

const PAGES: PageDef[] = [
  { id: 'basics', num: '01', title: 'RAG Playground', phase: '1. Start Here', icon: PlayCircle },
  { id: 'overview', num: '02', title: 'Interactive Map', phase: '1. Start Here', icon: Map },
  { id: 'pipeline', num: '03', title: '7-Stage Cascade', phase: '2. Core Retrieval', icon: Workflow },
  { id: 'chunking', num: '04', title: 'Chunking Studio', phase: '2. Core Retrieval', icon: Scissors },
  { id: 'embeddings', num: '05', title: 'Embedding Space', phase: '2. Core Retrieval', icon: Compass },
  { id: 'graphrag', num: '06', title: 'GraphRAG & Limits', phase: '3. Advanced AI', icon: Network },
  { id: 'context-rot', num: '07', title: 'Context Rot Lab', phase: '3. Advanced AI', icon: Brain },
  { id: 'agentic', num: '08', title: 'Agentic Search', phase: '3. Advanced AI', icon: Sparkles },
  { id: 'taxonomy', num: '09', title: 'All 23 Techniques', phase: '4. Mastery & Truth', icon: Layers },
  { id: 'myths', num: '10', title: 'Myth-Busting Arena', phase: '4. Mastery & Truth', icon: Flame },
  { id: 'systems', num: '11', title: 'SLMs & Hard Systems', phase: '4. Mastery & Truth', icon: Cpu },
  { id: 'capabilities', num: '12', title: 'Can / Cannot & Stack', phase: '4. Mastery & Truth', icon: ShieldCheck },
  { id: 'papers', num: '13', title: 'Research Papers', phase: '4. Mastery & Truth', icon: BookOpen },
];

const PHASES: PageDef['phase'][] = [
  '1. Start Here',
  '2. Core Retrieval',
  '3. Advanced AI',
  '4. Mastery & Truth',
];

const getInitialPage = (): PageId => {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return PAGES.some((p) => p.id === hash) ? hash : 'basics';
};

export default function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [direction, setDirection] = useState<number>(1);
  const [visited, setVisited] = useState<Set<PageId>>(() => new Set([getInitialPage()]));
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(true);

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

  const currentIdx = PAGES.findIndex((p) => p.id === page);
  const currentMeta = PAGES[currentIdx] || PAGES[0];
  const prevPage = currentIdx > 0 ? PAGES[currentIdx - 1] : null;
  const nextPage = currentIdx < PAGES.length - 1 ? PAGES[currentIdx + 1] : null;

  const navigate = (target: PageId) => {
    const nextIdx = PAGES.findIndex((p) => p.id === target);
    setDirection(nextIdx >= currentIdx ? 1 : -1);
    setPage(target);
    setVisited((prev) => new Set(prev).add(target));
    setDrawerOpen(false);
    if (page !== target) window.history.pushState(null, '', `#/${target}`);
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
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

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

  const renderNavList = () => (
    <div className="chapters space-y-5">
      {PHASES.map((phase) => (
        <div key={phase}>
          <div className="px-2.5 mb-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {phase.slice(3)}
          </div>
          <div className="space-y-0.5">
            {PAGES.filter((p) => p.phase === phase).map((p) => {
              const Icon = p.icon;
              const active = p.id === page;
              const seen = visited.has(p.id);
              return (
                <button
                  key={p.id} aria-current={active ? "page" : undefined}
                  type="button"
                  onClick={() => navigate(p.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-[13.5px] transition-all cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-bold shadow-xs'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0 opacity-85" />
                    <span className="truncate">{p.title}</span>
                  </span>
                  {seen && !active && (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  const progressPct = Math.round((visited.size / PAGES.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* CLEAN ENTERPRISE TOP HEADER */}
      <header className="sticky top-0 z-40 bg-[var(--bg-page)]/95 backdrop-blur-md border-b border-[var(--border-color)]">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] cursor-pointer shrink-0"
              aria-label="Open chapters menu"
            >
              <Menu className="w-4 h-4" />

            </button>
            <ContextAtlasLogo size={32} onClick={() => navigate('basics')} />
          </div>

          {/* Center Breadcrumb on Desktop */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)] text-xs font-mono">
            <span className="text-[var(--text-muted)]">{currentMeta.phase}</span>
            <span className="text-[var(--text-muted)]">/</span>
            <span className="font-bold text-[var(--text-primary)]">{currentMeta.title}</span>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href={PROJECT_LINKS.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-zinc-900 dark:hover:border-white text-xs sm:text-[13px] font-semibold transition-colors"
              title="Star Context Atlas on GitHub"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span className="hidden sm:inline">Star Repo</span>
            </a>

            <a
              href={PROJECT_LINKS.paypalDonate}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-85 text-xs sm:text-[13px] font-semibold transition-opacity"
              title="Support via PayPal"
            >
              <Heart className="w-3.5 h-3.5 fill-current text-rose-400 dark:text-rose-600" />
              <span className="hidden sm:inline">Donate</span>
            </a>

            <button
              type="button"
              onClick={() => setLargeText((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                largeText
                  ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-strong)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)]'
              }`}
              aria-label="Toggle text size"
              title="Toggle larger text"
            >
              <Type className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{largeText ? 'A+' : 'A'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Toggle color theme"
              title="Switch Light or Dark mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Crisp Progress Track */}
        <div className="h-[2px] w-full bg-[var(--border-color)]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="h-full bg-blue-600"
          />
        </div>
      </header>

      {/* MOBILE SLIDE-OVER CURRICULUM DRAWER */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 left-0 z-50 w-[290px] max-w-[85vw] bg-[var(--bg-page)] border-r border-[var(--border-color)] p-4 overflow-y-auto shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-color)]">
                <span className="font-bold text-sm text-[var(--text-primary)]">
                  Curriculum ({visited.size}/{PAGES.length})
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-[var(--bg-subtle)] cursor-pointer"
                  aria-label="Close chapters menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavList()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* TWO-COLUMN STRIPE-GRADE WORKSPACE (AIRY SIDEBAR + FOCUSED STUDIO PAGE) */}
      <div className="flex-1 w-full max-w-[1480px] mx-auto flex">
        {/* Desktop Persistent Left Sidebar */}
        <aside className="hidden lg:block w-[262px] shrink-0 border-r border-[var(--border-color)] bg-[var(--bg-sidebar)] p-4">
          <div className="sticky top-[76px] max-h-[calc(100vh-92px)] overflow-y-auto pr-1">
            {renderNavList()}
          </div>
        </aside>

        {/* Main Focused Page Column */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <main className="w-full max-w-[1140px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={page}
                initial={{ opacity: 0, x: direction * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -18 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* SOLID NON-OVERLAPPING BOTTOM LESSON FOOTER */}
          <footer className="mt-6 border-t border-[var(--border-color)] bg-[var(--bg-sidebar)]">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => navigate(prevPage.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-zinc-900 dark:hover:border-white text-sm font-semibold text-[var(--text-primary)] cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{prevPage.title}</span>
                </button>
              ) : (
                <div className="hidden sm:block text-xs font-mono text-[var(--text-muted)]">
                  Use Left / Right arrow keys to step through modules
                </div>
              )}

              <div className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                {currentIdx + 1} / {PAGES.length}
              </div>

              {nextPage ? (
                <button
                  type="button"
                  onClick={() => navigate(nextPage.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-sm font-semibold cursor-pointer transition-opacity"
                >
                  <span>Next: {nextPage.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('basics')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-sm font-semibold cursor-pointer transition-opacity"
                >
                  <span>Back to Playground</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
