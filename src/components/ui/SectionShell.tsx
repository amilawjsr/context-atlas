import React from 'react';

interface SectionShellProps {
  id: string;
  chapter: string;
  title: string;
  subtitle: string;
  accent?: 'blue' | 'violet' | 'emerald' | 'amber' | 'crimson';
  keyInsight?: string;
  children: React.ReactNode;
}

const ACCENT_MAP = {
  blue: 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25',
  violet: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/25',
  emerald: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25',
  crimson: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
};

export const SectionShell: React.FC<SectionShellProps> = ({
  id,
  chapter,
  title,
  subtitle,
  accent = 'blue',
  keyInsight,
  children,
}) => {
  return (
    <section
      id={id}
      className="scroll-mt-24 py-12 md:py-16 border-b border-[var(--border-color)] last:border-b-0"
    >
      <div className="mb-7 md:mb-9">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider uppercase border ${ACCENT_MAP[accent]}`}
          >
            {chapter}
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.15]">
          {title}
        </h2>
        <p className="mt-3 text-lg sm:text-xl text-[var(--text-secondary)] max-w-4xl leading-relaxed">
          {subtitle}
        </p>

        {keyInsight && (
          <div className="mt-5 flex items-start gap-3 px-4 py-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] max-w-4xl">
            <span className="mt-1 w-2.5 h-2.5 rounded-full shrink-0 bg-[var(--accent-blue)]" />
            <p className="text-base sm:text-[17px] text-[var(--text-primary)] font-medium leading-snug">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-blue)] font-bold mr-2">
                First Principle:
              </span>
              {keyInsight}
            </p>
          </div>
        )}
      </div>

      {children}
    </section>
  );
};
