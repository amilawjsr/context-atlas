import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  GitFork,
  Layers,
  Scissors,
  ShieldOff,
  Sparkles,
} from 'lucide-react';
import { StageArt } from '../ui/StageArt';
import { SegmentedControl } from '../ui/SegmentedControl';
import type { PageId } from './ReactFlowAtlasMap';

interface InteractiveRagSandboxProps {
  onNavigate: (page: PageId) => void;
}

type DocId = 'policy' | 'medical' | 'code';
type ModeId = 'no-rag' | 'clean-rag' | 'bad-chunk' | 'noise-flood' | 'multi-hop';

interface ModeVisualSpec {
  id: ModeId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  statusTag: string;
  shortAnswer: Record<DocId, string>;
  oneLineCaption: string;
  cta?: { label: string; page: PageId };
}

const MODES: ModeVisualSpec[] = [
  {
    id: 'no-rag',
    label: 'No RAG',
    icon: ShieldOff,
    color: '#e11d48',
    statusTag: 'CLOSED BOOK GUESS',
    shortAnswer: {
      policy: 'Guesses "$500?" (Wrong)',
      medical: 'Says "Safe?" (Danger!)',
      code: 'Generic timeout tip',
    },
    oneLineCaption: 'AI cannot see your private file, so it guesses from old memory.',
  },
  {
    id: 'clean-rag',
    label: 'Clean RAG',
    icon: CheckCircle2,
    color: '#059669',
    statusTag: 'VERIFIED ANSWER',
    shortAnswer: {
      policy: '$2,400/yr [Page 4]',
      medical: 'DO NOT MIX [Page 3]',
      code: 'retryLoop.ts:98 (No cap)',
    },
    oneLineCaption: 'Librarian fetches the exact matching card and hands it to the AI.',
    cta: { label: 'Open Interactive Map', page: 'overview' },
  },
  {
    id: 'bad-chunk',
    label: 'Bad Slice',
    icon: Scissors,
    color: '#d97706',
    statusTag: 'ANSWER CUT OFF',
    shortAnswer: {
      policy: 'Amount sheared off!',
      medical: 'Warning word cut off!',
      code: 'Catch block severed!',
    },
    oneLineCaption: 'Blind 500-char slicing rips the answer away from its heading.',
    cta: { label: 'Fix in Chunking Lab', page: 'chunking' },
  },
  {
    id: 'noise-flood',
    label: 'Noise Flood',
    icon: AlertTriangle,
    color: '#e11d48',
    statusTag: 'CONTEXT ROT',
    shortAnswer: {
      policy: 'Confused by 2022 draft',
      medical: 'Fooled by look-alike drug',
      code: 'Read stale mock file',
    },
    oneLineCaption: 'Sending 15 noisy cards drowns the real fact in middle attention rot.',
    cta: { label: 'See Context Rot Lab', page: 'context-rot' },
  },
  {
    id: 'multi-hop',
    label: '2-Hop Gap',
    icon: GitFork,
    color: '#7c3aed',
    statusTag: 'MISSING BRIDGE',
    shortAnswer: {
      policy: 'Missed Entity_Tiers.pdf',
      medical: 'Missed Patient #402 chart',
      code: 'Missed redisErrors.ts',
    },
    oneLineCaption: 'One vector search cannot connect two separate files. GraphRAG & Agents do.',
    cta: { label: 'Solve With GraphRAG', page: 'graphrag' },
  },
];

const DOC_META: Record<DocId, { label: string; file: string; goldCard: string; question: string }> = {
  policy: {
    label: 'Policy PDF',
    file: 'Policy_2026.pdf',
    goldCard: 'Stipend: $2,400',
    question: '2026 stipend?',
  },
  medical: {
    label: 'Medical PDF',
    file: 'Drug_2026.pdf',
    goldCard: 'NO Warfarin!',
    question: 'Warfarin safe?',
  },
  code: {
    label: 'Code Repo',
    file: 'retryLoop.ts',
    goldCard: 'while(TRANSIENT)',
    question: 'Why infinite?',
  },
};

export const InteractiveRagSandbox: React.FC<InteractiveRagSandboxProps> = ({ onNavigate }) => {
  const [docId, setDocId] = useState<DocId>('policy');
  const [modeId, setModeId] = useState<ModeId>('clean-rag');

  const mode = MODES.find((m) => m.id === modeId)!;
  const doc = DOC_META[docId];
  const isHealthy = modeId === 'clean-rag';

  const retrieval = {
    'no-rag': 'Search skipped',
    'clean-rag': doc.goldCard,
    'bad-chunk': 'Passage cut short',
    'noise-flood': '15 competing passages',
    'multi-hop': 'Second source missing',
  }[modeId];
  const steps = [
    ['Question', doc.question],
    ['Source', doc.file],
    ['Model input', retrieval],
    [mode.statusTag, mode.shortAnswer[docId]],
  ];

  return (
    <div className="space-y-6">
      {/* Minimal Modern Visual Title Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Visual Machine 01
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.06]">
            See How RAG Works
          </h1>
        </div>

        <SegmentedControl
          layoutId="doc-pick"
          value={docId}
          onChange={setDocId}
          accent="ink"
          size="sm"
          options={[
            { id: 'policy', label: 'Policy PDF' },
            { id: 'medical', label: 'Medical PDF' },
            { id: 'code', label: 'Code Repo' },
          ]}
        />
      </div>

      {/* BIG CENTERED ANIMATED VISUAL MACHINE (85% VISUAL, ZERO TEXT WALLS) */}
      <div className="studio-card-bold overflow-hidden">
        <ol
          aria-label="RAG simulation"
          aria-live="polite"
          aria-atomic="true"
          className="studio-canvas min-[880px]:hidden p-3 space-y-2"
        >
          {steps.map(([label, value], i) => (
            <li key={i} className="relative flex items-center gap-3 px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] last:border-2"
              style={i === 3 ? { borderColor: mode.color } : undefined}>
              <div className="w-16 shrink-0">
                <StageArt step={i} failed={i === 3 && !isHealthy} skipped={i === 2 && modeId === 'no-rag'} />
              </div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <div className="text-[11px] uppercase font-mono font-bold tracking-wider text-[var(--text-secondary)]">{label}</div>
                <div className="text-base font-bold leading-tight">{value}</div>
              </div>
              {i < 3 && <ArrowDown aria-hidden="true" className="absolute left-9 -bottom-3.5 z-10 w-5 h-5 rounded-full bg-[var(--bg-card)] text-blue-600 dark:text-blue-400" />}
            </li>
          ))}
        </ol>
        <div className="studio-canvas p-8 hidden min-[880px]:block">
          <div className="max-w-[940px] mx-auto">
            <motion.svg
              key={`${docId}-${modeId}`}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              viewBox="0 0 920 320"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Animated RAG machine diagram"
            >
              {/* STAGE 1: YOUR DOCUMENT */}
              <g>
                <rect x="16" y="74" width="150" height="172" rx="18" fill="var(--bg-card)" stroke="var(--text-primary)" strokeWidth="2.2" />
                <rect x="34" y="94" width="60" height="20" rx="6" fill="#2563eb" />
                <text x="64" y="108" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  YOUR FILE
                </text>
                <text x="34" y="138" fill="var(--text-primary)" fontSize="14.5" fontWeight="800">
                  {doc.file}
                </text>
                {[158, 178, 198, 218].map((y, idx) => (
                  <rect
                    key={y}
                    x="34"
                    y={y}
                    width={idx === 1 ? 114 : 92}
                    height="9"
                    rx="4.5"
                    fill={idx === 1 ? '#2563eb' : 'var(--bg-subtle)'}
                  />
                ))}
                <text x="91" y="274" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  1. DOCUMENT
                </text>
              </g>

              {/* PIPE 1 -> 2 */}
              {modeId === 'no-rag' ? (
                <g>
                  <line x1="196" y1="54" x2="196" y2="264" stroke="#e11d48" strokeWidth="3.5" strokeDasharray="7 6" />
                  <rect x="150" y="24" width="92" height="24" rx="12" fill="#e11d48" />
                  <text x="196" y="40" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    BLOCKED
                  </text>
                </g>
              ) : (
                <path
                  d="M 168 160 L 236 160"
                  fill="none"
                  stroke={modeId === 'bad-chunk' ? '#d97706' : '#2563eb'}
                  strokeWidth="3.5"
                  className="animate-dash-flow"
                />
              )}

              {/* STAGE 2: SLICED INDEX CARDS (CHUNKS) */}
              <g opacity={modeId === 'no-rag' ? 0.22 : 1}>
                {[
                  { y: 62, label: 'Card A', active: false },
                  { y: 132, label: modeId === 'bad-chunk' ? 'Cut in Half!' : doc.goldCard, active: true },
                  { y: 202, label: modeId === 'multi-hop' ? 'Doc #2 Missing' : 'Card C', active: false },
                ].map((c, idx) => {
                  const stroke =
                    c.active
                      ? modeId === 'bad-chunk'
                        ? '#d97706'
                        : '#059669'
                      : modeId === 'multi-hop' && idx === 2
                      ? '#7c3aed'
                      : 'var(--border-color)';
                  return (
                    <g key={idx}>
                      <rect
                        x="238"
                        y={c.y}
                        width="156"
                        height="54"
                        rx="14"
                        fill="var(--bg-card)"
                        stroke={stroke}
                        strokeWidth={c.active ? 2.8 : 1.6}
                        strokeDasharray={modeId === 'bad-chunk' && c.active ? '5 4' : modeId === 'multi-hop' && idx === 2 ? '5 4' : undefined}
                      />
                      <text
                        x="316"
                        y={c.y + 32}
                        textAnchor="middle"
                        fill={c.active ? 'var(--text-primary)' : 'var(--text-muted)'}
                        fontSize="12.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {c.label}
                      </text>
                    </g>
                  );
                })}
                <text x="316" y="278" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  2. INDEX CARDS
                </text>
              </g>

              {/* PIPE 2 -> 3 */}
              <path
                d="M 396 159 L 456 159"
                fill="none"
                stroke={modeId === 'no-rag' ? 'var(--border-color)' : mode.color}
                strokeWidth="3.5"
                className={modeId === 'no-rag' ? '' : 'animate-dash-flow'}
              />

              {/* STAGE 3: MEANING RADAR (VECTOR SEARCH / NOISE) */}
              <g opacity={modeId === 'no-rag' ? 0.22 : 1}>
                <circle cx="526" cy="158" r="68" fill="var(--bg-card)" stroke="var(--border-color)" strokeWidth="2" />
                <circle
                  cx="526"
                  cy="158"
                  r="44"
                  fill={modeId === 'noise-flood' ? 'rgba(225,29,72,0.10)' : 'rgba(37,99,235,0.08)'}
                  stroke={modeId === 'noise-flood' ? '#e11d48' : '#2563eb'}
                  strokeWidth="2"
                  className={modeId === 'no-rag' ? '' : 'animate-pulse-ring'}
                />

                {/* Question Core */}
                <circle cx="526" cy="158" r="14" fill="var(--text-primary)" />
                <text x="526" y="162" textAnchor="middle" fill="var(--bg-page)" fontSize="11" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                  Q
                </text>

                {/* Gold Match Orbit */}
                <circle cx="556" cy="134" r="9" fill={modeId === 'bad-chunk' ? '#d97706' : '#059669'} />

                {/* Flood of Noise Dots when Noise Flood active */}
                {modeId === 'noise-flood' &&
                  [
                    [494, 128], [552, 184], [492, 182], [534, 118], [508, 198], [566, 156], [486, 154],
                  ].map(([nx, ny], i) => (
                    <circle key={i} cx={nx} cy={ny} r="6.5" fill="#e11d48" />
                  ))}

                {/* Disconnected 2nd Hop Node */}
                {modeId === 'multi-hop' && (
                  <g>
                    <circle cx="584" cy="212" r="10" fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="3 3" />
                    <text x="584" y="236" textAnchor="middle" fill="#7c3aed" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                      HOP 2?
                    </text>
                  </g>
                )}

                <rect x="466" y="52" width="120" height="24" rx="12" fill="var(--text-primary)" />
                <text x="526" y="68" textAnchor="middle" fill="var(--bg-page)" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {doc.question}
                </text>

                <text x="526" y="278" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  3. SEARCH RADAR
                </text>
              </g>

              {/* PIPE 3 -> 4 */}
              <path
                d="M 596 158 L 664 158"
                fill="none"
                stroke={mode.color}
                strokeWidth="4"
                className="animate-dash-flow"
              />

              {/* STAGE 4: AI BRAIN & OUTPUT PILL */}
              <g>
                <rect
                  x="668"
                  y="74"
                  width="234"
                  height="172"
                  rx="20"
                  fill="var(--bg-card)"
                  stroke={mode.color}
                  strokeWidth="3"
                />
                <rect x="688" y="94" width="154" height="24" rx="12" fill={mode.color} />
                <text x="765" y="110" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                  {mode.statusTag}
                </text>
                <text x="688" y="158" fill="var(--text-primary)" fontSize="17" fontWeight="800">
                  {mode.shortAnswer[docId]}
                </text>
                <rect
                  x="688"
                  y="182"
                  width="194"
                  height="42"
                  rx="12"
                  fill={isHealthy ? 'rgba(5,150,105,0.12)' : 'rgba(225,29,72,0.10)'}
                />
                <text
                  x="785"
                  y="207"
                  textAnchor="middle"
                  fill={mode.color}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {isHealthy ? 'OPEN-BOOK GROUNDED' : 'NEEDS ENGINEERING FIX'}
                </text>
                <text x="785" y="274" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  4. AI OUTPUT
                </text>
              </g>
            </motion.svg>
          </div>
        </div>

        {/* BOTTOM TACTILE MODE SWITCHBOARD + ONE-LINE CAPTION */}
        <div className="p-4 sm:p-6 border-t border-[var(--border-color)] bg-[var(--bg-card)] space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = m.id === modeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setModeId(m.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 border-zinc-950 dark:border-white shadow-sm'
                      : 'bg-[var(--bg-subtle)]/65 text-[var(--text-primary)] border-transparent hover:border-[var(--border-color)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-bold leading-tight">{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border-color)]">
            <p className="text-base font-semibold text-[var(--text-primary)]">
              {mode.oneLineCaption}
            </p>
            {mode.cta ? (
              <button
                type="button"
                onClick={() => onNavigate(mode.cta!.page)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer shrink-0 transition-colors"
              >
                {mode.cta.label}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setModeId('clean-rag')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer shrink-0 transition-colors"
              >
                <Layers className="w-4 h-4" />
                Turn RAG On
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
