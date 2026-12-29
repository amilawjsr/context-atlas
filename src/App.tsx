import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  ChevronDown,
  Compass,
  Cpu,
  Flame,
  Grid2x2,
  Heart,
  Layers,
  Map,
  Moon,
  Network,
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
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const PAGES: PageDef[] = [
  { id: 'overview', num: '00', label: 'Universe Atlas Map', short: 'Atlas Map', icon: Map, accent: 'from-cyan-500 to-blue-600' },
  { id: 'pipeline', num: '01', label: 'Failure Cascade', short: 'Cascade', icon: Workflow, accent: 'from-sky-500 to-blue-600' },
  { id: 'chunking', num: '02', label: 'Chunking Studio', short: 'Chunking', icon: Scissors, accent: 'from-violet-500 to-purple-600' },
  { id: 'embeddings', num: '03', label: 'Latent Space & ANN', short: 'Embeddings', icon: Compass, accent: 'from-cyan-500 to-teal-600' },
  { id: 'graphrag', num: '04', label: 'GraphRAG Limits', short: 'GraphRAG', icon: Network, accent: 'from-purple-500 to-indigo-600' },
  { id: 'context-rot', num: '05', label: 'Context Rot Lab', short: 'Context Rot', icon: Brain, accent: 'from-rose-500 to-pink-600' },
  { id: 'agentic', num: '06', label: 'Agentic Search', short: 'Agentic', icon: Sparkles, accent: 'from-emerald-500 to-teal-600' },
  { id: 'taxonomy', num: '07', label: '23 Techniques Map', short: 'Taxonomy', icon: Layers, accent: 'from-indigo-500 to-violet-600' },
  { id: 'systems', num: '08', label: 'SLMs & Systems', short: 'Systems', icon: Cpu, accent: 'from-amber-500 to-orange-600' },
  { id: 'myths', num: '09', label: 'Myth-Busting Arena', short: 'Myths', icon: Flame, accent: 'from-pink-500 to-rose-600' },
  { id: 'capabilities', num: '10', label: 'Can / Cannot Stack', short: 'Capabilities', icon: ShieldCheck, accent: 'from-teal-500 to-emerald-600' },
  { id: 'papers', num: '11', label: 'Research Papers', short: 'Papers', icon: BookOpen, accent: 'from-slate-500 to-slate-700' },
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
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [largeText, setLargeText] = useState<boolean>(true);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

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

  // Swipe left/right on non-map pages for effortless mobile page flipping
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
    if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0 && nextPage) navigate(nextPage.id);
      if (dx > 0 && prevPage) navigate(prevPage.id);
    }
  };

  const renderPage = () => {
    switch (page) {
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
      className="min-h-screen flex flex-col text-[var(--text-primary)]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* FUTURISTIC FLOATING GLASS COMMAND BAR */}
      <header className="sticky top-0 z-50 px-3 sm:px-5 pt-2.5 pb-1">
        <div className="max-w-[1400px] mx-auto relative glass-dock rounded-2xl overflow-hidden">
          {/* Top Ambient Prism Hairline */}
          <div className="h-[2.5px] w-full bg-[var(--bg-subtle)]">
            <motion.div
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500"
            />
          </div>

          <div className="px-3 sm:px-4 h-14 sm:h-[60px] flex items-center justify-between gap-2">
            {/* Left: Bespoke Context Atlas Logo */}
            <div className="shrink-0">
              <ContextAtlasLogo size={34} onClick={() => navigate('overview')} />
            </div>

            {/* Center: Futuristic Orbital Studio Coordinates Pill */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="min-w-0 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[var(--bg-subtle)]/90 border border-[var(--border-strong)] hover:border-cyan-400/70 transition-all cursor-pointer max-w-[162px] sm:max-w-none"
            >
              <Grid2x2 className="w-3.5 h-3.5 text-[var(--accent-blue)] shrink-0" />
              <span className="font-mono text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                {currentMeta.num}/{PAGES.length - 1}
              </span>
              <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                {currentMeta.short}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 transition-transform ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Right: Star GitHub + PayPal Donate + Theme + Scale */}
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={PROJECT_LINKS.githubRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-600 dark:text-amber-300 text-xs font-bold transition-all"
                title="Star Context Atlas on GitHub"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="hidden sm:inline">Star Repo</span>
              </a>

              <a
                href={PROJECT_LINKS.paypalDonate}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white text-xs font-bold shadow-sm transition-all"
                title="Support via PayPal"
              >
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span className="hidden sm:inline">Donate</span>
              </a>

              <button
                type="button"
                onClick={() => setLargeText((v) => !v)}
                className={`hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-xs font-mono font-bold border cursor-pointer transition-all ${
                  largeText
                    ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-color)]'
                }`}
                aria-label="Toggle text size"
                title="Toggle large text"
              >
                <Type className="w-3.5 h-3.5" />
                <span>{largeText ? 'A+' : 'A'}</span>
              </button>

              <button
                type="button"
                onClick={() => setDarkMode((v) => !v)}
                className="p-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
                aria-label="Toggle color theme"
                title="Switch Obsidian Dark / Light Studio"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* FUTURISTIC ATLAS NAVIGATOR MODAL */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 top-[76px] z-50 px-3 sm:px-6"
            >
              <div className="max-w-[980px] mx-auto studio-card p-4 sm:p-6 bg-[var(--bg-card)] border-[var(--border-strong)] shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-blue)]">
                    Atlas Studio Navigator ({visited.size}/{PAGES.length} Explored)
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="p-1.5 rounded-xl bg-[var(--bg-subtle)] cursor-pointer"
                    aria-label="Close navigator"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {PAGES.map((p) => {
                    const Icon = p.icon;
                    const active = p.id === page;
                    const seen = visited.has(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => navigate(p.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                          active
                            ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white border-transparent shadow-md'
                            : 'bg-[var(--bg-subtle)]/65 text-[var(--text-primary)] border-[var(--border-color)] hover:border-cyan-400/60'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br ${
                            active ? 'from-white/25 to-white/10 text-white' : `${p.accent} text-white`
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-mono opacity-80">
                            {p.num} {seen && !active ? 'Visited' : ''}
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

      {/* MAIN FOCUSED STUDIO VIEWPORT */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-3 sm:px-6 py-4 sm:py-5 pb-24">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -24 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FUTURISTIC FLOATING BOTTOM ORBITAL DOCK */}
      <footer className="fixed bottom-3 inset-x-0 z-30 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-[780px] mx-auto pointer-events-auto glass-dock rounded-2xl px-2.5 sm:px-3.5 h-14 flex items-center justify-between gap-2">
          {/* Prev */}
          {prevPage ? (
            <button
              type="button"
              onClick={() => navigate(prevPage.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-xs sm:text-sm font-bold text-[var(--text-primary)] cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{prevPage.short}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('myths')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 text-pink-600 dark:text-pink-300 text-xs sm:text-sm font-bold cursor-pointer shrink-0"
            >
              <Flame className="w-4 h-4" />
              <span className="hidden sm:inline">Myths</span>
            </button>
          )}

          {/* Center Orbital Progress Dots + Universe Map Quick Button */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-1">
            {page !== 'overview' && (
              <button
                type="button"
                onClick={() => navigate('overview')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 text-[11px] font-mono font-bold mr-1 cursor-pointer shrink-0"
                title="Back to Pan & Zoom Atlas Map"
              >
                <Map className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">MAP</span>
              </button>
            )}
            {PAGES.map((p) => {
              const active = p.id === page;
              const seen = visited.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(p.id)}
                  title={`${p.num} ${p.label}`}
                  aria-label={`Open ${p.label}`}
                  className={`h-2 rounded-full transition-all cursor-pointer shrink-0 ${
                    active
                      ? 'w-7 bg-gradient-to-r from-cyan-400 to-indigo-500'
                      : seen
                      ? 'w-2 bg-cyan-400/45 hover:bg-cyan-400'
                      : 'w-2 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]'
                  }`}
                />
              );
            })}
          </div>

          {/* Next */}
          {nextPage ? (
            <button
              type="button"
              onClick={() => navigate(nextPage.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer transition-all shrink-0"
            >
              <span className="hidden sm:inline">{nextPage.short}</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('overview')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer shrink-0"
            >
              <Map className="w-4 h-4" />
              <span>Map</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
