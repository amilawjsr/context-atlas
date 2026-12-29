import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  Gauge,
  Layers,
  RotateCcw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { PIPELINE_STAGES } from '../../data/ragData';

interface Preset {
  id: string;
  label: string;
  badge: string;
  description: string;
  values: number[];
}

const PRESETS: Preset[] = [
  {
    id: 'naive',
    label: 'Naive Prototype',
    badge: '24% E2E',
    description: 'Raw PyPDF extract + fixed 512-char split + general embeddings + dense Top-10 + no reranker.',
    values: [82, 78, 80, 76, 84, 82, 88],
  },
  {
    id: 'dirty-pdf',
    label: 'Dirty Enterprise PDFs',
    badge: '20% E2E',
    description: 'Scanned multi-column tables + orphaned pronouns poison every downstream stage before search even runs.',
    values: [64, 70, 82, 80, 88, 84, 90],
  },
  {
    id: 'hybrid-rerank',
    label: 'Hybrid + Rerank',
    badge: '61% E2E',
    description: 'Layout-aware parsing + contextual chunks + Hybrid BM25/Dense + Cross-Encoder Top-5 + bookend packing.',
    values: [94, 93, 92, 92, 95, 93, 93],
  },
  {
    id: 'agentic-prod',
    label: 'Optimized + Verify',
    badge: '77% E2E',
    description: 'VLM parsing + Contextual/Late chunking + Domain embeddings + Agentic retry + NLI citation check.',
    values: [97, 96, 95, 96, 97, 96, 97],
  },
];

export const PipelineCascadeLab: React.FC = () => {
  const [accuracies, setAccuracies] = useState<number[]>(
    PIPELINE_STAGES.map((s) => s.defaultAccuracy),
  );
  const [selectedIdx, setSelectedIdx] = useState<number>(2);
  const [activePreset, setActivePreset] = useState<string>('custom');

  const cumulative = useMemo(() => {
    let running = 1;
    return accuracies.map((acc) => {
      running = running * (acc / 100);
      return running * 100;
    });
  }, [accuracies]);

  const endToEnd = cumulative[cumulative.length - 1];
  const noiseAccumulated = 100 - endToEnd;

  const weakestIdx = useMemo(() => {
    let minI = 0;
    accuracies.forEach((v, i) => {
      if (v < accuracies[minI]) minI = i;
    });
    return minI;
  }, [accuracies]);

  const selectedStage = PIPELINE_STAGES[selectedIdx];

  const applyPreset = (preset: Preset) => {
    setAccuracies([...preset.values]);
    setActivePreset(preset.id);
  };

  const handleSlider = (idx: number, val: number) => {
    const next = [...accuracies];
    next[idx] = val;
    setAccuracies(next);
    setActivePreset('custom');
  };

  const statusColor =
    endToEnd >= 70
      ? 'text-emerald-600 dark:text-emerald-400'
      : endToEnd >= 45
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-6">
      {/* Preset Control Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset)}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                activePreset === preset.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-blue-500/60'
              }`}
            >
              <span>{preset.label}</span>
              <span
                className={`font-mono text-xs px-1.5 py-0.5 rounded-md ${
                  activePreset === preset.id
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {preset.badge}
              </span>
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            setAccuracies(PIPELINE_STAGES.map((s) => s.defaultAccuracy));
            setActivePreset('custom');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-subtle)] border border-[var(--border-color)] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>

      {/* Main Visual Stage: Animated 7-Node Flow + Compounding Survival Curve */}
      <div className="atlas-card overflow-hidden">
        {/* Top Live Telemetry Bar */}
        <div className="px-5 py-4 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Gauge className="w-5 h-5 text-[var(--accent-blue)]" />
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Multiplicative Survival Formula: P(answer) = ∏ pᵢ
              </div>
              <div className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                Even strong 85% stages compound into catastrophic failure across 7 hops
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right">
              <div className="text-xs font-mono uppercase text-[var(--text-muted)]">
                End-to-End Reliability
              </div>
              <div className={`text-3xl font-extrabold font-mono leading-none mt-1 ${statusColor}`}>
                {endToEnd.toFixed(1)}%
              </div>
            </div>
            <div className="h-10 w-px bg-[var(--border-color)]" />
            <div className="text-right">
              <div className="text-xs font-mono uppercase text-[var(--text-muted)]">
                Compounded Error / Noise
              </div>
              <div className="text-2xl font-bold font-mono leading-none mt-1 text-rose-600 dark:text-rose-400">
                {noiseAccumulated.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Pipeline SVG Flow Canvas */}
        <div className="blueprint-grid p-4 sm:p-6 overflow-x-auto">
          <div className="min-w-[860px]">
            <svg
              viewBox="0 0 1050 302"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive 7-stage RAG pipeline reliability cascade"
            >
              <defs>
                <linearGradient id="survivalArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="survivalLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="50%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor={endToEnd >= 65 ? '#059669' : endToEnd >= 45 ? '#d97706' : '#dc2626'} />
                </linearGradient>
              </defs>

              {/* Connecting Animated Signal Pipes */}
              {PIPELINE_STAGES.slice(0, -1).map((stage, idx) => {
                const x1 = 96 + idx * 146 + 61;
                const x2 = 96 + (idx + 1) * 146 - 61;
                const surv = cumulative[idx];
                const strokeColor =
                  surv >= 70 ? '#10b981' : surv >= 45 ? '#f59e0b' : '#ef4444';
                return (
                  <g key={`pipe-${stage.id}`}>
                    <line
                      x1={x1}
                      y1={66}
                      x2={x2}
                      y2={66}
                      stroke="var(--border-strong)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <line
                      x1={x1}
                      y1={66}
                      x2={x2}
                      y2={66}
                      stroke={strokeColor}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      className="animate-dash-flow"
                    />
                  </g>
                );
              })}

              {/* 7 Clickable Stage Nodes */}
              {PIPELINE_STAGES.map((stage, idx) => {
                const cx = 96 + idx * 146;
                const isSelected = selectedIdx === idx;
                const isWeakest = weakestIdx === idx;
                const acc = accuracies[idx];
                const ringColor =
                  acc >= 90 ? '#10b981' : acc >= 80 ? '#3b82f6' : acc >= 70 ? '#f59e0b' : '#ef4444';

                return (
                  <g
                    key={stage.id}
                    onClick={() => setSelectedIdx(idx)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <rect
                        x={cx - 66}
                        y={18}
                        width={132}
                        height={96}
                        rx={16}
                        fill="none"
                        stroke={stage.color}
                        strokeWidth="2.5"
                        strokeDasharray="5 4"
                      />
                    )}

                    <rect
                      x={cx - 61}
                      y={23}
                      width={122}
                      height={86}
                      rx={13}
                      fill="var(--bg-card)"
                      stroke={isSelected ? stage.color : 'var(--border-strong)'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />

                    {/* Stage number pill */}
                    <rect
                      x={cx - 52}
                      y={31}
                      width={26}
                      height={18}
                      rx={6}
                      fill={stage.color}
                    />
                    <text
                      x={cx - 39}
                      y={44}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      0{stage.index}
                    </text>

                    {/* Weakest bottleneck tag cleanly separated */}
                    {isWeakest && (
                      <g>
                        <rect
                          x={cx - 20}
                          y={31}
                          width={72}
                          height={18}
                          rx={6}
                          fill="#dc2626"
                        />
                        <text
                          x={cx + 16}
                          y={43.5}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="9"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          BOTTLENECK
                        </text>
                      </g>
                    )}

                    {/* Stage Name */}
                    <text
                      x={cx}
                      y={71}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {stage.shortName}
                    </text>

                    {/* Stage Accuracy Pill */}
                    <text
                      x={cx}
                      y={95}
                      textAnchor="middle"
                      fill={ringColor}
                      fontSize="15"
                      fontWeight="800"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {acc}%
                    </text>
                  </g>
                );
              })}

              {/* Compounding Survival Decay Curve Below */}
              <g transform="translate(0, 140)">
                <text
                  x="16"
                  y="12"
                  fill="var(--text-muted)"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  CUMULATIVE SIGNAL SURVIVAL (%)
                </text>

                {/* Horizontal Grid Lines (100%, 50%, 0%) */}
                {[100, 50, 0].map((tick) => {
                  const y = 34 + ((100 - tick) / 100) * 105;
                  return (
                    <g key={tick}>
                      <line
                        x1="62"
                        y1={y}
                        x2="995"
                        y2={y}
                        stroke="var(--border-color)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x="52"
                        y={y + 4}
                        textAnchor="end"
                        fill="var(--text-muted)"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {/* Filled Area */}
                <path
                  d={`M 96 ${34 + ((100 - cumulative[0]) / 100) * 105} ${cumulative
                    .map((val, idx) => `L ${96 + idx * 146} ${34 + ((100 - val) / 100) * 105}`)
                    .join(' ')} L ${96 + 6 * 146} 139 L 96 139 Z`}
                  fill="url(#survivalArea)"
                />

                {/* Curve Path */}
                <path
                  d={`M 96 ${34 + ((100 - cumulative[0]) / 100) * 105} ${cumulative
                    .map((val, idx) => `L ${96 + idx * 146} ${34 + ((100 - val) / 100) * 105}`)
                    .join(' ')}`}
                  fill="none"
                  stroke="url(#survivalLine)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data Points & Cumulative Labels */}
                {cumulative.map((val, idx) => {
                  const cx = 96 + idx * 146;
                  const cy = 34 + ((100 - val) / 100) * 105;
                  const isSelected = idx === selectedIdx;
                  return (
                    <g
                      key={`pt-${idx}`}
                      onClick={() => setSelectedIdx(idx)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 8 : 5.5}
                        fill="var(--bg-card)"
                        stroke={PIPELINE_STAGES[idx].color}
                        strokeWidth={isSelected ? 3.5 : 2.5}
                      />
                      <rect
                        x={cx - 24}
                        y={cy - 28}
                        width={48}
                        height={20}
                        rx={6}
                        fill="var(--bg-card)"
                        stroke="var(--border-color)"
                      />
                      <text
                        x={cx}
                        y={cy - 14}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="11.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {val.toFixed(0)}%
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
          <p className="text-xs font-mono text-[var(--text-muted)] mt-2 text-center sm:hidden">
            ← Swipe horizontally to inspect all 7 stages →
          </p>
        </div>

        {/* Per-Stage Interactive Sliders Strip */}
        <div className="p-5 border-t border-[var(--border-color)] bg-[var(--bg-card)]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold uppercase tracking-wider font-mono text-[var(--text-muted)] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[var(--accent-blue)]" />
              Tune Each Stage Reliability (Click Any Stage to Inspect Anatomy)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <div
                  key={stage.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/20'
                      : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/50 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {stage.index}. {stage.shortName}
                    </span>
                    <span className="text-xs font-mono font-bold text-[var(--accent-blue)]">
                      {accuracies[idx]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={45}
                    max={99}
                    value={accuracies[idx]}
                    onChange={(e) => handleSlider(idx, Number(e.target.value))}
                    className="atlas-slider"
                    aria-label={`${stage.name} reliability`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Stage Deep Visual Anatomy Panel */}
      <div className="atlas-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border-color)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-white"
                style={{ backgroundColor: selectedStage.color }}
              >
                STAGE 0{selectedStage.index}
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                {selectedStage.barnettFailure}
              </span>
            </div>
            <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
              {selectedStage.name}
            </h3>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-1">
              {selectedStage.whatHappens}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedIdx((selectedIdx + 6) % 7)}
              className="px-3 py-2 rounded-lg text-sm font-semibold border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              ← Prev
            </button>
            <button
              onClick={() => setSelectedIdx((selectedIdx + 1) % 7)}
              className="px-3 py-2 rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-page)] hover:opacity-90 cursor-pointer flex items-center gap-1"
            >
              Next Stage <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Noise Injected Callout */}
        <div className="my-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
          <Flame className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Noise &amp; Distortion Injected Here
            </div>
            <p className="text-base text-[var(--text-primary)] mt-0.5 font-medium">
              {selectedStage.noiseAdded}
            </p>
          </div>
        </div>

        {/* Side-by-side Failure Modes vs Optimizations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 sm:p-5 rounded-xl bg-rose-500/5 border border-rose-500/20">
            <h4 className="text-base font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5" />
              Where Things Go Wrong
            </h4>
            <ul className="space-y-2.5">
              {selectedStage.whereItBreaks.map((item, i) => (
                <li
                  key={i}
                  className="text-[15.5px] sm:text-base text-[var(--text-secondary)] flex items-start gap-2.5 leading-snug"
                >
                  <span className="mt-1.5 w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
            <h4 className="text-base font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2 mb-3">
              <Wrench className="w-5 h-5" />
              Where Optimization Happens
            </h4>
            <ul className="space-y-2.5">
              {selectedStage.optimizations.map((item, i) => (
                <li
                  key={i}
                  className="text-[15.5px] sm:text-base text-[var(--text-secondary)] flex items-start gap-2.5 leading-snug"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Insight Bar */}
        <div className="mt-5 pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[var(--accent-violet)]" />
            Improving the weakest bottleneck stage always delivers the highest multiplicative gain.
          </span>
          <span className="font-mono text-xs">
            Weakest Stage: #{weakestIdx + 1} {PIPELINE_STAGES[weakestIdx].shortName} ({accuracies[weakestIdx]}%)
          </span>
        </div>
      </div>
    </div>
  );
};
