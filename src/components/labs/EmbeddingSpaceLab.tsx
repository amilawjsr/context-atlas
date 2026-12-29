import React, { useEffect, useRef, useState } from 'react';
import { Compass, Cpu, Database, Search, Sliders } from 'lucide-react';

type SpaceMode = 'isotropic' | 'anisotropic';
type RetrievalMode = 'dense' | 'bm25' | 'hybrid' | 'colbert';

interface QuantPreset {
  id: string;
  name: string;
  bits: string;
  recall: number;
  ramGb: number;
  latencyMs: number;
  note: string;
}

const QUANT_PRESETS: QuantPreset[] = [
  {
    id: 'flat',
    name: 'Flat FP32 (Exact Brute-Force)',
    bits: '32-bit float',
    recall: 100,
    ramGb: 61.4,
    latencyMs: 340,
    note: 'Perfect recall, but O(N) scan collapses past ~1M vectors.',
  },
  {
    id: 'hnsw',
    name: 'HNSW Graph (FP16)',
    bits: '16-bit float',
    recall: 97.5,
    ramGb: 38.2,
    latencyMs: 12,
    note: 'Industry workhorse: blazing sub-15ms graph hops, high RAM overhead.',
  },
  {
    id: 'sq8',
    name: 'HNSW + Scalar Quant (INT8)',
    bits: '8-bit int',
    recall: 95.8,
    ramGb: 16.4,
    latencyMs: 9,
    note: '4x RAM savings with tiny recall loss; best cost-performance sweet spot.',
  },
  {
    id: 'pq',
    name: 'IVF-PQ (Product Quantized)',
    bits: 'Compressed codes',
    recall: 83.2,
    ramGb: 3.8,
    latencyMs: 19,
    note: 'Huge compression, but quantization error blurs fine semantic distinctions unless rescored.',
  },
  {
    id: 'binary',
    name: 'Binary (1-bit) + Top-100 Rescore',
    bits: '1-bit + FP32 rescore',
    recall: 94.1,
    ramGb: 2.1,
    latencyMs: 14,
    note: '32x RAM compression via Hamming distance; MUST oversample & rescore with original vectors.',
  },
];

interface DocPoint {
  id: string;
  label: string;
  cluster: 'target' | 'near-miss' | 'unrelated';
  baseAngle: number;
  baseRadius: number;
  domainDriftAngle: number;
  bm25Score: number;
  colbertScore: number;
}

const DOC_POINTS: DocPoint[] = [
  {
    id: 'd1',
    label: 'ERR-4092-B Fix (TRUE)',
    cluster: 'target',
    baseAngle: -0.58,
    baseRadius: 0.78,
    domainDriftAngle: 0.48,
    bm25Score: 0.96,
    colbertScore: 0.97,
  },
  {
    id: 'd2',
    label: 'Retry Policy §4.1 (TRUE)',
    cluster: 'target',
    baseAngle: -0.45,
    baseRadius: 0.72,
    domainDriftAngle: 0.34,
    bm25Score: 0.61,
    colbertScore: 0.92,
  },
  {
    id: 'd3',
    label: 'ERR-4091-A Legacy (Distractor)',
    cluster: 'near-miss',
    baseAngle: -0.35,
    baseRadius: 0.8,
    domainDriftAngle: -0.18,
    bm25Score: 0.44,
    colbertScore: 0.51,
  },
  {
    id: 'd4',
    label: 'General HTTP 409 Blog',
    cluster: 'near-miss',
    baseAngle: -0.68,
    baseRadius: 0.82,
    domainDriftAngle: -0.05,
    bm25Score: 0.32,
    colbertScore: 0.46,
  },
  {
    id: 'd5',
    label: 'Billing Invoice Guide',
    cluster: 'unrelated',
    baseAngle: 1.15,
    baseRadius: 0.74,
    domainDriftAngle: -0.6,
    bm25Score: 0.08,
    colbertScore: 0.14,
  },
  {
    id: 'd6',
    label: 'HR Vacation FAQ',
    cluster: 'unrelated',
    baseAngle: 2.35,
    baseRadius: 0.78,
    domainDriftAngle: -1.1,
    bm25Score: 0.04,
    colbertScore: 0.11,
  },
  {
    id: 'd7',
    label: 'Kubernetes YAML Spec',
    cluster: 'unrelated',
    baseAngle: -2.15,
    baseRadius: 0.72,
    domainDriftAngle: 0.75,
    bm25Score: 0.19,
    colbertScore: 0.22,
  },
  {
    id: 'd8',
    label: 'TLS Cert Renewal',
    cluster: 'unrelated',
    baseAngle: 0.42,
    baseRadius: 0.75,
    domainDriftAngle: -0.35,
    bm25Score: 0.14,
    colbertScore: 0.25,
  },
];

export const EmbeddingSpaceLab: React.FC = () => {
  const [spaceMode, setSpaceMode] = useState<SpaceMode>('anisotropic');
  const [domainShift, setDomainShift] = useState<number>(65);
  const [retrievalMode, setRetrievalMode] = useState<RetrievalMode>('dense');
  const [quantIdx, setQuantIdx] = useState<number>(2);
  const [themeTick, setThemeTick] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const observer = new MutationObserver(() => setThemeTick((t) => t + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  // Compute simulated cosine & retrieval rankings based on current space + drift
  const queryAngle = spaceMode === 'anisotropic' ? -0.52 : -0.52;

  const computedDocs = DOC_POINTS.map((doc) => {
    const shiftFactor = domainShift / 100;
    // In anisotropic mode, all vectors get squeezed into a narrow cone around -0.52 rad!
    let angle = doc.baseAngle;
    if (spaceMode === 'anisotropic') {
      angle = -0.52 + (doc.baseAngle + 0.52) * 0.22;
    }
    // Domain shift pulls true proprietary targets away from query while leaving generic web distractors close!
    if (doc.cluster === 'target') {
      angle += doc.domainDriftAngle * shiftFactor * (spaceMode === 'anisotropic' ? 0.55 : 1.45);
    } else if (doc.cluster === 'near-miss') {
      angle += doc.domainDriftAngle * shiftFactor * 0.25;
    }

    const angleDiff = Math.abs(angle - queryAngle);
    const cosine = Math.max(0.05, Math.min(0.99, Math.cos(angleDiff)));

    // Compute score under chosen retrieval paradigm
    let finalScore = cosine;
    if (retrievalMode === 'bm25') {
      finalScore = doc.bm25Score;
    } else if (retrievalMode === 'hybrid') {
      // Simulated RRF blend
      finalScore = 0.52 * cosine + 0.48 * doc.bm25Score;
    } else if (retrievalMode === 'colbert') {
      // Token-level late interaction resists domain shift & single-vector compression
      finalScore = doc.colbertScore - shiftFactor * (doc.cluster === 'target' ? 0.06 : 0.02);
    }

    return {
      ...doc,
      angle,
      cosine,
      finalScore: Math.max(0.04, Math.min(0.99, finalScore)),
    };
  }).sort((a, b) => b.finalScore - a.finalScore);

  // High-DPI Canvas Renderer for the Embedding Geometry
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 520;
    const height = 370;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const isDark = document.documentElement.classList.contains('dark');
    const cx = width * 0.42;
    const cy = height * 0.56;
    const R = 118;

    ctx.clearRect(0, 0, width, height);

    // Subtle polar grid circles
    [0.35, 0.7, 1.0].forEach((frac) => {
      ctx.beginPath();
      ctx.arc(cx, cy, R * frac, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.10)';
      ctx.lineWidth = frac === 1 ? 1.5 : 1;
      ctx.stroke();
    });

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - R - 16, cy);
    ctx.lineTo(cx + R + 16, cy);
    ctx.moveTo(cx, cy - R - 16);
    ctx.lineTo(cx, cy + R + 16);
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
    ctx.stroke();

    // Anisotropic narrow cone highlight!
    if (spaceMode === 'anisotropic') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R + 8, -0.52 - 0.52, -0.52 + 0.52);
      ctx.closePath();
      ctx.fillStyle = isDark ? 'rgba(244, 63, 94, 0.14)' : 'rgba(225, 29, 72, 0.09)';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(244, 63, 94, 0.55)' : 'rgba(225, 29, 72, 0.45)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = isDark ? '#fda4af' : '#be123c';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('ANISOTROPIC CONE (ALL COSINE > 0.72!)', 16, 24);
    } else {
      ctx.fillStyle = isDark ? '#6ee7b7' : '#047857';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('ISOTROPIC IDEAL (UNIFORM HYPERSPHERE)', 16, 24);
    }

    // Draw Query Vector
    const qx = cx + Math.cos(queryAngle) * (R + 4);
    const qy = cy + Math.sin(queryAngle) * (R + 4);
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
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Query pill clamped cleanly inside canvas top-right
    const qLabel = 'QUERY: ERR-4092-B';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    const qW = ctx.measureText(qLabel).width + 14;
    const qBoxX = Math.min(width - qW - 10, qx + 12);
    const qBoxY = Math.max(36, qy - 24);
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(qBoxX, qBoxY, qW, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(qLabel, qBoxX + 7, qBoxY + 14);

    // Draw Document Vectors with clean, collision-free short badges + right-side callout stack
    const callouts: { tag: string; color: string; name: string; cos: number }[] = [];
    const tagMap: Record<string, string> = {
      d1: 'T1',
      d2: 'T2',
      d3: 'N1',
      d4: 'N2',
      d5: 'U1',
      d6: 'U2',
      d7: 'U3',
      d8: 'U4',
    };

    computedDocs.forEach((doc, rank) => {
      // Stagger radii slightly so clustered anisotropic points never sit on top of each other
      const rScale =
        doc.id === 'd1'
          ? 0.92
          : doc.id === 'd2'
          ? 0.64
          : doc.id === 'd3'
          ? 0.80
          : doc.id === 'd4'
          ? 0.50
          : doc.baseRadius;
      const r = R * rScale;
      const dx = cx + Math.cos(doc.angle) * r;
      const dy = cy + Math.sin(doc.angle) * r;

      const color =
        doc.cluster === 'target'
          ? '#10b981'
          : doc.cluster === 'near-miss'
          ? '#f59e0b'
          : '#94a3b8';

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(dx, dy);
      ctx.strokeStyle = color;
      ctx.globalAlpha = rank < 3 ? 0.65 : 0.28;
      ctx.lineWidth = rank < 2 ? 2 : 1.2;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Highlight top-2 retrieved halo
      if (rank < 2) {
        ctx.beginPath();
        ctx.arc(dx, dy, 13, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // Crisp node pill with short tag (T1, T2, N1, N2) — zero overlap!
      ctx.beginPath();
      ctx.arc(dx, dy, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(tagMap[doc.id], dx, dy + 3);
      ctx.textAlign = 'left';

      if (doc.cluster !== 'unrelated') {
        callouts.push({
          tag: tagMap[doc.id],
          color,
          name: doc.label.split(' (')[0],
          cos: doc.cosine,
        });
      }
    });

    // Clean non-overlapping right-side legend key for T1, T2, N1, N2
    const keyX = 354;
    let keyY = 236;
    ctx.fillStyle = isDark ? 'rgba(15,23,42,0.85)' : 'rgba(248,250,252,0.92)';
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.25)' : 'rgba(15,23,42,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(keyX - 8, keyY - 18, 164, 124, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText('VECTOR COSINE KEY', keyX, keyY - 4);
    keyY += 16;

    callouts.forEach((c) => {
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.roundRect(keyX, keyY - 10, 22, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText(c.tag, keyX + 4, keyY + 1);

      ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(`${c.cos.toFixed(2)} ${c.name.slice(0, 12)}`, keyX + 28, keyY + 1);
      keyY += 23;
    });

    // Origin
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.fill();
  }, [spaceMode, domainShift, retrievalMode, computedDocs, queryAngle, themeTick]);

  const activeQuant = QUANT_PRESETS[quantIdx];

  return (
    <div className="space-y-6">
      {/* Main Interactive Geometry + Retrieval Engine */}
      <div className="atlas-card overflow-hidden">
        <div className="p-5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent-blue)] font-bold flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              Interactive Latent Space &amp; Domain Shift Simulator
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] mt-1">
              Why Embeddings Lie: Anisotropy, OOD Drift &amp; Single-Vector Loss
            </h3>
          </div>

          {/* Space Mode Toggle */}
          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
            <button
              onClick={() => setSpaceMode('isotropic')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                spaceMode === 'isotropic'
                  ? 'bg-emerald-600 text-white'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Ideal Isotropic
            </button>
            <button
              onClick={() => setSpaceMode('anisotropic')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                spaceMode === 'anisotropic'
                  ? 'bg-rose-600 text-white'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Real Anisotropic Cone
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Canvas Panel */}
          <div className="lg:col-span-6 p-5 blueprint-grid border-b lg:border-b-0 lg:border-r border-[var(--border-color)] flex flex-col justify-between">
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                className="w-full max-w-[520px] h-auto rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]"
              />
            </div>

            {/* Domain Shift Slider */}
            <div className="mt-4 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[var(--accent-violet)]" />
                  Training Corpus Mismatch (Domain Shift)
                </label>
                <span className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400">
                  {domainShift}% OOD
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={domainShift}
                onChange={(e) => setDomainShift(Number(e.target.value))}
                className="atlas-slider"
              />
              <div className="flex justify-between gap-2 text-xs font-mono text-[var(--text-muted)] mt-1.5">
                <span>0% General Web</span>
                <span>100% Enterprise OOD</span>
              </div>
            </div>

            {/* Legend */}
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-mono text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-600" /> Query
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" /> True Evidence
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500" /> Semantic Distractor
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-slate-400" /> Unrelated Doc
              </span>
            </div>
          </div>

          {/* Right Panel: Retrieval Paradigm Comparator */}
          <div className="lg:col-span-6 p-5 sm:p-6 bg-[var(--bg-card)] flex flex-col justify-between gap-5">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-bold mb-2.5 flex items-center gap-1.5">
                <Search className="w-4 h-4 text-[var(--accent-blue)]" />
                Switch Retrieval Engine on Query: “Fix ERR-4092-B timeout”
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
                {[
                  { id: 'dense', label: 'Dense Only' },
                  { id: 'bm25', label: 'BM25 Sparse' },
                  { id: 'hybrid', label: 'Hybrid RRF' },
                  { id: 'colbert', label: 'ColBERT MaxSim' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setRetrievalMode(m.id as RetrievalMode)}
                    className={`px-3 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                      retrievalMode === m.id
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-blue-500'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Ranked Output List */}
              <div className="space-y-2.5">
                {computedDocs.slice(0, 5).map((doc, idx) => {
                  const isTrue = doc.cluster === 'target';
                  const isDistractor = doc.cluster === 'near-miss';
                  return (
                    <div
                      key={doc.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                        isTrue
                          ? 'bg-emerald-500/8 border-emerald-500/30'
                          : isDistractor
                          ? 'bg-amber-500/8 border-amber-500/30'
                          : 'bg-[var(--bg-subtle)]/60 border-[var(--border-color)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center font-mono text-xs font-extrabold text-[var(--text-primary)] shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug">
                            {doc.label}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--text-muted)] flex flex-wrap gap-x-2">
                            <span>cos={doc.cosine.toFixed(2)}</span>
                            <span>bm25={doc.bm25Score.toFixed(2)}</span>
                            <span>maxsim={doc.colbertScore.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-mono text-sm font-extrabold px-2.5 py-1 rounded-lg ${
                            isTrue
                              ? 'bg-emerald-600 text-white'
                              : isDistractor
                              ? 'bg-amber-500 text-white'
                              : 'bg-slate-500 text-white'
                          }`}
                        >
                          {doc.finalScore.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mode Explanation Box */}
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] text-sm sm:text-[15.5px] text-[var(--text-secondary)]">
              {retrievalMode === 'dense' && (
                <>
                  <strong className="text-rose-600 dark:text-rose-400">Dense Trap:</strong> Under high Domain Shift, general embedders treat{' '}
                  <code>ERR-4092-B</code> and <code>ERR-4091-A</code> as nearly identical vectors—and rank generic HTTP 409 blogs above the exact runbook!
                </>
              )}
              {retrievalMode === 'bm25' && (
                <>
                  <strong className="text-amber-600 dark:text-amber-400">BM25 Tradeoff:</strong> Nails exact token{' '}
                  <code>ERR-4092-B</code> at Rank #1, but drops conceptual <em>Retry Policy §4.1</em> because it doesn’t contain the exact error code string.
                </>
              )}
              {retrievalMode === 'hybrid' && (
                <>
                  <strong className="text-emerald-600 dark:text-emerald-400">Hybrid RRF Wins:</strong> Combines lexical exact-match precision (BM25) with semantic generalization (Dense) using rank fusion{' '}
                  <code>1/(k + rank)</code>—bringing BOTH true docs into Top-2!
                </>
              )}
              {retrievalMode === 'colbert' && (
                <>
                  <strong className="text-violet-600 dark:text-violet-400">ColBERT Late Interaction:</strong> Instead of squashing 500 tokens into 1 lossy vector, every token keeps its own vector and matches via{' '}
                  <code>MaxSim</code>—preserving exact codes AND semantics simultaneously (at 10x–30x RAM cost).
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Bar: ANN Indexing & Quantization Tradeoff Explorer */}
      <div className="atlas-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent-blue)] font-bold flex items-center gap-1.5">
              <Database className="w-4 h-4" />
              Vector Index &amp; Quantization Physics (10M Vectors × 1536 dims)
            </div>
            <h4 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] mt-0.5">
              Recall vs RAM vs Tail Latency Across ANN Index Structures
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 mb-5">
          {QUANT_PRESETS.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => setQuantIdx(idx)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                quantIdx === idx
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-[var(--bg-subtle)]/70 text-[var(--text-primary)] border-[var(--border-color)] hover:border-blue-500/60'
              }`}
            >
              <div className="text-sm font-bold leading-snug">{q.name.split(' ')[0]} {q.name.split(' ')[1]}</div>
              <div className={`text-xs font-mono mt-1 ${quantIdx === idx ? 'text-blue-100' : 'text-[var(--text-muted)]'}`}>
                {q.bits}
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4 rounded-xl bg-[var(--bg-subtle)]/60 border border-[var(--border-color)]">
          <div>
            <div className="text-xs font-mono uppercase text-[var(--text-muted)]">Recall@10</div>
            <div className="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {activeQuant.recall}%
            </div>
            <div className="h-2.5 mt-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden border border-[var(--border-color)]">
              <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${activeQuant.recall}%` }} />
            </div>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[var(--text-muted)]">RAM Footprint (10M vecs)</div>
            <div className="text-2xl font-extrabold font-mono text-violet-600 dark:text-violet-400">
              {activeQuant.ramGb} GB
            </div>
            <div className="h-2.5 mt-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden border border-[var(--border-color)]">
              <div
                className="h-full bg-violet-500 transition-all duration-300"
                style={{ width: `${Math.min(100, (activeQuant.ramGb / 62) * 100)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[var(--text-muted)]">p95 Search Latency</div>
            <div className="text-2xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
              {activeQuant.latencyMs} ms
            </div>
            <div className="h-2.5 mt-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden border border-[var(--border-color)]">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${Math.min(100, (activeQuant.latencyMs / 340) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[var(--accent-blue)] shrink-0" />
          <span>
            <strong>{activeQuant.name}:</strong> {activeQuant.note}
          </span>
        </p>
      </div>
    </div>
  );
};
