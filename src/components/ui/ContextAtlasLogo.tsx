import React from 'react';
import { motion } from 'framer-motion';

interface ContextAtlasLogoProps {
  size?: number;
  showWordmark?: boolean;
  onClick?: () => void;
}

export const ContextAtlasLogo: React.FC<ContextAtlasLogoProps> = ({
  size = 38,
  showWordmark = true,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-3 text-left focus:outline-none cursor-pointer"
      aria-label="Context Atlas Home"
    >
      <motion.div
        whileHover={{ scale: 1.06, rotate: 4 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className="relative shrink-0"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" fill="none">
          <defs>
            <linearGradient id="ca-bg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <linearGradient id="ca-top" x1="14" y1="12" x2="50" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
            <linearGradient id="ca-bot" x1="16" y1="48" x2="48" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ca-bg)" />
          <circle
            cx="32"
            cy="32"
            r="21"
            stroke="#818CF8"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <polygon
            points="32,11 51,26 32,41 13,26"
            fill="url(#ca-top)"
            fillOpacity="0.26"
            stroke="url(#ca-top)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <polygon
            points="32,23 48,36 32,51 16,36"
            fill="url(#ca-bot)"
            fillOpacity="0.22"
            stroke="url(#ca-bot)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <line x1="32" y1="11" x2="32" y2="51" stroke="#E2E8F0" strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="32" cy="11" r="3.2" fill="#38BDF8" />
          <circle cx="51" cy="26" r="2.8" fill="#A855F7" />
          <circle cx="13" cy="26" r="2.8" fill="#6366F1" />
          <circle cx="32" cy="51" r="3.2" fill="#10B981" />
          <circle cx="32" cy="31" r="3.8" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {showWordmark && (
        <div className="leading-none hidden sm:block">
          <div className="font-display font-extrabold text-[19px] tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-blue)] transition-colors">
            Context Atlas
          </div>
          <div className="text-[11px] font-mono font-medium text-[var(--text-muted)] mt-1">
            Interactive Retrieval Studio
          </div>
        </div>
      )}
    </button>
  );
};
