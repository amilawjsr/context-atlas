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
  accent?: 'blue' | 'violet' | 'emerald' | 'crimson' | 'ink';
  size?: 'sm' | 'md';
}

const PILL_BG = {
  ink: 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950',
  blue: 'bg-blue-700 text-white',
  violet: 'bg-violet-700 text-white',
  emerald: 'bg-emerald-700 text-white',
  crimson: 'bg-rose-700 text-white',
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  accent = 'ink',
  size = 'md',
}: SegmentedControlProps<T>) {
  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]"
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        const isDarkInk = accent === 'ink';
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative rounded-lg font-semibold transition-colors cursor-pointer select-none flex items-center gap-1.5 ${
              size === 'sm' ? 'px-3 py-1.5 text-xs sm:text-sm' : 'px-3.5 py-2 text-sm'
            } ${
              active
                ? isDarkInk
                  ? 'text-white dark:text-zinc-950'
                  : 'text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                className={`absolute inset-0 rounded-lg shadow-xs ${PILL_BG[accent]}`}
              />
            )}
            <span className="relative z-10">{opt.label}</span>
            {opt.badge && (
              <span
                className={`relative z-10 font-mono text-[11px] px-1.5 py-0.5 rounded ${
                  active
                    ? isDarkInk
                      ? 'bg-white/20 dark:bg-zinc-950/15'
                      : 'bg-white/20 text-white'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-color)]'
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
