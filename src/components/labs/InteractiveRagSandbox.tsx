import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Scissors, Layers, Unplug, Network, ArrowRight, Sparkles, ChevronDown, Code2, Stethoscope, MessageCircleQuestion } from "lucide-react";
import { StageArt } from "../ui/StageArt";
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
        { id: 'm1', label: 'Card 2 (p.4)', snippet: '2026 remote stipend for full-time staff at Tier-A entities: $2,400/yr.', score: 0.91, selected: true, kind: 'gold' },
        { id: 'm2', label: 'Missing Bridge Doc!', snippet: 'Entity_Tiers.pdf (Berlin = Tier-B) was NEVER retrieved.', score: 0.29, selected: false, kind: 'broken' },
      ],
    },
    aiOutput: {
      'no-rag': {
        status: 'fail',
        answer: 'Typical company stipends are around $500 to $1,000 per year.',
        citation: 'No source supplied',
        lesson: 'Without retrieval, the model has no handbook to check. Here it guesses a plausible amount.',
      },
      'clean-rag': {
        status: 'pass',
        answer: 'Your 2026 remote office stipend is $2,400 per year for full-time staff.',
        citation: 'Verified: HR_Handbook_2026.pdf (Page 4)',
        lesson: 'Retrieval-augmented generation (RAG) gives the model relevant text before it answers. Page 4 supplies both the amount and who qualifies.',
      },
      'bad-chunk': {
        status: 'fail',
        answer: 'The document mentions a 2026 stipend, though no dollar amount is provided.',
        citation: 'Broken chunk boundary sheared the number off',
        lesson: 'The first passage ends before the amount. Open Retrieval to see which half was left out.',
        deepDiveTarget: { label: 'Fix This in Chunking Studio', page: 'chunking' },
      },
      'noise-flood': {
        status: 'warn',
        answer: 'The stipend may be $1,000 or paused (confused by outdated 2022 and 2023 drafts).',
        citation: 'Context Rot: 12 noisy chunks drowned Page 4',
        lesson: 'The old draft outranks the current handbook. Filter by year or rerank the passages before answering.',
        deepDiveTarget: { label: 'Explore Context Rot Lab', page: 'context-rot' },
      },
      'multi-hop': {
        status: 'fail',
        answer: 'Full-time Tier-A staff get $2,400, yet I cannot tell which tier Berlin belongs to.',
        citation: 'Single vector search missed bridge file Entity_Tiers.pdf',
        lesson: 'The model needs the Berlin tier and the contractor eligibility rule. Neither appears in the retrieved passage.',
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
        lesson: 'A drug warning alone cannot tell us which medications this fictional patient takes.',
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
        lesson: 'The split hides the retry loop. Keeping the whole function together can preserve the error handler.',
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
        lesson: 'Follow the caller into redisErrors.ts to find where READONLY becomes TRANSIENT.',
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
  const [stage,setStage] = useState(3);
  const selected = chunks.filter(c=>c.selected);
  const success = output.status==='pass';
  const skipped = mode==='no-rag';
  const modes = [
    ['clean-rag','Clean RAG',CheckCircle2],['no-rag','No RAG',Unplug],
    ['bad-chunk','Split evidence',Scissors],['noise-flood','Extra noise',Layers],['multi-hop','Missing link',Network]
  ] as const;
  const sources = [['policy','Policy PDF',FileText],['medical','Medical guide',Stethoscope],['code','Codebase',Code2]] as const;
  const labels = ['Question','Retrieval','AI model','Answer'];
  const result = success?'Grounded':output.status==='warn'?'Conflicting':'Unsupported';
  const notes = ['User input',skipped?'Skipped':mode==='bad-chunk'?'Cut short':mode==='multi-hop'?'Incomplete':mode==='noise-flood'?'Mixed results':'Best match',
    skipped?'Memory only':`${selected.length} passage${selected.length===1?'':'s'} supplied`,result];

  return <div className="sandbox">
    <div className="lab-top">
      <div><span className="eyebrow">Module 01 / 13</span>
        <h1>RAG Playground</h1></div>
      <div className="sources" role="group" aria-label="Example source">
        {sources.map(([id,name,Icon])=><button key={id} aria-pressed={docId===id}
          onClick={()=>setDocId(id)}><Icon/>{name}</button>)}
      </div>
    </div>
    <section className="board" aria-label="Retrieval-augmented generation simulation">
      <div className="experiments" role="group" aria-label="Experiment">
        {modes.map(([id,name,Icon])=><button key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>
          <Icon/>{name}</button>)}
      </div>
      <div className="flow">
        <div className="query"><MessageCircleQuestion/>{activeQuestion}</div>
        <div className="stages">
          {labels.map((name,i)=><button key={name} aria-pressed={stage===i}
            onClick={()=>setStage(i)} className={skipped&&i===1?'offline':''}>
            <StageArt step={i} failed={!success && i===3} skipped={skipped && i===1}/>
            <strong>{name}</strong><small>{notes[i]}</small>
            {i!==3 && <span className="wire"><ArrowRight/></span>}
          </button>)}
        </div>
      </div>
      <div className="inspector" aria-live="polite">
        {stage===0 && <div><b>Search in {scenario.fileName}</b><p>{activeQuestion}</p></div>}
        {stage===1 && <div className="matches">{chunks.map(c=><div key={c.id}>
          <b>{c.label} {c.selected && ' · Sent to AI'}</b>
          {!skipped && <div className="score">Match <meter aria-label="Similarity" value={c.score}/>{Math.round(100*c.score)}%</div>}
          <p>{c.snippet}</p></div>)}</div>}
        {stage===2 && <div><b>Model input</b><p>{activeQuestion}</p>
          {selected.map(c=><blockquote key={c.id}>{c.snippet}</blockquote>)}
          {skipped && <p>No passages supplied</p>}</div>}
        {stage===3 && <div className="comparison">
          <div><b><FileText/>Retrieved evidence</b>
            {selected.length ? selected.map(c=><p key={c.id}>{c.snippet}</p>) : <p>No document searched.</p>}
            <small>{scenario.fileName}</small>
          </div>
          <div className={success?'grounded':'warning'}>
            <b><Sparkles/>AI answer <span>{success?<CheckCircle2/>:<AlertTriangle/>}{result}</span></b>
            <p>{output.answer}</p><small>{output.citation}</small>
          </div></div>}
      </div>
    </section>
    <details className="lesson"><summary><ChevronDown/>Why this happens
      <small>Simulated {docId==='medical'?'· Fictional drug, no medical advice':'examples'}</small></summary>
      <p>{output.lesson}</p>
      {output.deepDiveTarget && <button onClick={()=>onNavigate(output.deepDiveTarget!.page)}>{output.deepDiveTarget.label}<ArrowRight/></button>}
    </details>
  </div>
};
