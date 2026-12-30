import React from 'react';

interface StudioPageHeaderProps {
  stepBadge: string;
  title: string;
  oneLiner: string;
  accent?: 'blue' | 'violet' | 'emerald' | 'amber' | 'crimson';
  rightSlot?: React.ReactNode;
}

const DOT_CLASSES = {
  blue: 'bg-blue-700',
  violet: 'bg-violet-700',
  emerald: 'bg-emerald-700',
  amber: 'bg-amber-600',
  crimson: 'bg-rose-700',
};

export const StudioPageHeader: React.FC<StudioPageHeaderProps> = ({
  stepBadge,
  title,
  oneLiner,
  accent = 'blue',
  rightSlot,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-5 border-b border-[var(--border-color)]">
      <div>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-color)] mb-2.5">
          <span className={`w-2 h-2 rounded-full ${DOT_CLASSES[accent]}`} />
          {stepBadge}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
          {title}
        </h1>
        <p className="mt-1.5 text-base sm:text-[17px] text-[var(--text-secondary)] max-w-3xl">
          {oneLiner}
        </p>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};
