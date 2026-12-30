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
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="relative shrink-0"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
          <rect x="2" y="2" width="60" height="60" rx="14" fill="#09090B" />
          <circle cx="32" cy="32" r="20" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.5" strokeDasharray="3 3" />
          <polygon
            points="32,10 52,26 32,42 12,26"
            fill="#FFFFFF"
            fillOpacity="0.12"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon
            points="32,22 48,36 32,52 16,36"
            fill="#2563EB"
            fillOpacity="0.32"
            stroke="#60A5FA"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="32" y1="10" x2="32" y2="52" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="32" cy="10" r="3" fill="#FFFFFF" />
          <circle cx="32" cy="52" r="3" fill="#60A5FA" />
          <circle cx="32" cy="31" r="4" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {showWordmark && (
        <div className="leading-none">
          <div className="font-display font-extrabold text-[21px] tracking-tight text-[var(--text-primary)]">
            Context Atlas
          </div>
          <div className="text-[11px] font-mono font-medium text-[var(--text-muted)] mt-0.5 hidden sm:block">
            Visual Guide to RAG &amp; Agentic AI
          </div>
        </div>
      )}
    </button>
  );
};
