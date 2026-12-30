import React from 'react';
import { motion } from 'framer-motion';

interface ContextAtlasLogoProps {
  size?: number;
  onClick?: () => void;
}

export const ContextAtlasLogo: React.FC<ContextAtlasLogoProps> = ({
  size = 34,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 focus:outline-none cursor-pointer text-left"
      aria-label="Context Atlas Home"
    >
      {/* Bespoke Geometric Compass-Layer Emblem */}
      <motion.div
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
        className="shrink-0"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 40 40" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="caBrandAccent" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          {/* High-contrast architectural squircle */}
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="11"
            className="fill-zinc-950 dark:fill-white"
          />
          {/* Subtle inner coordinate frame */}
          <rect
            x="7"
            y="7"
            width="26"
            height="26"
            rx="6.5"
            className="stroke-white/15 dark:stroke-zinc-950/15"
            strokeWidth="1.2"
          />
          {/* Stacked Context Layers + Precision Compass Star */}
          <path
            d="M20 10L28.5 16.5L20 23L11.5 16.5L20 10Z"
            fill="url(#caBrandAccent)"
          />
          <path
            d="M11.5 22.5L20 29L28.5 22.5"
            className="stroke-white dark:stroke-zinc-950"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="16.5" r="2.2" className="fill-zinc-950 dark:fill-white" />
        </svg>
      </motion.div>

      {/* Editorial Studio Wordmark */}
      <div className="hidden min-[360px]:flex flex-col leading-none">
        <div className="flex items-baseline gap-1">
          <span className="font-display font-bold text-[18px] sm:text-[19px] tracking-[-0.045em] text-[var(--text-primary)]">
            Context
          </span>
          <span className="font-display font-normal text-[18px] sm:text-[19px] tracking-[-0.03em] text-[var(--text-muted)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            Atlas
          </span>
        </div>
        <span className="hidden sm:block mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
          Visual AI Guide
        </span>
      </div>
    </button>
  );
};
