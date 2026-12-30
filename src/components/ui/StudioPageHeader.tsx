import React from 'react';
import { Lightbulb } from 'lucide-react';

interface StudioPageHeaderProps {
  stepBadge: string;
  title: string;
  oneLiner: string;
  analogy?: string;
  accent?: 'blue' | 'violet' | 'emerald' | 'amber' | 'crimson';
  rightSlot?: React.ReactNode;
}

const DOT_CLASSES = {
  blue: 'bg-blue-600',
  violet: 'bg-violet-600',
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-600',
  crimson: 'bg-rose-600',
};

export const StudioPageHeader: React.FC<StudioPageHeaderProps> = ({
  stepBadge,
  title,
  oneLiner,
  analogy,
  accent = 'blue',
  rightSlot,
}) => {
  return (
    <div className="space-y-4 pb-5 mb-6 border-b border-[var(--border-color)]">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-mono font-semibold uppercase tracking-wider bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-color)] mb-2.5">
            <span className={`w-2 h-2 rounded-full ${DOT_CLASSES[accent]}`} />
            {stepBadge}
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
            {title}
          </h1>
          <p className="mt-1.5 text-base text-[var(--text-secondary)] max-w-3xl">
            {oneLiner}
          </p>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      {analogy && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-blue-500/6 border border-blue-500/20">
          <Lightbulb className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="text-sm sm:text-[15px] text-[var(--text-primary)] leading-snug">
            <span className="font-bold text-blue-700 dark:text-blue-300 mr-1.5">
              Real-World Analogy:
            </span>
            {analogy}
          </p>
        </div>
      )}
    </div>
  );
};
