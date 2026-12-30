import React from 'react';
import { motion } from 'framer-motion';

interface ContextAtlasLogoProps {
  size?: number;
  showWordmark?: boolean;
  onClick?: () => void;
}

export const ContextAtlasLogo: React.FC<ContextAtlasLogoProps> = ({
  size = 34,
  showWordmark = true,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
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
          <rect x="2" y="2" width="60" height="60" rx="14" fill="#512beb" />
          <polygon
            points="32,11 51,26 32,41 13,26"
            fill="#FFFFFF"
            fillOpacity="0.14"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="32,23 48,36 32,51 16,36"
            fill="#2563EB"
            fillOpacity="0.35"
            stroke="#c8baff"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="11" r="3" fill="#FFFFFF" />
          <circle cx="32" cy="51" r="3" fill="#c8baff" />
          <circle cx="32" cy="31" r="3.8" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {showWordmark && (
        <div className="leading-none">
          <div className="font-display font-extrabold text-[17px] tracking-tight text-[var(--text-primary)]">
            Context Atlas
          </div>
          <div className="text-[11px] font-medium text-[var(--text-muted)] mt-0.5 hidden sm:block">
            RAG &amp; Agentic AI Field Guide
          </div>
        </div>
      )}
    </button>
  );
};
