import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { PageId } from './UniverseCanvasMap';

interface FirstPrinciplesWalkthroughProps {
  onNavigate: (page: PageId) => void;
}

interface LessonStep {
  num: number;
  short: string;
  headline: string;
  plainEnglish: string;
  keyTakeaway: string;
}

const STEPS: LessonStep[] = [
  {
    num: 1,
    short: '1. The Problem',
    headline: 'An AI Brain Cannot Read Your Private Files',
    plainEnglish:
      'An LLM only knows what it memorized during training. Ask about your private 2026 company PDF and it either guesses or invents a fake number.',
    keyTakeaway: 'RAG turns a closed-book memory test into an open-book exam.',
  },
  {
    num: 2,
    short: '2. Slice PDF',
    headline: 'Slice Your Document Into Focused Chunks',
    plainEnglish:
      'Instead of dumping 400 pages into the prompt every time, we cut the PDF into small focused pieces covering one clear topic each.',
    keyTakeaway: 'Clean boundaries keep tables and pronouns attached to their meaning.',
  },
  {
    num: 3,
    short: '3. Map Meaning',
    headline: 'Turn Every Chunk Into Coordinates (Embeddings)',
    plainEnglish:
      'An embedding model turns text into a list of numbers (a vector). Chunks with similar meaning land close together on a giant meaning map.',
    keyTakeaway: 'Related ideas cluster near each other even when exact words differ.',
  },
  {
    num: 4,
    short: '4. Search Map',
    headline: 'Drop Your Question Onto the Map to Fetch Matches',
    plainEnglish:
      'When a user asks a question, we embed the question onto the exact same map and grab the closest chunks inside the search radius.',
    keyTakeaway: 'Fast search narrows 10 million documents down to the best 5 snippets.',
  },
  {
    num: 5,
    short: '5. Open-Book AI',
    headline: 'Hand Only the Best Snippets to the LLM',
    plainEnglish:
      'We attach those retrieved snippets as a clean reference card right next to the user question. Now the AI answers accurately with page citations.',
    keyTakeaway: 'Grounded answers stay fresh whenever your files change, with zero retraining.',
  },
  {
    num: 6,
    short: '6. Where It Breaks',
    headline: 'Why Simple RAG Fails in Real Engineering',
    plainEnglish:
      'In production, naive RAG breaks at 4 clear fault lines. Click any fault below to explore how modern AI systems (GraphRAG, Rerankers, Agentic Search) solve them.',
    keyTakeaway: 'Master every crack below using the interactive labs in Context Atlas.',
  },
];

export const FirstPrinciplesWalkthrough: React.FC<FirstPrinciplesWalkthroughProps> = ({
  onNavigate,
}) => {
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  useEffect(() => {
    if (!autoPlay) return;
    if (stepIdx >= STEPS.length - 1) {
      setAutoPlay(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIdx((s) => s + 1), 3200);
    return () => window.clearTimeout(timer);
  }, [autoPlay, stepIdx]);

  const step = STEPS[stepIdx];

  return (
    <div className="space-y-6">
      {/* Crisp Editorial Title Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 mb-3">
            Start Here (First Principles)
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.08]">
            I Have a Document. How Does RAG Work?
          </h1>
          <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)] max-w-3xl">
            Walk through all 6 steps interactively before diving into GraphRAG, Context Rot, and Agentic Search.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (!autoPlay && stepIdx === STEPS.length - 1) setStepIdx(0);
              setAutoPlay((v) => !v);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
          >
            {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            {autoPlay ? 'Pause Tour' : 'Play Animated Tour'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border-2 border-[var(--border-strong)] text-sm font-bold text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Compass className="w-4 h-4" />
            Open Full Map
          </button>
        </div>
      </div>

      {/* Interactive 6-Step Storyboard Card */}
      <div className="studio-card-bold overflow-hidden">
        {/* Step Selector Tabs */}
        <div className="p-3 sm:p-4 border-b-2 border-[var(--border-color)] bg-[var(--bg-subtle)]/70 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {STEPS.map((s, idx) => {
            const active = idx === stepIdx;
            const done = idx < stepIdx;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx(idx);
                }}
                className={`px-3 py-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 border-zinc-950 dark:border-white shadow-xs'
                    : done
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border-emerald-600/45'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-zinc-500'
                }`}
              >
                <span className="text-xs sm:text-sm font-bold truncate">{s.short}</span>
                {done && !active && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Main Animated Visual Stage + Plain-English Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 cols: Crisp White Gallery SVG Animation Stage */}
          <div className="lg:col-span-7 p-5 sm:p-7 studio-canvas border-b lg:border-b-0 lg:border-r border-[var(--border-color)] flex items-center justify-center min-h-[360px]">
            <motion.svg
              key={step.num}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              viewBox="0 0 640 350"
              className="w-full h-auto select-none"
              role="img"
              aria-label={step.headline}
            >
              {/* STEP 1: THE PROBLEM */}
              {step.num === 1 && (
                <g>
                  {/* Private PDF Outside the Wall */}
                  <rect x="26" y="88" width="166" height="170" rx="14" fill="var(--bg-card)" stroke="#09090b" strokeWidth="2.5" />
                  <rect x="44" y="106" width="84" height="22" rx="6" fill="#1d4ed8" />
                  <text x="86" y="121" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    2026 PDF
                  </text>
                  <text x="44" y="154" fill="var(--text-primary)" fontSize="14" fontWeight="700">
                    Policy_2026.pdf
                  </text>
                  <line x1="44" y1="172" x2="172" y2="172" stroke="var(--border-color)" strokeWidth="2" />
                  <text x="44" y="196" fill="var(--text-secondary)" fontSize="12" fontFamily="IBM Plex Mono, monospace">
                    Remote Stipend:
                  </text>
                  <text x="44" y="218" fill="#047857" fontSize="16" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    $2,400 / year
                  </text>
                  <text x="44" y="244" fill="var(--text-muted)" fontSize="11">
                    Private company file
                  </text>

                  {/* Brick Wall Barrier */}
                  <line x1="238" y1="48" x2="238" y2="300" stroke="#be123c" strokeWidth="3.5" strokeDasharray="8 6" />
                  <rect x="192" y="20" width="92" height="24" rx="6" fill="#be123c" />
                  <text x="238" y="36" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    NO ACCESS
                  </text>

                  {/* User Question Bubble */}
                  <rect x="284" y="42" width="328" height="58" rx="14" fill="var(--bg-card)" stroke="#09090b" strokeWidth="2" />
                  <text x="302" y="65" fill="var(--text-muted)" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    USER QUESTION
                  </text>
                  <text x="302" y="86" fill="var(--text-primary)" fontSize="14.5" fontWeight="700">
                    What is our 2026 remote stipend?
                  </text>

                  {/* Arrow down to LLM */}
                  <line x1="448" y1="102" x2="448" y2="146" stroke="#09090b" strokeWidth="2.5" className="animate-dash-flow" />

                  {/* Frozen LLM Box */}
                  <rect x="284" y="148" width="328" height="148" rx="16" fill="var(--bg-card)" stroke="#be123c" strokeWidth="2.5" />
                  <text x="304" y="178" fill="var(--text-primary)" fontSize="15" fontWeight="800">
                    LLM Frozen Memory (2024)
                  </text>
                  <rect x="304" y="194" width="288" height="44" rx="10" fill="rgba(190,18,60,0.10)" stroke="#be123c" />
                  <text x="320" y="221" fill="#be123c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Guess: Maybe $500? (WRONG!)
                  </text>
                  <text x="304" y="268" fill="var(--text-secondary)" fontSize="12">
                    Guesses from frozen training weights.
                  </text>
                </g>
              )}

              {/* STEP 2: SLICE PDF */}
              {step.num === 2 && (
                <g>
                  {/* Source PDF */}
                  <rect x="24" y="76" width="160" height="196" rx="14" fill="var(--bg-card)" stroke="#09090b" strokeWidth="2.5" />
                  <text x="104" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="14.5" fontWeight="800">
                    Policy_2026.pdf
                  </text>
                  <text x="104" y="136" textAnchor="middle" fill="var(--text-muted)" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                    400 Pages Raw
                  </text>
                  {[162, 184, 206, 228].map((y) => (
                    <rect key={y} x="44" y={y} width="120" height="10" rx="5" fill="var(--bg-subtle)" />
                  ))}

                  {/* Animated Slice Conduits */}
                  {[72, 144, 216, 288].map((ty, i) => (
                    <path
                      key={ty}
                      d={`M 186 174 C 245 174, 245 ${ty}, 312 ${ty}`}
                      fill="none"
                      stroke={i === 1 ? '#1d4ed8' : '#71717a'}
                      strokeWidth={i === 1 ? 3.5 : 2}
                      className="animate-dash-flow"
                    />
                  ))}

                  {/* 4 Clean Chunks */}
                  {[
                    { y: 42, id: 'C1', title: 'Travel Policy', sub: 'Flights and hotels', c: '#52525b' },
                    { y: 114, id: 'C2', title: 'Remote Stipend', sub: '$2,400/yr home office', c: '#1d4ed8' },
                    { y: 186, id: 'C3', title: 'Security Rules', sub: 'Hardware keys required', c: '#6d28d9' },
                    { y: 258, id: 'C4', title: 'Paid Time Off', sub: '25 days annual leave', c: '#047857' },
                  ].map((ch) => (
                    <g key={ch.id}>
                      <rect
                        x="314"
                        y={ch.y}
                        width="296"
                        height="58"
                        rx="12"
                        fill="var(--bg-card)"
                        stroke={ch.c}
                        strokeWidth={ch.id === 'C2' ? 3 : 2}
                      />
                      <rect x="328" y={ch.y + 15} width="38" height="28" rx="7" fill={ch.c} />
                      <text x="347" y={ch.y + 33} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                        {ch.id}
                      </text>
                      <text x="380" y={ch.y + 27} fill="var(--text-primary)" fontSize="14" fontWeight="800">
                        {ch.title}
                      </text>
                      <text x="380" y={ch.y + 46} fill="var(--text-secondary)" fontSize="12" fontFamily="IBM Plex Mono, monospace">
                        {ch.sub}
                      </text>
                    </g>
                  ))}
                </g>
              )}

              {/* STEP 3: EMBEDDINGS MEANING MAP */}
              {step.num === 3 && (
                <g>
                  <rect x="28" y="24" width="584" height="300" rx="16" fill="var(--bg-card)" stroke="#09090b" strokeWidth="2" />
                  <text x="48" y="52" fill="var(--text-muted)" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    2D MEANING MAP (VECTOR DATABASE)
                  </text>

                  {/* Axes */}
                  <line x1="68" y1="290" x2="584" y2="290" stroke="var(--border-color)" strokeWidth="2" />
                  <line x1="68" y1="74" x2="68" y2="290" stroke="var(--border-color)" strokeWidth="2" />

                  {/* Cluster Circles */}
                  <circle cx="445" cy="138" r="76" fill="rgba(29,78,216,0.08)" stroke="#1d4ed8" strokeDasharray="5 4" />
                  <text x="445" y="80" textAnchor="middle" fill="#1d4ed8" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    BENEFITS &amp; PAY CLUSTER
                  </text>

                  <circle cx="195" cy="222" r="64" fill="rgba(109,40,217,0.08)" stroke="#6d28d9" strokeDasharray="5 4" />
                  <text x="195" y="174" textAnchor="middle" fill="#6d28d9" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    IT SECURITY CLUSTER
                  </text>

                  {/* Plotted Chunk Points */}
                  {[
                    { x: 422, y: 128, tag: 'C2', label: 'Remote $2,400 [0.82, 0.41]', c: '#1d4ed8' },
                    { x: 472, y: 168, tag: 'C4', label: 'PTO 25 days [0.78, 0.36]', c: '#047857' },
                    { x: 356, y: 236, tag: 'C1', label: 'Travel [0.51, 0.22]', c: '#52525b' },
                    { x: 192, y: 226, tag: 'C3', label: 'Security [0.14, 0.89]', c: '#6d28d9' },
                  ].map((pt) => (
                    <g key={pt.tag}>
                      <circle cx={pt.x} cy={pt.y} r="13" fill={pt.c} />
                      <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                        {pt.tag}
                      </text>
                      <text x={pt.x} y={pt.y + 28} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                        {pt.label}
                      </text>
                    </g>
                  ))}
                </g>
              )}

              {/* STEP 4: RETRIEVAL SEARCH RADAR */}
              {step.num === 4 && (
                <g>
                  <rect x="28" y="24" width="584" height="300" rx="16" fill="var(--bg-card)" stroke="#09090b" strokeWidth="2" />
                  <text x="48" y="52" fill="var(--text-muted)" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    NEAREST NEIGHBOR SEARCH (TOP-K RETRIEVAL)
                  </text>

                  {/* Radar Rings Around Query */}
                  <circle cx="408" cy="146" r="88" fill="rgba(29,78,216,0.08)" stroke="#1d4ed8" strokeWidth="2" className="animate-pulse-ring" />
                  <circle cx="408" cy="146" r="64" fill="rgba(29,78,216,0.10)" stroke="#1d4ed8" strokeWidth="2" strokeDasharray="5 4" />

                  {/* Connection Beam to Closest Match C2 */}
                  <line x1="408" y1="146" x2="454" y2="124" stroke="#047857" strokeWidth="3.5" className="animate-dash-flow" />

                  {/* Query Star */}
                  <circle cx="408" cy="146" r="16" fill="#09090b" stroke="#ffffff" strokeWidth="3" />
                  <text x="408" y="150" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    Q
                  </text>
                  <rect x="220" y="72" width="232" height="30" rx="8" fill="#09090b" />
                  <text x="336" y="91" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Q: 2026 remote stipend?
                  </text>

                  {/* Matched Chunk C2 */}
                  <circle cx="464" cy="120" r="15" fill="#047857" />
                  <text x="464" y="124" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    C2
                  </text>
                  <rect x="488" y="102" width="110" height="36" rx="8" fill="#047857" />
                  <text x="543" y="118" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    MATCH #1
                  </text>
                  <text x="543" y="132" textAnchor="middle" fill="#d1fae5" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    $2,400/yr
                  </text>

                  {/* Unmatched distant chunks */}
                  <circle cx="152" cy="236" r="12" fill="#a1a1aa" />
                  <text x="152" y="240" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C3</text>
                  <text x="152" y="264" textAnchor="middle" fill="var(--text-muted)" fontSize="11">Too far (Skipped)</text>

                  <circle cx="290" cy="256" r="12" fill="#a1a1aa" />
                  <text x="290" y="260" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C1</text>
                </g>
              )}

              {/* STEP 5: OPEN BOOK AUGMENTED GENERATION */}
              {step.num === 5 && (
                <g>
                  {/* Open Book Prompt Card */}
                  <rect x="24" y="48" width="268" height="248" rx="16" fill="var(--bg-card)" stroke="#09090b" strokeWidth="2.5" />
                  <rect x="40" y="64" width="166" height="24" rx="6" fill="#09090b" />
                  <text x="123" y="80" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    OPEN-BOOK PROMPT
                  </text>

                  <rect x="40" y="102" width="236" height="84" rx="10" fill="rgba(4,120,87,0.10)" stroke="#047857" strokeWidth="1.5" />
                  <text x="52" y="122" fill="#047857" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    ATTACHED FACT (CHUNK C2)
                  </text>
                  <text x="52" y="144" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">
                    2026 Remote Stipend: $2,400/yr
                  </text>
                  <text x="52" y="166" fill="var(--text-secondary)" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                    Source: Policy_2026.pdf p.4
                  </text>

                  <rect x="40" y="202" width="236" height="72" rx="10" fill="var(--bg-subtle)" stroke="var(--border-color)" />
                  <text x="52" y="224" fill="var(--text-muted)" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    USER QUESTION
                  </text>
                  <text x="52" y="248" fill="var(--text-primary)" fontSize="13" fontWeight="700">
                    What is our 2026 stipend?
                  </text>

                  {/* Flow Arrow */}
                  <line x1="296" y1="172" x2="352" y2="172" stroke="#047857" strokeWidth="4" className="animate-dash-flow" />

                  {/* Verified Output Box */}
                  <rect x="356" y="74" width="260" height="196" rx="16" fill="var(--bg-card)" stroke="#047857" strokeWidth="3" />
                  <rect x="374" y="92" width="154" height="24" rx="6" fill="#047857" />
                  <text x="451" y="108" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    VERIFIED ANSWER
                  </text>
                  <text x="374" y="148" fill="var(--text-primary)" fontSize="16" fontWeight="800">
                    Your 2026 stipend is
                  </text>
                  <text x="374" y="176" fill="#047857" fontSize="22" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    $2,400 per year.
                  </text>
                  <rect x="374" y="204" width="222" height="36" rx="8" fill="var(--bg-subtle)" />
                  <text x="485" y="226" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Cited: Policy_2026.pdf (Page 4)
                  </text>
                </g>
              )}

              {/* STEP 6: WHERE REAL RAG BREAKS (CLICKABLE ROADMAP) */}
              {step.num === 6 && (
                <g>
                  <text x="320" y="32" textAnchor="middle" fill="var(--text-muted)" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    CLICK ANY FAULT LINE TO ENTER ITS ENGINEERING STUDIO
                  </text>
                  {[
                    {
                      x: 24,
                      y: 54,
                      tag: 'CRACK 01',
                      title: 'Chunks Break Context',
                      sub: 'Tables & pronouns tear apart',
                      c: '#6d28d9',
                      target: 'chunking' as PageId,
                    },
                    {
                      x: 332,
                      y: 54,
                      tag: 'CRACK 02',
                      title: 'Embeddings Drift',
                      sub: 'Anisotropy & domain jargon',
                      c: '#1d4ed8',
                      target: 'embeddings' as PageId,
                    },
                    {
                      x: 24,
                      y: 196,
                      tag: 'CRACK 03',
                      title: 'Multi-Hop Links Miss',
                      sub: 'Why GraphRAG & Agents exist',
                      c: '#047857',
                      target: 'graphrag' as PageId,
                    },
                    {
                      x: 332,
                      y: 196,
                      tag: 'CRACK 04',
                      title: 'Context Rot & Attention',
                      sub: 'Too many chunks hurt recall',
                      c: '#be123c',
                      target: 'context-rot' as PageId,
                    },
                  ].map((card) => (
                    <g
                      key={card.tag}
                      onClick={() => onNavigate(card.target)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={card.x}
                        y={card.y}
                        width="284"
                        height="122"
                        rx="16"
                        fill="var(--bg-card)"
                        stroke={card.c}
                        strokeWidth="2.5"
                      />
                      <rect x={card.x + 16} y={card.y + 16} width="78" height="22" rx="6" fill={card.c} />
                      <text x={card.x + 55} y={card.y + 31} textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                        {card.tag}
                      </text>
                      <text x={card.x + 16} y={card.y + 66} fill="var(--text-primary)" fontSize="16" fontWeight="800">
                        {card.title}
                      </text>
                      <text x={card.x + 16} y={card.y + 88} fill="var(--text-secondary)" fontSize="12.5">
                        {card.sub}
                      </text>
                      <text x={card.x + 16} y={card.y + 110} fill={card.c} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        Open Interactive Studio →
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </motion.svg>
          </div>

          {/* Right 5 cols: Crystal-Clear Explanation & Next Step CTA */}
          <div className="lg:col-span-5 p-6 sm:p-7 bg-[var(--bg-card)] flex flex-col justify-between gap-6">
            <motion.div
              key={`copy-${step.num}`}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-blue)]">
                Step 0{step.num} of 06
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-tight">
                {step.headline}
              </h2>
              <p className="text-base sm:text-[17px] text-[var(--text-secondary)] leading-relaxed">
                {step.plainEnglish}
              </p>

              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border-l-4 border-l-zinc-950 dark:border-l-white">
                <div className="text-[11px] font-mono font-bold uppercase text-[var(--text-muted)] mb-1">
                  Core Rule
                </div>
                <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  {step.keyTakeaway}
                </p>
              </div>
            </motion.div>

            {/* Step Action Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx((s) => Math.max(0, s - 1));
                }}
                disabled={stepIdx === 0}
                className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-sm font-bold text-[var(--text-primary)] disabled:opacity-35 cursor-pointer hover:bg-[var(--bg-subtle)]"
              >
                ← Back
              </button>

              {stepIdx < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setStepIdx((s) => s + 1);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-bold cursor-pointer hover:opacity-90"
                >
                  Next: {STEPS[stepIdx + 1].short}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStepIdx(0)}
                    className="p-2.5 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] cursor-pointer"
                    title="Replay from Step 1"
                    aria-label="Replay walkthrough"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('overview')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer"
                  >
                    Explore Universe Map
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
