import React from 'react';
import { Sparkles } from 'lucide-react';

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
  amber: 'bg-amber-500',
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
    <div className="space-y-3 mb-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            <span className={`w-2 h-2 rounded-full ${DOT_CLASSES[accent]}`} />
            {stepBadge}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.12]">
            {title}
          </h1>
          <p className="mt-1 text-base text-[var(--text-secondary)] max-w-2xl">
            {oneLiner}
          </p>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      {analogy && (
        <div className="inline-flex items-start gap-2 px-3.5 py-2 rounded-full bg-[var(--bg-subtle)] text-sm text-[var(--text-secondary)] max-w-full">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <span className="leading-snug">{analogy}</span>
        </div>
      )}
    </div>
  );
};
