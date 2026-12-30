import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Sliders } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

type SpaceMode = 'isotropic' | 'anisotropic';
type RetrievalMode = 'dense' | 'bm25' | 'hybrid' | 'colbert';

const QUANT_PRESETS = [
  { id: 'flat', label: 'Flat FP32', recall: 100, ramGb: 61.4, ms: 340 },
  { id: 'hnsw', label: 'HNSW FP16', recall: 97.5, ramGb: 38.2, ms: 12 },
  { id: 'sq8', label: 'INT8 Scalar', recall: 95.8, ramGb: 16.4, ms: 9 },
  { id: 'pq', label: 'IVF-PQ', recall: 83.2, ramGb: 3.8, ms: 19 },
  { id: 'bin', label: '1-Bit + Rescore', recall: 94.1, ramGb: 2.1, ms: 14 },
];

interface DocPoint {
  id: string;
  tag: string;
  label: string;
  cluster: 'target' | 'near-miss' | 'unrelated';
  baseAngle: number;
  rScale: number;
  drift: number;
  bm25: number;
  colbert: number;
}

const DOCS: DocPoint[] = [
  { id: 'd1', tag: 'T1', label: 'ERR-4092', cluster: 'target', baseAngle: -0.58, rScale: 0.96, drift: 0.48, bm25: 0.96, colbert: 0.97 },
  { id: 'd2', tag: 'T2', label: 'Retry §4.1', cluster: 'target', baseAngle: -0.45, rScale: 0.72, drift: 0.34, bm25: 0.61, colbert: 0.92 },
  { id: 'd3', tag: 'N1', label: 'ERR-4091', cluster: 'near-miss', baseAngle: -0.35, rScale: 0.85, drift: -0.18, bm25: 0.44, colbert: 0.51 },
  { id: 'd4', tag: 'N2', label: 'HTTP 409', cluster: 'near-miss', baseAngle: -0.68, rScale: 0.56, drift: -0.05, bm25: 0.32, colbert: 0.46 },
  { id: 'd5', tag: 'U1', label: 'Billing', cluster: 'unrelated', baseAngle: 1.15, rScale: 0.42, drift: -0.6, bm25: 0.08, colbert: 0.14 },
  { id: 'd6', tag: 'U2', label: 'HR FAQ', cluster: 'unrelated', baseAngle: 2.35, rScale: 0.90, drift: -1.1, bm25: 0.04, colbert: 0.11 },
  { id: 'd7', tag: 'U3', label: 'K8s Spec', cluster: 'unrelated', baseAngle: -2.15, rScale: 0.64, drift: 0.75, bm25: 0.19, colbert: 0.22 },
  { id: 'd8', tag: 'U4', label: 'TLS Cert', cluster: 'unrelated', baseAngle: 0.42, rScale: 0.32, drift: -0.35, bm25: 0.14, colbert: 0.25 },
];

export const EmbeddingSpaceLab: React.FC = () => {
  const [spaceMode, setSpaceMode] = useState<SpaceMode>('anisotropic');
  const [domainShift, setDomainShift] = useState<number>(65);
  const [retrievalMode, setRetrievalMode] = useState<RetrievalMode>('dense');
  const [quantId, setQuantId] = useState<string>('sq8');
  const [themeTick, setThemeTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animAnglesRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const observer = new MutationObserver(() => setThemeTick((t) => t + 1));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const queryAngle = -0.52;

  const targetDocs = useMemo(() => {
    const shift = domainShift / 100;
    return DOCS.map((doc) => {
      let angle = doc.baseAngle;
      if (spaceMode === 'anisotropic') {
        angle = -0.52 + (doc.baseAngle + 0.52) * 0.22;
      }
      if (doc.cluster === 'target') {
        angle += doc.drift * shift * (spaceMode === 'anisotropic' ? 0.55 : 1.45);
      } else if (doc.cluster === 'near-miss') {
        angle += doc.drift * shift * 0.25;
      }
      const cosine = Math.max(0.05, Math.min(0.99, Math.cos(Math.abs(angle - queryAngle))));
      let score = cosine;
      if (retrievalMode === 'bm25') score = doc.bm25;
      if (retrievalMode === 'hybrid') score = 0.52 * cosine + 0.48 * doc.bm25;
      if (retrievalMode === 'colbert') score = doc.colbert - shift * (doc.cluster === 'target' ? 0.06 : 0.02);

      return { ...doc, targetAngle: angle, cosine, score: Math.max(0.04, Math.min(0.99, score)) };
    }).sort((a, b) => b.score - a.score);
  }, [spaceMode, domainShift, retrievalMode]);

  // Smooth spring-like Canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = window.devicePixelRatio || 1;
    const width = 520;
    const height = 350;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const renderFrame = () => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isDark = document.documentElement.classList.contains('dark');
      const cx = width * 0.39;
      const cy = height * 0.56;
      const R = 114;

      ctx.clearRect(0, 0, width, height);

      [0.35, 0.7, 1.0].forEach((f) => {
        ctx.beginPath();
        ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
        ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.09)';
        ctx.lineWidth = f === 1 ? 1.5 : 1;
        ctx.stroke();
      });

      if (spaceMode === 'anisotropic') {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R + 8, -0.52 - 0.52, -0.52 + 0.52);
        ctx.closePath();
        ctx.fillStyle = isDark ? 'rgba(244,63,94,0.14)' : 'rgba(225,29,72,0.08)';
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(244,63,94,0.55)' : 'rgba(225,29,72,0.45)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = isDark ? '#fda4af' : '#be123c';
        ctx.font = '700 11px "Geist Mono", monospace';
        ctx.fillText('ANISOTROPIC CONE (ALL COSINE > 0.72)', 16, 24);
      } else {
        ctx.fillStyle = isDark ? '#6ee7b7' : '#047857';
        ctx.font = '700 11px "Geist Mono", monospace';
        ctx.fillText('ISOTROPIC IDEAL HYPERSPHERE', 16, 24);
      }

      // Query Vector
      const qx = cx + Math.cos(queryAngle) * (R + 6);
      const qy = cy + Math.sin(queryAngle) * (R + 6);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(qx, qy);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(qx, qy, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Clamped Query Badge
      const qLabel = 'QUERY: ERR-4092-B';
      ctx.font = '700 10.5px "Geist Mono", monospace';
      const qW = ctx.measureText(qLabel).width + 14;
      const qBoxX = Math.min(width - qW - 12, qx + 12);
      const qBoxY = Math.max(36, qy - 24);
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.roundRect(qBoxX, qBoxY, qW, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(qLabel, qBoxX + 7, qBoxY + 14);

      let needsMore = false;
      targetDocs.forEach((doc, rank) => {
        const prev = animAnglesRef.current[doc.id] ?? doc.targetAngle;
        const diff = doc.targetAngle - prev;
        const nextAngle = Math.abs(diff) < 0.004 ? doc.targetAngle : prev + diff * 0.16;
        if (Math.abs(diff) >= 0.004) needsMore = true;
        animAnglesRef.current[doc.id] = nextAngle;

        const r = R * doc.rScale;
        const dx = cx + Math.cos(nextAngle) * r;
        const dy = cy + Math.sin(nextAngle) * r;
        const color =
          doc.cluster === 'target' ? '#10b981' : doc.cluster === 'near-miss' ? '#f59e0b' : '#94a3b8';

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(dx, dy);
        ctx.strokeStyle = color;
        ctx.globalAlpha = rank < 2 ? 0.72 : 0.28;
        ctx.lineWidth = rank < 2 ? 2.2 : 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1;

        if (rank < 2) {
          ctx.beginPath();
          ctx.arc(dx, dy, 13, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(dx, dy, 9.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = isDark ? '#0f1624' : '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 8.5px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(doc.tag, dx, dy + 3);
        ctx.textAlign = 'left';
      });

      // Right-hand Clean Vector Key Box
      const keyX = 342;
      let keyY = 216;
      ctx.fillStyle = isDark ? 'rgba(15,22,36,0.92)' : 'rgba(255,255,255,0.95)';
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(keyX - 10, keyY - 18, 174, 122, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.font = '700 9.5px "Geist Mono", monospace';
      ctx.fillText('LIVE COSINE SIMILARITY', keyX, keyY - 4);
      keyY += 16;

      targetDocs
        .filter((d) => d.cluster !== 'unrelated')
        .forEach((doc) => {
          const c = doc.cluster === 'target' ? '#10b981' : '#f59e0b';
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.roundRect(keyX, keyY - 10, 22, 15, 4);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 9px "Geist Mono", monospace';
          ctx.fillText(doc.tag, keyX + 4, keyY + 1);
          ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
          ctx.font = '600 10px "Geist Mono", monospace';
          ctx.fillText(`${doc.cosine.toFixed(2)} ${doc.label}`, keyX + 28, keyY + 1);
          keyY += 23;
        });

      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
      ctx.fill();
      ctx.restore();

      if (needsMore) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [spaceMode, domainShift, retrievalMode, targetDocs, themeTick]);

  const activeQuant = QUANT_PRESETS.find((q) => q.id === quantId) || QUANT_PRESETS[2];

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 05"
        title="Embedding Space, Anisotropy & Retrieval Engines"
        oneLiner="Watch vectors collapse into a narrow cone and drift off-target under proprietary domain shift."
        analogy="Think of a supermarket organized by meaning so apples sit beside pears. Anisotropy is cramming the entire supermarket into one narrow broom closet so soap sits two inches from apples."
        accent="blue"
        rightSlot={
          <SegmentedControl
            layoutId="space-mode"
            value={spaceMode}
            onChange={setSpaceMode}
            accent={spaceMode === 'anisotropic' ? 'crimson' : 'emerald'}
            size="sm"
            options={[
              { id: 'isotropic', label: 'Isotropic Ideal' },
              { id: 'anisotropic', label: 'Anisotropic Cone' },
            ]}
          />
        }
      />

      <div className="studio-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Animated Canvas (6 cols) */}
          <div className="lg:col-span-6 p-4 sm:p-5 studio-canvas border-b lg:border-b-0 lg:border-r border-[var(--border-color)] flex flex-col justify-between gap-4">
            <canvas
              ref={canvasRef}
              className="w-full max-w-[520px] mx-auto h-auto rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]"
            />

            <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[var(--accent-violet)]" />
                  Domain Shift (Corpus Mismatch)
                </span>
                <span className="font-mono text-sm font-extrabold text-rose-600 dark:text-rose-400">
                  {domainShift}% OOD
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={domainShift}
                onChange={(e) => setDomainShift(Number(e.target.value))}
                className="studio-slider"
              />
              <div className="flex justify-between text-xs font-mono text-[var(--text-muted)] mt-1">
                <span>0% Web Prose</span>
                <span>100% Proprietary Codes</span>
              </div>
            </div>
          </div>

          {/* Right Live Retrieval Comparator + Quantization Strip (6 cols) */}
          <div className="lg:col-span-6 p-4 sm:p-5 bg-[var(--bg-card)] flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold uppercase text-[var(--text-muted)]">
                  Retrieval Engine
                </span>
                <SegmentedControl
                  layoutId="ret-mode"
                  value={retrievalMode}
                  onChange={setRetrievalMode}
                  size="sm"
                  options={[
                    { id: 'dense', label: 'Dense' },
                    { id: 'bm25', label: 'BM25' },
                    { id: 'hybrid', label: 'Hybrid RRF' },
                    { id: 'colbert', label: 'ColBERT' },
                  ]}
                />
              </div>

              {/* Ranked Hits */}
              <div className="space-y-2">
                {targetDocs.slice(0, 4).map((doc, idx) => {
                  const isTrue = doc.cluster === 'target';
                  const isDist = doc.cluster === 'near-miss';
                  return (
                    <motion.div
                      layout
                      key={doc.id}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        isTrue
                          ? 'bg-emerald-500/8 border-emerald-500/30'
                          : isDist
                          ? 'bg-amber-500/8 border-amber-500/30'
                          : 'bg-[var(--bg-subtle)]/50 border-[var(--border-color)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center font-mono text-xs font-extrabold shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                            {doc.tag}: {doc.label}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--text-muted)] flex flex-wrap gap-x-2">
                            <span>cos {doc.cosine.toFixed(2)}</span>
                            <span>bm25 {doc.bm25.toFixed(2)}</span>
                            <span>maxsim {doc.colbert.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg text-white shrink-0 ${
                          isTrue ? 'bg-emerald-600' : isDist ? 'bg-amber-500' : 'bg-slate-500'
                        }`}
                      >
                        {doc.score.toFixed(2)}
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Compact Visual ColBERT MaxSim Matrix when ColBERT selected */}
              {retrievalMode === 'colbert' && (
                <div className="p-3 rounded-xl bg-violet-500/8 border border-violet-500/25">
                  <div className="text-[11px] font-mono font-bold text-violet-700 dark:text-violet-300 mb-2">
                    COLBERT MAXSIM TOKEN MATRIX (NO SINGLE-VECTOR LOSS)
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[11px]">
                    {[
                      { pair: 'ERR-4092', val: 0.99 },
                      { pair: 'timeout', val: 0.91 },
                      { pair: 'retry', val: 0.88 },
                      { pair: 'fix', val: 0.84 },
                    ].map((cell) => (
                      <div key={cell.pair} className="p-1.5 rounded-lg bg-violet-600 text-white font-bold">
                        <div>{cell.pair}</div>
                        <div className="text-violet-200 text-[10px]">{cell.val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Compact ANN Quantization Bar */}
            <div className="pt-3.5 border-t border-[var(--border-color)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-[var(--accent-blue)]" />
                  ANN Index (10M Vectors)
                </span>
                <div className="flex flex-wrap gap-1">
                  {QUANT_PRESETS.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setQuantId(q.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold border cursor-pointer transition-colors ${
                        quantId === q.id
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-color)]'
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-[var(--bg-subtle)]/70">
                  <div className="text-base font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                    {activeQuant.recall}%
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Recall@10</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--bg-subtle)]/70">
                  <div className="text-base font-extrabold font-mono text-violet-600 dark:text-violet-400">
                    {activeQuant.ramGb} GB
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">RAM</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--bg-subtle)]/70">
                  <div className="text-base font-extrabold font-mono text-amber-600 dark:text-amber-400">
                    {activeQuant.ms} ms
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">p95</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
