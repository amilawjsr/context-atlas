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
      className="group inline-flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
      aria-label="Context Atlas Universe Map"
    >
      <motion.div
        whileHover={{ scale: 1.07, rotate: 6 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className="relative shrink-0"
        style={{ width: size, height: size }}
      >
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-cyan-500/35 via-indigo-500/35 to-fuchsia-500/35 blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
        <svg viewBox="0 0 64 64" className="relative w-full h-full" fill="none">
          <defs>
            <linearGradient id="ca-bg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#090F1E" />
              <stop offset="100%" stopColor="#1B1540" />
            </linearGradient>
            <linearGradient id="ca-top" x1="12" y1="12" x2="52" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#E879F9" />
            </linearGradient>
            <linearGradient id="ca-bot" x1="16" y1="48" x2="48" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ca-bg)" stroke="url(#ca-top)" strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="21" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1.4" strokeDasharray="3 3" />
          <polygon points="32,10 52,26 32,42 12,26" fill="url(#ca-top)" fillOpacity="0.22" stroke="url(#ca-top)" strokeWidth="2.1" strokeLinejoin="round" />
          <polygon points="32,22 49,36 32,52 15,36" fill="url(#ca-bot)" fillOpacity="0.20" stroke="url(#ca-bot)" strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="32" y1="10" x2="32" y2="52" stroke="#E2E8F0" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="32" cy="10" r="3.2" fill="#38BDF8" />
          <circle cx="52" cy="26" r="2.8" fill="#E879F9" />
          <circle cx="12" cy="26" r="2.8" fill="#818CF8" />
          <circle cx="32" cy="52" r="3.2" fill="#34D399" />
          <circle cx="32" cy="31" r="4" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {showWordmark && (
        <div className="leading-none hidden md:block">
          <div className="font-display font-black text-[18px] tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-blue)] transition-colors">
            Context Atlas
          </div>
          <div className="text-[10.5px] font-mono font-medium text-[var(--text-muted)] mt-1">
            Visual AI Engineering Map
          </div>
        </div>
      )}
    </button>
  );
};
