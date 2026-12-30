import React, { useEffect, useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Edge,
  Handle,
  MarkerType,
  Node,
  NodeProps,
  Position,
  ReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  ArrowDown,
  ArrowRight,
  Layers,
  Map as MapIcon,
  Pause,
  Play,
} from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';

export type PageId =
  | 'basics'
  | 'overview'
  | 'chunking'
  | 'embeddings'
  | 'graphrag'
  | 'agentic'
  | 'systems'
  | 'context-rot'
  | 'pipeline'
  | 'compare'
  | 'myths'
  | 'taxonomy'
  | 'capabilities'
  | 'papers';

interface ReactFlowAtlasMapProps {
  onNavigate: (page: PageId) => void;
}

type TraceMode = 'naive' | 'graph' | 'agentic';

interface StageNodeData extends Record<string, unknown> {
  pageId: PageId;
  stepNum: number;
  stepLabel: string;
  title: string;
  shortHint: string;
  color: string;
  active: boolean;
  spotlight: boolean;
  riskTag?: string;
  onOpen: (id: PageId) => void;
}

const PipelineStageNode: React.FC<NodeProps<Node<StageNodeData>>> = ({ data }) => {
  return (
    <div
      onClick={() => data.onOpen(data.pageId)}
      className={`w-[214px] rounded-2xl bg-[var(--bg-card)] border-2 p-3.5 cursor-pointer transition-all hover:scale-[1.03] ${
        data.spotlight
          ? 'ring-4 ring-blue-500/35 shadow-xl scale-[1.04]'
          : 'shadow-sm'
      } ${data.active ? 'opacity-100' : 'opacity-35 hover:opacity-95'}`}
      style={{ borderColor: data.spotlight || data.active ? data.color : 'var(--border-color)' }}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2.5 !h-2.5 !bg-zinc-400 !border-2 !border-white"
      />

      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span
          className="px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold text-white"
          style={{ backgroundColor: data.color }}
        >
          {data.stepLabel}
        </span>
        {data.riskTag && (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-600 text-white">
            {data.riskTag}
          </span>
        )}
      </div>

      <div className="text-[15.5px] font-extrabold text-[var(--text-primary)] leading-snug">
        {data.title}
      </div>
      <div className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
        {data.shortHint}
      </div>

      <div
        className="mt-2.5 text-[11px] font-mono font-bold flex items-center gap-1"
        style={{ color: data.color }}
      >
        Explore Lab <ArrowRight className="w-3 h-3" />
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-zinc-900 dark:!bg-white !border-2 !border-white"
      />
    </div>
  );
};

const NODE_TYPES = { stageNode: PipelineStageNode };

interface StageSeed {
  id: PageId;
  stepNum: number;
  stepLabel: string;
  title: string;
  shortHint: string;
  x: number;
  y: number;
  color: string;
  traces: TraceMode[];
  riskInNaive?: string;
}

// PURE LEFT-TO-RIGHT 5-STAGE ARCHITECTURE (ZERO CONFUSING UNRELATED BOXES!)
const STAGE_SEEDS: StageSeed[] = [
  {
    id: 'chunking',
    stepNum: 1,
    stepLabel: 'STEP 1: SLICE',
    title: 'Chunking',
    shortHint: 'Cut raw PDFs into clean cards',
    x: 10,
    y: 175,
    color: '#7c3aed',
    traces: ['naive', 'graph', 'agentic'],
    riskInNaive: 'CUTS TEXT',
  },
  {
    id: 'embeddings',
    stepNum: 2,
    stepLabel: 'STEP 2A: VECTOR',
    title: 'Vector Search',
    shortHint: 'Find matches on meaning map',
    x: 295,
    y: 25,
    color: '#2563eb',
    traces: ['naive', 'graph', 'agentic'],
    riskInNaive: 'DRIFT',
  },
  {
    id: 'graphrag',
    stepNum: 2,
    stepLabel: 'STEP 2B: GRAPH',
    title: 'GraphRAG',
    shortHint: 'Follow entity links across docs',
    x: 295,
    y: 175,
    color: '#7c3aed',
    traces: ['graph', 'agentic'],
  },
  {
    id: 'agentic',
    stepNum: 2,
    stepLabel: 'STEP 2C: AGENT',
    title: 'Agentic Search',
    shortHint: 'Plan, grep, retry & verify',
    x: 295,
    y: 325,
    color: '#059669',
    traces: ['agentic'],
  },
  {
    id: 'systems',
    stepNum: 3,
    stepLabel: 'STEP 3: FILTER',
    title: 'Rerank & ACLs',
    shortHint: 'Cut noise, check security rules',
    x: 590,
    y: 175,
    color: '#d97706',
    traces: ['graph', 'agentic'],
  },
  {
    id: 'context-rot',
    stepNum: 4,
    stepLabel: 'STEP 4: BRAIN',
    title: 'LLM Attention',
    shortHint: 'Protect against Context Rot',
    x: 875,
    y: 175,
    color: '#e11d48',
    traces: ['naive', 'graph', 'agentic'],
    riskInNaive: 'ROT',
  },
  {
    id: 'pipeline',
    stepNum: 5,
    stepLabel: 'STEP 5: SCORE',
    title: 'Reliability Math',
    shortHint: 'Watch 7-stage errors multiply',
    x: 1155,
    y: 175,
    color: '#0a0a0a',
    traces: ['naive', 'graph', 'agentic'],
  },
];

const TOUR_CAPTIONS: Record<number, string> = {
  1: 'Step 1 (Slice): Your raw PDF is cut into clean topic cards so meaning stays intact.',
  2: 'Step 2 (Search): Your query pulls matching cards using Vectors, Knowledge Graphs, or Agentic tools.',
  3: 'Step 3 (Filter): A Cross-Encoder drops noisy decoys and ACL bitmaps block unauthorized files.',
  4: 'Step 4 (Brain): Clean Top-5 cards enter the LLM prompt in bookend order to beat Context Rot.',
  5: 'Step 5 (Score): Final reliability equals the product of every single stage before it.',
};

export const ReactFlowAtlasMap: React.FC<ReactFlowAtlasMapProps> = ({ onNavigate }) => {
  const [trace, setTrace] = useState<TraceMode>('graph');
  const [mobileView, setMobileView] = useState<'flow' | 'canvas'>('flow');
  const [playingStep, setPlayingStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activeStages = useMemo(() => STAGE_SEEDS.filter((s) => s.traces.includes(trace)), [trace]);
  const steps = useMemo(() => [...new Set(activeStages.map((s) => s.stepNum))], [activeStages]);
  const caption = trace === 'naive' && playingStep === 2
    ? 'Step 2 (Vector search): Search permitted documents only. Skip reranking and send matches directly to Step 4.'
    : TOUR_CAPTIONS[playingStep];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      const next = steps[steps.indexOf(playingStep) + 1];
      if (next === undefined) setIsPlaying(false);
      setPlayingStep(next ?? 0);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [isPlaying, playingStep, steps]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setPlayingStep(0);
    } else {
      setPlayingStep(steps[0]);
      setIsPlaying(true);
    }
  };

  const nodes: Node<StageNodeData>[] = useMemo(
    () =>
      STAGE_SEEDS.map((n) => ({
        id: n.id,
        type: 'stageNode',
        position: { x: n.x, y: n.y },
        data: {
          pageId: n.id,
          stepNum: n.stepNum,
          stepLabel: n.stepLabel,
          title: n.title,
          shortHint: n.shortHint,
          color: n.color,
          active: n.traces.includes(trace),
          spotlight: playingStep === n.stepNum && n.traces.includes(trace),
          riskTag: trace === 'naive' ? n.riskInNaive : undefined,
          onOpen: onNavigate,
        },
      })),
    [trace, playingStep, onNavigate],
  );

  const edges: Edge[] = useMemo(() => {
    const raw: {
      id: string;
      source: PageId;
      target: PageId;
      color: string;
      traces: TraceMode[];
      label?: string;
    }[] = [
      { id: 'e1', source: 'chunking', target: 'embeddings', color: '#2563eb', traces: ['naive', 'graph', 'agentic'] },
      { id: 'e2', source: 'chunking', target: 'graphrag', color: '#7c3aed', traces: ['graph', 'agentic'] },
      { id: 'e3', source: 'chunking', target: 'agentic', color: '#059669', traces: ['agentic'] },
      { id: 'e4n', source: 'embeddings', target: 'context-rot', color: '#e11d48', traces: ['naive'], label: 'Skips Rerank' },
      { id: 'e4', source: 'embeddings', target: 'systems', color: '#2563eb', traces: ['graph', 'agentic'] },
      { id: 'e5', source: 'graphrag', target: 'systems', color: '#7c3aed', traces: ['graph', 'agentic'] },
      { id: 'e6', source: 'agentic', target: 'systems', color: '#059669', traces: ['agentic'] },
      { id: 'e7', source: 'systems', target: 'context-rot', color: '#d97706', traces: ['graph', 'agentic'], label: 'Top-5 Only' },
      { id: 'e8', source: 'context-rot', target: 'pipeline', color: '#0a0a0a', traces: ['naive', 'graph', 'agentic'] },
      { id: 'e9', source: 'context-rot', target: 'agentic', color: '#059669', traces: ['agentic'], label: 'Retry Loop' },
    ];

    return raw
      .filter((e) => e.traces.includes(trace))
      .map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: true,
        type: 'smoothstep',
        label: e.label,
        labelStyle: { fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, fill: e.color },
        labelBgStyle: { fill: 'var(--bg-card)', fillOpacity: 0.96 },
        style: { stroke: e.color, strokeWidth: 2.8 },
        markerEnd: { type: MarkerType.ArrowClosed, color: e.color },
      }));
  }, [trace]);



  return (
    <div className="space-y-5">
      {/* Crisp Minimal Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
            Left-to-Right Architecture Blueprint
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
            Live RAG Pipeline Map
          </h1>
          <p className="text-base text-[var(--text-secondary)] mt-1">
            Follow a document left to right from Step 1 to Step 5. Click any box to enter its interactive lab.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer transition-colors shadow-xs"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            {isPlaying ? 'Stop Animation' : 'Animate Query'}
          </button>

          <SegmentedControl
            layoutId="map-mode"
            value={trace}
            onChange={(v) => {
              setTrace(v);
              setIsPlaying(false);
              setPlayingStep(0);
            }}
            accent={trace === 'naive' ? 'crimson' : trace === 'graph' ? 'violet' : 'emerald'}
            size="sm"
            options={[
              { id: 'naive', label: 'Simple RAG', badge: '31%' },
              { id: 'graph', label: 'Hybrid + Graph', badge: '79%' },
              { id: 'agentic', label: 'Agentic', badge: '93%' },
            ]}
          />
        </div>
      </div>

      {/* Live Animated Narration Strip (Shows what each step does!) */}
      <div className="px-4 py-3 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm sm:text-[15px] font-semibold text-[var(--text-primary)]">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              isPlaying ? 'bg-blue-600 animate-ping' : 'bg-emerald-600'
            }`}
          />
          <span aria-live="polite">
            {playingStep > 0
              ? caption
              : 'Tap "Animate Query" to watch data flow Step 1 to Step 5, or click any stage box to test it.'}
          </span>
        </div>

        {/* Stepper dots for quick spotlighting */}
        <div className="flex items-center gap-1">
          {steps.map((n) => (
            <button
              key={n}
              aria-pressed={playingStep === n}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setPlayingStep(playingStep === n ? 0 : n);
              }}
              className={`w-7 h-7 rounded-full font-mono text-xs font-bold cursor-pointer transition-all ${
                playingStep === n
                  ? 'bg-blue-600 text-white scale-110'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-blue-500'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Clean Toggle (Step Flow vs Zoom Canvas) */}
      <div className="flex md:hidden items-center justify-between">
        <span className="text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
          Display
        </span>
        <div className="inline-flex p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)]">
          <button
            type="button"
            onClick={() => setMobileView('flow')}
            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              mobileView === 'flow'
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Step Flow
          </button>
          <button
            type="button"
            onClick={() => setMobileView('canvas')}
            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              mobileView === 'canvas'
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" /> Zoom Map
          </button>
        </div>
      </div>

      {/* Mobile Effortless Vertical Step Flow */}
      {mobileView === 'flow' && (
        <div className="flex flex-col items-center gap-1.5 md:hidden">
          {activeStages.map((st, idx) => (
            <React.Fragment key={st.id}>
              <button
                type="button"
                aria-current={playingStep === st.stepNum ? 'step' : undefined}
                onClick={() => onNavigate(st.id)}
                className="aria-[current=step]:ring-4 aria-[current=step]:ring-blue-500/30 w-full p-4 rounded-2xl bg-[var(--bg-card)] border-2 text-left flex items-center justify-between gap-3 cursor-pointer"
                style={{ borderColor: st.color }}
              >
                <div>
                  <span
                    className="inline-block px-2 py-0.5 rounded text-[10.5px] font-mono font-bold text-white mb-1"
                    style={{ backgroundColor: st.color }}
                  >
                    {st.stepLabel}
                  </span>
                  <div className="text-base font-extrabold text-[var(--text-primary)]">{st.title}</div>
                  <div className="text-sm text-[var(--text-secondary)]">{st.shortHint}</div>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0" style={{ color: st.color }} />
              </button>
              {idx < activeStages.length - 1 && (
                <ArrowDown className="w-4 h-4 text-[var(--text-muted)]" />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Clean Uncluttered React Flow Canvas (Desktop + Mobile Zoom Option) */}
      <div
        className={`studio-card-bold overflow-hidden h-[500px] sm:h-[540px] ${
          mobileView === 'flow' ? 'hidden md:block' : 'block'
        }`}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.4}
          maxZoom={1.75}
          nodesDraggable={false}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={22} size={1.15} color="var(--grid-dot)" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
};
