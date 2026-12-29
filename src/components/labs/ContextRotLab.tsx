import React, { useMemo, useState } from 'react';
import { Activity, AlertOctagon, Brain, Cpu, Eye } from 'lucide-react';

type TaskDifficulty = 'lexical' | 'semantic' | 'multihop';

const CONTEXT_STEPS = [4, 8, 16, 32, 64, 128, 256, 512, 1000]; // in K tokens

export const ContextRotLab: React.FC = () => {
  const [ctxStepIdx, setCtxStepIdx] = useState<number>(5); // 128K
  const [needlePos, setNeedlePos] = useState<number>(50); // 0% to 100%
  const [distractors, setDistractors] = useState<number>(6);
  const [taskMode, setTaskMode] = useState<TaskDifficulty>('semantic');

  const contextK = CONTEXT_STEPS[ctxStepIdx];

  // Research-grounded empirical simulation model combining:
  // - Liu et al. (2023) U-shaped positional attention dip
  // - Hsieh et al. RULER (2024) effective context decay
  // - Chroma Context Rot (2025) distractor + low lexical similarity penalty
  const computeRecallAtPos = (posPct: number, kTokens: number, numDistractors: number, mode: TaskDifficulty) => {
    const lengthNorm = Math.log2(kTokens / 4) / Math.log2(1000 / 4); // 0 at 4K, 1 at 1M
    const taskPenalty = mode === 'lexical' ? 0.08 : mode === 'semantic' ? 0.24 : 0.42;

    // U-shape: peaks near 0% (primacy) and 100% (recency), troughs around 48-55%
    const distFromCenter = Math.abs(posPct - 50) / 50; // 0 at middle, 1 at edges
    const middleDepth = (0.14 + 0.28 * lengthNorm + (mode === 'multihop' ? 0.14 : 0)) * (1 - Math.pow(distFromCenter, 1.55));

    // Distractor interference grows nonlinearly with semantic similarity + length
    const distractorDrop =
      (numDistractors / 15) * (mode === 'lexical' ? 0.09 : mode === 'semantic' ? 0.26 : 0.34) * (0.55 + 0.65 * lengthNorm);

    // Base context rot degradation with token length
    const rotDrop = lengthNorm * taskPenalty;

    // Slight recency advantage over primacy
    const recencyBoost = posPct > 85 ? 0.03 : 0;

    const score = (0.97 - rotDrop - middleDepth - distractorDrop + recencyBoost) * 100;
    return Math.max(8, Math.min(98, score));
  };

  const currentRecall = useMemo(
    () => computeRecallAtPos(needlePos, contextK, distractors, taskMode),
    [needlePos, contextK, distractors, taskMode],
  );

  // Sample curve across 21 points (0%..100%)
  const curvePoints = useMemo(() => {
    return Array.from({ length: 21 }).map((_, i) => {
      const pos = i * 5;
      return {
        pos,
        recall: computeRecallAtPos(pos, contextK, distractors, taskMode),
      };
    });
  }, [contextK, distractors, taskMode]);

  // Effective Context Ratio (RULER finding: effective window shrinks sharply on hard tasks)
  const effectiveRatio = useMemo(() => {
    const base = taskMode === 'lexical' ? 0.78 : taskMode === 'semantic' ? 0.44 : 0.26;
    const distPenalty = (distractors / 15) * 0.14;
    return Math.max(0.12, base - distPenalty);
  }, [taskMode, distractors]);

  const effectiveWindowK = Math.round(contextK * effectiveRatio);
  const kvCacheGb = +(contextK * 0.24).toFixed(1); // ~240MB per 1K tokens for 70B-class FP16 KV-cache
  const prefillSec = +(0.25 + Math.pow(contextK / 32, 1.55) * 0.85).toFixed(2);

  // Build SVG path for U-curve
  const svgPath = curvePoints
    .map((pt, i) => {
      const x = 58 + (pt.pos / 100) * 510;
      const y = 210 - (pt.recall / 100) * 165;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const needleSvgX = 58 + (needlePos / 100) * 510;
  const needleSvgY = 210 - (currentRecall / 100) * 165;

  const recallColor =
    currentRecall >= 75
      ? 'text-emerald-600 dark:text-emerald-400'
      : currentRecall >= 50
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-6">
      <div className="atlas-card overflow-hidden">
        {/* Top Bar */}
        <div className="p-5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <Brain className="w-4 h-4" />
              Chroma Context Rot (2025) · RULER (2024) · Lost in the Middle (2023)
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] mt-1">
              Why 1M Token Windows Don’t Kill RAG: Attention Dilution &amp; Context Rot
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            {[
              { id: 'lexical', label: 'Exact Keyword' },
              { id: 'semantic', label: 'Semantic Match' },
              { id: 'multihop', label: 'Multi-Hop Reasoning' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTaskMode(t.id as TaskDifficulty)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  taskMode === t.id
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 cols: Interactive Context Strip + Live U-Shaped Attention Curve */}
          <div className="lg:col-span-7 p-5 sm:p-6 blueprint-grid border-b lg:border-b-0 lg:border-r border-[var(--border-color)] space-y-5">
            {/* Visual Context Window Token Strip */}
            <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between text-xs font-mono font-bold mb-2">
                <span className="text-[var(--text-muted)]">
                  PROMPT CONTEXT WINDOW ({contextK >= 1000 ? '1M' : `${contextK}K`} TOKENS)
                </span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  GOLD NEEDLE @ {needlePos}% DEPTH
                </span>
              </div>

              <div className="relative h-12 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-strong)] overflow-hidden flex items-center">
                {/* Primacy & Recency High-Attention Glow Zones */}
                <div
                  className="absolute inset-y-0 left-0 w-[18%] pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, rgba(16,185,129,0.22), transparent)',
                  }}
                />
                <div
                  className="absolute inset-y-0 right-0 w-[18%] pointer-events-none"
                  style={{
                    background: 'linear-gradient(270deg, rgba(16,185,129,0.26), transparent)',
                  }}
                />

                {/* Distractor Markers */}
                {Array.from({ length: distractors }).map((_, i) => {
                  const pct = ((i + 1) / (distractors + 1)) * 92 + 4;
                  return (
                    <div
                      key={i}
                      title="Semantic Distractor Chunk"
                      className="absolute top-1.5 bottom-1.5 w-2 rounded-sm bg-amber-500/75"
                      style={{ left: `${pct}%` }}
                    />
                  );
                })}

                {/* Gold Needle Block */}
                <div
                  className="absolute top-1 bottom-1 w-3.5 -ml-1.5 rounded bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-lg transition-all duration-150 z-10"
                  style={{ left: `${Math.max(3, Math.min(97, needlePos))}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)] mt-1.5">
                <span>0% Primacy Zone (High Attention)</span>
                <span className="text-rose-500 font-bold">40–60% Dead Zone</span>
                <span>100% Recency Zone</span>
              </div>
            </div>

            {/* Live Attention Recall Curve SVG */}
            <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-[var(--accent-blue)]" />
                  Live Attention Recall Accuracy vs Evidence Position
                </span>
                <span className={`font-mono text-base font-extrabold ${recallColor}`}>
                  {currentRecall.toFixed(1)}% Recall
                </span>
              </div>

              <svg viewBox="0 0 600 245" className="w-full h-auto select-none">
                {/* Horizontal percentage grid */}
                {[100, 75, 50, 25, 0].map((val) => {
                  const y = 210 - (val / 100) * 165;
                  return (
                    <g key={val}>
                      <line
                        x1="58"
                        y1={y}
                        x2="568"
                        y2={y}
                        stroke="var(--border-color)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x="48"
                        y={y + 4}
                        textAnchor="end"
                        fill="var(--text-muted)"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                {/* Middle Danger Band */}
                <rect
                  x={58 + 0.35 * 510}
                  y="45"
                  width={0.3 * 510}
                  height="165"
                  fill="rgba(239, 68, 68, 0.08)"
                />
                <text
                  x={58 + 0.5 * 510}
                  y="36"
                  textAnchor="middle"
                  fill="#ef4444"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  “LOST IN THE MIDDLE” TROUGH
                </text>

                {/* Area under curve */}
                <path
                  d={`${svgPath} L 568 210 L 58 210 Z`}
                  fill="rgba(37, 99, 235, 0.12)"
                />

                {/* U-curve */}
                <path
                  d={svgPath}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Active Needle Vertical Drop Line & Marker */}
                <line
                  x1={needleSvgX}
                  y1={needleSvgY}
                  x2={needleSvgX}
                  y2="210"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <circle
                  cx={needleSvgX}
                  cy={needleSvgY}
                  r="8"
                  fill="#10b981"
                  stroke="var(--bg-card)"
                  strokeWidth="3"
                />

                {/* X-axis labels */}
                {[0, 25, 50, 75, 100].map((p) => (
                  <text
                    key={p}
                    x={58 + (p / 100) * 510}
                    y="232"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {p}%
                  </text>
                ))}
              </svg>
            </div>
          </div>

          {/* Right 5 cols: Controls + Effective Context & Systems Physics */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[var(--bg-card)] flex flex-col justify-between gap-5">
            <div className="space-y-5">
              {/* Control 1: Context Window Size */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5">
                  <label className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    1. Stuffed Context Length
                  </label>
                  <span className="font-mono text-base font-extrabold text-[var(--accent-blue)]">
                    {contextK >= 1000 ? '1,000K (1M)' : `${contextK}K tokens`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={CONTEXT_STEPS.length - 1}
                  value={ctxStepIdx}
                  onChange={(e) => setCtxStepIdx(Number(e.target.value))}
                  className="atlas-slider"
                />
                <div className="flex justify-between text-xs font-mono text-[var(--text-muted)] mt-1">
                  <span>4K (Lean RAG)</span>
                  <span>128K</span>
                  <span>1M (Full Dump)</span>
                </div>
              </div>

              {/* Control 2: Gold Needle Position */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5">
                  <label className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    2. Gold Evidence Position
                  </label>
                  <span className="font-mono text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                    {needlePos}% depth
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={98}
                  value={needlePos}
                  onChange={(e) => setNeedlePos(Number(e.target.value))}
                  className="atlas-slider"
                />
                <div className="flex justify-between text-xs font-mono text-[var(--text-muted)] mt-1">
                  <span>Start (Primacy)</span>
                  <span>Middle (Trough)</span>
                  <span>End (Recency)</span>
                </div>
              </div>

              {/* Control 3: Semantic Distractors */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5">
                  <label className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    3. Near-Miss Semantic Distractors
                  </label>
                  <span className="font-mono text-base font-extrabold text-amber-600 dark:text-amber-400">
                    {distractors} chunks
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={distractors}
                  onChange={(e) => setDistractors(Number(e.target.value))}
                  className="atlas-slider"
                />
                <div className="flex justify-between text-xs font-mono text-[var(--text-muted)] mt-1">
                  <span>0 (Reranked Crisp)</span>
                  <span>15 (Unfiltered Top-K Noise)</span>
                </div>
              </div>
            </div>

            {/* RULER Advertised vs Effective Context Box */}
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] space-y-3">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-rose-500" />
                Advertised vs Effective Context (RULER)
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold mb-1">
                  <span>Nominal Window</span>
                  <span className="font-mono">{contextK >= 1000 ? '1M' : `${contextK}K`}</span>
                </div>
                <div className="h-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] overflow-hidden">
                  <div className="h-full bg-slate-400/50 w-full" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold mb-1">
                  <span className="text-rose-600 dark:text-rose-400">Effective Reliable Span</span>
                  <span className="font-mono text-rose-600 dark:text-rose-400">
                    ~{effectiveWindowK}K ({Math.round(effectiveRatio * 100)}%)
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-300"
                    style={{ width: `${Math.round(effectiveRatio * 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)]">
                <div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" /> KV-Cache VRAM
                  </div>
                  <div className="text-lg font-extrabold font-mono text-[var(--text-primary)]">
                    ~{kvCacheGb} GB
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1">
                    <AlertOctagon className="w-3.5 h-3.5" /> Prefill TTFT
                  </div>
                  <div className="text-lg font-extrabold font-mono text-amber-600 dark:text-amber-400">
                    ~{prefillSec}s
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              <strong>Key Engineering Takeaway:</strong> RAG is no longer just a workaround for small windows—it is a{' '}
              <strong className="text-[var(--text-primary)]">precision attention filter</strong> that protects LLM reasoning from Context Rot, distractor interference, and quadratic prefill bills.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
