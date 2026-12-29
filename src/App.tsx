import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  BookOpen,
  Brain,
  Compass,
  Cpu,
  Github,
  Layers,
  Menu,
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
import { SectionShell } from './components/ui/SectionShell';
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

interface NavChapter {
  id: string;
  num: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CHAPTERS: NavChapter[] = [
  { id: 'pipeline', num: '01', title: 'Pipeline Cascade', icon: Workflow },
  { id: 'chunking', num: '02', title: 'Chunking Lab', icon: Scissors },
  { id: 'embeddings', num: '03', title: 'Latent Space', icon: Compass },
  { id: 'graphrag', num: '04', title: 'GraphRAG Limits', icon: Network },
  { id: 'context-rot', num: '05', title: 'Context Rot', icon: Brain },
  { id: 'agentic', num: '06', title: 'Agentic Search', icon: Sparkles },
  { id: 'taxonomy', num: '07', title: 'RAG Taxonomy', icon: Layers },
  { id: 'engineering', num: '08', title: 'SLMs & Systems', icon: Cpu },
  { id: 'capabilities', num: '09', title: 'Can / Cannot', icon: ShieldCheck },
  { id: 'papers', num: '10', title: 'Paper Atlas', icon: BookOpen },
];

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeId, setActiveId] = useState<string>('pipeline');
  const [scrollPct, setScrollPct] = useState<number>(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight > 0) {
        setScrollPct(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }

      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        const el = document.getElementById(CHAPTERS[i].id);
        if (el && el.getBoundingClientRect().top <= 200) {
          setActiveId(CHAPTERS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Sticky Enterprise Top Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[var(--bg-page)]/88 border-b border-[var(--border-color)]">
        {/* Scroll Progress Hairline */}
        <div className="h-[3px] w-full bg-[var(--bg-subtle)]">
          <div
            className="h-full bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-500 transition-all duration-100"
            style={{ width: `${scrollPct}%` }}
          />
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <a
            href="#top"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-blue-600 flex items-center justify-center shadow-sm">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
                <circle cx="9" cy="11" r="3.2" fill="#60A5FA" />
                <circle cx="23" cy="10" r="3.2" fill="#A78BFA" />
                <circle cx="16" cy="23" r="3.5" fill="#34D399" />
                <path
                  d="M12 11.5L20 10.5M10.5 14L14.5 20M21.5 13L17.5 20"
                  stroke="#CBD5E1"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <div className="font-display font-extrabold text-lg leading-none tracking-tight text-[var(--text-primary)]">
                Context Atlas
              </div>
              <div className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:block mt-0.5">
                RAG · GraphRAG · Agentic Search · Context Engineering
              </div>
            </div>
          </a>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Larger Text Toggle */}
            <button
              onClick={() => setLargeText((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                largeText
                  ? 'bg-blue-600/12 text-blue-700 dark:text-blue-300 border-blue-500/35'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)]'
              }`}
              title="Toggle generous extra-large typography"
              aria-label="Toggle text size"
            >
              <Type className="w-3.5 h-3.5" />
              <span>{largeText ? 'A+' : 'A'}</span>
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              title="Switch light/dark theme"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* GitHub PR Link */}
            <a
              href="https://github.com/amilawjsr/context-atlas"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--text-primary)] text-[var(--bg-page)] text-xs font-mono font-bold hover:opacity-90"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub / PRs
            </a>

            {/* Mobile Chapter Drawer Button */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Open chapter navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Down Chapter Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-x-0 top-[67px] bottom-0 z-40 bg-[var(--bg-page)]/98 backdrop-blur-lg overflow-y-auto p-4 border-b border-[var(--border-color)]">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3 px-2">
            Jump to Visual Chapter
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CHAPTERS.map((ch) => {
              const Icon = ch.icon;
              const active = ch.id === activeId;
              return (
                <button
                  key={ch.id}
                  onClick={() => jumpTo(ch.id)}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-left cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)]'
                  }`}
                >
                  <span className="font-mono text-xs font-bold opacity-75">{ch.num}</span>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-bold">{ch.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* HERO SECTION — Visual First-Principles Canvas */}
      <section
        id="top"
        className="relative overflow-hidden border-b border-[var(--border-color)] blueprint-grid"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs font-mono font-bold text-[var(--accent-blue)] mb-5 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                INTERACTIVE VISUAL FIELD GUIDE · 10 LIVE LABS · 2020–2026 RESEARCH
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.08]">
                Every Failure Mode &amp; Optimization in{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600 dark:from-blue-400 dark:via-violet-400 dark:to-emerald-400">
                  RAG, GraphRAG &amp; Agentic Search
                </span>
              </h1>

              <p className="mt-5 text-lg sm:text-xl text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                Don’t read another vague RAG diagram. Manipulate live pipelines, watch anisotropic embedding cones fail under domain shift, break knowledge graphs with supernodes, trigger Context Rot, and architect real production retrieval stacks from first principles.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => jumpTo('pipeline')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-md transition-all cursor-pointer"
                >
                  Start Interactive Pipeline Lab
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => jumpTo('taxonomy')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[var(--bg-card)] hover:border-blue-500 border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-base transition-all cursor-pointer"
                >
                  Explore 23-Technique Taxonomy
                </button>
              </div>

              {/* Hero Telemetry Pills */}
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
                {[
                  { k: '7 Stages', v: 'Failure Cascade' },
                  { k: '23 Techniques', v: 'Full Taxonomy' },
                  { k: '6 Hard Limits', v: 'ACLs, CDC, p99' },
                  { k: '16 Papers', v: '2020–2026 Cited' },
                ].map((stat) => (
                  <div
                    key={stat.k}
                    className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]"
                  >
                    <div className="font-mono text-base font-extrabold text-[var(--text-primary)]">
                      {stat.k}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">{stat.v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 5 Cols: Animated Architectural Hero Visual */}
            <div className="lg:col-span-5">
              <div className="atlas-card p-5 bg-[var(--bg-card)]/95">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-[var(--text-muted)] mb-3">
                  <span>SYSTEM SIGNAL vs NOISE TOPOLOGY</span>
                  <span className="text-emerald-600 dark:text-emerald-400">LIVE MODEL</span>
                </div>

                <svg viewBox="0 0 500 326" className="w-full h-auto select-none">
                  {/* Animated Flow Channels */}
                  <path
                    d="M 164 69 C 192 69, 192 114, 218 114"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3"
                    className="animate-dash-flow"
                  />
                  <path
                    d="M 164 161 L 218 161"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="3"
                    className="animate-dash-flow"
                  />
                  <path
                    d="M 164 253 C 192 253, 192 208, 218 208"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3"
                    className="animate-dash-flow"
                  />

                  {/* Output Flow to LLM Context Window */}
                  <path
                    d="M 318 161 L 368 161"
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="4"
                    className="animate-dash-flow"
                  />

                  {/* Left Input Paradigms */}
                  {[
                    { y: 42, title: 'Dense + BM25', sub: 'Hybrid RRF / ColBERT', c: '#2563eb' },
                    { y: 134, title: 'GraphRAG / PPR', sub: 'Entities + Communities', c: '#7c3aed' },
                    { y: 226, title: 'Agentic Search', sub: 'ReAct / Grep / Tools', c: '#059669' },
                  ].map((box) => (
                    <g key={box.title}>
                      <rect
                        x="10"
                        y={box.y}
                        width="154"
                        height="54"
                        rx="12"
                        fill="var(--bg-subtle)"
                        stroke={box.c}
                        strokeWidth="2"
                      />
                      <text
                        x="87"
                        y={box.y + 24}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="12"
                        fontWeight="800"
                      >
                        {box.title}
                      </text>
                      <text
                        x="87"
                        y={box.y + 41}
                        textAnchor="middle"
                        fill="var(--text-muted)"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {box.sub}
                      </text>
                    </g>
                  ))}

                  {/* Center Noise Filter / Reranker Gate */}
                  <rect
                    x="218"
                    y="88"
                    width="100"
                    height="146"
                    rx="14"
                    fill="var(--bg-card)"
                    stroke="#d97706"
                    strokeWidth="2.5"
                  />
                  <text
                    x="268"
                    y="122"
                    textAnchor="middle"
                    fill="#d97706"
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    PRECISION
                  </text>
                  <text
                    x="268"
                    y="142"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="800"
                  >
                    Rerank &amp;
                  </text>
                  <text
                    x="268"
                    y="158"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="800"
                  >
                    ACL Gate
                  </text>
                  <rect x="230" y="178" width="76" height="22" rx="6" fill="rgba(220,38,38,0.14)" />
                  <text
                    x="268"
                    y="193"
                    textAnchor="middle"
                    fill="#dc2626"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    -67% NOISE
                  </text>

                  {/* Right LLM Context Engine */}
                  <rect
                    x="368"
                    y="70"
                    width="122"
                    height="182"
                    rx="14"
                    fill="var(--bg-subtle)"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                  />
                  <text
                    x="429"
                    y="102"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12.5"
                    fontWeight="800"
                  >
                    LLM Attention
                  </text>
                  {/* Mini U-Curve inside LLM box */}
                  <path
                    d="M 386 130 Q 429 182 472 130"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <text
                    x="429"
                    y="188"
                    textAnchor="middle"
                    fill="#ef4444"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    CONTEXT ROT RISK
                  </text>
                  <rect x="382" y="208" width="94" height="28" rx="8" fill="#059669" />
                  <text
                    x="429"
                    y="226"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    CITED ANSWER
                  </text>

                  {/* Bottom Fault Warning Strip */}
                  <text
                    x="250"
                    y="310"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="9.8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    P(ans) = P(parse)·P(chunk)·P(embed)·P(ret)·P(rerank)·P(attn)·P(gen)
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT + DESKTOP STICKY CHAPTER RAIL */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="xl:grid xl:grid-cols-12 xl:gap-10">
          {/* Desktop Sticky Sidebar Navigation */}
          <aside className="hidden xl:block xl:col-span-3 py-10">
            <div className="sticky top-24 space-y-1.5">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] px-3 mb-3">
                Atlas Chapters
              </div>
              {CHAPTERS.map((ch) => {
                const Icon = ch.icon;
                const active = ch.id === activeId;
                return (
                  <button
                    key={ch.id}
                    onClick={() => jumpTo(ch.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm font-bold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] font-medium'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold ${
                        active ? 'text-blue-100' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {ch.num}
                    </span>
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-sm truncate">{ch.title}</span>
                  </button>
                );
              })}

              <div className="mt-6 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                <div className="text-xs font-mono font-bold text-[var(--accent-blue)] uppercase mb-1">
                  Interactive Tip
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Every diagram in this Atlas is live. Drag sliders, break graphs, inject distractors, and replay agentic traces to build true systems intuition.
                </p>
              </div>
            </div>
          </aside>

          {/* Main 10-Chapter Interactive Field Guide */}
          <main className="xl:col-span-9 min-w-0">
            {/* Chapter 01 */}
            <SectionShell
              id="pipeline"
              chapter="Chapter 01 · End-to-End Physics"
              title="The 7-Stage RAG Pipeline & Compounding Failure Cascade"
              subtitle="RAG is not a single vector search—it is a 7-stage probabilistic chain. Every stage injects distortion, and errors multiply silently downstream."
              accent="blue"
              keyInsight="Seven stages each running at a seemingly solid 85% reliability produce only 0.85⁷ = 32.1% end-to-end accuracy. Optimizing your weakest bottleneck yields the highest exponential return."
            >
              <PipelineCascadeLab />
            </SectionShell>

            {/* Chapter 02 */}
            <SectionShell
              id="chunking"
              chapter="Chapter 02 · Ingestion & Segmentation"
              title="Chunking & Parsing Lab: How Documents Fracture"
              subtitle="Watch how identical source text breaks or survives across 6 real-world chunking strategies—from naive fixed cuts to Anthropic Contextual Retrieval and Jina Late Chunking."
              accent="violet"
              keyInsight="Chunking is irreversible lossy compression: once a pronoun ('It') or table column header is severed from its parent entity, no downstream embedding model or frontier LLM can reliably reconstruct it."
            >
              <ChunkingLab />
            </SectionShell>

            {/* Chapter 03 */}
            <SectionShell
              id="embeddings"
              chapter="Chapter 03 · Vector Geometry & Indexing"
              title="Embedding Latent Space, Anisotropy & Domain Shift"
              subtitle="Why cosine similarity scores of 0.82 can still mean completely wrong documents—and how training corpus mismatch, single-vector bottlenecks, and ANN quantization distort retrieval."
              accent="blue"
              keyInsight="Pre-trained transformer embeddings crowd inside a narrow anisotropic cone and warp on out-of-domain enterprise jargon. Combining lexical BM25 with Dense vectors (Hybrid RRF) or token-level ColBERT MaxSim fixes single-vector blindness."
            >
              <EmbeddingSpaceLab />
            </SectionShell>

            {/* Chapter 04 */}
            <SectionShell
              id="graphrag"
              chapter="Chapter 04 · Knowledge Graphs & Real Limits"
              title="GraphRAG Deep Dive: Leiden, HippoRAG, LightRAG & Failure Modes"
              subtitle="Knowledge graphs unlock multi-hop associative reasoning and corpus-wide sensemaking—but bring brutal real-world engineering ceilings. Inject each failure mode below to see why."
              accent="violet"
              keyInsight="GraphRAG shifts complexity from query-time search to index-time extraction, entity resolution, supernode pruning, and graph DB sharding. Never adopt a knowledge graph until Hybrid + Rerank + Agentic search proves insufficient."
            >
              <GraphRAGLab />
            </SectionShell>

            {/* Chapter 05 */}
            <SectionShell
              id="context-rot"
              chapter="Chapter 05 · Attention & Long Context"
              title="Context Windows, Lost in the Middle & Context Rot"
              subtitle="Why 1-million-token windows did NOT kill RAG. Explore the U-shaped attention recall trough, RULER effective context collapse, distractor interference, and KV-cache economics."
              accent="crimson"
              keyInsight="Chroma's 2025 Context Rot research proved all frontier LLMs degrade as input tokens grow—especially under low lexical overlap and semantic distractors. Modern RAG is an attention-protection filter."
            >
              <ContextRotLab />
            </SectionShell>

            {/* Chapter 06 */}
            <SectionShell
              id="agentic"
              chapter="Chapter 06 · Autonomous Retrieval Loops"
              title="Agentic Search & Self-Correcting RAG Simulator"
              subtitle="Replay real hard production queries across Static One-Shot RAG, CRAG, and Agentic Search (A-RAG / Grep + AST + Hybrid) to see how iterative tool loops achieve >93% recall—and where they fail."
              accent="emerald"
              keyInsight="Static pipelines assume one query can retrieve every answer. Agentic Search trades higher latency and token cost for test-time reasoning: planning, pivoting on bad hits, reading full files, and verifying contradictions."
            >
              <AgenticSearchLab />
            </SectionShell>

            {/* Chapter 07 */}
            <SectionShell
              id="taxonomy"
              chapter="Chapter 07 · Complete Landscape"
              title="The Complete 23-Technique RAG Taxonomy Map"
              subtitle="Explore every major retrieval paradigm used in research and enterprise production today—mapped by accuracy ceiling, engineering complexity, latency, cost, and fatal weakness."
              accent="blue"
              keyInsight="Over 80% of production value lives in the top-left High-ROI quadrant: Hybrid RRF + Cross-Encoder Reranking + Contextual Chunking + Targeted Agentic Fallback."
            >
              <TaxonomyExplorer />
            </SectionShell>

            {/* Chapter 08 */}
            <SectionShell
              id="engineering"
              chapter="Chapter 08 · AI Systems Engineering"
              title="SLMs in the RAG Stack & The 6 Hardest Dependencies"
              subtitle="Architect a cost-optimal SLM + Frontier model pipeline, then dissect the 6 brutal production systems barriers—ACLs, CDC freshness, dirty PDFs, p99 latency, eval drift, and prompt injection."
              accent="amber"
              keyInsight="Small Language Models (3B–8B) slash routing and reranking latency by 10x—but collapse on GraphRAG entity resolution and contradictory multi-doc synthesis. Meanwhile, document ACLs and CDC freshness kill more enterprise RAG projects than LLM quality ever does."
            >
              <SLMAndEngineeringLab />
            </SectionShell>

            {/* Chapter 09 */}
            <SectionShell
              id="capabilities"
              chapter="Chapter 09 · Architectural Honesty"
              title="What RAG Can & Cannot Do + Architecture Decision Engine"
              subtitle="Know the hard boundaries of retrieval before writing a single line of code, then dial in your real workload constraints to generate a clean target architecture."
              accent="emerald"
              keyInsight="RAG excels at fresh private facts with verifiable citations—and completely fails at exact SQL aggregations, universal negative proofs, or teaching new reasoning behaviors."
            >
              <CapabilitiesDecisionLab />
            </SectionShell>

            {/* Chapter 10 */}
            <SectionShell
              id="papers"
              chapter="Chapter 10 · Primary Literature"
              title="Landmark Research Paper Atlas (2020–2026)"
              subtitle="Every simulation and engineering principle in Context Atlas is grounded in peer-reviewed research and production technical reports. Filter and read the primary sources."
              accent="blue"
            >
              <ResearchPapersAtlas />
            </SectionShell>
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-card)] py-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
          <div>
            <strong className="text-[var(--text-primary)] font-display">Context Atlas</strong> · Open-Source Visual Engineering Guide to RAG, GraphRAG, Agentic Search &amp; Context Engineering.
          </div>
          <div className="flex items-center gap-4 font-mono text-xs">
            <a
              href="https://github.com/amilawjsr/context-atlas"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent-blue)] transition-colors"
            >
              GitHub Repository
            </a>
            <span>·</span>
            <a
              href="https://github.com/amilawjsr/context-atlas/pulls"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent-blue)] transition-colors"
            >
              Submit a PR
            </a>
            <span>·</span>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
