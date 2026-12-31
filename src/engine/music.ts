/// <reference types="vite/client" />
import { useSyncExternalStore } from 'react';

/** One background track for the whole site. Volume goes through Web Audio because iPhones ignore the volume of an audio element. */
const KEY = 'atlas-music';
const START = 0.3;

interface State { on: boolean; volume: number }

const load = (): State => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { on: s.on !== false, volume: s.volume > 0 && s.volume <= 1 ? s.volume : START };
  } catch {
    return { on: true, volume: START };
  }
};

let state = load();
let audio: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let rest = 0;
const subs = new Set<() => void>();

/** Ears hear in curves, so the slider does too. */
const level = () => (state.on ? state.volume ** 1.5 : 0);

const glide = (seconds: number) => {
  if (ctx && gain) gain.gain.setTargetAtTime(level(), ctx.currentTime, seconds / 3);
};

const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Private mode. The choice lasts for this visit. */ }
  subs.forEach((f) => f());
};

/** Must run inside a tap, click or key press, or the browser will refuse. */
const play = (fade: number) => {
  clearTimeout(rest);
  if (!audio) {
    audio = new Audio(`${import.meta.env.BASE_URL}audio/steadfast-horizon.mp3`);
    audio.loop = true;
    ctx = new AudioContext();
    gain = ctx.createGain();
    gain.gain.value = 0;
    ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
  }
  void ctx!.resume();
  audio.play().then(() => { disarm(); glide(fade); }, () => { /* Refused. The next tap tries again. */ });
};

const WAKE = ['pointerup', 'click', 'keydown'] as const;
const wake = () => { if (state.on) play(4); };
const disarm = () => WAKE.forEach((e) => removeEventListener(e, wake));

/** Browsers keep pages silent until the first tap, so wait for it. */
export const armMusic = () => {
  WAKE.forEach((e) => addEventListener(e, wake));
  document.addEventListener('visibilitychange', () => {
    if (!audio || !state.on) return;
    if (document.hidden) audio.pause();
    else play(1.5);
  });
};

export const setMusic = (on: boolean) => {
  set({ on });
  if (on) play(1);
  else {
    glide(0.4);
    clearTimeout(rest);
    rest = window.setTimeout(() => audio?.pause(), 700);
  }
};

/** Sliding to zero turns the music off and remembers the last level. */
export const setVolume = (volume: number) => {
  if (volume <= 0) { setMusic(false); return; }
  const was = state.on;
  set({ volume, on: true });
  if (was) glide(0.15);
  else play(0.3);
};

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useMusic = () => useSyncExternalStore(subscribe, () => state);
