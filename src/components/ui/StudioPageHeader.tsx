import React from 'react';

interface StudioPageHeaderProps {
  stepBadge: string;
  title: string;
  oneLiner: string;
  accent?: 'blue' | 'violet' | 'emerald' | 'amber' | 'crimson';
  rightSlot?: React.ReactNode;
}

const BADGE_CLASSES = {
  blue: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25',
  violet: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25',
  emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25',
  crimson: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
};

export const StudioPageHeader: React.FC<StudioPageHeaderProps> = ({
  stepBadge,
  title,
  oneLiner,
  accent = 'blue',
  rightSlot,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-3.5">
      <div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border mb-2 ${BADGE_CLASSES[accent]}`}
        >
          {stepBadge}
        </span>
        <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
          {title}
        </h1>
        <p className="mt-1 text-base sm:text-[17px] text-[var(--text-secondary)] max-w-3xl">
          {oneLiner}
        </p>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};
