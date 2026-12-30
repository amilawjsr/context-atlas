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
      className="group inline-flex items-center gap-2.5 focus:outline-none cursor-pointer"
      aria-label="Context Atlas Home"
    >
      <motion.div
        whileHover={{ rotate: 18, scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
        className="shrink-0"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="var(--bg-card)"
            stroke="var(--text-primary)"
            strokeWidth="2.8"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="19"
            ry="9"
            transform="rotate(-32 32 32)"
            stroke="#2563EB"
            strokeWidth="2.6"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="19"
            ry="9"
            transform="rotate(32 32 32)"
            stroke="var(--text-primary)"
            strokeOpacity="0.28"
            strokeWidth="2.2"
          />
          <circle cx="32" cy="32" r="5" fill="var(--text-primary)" />
          <circle cx="48" cy="22" r="4" fill="#2563EB" />
          <circle cx="16" cy="42" r="4" fill="#10B981" />
        </svg>
      </motion.div>

      <div className="hidden min-[380px]:flex items-baseline gap-1 tracking-tight leading-none">
        <span className="font-display font-extrabold text-[19px] text-[var(--text-primary)]">
          context
        </span>
        <span className="font-display font-semibold text-[19px] text-blue-600 dark:text-blue-400">
          atlas
        </span>
      </div>
    </button>
  );
};
