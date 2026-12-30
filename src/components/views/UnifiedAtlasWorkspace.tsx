import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  Flame,
  Layers,
  Maximize2,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  EngineScene,
  LIVING_MAP_NODES,
  UnifiedParticleEngine,
} from '../canvas/UnifiedParticleEngine';

export type AtlasMode = 'journey' | 'map' | 'myths';

interface UnifiedAtlasWorkspaceProps {
  mode: AtlasMode;
  onModeChange: (mode: AtlasMode) => void;
}

interface JourneyChapter {
  id: number;
  num: string;
  navLabel: string;
  kicker: string;
  title: string;
  stateALabel: string;
  stateBLabel: string;
  visualCaptionA: string;
  visualCaptionB: string;
  whyA: string;
  whyB: string;
  analogy: string;
}

const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: 0,
    num: '01',
    navLabel: 'Why RAG',
    kicker: 'PHILOSOPHY & BUSINESS FIRST PRINCIPLES',
    title: 'A Frozen Mind in a Living World',
    stateALabel: 'Frozen Memory',
    stateBLabel: 'Live Retrieval',
    visualCaptionA: 'LOCKED TRAINING WEIGHTS BLOCK LIVE FACTS',
    visualCaptionB: 'VERIFIED LIVE FACTS STREAM DIRECTLY INTO REASONING',
    whyA:
      'An AI freezes the day training finishes, while prices, contracts, and laws shift every hour. Retraining a frontier model daily is financially impossible.',
    whyB:
      'RAG separates reasoning from memory. Keep the AI brain static, and stream only live, verified facts into it at the exact moment a question is asked.',
    analogy: 'Analogy: A skilled surgeon reading your live chart instead of guessing from last year.',
  },
  {
    id: 1,
    num: '02',
    navLabel: 'Context Problem',
    kicker: 'THE ATTENTION BOTTLENECK',
    title: 'Why You Cannot Just Paste Everything',
    stateALabel: 'Context Flood',
    stateBLabel: 'Focused Signal',
    visualCaptionA: 'MIDDLE ATTENTION FOG BURIES CRITICAL TRUTH',
    visualCaptionB: 'SHARP TOP SIGNALS KEEP FULL MODEL FOCUS',
    whyA:
      'Attention must compare every token to every other token. Flooding a prompt with huge files dilutes focus, slows responses, and hides crucial facts in the middle.',
    whyB:
      'Precision retrieval acts like an optical lens. Handing the model a handful of focused facts beats dumping entire folders in both clarity and reliability.',
    analogy: 'Analogy: Reading 3 highlighted index cards vs scanning a 400-page binder in 5 seconds.',
  },
  {
    id: 2,
    num: '03',
    navLabel: 'Slicing',
    kicker: 'CHUNKING WITHOUT FRACTURE',
    title: 'Where You Cut Decides What AI Sees',
    stateALabel: 'Blind Fixed Cut',
    stateBLabel: 'Semantic Units',
    visualCaptionA: 'RIGID SLICES SEVER WARNINGS FROM THEIR SUBJECTS',
    visualCaptionB: 'COMPLETE THOUGHT CONSTELLATIONS WITH HEADERS',
    whyA:
      'Chopping documents strictly by character count splits sentences in half, separating warnings from numbers and leaving orphaned fragments that mislead retrieval.',
    whyB:
      'Semantic and contextual slicing respects natural thought boundaries and stamps each slice with its document title so every fragment stands complete.',
    analogy: 'Analogy: Saving complete contract clauses instead of tearing pages straight down the middle.',
  },
  {
    id: 3,
    num: '04',
    navLabel: 'Hybrid Search',
    kicker: 'MEANING SPACE + EXACT PRECISION',
    title: 'Vectors Alone Collapse in Narrow Cones',
    stateALabel: 'Crowded Cone',
    stateBLabel: 'Hybrid + Rerank',
    visualCaptionA: 'ANISOTROPIC CONE BLURS EXACT CODES & DOMAIN TERMS',
    visualCaptionB: 'KEYWORDS + MEANING + RERANKER LOCK ONTO GOLD',
    whyA:
      'Vector embeddings often crowd unfamiliar business jargon into a narrow cone and blur exact part numbers, SKUs, or legal references.',
    whyB:
      'Hybrid search fuses exact keyword matching with deep semantic meaning, then a Reranker magnet pulls only the true gold matches into the center.',
    analogy: 'Analogy: A librarian who masters both exact catalog numbers and deep subject themes.',
  },
  {
    id: 4,
    num: '05',
    navLabel: 'GraphRAG',
    kicker: 'CONNECTED MULTI-HOP REASONING',
    title: 'Truth Often Lives Between Documents',
    stateALabel: 'Isolated Islands',
    stateBLabel: 'Multi-Hop Web',
    visualCaptionA: 'FLAT SEARCH STOPS AT FILE A AND MISSES LINKED RISK',
    visualCaptionB: 'ENTITY LINKS HOP ACROSS SUPPLIER -> DELAY -> PENALTY',
    whyA:
      'Standard vector search retrieves isolated paragraphs. When a supplier delay in File A triggers a penalty in File C via File B, flat search stops at File A.',
    whyB:
      'GraphRAG maps entities and relationships into a living web, allowing retrieval to hop across linked documents and uncover hidden business impact.',
    analogy: 'Analogy: Following red strings across a detective board instead of reading one loose note.',
  },
  {
    id: 5,
    num: '06',
    navLabel: 'Agentic Loops',
    kicker: 'ITERATIVE SELF-CORRECTION',
    title: 'Plan, Search, Critique, Verify',
    stateALabel: 'One-Shot Lookup',
    stateBLabel: 'Verify Orbit',
    visualCaptionA: 'SINGLE BLIND QUERY HITS A DEAD END AND GUESSES',
    visualCaptionB: 'AGENT INSPECTS GAPS, REFINES QUERIES & VERIFIES',
    whyA:
      'One-shot retrieval fires a single guess. If the first lookup returns partial or ambiguous evidence, the pipeline blindly generates a confident mistake.',
    whyB:
      'Agentic search breaks questions into steps, critiques what it found, runs follow-up searches with better tools, and verifies truth before answering.',
    analogy: 'Analogy: An investigative analyst double-checking leads instead of trusting the first search hit.',
  },
  {
    id: 6,
    num: '07',
    navLabel: 'Shield & SLMs',
    kicker: 'ENTERPRISE SECURITY & EFFICIENCY',
    title: 'Permission Shields & Smart Routing',
    stateALabel: 'Unfiltered Leak',
    stateBLabel: 'ACL Shielded',
    visualCaptionA: 'RESTRICTED FILES LEAK INTO SHARED VECTOR RESULTS',
    visualCaptionB: 'PRE-RETRIEVAL ACL SHIELD BLOCKS UNAUTHORIZED DATA',
    whyA:
      'Sharing one vector index without strict document-level permissions lets private payroll or legal files leak into answers for unauthorized users.',
    whyB:
      'Pre-retrieval access shields filter unauthorized particles before search runs, while Small Language Models handle fast routing and query rewriting at a fraction of the cost.',
    analogy: 'Analogy: Checking security badges at the vault door instead of after handing over the files.',
  },
  {
    id: 7,
    num: '08',
    navLabel: 'Error Cascade',
    kicker: 'SYSTEMS ENGINEERING REALITY',
    title: 'Small Early Cracks Amplify Downstream',
    stateALabel: 'Error Ripple',
    stateBLabel: 'Guarded Flow',
    visualCaptionA: 'MINOR CHUNKING & RETRIEVAL DRIFT COMPOUNDS INTO FAILURE',
    visualCaptionB: 'EVALUATED GATES AT EVERY STAGE KEEP SIGNAL LAMINAR',
    whyA:
      'RAG is a multiplicative chain. A tiny slicing mistake feeds noisy vectors, which confuses reranking and causes confident hallucinations at generation.',
    whyB:
      'Reliable systems measure and guard every transition independently: clean chunks, hybrid recall, strict permissions, reranked context, and grounded citations.',
    analogy: 'Analogy: A single blurred lens in a telescope ruins the final star image no matter how clear the eyepiece is.',
  },
];

interface VisualMyth {
  id: number;
  title: string;
  mythClaim: string;
  realityTruth: string;
  captionMyth: string;
  captionReality: string;
  relatedChapter: number;
}

const VISUAL_MYTHS: VisualMyth[] = [
  {
    id: 0,
    title: 'Long Context Kills RAG',
    mythClaim: 'Just paste every company document into a 1M token window and delete your retriever.',
    realityTruth:
      'Attention degrades sharply in the middle of huge prompts while cost and latency explode. Retrieval keeps the prompt small, fast, fresh, and razor-sharp.',
    captionMyth: 'ASSUMED: FLAT EQUAL ATTENTION EVERYWHERE',
    captionReality: 'REALITY: DEEP MIDDLE COLLAPSE (CONTEXT ROT)',
    relatedChapter: 1,
  },
  {
    id: 1,
    title: 'Bigger Chunks Are Always Better',
    mythClaim: 'Huge 2,000-token chunks preserve more context so search must be smarter.',
    realityTruth:
      'Giant chunks average many unrelated ideas into one blurry vector, making exact matching fail. Crisp modular units with parent headers win consistently.',
    captionMyth: 'ASSUMED: ONE GIANT BLOB HOLDS ALL MEANING',
    captionReality: 'REALITY: MODULAR CONSTELLATIONS SHARPEN RECALL',
    relatedChapter: 2,
  },
  {
    id: 2,
    title: 'Vectors Understand Everything',
    mythClaim: 'Semantic embeddings replace keyword search completely.',
    realityTruth:
      'Dense vectors compress domain terms into narrow anisotropic cones and miss exact IDs or SKUs. Hybrid BM25 plus vectors is the production baseline.',
    captionMyth: 'ASSUMED: EVENLY SPACED MEANING UNIVERSE',
    captionReality: 'REALITY: COLLAPSED CONE BLURS EXACT CODES',
    relatedChapter: 3,
  },
  {
    id: 3,
    title: 'GraphRAG Solves Every Problem',
    mythClaim: 'Building a knowledge graph guarantees perfect reasoning on every query.',
    realityTruth:
      'Graphs are costly to build and maintain. Entity splits snap links, and hub supernodes explode into noisy hairballs. Use GraphRAG selectively for multi-hop domains.',
    captionMyth: 'ASSUMED: CLEAN PERFECT GRAPH FOREVER',
    captionReality: 'REALITY: SUPERNODE HAIRBALLS & BROKEN ENTITIES',
    relatedChapter: 4,
  },
  {
    id: 4,
    title: 'More Retrieved Docs = Better Answers',
    mythClaim: 'Retrieving top 30 documents gives the AI more evidence to choose from.',
    realityTruth:
      'Extra near-miss documents act as distractors that hijack attention. Filtering down to the top 3 to 5 reranked signals dramatically lifts answer accuracy.',
    captionMyth: 'ASSUMED: MORE DOCUMENTS ADD CLARITY',
    captionReality: 'REALITY: RERANKED INNER CORE ELIMINATES NOISE',
    relatedChapter: 1,
  },
];

interface TechniqueItem {
  name: string;
  tag: 'Fast' | 'Multi-Hop' | 'High Precision';
  bestFor: string;
  tradeoff: string;
  speed: number; // 1..5 visual dots
  precision: number; // 1..5 visual dots
  complexity: number; // 1..5 visual dots
  chapter: number;
}

const TECHNIQUES: TechniqueItem[] = [
  {
    name: 'Naive Vector RAG',
    tag: 'Fast',
    bestFor: 'Simple single-document FAQ lookups',
    tradeoff: 'Misses exact IDs and multi-file links',
    speed: 5,
    precision: 2,
    complexity: 1,
    chapter: 0,
  },
  {
    name: 'Hybrid (BM25 + Dense) + Rerank',
    tag: 'High Precision',
    bestFor: 'The default production baseline for enterprise search',
    tradeoff: 'Requires dual indexing and reranker latency',
    speed: 4,
    precision: 5,
    complexity: 3,
    chapter: 3,
  },
  {
    name: 'Contextual Chunking',
    tag: 'High Precision',
    bestFor: 'Long manuals, contracts, and financial filings',
    tradeoff: 'Higher one-time indexing cost',
    speed: 4,
    precision: 5,
    complexity: 2,
    chapter: 2,
  },
  {
    name: 'GraphRAG & LightRAG',
    tag: 'Multi-Hop',
    bestFor: 'Supply chains, legal webs, and global themes',
    tradeoff: 'Entity drift, supernodes, and sync overhead',
    speed: 2,
    precision: 4,
    complexity: 5,
    chapter: 4,
  },
  {
    name: 'Agentic Search (Self-RAG / CRAG)',
    tag: 'Multi-Hop',
    bestFor: 'Open-ended research requiring self-verification',
    tradeoff: 'Higher latency and iterative token cost',
    speed: 2,
    precision: 5,
    complexity: 4,
    chapter: 5,
  },
  {
    name: 'SLM Router + ACL Shield',
    tag: 'Fast',
    bestFor: 'Multi-tenant enterprise apps with strict budgets',
    tradeoff: 'Needs disciplined permission sync at ingestion',
    speed: 5,
    precision: 4,
    complexity: 3,
    chapter: 6,
  },
];

const RESEARCH_LINKS = [
  { title: 'Retrieval-Augmented Generation (Lewis et al., 2020)', url: 'https://arxiv.org/abs/2005.11401' },
  { title: 'Lost in the Middle (Liu et al., 2023)', url: 'https://arxiv.org/abs/2307.03172' },
  { title: 'From Local to Global: GraphRAG (Microsoft, 2024)', url: 'https://arxiv.org/abs/2404.16130' },
  { title: 'Self-RAG: Learning to Retrieve & Critique (Asai et al., 2023)', url: 'https://arxiv.org/abs/2310.11511' },
  { title: 'Contextual Retrieval (Anthropic, 2024)', url: 'https://www.anthropic.com/news/contextual-retrieval' },
];

const DotMeter: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
    <span className="text-[var(--text-muted)]">{label}</span>
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`w-1.5 h-1.5 rounded-full ${
            n <= value ? 'bg-zinc-950 dark:bg-white' : 'bg-[var(--border-color)]'
          }`}
        />
      ))}
    </div>
  </div>
);

export const UnifiedAtlasWorkspace: React.FC<UnifiedAtlasWorkspaceProps> = ({
  mode,
  onModeChange,
}) => {
  const [chapter, setChapter] = useState<number>(0);
  const [solved, setSolved] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [injectFailure, setInjectFailure] = useState<boolean>(false);
  const [hoveredMapNode, setHoveredMapNode] = useState<number | null>(null);

  const [mythsSubTab, setMythsSubTab] = useState<'myths' | 'techniques' | 'research'>('myths');
  const [mythIndex, setMythIndex] = useState<number>(0);
  const [showReality, setShowReality] = useState<boolean>(true);
  const [techFilter, setTechFilter] = useState<'All' | 'Fast' | 'Multi-Hop' | 'High Precision'>('All');

  const touchStartXRef = useRef<number | null>(null);

  // Smooth keyboard navigation inside Journey
  useEffect(() => {
    if (mode !== 'journey') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setChapter((c) => Math.min(JOURNEY_CHAPTERS.length - 1, c + 1));
        setSolved(false);
        setZoom(1);
      } else if (e.key === 'ArrowLeft') {
        setChapter((c) => Math.max(0, c - 1));
        setSolved(false);
        setZoom(1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setSolved((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);

  const jumpToChapter = (idx: number) => {
    setChapter(idx);
    setSolved(false);
    setZoom(1);
    onModeChange('journey');
  };

  const currentChapter = JOURNEY_CHAPTERS[chapter];
  const currentMyth = VISUAL_MYTHS[mythIndex];

  const activeScene: EngineScene =
    mode === 'journey'
      ? { kind: 'journey', chapter, solved }
      : mode === 'map'
      ? { kind: 'map', injectFailure, hoveredNode: hoveredMapNode }
      : { kind: 'myth', mythIndex, showReality };

  const filteredTechniques =
    techFilter === 'All' ? TECHNIQUES : TECHNIQUES.filter((t) => t.tag === techFilter);

  return (
    <div
      className="w-full max-w-[1140px] mx-auto flex flex-col gap-3"
      onTouchStart={(e) => {
        if (mode === 'journey') touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (mode !== 'journey' || touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const diff = endX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(diff) > 56) {
          if (diff < 0 && chapter < JOURNEY_CHAPTERS.length - 1) jumpToChapter(chapter + 1);
          if (diff > 0 && chapter > 0) jumpToChapter(chapter - 1);
        }
      }}
    >
      {/* MODE 1: UNIFIED JOURNEY */}
      {mode === 'journey' && (
        <>
          {/* Minimalist Top Chapter Rail */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <div className="flex items-center gap-1 sm:gap-1.5">
              {JOURNEY_CHAPTERS.map((c) => {
                const active = c.id === chapter;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => jumpToChapter(c.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="font-mono opacity-65 mr-1">{c.num}</span>
                    <span>{c.navLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setZoom(1);
                onModeChange('map');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-zinc-950 dark:hover:border-white transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Zoom Out to Map</span>
            </button>
          </div>

          {/* Congruent Monochrome Gallery Card */}
          <div className="studio-card-bold overflow-hidden flex flex-col">
            <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-color)]">
              <div className="space-y-1">
                <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {currentChapter.num} / 08 &nbsp; {currentChapter.kicker}
                </div>
                <AnimatePresence mode="wait">
                  <motion.h1
                    key={currentChapter.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.16 }}
                    className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-tight"
                  >
                    {currentChapter.title}
                  </motion.h1>
                </AnimatePresence>
              </div>

              <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)] self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setSolved(false)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    !solved
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {currentChapter.stateALabel}
                </button>
                <button
                  type="button"
                  onClick={() => setSolved(true)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    solved ? 'bg-emerald-600 text-white shadow-xs' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {currentChapter.stateBLabel}
                </button>
              </div>
            </div>

            {/* Live 60fps Particle Stage */}
            <div className="relative w-full h-[300px] sm:h-[375px] bg-[var(--bg-page)]">
              <UnifiedParticleEngine scene={activeScene} zoom={zoom} />

              {/* Crisp DOM Caption Pill (Zero Canvas Overlap!) */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-color)] pointer-events-none max-w-[92%]">
                <span
                  className={`block truncate font-mono text-[10px] sm:text-[10.5px] font-bold tracking-wider ${
                    solved ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {solved ? currentChapter.visualCaptionB : currentChapter.visualCaptionA}
                </span>
              </div>

              {/* Gallery Zoom Controls */}
              <div className="absolute bottom-3 right-3 flex items-center gap-1 p-1 rounded-full bg-[var(--bg-card)]/92 backdrop-blur-md border border-[var(--border-color)] shadow-xs">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                  className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-[10.5px] font-bold px-1 text-[var(--text-muted)]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                  className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                {zoom !== 1 && (
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-pointer"
                    aria-label="Reset zoom"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-1.5 absolute bottom-3 left-4 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] pointer-events-none">
                <Sparkles className="w-3 h-3" />
                <span>Move cursor to ripple particles &nbsp; Space to morph</span>
              </div>
            </div>

            {/* Minimalist Why + Analogy + Smooth Step Controls */}
            <div className="px-5 sm:px-7 py-4 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex flex-col gap-3">
              <div className="space-y-1 max-w-3xl">
                <p className="text-sm sm:text-[15px] text-[var(--text-primary)] leading-snug font-medium">
                  {solved ? currentChapter.whyB : currentChapter.whyA}
                </p>
                <p className="text-xs font-mono text-[var(--text-muted)]">
                  {currentChapter.analogy}
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--border-color)]/70 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={chapter === 0}
                  onClick={() => jumpToChapter(Math.max(0, chapter - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] disabled:opacity-35 text-xs sm:text-sm font-bold text-[var(--text-primary)] cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <span className="font-mono text-xs font-bold text-[var(--text-muted)] whitespace-nowrap shrink-0">
                  {chapter + 1} / {JOURNEY_CHAPTERS.length}
                </span>

                {chapter < JOURNEY_CHAPTERS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => jumpToChapter(chapter + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs sm:text-sm font-bold cursor-pointer transition-opacity"
                  >
                    <span>Next: {JOURNEY_CHAPTERS[chapter + 1].navLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      onModeChange('map');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs sm:text-sm font-bold cursor-pointer transition-opacity"
                  >
                    <span>Explore Living Map</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* MODE 2: ARTISTIC LIVING PIPELINE MAP (EXACT SAME PARTICLE ENGINE!) */}
      {mode === 'map' && (
        <div className="studio-card-bold overflow-hidden flex flex-col">
          <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-color)]">
            <div className="space-y-1">
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                HOLISTIC ARCHITECTURE UNIVERSE
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                The Living RAG Pipeline Map
              </h1>
            </div>

            <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)] self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setInjectFailure(false)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  !injectFailure
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Healthy Query Flow
              </button>
              <button
                type="button"
                onClick={() => setInjectFailure(true)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  injectFailure
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Inject Early Failure
              </button>
            </div>
          </div>

          <div className="relative w-full h-[350px] sm:h-[440px] bg-[var(--bg-page)]">
            <UnifiedParticleEngine scene={activeScene} zoom={zoom} />

            {/* Desktop Orbital Constellation Hotspots */}
            <div className="hidden sm:block absolute inset-0 pointer-events-none">
              {LIVING_MAP_NODES.map((node) => {
                const leftPct = 50 + node.nx * 36 * zoom;
                const topPct = 50 + node.ny * 36 * zoom;
                const isFault = injectFailure && (node.id === 1 || node.id === 6 || node.id === 7);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onMouseEnter={() => setHoveredMapNode(node.id)}
                    onMouseLeave={() => setHoveredMapNode(null)}
                    onClick={() => jumpToChapter(node.chapterIndex)}
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-2 rounded-full backdrop-blur-md border shadow-xs hover:scale-105 transition-all cursor-pointer text-center ${
                      isFault
                        ? 'bg-rose-500/12 border-rose-500/50 text-rose-700 dark:text-rose-300'
                        : 'bg-[var(--bg-card)]/92 border-[var(--border-color)] hover:border-zinc-950 dark:hover:border-white text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="text-xs font-bold leading-none whitespace-nowrap">
                      {node.shortLabel}
                    </div>
                    <div className="text-[9.5px] font-mono text-[var(--text-muted)] mt-0.5 leading-none whitespace-nowrap">
                      {node.subLabel}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile Clean Zero-Overlap Constellation Cloud */}
            <div className="sm:hidden absolute inset-0 flex flex-wrap items-center justify-center content-center gap-2 px-3 pb-10">
              {LIVING_MAP_NODES.map((node) => {
                const isFault = injectFailure && (node.id === 1 || node.id === 6 || node.id === 7);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => jumpToChapter(node.chapterIndex)}
                    className={`px-3 py-1.5 rounded-full backdrop-blur-md border shadow-xs active:scale-95 transition-transform cursor-pointer ${
                      isFault
                        ? 'bg-rose-500/12 border-rose-500/50 text-rose-700 dark:text-rose-300'
                        : 'bg-[var(--bg-card)]/92 border-[var(--border-color)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="text-[11.5px] font-bold whitespace-nowrap">
                      {node.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Zoom Controls */}
            <div className="absolute bottom-3 right-3 flex items-center gap-1 p-1 rounded-full bg-[var(--bg-card)]/92 backdrop-blur-md border border-[var(--border-color)] shadow-xs">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
                aria-label="Zoom out map"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[10.5px] font-bold px-1 text-[var(--text-muted)]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.15).toFixed(2))))}
                className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
                aria-label="Zoom in map"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {zoom !== 1 && (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-pointer"
                  aria-label="Reset map zoom"
                >
                  <Maximize2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="px-5 sm:px-7 py-4 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-primary)] leading-snug max-w-2xl">
              {injectFailure
                ? 'Failure injected at Stage 02 (Slicing): watch how broken chunks poison downstream attention and ripple across the whole architecture.'
                : 'Click any orbiting constellation node above to zoom directly into its interactive visual chapter.'}
            </p>
            <button
              type="button"
              onClick={() => onModeChange('myths')}
              className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <span>Myths &amp; Techniques</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: CONGRUENT VISUAL MYTHS & TECHNIQUE ATLAS */}
      {mode === 'myths' && (
        <div className="studio-card-bold overflow-hidden flex flex-col">
          {/* Sub-tab header */}
          <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-color)]">
            <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)] self-start">
              {[
                { id: 'myths' as const, label: 'Visual Myths', icon: Flame },
                { id: 'techniques' as const, label: 'Technique Atlas', icon: Layers },
                { id: 'research' as const, label: 'Research', icon: BookOpen },
              ].map((t) => {
                const Icon = t.icon;
                const active = mythsSubTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMythsSubTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {mythsSubTab === 'myths' && (
              <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setShowReality(false)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    !showReality
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  The Myth
                </button>
                <button
                  type="button"
                  onClick={() => setShowReality(true)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    showReality ? 'bg-rose-600 text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  The Reality
                </button>
              </div>
            )}
          </div>

          {/* SUB-TAB A: LIVE PARTICLE MYTH BUSTER */}
          {mythsSubTab === 'myths' && (
            <div>
              <div className="px-5 sm:px-7 py-3 flex flex-wrap items-center gap-1.5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/40">
                {VISUAL_MYTHS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMythIndex(m.id);
                      setShowReality(true);
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      mythIndex === m.id
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-color)]'
                    }`}
                  >
                    {m.title}
                  </button>
                ))}
              </div>

              <div className="relative w-full h-[260px] sm:h-[310px] bg-[var(--bg-page)]">
                <UnifiedParticleEngine scene={activeScene} zoom={1} />
                <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-color)] pointer-events-none max-w-[92%]">
                  <span
                    className={`block truncate font-mono text-[10px] sm:text-[10.5px] font-bold tracking-wider ${
                      showReality ? 'text-rose-600 dark:text-rose-400' : 'text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    {showReality ? currentMyth.captionReality : currentMyth.captionMyth}
                  </span>
                </div>
              </div>

              <div className="px-5 sm:px-7 py-4 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <div className="text-base font-bold text-[var(--text-primary)]">
                    {currentMyth.title}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-snug">
                    {showReality ? currentMyth.realityTruth : currentMyth.mythClaim}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToChapter(currentMyth.relatedChapter)}
                  className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  <span>Inspect in Journey</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* SUB-TAB B: VISUAL TECHNIQUE ATLAS */}
          {mythsSubTab === 'techniques' && (
            <div className="p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">
                    RAG Architecture Spectrum
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Compare core retrieval patterns visually and jump into any animated chapter.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', 'Fast', 'High Precision', 'Multi-Hop'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTechFilter(f)}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                        techFilter === f
                          ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTechniques.map((tech) => (
                  <div
                    key={tech.name}
                    className="p-5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        {tech.tag}
                      </span>
                      <div className="text-base font-bold text-[var(--text-primary)]">{tech.name}</div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        <strong>Best for:</strong> {tech.bestFor}
                      </p>
                      <p className="text-xs text-rose-600 dark:text-rose-400 leading-relaxed">
                        <strong>Watch out:</strong> {tech.tradeoff}
                      </p>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-[var(--border-color)]">
                      <DotMeter label="SPEED" value={tech.speed} />
                      <DotMeter label="PRECISION" value={tech.precision} />
                      <DotMeter label="COMPLEXITY" value={tech.complexity} />
                      <button
                        type="button"
                        onClick={() => jumpToChapter(tech.chapter)}
                        className="mt-2 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[var(--bg-subtle)] hover:bg-zinc-950 hover:text-white dark:hover:bg-white dark:hover:text-zinc-950 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>Watch Animated</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUB-TAB C: QUIET RESEARCH FOUNDATIONS */}
          {mythsSubTab === 'research' && (
            <div className="p-5 sm:p-7 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)]">
                  Research Foundations
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Key peer-reviewed papers and engineering studies behind every visualization in this atlas.
                </p>
              </div>
              <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)] rounded-2xl overflow-hidden">
                {RESEARCH_LINKS.map((paper) => (
                  <a
                    key={paper.title}
                    href={paper.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3.5 bg-[var(--bg-page)] hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 transition-colors"
                  >
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {paper.title}
                    </span>
                    <ExternalLink className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
