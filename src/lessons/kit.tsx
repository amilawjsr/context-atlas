import { motion } from 'motion/react';
import type { ReactNode } from 'react';

/** Cut paper on a 400 by 300 stage. Every piece glides to wherever the current step puts it. */
export const C = { ink: '#14283a', paper: '#fffaf0', ember: '#ee7420', gold: '#f5bb47', sea: '#187886', sky: '#8ccbdc', rose: '#d2506c', leaf: '#26875b', plum: '#69498a', fog: '#aebfc7', red: '#cf3a28', soft: '#51687a' };
export type At = [number, number];
export type Kind = 'like' | 'real' | 'try' | 'catch' | 'do';
export interface Dial { label: string; min: number; max: number; start: number; show?: (v: number) => string }
export interface Step { kind: Kind; title: string; text: string; dial?: Dial }
export interface Scene { n: number; v: number }
export interface Lesson { name: string; steps: Step[]; Art: (s: Scene) => ReactNode }

export const step = (kind: Kind, title: string, text: string, dial?: Dial): Step => ({ kind, title, text, dial });
export const lesson = (name: string, steps: Step[], Art: Lesson['Art']): Lesson => ({ name, steps, Art });
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Evenly scattered spots with no visible grid. */
export const spot = (i: number, x: number, y: number, w: number, h: number): At => [x + ((0.5 + i * 0.7548777) % 1) * w, y + ((0.5 + i * 0.5698403) % 1) * h];
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const spring = { type: 'spring', stiffness: 150, damping: 20 } as const;

interface GP { at?: At; on?: boolean; o?: number; s?: number; r?: number; d?: number; from?: At; children?: ReactNode }
export function G({ at = [0, 0], on = true, o = 1, s = 1, r = 0, d = 0, from, children }: GP) {
  const f = from ?? at;
  return (
    <motion.g initial={{ x: f[0], y: f[1], opacity: 0, scale: s * 0.7, rotate: r }} animate={{ x: at[0], y: at[1], opacity: on ? o : 0, scale: on ? s : s * 0.8, rotate: r }} transition={{ ...spring, delay: on ? d : 0, opacity: { duration: 0.3, delay: on ? d : 0 } }}>
      {children}
    </motion.g>
  );
}

/** Text. A bar starts a new line. */
export function T({ t, x = 0, y = 0, z = 14, c = C.ink, w = 600, a = 'middle' }: { t: string; x?: number; y?: number; z?: number; c?: string; w?: number; a?: 'start' | 'middle' | 'end' }) {
  const ls = t.split('|');
  return <text textAnchor={a} fontSize={z} fontWeight={w} fill={c}>{ls.map((l, i) => <tspan key={i} x={x} y={y + z * 0.35 + (i - (ls.length - 1) / 2) * z * 1.2}>{l}</tspan>)}</text>;
}

export function B({ w, h, c = C.paper, r = 6, x = 0, y = 0, line, flat }: { w: number; h: number; c?: string; r?: number; x?: number; y?: number; line?: string; flat?: boolean }) {
  return (
    <>
      {!flat && <rect x={x - w / 2 + 2.5} y={y - h / 2 + 4} width={w} height={h} rx={r} fill="#0c2233" opacity="0.16" />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={r} fill={c} stroke={line} strokeWidth={line ? 2.5 : 0} />
    </>
  );
}

const wide = (t: string, z: number) => Math.max(...t.split('|').map((l) => l.length)) * z * 0.56 + 20;
export function Tag({ t, c = C.paper, i, z = 14, w }: { t: string; c?: string; i?: string; z?: number; w?: number }) {
  const n = t.split('|').length;
  const dark = c === C.ink || c === C.sea || c === C.plum || c === C.leaf || c === C.red || c === C.rose || c === C.soft;
  return <><B w={w ?? wide(t, z)} h={n * z * 1.2 + 12} c={c} r={n > 1 ? 9 : 14} /><T t={t} z={z} c={i ?? (dark ? '#fff' : C.ink)} /></>;
}

/** Someone speaking. The tail points down, left or right. */
export function Say({ t, c = C.paper, z = 14, tail = 'down' }: { t: string; c?: string; z?: number; tail?: 'down' | 'left' | 'right' }) {
  const n = t.split('|').length, w = wide(t, z) + 4, h = n * z * 1.2 + 16;
  const p = tail === 'down' ? `M-8 ${h / 2 - 2}L-12 ${h / 2 + 12}L8 ${h / 2 - 2}z` : tail === 'left' ? `M${-w / 2 + 3} -6L${-w / 2 - 11} 6L${-w / 2 + 3} 8z` : `M${w / 2 - 3} -6L${w / 2 + 11} 6L${w / 2 - 3} 8z`;
  const dark = c === C.leaf || c === C.red || c === C.ink || c === C.sea;
  return <><B w={w} h={h} r={11} c={c} /><path d={p} fill={c} /><T t={t} z={z} c={dark ? '#fff' : C.ink} /></>;
}

const WIDE = [0.92, 0.7, 0.98, 0.6, 0.86, 0.75, 0.95, 0.5];
export function Page({ w = 52, h = 66, c = C.paper, n = 5, hot = -1, hc = C.ember, t }: { w?: number; h?: number; c?: string; n?: number; hot?: number; hc?: string; t?: string }) {
  const g = (h - 16) / n;
  return (
    <>
      <B w={w} h={h} c={c} r={3} />
      <path d={`M${w / 2 - 11} ${-h / 2}L${w / 2} ${-h / 2 + 11}H${w / 2 - 11}z`} fill="#0c2233" opacity="0.14" />
      {seq(n).map((i) => <rect key={i} x={-w / 2 + 7} y={-h / 2 + 11 + i * g} width={Math.max(2, (w - 14) * WIDE[(i + n) % 8] - (i || w < 30 ? 0 : 6))} height={Math.min(4, g * 0.45)} rx="1.5" fill={i === hot ? hc : C.fog} />)}
      {t && <T t={t} y={h / 2 + 12} z={13} />}
    </>
  );
}

/** The model. A little lighthouse with eyes. */
export function Bot({ look = [0, 0], mood = 'calm', t }: { look?: At; mood?: 'calm' | 'sure' | 'lost' | 'off'; t?: string }) {
  return (
    <>
      <ellipse cx="2" cy="37" rx="30" ry="5" fill="#0c2233" opacity="0.16" />
      <path d="M-22 -14H22L26 35H-26z" fill={C.paper} />
      <path d="M-24.500 17H24.500L25.500 28H-25.500z" fill={C.red} />
      <rect x="-27" y="-18" width="54" height="7" rx="3" fill={C.ink} />
      <path d="M-19 -18L0 -37L19 -18z" fill={C.red} />
      <motion.circle r="4.500" animate={{ cy: -39, fill: mood === 'off' ? C.fog : C.gold }} initial={false} />
      <motion.g animate={{ x: look[0] * 3, y: look[1] * 2 }} transition={spring}>
        <g className="blink">
          {mood === 'off' ? <path d="M-13 1h9M4 1h9" stroke={C.ink} strokeWidth="2.600" strokeLinecap="round" /> : <><circle cx="-8.500" cy="0" r="3.400" fill={C.ink} /><circle cx="8.500" cy="0" r="3.400" fill={C.ink} /></>}
        </g>
        {mood === 'sure' && <path d="M-6 7Q0 13 6 7" className="ln" />}
        {mood === 'lost' && <path d="M-5 10Q-2 6 0 9T6 9" className="ln" />}
        {mood === 'calm' && <path d="M-4 9H4" className="ln" />}
      </motion.g>
      {t && <T t={t} y={49} z={13} />}
    </>
  );
}

export function Person({ c = C.sea, hair = C.ink, skin = '#d99a6c', t }: { c?: string; hair?: string; skin?: string; t?: string }) {
  return (
    <>
      <ellipse cx="2" cy="37" rx="24" ry="4.500" fill="#0c2233" opacity="0.16" />
      <path d="M-22 35Q-22 5 0 5T22 35z" fill={c} />
      <circle cy="-9" r="14" fill={skin} />
      <path d="M-15 -9Q-16 -27 1 -26Q16 -25 15 -8Q8 -18 -4 -17Q-12 -15 -15 -9z" fill={hair} />
      <circle cx="-5" cy="-7" r="1.800" fill={C.ink} /><circle cx="5" cy="-7" r="1.800" fill={C.ink} />
      {t && <T t={t} y={48} z={13} />}
    </>
  );
}

interface AP { a: At; b: At; bend?: number; c?: string; w?: number; on?: boolean; d?: number; head?: boolean; dash?: boolean; flow?: boolean; t?: string }
export function Arrow({ a, b, bend = 0, c = C.ink, w = 2.6, on = true, d = 0, head = true, dash, flow, t }: AP) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  const m: At = [(a[0] + b[0]) / 2 + (dy / l) * bend, (a[1] + b[1]) / 2 - (dx / l) * bend];
  const p = `M${a[0]} ${a[1]}Q${m[0].toFixed(1)} ${m[1].toFixed(1)} ${b[0]} ${b[1]}`;
  const turn = (Math.atan2(b[1] - m[1], b[0] - m[0]) * 180) / Math.PI;
  return (
    <>
      <motion.path key={dash ? 'dash' : 'line'} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '2 7' : undefined} initial={dash ? { d: p, opacity: 0 } : { d: p, pathLength: 0, opacity: 0 }} animate={dash ? { d: p, opacity: on ? 1 : 0 } : { d: p, pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.6, delay: on ? d : 0, opacity: { duration: 0.15, delay: on ? d : 0 } }} />
      {head && <motion.g initial={{ x: b[0], y: b[1], opacity: 0 }} animate={{ x: b[0], y: b[1], opacity: on ? 1 : 0 }} transition={{ duration: 0.3, delay: on ? d + 0.45 : 0 }}><path d={w > 3.5 ? 'M-13 -9L3 0L-13 9z' : 'M-9 -6L2 0L-9 6z'} transform={`rotate(${turn.toFixed(1)})`} fill={c} /></motion.g>}
      {flow && on && <circle key={p} r="4.500" fill={c} className="loop"><animateMotion path={p} dur="1.8s" repeatCount="indefinite" /></circle>}
      {t && <G at={[m[0] / 2 + (a[0] + b[0]) / 4, m[1] / 2 + (a[1] + b[1]) / 4]} on={on} d={d + 0.3}><Tag t={t} z={13} /></G>}
    </>
  );
}

/** A bar that grows up from y. */
export function Bar({ x, y, w = 34, h, c = C.sea, t, top, d = 0 }: { x: number; y: number; w?: number; h: number; c?: string; t?: string; top?: string; d?: number }) {
  return (
    <>
      <motion.rect x={x - w / 2} width={w} rx="4" initial={{ height: 0, y }} animate={{ height: Math.max(0, h), y: y - Math.max(0, h), fill: c }} transition={{ ...spring, delay: d }} />
      {t && <T t={t} x={x} y={y + 13} z={13} />}
      {top && <motion.g initial={{ y }} animate={{ y: y - h - 11 }} transition={{ ...spring, delay: d }}><T t={top} x={x} z={14} w={700} /></motion.g>}
    </>
  );
}

/** A bar that grows to the right from x. */
export function Row({ x, y, w, h = 18, c = C.sea, d = 0 }: { x: number; y: number; w: number; h?: number; c?: string; d?: number }) {
  return <motion.rect x={x} y={y - h / 2} height={h} rx="4" initial={{ width: 0 }} animate={{ width: Math.max(0, w), fill: c }} transition={{ ...spring, delay: d }} />;
}

export function Dot({ at, r = 8, c = C.sea, on = true, d = 0, ring }: { at: At; r?: number; c?: string; on?: boolean; d?: number; ring?: boolean }) {
  return (
    <>
      {ring && on && <circle cx={at[0]} cy={at[1]} r={r} fill="none" stroke={c} strokeWidth="2" className="ring" />}
      <motion.circle initial={{ cx: at[0], cy: at[1], r: 0 }} animate={{ cx: at[0], cy: at[1], r: on ? r : 0, fill: c }} transition={{ ...spring, delay: d }} />
    </>
  );
}

/** A straight stroke whose far end can swing. */
export function Needle({ a, b, c = C.ember, w = 5, on = true }: { a: At; b: At; c?: string; w?: number; on?: boolean }) {
  return <motion.line x1={a[0]} y1={a[1]} stroke={c} strokeWidth={w} strokeLinecap="round" initial={{ x2: a[0], y2: a[1], opacity: 0 }} animate={{ x2: b[0], y2: b[1], opacity: on ? 1 : 0 }} transition={spring} />;
}

export const Lens = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><path d="M13 13L30 30" stroke={C.ink} strokeWidth="8" strokeLinecap="round" /><circle r="18" fill="#fff" fillOpacity="0.35" stroke={C.ember} strokeWidth="5" /></g>;
export const Scissors = () => <g fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round"><g className="snip-a"><path d="M0 0L26 -9" /><circle cx="-10" cy="7" r="7" stroke={C.red} /></g><g className="snip-b"><path d="M0 0L26 9" /><circle cx="-10" cy="-7" r="7" stroke={C.red} /></g></g>;
export const Tick = ({ c = C.leaf }: { c?: string }) => <><circle r="12" fill={c} /><path d="M-5 0l4 4L6 -4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></>;
export const Cross = () => <><circle r="12" fill={C.red} /><path d="M-4 -4L4 4M4 -4L-4 4" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>;
export const Shelf = ({ hot = -1 }: { hot?: number }) => (
  <>
    <B w={124} h={92} c="#a9683f" r={5} />
    {seq(3).map((r) => <rect key={r} x="-56" y={-41 + r * 28} width="112" height="25" fill="#7c4627" />)}
    {seq(27).map((i) => { const h = 17 + ((i * 7) % 6); return <motion.rect key={i} x={-53 + (i % 9) * 12} width="10" height={h} rx="1.500" initial={false} animate={{ y: -16 + Math.floor(i / 9) * 28 - h - (i === hot ? 6 : 0) }} fill={i === hot ? C.gold : [C.sea, C.rose, C.paper, C.plum, C.sky, C.ember, C.leaf][(i * 5) % 7]} />; })}
  </>
);
/** The window the model reads through. */
export const Frame = ({ w = 130, h = 170 }: { w?: number; h?: number }) => <><B w={w} h={h} c="#fdf3dc" r={8} line={C.ink} /></>;
export const Slab = ({ t, w = 110, h = 26, c = C.sea }: { t: string; w?: number; h?: number; c?: string }) => <><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="5" fill={c} /><T t={t} z={13} c={c === C.gold || c === C.sky || c === C.fog || c === C.paper || c === C.ember ? C.ink : '#fff'} /></>;
