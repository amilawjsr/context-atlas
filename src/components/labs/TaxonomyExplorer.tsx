import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Filter,
} from 'lucide-react';
import { RAG_TAXONOMY, RagTechnique, TaxonomyFamily } from '../../data/ragData';

const FAMILIES: ('All' | TaxonomyFamily)[] = [
  'All',
  'Foundational',
  'Query Intelligence',
  'Representation & Chunking',
  'Graph & Memory',
  'Adaptive & Reflective',
  'Agentic & Context-Native',
];

const FAMILY_COLORS: Record<TaxonomyFamily, string> = {
  Foundational: '#2563eb',
  'Query Intelligence': '#0891b2',
  'Representation & Chunking': '#059669',
  'Graph & Memory': '#7c3aed',
  'Adaptive & Reflective': '#d97706',
  'Agentic & Context-Native': '#e11d48',
};

export const TaxonomyExplorer: React.FC = () => {
  const [familyFilter, setFamilyFilter] = useState<'All' | TaxonomyFamily>('All');
  const [selectedId, setSelectedId] = useState<string>('hipporag2');

  const filtered = useMemo(() => {
    if (familyFilter === 'All') return RAG_TAXONOMY;
    return RAG_TAXONOMY.filter((t) => t.family === familyFilter);
  }, [familyFilter]);

  const selected: RagTechnique =
    RAG_TAXONOMY.find((t) => t.id === selectedId) || RAG_TAXONOMY[0];

  return (
    <div className="space-y-6">
      {/* Family Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-bold mr-1 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" /> Family:
        </span>
        {FAMILIES.map((fam) => {
          const active = fam === familyFilter;
          const dotColor = fam === 'All' ? '#64748b' : FAMILY_COLORS[fam];
          return (
            <button
              key={fam}
              onClick={() => setFamilyFilter(fam)}
              className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                active
                  ? 'bg-[var(--text-primary)] text-[var(--bg-page)] border-[var(--text-primary)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-[var(--border-strong)]'
              }`}
            >
              {fam !== 'All' && (
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: dotColor }} />
              )}
              {fam}
            </button>
          );
        })}
      </div>

      {/* Main Constellation Map + Spec Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive 2D Tradeoff Constellation (Complexity/Cost vs Accuracy Ceiling) */}
        <div className="lg:col-span-7 atlas-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--accent-blue)] flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                Interactive RAG Landscape Map (Click Any Node)
              </div>
              <div className="text-sm text-[var(--text-secondary)]">
                Accuracy Ceiling vs Engineering Complexity &amp; Latency Cost
              </div>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)]">
              {filtered.length} techniques
            </span>
          </div>

          <div className="p-4 blueprint-grid flex-1 flex items-center justify-center">
            <svg
              viewBox="0 0 600 390"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive scatter map of 23 RAG techniques plotting complexity vs accuracy"
            >
              {/* Quadrant Shading */}
              <rect x="64" y="28" width="250" height="160" fill="rgba(16, 185, 129, 0.07)" />
              <text x="76" y="47" fill="#059669" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                HIGH ROI SWEET SPOT
              </text>

              <rect x="314" y="28" width="256" height="160" fill="rgba(124, 58, 237, 0.06)" />
              <text x="560" y="47" textAnchor="end" fill="#7c3aed" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                FRONTIER / HIGH COMPLEXITY
              </text>

              {/* Gridlines */}
              {[0, 25, 50, 75, 100].map((v) => {
                const y = 340 - (v / 100) * 310;
                const x = 64 + (v / 100) * 506;
                return (
                  <g key={`grid-${v}`}>
                    <line x1="64" y1={y} x2="570" y2={y} stroke="var(--border-color)" strokeDasharray="3 4" />
                    <line x1={x} y1="28" x2={x} y2="340" stroke="var(--border-color)" strokeDasharray="3 4" />
                  </g>
                );
              })}

              {/* Axes */}
              <line x1="64" y1="340" x2="570" y2="340" stroke="var(--border-strong)" strokeWidth="2" />
              <line x1="64" y1="28" x2="64" y2="340" stroke="var(--border-strong)" strokeWidth="2" />

              <text
                x="317"
                y="374"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                ENGINEERING COMPLEXITY + COST →
              </text>
              <text
                x="22"
                y="184"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                transform="rotate(-90 22 184)"
              >
                ACCURACY CEILING →
              </text>

              {/* Technique Nodes */}
              {RAG_TAXONOMY.map((tech) => {
                const isVisible = familyFilter === 'All' || tech.family === familyFilter;
                const isSelected = tech.id === selected.id;
                const xVal = tech.complexity * 0.55 + tech.cost * 0.45;
                const cx = 64 + (xVal / 100) * 490;
                const cy = 340 - ((tech.accuracy - 35) / 65) * 296;
                const color = FAMILY_COLORS[tech.family];

                // Hand-tuned non-overlapping callout offsets for landmark techniques
                const labelCfg: Record<
                  string,
                  { dx: number; dy: number; anchor: 'start' | 'end' | 'middle'; short: string }
                > = {
                  'naive-rag': { dx: 10, dy: 4, anchor: 'start', short: 'Naive RAG' },
                  'hybrid-rrf': { dx: 10, dy: 4, anchor: 'start', short: 'Hybrid RRF' },
                  cag: { dx: 10, dy: -8, anchor: 'start', short: 'CAG' },
                  'contextual-retrieval': { dx: -10, dy: -8, anchor: 'end', short: 'Contextual' },
                  crag: { dx: 10, dy: 14, anchor: 'start', short: 'CRAG' },
                  hipporag2: { dx: -10, dy: -8, anchor: 'end', short: 'HippoRAG 2' },
                  'ms-graphrag': { dx: -10, dy: 14, anchor: 'end', short: 'MS GraphRAG' },
                  'agentic-rag': { dx: -10, dy: -8, anchor: 'end', short: 'Agentic RAG' },
                };
                const cfg = labelCfg[tech.id];

                return (
                  <g
                    key={tech.id}
                    onClick={() => setSelectedId(tech.id)}
                    className="cursor-pointer transition-opacity"
                    opacity={isVisible ? 1 : 0.14}
                  >
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r="16"
                        fill={color}
                        fillOpacity="0.22"
                        stroke={color}
                        strokeWidth="2.5"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 9 : 6.5}
                      fill={color}
                      stroke="var(--bg-card)"
                      strokeWidth="2"
                    />
                    {(isSelected || cfg) && (
                      <text
                        x={cx + (cfg ? cfg.dx : cx > 430 ? -12 : 12)}
                        y={cy + (cfg ? cfg.dy : -10)}
                        textAnchor={cfg ? cfg.anchor : cx > 430 ? 'end' : 'start'}
                        fill="var(--text-primary)"
                        fontSize={isSelected ? '11.5' : '10'}
                        fontWeight={isSelected ? '800' : '600'}
                      >
                        {cfg ? cfg.short : tech.name.split(' (')[0]}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Technique Deep Spec Card */}
        <div className="lg:col-span-5 atlas-card p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-white"
                style={{ backgroundColor: FAMILY_COLORS[selected.family] }}
              >
                {selected.family}
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-color)]">
                Adoption: {selected.adoptedInProduction}
              </span>
            </div>

            <h3 className="text-2xl font-extrabold text-[var(--text-primary)] mt-1">
              {selected.name}
            </h3>
            <div className="text-xs font-mono text-[var(--text-muted)] mt-1 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              {selected.paper} ({selected.year})
            </div>

            <p className="text-base text-[var(--text-secondary)] mt-3 leading-relaxed">
              {selected.summary}
            </p>

            {/* Visual Mini Pipeline Flow */}
            <div className="mt-4 p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
              <div className="text-[11px] font-mono font-bold uppercase text-[var(--text-muted)] mb-2">
                Execution Flow
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {selected.flow.map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs font-mono font-bold text-[var(--text-primary)]">
                      {step}
                    </span>
                    {i < selected.flow.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* 4 Metric Bars */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              {[
                { label: 'Accuracy Ceiling', val: selected.accuracy, bar: 'bg-emerald-500' },
                { label: 'Latency Overhead', val: selected.latency, bar: 'bg-amber-500' },
                { label: 'Compute / Token Cost', val: selected.cost, bar: 'bg-rose-500' },
                { label: 'Infra Complexity', val: selected.complexity, bar: 'bg-violet-500' },
              ].map((m) => (
                <div key={m.label} className="p-2.5 rounded-lg bg-[var(--bg-subtle)]/70 border border-[var(--border-color)]">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-[var(--text-secondary)]">{m.label}</span>
                    <span className="font-mono text-[var(--text-primary)]">{m.val}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                    <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${m.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[var(--border-color)]">
            <div className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong>Best For:</strong> {selected.bestFor}
              </span>
            </div>
            <div className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>
                <strong>Fatal Flaw:</strong> {selected.fatalWeakness}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Selectable Pill Strip of All Filtered Techniques */}
      <div className="atlas-card p-4 sm:p-5">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
          Browse All {filtered.length} Techniques (Click to Inspect)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {filtered.map((tech) => {
            const active = tech.id === selected.id;
            return (
              <button
                key={tech.id}
                onClick={() => setSelectedId(tech.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/20'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/40 hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: FAMILY_COLORS[tech.family] }}
                  />
                  <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {tech.name}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1.5 text-xs font-mono text-[var(--text-muted)]">
                  <span>{tech.year}</span>
                  <span>Acc {tech.accuracy} · Cost {tech.cost}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
