import type { Palette } from '../engine/types';

const night = { ember: '#ffb650', good: '#7be0b0', bad: '#ff6f5e', night: 1 };
const day = { ember: '#e8590c', good: '#0b7a53', bad: '#c92a2a', night: 0 };

/** The journey runs from the middle of the night to full daylight. */
export const P = {
  shore: { ...night, top: '#040a16', bottom: '#0d2c40', glow: '#2b6f86', glowAt: [0.5, 0.34, 0.5], a: '#6fb7c9', b: '#e9f3f0', quiet: '#8fb3c4' },
  frozen: { ...night, top: '#050b1f', bottom: '#12305a', glow: '#3d7fc4', glowAt: [0.5, 0.62, 0.42], a: '#8ec5ff', b: '#e6f2ff', quiet: '#7f9cc4' },
  window: { ...night, top: '#070d2b', bottom: '#1a3f8f', glow: '#4a86f0', glowAt: [0.5, 0.6, 0.4], a: '#7ea6ff', b: '#eef3ff', quiet: '#8ea2d8' },
  cut: { ...night, top: '#031a20', bottom: '#0b5560', glow: '#22a3a0', glowAt: [0.5, 0.6, 0.36], a: '#6fd6cf', b: '#eafaf6', quiet: '#7fb9b9' },
  place: { ...night, top: '#04142a', bottom: '#0c5275', glow: '#2f9cc4', glowAt: [0.5, 0.58, 0.4], a: '#6cc9f2', b: '#f2fbff', quiet: '#86b6cf' },
  fast: { ...night, top: '#02170f', bottom: '#0b5a42', glow: '#2aa876', glowAt: [0.5, 0.55, 0.36], a: '#74dfae', b: '#effcf3', quiet: '#83b9a0' },
  two: { ...night, top: '#1b0a1c', bottom: '#6d2243', glow: '#c2486c', glowAt: [0.5, 0.5, 0.36], a: '#ff9db1', b: '#fff0ee', quiet: '#c78a9d' },
  twice: { ...night, top: '#240b14', bottom: '#8f342e', glow: '#e0603f', glowAt: [0.5, 0.45, 0.4], a: '#ffab92', b: '#fff3ea', quiet: '#cf9384' },
  graph: { ...night, top: '#1a1230', bottom: '#8a3a45', glow: '#d9694c', glowAt: [0.5, 0.4, 0.4], a: '#ffb9a0', b: '#fff4ea', quiet: '#c59aa6' },
  whole: { ...night, top: '#2a2350', bottom: '#a94c3f', glow: '#f08a55', glowAt: [0.5, 0.44, 0.5], a: '#ffd0b0', b: '#fff7ee', quiet: '#dcb0ac' },
  steer: { ...day, top: '#f4a67a', bottom: '#ffe0b0', glow: '#fff4d4', glowAt: [0.5, 0.3, 0.75], a: '#8c2f39', b: '#432534', quiet: '#a35d52' },
  tend: { ...day, top: '#a9d6e4', bottom: '#fdebc9', glow: '#fff9e6', glowAt: [0.5, 0.42, 0.75], a: '#14637c', b: '#1d3345', quiet: '#5f94a4' },
  rewind: { ...day, top: '#8fc9e6', bottom: '#e6f5f4', glow: '#ffffff', glowAt: [0.5, 0.5, 0.6], a: '#155e8a', b: '#152f45', quiet: '#5d95b3' },
  day: { ...day, top: '#58b4e0', bottom: '#eaf8f6', glow: '#fffdf0', glowAt: [0.68, 0.72, 0.85], a: '#0f6d93', b: '#12344a', quiet: '#ffffff' },
  myth: { ...night, top: '#1c0b0f', bottom: '#7c2230', glow: '#d94a48', glowAt: [0.5, 0.55, 0.34], a: '#ffa494', b: '#fff1ec', quiet: '#c98a8a' },
  truth: { ...night, top: '#031b1c', bottom: '#0b5a56', glow: '#27a699', glowAt: [0.5, 0.55, 0.36], a: '#74ddcd', b: '#eefcf8', quiet: '#7fbab4' },
} satisfies Record<string, Palette>;
