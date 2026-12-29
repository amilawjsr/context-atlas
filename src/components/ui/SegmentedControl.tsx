import React from 'react';
import { motion } from 'framer-motion';

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  badge?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (val: T) => void;
  layoutId: string;
  accent?: 'blue' | 'violet' | 'emerald' | 'crimson';
  size?: 'sm' | 'md';
}

const PILL_BG = {
  blue: 'bg-blue-600 text-white shadow-sm',
  violet: 'bg-violet-600 text-white shadow-sm',
  emerald: 'bg-emerald-600 text-white shadow-sm',
  crimson: 'bg-rose-600 text-white shadow-sm',
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  accent = 'blue',
  size = 'md',
}: SegmentedControlProps<T>) {
  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-color)]"
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative rounded-xl font-semibold transition-colors cursor-pointer select-none flex items-center gap-1.5 ${
              size === 'sm' ? 'px-3 py-1.5 text-xs sm:text-sm' : 'px-3.5 py-2 text-sm'
            } ${
              active
                ? 'text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className={`absolute inset-0 rounded-xl ${PILL_BG[accent]}`}
              />
            )}
            <span className="relative z-10">{opt.label}</span>
            {opt.badge && (
              <span
                className={`relative z-10 font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
