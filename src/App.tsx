import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Flame,
  Heart,
  Map,
  Moon,
  PlayCircle,
  Star,
  Sun,
} from 'lucide-react';
import { PROJECT_LINKS } from './config/links';
import { ContextAtlasLogo } from './components/ui/ContextAtlasLogo';
import { ParticleStoryExperience } from './components/labs/ParticleStoryExperience';
import { PageId, ReactFlowAtlasMap } from './components/labs/ReactFlowAtlasMap';
import { PipelineCascadeLab } from './components/labs/PipelineCascadeLab';
import { ChunkingLab } from './components/labs/ChunkingLab';
import { EmbeddingSpaceLab } from './components/labs/EmbeddingSpaceLab';
import { GraphRAGLab } from './components/labs/GraphRAGLab';
import { ContextRotLab } from './components/labs/ContextRotLab';
import { AgenticSearchLab } from './components/labs/AgenticSearchLab';
import { SLMAndEngineeringLab } from './components/labs/SLMAndEngineeringLab';
import { CompareAndMythsHub } from './components/labs/CompareAndMythsHub';
import { ResearchPapersAtlas } from './components/labs/ResearchPapersAtlas';

const PIPELINE_LABS: { id: PageId; step: string; label: string }[] = [
  { id: 'chunking', step: '1', label: 'Slice' },
  { id: 'embeddings', step: '2a', label: 'Vectors' },
  { id: 'graphrag', step: '2b', label: 'GraphRAG' },
  { id: 'agentic', step: '2c', label: 'Agentic' },
  { id: 'systems', step: '3', label: 'Filter & ACL' },
  { id: 'context-rot', step: '4', label: 'Attention' },
  { id: 'pipeline', step: '5', label: 'Score Math' },
];

const JOURNEY_ORDER: { id: PageId; label: string }[] = [
  { id: 'basics', label: 'How RAG Works' },
  { id: 'overview', label: 'Live Map' },
  { id: 'chunking', label: 'Step 1: Slice' },
  { id: 'embeddings', label: 'Step 2a: Vectors' },
  { id: 'graphrag', label: 'Step 2b: GraphRAG' },
  { id: 'agentic', label: 'Step 2c: Agentic' },
  { id: 'systems', label: 'Step 3: Filter & ACL' },
  { id: 'context-rot', label: 'Step 4: Attention' },
  { id: 'pipeline', label: 'Step 5: Reliability' },
  { id: 'compare', label: 'Myths & Compare' },
  { id: 'papers', label: 'Papers' },
];

const VALID_PAGES: PageId[] = [
  'basics',
  'overview',
  'chunking',
  'embeddings',
  'graphrag',
  'agentic',
  'systems',
  'context-rot',
  'pipeline',
  'compare',
  'myths',
  'taxonomy',
  'capabilities',
  'papers',
];

const getInitialPage = (): PageId => {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'basics';
};

export default function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const onHashChange = () => setPage(getInitialPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (target: PageId) => {
    setPage(target);
    if (page !== target) window.history.pushState(null, '', `#/${target}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isInsideMapLab = PIPELINE_LABS.some((l) => l.id === page);
  const isCompareSection = page === 'compare' || page === 'myths' || page === 'taxonomy' || page === 'capabilities';

  const topSection: 'basics' | 'overview' | 'compare' | 'papers' =
    page === 'basics'
      ? 'basics'
      : page === 'overview' || isInsideMapLab
      ? 'overview'
      : isCompareSection
      ? 'compare'
      : 'papers';

  const journeyIdx = JOURNEY_ORDER.findIndex(
    (j) => j.id === (isCompareSection ? 'compare' : page),
  );
  const prevStep = journeyIdx > 0 ? JOURNEY_ORDER[journeyIdx - 1] : null;
  const nextStep =
    journeyIdx >= 0 && journeyIdx < JOURNEY_ORDER.length - 1
      ? JOURNEY_ORDER[journeyIdx + 1]
      : null;

  const renderPage = () => {
    switch (page) {
      case 'basics':
        return <ParticleStoryExperience onNavigate={navigate} />;
      case 'overview':
        return <ReactFlowAtlasMap onNavigate={navigate} />;
      case 'chunking':
        return <ChunkingLab />;
      case 'embeddings':
        return <EmbeddingSpaceLab />;
      case 'graphrag':
        return <GraphRAGLab />;
      case 'agentic':
        return <AgenticSearchLab />;
      case 'systems':
        return <SLMAndEngineeringLab />;
      case 'context-rot':
        return <ContextRotLab />;
      case 'pipeline':
        return <PipelineCascadeLab />;
      case 'compare':
      case 'myths':
      case 'taxonomy':
      case 'capabilities':
        return <CompareAndMythsHub tab={page === 'compare' ? 'myths' : page} onNavigate={navigate} />;
      case 'papers':
        return <ResearchPapersAtlas />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* CRYSTAL-CLEAR 4-DESTINATION HEADER (IDENTICAL LOGIC ON WEB & MOBILE) */}
      <header className="sticky top-0 z-40 bg-[var(--bg-page)]/95 backdrop-blur-xl border-b border-[var(--border-color)]">
        <div className="max-w-[1260px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <ContextAtlasLogo size={30} onClick={() => navigate('basics')} />

          {/* Desktop 3-Step Core Visual Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)]">
            {[
              { id: 'basics' as const, label: '1. Visual Story', icon: PlayCircle },
              { id: 'overview' as const, label: '2. Pipeline Map', icon: Map },
              { id: 'compare' as const, label: '3. Myths & Compare', icon: Flame },
            ].map((item) => {
              const Icon = item.icon;
              const active = topSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utility Cluster */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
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

        {/* Mobile Clean 3-Tab Bar (Zero Hidden Menus, Zero Overflow!) */}
        <nav className="md:hidden border-t border-[var(--border-color)] px-2 py-1.5 grid grid-cols-3 gap-1.5 bg-[var(--bg-page)]">
          {[
            { id: 'basics' as const, label: '1. Story' },
            { id: 'overview' as const, label: '2. Map' },
            { id: 'compare' as const, label: '3. Myths' },
          ].map((item) => {
            const active = topSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`py-1.5 rounded-xl text-xs font-bold text-center cursor-pointer transition-colors ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-[var(--text-secondary)] bg-[var(--bg-subtle)]/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Contextual Pipeline Ribbon when exploring any Map Stage Lab */}
        {isInsideMapLab && (
          <div className="border-t border-[var(--border-color)] bg-[var(--bg-subtle)]/70">
            <div className="max-w-[1260px] mx-auto px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => navigate('overview')}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-blue-500 text-xs font-bold text-blue-600 dark:text-blue-400 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" /> Back to Map
              </button>
              <div className="w-px h-4 bg-[var(--border-color)] mx-1 shrink-0" />
              {PIPELINE_LABS.map((lab) => {
                const active = lab.id === page;
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => navigate(lab.id)}
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      active
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {lab.step}. {lab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* CLEAN CENTERED STUDIO CANVAS */}
      <main className={`flex-1 w-full max-w-[1220px] mx-auto px-3 sm:px-6 ${page === 'basics' ? 'py-3 sm:py-4' : 'py-6 sm:py-8'}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* CLEAN SOLID BOTTOM STEPPER (Hidden on Particle Story so it fits cleanly in one viewport) */}
      {page !== 'basics' && (
        <footer className="mt-6 border-t border-[var(--border-color)] bg-[var(--bg-page)]">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-3">
            {prevStep ? (
              <button
                type="button"
                onClick={() => navigate(prevStep.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">{prevStep.label}</span>
                <span className="sm:hidden">Prev</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                {journeyIdx + 1} / {JOURNEY_ORDER.length}
              </span>
              <button
                type="button"
                onClick={() => navigate('papers')}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Research Papers</span>
              </button>
            </div>

            {nextStep ? (
              <button
                type="button"
                onClick={() => navigate(nextStep.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-sm font-semibold cursor-pointer transition-opacity"
              >
                <span className="hidden sm:inline">Next: {nextStep.label}</span>
                <span className="sm:hidden">Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('basics')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold cursor-pointer transition-colors"
              >
                <span>Start Over</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
