import React, { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Edge,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowRight, Layers, Map as MapIcon } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

export type PageId =
  | 'basics'
  | 'overview'
  | 'pipeline'
  | 'chunking'
  | 'embeddings'
  | 'graphrag'
  | 'context-rot'
  | 'agentic'
  | 'taxonomy'
  | 'systems'
  | 'myths'
  | 'capabilities'
  | 'papers';

interface ReactFlowAtlasMapProps {
  onNavigate: (page: PageId) => void;
}

type TraceMode = 'naive' | 'graph' | 'agentic';

interface AtlasNodeData extends Record<string, unknown> {
  pageId: PageId;
  num: string;
  zone: string;
  title: string;
  subtitle: string;
  color: string;
  active: boolean;
  riskBadge?: boolean;
  onOpen: (id: PageId) => void;
}

const AtlasFlowNode: React.FC<NodeProps<Node<AtlasNodeData>>> = ({ data }) => {
  return (
    <div
      onClick={() => data.onOpen(data.pageId)}
      className={`w-[228px] rounded-2xl bg-[var(--bg-card)] border-2 p-3.5 cursor-pointer transition-all hover:scale-[1.03] shadow-sm ${
        data.active ? 'opacity-100' : 'opacity-45 hover:opacity-95'
      }`}
      style={{ borderColor: data.active ? data.color : 'var(--border-color)' }}
    >
      <Handle type="target" position={Position.Left} className="!w-2.5 !h-2.5 !bg-zinc-400 !border-2 !border-white" />
      <Handle type="target" position={Position.Top} id="top" className="!w-2.5 !h-2.5 !bg-zinc-400 !border-2 !border-white" />

      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span
          className="px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold text-white"
          style={{ backgroundColor: data.color }}
        >
          {data.num} {data.zone}
        </span>
        {data.riskBadge && (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-600 text-white">
            FAILS
          </span>
        )}
      </div>

      <div className="text-[15px] font-extrabold text-[var(--text-primary)] leading-snug">
        {data.title}
      </div>
      <div className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
        {data.subtitle}
      </div>

      <div
        className="mt-2.5 text-[11px] font-mono font-bold flex items-center gap-1"
        style={{ color: data.color }}
      >
        Open Lab <ArrowRight className="w-3 h-3" />
      </div>

      <Handle type="source" position={Position.Right} className="!w-2.5 !h-2.5 !bg-zinc-900 dark:!bg-white !border-2 !border-white" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="!w-2.5 !h-2.5 !bg-zinc-900 dark:!bg-white !border-2 !border-white" />
    </div>
  );
};

const NODE_TYPES = { atlasNode: AtlasFlowNode };

interface NodeSeed {
  id: PageId;
  num: string;
  zone: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  color: string;
  traces: TraceMode[];
  riskInNaive?: boolean;
}

const NODE_SEEDS: NodeSeed[] = [
  { id: 'pipeline', num: '03', zone: 'INGEST', title: '7-Stage Cascade', subtitle: 'How 85% per stage drops to 24%', x: 20, y: 40, color: '#2563eb', traces: ['naive', 'graph', 'agentic'], riskInNaive: true },
  { id: 'chunking', num: '04', zone: 'SLICE', title: 'Chunking Studio', subtitle: 'Cookbook cards vs blind cuts', x: 20, y: 220, color: '#7c3aed', traces: ['naive', 'graph', 'agentic'], riskInNaive: true },
  { id: 'embeddings', num: '05', zone: 'VECTORS', title: 'Latent Space & ANN', subtitle: 'Anisotropy, RRF, ColBERT', x: 320, y: 20, color: '#0891b2', traces: ['naive', 'graph', 'agentic'], riskInNaive: true },
  { id: 'graphrag', num: '06', zone: 'GRAPH', title: 'GraphRAG & Limits', subtitle: 'Leiden, HippoRAG, Supernodes', x: 320, y: 195, color: '#7c3aed', traces: ['graph', 'agentic'] },
  { id: 'agentic', num: '08', zone: 'AGENT', title: 'Agentic Search', subtitle: 'CRAG, ripgrep, Tool Loops', x: 320, y: 370, color: '#059669', traces: ['agentic'] },
  { id: 'systems', num: '11', zone: 'GATE', title: 'SLMs & Hard Systems', subtitle: 'Rerank, ACLs, CDC, Injection', x: 625, y: 115, color: '#d97706', traces: ['graph', 'agentic'] },
  { id: 'context-rot', num: '07', zone: 'ATTENTION', title: 'Context Rot Lab', subtitle: 'Attention Trough & RULER', x: 985, y: 115, color: '#e11d48', traces: ['naive', 'graph', 'agentic'], riskInNaive: true },
  { id: 'myths', num: '10', zone: 'TRUTH', title: 'Myth-Busting Arena', subtitle: '7 Viral RAG Myths vs Reality', x: 625, y: 325, color: '#e11d48', traces: ['naive', 'graph', 'agentic'] },
  { id: 'taxonomy', num: '09', zone: 'ATLAS', title: 'All 23 Techniques', subtitle: 'Interactive Constellation', x: 985, y: 325, color: '#4f46e5', traces: ['naive', 'graph', 'agentic'] },
  { id: 'capabilities', num: '12', zone: 'DECIDE', title: 'Can / Cannot & Stack', subtitle: 'Architecture Recommender', x: 320, y: 550, color: '#059669', traces: ['naive', 'graph', 'agentic'] },
  { id: 'papers', num: '13', zone: 'PAPERS', title: 'Research Papers', subtitle: '16 Landmark Papers (2020-26)', x: 625, y: 550, color: '#18181b', traces: ['naive', 'graph', 'agentic'] },
];

export const ReactFlowAtlasMap: React.FC<ReactFlowAtlasMapProps> = ({ onNavigate }) => {
  const [trace, setTrace] = useState<TraceMode>('graph');
  const [mobileView, setMobileView] = useState<'cards' | 'canvas'>('cards');

  const nodes: Node<AtlasNodeData>[] = useMemo(
    () =>
      NODE_SEEDS.map((n) => ({
        id: n.id,
        type: 'atlasNode',
        position: { x: n.x, y: n.y },
        data: {
          pageId: n.id,
          num: n.num,
          zone: n.zone,
          title: n.title,
          subtitle: n.subtitle,
          color: n.color,
          active: n.traces.includes(trace),
          riskBadge: trace === 'naive' && Boolean(n.riskInNaive),
          onOpen: onNavigate,
        },
      })),
    [trace, onNavigate],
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
      { id: 'e1', source: 'pipeline', target: 'embeddings', color: '#0891b2', traces: ['naive', 'graph', 'agentic'] },
      { id: 'e2', source: 'chunking', target: 'graphrag', color: '#7c3aed', traces: ['graph', 'agentic'] },
      { id: 'e3', source: 'chunking', target: 'agentic', color: '#059669', traces: ['agentic'] },
      { id: 'e4', source: 'embeddings', target: 'systems', color: '#0891b2', traces: ['graph', 'agentic'] },
      { id: 'e4n', source: 'embeddings', target: 'context-rot', color: '#e11d48', traces: ['naive'], label: 'Skips Rerank & ACLs' },
      { id: 'e5', source: 'graphrag', target: 'systems', color: '#7c3aed', traces: ['graph', 'agentic'] },
      { id: 'e6', source: 'agentic', target: 'systems', color: '#059669', traces: ['agentic'] },
      { id: 'e7', source: 'systems', target: 'context-rot', color: '#d97706', traces: ['graph', 'agentic'], label: 'Clean Top-5' },
      { id: 'e8', source: 'context-rot', target: 'agentic', color: '#059669', traces: ['agentic'], label: 'Self-Critique Loop' },
      { id: 'e9', source: 'systems', target: 'myths', color: '#e11d48', traces: ['naive', 'graph', 'agentic'] },
      { id: 'e10', source: 'myths', target: 'taxonomy', color: '#4f46e5', traces: ['naive', 'graph', 'agentic'] },
      { id: 'e11', source: 'myths', target: 'capabilities', color: '#059669', traces: ['naive', 'graph', 'agentic'] },
      { id: 'e12', source: 'capabilities', target: 'papers', color: '#52525b', traces: ['naive', 'graph', 'agentic'] },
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
        labelBgStyle: { fill: 'var(--bg-card)', fillOpacity: 0.95 },
        style: { stroke: e.color, strokeWidth: 2.5 },
        markerEnd: { type: MarkerType.ArrowClosed, color: e.color },
      }));
  }, [trace]);

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 02 (Big Picture)"
        title="Interactive System Map (Powered by React Flow)"
        oneLiner="Smoothly pan, zoom, and inspect how every retrieval paradigm connects. Click any node to open its interactive lab."
        analogy="Think of this map like a subway blueprint of an AI brain: Naive RAG takes one rickety express track straight into Context Rot, while Hybrid + GraphRAG and Agentic Search add express interchanges, security gates, and verification loops."
        accent="blue"
        rightSlot={
          <SegmentedControl
            layoutId="rf-trace"
            value={trace}
            onChange={setTrace}
            accent={trace === 'naive' ? 'crimson' : trace === 'graph' ? 'violet' : 'emerald'}
            size="sm"
            options={[
              { id: 'naive', label: 'Naive RAG', badge: '31%' },
              { id: 'graph', label: 'Hybrid + Graph', badge: '79%' },
              { id: 'agentic', label: 'Agentic Loop', badge: '93%' },
            ]}
          />
        }
      />

      {/* Mobile-only clean view switcher so phone users never squint at tiny zoomed nodes */}
      <div className="flex md:hidden items-center justify-between gap-2">
        <span className="text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
          Mobile View
        </span>
        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
          <button
            type="button"
            onClick={() => setMobileView('cards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              mobileView === 'cards'
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Clean Cards
          </button>
          <button
            type="button"
            onClick={() => setMobileView('canvas')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              mobileView === 'canvas'
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" /> Zoom Canvas
          </button>
        </div>
      </div>

      {/* Mobile Clean Touch Cards View */}
      {mobileView === 'cards' && (
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {NODE_SEEDS.map((n) => {
            const active = n.traces.includes(trace);
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => onNavigate(n.id)}
                className={`p-4 rounded-2xl bg-[var(--bg-card)] border-2 text-left flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'opacity-100' : 'opacity-50'
                }`}
                style={{ borderColor: active ? n.color : 'var(--border-color)' }}
              >
                <div>
                  <span
                    className="inline-block px-2 py-0.5 rounded text-[10.5px] font-mono font-bold text-white mb-1"
                    style={{ backgroundColor: n.color }}
                  >
                    {n.num} {n.zone}
                  </span>
                  <div className="text-base font-extrabold text-[var(--text-primary)]">{n.title}</div>
                  <div className="text-sm text-[var(--text-secondary)]">{n.subtitle}</div>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0" style={{ color: n.color }} />
              </button>
            );
          })}
        </div>
      )}

      {/* Silky Native React Flow Interactive Canvas (always shown on md+, toggleable on mobile) */}
      <div
        className={`studio-card-bold overflow-hidden h-[560px] sm:h-[610px] ${
          mobileView === 'cards' ? 'hidden md:block' : 'block'
        }`}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.14 }}
          minZoom={0.35}
          maxZoom={1.75}
          nodesDraggable={false}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={22} size={1.2} color="var(--grid-dot)" />
          <Controls showInteractive={false} />
          <MiniMap
            pannable
            zoomable
            nodeColor={(node) => (node.data as AtlasNodeData)?.color || '#2563eb'}
            maskColor="rgba(0,0,0,0.06)"
            className="hidden sm:block"
          />
        </ReactFlow>
      </div>
    </div>
  );
};
