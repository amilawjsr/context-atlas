import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  ChevronDown,
  Compass,
  Cpu,
  Github,
  Grid2x2,
  Layers,
  Map,
  Moon,
  Network,
  Scissors,
  ShieldCheck,
  Sparkles,
  Sun,
  Type,
  Workflow,
  X,
} from 'lucide-react';
import { ContextAtlasLogo } from './components/ui/ContextAtlasLogo';
import { BigPictureMap, PageId } from './components/labs/BigPictureMap';
import { PipelineCascadeLab } from './components/labs/PipelineCascadeLab';
import { ChunkingLab } from './components/labs/ChunkingLab';
import { EmbeddingSpaceLab } from './components/labs/EmbeddingSpaceLab';
import { GraphRAGLab } from './components/labs/GraphRAGLab';
import { ContextRotLab } from './components/labs/ContextRotLab';
import { AgenticSearchLab } from './components/labs/AgenticSearchLab';
import { TaxonomyExplorer } from './components/labs/TaxonomyExplorer';
import { SLMAndEngineeringLab } from './components/labs/SLMAndEngineeringLab';
import { CapabilitiesDecisionLab } from './components/labs/CapabilitiesDecisionLab';
import { ResearchPapersAtlas } from './components/labs/ResearchPapersAtlas';

interface PageDef {
  id: PageId;
  num: string;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const PAGES: PageDef[] = [
  { id: 'overview', num: '00', label: 'Big Picture Map', short: 'Big Picture', icon: Map, accent: 'bg-blue-600' },
  { id: 'pipeline', num: '01', label: 'Failure Cascade', short: 'Pipeline', icon: Workflow, accent: 'bg-blue-600' },
  { id: 'chunking', num: '02', label: 'Chunking Studio', short: 'Chunking', icon: Scissors, accent: 'bg-violet-600' },
  { id: 'embeddings', num: '03', label: 'Latent Space & ANN', short: 'Embeddings', icon: Compass, accent: 'bg-cyan-600' },
  { id: 'graphrag', num: '04', label: 'GraphRAG Limits', short: 'GraphRAG', icon: Network, accent: 'bg-violet-600' },
  { id: 'context-rot', num: '05', label: 'Context Rot Lab', short: 'Context Rot', icon: Brain, accent: 'bg-rose-600' },
  { id: 'agentic', num: '06', label: 'Agentic Search', short: 'Agentic', icon: Sparkles, accent: 'bg-emerald-600' },
  { id: 'taxonomy', num: '07', label: '23 Techniques Map', short: 'Taxonomy', icon: Layers, accent: 'bg-indigo-600' },
  { id: 'systems', num: '08', label: 'SLMs & Systems', short: 'Systems', icon: Cpu, accent: 'bg-amber-600' },
  { id: 'capabilities', num: '09', label: 'Can / Cannot Stack', short: 'Capabilities', icon: ShieldCheck, accent: 'bg-emerald-600' },
  { id: 'papers', num: '10', label: 'Paper Atlas', short: 'Papers', icon: BookOpen, accent: 'bg-slate-700' },
];

const getInitialPage = (): PageId => {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return PAGES.some((p) => p.id === hash) ? hash : 'overview';
};

export default function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [direction, setDirection] = useState<number>(1);
  const [visited, setVisited] = useState<Set<PageId>>(() => new Set([getInitialPage()]));
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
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
    setMenuOpen(false);
    window.history.replaceState(null, '', `#/${target}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Keyboard arrow navigation between pages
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
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const renderPage = () => {
    switch (page) {
      case 'overview':
        return <BigPictureMap onNavigate={navigate} />;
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
      case 'capabilities':
        return <CapabilitiesDecisionLab />;
      case 'papers':
        return <ResearchPapersAtlas />;
    }
  };

  const progressPct = Math.round(((currentIdx + 1) / PAGES.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Top Studio App Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[var(--bg-page)]/90 border-b border-[var(--border-color)]">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Custom Context Atlas Logo */}
          <div className="shrink-0">
            <ContextAtlasLogo size={34} onClick={() => navigate('overview')} />
          </div>

          {/* Center Page Switcher Pill */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="min-w-0 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] hover:border-blue-500 transition-all shadow-xs cursor-pointer max-w-[195px] sm:max-w-none"
          >
            <Grid2x2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent-blue)] shrink-0" />
            <span className="font-mono text-[11px] sm:text-xs font-bold text-[var(--text-muted)] shrink-0">
              {currentMeta.num}/{PAGES.length - 1}
            </span>
            <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
              {currentMeta.short}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--text-muted)] shrink-0 transition-transform ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLargeText((v) => !v)}
              className={`px-2.5 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                largeText
                  ? 'bg-blue-600/12 text-blue-700 dark:text-blue-300 border-blue-500/35'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)]'
              }`}
              title="Toggle text scale"
              aria-label="Toggle text size"
            >
              <Type className="w-3.5 h-3.5" />
              <span>{largeText ? 'A+' : 'A'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              title="Switch theme"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href="https://github.com/amilawjsr/context-atlas"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--text-primary)] text-[var(--bg-page)] text-xs font-mono font-bold hover:opacity-90"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub
            </a>
          </div>
        </div>

        {/* Clean Top Progress Track */}
        <div className="h-[3px] w-full bg-[var(--bg-subtle)]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="h-full bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-500"
          />
        </div>
      </header>

      {/* Animated Course Map Modal Drawer with Solid Backdrop */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 top-[59px] sm:top-[67px] z-40 bg-slate-950/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-x-0 top-[63px] sm:top-[72px] z-50 px-4 sm:px-6 pt-2"
            >
              <div className="max-w-[960px] mx-auto studio-card p-4 sm:p-5 bg-[var(--bg-card)] shadow-2xl border-[var(--border-strong)]">
              <div className="flex items-center justify-between mb-3.5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Jump to Any Interactive Studio Page ({visited.size}/{PAGES.length} Explored)
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
                  aria-label="Close studio switcher"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {PAGES.map((p) => {
                  const Icon = p.icon;
                  const active = p.id === page;
                  const seen = visited.has(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigate(p.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-[var(--bg-subtle)]/55 text-[var(--text-primary)] border-[var(--border-color)] hover:border-blue-500/60'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? 'bg-white/20 text-white' : `${p.accent} text-white`
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono opacity-75">
                          {p.num} {seen && !active ? '(Seen)' : ''}
                        </div>
                        <div className="text-xs sm:text-sm font-bold truncate">{p.short}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Single-Page Focused Studio Viewport */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 py-4 sm:py-5 pb-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={{ opacity: 0, x: direction * 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -22 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Anchored Bottom Learning Stepper Bar */}
      <footer className="sticky bottom-0 z-30 backdrop-blur-xl bg-[var(--bg-page)]/92 border-t border-[var(--border-color)]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Previous Page */}
          {prevPage ? (
            <button
              type="button"
              onClick={() => navigate(prevPage.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] hover:border-blue-500 text-sm font-bold text-[var(--text-primary)] cursor-pointer transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{prevPage.short}</span>
              <span className="sm:hidden">Prev</span>
            </button>
          ) : (
            <div className="w-20" />
          )}

          {/* Center Interactive Progress Dots */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {PAGES.map((p) => {
              const active = p.id === page;
              const seen = visited.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(p.id)}
                  title={`${p.num} ${p.label}`}
                  aria-label={`Go to ${p.label}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    active
                      ? 'w-7 bg-blue-600'
                      : seen
                      ? 'w-2.5 bg-blue-500/45 hover:bg-blue-500'
                      : 'w-2.5 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]'
                  }`}
                />
              );
            })}
          </div>

          {/* Next Page */}
          {nextPage ? (
            <button
              type="button"
              onClick={() => navigate(nextPage.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm cursor-pointer transition-all"
            >
              <span className="hidden sm:inline">Next: {nextPage.short}</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('overview')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer transition-all"
            >
              <Map className="w-4 h-4" />
              <span>Big Picture</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
