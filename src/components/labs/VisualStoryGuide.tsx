import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Flame,
  Map,
  Network,
  Scissors,
  Sparkles,
} from 'lucide-react';
import type { PageId } from './ReactFlowAtlasMap';

interface VisualStoryGuideProps {
  onNavigate: (page: PageId) => void;
}

const CHAPTERS = [
  { id: 0, label: '1. Why RAG?' },
  { id: 1, label: '2. Index Cards' },
  { id: 2, label: '3. Meaning Map' },
  { id: 3, label: '4. Brain Fog' },
  { id: 4, label: '5. Graph & Agents' },
  { id: 5, label: '6. Next Labs' },
];

export const VisualStoryGuide: React.FC<VisualStoryGuideProps> = ({ onNavigate }) => {
  const [chapter, setChapter] = useState<number>(0);

  // One single clean interactive state per chapter
  const [ch1OpenBook, setCh1OpenBook] = useState<boolean>(false);
  const [ch2BrokenCut, setCh2BrokenCut] = useState<boolean>(false);
  const [ch3Closet, setCh3Closet] = useState<boolean>(false);
  const [ch4Cards, setCh4Cards] = useState<number>(4);
  const [ch5Mode, setCh5Mode] = useState<'vector' | 'graph' | 'agent'>('graph');

  const ch4Foggy = ch4Cards >= 10;

  return (
    <div className="max-w-[960px] mx-auto space-y-6">
      {/* Calm Chapter Progress Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {CHAPTERS.map((c) => {
          const active = c.id === chapter;
          const done = c.id < chapter;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setChapter(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                  : done
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Main Single-Idea Visual Story Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={chapter}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="studio-card-bold overflow-hidden"
        >
          {/* CHAPTER 1: CLOSED BOOK VS OPEN BOOK */}
          {chapter === 0 && (
            <div>
              <div className="px-6 pt-7 pb-4 text-center max-w-2xl mx-auto">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
                  Analogy 01: The Open-Book Exam
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
                  Why Does AI Need RAG?
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  An AI only knows what it studied before today. Give it an open book and it stops guessing.
                </p>
              </div>

              {/* Clean Animated Visual Stage */}
              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 280" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  {/* Your Private File */}
                  <rect x="28" y="64" width="176" height="156" rx="20" fill="var(--bg-card)" stroke="var(--text-primary)" strokeWidth="2.4" />
                  <rect x="48" y="84" width="84" height="22" rx="11" fill="#2563eb" />
                  <text x="90" y="99" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    YOUR FILE
                  </text>
                  <text x="48" y="132" fill="var(--text-primary)" fontSize="15" fontWeight="800">
                    Policy 2026
                  </text>
                  <rect x="48" y="148" width="136" height="44" rx="12" fill="rgba(5,150,105,0.12)" />
                  <text x="116" y="175" textAnchor="middle" fill="#059669" fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    $2,400 / yr
                  </text>

                  {/* Bridge or Locked Wall */}
                  {ch1OpenBook ? (
                    <g>
                      <path d="M 206 142 L 320 142" fill="none" stroke="#059669" strokeWidth="4.5" className="animate-dash-flow" />
                      <circle r="6" fill="#059669">
                        <animateMotion dur="1.4s" repeatCount="indefinite" path="M 206 142 L 320 142" />
                      </circle>
                      <rect x="216" y="94" width="96" height="26" rx="13" fill="#059669" />
                      <text x="264" y="111" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        OPEN BOOK
                      </text>
                    </g>
                  ) : (
                    <g>
                      <line x1="264" y1="48" x2="264" y2="236" stroke="#e11d48" strokeWidth="4" strokeDasharray="8 6" />
                      <rect x="210" y="20" width="108" height="24" rx="12" fill="#e11d48" />
                      <text x="264" y="36" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        CLOSED BOOK
                      </text>
                    </g>
                  )}

                  {/* AI Brain Circle */}
                  <circle
                    cx="390"
                    cy="142"
                    r="66"
                    fill="var(--bg-card)"
                    stroke={ch1OpenBook ? '#059669' : '#e11d48'}
                    strokeWidth="3"
                  />
                  <text x="390" y="136" textAnchor="middle" fill="var(--text-primary)" fontSize="17" fontWeight="800">
                    AI Brain
                  </text>
                  <text x="390" y="158" textAnchor="middle" fill="var(--text-muted)" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                    {ch1OpenBook ? 'Reads Page 4' : 'Old Memory Only'}
                  </text>

                  {/* Arrow to Answer */}
                  <path d="M 458 142 L 522 142" fill="none" stroke={ch1OpenBook ? '#059669' : '#e11d48'} strokeWidth="4" className="animate-dash-flow" />

                  {/* Answer Bubble */}
                  <rect
                    x="526"
                    y="76"
                    width="206"
                    height="132"
                    rx="20"
                    fill="var(--bg-card)"
                    stroke={ch1OpenBook ? '#059669' : '#e11d48'}
                    strokeWidth="2.8"
                  />
                  <rect x="546" y="96" width="118" height="22" rx="11" fill={ch1OpenBook ? '#059669' : '#e11d48'} />
                  <text x="605" y="111" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    {ch1OpenBook ? 'EXACT FACT' : 'FAKE GUESS'}
                  </text>
                  <text x="546" y="152" fill="var(--text-primary)" fontSize="18" fontWeight="800">
                    {ch1OpenBook ? '$2,400 per year' : 'Maybe $500?'}
                  </text>
                  <text x="546" y="178" fill="var(--text-muted)" fontSize="12" fontFamily="JetBrains Mono, monospace">
                    {ch1OpenBook ? 'Cited: Page 4' : 'Hallucinated!'}
                  </text>
                </svg>
              </div>

              {/* Single Big Tactile Control */}
              <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
                <button
                  type="button"
                  onClick={() => setCh1OpenBook((v) => !v)}
                  className={`w-full sm:w-auto px-6 py-3 rounded-full font-bold text-sm sm:text-base cursor-pointer transition-all shadow-xs ${
                    ch1OpenBook
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {ch1OpenBook ? 'Switch Back to Closed Book' : 'Hand Your File to the AI (Turn On RAG)'}
                </button>
                <button
                  type="button"
                  onClick={() => setChapter(1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                >
                  Next: Index Cards <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* CHAPTER 2: INDEX CARDS (CHUNKING) */}
          {chapter === 1 && (
            <div>
              <div className="px-6 pt-7 pb-4 text-center max-w-2xl mx-auto">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">
                  Analogy 02: Cutting a Cookbook Into Recipe Cards
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
                  Slice Documents Without Breaking Meaning
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  We cut long files into small cards (chunks). Slice blindly and the answer splits from its subject.
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 280" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  {/* Thick Book */}
                  <rect x="28" y="54" width="164" height="172" rx="18" fill="var(--bg-card)" stroke="var(--text-primary)" strokeWidth="2.4" />
                  <text x="110" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontWeight="800">
                    400-Page PDF
                  </text>
                  <text x="110" y="128" textAnchor="middle" fill="var(--text-muted)" fontSize="12" fontFamily="JetBrains Mono, monospace">
                    Too huge to dump
                  </text>
                  {[150, 170, 190].map((y) => (
                    <rect key={y} x="50" y={y} width="120" height="9" rx="4.5" fill="var(--bg-subtle)" />
                  ))}

                  {/* Animated Cut Lines */}
                  {[82, 196].map((ty) => (
                    <path
                      key={ty}
                      d={`M 194 140 C 260 140, 260 ${ty}, 322 ${ty}`}
                      fill="none"
                      stroke={ch2BrokenCut ? '#e11d48' : '#7c3aed'}
                      strokeWidth="3.5"
                      className="animate-dash-flow"
                    />
                  ))}

                  {/* Resulting Cards */}
                  {ch2BrokenCut ? (
                    <g>
                      <rect x="316" y="42" width="424" height="84" rx="16" fill="var(--bg-card)" stroke="#e11d48" strokeWidth="2.6" strokeDasharray="6 4" />
                      <text x="336" y="72" fill="#e11d48" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        CARD 1 (CUT MID-SENTENCE!)
                      </text>
                      <text x="336" y="102" fill="var(--text-primary)" fontSize="13.5" fontWeight="700">
                        Helix Cloud 2026 stipend is listed below...
                      </text>

                      <rect x="316" y="152" width="424" height="84" rx="16" fill="var(--bg-card)" stroke="#e11d48" strokeWidth="2.6" strokeDasharray="6 4" />
                      <text x="336" y="182" fill="#e11d48" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        CARD 2 (ORPHANED NUMBER!)
                      </text>
                      <text x="336" y="212" fill="var(--text-primary)" fontSize="13.5" fontWeight="700">
                        ...It is $2,400/yr. (Who is It? Nobody knows!)
                      </text>
                    </g>
                  ) : (
                    <g>
                      <rect x="316" y="42" width="424" height="84" rx="16" fill="var(--bg-card)" stroke="#059669" strokeWidth="2.6" />
                      <text x="336" y="72" fill="#059669" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        CLEAN CARD 1 (COMPLETE FACT)
                      </text>
                      <text x="336" y="102" fill="var(--text-primary)" fontSize="13.5" fontWeight="700">
                        [Helix Cloud 2026] Remote stipend is $2,400/yr.
                      </text>

                      <rect x="316" y="152" width="424" height="84" rx="16" fill="var(--bg-card)" stroke="#7c3aed" strokeWidth="2.2" />
                      <text x="336" y="182" fill="#7c3aed" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        CLEAN CARD 2 (COMPLETE FACT)
                      </text>
                      <text x="336" y="212" fill="var(--text-primary)" fontSize="13.5" fontWeight="700">
                        [Helix Cloud 2026] Hardware keys required for VPN.
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
                <button
                  type="button"
                  onClick={() => setCh2BrokenCut((v) => !v)}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm sm:text-base cursor-pointer transition-all ${
                    ch2BrokenCut
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-rose-600 hover:bg-rose-700 text-white'
                  }`}
                >
                  <Scissors className="w-4 h-4" />
                  {ch2BrokenCut ? 'Heal With Clean Contextual Cards' : 'Try Blind Fixed-Size Cut (Watch It Break)'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChapter(0)}
                    className="p-3 rounded-full bg-[var(--bg-subtle)] cursor-pointer"
                    aria-label="Previous chapter"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapter(2)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                  >
                    Next: Meaning Map <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER 3: SUPERMARKET OF MEANING (EMBEDDINGS & ANISOTROPY) */}
          {chapter === 2 && (
            <div>
              <div className="px-6 pt-7 pb-4 text-center max-w-2xl mx-auto">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                  Analogy 03: The Supermarket vs The Broom Closet
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
                  How AI Searches by Meaning, Not Just Keywords
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  Embeddings group similar ideas like supermarket aisles. Real AI spaces crowd into a narrow closet!
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 290" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  <circle cx="380" cy="148" r="122" fill="var(--bg-card)" stroke="var(--border-color)" strokeWidth="2" />

                  {ch3Closet ? (
                    <g>
                      {/* Narrow Anisotropic Broom Closet Cone */}
                      <path
                        d="M 380 148 L 478 72 A 122 122 0 0 1 498 178 Z"
                        fill="rgba(225,29,72,0.14)"
                        stroke="#e11d48"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                      />
                      <text x="518" y="62" fill="#e11d48" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        BROOM CLOSET (ANISOTROPY)
                      </text>
                      <line x1="480" y1="116" x2="512" y2="116" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 3" />
                      <circle cx="468" cy="116" r="11" fill="#2563eb" />
                      <text x="518" y="120" fill="#2563eb" fontSize="12.5" fontWeight="800">Question</text>

                      <line x1="472" y1="146" x2="512" y2="146" stroke="#e11d48" strokeWidth="1.5" strokeDasharray="3 3" />
                      <circle cx="462" cy="146" r="9.5" fill="#e11d48" />
                      <text x="518" y="150" fill="#e11d48" fontSize="12" fontWeight="700">Unrelated Soap (84%!)</text>

                      <line x1="452" y1="176" x2="512" y2="176" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />
                      <circle cx="442" cy="176" r="9.5" fill="#059669" />
                      <text x="518" y="180" fill="#059669" fontSize="12" fontWeight="700">True Stipend (83%)</text>
                    </g>
                  ) : (
                    <g>
                      {/* Clean Supermarket Aisles */}
                      <circle cx="452" cy="104" r="48" fill="rgba(37,99,235,0.10)" stroke="#2563eb" strokeDasharray="5 4" />
                      <text x="452" y="44" textAnchor="middle" fill="#2563eb" fontSize="11.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        OFFICE PAY AISLE
                      </text>
                      <circle cx="436" cy="104" r="13" fill="#2563eb" />
                      <text x="436" y="108" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">Q</text>
                      <circle cx="472" cy="110" r="11" fill="#059669" />
                      <text x="536" y="114" fill="#059669" fontSize="12.5" fontWeight="800">Stipend (94%)</text>

                      <circle cx="305" cy="196" r="36" fill="var(--bg-subtle)" stroke="var(--border-color)" />
                      <text x="210" y="200" fill="var(--text-muted)" fontSize="12" fontWeight="700">Unrelated Soap (12%)</text>
                    </g>
                  )}

                  <circle cx="380" cy="148" r="5" fill="var(--text-primary)" />
                </svg>
              </div>

              <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
                <button
                  type="button"
                  onClick={() => setCh3Closet((v) => !v)}
                  className={`w-full sm:w-auto px-6 py-3 rounded-full font-bold text-sm sm:text-base cursor-pointer transition-all ${
                    ch3Closet
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-rose-600 hover:bg-rose-700 text-white'
                  }`}
                >
                  {ch3Closet ? 'Back to Clean Supermarket Aisles' : 'See Real-World Trap: Broom Closet Crowding'}
                </button>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setChapter(1)} className="p-3 rounded-full bg-[var(--bg-subtle)] cursor-pointer" aria-label="Previous chapter">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapter(3)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                  >
                    Next: Brain Fog <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER 4: CONTEXT ROT (BRAIN FOG IN THE MIDDLE) */}
          {chapter === 3 && (
            <div>
              <div className="px-6 pt-7 pb-4 text-center max-w-2xl mx-auto">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-2">
                  Analogy 04: 3 Index Cards vs 18 Shouting Decoys
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
                  More Context Actually Hurts AI Attention
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  Slide the card count below. Watch the gold answer fade into middle-of-prompt fog (Context Rot).
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)] space-y-6">
                {/* Visual Attention Cards Row */}
                <div className="max-w-[700px] mx-auto">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold mb-3">
                    <span className="text-[var(--text-muted)]">CARDS HANDED TO AI: {ch4Cards}</span>
                    <span className={ch4Foggy ? 'text-rose-600' : 'text-emerald-600'}>
                      {ch4Foggy ? 'ATTENTION FOGGY (46% RECALL)' : 'LASER FOCUS (94% RECALL)'}
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-2 flex-wrap py-4 px-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                    {Array.from({ length: ch4Cards }).map((_, idx) => {
                      const isMiddleGold = idx === Math.floor(ch4Cards / 2);
                      return (
                        <div
                          key={idx}
                          className={`h-14 sm:h-16 rounded-xl flex items-center justify-center font-mono text-xs font-extrabold transition-all duration-200 ${
                            isMiddleGold
                              ? ch4Foggy
                                ? 'w-14 bg-emerald-500/35 text-emerald-800 dark:text-emerald-200 border-2 border-dashed border-emerald-600'
                                : 'w-20 bg-emerald-600 text-white shadow-md scale-105'
                              : 'w-8 sm:w-9 bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/35'
                          }`}
                        >
                          {isMiddleGold ? 'GOLD' : idx + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Single Clean Slider */}
                <div className="max-w-[440px] mx-auto">
                  <input
                    type="range"
                    min={3}
                    max={18}
                    value={ch4Cards}
                    onChange={(e) => setCh4Cards(Number(e.target.value))}
                    className="studio-slider"
                    aria-label="Number of cards handed to AI"
                  />
                  <div className="flex justify-between text-xs font-mono font-bold text-[var(--text-muted)] mt-2">
                    <span>3 Reranked Cards (Sharp)</span>
                    <span>18 Raw Cards (Context Rot)</span>
                  </div>
                </div>
              </div>

              <div className="p-6 flex items-center justify-between gap-4 bg-[var(--bg-card)]">
                <button type="button" onClick={() => setChapter(2)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--bg-subtle)] text-sm font-bold cursor-pointer">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setChapter(4)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                >
                  Next: Graph &amp; Agents <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* CHAPTER 5: DETECTIVE RED-STRING BOARD (GRAPHRAG & AGENTIC) */}
          {chapter === 4 && (
            <div>
              <div className="px-6 pt-7 pb-4 text-center max-w-2xl mx-auto">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                  Analogy 05: The Detective's Red-String Board
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
                  When One Answer Hides Across 3 Separate Files
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  Simple search stops at File 1. GraphRAG follows connected strings, and Agents search in loops.
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 272" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  {/* Connecting Red Strings */}
                  <line
                    x1="196"
                    y1="120"
                    x2="306"
                    y2="120"
                    stroke={ch5Mode === 'vector' ? 'var(--border-color)' : ch5Mode === 'graph' ? '#7c3aed' : '#059669'}
                    strokeWidth={ch5Mode === 'vector' ? 2 : 4}
                    strokeDasharray={ch5Mode === 'vector' ? '6 6' : undefined}
                    className={ch5Mode === 'vector' ? '' : 'animate-dash-flow'}
                  />
                  <line
                    x1="454"
                    y1="120"
                    x2="564"
                    y2="120"
                    stroke={ch5Mode === 'vector' ? 'var(--border-color)' : ch5Mode === 'graph' ? '#7c3aed' : '#059669'}
                    strokeWidth={ch5Mode === 'vector' ? 2 : 4}
                    strokeDasharray={ch5Mode === 'vector' ? '6 6' : undefined}
                    className={ch5Mode === 'vector' ? '' : 'animate-dash-flow'}
                  />

                  {/* Agentic Return Check Arc */}
                  {ch5Mode === 'agent' && (
                    <path
                      d="M 640 166 C 640 218, 120 218, 120 166"
                      fill="none"
                      stroke="#059669"
                      strokeWidth="3.5"
                      className="animate-dash-flow"
                    />
                  )}

                  {/* 3 Pinned Clue Cards */}
                  {[
                    { x: 44, tag: 'FILE 1', title: 'Project Atlas', hit: true, c: '#2563eb' },
                    { x: 306, tag: 'FILE 2', title: 'Chip Supplier', hit: ch5Mode !== 'vector', c: '#7c3aed' },
                    { x: 564, tag: 'FILE 3', title: 'EU Ban Rule', hit: ch5Mode !== 'vector', c: '#059669' },
                  ].map((pin) => (
                    <g key={pin.tag} opacity={pin.hit ? 1 : 0.35}>
                      <rect x={pin.x} y="74" width="152" height="92" rx="18" fill="var(--bg-card)" stroke={pin.hit ? pin.c : 'var(--border-color)'} strokeWidth="3" />
                      <circle cx={pin.x + 76} cy="74" r="7" fill={pin.hit ? '#e11d48' : '#9ca3af'} />
                      <text x={pin.x + 76} y="108" textAnchor="middle" fill={pin.c} fontSize="11" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                        {pin.tag}
                      </text>
                      <text x={pin.x + 76} y="136" textAnchor="middle" fill="var(--text-primary)" fontSize="15.5" fontWeight="800">
                        {pin.title}
                      </text>
                    </g>
                  ))}

                  <text x="380" y="252" textAnchor="middle" fill="var(--text-muted)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {ch5Mode === 'vector'
                      ? 'VECTOR SEARCH STOPS AT FILE 1 (MISSES THE BAN!)'
                      : ch5Mode === 'graph'
                      ? 'GRAPHRAG FOLLOWS ENTITY LINKS ACROSS ALL 3 FILES'
                      : 'AGENTIC DETECTIVE SEARCHES, READS & DOUBLE-CHECKS IN LOOPS'}
                  </text>
                </svg>
              </div>

              <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
                <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                  {[
                    { id: 'vector' as const, label: 'Vector Only' },
                    { id: 'graph' as const, label: 'GraphRAG' },
                    { id: 'agent' as const, label: 'Agentic Detective' },
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setCh5Mode(b.id)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-all ${
                        ch5Mode === b.id
                          ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setChapter(3)} className="p-3 rounded-full bg-[var(--bg-subtle)] cursor-pointer" aria-label="Previous chapter">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapter(5)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                  >
                    See All Deep Labs <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER 6: VISUAL LAUNCHPAD INTO DEEP ENGINEERING */}
          {chapter === 5 && (
            <div className="p-6 sm:p-10 space-y-6">
              <div className="text-center max-w-xl mx-auto">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold mb-3">
                  <CheckCircle2 className="w-3.5 h-3.5" /> FIRST PRINCIPLES COMPLETE
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Ready to Go Deeper?
                </h1>
                <p className="mt-2 text-base text-[var(--text-secondary)]">
                  Pick any interactive visual lab below to test real failure modes, graphs, and tradeoffs.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    page: 'overview' as PageId,
                    icon: Map,
                    color: 'bg-blue-600',
                    title: 'Live Pipeline Map',
                    desc: 'Animate a query across all 5 architectural stages.',
                  },
                  {
                    page: 'graphrag' as PageId,
                    icon: Network,
                    color: 'bg-violet-600',
                    title: 'Break GraphRAG Lab',
                    desc: 'Trigger Entity Splits, Supernodes & Cypher Drift.',
                  },
                  {
                    page: 'context-rot' as PageId,
                    icon: Brain,
                    color: 'bg-rose-600',
                    title: 'Context Rot Simulator',
                    desc: 'Test 4K to 1M tokens and the U-shaped attention dip.',
                  },
                  {
                    page: 'compare' as PageId,
                    icon: Flame,
                    color: 'bg-amber-600',
                    title: 'Myth Buster & 23 Techniques',
                    desc: '7 viral myths busted visually plus full stack builder.',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => onNavigate(card.page)}
                      className="p-5 rounded-2xl bg-[var(--bg-subtle)]/70 hover:bg-[var(--bg-subtle)] border border-[var(--border-color)] hover:border-zinc-900 dark:hover:border-white text-left flex items-start gap-4 transition-all cursor-pointer"
                    >
                      <span className={`w-11 h-11 rounded-2xl ${card.color} text-white flex items-center justify-center shrink-0`}>
                        <Icon className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="text-base font-extrabold text-[var(--text-primary)]">{card.title}</div>
                        <div className="text-sm text-[var(--text-secondary)] mt-0.5">{card.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('embeddings')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-subtle)] text-xs font-bold cursor-pointer hover:bg-[var(--border-color)]"
                >
                  <Compass className="w-3.5 h-3.5 text-blue-600" /> Embedding Canvas
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('agentic')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-subtle)] text-xs font-bold cursor-pointer hover:bg-[var(--border-color)]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Agentic Control Graph
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('papers')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-subtle)] text-xs font-bold cursor-pointer hover:bg-[var(--border-color)]"
                >
                  <BookOpen className="w-3.5 h-3.5 text-zinc-600" /> 16 Research Papers
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
