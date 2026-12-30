import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Flame, RotateCcw, Wrench } from 'lucide-react';
import { PIPELINE_STAGES } from '../../data/ragData';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type PresetId = 'naive' | 'dirty-pdf' | 'hybrid-rerank' | 'agentic-prod';

const PRESET_VALUES: Record<PresetId, number[]> = {
  naive: [82, 78, 80, 76, 84, 82, 88],
  'dirty-pdf': [64, 70, 82, 80, 88, 84, 90],
  'hybrid-rerank': [94, 93, 92, 92, 95, 93, 93],
  'agentic-prod': [97, 96, 95, 96, 97, 96, 97],
};

export const PipelineCascadeLab: React.FC = () => {
  const [accuracies, setAccuracies] = useState<number[]>(PRESET_VALUES['naive']);
  const [selectedIdx, setSelectedIdx] = useState<number>(3);
  const [preset, setPreset] = useState<PresetId>('naive');

  const cumulative = useMemo(() => {
    let running = 1;
    return accuracies.map((acc) => {
      running = running * (acc / 100);
      return running * 100;
    });
  }, [accuracies]);

  const endToEnd = cumulative[cumulative.length - 1];
  const weakestIdx = useMemo(() => {
    let minI = 0;
    accuracies.forEach((v, i) => {
      if (v < accuracies[minI]) minI = i;
    });
    return minI;
  }, [accuracies]);

  const selectedStage = PIPELINE_STAGES[selectedIdx];

  const handlePreset = (next: PresetId) => {
    setPreset(next);
    setAccuracies([...PRESET_VALUES[next]]);
  };

  const handleSlider = (idx: number, val: number) => {
    const next = [...accuracies];
    next[idx] = val;
    setAccuracies(next);
  };

  const scoreColor =
    endToEnd >= 70
      ? 'text-emerald-600 dark:text-emerald-400'
      : endToEnd >= 45
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 03"
        title="The 7-Stage Pipeline & Failure Cascade"
        oneLiner="Errors multiply across every hop. Tune any stage slider or switch presets to watch signal survive or collapse."
        analogy="Imagine passing a secret message across 7 rooms in a game of Telephone: even if each person gets 85% right, by room 7 only 24% of the original truth survives."
        accent="blue"
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              layoutId="pipeline-preset"
              value={preset}
              onChange={handlePreset}
              size="sm"
              options={[
                { id: 'naive', label: 'Naive', badge: '24%' },
                { id: 'dirty-pdf', label: 'Dirty PDFs', badge: '20%' },
                { id: 'hybrid-rerank', label: 'Hybrid', badge: '61%' },
                { id: 'agentic-prod', label: 'Verified', badge: '77%' },
              ]}
            />
            <button
              type="button"
              onClick={() => handlePreset('naive')}
              className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Reset sliders"
              aria-label="Reset sliders"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Main Visual Stage */}
      <div className="studio-card overflow-hidden">
        {/* Live Numeric Strip */}
        <div className="px-5 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/55 flex flex-wrap items-center justify-between gap-4">
          <div className="font-mono text-xs sm:text-sm font-bold text-[var(--text-secondary)]">
            P(answer) = P1 × P2 × P3 × P4 × P5 × P6 × P7
          </div>
          <div className="flex items-center gap-5">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-mono uppercase text-[var(--text-muted)]">End to End</span>
              <span className={`text-2xl sm:text-3xl font-extrabold font-mono ${scoreColor}`}>
                {endToEnd.toFixed(1)}%
              </span>
            </div>
            <div className="h-6 w-px bg-[var(--border-color)]" />
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-mono uppercase text-[var(--text-muted)]">Lost to Noise</span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-rose-600 dark:text-rose-400">
                {(100 - endToEnd).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Animated Signal Flow & Decay SVG */}
        <div className="studio-canvas p-4 sm:p-5 overflow-x-auto">
          <div className="min-w-[860px]">
            <svg
              viewBox="0 0 1050 288"
              className="w-full h-auto select-none"
              role="img"
              aria-label="7-stage RAG reliability flow and signal survival curve"
            >
              <defs>
                <linearGradient id="survFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#e11d48" stopOpacity="0.03" />
                </linearGradient>
                <linearGradient id="survStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="50%" stopColor="#7c3aed" />
                  <stop
                    offset="100%"
                    stopColor={endToEnd >= 65 ? '#059669' : endToEnd >= 45 ? '#d97706' : '#e11d48'}
                  />
                </linearGradient>
              </defs>

              {/* Connecting Signal Pipes with Thickness Proportional to Surviving Signal */}
              {PIPELINE_STAGES.slice(0, -1).map((stage, idx) => {
                const x1 = 96 + idx * 146 + 58;
                const x2 = 96 + (idx + 1) * 146 - 58;
                const surv = cumulative[idx];
                const strokeColor = surv >= 70 ? '#10b981' : surv >= 45 ? '#f59e0b' : '#ef4444';
                const thickness = Math.max(2.5, (surv / 100) * 7);
                return (
                  <g key={`pipe-${stage.id}`}>
                    <line
                      x1={x1}
                      y1={64}
                      x2={x2}
                      y2={64}
                      stroke="var(--border-strong)"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <line
                      x1={x1}
                      y1={64}
                      x2={x2}
                      y2={64}
                      stroke={strokeColor}
                      strokeWidth={thickness}
                      strokeLinecap="round"
                      className="animate-dash-flow"
                    />
                  </g>
                );
              })}

              {/* 7 Clickable Stage Cards */}
              {PIPELINE_STAGES.map((stage, idx) => {
                const cx = 96 + idx * 146;
                const isSelected = selectedIdx === idx;
                const isWeakest = weakestIdx === idx;
                const acc = accuracies[idx];
                const accColor =
                  acc >= 90 ? '#10b981' : acc >= 80 ? '#3b82f6' : acc >= 70 ? '#f59e0b' : '#ef4444';

                return (
                  <g key={stage.id} onClick={() => setSelectedIdx(idx)} className="cursor-pointer">
                    {isSelected && (
                      <rect
                        x={cx - 63}
                        y={16}
                        width={126}
                        height={96}
                        rx={18}
                        fill="none"
                        stroke={stage.color}
                        strokeWidth="2.5"
                        strokeDasharray="5 4"
                      />
                    )}
                    <rect
                      x={cx - 58}
                      y={21}
                      width={116}
                      height={86}
                      rx={15}
                      fill="var(--bg-card)"
                      stroke={isSelected ? stage.color : 'var(--border-strong)'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <rect x={cx - 48} y={30} width={25} height={18} rx={6} fill={stage.color} />
                    <text
                      x={cx - 35.5}
                      y={42.5}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="Geist Mono, monospace"
                    >
                      0{stage.index}
                    </text>

                    {isWeakest && (
                      <g>
                        <rect x={cx - 17} y={30} width={66} height={18} rx={6} fill="#e11d48" />
                        <text
                          x={cx + 16}
                          y={42.5}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="9"
                          fontWeight="700"
                          fontFamily="Geist Mono, monospace"
                        >
                          WEAKEST
                        </text>
                      </g>
                    )}

                    <text
                      x={cx}
                      y={70}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="13.5"
                      fontWeight="800"
                    >
                      {stage.shortName}
                    </text>
                    <text
                      x={cx}
                      y={93}
                      textAnchor="middle"
                      fill={accColor}
                      fontSize="15.5"
                      fontWeight="800"
                      fontFamily="Geist Mono, monospace"
                    >
                      {acc}%
                    </text>
                  </g>
                );
              })}

              {/* Survival Decay Curve */}
              <g transform="translate(0, 134)">
                {[100, 50, 0].map((tick) => {
                  const y = 26 + ((100 - tick) / 100) * 102;
                  return (
                    <g key={tick}>
                      <line
                        x1="64"
                        y1={y}
                        x2="995"
                        y2={y}
                        stroke="var(--border-color)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x="54"
                        y={y + 4}
                        textAnchor="end"
                        fill="var(--text-muted)"
                        fontSize="11"
                        fontFamily="Geist Mono, monospace"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                <path
                  d={`M 96 ${26 + ((100 - cumulative[0]) / 100) * 102} ${cumulative
                    .map((val, idx) => `L ${96 + idx * 146} ${26 + ((100 - val) / 100) * 102}`)
                    .join(' ')} L ${96 + 6 * 146} 128 L 96 128 Z`}
                  fill="url(#survFill)"
                />
                <path
                  d={`M 96 ${26 + ((100 - cumulative[0]) / 100) * 102} ${cumulative
                    .map((val, idx) => `L ${96 + idx * 146} ${26 + ((100 - val) / 100) * 102}`)
                    .join(' ')}`}
                  fill="none"
                  stroke="url(#survStroke)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {cumulative.map((val, idx) => {
                  const cx = 96 + idx * 146;
                  const cy = 26 + ((100 - val) / 100) * 102;
                  const isSelected = idx === selectedIdx;
                  return (
                    <g key={`pt-${idx}`} onClick={() => setSelectedIdx(idx)} className="cursor-pointer">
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
                        rx={7}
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
                        fontFamily="Geist Mono, monospace"
                      >
                        {val.toFixed(0)}%
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom Split: Tactile Sliders + Crisp Visual Stage Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-[var(--border-color)]">
          {/* Sliders (7 cols) */}
          <div className="lg:col-span-7 p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[var(--border-color)] grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[var(--bg-card)]">
            {PIPELINE_STAGES.map((stage, idx) => {
              const active = idx === selectedIdx;
              return (
                <div
                  key={stage.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-blue-500 bg-blue-500/6 ring-2 ring-blue-500/15'
                      : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/45 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-[var(--text-primary)]">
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
                    className="studio-slider"
                    aria-label={`${stage.name} reliability`}
                  />
                </div>
              );
            })}
          </div>

          {/* Crisp Visual Inspector (5 cols) */}
          <motion.div
            key={selectedStage.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:col-span-5 p-4 sm:p-5 bg-[var(--bg-card)] flex flex-col justify-between gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold text-white"
                  style={{ backgroundColor: selectedStage.color }}
                >
                  STAGE 0{selectedStage.index}
                </span>
                <span className="text-base font-extrabold text-[var(--text-primary)]">
                  {selectedStage.name}
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                {selectedStage.failureTag}
              </span>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{selectedStage.noiseChip}</span>
              </div>

              <div className="p-2.5 rounded-xl bg-rose-500/8 border border-rose-500/20 flex items-start gap-2 text-sm text-[var(--text-primary)]">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{selectedStage.breaksShort}</span>
              </div>

              <div className="p-2.5 rounded-xl bg-emerald-500/8 border border-emerald-500/20 flex items-start gap-2 text-sm text-[var(--text-primary)]">
                <Wrench className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{selectedStage.fixShort}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] pt-1">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Click any node above to inspect
              </span>
              <span>Weakest: {PIPELINE_STAGES[weakestIdx].shortName}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
