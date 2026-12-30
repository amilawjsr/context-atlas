import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertOctagon, Cpu, Eye } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type TaskDifficulty = 'lexical' | 'semantic' | 'multihop';
const CONTEXT_STEPS = [4, 8, 16, 32, 64, 128, 256, 512, 1000];

export const ContextRotLab: React.FC = () => {
  const [ctxStepIdx, setCtxStepIdx] = useState<number>(5);
  const [needlePos, setNeedlePos] = useState<number>(50);
  const [distractors, setDistractors] = useState<number>(6);
  const [taskMode, setTaskMode] = useState<TaskDifficulty>('semantic');

  const contextK = CONTEXT_STEPS[ctxStepIdx];

  const computeRecallAtPos = (
    posPct: number,
    kTokens: number,
    numDistractors: number,
    mode: TaskDifficulty,
  ) => {
    const lengthNorm = Math.log2(kTokens / 4) / Math.log2(1000 / 4);
    const taskPenalty = mode === 'lexical' ? 0.08 : mode === 'semantic' ? 0.24 : 0.42;
    const distFromCenter = Math.abs(posPct - 50) / 50;
    const middleDepth =
      (0.14 + 0.28 * lengthNorm + (mode === 'multihop' ? 0.14 : 0)) *
      (1 - Math.pow(distFromCenter, 1.55));
    const distractorDrop =
      (numDistractors / 15) *
      (mode === 'lexical' ? 0.09 : mode === 'semantic' ? 0.26 : 0.34) *
      (0.55 + 0.65 * lengthNorm);
    const rotDrop = lengthNorm * taskPenalty;
    const recencyBoost = posPct > 85 ? 0.03 : 0;
    return Math.max(8, Math.min(98, (0.97 - rotDrop - middleDepth - distractorDrop + recencyBoost) * 100));
  };

  const currentRecall = useMemo(
    () => computeRecallAtPos(needlePos, contextK, distractors, taskMode),
    [needlePos, contextK, distractors, taskMode],
  );

  const curvePoints = useMemo(() => {
    return Array.from({ length: 21 }).map((_, i) => ({
      pos: i * 5,
      recall: computeRecallAtPos(i * 5, contextK, distractors, taskMode),
    }));
  }, [contextK, distractors, taskMode]);

  const effectiveRatio = useMemo(() => {
    const base = taskMode === 'lexical' ? 0.78 : taskMode === 'semantic' ? 0.44 : 0.26;
    return Math.max(0.12, base - (distractors / 15) * 0.14);
  }, [taskMode, distractors]);

  const effectiveWindowK = Math.round(contextK * effectiveRatio);
  const kvCacheGb = +(contextK * 0.24).toFixed(1);
  const prefillSec = +(0.25 + Math.pow(contextK / 32, 1.55) * 0.85).toFixed(2);

  const svgPath = curvePoints
    .map((pt, i) => {
      const x = 58 + (pt.pos / 100) * 510;
      const y = 206 - (pt.recall / 100) * 160;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const needleSvgX = 58 + (needlePos / 100) * 510;
  const needleSvgY = 206 - (currentRecall / 100) * 160;

  const recallColor =
    currentRecall >= 75
      ? 'text-emerald-600 dark:text-emerald-400'
      : currentRecall >= 50
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 07"
        title="Context Windows, Attention Troughs & Context Rot"
        oneLiner="Drag the gold needle across the token ribbon, flood distractors, and watch effective reasoning collapse."
        analogy="Reading a 1-page cheat sheet is effortless. Finding one whispered rule buried in the middle of a 300-page legal contract while 15 look-alike decoy paragraphs shout at you is Context Rot."
        accent="crimson"
        rightSlot={
          <SegmentedControl
            layoutId="rot-task"
            value={taskMode}
            onChange={setTaskMode}
            accent="crimson"
            size="sm"
            options={[
              { id: 'lexical', label: 'Exact Keyword' },
              { id: 'semantic', label: 'Semantic Match' },
              { id: 'multihop', label: 'Multi-Hop' },
            ]}
          />
        }
      />

      <div className="studio-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Attention Canvas (7 cols) */}
          <div className="lg:col-span-7 p-4 sm:p-5 studio-canvas border-b lg:border-b-0 lg:border-r border-[var(--border-color)] space-y-4">
            {/* Interactive Token Ribbon Heatmap */}
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between text-xs font-mono font-bold mb-2">
                <span className="text-[var(--text-muted)]">
                  TOKEN RIBBON ({contextK >= 1000 ? '1M' : `${contextK}K`})
                </span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  GOLD NEEDLE @ {needlePos}% DEPTH
                </span>
              </div>

              <div className="relative h-12 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 w-[20%]"
                  style={{ background: 'linear-gradient(90deg, rgba(16,185,129,0.28), transparent)' }}
                />
                <div
                  className="absolute inset-y-0 right-0 w-[20%]"
                  style={{ background: 'linear-gradient(270deg, rgba(16,185,129,0.32), transparent)' }}
                />
                {Array.from({ length: distractors }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute top-2 bottom-2 w-2 rounded-sm bg-amber-500/80"
                    style={{ left: `${((i + 1) / (distractors + 1)) * 90 + 5}%` }}
                  />
                ))}
                <motion.div
                  animate={{ left: `${Math.max(3, Math.min(97, needlePos))}%` }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute top-1 bottom-1 w-4 -ml-2 rounded-md bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-lg z-10"
                />
              </div>

              <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)] mt-1.5">
                <span>Start (High Attention)</span>
                <span className="text-rose-500 font-bold">Middle Dead Zone</span>
                <span>End (Recency)</span>
              </div>
            </div>

            {/* Live U-Shaped Attention Curve SVG */}
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-[var(--accent-blue)]" />
                  Attention Recall Curve (Liu 2023 / Chroma 2025)
                </span>
                <span className={`font-mono text-base font-extrabold ${recallColor}`}>
                  {currentRecall.toFixed(1)}% Recall
                </span>
              </div>

              <svg viewBox="0 0 600 236" className="w-full h-auto select-none">
                {[100, 75, 50, 25, 0].map((val) => {
                  const y = 206 - (val / 100) * 160;
                  return (
                    <g key={val}>
                      <line x1="58" y1={y} x2="568" y2={y} stroke="var(--border-color)" strokeDasharray="4 4" />
                      <text x="48" y={y + 4} textAnchor="end" fill="var(--text-muted)" fontSize="11" fontFamily="Geist Mono, monospace">
                        {val}%
                      </text>
                    </g>
                  );
                })}
                <rect x={58 + 0.35 * 510} y="46" width={0.3 * 510} height="160" fill="rgba(225,29,72,0.08)" />
                <text x={58 + 0.5 * 510} y="36" textAnchor="middle" fill="#e11d48" fontSize="10.5" fontWeight="700" fontFamily="Geist Mono, monospace">
                  LOST IN THE MIDDLE TROUGH
                </text>
                <path d={`${svgPath} L 568 206 L 58 206 Z`} fill="rgba(37,99,235,0.12)" />
                <path d={svgPath} fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <line x1={needleSvgX} y1={needleSvgY} x2={needleSvgX} y2="206" stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
                <circle cx={needleSvgX} cy={needleSvgY} r="8" fill="#10b981" stroke="var(--bg-card)" strokeWidth="3" />
                {[0, 25, 50, 75, 100].map((p) => (
                  <text key={p} x={58 + (p / 100) * 510} y="226" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="Geist Mono, monospace">
                    {p}%
                  </text>
                ))}
              </svg>
            </div>
          </div>

          {/* Right Sliders + RULER Physics (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[var(--bg-card)] flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm font-bold mb-1.5">
                  <span>1. Stuffed Context Size</span>
                  <span className="font-mono text-[var(--accent-blue)]">
                    {contextK >= 1000 ? '1M tokens' : `${contextK}K tokens`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={CONTEXT_STEPS.length - 1}
                  value={ctxStepIdx}
                  onChange={(e) => setCtxStepIdx(Number(e.target.value))}
                  className="studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold mb-1.5">
                  <span>2. Gold Needle Position</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">{needlePos}%</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={98}
                  value={needlePos}
                  onChange={(e) => setNeedlePos(Number(e.target.value))}
                  className="studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold mb-1.5">
                  <span>3. Semantic Distractors</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">{distractors} chunks</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={distractors}
                  onChange={(e) => setDistractors(Number(e.target.value))}
                  className="studio-slider"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-subtle)]/75 border border-[var(--border-color)] space-y-3">
              <div className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-rose-500" />
                RULER: Nominal vs Effective Span
              </div>
              <div>
                <div className="flex justify-between text-xs font-mono font-bold mb-1">
                  <span>Effective Reliable Span</span>
                  <span className="text-rose-600 dark:text-rose-400">
                    {effectiveWindowK}K ({Math.round(effectiveRatio * 100)}%)
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[var(--bg-card)] overflow-hidden border border-[var(--border-color)]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${Math.round(effectiveRatio * 100)}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className="h-full bg-rose-500 rounded-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)]">
                <div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" /> KV-Cache VRAM
                  </div>
                  <div className="text-lg font-extrabold font-mono">{kvCacheGb} GB</div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1">
                    <AlertOctagon className="w-3.5 h-3.5" /> Prefill TTFT
                  </div>
                  <div className="text-lg font-extrabold font-mono text-amber-600 dark:text-amber-400">
                    {prefillSec}s
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
