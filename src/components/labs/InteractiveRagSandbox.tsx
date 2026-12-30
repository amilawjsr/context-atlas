import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FileText,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';
import type { PageId } from './ReactFlowAtlasMap';

interface InteractiveRagSandboxProps {
  onNavigate: (page: PageId) => void;
}

type DocId = 'policy' | 'medical' | 'code';
type ExperimentMode = 'no-rag' | 'clean-rag' | 'bad-chunk' | 'noise-flood' | 'multi-hop';

interface ChunkCard {
  id: string;
  label: string;
  snippet: string;
  score: number;
  selected: boolean;
  kind: 'gold' | 'broken' | 'noise' | 'normal';
}

interface DocScenario {
  id: DocId;
  name: string;
  fileName: string;
  question: string;
  multiHopQuestion: string;
  chunksByMode: Record<ExperimentMode, ChunkCard[]>;
  aiOutput: Record<
    ExperimentMode,
    {
      status: 'pass' | 'fail' | 'warn';
      answer: string;
      citation: string;
      lesson: string;
      deepDiveTarget?: { label: string; page: PageId };
    }
  >;
}

const SCENARIOS: Record<DocId, DocScenario> = {
  policy: {
    id: 'policy',
    name: 'Company Policy PDF',
    fileName: 'HR_Handbook_2026.pdf',
    question: 'What is our 2026 remote office stipend?',
    multiHopQuestion: 'Do Berlin contractors qualify for the 2026 stipend?',
    chunksByMode: {
      'no-rag': [
        { id: 'n1', label: 'No Search Run', snippet: 'PDF stays locked outside the LLM training cutoff.', score: 0, selected: false, kind: 'normal' },
      ],
      'clean-rag': [
        { id: 'c1', label: 'Card 1 (p.2)', snippet: 'Travel: economy flights reimbursed up to $900.', score: 0.34, selected: false, kind: 'normal' },
        { id: 'c2', label: 'Card 2 (p.4)', snippet: '2026 Remote Office Stipend: $2,400/yr for full-time staff.', score: 0.94, selected: true, kind: 'gold' },
        { id: 'c3', label: 'Card 3 (p.7)', snippet: 'Laptops must use hardware security keys.', score: 0.28, selected: false, kind: 'normal' },
      ],
      'bad-chunk': [
        { id: 'b1', label: 'Torn Card A', snippet: '2026 Remote Office Stipend is listed in the next...', score: 0.89, selected: true, kind: 'broken' },
        { id: 'b2', label: 'Torn Card B', snippet: '...$2,400/yr. Excludes contractors.', score: 0.41, selected: false, kind: 'broken' },
        { id: 'b3', label: 'Card 3 (p.7)', snippet: 'Laptops must use hardware security keys.', score: 0.28, selected: false, kind: 'normal' },
      ],
      'noise-flood': [
        { id: 'f1', label: '2022 Draft (Distractor)', snippet: '2022 Stipend draft: $1,000 one-time grant.', score: 0.88, selected: true, kind: 'noise' },
        { id: 'f2', label: '2023 Memo (Distractor)', snippet: 'Office desk reimbursement paused in Q4 2023.', score: 0.86, selected: true, kind: 'noise' },
        { id: 'f3', label: 'Card 2 (Buried #11)', snippet: '2026 Remote Office Stipend: $2,400/yr.', score: 0.82, selected: true, kind: 'gold' },
      ],
      'multi-hop': [
        { id: 'm1', label: 'Card 2 (p.4)', snippet: '2026 Remote Stipend: $2,400/yr for Tier-A entities.', score: 0.91, selected: true, kind: 'gold' },
        { id: 'm2', label: 'Missing Bridge Doc!', snippet: 'Entity_Tiers.pdf (Berlin = Tier-B) was NEVER retrieved.', score: 0.29, selected: false, kind: 'broken' },
      ],
    },
    aiOutput: {
      'no-rag': {
        status: 'fail',
        answer: 'Typical company stipends are around $500 to $1,000 per year.',
        citation: 'No source (Guessed from 2024 memory)',
        lesson: 'Without RAG, an LLM takes a closed-book exam and invents plausible guesses.',
      },
      'clean-rag': {
        status: 'pass',
        answer: 'Your 2026 remote office stipend is $2,400 per year for full-time staff.',
        citation: 'Verified: HR_Handbook_2026.pdf (Page 4)',
        lesson: 'Clean RAG hands the AI the exact index card so it answers accurately with proof.',
      },
      'bad-chunk': {
        status: 'fail',
        answer: 'The document mentions a 2026 stipend, though no dollar amount is provided.',
        citation: 'Broken chunk boundary sheared the number off',
        lesson: 'Fixed character cuts split sentences from their answers. Contextual or Late Chunking fixes this.',
        deepDiveTarget: { label: 'Fix This in Chunking Studio', page: 'chunking' },
      },
      'noise-flood': {
        status: 'warn',
        answer: 'The stipend may be $1,000 or paused (confused by outdated 2022 and 2023 drafts).',
        citation: 'Context Rot: 12 noisy chunks drowned Page 4',
        lesson: 'Stuffing Top-15 chunks hurts attention. A Cross-Encoder Reranker cuts noise down to Top-3.',
        deepDiveTarget: { label: 'Explore Context Rot Lab', page: 'context-rot' },
      },
      'multi-hop': {
        status: 'fail',
        answer: 'Full-time Tier-A staff get $2,400, yet I cannot tell which tier Berlin belongs to.',
        citation: 'Single vector search missed bridge file Entity_Tiers.pdf',
        lesson: 'One-shot search fails when the answer spans 2 linked documents. GraphRAG and Agents solve this.',
        deepDiveTarget: { label: 'Solve With GraphRAG', page: 'graphrag' },
      },
    },
  },
  medical: {
    id: 'medical',
    name: 'Clinical Drug Sheet',
    fileName: 'Pharmacology_2026.pdf',
    question: 'Can patients on Warfarin safely take Compound-X?',
    multiHopQuestion: 'Does Compound-X conflict with any drug approved for Patient #402?',
    chunksByMode: {
      'no-rag': [
        { id: 'n1', label: 'No Search Run', snippet: 'New 2026 clinical sheet is unknown to model weights.', score: 0, selected: false, kind: 'normal' },
      ],
      'clean-rag': [
        { id: 'c1', label: 'Dosage (p.1)', snippet: 'Standard adult dose: 20mg once daily with food.', score: 0.42, selected: false, kind: 'normal' },
        { id: 'c2', label: 'Warning (p.3)', snippet: 'CONTRAINDICATED with Warfarin: severe bleeding risk.', score: 0.96, selected: true, kind: 'gold' },
        { id: 'c3', label: 'Storage (p.5)', snippet: 'Store below 25C away from moisture.', score: 0.19, selected: false, kind: 'normal' },
      ],
      'bad-chunk': [
        { id: 'b1', label: 'Torn Card A', snippet: 'Patients taking Warfarin should review section...', score: 0.88, selected: true, kind: 'broken' },
        { id: 'b2', label: 'Torn Card B', snippet: '...CONTRAINDICATED due to severe bleeding risk.', score: 0.39, selected: false, kind: 'broken' },
      ],
      'noise-flood': [
        { id: 'f1', label: 'Trial Note (Distractor)', snippet: 'Mild interaction observed with Vitamin K supplements.', score: 0.87, selected: true, kind: 'noise' },
        { id: 'f2', label: 'Old Study (Distractor)', snippet: 'Compound-W showed safe co-administration in mice.', score: 0.85, selected: true, kind: 'noise' },
        { id: 'f3', label: 'Warning (Buried #12)', snippet: 'CONTRAINDICATED with Warfarin: severe bleeding risk.', score: 0.81, selected: true, kind: 'gold' },
      ],
      'multi-hop': [
        { id: 'm1', label: 'Warning (p.3)', snippet: 'CONTRAINDICATED with Warfarin.', score: 0.90, selected: true, kind: 'gold' },
        { id: 'm2', label: 'Missing EHR Link!', snippet: 'Patient_402_Rx.pdf (takes Warfarin) was never linked.', score: 0.25, selected: false, kind: 'broken' },
      ],
    },
    aiOutput: {
      'no-rag': {
        status: 'fail',
        answer: 'Compound-X is a novel agent and no major interactions are widely reported.',
        citation: 'Dangerous hallucination (No source)',
        lesson: 'In high-stakes medicine, closed-book guessing is unacceptable.',
      },
      'clean-rag': {
        status: 'pass',
        answer: 'NO. Compound-X is strictly contraindicated with Warfarin due to severe bleeding risk.',
        citation: 'Verified: Pharmacology_2026.pdf (Page 3)',
        lesson: 'Open-book retrieval grounds safety-critical answers in verified clinical text.',
      },
      'bad-chunk': {
        status: 'fail',
        answer: 'Patients on Warfarin should check the next section (misses the contraindication).',
        citation: 'Warning clause split across two chunks',
        lesson: 'Bad chunk boundaries silently sever negations and warnings.',
        deepDiveTarget: { label: 'Fix This in Chunking Studio', page: 'chunking' },
      },
      'noise-flood': {
        status: 'warn',
        answer: 'Animal studies of Compound-W looked safe, though minor Vitamin K effects exist.',
        citation: 'Look-alike drug Compound-W distracted attention',
        lesson: 'Near-miss semantic distractors (Compound-W vs Compound-X) trigger Context Rot.',
        deepDiveTarget: { label: 'Explore Context Rot Lab', page: 'context-rot' },
      },
      'multi-hop': {
        status: 'fail',
        answer: 'Compound-X conflicts with Warfarin, yet I cannot see Patient #402 prescriptions.',
        citation: '2-hop bridge across clinical guide + patient chart failed',
        lesson: 'Connecting drug rules to patient charts requires GraphRAG or Agentic tool calls.',
        deepDiveTarget: { label: 'Explore Agentic Search', page: 'agentic' },
      },
    },
  },
  code: {
    id: 'code',
    name: 'Checkout Codebase',
    fileName: 'src/checkout/retryLoop.ts',
    question: 'What causes the checkout retry loop to spin forever?',
    multiHopQuestion: 'Which upstream file maps Redis READONLY into TRANSIENT?',
    chunksByMode: {
      'no-rag': [
        { id: 'n1', label: 'No Search Run', snippet: 'Private repository code was never in LLM training.', score: 0, selected: false, kind: 'normal' },
      ],
      'clean-rag': [
        { id: 'c1', label: 'retryLoop.ts:98', snippet: 'while (err.kind === TRANSIENT) { retry() } // no max cap!', score: 0.93, selected: true, kind: 'gold' },
        { id: 'c2', label: 'README.md', snippet: 'Checkout service uses Redis for idempotency locks.', score: 0.54, selected: false, kind: 'normal' },
      ],
      'bad-chunk': [
        { id: 'b1', label: 'Torn Function', snippet: 'export async function submitOrder() { try { ...', score: 0.85, selected: true, kind: 'broken' },
        { id: 'b2', label: 'Cut Catch Block', snippet: 'while (err.kind === TRANSIENT) { retry() }', score: 0.37, selected: false, kind: 'broken' },
      ],
      'noise-flood': [
        { id: 'f1', label: 'Mock Test (Distractor)', snippet: 'mockRetryLoop returns success after 3 calls.', score: 0.88, selected: true, kind: 'noise' },
        { id: 'f2', label: 'Old Docs (Distractor)', snippet: 'Increase Redis timeout to 3000ms for slow networks.', score: 0.86, selected: true, kind: 'noise' },
        { id: 'f3', label: 'retryLoop.ts (Buried)', snippet: 'while (err.kind === TRANSIENT) // no max cap!', score: 0.80, selected: true, kind: 'gold' },
      ],
      'multi-hop': [
        { id: 'm1', label: 'retryLoop.ts:98', snippet: 'Loops whenever err.kind === ErrorKind.TRANSIENT.', score: 0.92, selected: true, kind: 'gold' },
        { id: 'm2', label: 'Missed Caller File!', snippet: 'redisErrors.ts:44 (READONLY -> TRANSIENT) not found by cosine.', score: 0.28, selected: false, kind: 'broken' },
      ],
    },
    aiOutput: {
      'no-rag': {
        status: 'fail',
        answer: 'Try increasing your HTTP timeout or adding a circuit breaker.',
        citation: 'Generic guesswork (Never saw your repo)',
        lesson: 'Without codebase retrieval, the AI gives generic textbook advice.',
      },
      'clean-rag': {
        status: 'pass',
        answer: 'retryLoop.ts line 98 runs while(err.kind === TRANSIENT) with no max-attempt exit.',
        citation: 'Verified: src/checkout/retryLoop.ts:98',
        lesson: 'Retrieving the exact function turns vague advice into a concrete bug fix.',
      },
      'bad-chunk': {
        status: 'fail',
        answer: 'submitOrder() looks normal in the retrieved snippet.',
        citation: 'Blind token cut severed the catch/retry block',
        lesson: 'Code must be split by AST function boundaries, never blind character counts.',
        deepDiveTarget: { label: 'Fix This in Chunking Studio', page: 'chunking' },
      },
      'noise-flood': {
        status: 'warn',
        answer: 'Increase Redis timeout to 3000ms (fooled by stale docs and unit test mocks).',
        citation: 'Test mocks & old docs outranked real source code',
        lesson: 'Unfiltered code search pulls mocks and docs that confuse diagnosis.',
        deepDiveTarget: { label: 'Compare Dense vs Hybrid', page: 'embeddings' },
      },
      'multi-hop': {
        status: 'fail',
        answer: 'retryLoop.ts loops on TRANSIENT, yet I cannot trace which file sets READONLY.',
        citation: 'Vector embeddings miss exact symbol imports',
        lesson: 'For codebases, Agentic ripgrep + AST symbol jumping beats vector DBs.',
        deepDiveTarget: { label: 'Watch Agentic Code Search', page: 'agentic' },
      },
    },
  },
};

export const InteractiveRagSandbox: React.FC<InteractiveRagSandboxProps> = ({ onNavigate }) => {
  const [docId, setDocId] = useState<DocId>('policy');
  const [mode, setMode] = useState<ExperimentMode>('clean-rag');

  const scenario = SCENARIOS[docId];
  const chunks = scenario.chunksByMode[mode];
  const output = scenario.aiOutput[mode];
  const activeQuestion = mode === 'multi-hop' ? scenario.multiHopQuestion : scenario.question;

  return (
    <div className="space-y-6">
      <StudioPageHeader
        stepBadge="Module 01 (Start Here)"
        title="How RAG Works: Live Open-Book Playground"
        oneLiner="Pick a real document below, turn RAG on or off, then flip sabotage switches to watch exactly how and why real RAG systems fail."
        analogy="Think of RAG as an Open-Book Exam with a fast Librarian. Without RAG, the AI takes a closed-book test from old memory and guesses. With RAG, a librarian pulls the exact 2 relevant index cards and hands them to the AI right before it answers."
        accent="blue"
        rightSlot={
          <SegmentedControl
            layoutId="sandbox-doc"
            value={docId}
            onChange={setDocId}
            accent="ink"
            size="sm"
            options={[
              { id: 'policy', label: 'Policy PDF' },
              { id: 'medical', label: 'Medical Guide' },
              { id: 'code', label: 'Codebase' },
            ]}
          />
        }
      />

      {/* Interactive Experiment Control Strip */}
      <div className="studio-card p-4 bg-[var(--bg-subtle)]/65 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Run Live Experiment (Compare Healthy vs Broken)
        </div>
        <SegmentedControl
          layoutId="sandbox-mode"
          value={mode}
          onChange={setMode}
          accent={
            mode === 'clean-rag' ? 'emerald' : mode === 'no-rag' ? 'ink' : 'crimson'
          }
          size="sm"
          options={[
            { id: 'no-rag', label: '1. No RAG (Closed Book)' },
            { id: 'clean-rag', label: '2. Clean RAG' },
            { id: 'bad-chunk', label: 'Break Chunking' },
            { id: 'noise-flood', label: 'Flood Noise' },
            { id: 'multi-hop', label: '2-Hop Trap' },
          ]}
        />
      </div>

      {/* LIVE 3-COLUMN VISUAL CONVEYOR (Document -> Librarian Search -> AI Answer) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Column 1: Document + User Question (3 cols) */}
        <div className="lg:col-span-3 studio-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
              <FileText className="w-4 h-4 text-blue-600" />
              1. Source &amp; Question
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
              <div className="text-xs font-mono text-[var(--text-muted)]">PRIVATE FILE</div>
              <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                {scenario.fileName}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-500/8 border border-blue-500/25">
              <div className="text-xs font-mono font-bold text-blue-700 dark:text-blue-300">
                USER ASKS
              </div>
              <div className="text-sm sm:text-[15px] font-bold text-[var(--text-primary)] mt-1 leading-snug">
                {activeQuestion}
              </div>
            </div>
          </div>

          <div className="text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-color)]">
            Status:{' '}
            <strong className="text-[var(--text-primary)]">
              {mode === 'no-rag'
                ? 'Bypassed (Closed-Book)'
                : mode === 'clean-rag'
                ? 'Healthy Open-Book Flow'
                : 'Failure Injected'}
            </strong>
          </div>
        </div>

        {/* Column 2: The Librarian (Chunks & Vector Match) (5 cols) */}
        <div className="lg:col-span-5 studio-card p-5 studio-canvas flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
                <Search className="w-4 h-4 text-violet-600" />
                2. Librarian Index Cards (Retrieval)
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)]">
                {mode === 'no-rag' ? 'OFF' : `${chunks.filter((c) => c.selected).length} Sent to AI`}
              </span>
            </div>

            <motion.div
              key={`${docId}-${mode}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="space-y-2.5"
            >
              {chunks.map((chunk) => {
                const border =
                  chunk.kind === 'gold'
                    ? 'border-emerald-500 bg-emerald-500/8'
                    : chunk.kind === 'broken'
                    ? 'border-rose-500 bg-rose-500/8'
                    : chunk.kind === 'noise'
                    ? 'border-amber-500 bg-amber-500/8'
                    : 'border-[var(--border-color)] bg-[var(--bg-card)] opacity-65';

                return (
                  <div
                    key={chunk.id}
                    className={`p-3 rounded-xl border-2 transition-all ${border}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-[var(--text-primary)]">
                        {chunk.label}
                      </span>
                      {chunk.score > 0 && (
                        <span
                          className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                            chunk.selected
                              ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          Match {Math.round(chunk.score * 100)}%
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-mono text-[var(--text-primary)] leading-snug">
                      {chunk.snippet}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </div>

          <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5 pt-2">
            <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Highlighted cards become the AI open-book cheat sheet.</span>
          </div>
        </div>

        {/* Column 3: LLM Grounded Output & Lesson (4 cols) */}
        <motion.div
          key={`out-${docId}-${mode}`}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22 }}
          className={`lg:col-span-4 studio-card p-5 border-2 flex flex-col justify-between gap-4 ${
            output.status === 'pass'
              ? 'border-emerald-600/60'
              : output.status === 'warn'
              ? 'border-amber-500/70'
              : 'border-rose-600/60'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
                <Cpu className="w-4 h-4 text-[var(--text-primary)]" />
                3. AI Output
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold text-white ${
                  output.status === 'pass'
                    ? 'bg-emerald-600'
                    : output.status === 'warn'
                    ? 'bg-amber-600'
                    : 'bg-rose-600'
                }`}
              >
                {output.status === 'pass' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : output.status === 'warn' ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                {output.status === 'pass'
                  ? 'GROUNDED'
                  : output.status === 'warn'
                  ? 'CONFUSED'
                  : 'FAILED'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
              <p className="text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug">
                {output.answer}
              </p>
              <div className="mt-2 pt-2 border-t border-[var(--border-color)] text-xs font-mono text-[var(--text-muted)]">
                {output.citation}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-500/6 border border-blue-500/20">
              <div className="text-[11px] font-mono font-bold uppercase text-blue-700 dark:text-blue-300 mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Why This Happened
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{output.lesson}</p>
            </div>
          </div>

          {output.deepDiveTarget ? (
            <button
              type="button"
              onClick={() => onNavigate(output.deepDiveTarget!.page)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
            >
              {output.deepDiveTarget.label}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
            >
              See the Full Interactive Map
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
};
