import type { Paint } from './paint';

export type V3 = [number, number, number];

export type LabelKind = 'word' | 'page' | 'tag' | 'good' | 'bad' | 'ask' | 'dim' | 'big' | 'token';

export interface Label {
  id: string;
  text: string;
  at: V3;
  kind: LabelKind;
  /** Seconds after the scene settles. */
  delay?: number;
}

export interface Line {
  a: V3;
  b: V3;
  c: string;
  /** Width in CSS pixels. */
  w?: number;
  alpha?: number;
  /** Seconds after the scene settles, then how long it takes to draw. */
  t?: number;
  d?: number;
  /** Speed of light travelling along the line. 0 is still. */
  pulse?: number;
  /** Curve height. */
  bend?: number;
}

export interface Palette {
  /** Sky, top to bottom. */
  top: string;
  bottom: string;
  /** Sun or moon glow: colour, screen x, screen y, strength. */
  glow: string;
  glowAt: [number, number, number];
  /** Two matter colours and the quiet one. */
  a: string;
  b: string;
  quiet: string;
  ember: string;
  good: string;
  bad: string;
  /** Additive light at night, solid ink by day. */
  night: number;
}

export interface Frame {
  /** Half width and half height of the safe area, in world units. */
  hx: number;
  hy: number;
  tall: boolean;
  c: Palette;
}

export interface Scene {
  paint: (p: Paint) => void;
  labels?: Label[];
  lines?: Line[];
  /** Where the spark is, t seconds after the scene settles. */
  spark?: (t: number) => V3 | null;
  cam?: { yaw?: number; pitch?: number; dist?: number; sway?: number; y?: number };
  /** Lighthouse beam strength and sweep. */
  beam?: { at: V3; on: number; sweep: number; angle: number; slope?: number };
  arc?: number;
}

export type SceneFn = (f: Frame, v: number) => Scene;

export interface Beat {
  id: string;
  scene: SceneFn;
  palette: Palette;
  /** Seconds to wait before the scene plays, while a chapter title is up. */
  hold?: number;
}
