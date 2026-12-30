import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { RAG_TAXONOMY, RagTechnique, TaxonomyFamily } from '../../data/ragData';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StudioPageHeader } from '../ui/StudioPageHeader';

const FAMILY_COLORS: Record<TaxonomyFamily, string> = {
  Foundational: '#2563eb',
  'Query Intelligence': '#0891b2',
  'Chunk & Vector': '#059669',
  'Graph & Memory': '#7c3aed',
  Adaptive: '#d97706',
  'Agentic & Cache': '#e11d48',
};

const FAMILIES: ('All' | TaxonomyFamily)[] = [
  'All',
  'Foundational',
  'Query Intelligence',
  'Chunk & Vector',
  'Graph & Memory',
  'Adaptive',
  'Agentic & Cache',
];

export const TaxonomyExplorer: React.FC = () => {
  const [familyFilter, setFamilyFilter] = useState<'All' | TaxonomyFamily>('All');
  const [selectedId, setSelectedId] = useState<string>('hipporag2');

  const filtered = useMemo(() => {
    if (familyFilter === 'All') return RAG_TAXONOMY;
    return RAG_TAXONOMY.filter((t) => t.family === familyFilter);
  }, [familyFilter]);

  const selected: RagTechnique =
    RAG_TAXONOMY.find((t) => t.id === selectedId) || RAG_TAXONOMY[0];

  const labelCfg: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' }> = {
    'naive-rag': { dx: 11, dy: 4, anchor: 'start' },
    'hybrid-rrf': { dx: 11, dy: 4, anchor: 'start' },
    cag: { dx: 11, dy: -8, anchor: 'start' },
    'contextual-retrieval': { dx: -11, dy: -8, anchor: 'end' },
    crag: { dx: 11, dy: 14, anchor: 'start' },
    hipporag2: { dx: -11, dy: -8, anchor: 'end' },
    'ms-graphrag': { dx: -11, dy: 14, anchor: 'end' },
    'agentic-rag': { dx: -11, dy: -8, anchor: 'end' },
  };

  return (
    <div className="space-y-5">
      <StudioPageHeader
        stepBadge="Module 09"
        title="The Complete 23-Technique RAG Taxonomy"
        oneLiner="Click any node on the constellation map to inspect its execution flow, tradeoffs, and fatal flaw."
        accent="blue"
      />

      {/* Family Filter */}
      <SegmentedControl
        layoutId="tax-family"
        value={familyFilter}
        onChange={setFamilyFilter}
        size="sm"
        options={FAMILIES.map((f) => ({ id: f, label: f }))}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Constellation Scatter Plot (7 cols) */}
        <div className="lg:col-span-7 studio-card overflow-hidden">
          <div className="p-4 studio-canvas">
            <svg viewBox="0 0 600 375" className="w-full h-auto select-none">
              <rect x="64" y="24" width="250" height="156" fill="rgba(5,150,105,0.07)" />
              <text x="76" y="43" fill="#059669" fontSize="10.5" fontWeight="800" fontFamily="Geist Mono, monospace">
                HIGH ROI SWEET SPOT
              </text>
              <rect x="314" y="24" width="256" height="156" fill="rgba(124,58,237,0.06)" />
              <text x="560" y="43" textAnchor="end" fill="#7c3aed" fontSize="10.5" fontWeight="800" fontFamily="Geist Mono, monospace">
                FRONTIER / HIGH COMPLEXITY
              </text>

              {[0, 25, 50, 75, 100].map((v) => {
                const y = 328 - (v / 100) * 300;
                const x = 64 + (v / 100) * 506;
                return (
                  <g key={`g-${v}`}>
                    <line x1="64" y1={y} x2="570" y2={y} stroke="var(--border-color)" strokeDasharray="3 4" />
                    <line x1={x} y1="24" x2={x} y2="328" stroke="var(--border-color)" strokeDasharray="3 4" />
                  </g>
                );
              })}

              <line x1="64" y1="328" x2="570" y2="328" stroke="var(--border-strong)" strokeWidth="2" />
              <line x1="64" y1="24" x2="64" y2="328" stroke="var(--border-strong)" strokeWidth="2" />

              <text x="317" y="360" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700" fontFamily="Geist Mono, monospace">
                COMPLEXITY &amp; COST →
              </text>
              <text
                x="22"
                y="176"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="11"
                fontWeight="700"
                fontFamily="Geist Mono, monospace"
                transform="rotate(-90 22 176)"
              >
                ACCURACY CEILING →
              </text>

              {RAG_TAXONOMY.map((tech) => {
                const visible = familyFilter === 'All' || tech.family === familyFilter;
                const active = tech.id === selected.id;
                const xVal = tech.complexity * 0.55 + tech.cost * 0.45;
                const cx = 64 + (xVal / 100) * 490;
                const cy = 328 - ((tech.accuracy - 35) / 65) * 288;
                const color = FAMILY_COLORS[tech.family];
                const cfg = labelCfg[tech.id];

                return (
                  <g
                    key={tech.id}
                    onClick={() => setSelectedId(tech.id)}
                    className="cursor-pointer transition-opacity"
                    opacity={visible ? 1 : 0.14}
                  >
                    {active && (
                      <circle cx={cx} cy={cy} r="16" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2.5" />
                    )}
                    <circle cx={cx} cy={cy} r={active ? 9 : 6.5} fill={color} stroke="var(--bg-card)" strokeWidth="2" />
                    {(active || cfg) && (
                      <text
                        x={cx + (cfg ? cfg.dx : cx > 430 ? -12 : 12)}
                        y={cy + (cfg ? cfg.dy : -10)}
                        textAnchor={cfg ? cfg.anchor : cx > 430 ? 'end' : 'start'}
                        fill="var(--text-primary)"
                        fontSize={active ? '11.5' : '10'}
                        fontWeight={active ? '800' : '600'}
                      >
                        {tech.short}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Compact Selectable Pill Bar */}
          <div className="p-3.5 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex flex-wrap gap-1.5">
            {filtered.map((tech) => {
              const active = tech.id === selected.id;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setSelectedId(tech.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-[var(--bg-subtle)]/70 text-[var(--text-primary)] border-[var(--border-color)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: active ? '#fff' : FAMILY_COLORS[tech.family] }}
                  />
                  {tech.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Technique Inspector Card (5 cols) */}
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-5 studio-card p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold text-white"
              style={{ backgroundColor: FAMILY_COLORS[selected.family] }}
            >
              {selected.family}
            </span>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-primary)]">
              {selected.adoption} ({selected.year})
            </span>
          </div>

          <div>
            <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">{selected.name}</h3>
            <div className="text-xs font-mono text-[var(--text-muted)] mt-1 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              {selected.paper}
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2.5">
              {selected.oneLiner}
            </p>
          </div>

          {/* Mini Flow Chips */}
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]/75 border border-[var(--border-color)] flex flex-wrap items-center gap-1.5">
            {selected.flow.map((step, i) => (
              <React.Fragment key={step}>
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs font-mono font-bold">
                  {step}
                </span>
                {i < selected.flow.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
              </React.Fragment>
            ))}
          </div>

          {/* 4 Visual Bars */}
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Accuracy', val: selected.accuracy, bar: 'bg-emerald-500' },
              { label: 'Latency', val: selected.latency, bar: 'bg-amber-500' },
              { label: 'Cost', val: selected.cost, bar: 'bg-rose-500' },
              { label: 'Complexity', val: selected.complexity, bar: 'bg-violet-500' },
            ].map((m) => (
              <div key={m.label} className="p-2.5 rounded-xl bg-[var(--bg-subtle)]/60">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>{m.label}</span>
                  <span className="font-mono">{m.val}</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                  <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${m.val}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--border-color)] text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Wins at:</strong> {selected.bestFor}</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span><strong>Fatal flaw:</strong> {selected.fatalFlaw}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
