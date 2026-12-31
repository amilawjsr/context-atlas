import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { Engine } from '../engine/engine';
import type { Beat } from '../engine/types';

export interface StageHandle {
  go: (i: number, jump?: boolean) => void;
  value: (i: number, v: number) => void;
  replay: () => void;
  /** Rests the 3D world while something covers it. */
  rest: (on: boolean) => void;
}

interface Props {
  beats: Beat[];
  /** Full text of each beat, for screen readers. */
  reader: string[];
  start: number;
  onBeat: (i: number) => void;
  onTouch?: () => void;
  ref?: Ref<StageHandle>;
  children: ReactNode;
}

/** A native scroller drives one continuous 3D world. One swipe is one idea. */
export function Stage({ beats, reader, start, onBeat, onTouch, ref, children }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const now = useRef(start);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = scroller.current!;
    const size = () => el.clientHeight || 1;
    el.scrollTop = now.current * size();
    let e: Engine | null = null;
    try {
      e = new Engine(canvas.current!, labels.current!, beats);
      engine.current = e;
      e.setProgress(el.scrollTop / size());
      e.start();
    } catch {
      setFailed(true);
    }
    const onScroll = () => {
      const p = el.scrollTop / size();
      e?.setProgress(p);
      const i = Math.max(0, Math.min(beats.length - 1, Math.round(p)));
      if (i !== now.current) {
        now.current = i;
        onBeat(i);
      }
    };
    const onResize = () => { el.scrollTop = now.current * size(); };
    el.addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    return () => {
      el.removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      e?.destroy();
      engine.current = null;
    };
    // The stage is mounted once per track.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beats]);

  useImperativeHandle(ref, () => ({
    go(i, jump) {
      const el = scroller.current;
      if (!el) return;
      const t = Math.max(0, Math.min(beats.length - 1, i));
      const near = Math.abs(t - now.current) <= 2;
      el.scrollTo({ top: t * el.clientHeight, behavior: jump || !near ? 'instant' : 'smooth' });
    },
    value: (i, v) => engine.current?.setValue(i, v),
    replay: () => engine.current?.replay(),
    rest: (on) => (on ? engine.current?.stop() : engine.current?.start()),
  }), [beats.length]);

  return (
    <div className="stage">
      <canvas ref={canvas} className="stage-canvas" aria-hidden="true" />
      <div ref={labels} className="stage-labels" aria-hidden="true" />
      <div ref={scroller} className="stage-scroll" tabIndex={-1} onWheel={onTouch} onTouchStart={onTouch}>
        {beats.map((b, i) => (
          <section key={b.id} className="stage-snap"><p className="sr">{reader[i]}</p></section>
        ))}
      </div>
      {failed && <p className="stage-fail">This browser has 3D graphics turned off, so only the words are shown.</p>}
      {children}
    </div>
  );
}
