import type { SVGProps } from 'react';

const I = ({ d, ...p }: SVGProps<SVGSVGElement> & { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d={d} />
  </svg>
);
export const Next = () => <I d="M6 9l6 6 6-6" />;
export const Play = () => <I d="M8 5.5v13l10.5-6.5z" fill="currentColor" />;
export const Pause = () => <I d="M8.5 6v12M15.5 6v12" />;
export const Close = () => <I d="M6 6l12 12M18 6L6 18" />;
export const Menu = () => <I d="M4 7h16M4 12h16M4 17h10" />;
export const Search = () => <I d="M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L20 20" />;
export const Sound = () => <I d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />;
export const SoundLow = () => <I d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 010 6" />;
export const Look = () => <I d="M10.500 17a6.500 6.500 0 100-13 6.500 6.500 0 000 13zM15.500 15.500L20 20M10.500 7.800v5.400M7.800 10.500h5.400" />;
export const Mute = () => <I d="M4 10v4h3l5 4V6L7 10zM16.5 9.5l5 5M21.5 9.5l-5 5" />;
export const Out = () => <I d="M8 16L17 7M9.5 7H17v7.5" width="16" height="16" />;
export const Star = () => <I d="M12 4l2.5 5.2 5.5.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.500-.8z" />;
export const Heart = () => <I d="M12 19.500S4.500 15 4.500 9.500A3.900 3.900 0 0112 8a3.900 3.900 0 017.500 1.500C19.500 15 12 19.500 12 19.500z" />;
export const Plus = () => <I d="M12 6v12M6 12h12" />;
export const Minus = () => <I d="M6 12h12" />;

export const Mark = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <path d="M17 9.500L31 4v12z" fill="var(--ember)" opacity=".9" />
    <path d="M12.500 12h6l2 15h-10z" fill="currentColor" />
    <path d="M12.500 7.500h6v3.500h-6z" fill="var(--ember)" />
    <path d="M11.500 7l4-4.500 4 4.500z" fill="currentColor" />
    <path d="M6 29c2.500-2 4.500-2 7 0s4.500 2 7 0 4.500-2 7 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
