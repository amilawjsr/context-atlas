import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Flame,
  Info,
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
  { id: 0, label: '1. Open Book' },
  { id: 1, label: '2. Note Cards' },
  { id: 2, label: '3. Idea Map' },
  { id: 3, label: '4. Brain Fog' },
  { id: 4, label: '5. Clue Board' },
  { id: 5, label: '6. Big Picture' },
];

export const VisualStoryGuide: React.FC<VisualStoryGuideProps> = ({ onNavigate }) => {
  const [chapter, setChapter] = useState<number>(0);

  // One intuitive interactive control per chapter
  const [ch1OpenBook, setCh1OpenBook] = useState<boolean>(false);
  const [ch2BrokenCut, setCh2BrokenCut] = useState<boolean>(false);
  const [ch3Closet, setCh3Closet] = useState<boolean>(false);
  const [ch4Cards, setCh4Cards] = useState<number>(4);
  const [ch5Mode, setCh5Mode] = useState<'vector' | 'graph' | 'agent'>('graph');

  const ch4Foggy = ch4Cards >= 10;

  return (
    <div className="max-w-[960px] mx-auto space-y-5">
      {/* Calm Visual Chapter Stepper */}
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

      {/* Main Single-Idea Visual Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={chapter}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="studio-card-bold overflow-hidden"
        >
          {/* CHAPTER 1: OPEN-BOOK AI (WHY RAG EXISTS) */}
          {chapter === 0 && (
            <div>
              <div className="px-5 sm:px-8 pt-7 pb-5 text-center max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold mb-3">
                  <span>JARGON DECODED:</span>
                  <span>RAG = Open-Book AI</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  Why Does AI Need Your Notes?
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  Imagine asking AI: <strong className="text-[var(--text-primary)]">&ldquo;Can my dog Milo eat peanut butter?&rdquo;</strong>
                </p>
              </div>

              {/* Animated Visual Stage */}
              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 284" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  {/* Your Personal Vet Note */}
                  <rect x="24" y="58" width="194" height="168" rx="20" fill="var(--bg-card)" stroke="var(--text-primary)" strokeWidth="2.4" />
                  <rect x="42" y="76" width="118" height="22" rx="11" fill="#2563eb" />
                  <text x="101" y="91" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    MILO VET NOTE
                  </text>
                  <text x="42" y="124" fill="var(--text-primary)" fontSize="14" fontWeight="700">
                    Page 2 (Private)
                  </text>
                  <rect x="42" y="138" width="158" height="68" rx="12" fill="rgba(225,29,72,0.09)" />
                  <text x="54" y="160" fill="#e11d48" fontSize="12.5" fontWeight="700">
                    Allergic to peanuts!
                  </text>
                  <text x="54" y="182" fill="#059669" fontSize="12.5" fontWeight="700">
                    Safe treat: Carrots
                  </text>

                  {/* Bridge (Open Book) vs Wall (Closed Book) */}
                  {ch1OpenBook ? (
                    <g>
                      <path d="M 220 142 L 322 142" fill="none" stroke="#059669" strokeWidth="4.5" className="animate-dash-flow" />
                      <circle r="6" fill="#059669">
                        <animateMotion dur="1.3s" repeatCount="indefinite" path="M 220 142 L 322 142" />
                      </circle>
                      <rect x="224" y="92" width="96" height="26" rx="13" fill="#059669" />
                      <text x="272" y="109" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        OPEN BOOK
                      </text>
                    </g>
                  ) : (
                    <g>
                      <line x1="272" y1="46" x2="272" y2="238" stroke="#e11d48" strokeWidth="4" strokeDasharray="8 6" />
                      <rect x="216" y="18" width="112" height="24" rx="12" fill="#e11d48" />
                      <text x="272" y="34" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        CLOSED BOOK
                      </text>
                    </g>
                  )}

                  {/* AI Brain Circle */}
                  <circle
                    cx="392"
                    cy="142"
                    r="64"
                    fill="var(--bg-card)"
                    stroke={ch1OpenBook ? '#059669' : '#e11d48'}
                    strokeWidth="3"
                  />
                  <text x="392" y="136" textAnchor="middle" fill="var(--text-primary)" fontSize="17" fontWeight="700">
                    AI Brain
                  </text>
                  <text x="392" y="158" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="JetBrains Mono, monospace">
                    {ch1OpenBook ? 'Reads Page 2' : 'Web Memory Only'}
                  </text>

                  {/* Arrow to Answer */}
                  <path d="M 458 142 L 516 142" fill="none" stroke={ch1OpenBook ? '#059669' : '#e11d48'} strokeWidth="4" className="animate-dash-flow" />

                  {/* Answer Bubble */}
                  <rect
                    x="520"
                    y="66"
                    width="216"
                    height="152"
                    rx="20"
                    fill="var(--bg-card)"
                    stroke={ch1OpenBook ? '#059669' : '#e11d48'}
                    strokeWidth="2.8"
                  />
                  <rect x="538" y="84" width="136" height="22" rx="11" fill={ch1OpenBook ? '#059669' : '#e11d48'} />
                  <text x="606" y="99" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {ch1OpenBook ? 'SAFE & VERIFIED' : 'DANGEROUS GUESS'}
                  </text>
                  <text x="538" y="136" fill="var(--text-primary)" fontSize="15" fontWeight="700">
                    {ch1OpenBook ? 'No peanuts for Milo!' : 'Sure! Most dogs love'}
                  </text>
                  <text x="538" y="158" fill="var(--text-primary)" fontSize="15" fontWeight="700">
                    {ch1OpenBook ? 'Give carrots instead.' : 'peanut butter!'}
                  </text>
                  <text x="538" y="192" fill="var(--text-muted)" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                    {ch1OpenBook ? 'Source: Milo Vet Note p.2' : 'AI never saw your note!'}
                  </text>
                </svg>
              </div>

              {/* Friendly Visual "Why Does This Happen?" Strip */}
              <div className={`px-5 sm:px-8 py-4 border-b border-[var(--border-color)] flex items-start gap-3 ${
                ch1OpenBook ? 'bg-emerald-500/8' : 'bg-rose-500/8'
              }`}>
                {ch1OpenBook ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <p className="text-sm text-[var(--text-primary)] leading-snug">
                  <strong>Why this happens: </strong>
                  {ch1OpenBook
                    ? 'RAG fetches your private vet note and places it right in front of the AI before it speaks. The AI reads the real fact instead of guessing.'
                    : 'AI only remembers general facts from the public internet. Since most dogs eat peanut butter, it confidently gives a dangerous wrong answer for Milo.'}
                </p>
              </div>

              {/* Single Big Tactile Control */}
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
                <button
                  type="button"
                  onClick={() => setCh1OpenBook((v) => !v)}
                  className={`w-full sm:w-auto px-6 py-3 rounded-full font-bold text-sm sm:text-base cursor-pointer transition-all shadow-xs ${
                    ch1OpenBook
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {ch1OpenBook ? 'Hide the Note Again (Turn Off RAG)' : 'Hand Milo’s Note to AI (Turn On RAG)'}
                </button>
                <button
                  type="button"
                  onClick={() => setChapter(1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                >
                  Next: Note Cards <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* CHAPTER 2: CHUNKING (CUTTING A NOTEBOOK INTO CARDS) */}
          {chapter === 1 && (
            <div>
              <div className="px-5 sm:px-8 pt-7 pb-5 text-center max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 text-xs font-mono font-bold mb-3">
                  <span>JARGON DECODED:</span>
                  <span>Chunking = Cutting a Book Into Small Note Cards</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  One Bad Scissor Cut Ruins the Warning
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  A 200-page pet notebook is too big to hand over at once. We slice it into note cards, but where you cut matters!
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 280" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  {/* Thick Pet Notebook */}
                  <rect x="24" y="54" width="170" height="172" rx="18" fill="var(--bg-card)" stroke="var(--text-primary)" strokeWidth="2.4" />
                  <text x="109" y="102" textAnchor="middle" fill="var(--text-primary)" fontSize="15.5" fontWeight="700">
                    Milo’s Notebook
                  </text>
                  <text x="109" y="124" textAnchor="middle" fill="var(--text-muted)" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                    200 Pages Total
                  </text>
                  {[148, 168, 188].map((y) => (
                    <rect key={y} x="48" y={y} width="122" height="9" rx="4.5" fill="var(--bg-subtle)" />
                  ))}

                  {/* Animated Cut Lines */}
                  {[84, 196].map((ty) => (
                    <path
                      key={ty}
                      d={`M 196 140 C 254 140, 254 ${ty}, 312 ${ty}`}
                      fill="none"
                      stroke={ch2BrokenCut ? '#e11d48' : '#7c3aed'}
                      strokeWidth="3.5"
                      className="animate-dash-flow"
                    />
                  ))}

                  {/* Resulting Note Cards */}
                  {ch2BrokenCut ? (
                    <g>
                      <rect x="316" y="40" width="422" height="88" rx="16" fill="var(--bg-card)" stroke="#e11d48" strokeWidth="2.6" strokeDasharray="6 4" />
                      <text x="336" y="70" fill="#e11d48" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        CARD 1 (SLICED MID-SENTENCE!)
                      </text>
                      <text x="336" y="102" fill="var(--text-primary)" fontSize="14.5" fontWeight="700">
                        WARNING: Whatever you do, NEVER feed Milo...
                      </text>

                      <rect x="316" y="152" width="422" height="88" rx="16" fill="var(--bg-card)" stroke="#e11d48" strokeWidth="2.6" strokeDasharray="6 4" />
                      <text x="336" y="182" fill="#e11d48" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        CARD 2 (MISSING THE WORD NEVER!)
                      </text>
                      <text x="336" y="214" fill="var(--text-primary)" fontSize="14.5" fontWeight="700">
                        ...peanuts or grapes. Carrots are great treats!
                      </text>
                    </g>
                  ) : (
                    <g>
                      <rect x="316" y="40" width="422" height="88" rx="16" fill="var(--bg-card)" stroke="#059669" strokeWidth="2.6" />
                      <text x="336" y="70" fill="#059669" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        SMART CARD 1 (COMPLETE THOUGHT + LABEL)
                      </text>
                      <text x="336" y="102" fill="var(--text-primary)" fontSize="14" fontWeight="700">
                        [Milo Allergy] Never feed Milo peanuts or grapes.
                      </text>

                      <rect x="316" y="152" width="422" height="88" rx="16" fill="var(--bg-card)" stroke="#7c3aed" strokeWidth="2.2" />
                      <text x="336" y="182" fill="#7c3aed" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        SMART CARD 2 (COMPLETE THOUGHT + LABEL)
                      </text>
                      <text x="336" y="214" fill="var(--text-primary)" fontSize="14" fontWeight="700">
                        [Milo Safe Food] Carrots and apple slices are safe.
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Friendly Visual "Why Does This Happen?" Strip */}
              <div className={`px-5 sm:px-8 py-4 border-b border-[var(--border-color)] flex items-start gap-3 ${
                ch2BrokenCut ? 'bg-rose-500/8' : 'bg-emerald-500/8'
              }`}>
                {ch2BrokenCut ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                <p className="text-sm text-[var(--text-primary)] leading-snug">
                  <strong>Why this happens: </strong>
                  {ch2BrokenCut
                    ? 'Blind fixed-size cutting chops every 100 words without reading. If search grabs only Card 2, the word NEVER is left behind on Card 1, flipping the meaning!'
                    : 'Smart contextual chunking cuts at natural topic breaks and stamps a title tag onto every card so each card makes total sense on its own.'}
                </p>
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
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
                  {ch2BrokenCut ? 'Fix With Smart Topic Cards' : 'Try Blind Scissor Cut (Watch It Break)'}
                </button>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setChapter(0)} className="p-3 rounded-full bg-[var(--bg-subtle)] cursor-pointer" aria-label="Previous chapter">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapter(2)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                  >
                    Next: Idea Map <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER 3: EMBEDDINGS & ANISOTROPY (THE IDEA MAP) */}
          {chapter === 2 && (
            <div>
              <div className="px-5 sm:px-8 pt-7 pb-5 text-center max-w-2xl mx-auto">
                <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-mono font-bold mb-3">
                  <span>JARGON DECODED:</span>
                  <span>Embedding = GPS Pin for Meaning</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  Finding Meaning Without Exact Words
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  You ask <strong className="text-[var(--text-primary)]">&ldquo;What snack hurts Milo?&rdquo;</strong> Even without the word &ldquo;peanuts&rdquo;, similar ideas live next door on the map.
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 296" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  {/* Compass Idea Globe */}
                  <circle cx="380" cy="150" r="122" fill="var(--bg-card)" stroke="var(--border-color)" strokeWidth="2" />

                  {ch3Closet ? (
                    <g>
                      {/* Crowded Closet (Anisotropy) Cone */}
                      <path
                        d="M 380 150 L 478 74 A 122 122 0 0 1 498 180 Z"
                        fill="rgba(225,29,72,0.14)"
                        stroke="#e11d48"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                      />
                      <text x="518" y="64" fill="#e11d48" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        CROWDED CLOSET (ANISOTROPY)
                      </text>

                      <line x1="478" y1="114" x2="512" y2="114" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 3" />
                      <circle cx="468" cy="114" r="11" fill="#2563eb" />
                      <text x="518" y="118" fill="#2563eb" fontSize="12.5" fontWeight="700">Your Question</text>

                      <line x1="472" y1="146" x2="512" y2="146" stroke="#e11d48" strokeWidth="1.5" strokeDasharray="3 3" />
                      <circle cx="462" cy="146" r="9.5" fill="#e11d48" />
                      <text x="518" y="150" fill="#e11d48" fontSize="12" fontWeight="700">Dog Shampoo (84%!)</text>

                      <line x1="452" y1="178" x2="512" y2="178" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />
                      <circle cx="442" cy="178" r="9.5" fill="#059669" />
                      <text x="518" y="182" fill="#059669" fontSize="12" fontWeight="700">Peanut Allergy (83%)</text>
                    </g>
                  ) : (
                    <g>
                      {/* Clean Idea Neighborhoods */}
                      <circle cx="450" cy="106" r="48" fill="rgba(37,99,235,0.10)" stroke="#2563eb" strokeDasharray="5 4" />
                      <text x="450" y="44" textAnchor="middle" fill="#2563eb" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        FOOD SAFETY NEIGHBORHOOD
                      </text>
                      <circle cx="434" cy="106" r="13" fill="#2563eb" />
                      <text x="434" y="110" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Q</text>
                      <circle cx="470" cy="112" r="10.5" fill="#059669" />
                      <line x1="482" y1="112" x2="516" y2="112" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />
                      <text x="522" y="116" fill="#059669" fontSize="12.5" fontWeight="700">Peanut Allergy (94%)</text>

                      <circle cx="305" cy="198" r="36" fill="var(--bg-subtle)" stroke="var(--border-color)" />
                      <text x="150" y="202" fill="var(--text-muted)" fontSize="12" fontWeight="700">Dog Shampoo (12%)</text>
                    </g>
                  )}

                  <circle cx="380" cy="150" r="5" fill="var(--text-primary)" />
                </svg>
              </div>

              {/* Friendly Visual "Why Does This Happen?" Strip */}
              <div className={`px-5 sm:px-8 py-4 border-b border-[var(--border-color)] flex items-start gap-3 ${
                ch3Closet ? 'bg-rose-500/8' : 'bg-blue-500/8'
              }`}>
                {ch3Closet ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                )}
                <p className="text-sm text-[var(--text-primary)] leading-snug">
                  <strong>Why this happens: </strong>
                  {ch3Closet
                    ? 'This bug is called Anisotropy. Generic AI maps often cram all notes about one topic (like pets) into one tight corner, making Dog Shampoo look 84% close and beat Peanut Allergy (83%)!'
                    : 'An Embedding turns every note into coordinates on an Idea Map. Because "snack hurts Milo" and "allergic to peanuts" mean similar things, their GPS pins land side by side.'}
                </p>
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
                <button
                  type="button"
                  onClick={() => setCh3Closet((v) => !v)}
                  className={`w-full sm:w-auto px-6 py-3 rounded-full font-bold text-sm sm:text-base cursor-pointer transition-all ${
                    ch3Closet
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-rose-600 hover:bg-rose-700 text-white'
                  }`}
                >
                  {ch3Closet ? 'Back to Clean Idea Neighborhoods' : 'See the Hidden Trap: Crowded Closet'}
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
              <div className="px-5 sm:px-8 pt-7 pb-5 text-center max-w-2xl mx-auto">
                <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-mono font-bold mb-3">
                  <span>JARGON DECODED:</span>
                  <span>Context Rot = Middle-of-Stack Brain Fog</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  Handing Over Too Many Notes Confuses AI
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  Slide the stack size below. Watch Milo&rsquo;s allergy card fade into the foggy middle as random notes pile up.
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)] space-y-5">
                {/* Visual U-Shaped Attention Spotlight Curve */}
                <div className="max-w-[700px] mx-auto">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold mb-2">
                    <span className="text-[var(--text-muted)]">NOTE CARDS HANDED TO AI: {ch4Cards}</span>
                    <span className={ch4Foggy ? 'text-rose-600' : 'text-emerald-600'}>
                      {ch4Foggy ? 'MIDDLE FOGGY (46% RECALL)' : 'SHARP FOCUS (94% RECALL)'}
                    </span>
                  </div>

                  {/* Animated Attention Curve SVG */}
                  <svg viewBox="0 0 680 86" className="w-full h-16 mb-2 select-none">
                    <path
                      d={
                        ch4Foggy
                          ? 'M 20 12 Q 340 82, 660 12'
                          : 'M 20 16 Q 340 24, 660 16'
                      }
                      fill="none"
                      stroke={ch4Foggy ? '#e11d48' : '#059669'}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <text x="20" y="78" fill="var(--text-muted)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                      FIRST NOTES (HIGH FOCUS)
                    </text>
                    <text x="340" y="78" textAnchor="middle" fill={ch4Foggy ? '#e11d48' : '#059669'} fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                      {ch4Foggy ? 'MIDDLE DIP (LOST IN THE MIDDLE!)' : 'MIDDLE CLEAR'}
                    </text>
                    <text x="660" y="78" textAnchor="end" fill="var(--text-muted)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                      LAST NOTES (HIGH FOCUS)
                    </text>
                  </svg>

                  {/* Stack of Cards */}
                  <div className="flex items-center justify-center gap-2 flex-wrap py-4 px-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                    {Array.from({ length: ch4Cards }).map((_, idx) => {
                      const isMiddleGold = idx === Math.floor(ch4Cards / 2);
                      return (
                        <div
                          key={isMiddleGold ? 'allergy-gold' : `decoy-${idx}`}
                          className={`h-14 sm:h-16 rounded-xl flex items-center justify-center font-mono text-[11px] font-bold transition-colors duration-150 ${
                            isMiddleGold
                              ? ch4Foggy
                                ? 'w-20 bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 border-2 border-dashed border-emerald-600'
                                : 'w-24 bg-emerald-600 text-white shadow-md scale-105'
                              : 'w-8 sm:w-9 bg-amber-500/18 text-amber-800 dark:text-amber-300 border border-amber-500/35'
                          }`}
                        >
                          {isMiddleGold ? 'ALLERGY' : idx + 1}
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
                    aria-label="Number of note cards handed to AI"
                  />
                  <div className="flex justify-between text-xs font-mono font-bold text-[var(--text-muted)] mt-2">
                    <span>3 Top Cards (Reranked)</span>
                    <span>18 Messy Cards (Brain Fog)</span>
                  </div>
                </div>
              </div>

              {/* Friendly Visual "Why Does This Happen?" Strip */}
              <div className={`px-5 sm:px-8 py-4 border-b border-[var(--border-color)] flex items-start gap-3 ${
                ch4Foggy ? 'bg-rose-500/8' : 'bg-emerald-500/8'
              }`}>
                {ch4Foggy ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                <p className="text-sm text-[var(--text-primary)] leading-snug">
                  <strong>Why this happens: </strong>
                  {ch4Foggy
                    ? 'AI attention forms a U-shape: it pays strong attention to the start and end of your notes, while skimming the crowded middle. Dumping 18 random receipts hides Milo’s allergy!'
                    : 'A Reranker acts like a bouncer at the door, throwing away irrelevant receipts so only the top 3 to 5 sharpest cards reach the AI.'}
                </p>
              </div>

              <div className="p-5 sm:p-6 flex items-center justify-between gap-4 bg-[var(--bg-card)]">
                <button type="button" onClick={() => setChapter(2)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--bg-subtle)] text-sm font-bold cursor-pointer">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setChapter(4)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm cursor-pointer"
                >
                  Next: Clue Board <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* CHAPTER 5: GRAPHRAG & AGENTIC AI (CONNECTING 3 CLUES) */}
          {chapter === 4 && (
            <div>
              <div className="px-5 sm:px-8 pt-7 pb-5 text-center max-w-2xl mx-auto">
                <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold mb-3">
                  <span>JARGON DECODED:</span>
                  <span>GraphRAG = Red-String Map | Agentic = Search Loops</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  When One Answer Hides Across 3 Separate Notes
                </h1>
                <p className="mt-2 text-base sm:text-lg text-[var(--text-secondary)]">
                  You ask: <strong className="text-[var(--text-primary)]">&ldquo;Is the new Happy Paws biscuit safe for Milo?&rdquo;</strong>
                </p>
              </div>

              <div className="studio-canvas px-4 py-6 sm:p-8 border-y border-[var(--border-color)]">
                <svg viewBox="0 0 760 278" className="w-full max-w-[740px] mx-auto h-auto select-none">
                  {/* Connecting Red Strings */}
                  <line
                    x1="216"
                    y1="118"
                    x2="282"
                    y2="118"
                    stroke={ch5Mode === 'vector' ? 'var(--border-color)' : ch5Mode === 'graph' ? '#7c3aed' : '#059669'}
                    strokeWidth={ch5Mode === 'vector' ? 2 : 4}
                    strokeDasharray={ch5Mode === 'vector' ? '6 6' : undefined}
                    className={ch5Mode === 'vector' ? '' : 'animate-dash-flow'}
                  />
                  <line
                    x1="478"
                    y1="118"
                    x2="544"
                    y2="118"
                    stroke={ch5Mode === 'vector' ? 'var(--border-color)' : ch5Mode === 'graph' ? '#7c3aed' : '#059669'}
                    strokeWidth={ch5Mode === 'vector' ? 2 : 4}
                    strokeDasharray={ch5Mode === 'vector' ? '6 6' : undefined}
                    className={ch5Mode === 'vector' ? '' : 'animate-dash-flow'}
                  />

                  {/* Agentic Return Check Arc (cleanly above caption!) */}
                  {ch5Mode === 'agent' && (
                    <path
                      d="M 642 172 C 642 224, 118 224, 118 172"
                      fill="none"
                      stroke="#059669"
                      strokeWidth="3.5"
                      className="animate-dash-flow"
                    />
                  )}

                  {/* 3 Pinned Clue Cards */}
                  {[
                    {
                      x: 20,
                      tag: 'NOTE 1: BISCUIT BOX',
                      title: 'Happy Paws',
                      sub: 'Has Peanut Oil',
                      hit: true,
                      c: '#2563eb',
                    },
                    {
                      x: 282,
                      tag: 'NOTE 2: FOOD GUIDE',
                      title: 'Peanut Oil',
                      sub: 'Made from Peanuts',
                      hit: ch5Mode !== 'vector',
                      c: '#7c3aed',
                    },
                    {
                      x: 544,
                      tag: 'NOTE 3: VET NOTE',
                      title: 'Milo Allergy',
                      sub: 'No Peanuts!',
                      hit: ch5Mode !== 'vector',
                      c: '#059669',
                    },
                  ].map((pin) => (
                    <g key={pin.tag} opacity={pin.hit ? 1 : 0.35}>
                      <rect x={pin.x} y="64" width="196" height="108" rx="18" fill="var(--bg-card)" stroke={pin.hit ? pin.c : 'var(--border-color)'} strokeWidth="3" />
                      <circle cx={pin.x + 98} cy="64" r="7" fill={pin.hit ? '#e11d48' : '#9ca3af'} />
                      <text x={pin.x + 98} y="96" textAnchor="middle" fill={pin.c} fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        {pin.tag}
                      </text>
                      <text x={pin.x + 98} y="124" textAnchor="middle" fill="var(--text-primary)" fontSize="15.5" fontWeight="700">
                        {pin.title}
                      </text>
                      <text x={pin.x + 98} y="148" textAnchor="middle" fill="var(--text-muted)" fontSize="12" fontWeight="600">
                        {pin.sub}
                      </text>
                    </g>
                  ))}

                  <text x="380" y="258" textAnchor="middle" fill="var(--text-muted)" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {ch5Mode === 'vector'
                      ? 'SIMPLE SEARCH STOPS AT NOTE 1 (MISSES MILO’S ALLERGY!)'
                      : ch5Mode === 'graph'
                      ? 'GRAPHRAG FOLLOWS LINKS: HAPPY PAWS -> PEANUT OIL -> PEANUTS -> ALLERGY'
                      : 'AGENTIC AI SEARCHES, READS, ASKS A FOLLOW-UP & VERIFIES IN LOOPS'}
                  </text>
                </svg>
              </div>

              {/* Friendly Visual "Why Does This Happen?" Strip */}
              <div className={`px-5 sm:px-8 py-4 border-b border-[var(--border-color)] flex items-start gap-3 ${
                ch5Mode === 'vector' ? 'bg-rose-500/8' : ch5Mode === 'graph' ? 'bg-violet-500/8' : 'bg-emerald-500/8'
              }`}>
                {ch5Mode === 'vector' ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${ch5Mode === 'graph' ? 'text-violet-600' : 'text-emerald-600'}`} />
                )}
                <p className="text-sm text-[var(--text-primary)] leading-snug">
                  <strong>Why this happens: </strong>
                  {ch5Mode === 'vector'
                    ? 'Standard search does one quick lookup for "Happy Paws". Because Note 1 never mentions Milo’s allergy, simple search misses the hidden danger!'
                    : ch5Mode === 'graph'
                    ? 'GraphRAG connects shared things (entities) across notes like strings on a detective board. Watch out: if one note says "Groundnut Oil" instead of "Peanut Oil", the string can snap!'
                    : 'An Agentic AI acts like a smart detective: it reads Note 1, thinks "Wait, what is Peanut Oil made of?", runs a second search, and double-checks before answering. Slower, but much safer!'}
                </p>
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[var(--bg-card)]">
                <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                  {[
                    { id: 'vector' as const, label: 'Simple Search' },
                    { id: 'graph' as const, label: 'GraphRAG' },
                    { id: 'agent' as const, label: 'Agentic AI' },
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setCh5Mode(b.id)}
                      className={`px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-all ${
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
                    See the Big Picture <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER 6: BIG PICTURE CHEAT SHEET + DEEP INTERACTIVE LABS */}
          {chapter === 5 && (
            <div className="p-6 sm:p-9 space-y-7">
              <div className="text-center max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold mb-3">
                  <CheckCircle2 className="w-3.5 h-3.5" /> YOU NOW KNOW THE CORE OF MODERN RAG
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  The Big Picture at a Glance
                </h1>
                <p className="mt-2 text-base text-[var(--text-secondary)]">
                  Every RAG technique solves a specific problem and brings a new tradeoff. Pick any interactive lab to test them live.
                </p>
              </div>

              {/* 1-Glance Visual Technique Cheat Sheet */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    name: 'Basic RAG',
                    badge: 'FAST & SIMPLE',
                    color: 'text-blue-600 bg-blue-500/10',
                    good: 'Single-page lookups',
                    risk: 'Misses multi-note links',
                  },
                  {
                    name: 'Hybrid + Rerank',
                    badge: 'BEST DEFAULT',
                    color: 'text-emerald-600 bg-emerald-500/10',
                    good: 'Exact names + meaning',
                    risk: 'Needs tuning & extra ms',
                  },
                  {
                    name: 'GraphRAG',
                    badge: 'CONNECTED CLUES',
                    color: 'text-violet-600 bg-violet-500/10',
                    good: 'Multi-hop questions',
                    risk: 'Costly to build & keep fresh',
                  },
                  {
                    name: 'Agentic Search',
                    badge: 'SELF-CHECKING',
                    color: 'text-amber-600 bg-amber-500/10',
                    good: 'Complex research loops',
                    risk: 'Higher latency & token cost',
                  },
                ].map((item) => (
                  <div key={item.name} className="p-4 rounded-2xl bg-[var(--bg-subtle)]/60 border border-[var(--border-color)] space-y-2">
                    <span className={`inline-block px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${item.color}`}>
                      {item.badge}
                    </span>
                    <div className="text-base font-bold text-[var(--text-primary)]">{item.name}</div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      Great for: {item.good}
                    </div>
                    <div className="text-xs text-rose-700 dark:text-rose-400 font-medium">
                      Watch out: {item.risk}
                    </div>
                  </div>
                ))}
              </div>

              {/* Clean 4-Card Visual Launchpad into Deep Labs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    page: 'overview' as PageId,
                    icon: Map,
                    color: 'bg-blue-600',
                    title: 'Interactive Pipeline Map',
                    desc: 'Watch a live query travel through all 5 engineering stages.',
                  },
                  {
                    page: 'graphrag' as PageId,
                    icon: Network,
                    color: 'bg-violet-600',
                    title: 'Break GraphRAG Lab',
                    desc: 'Trigger Entity Splits, Supernodes, and broken links live.',
                  },
                  {
                    page: 'context-rot' as PageId,
                    icon: Brain,
                    color: 'bg-rose-600',
                    title: 'Context Rot Simulator',
                    desc: 'Test 4K to 1M token windows and watch attention drop.',
                  },
                  {
                    page: 'compare' as PageId,
                    icon: Flame,
                    color: 'bg-amber-600',
                    title: 'Myth Buster & 23 Techniques',
                    desc: '7 viral AI myths busted visually plus full technique picker.',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => onNavigate(card.page)}
                      className="p-5 rounded-2xl bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] border border-[var(--border-color)] hover:border-zinc-900 dark:hover:border-white text-left flex items-start gap-4 transition-all cursor-pointer shadow-xs"
                    >
                      <span className={`w-11 h-11 rounded-2xl ${card.color} text-white flex items-center justify-center shrink-0`}>
                        <Icon className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="text-base font-bold text-[var(--text-primary)]">{card.title}</div>
                        <div className="text-sm text-[var(--text-secondary)] mt-0.5">{card.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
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
                  <BookOpen className="w-3.5 h-3.5 text-zinc-600" /> Further Reading (Research Papers)
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
