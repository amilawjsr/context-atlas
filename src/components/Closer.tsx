import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Kind } from '../lessons/kit';
import { LESSONS } from '../lessons';
import { PaperLink } from './Bits';
import { Close, Next } from './Icons';

const NAMES: Record<Kind, string> = { like: 'Picture this', real: 'What really happens', try: 'Your turn', catch: 'The catch', do: 'What to do' };

/** A paper theatre that opens over the journey. Tap outside to go back. */
export default function Closer({ beat, tone, start = 0, paperId, onClose }: { beat: string; tone: string; start?: number; paperId?: string; onClose: () => void }) {
  const l = LESSONS[beat];
  const box = useRef<HTMLDialogElement>(null);
  const [n, setN] = useState(Math.min(start, l.steps.length - 1));
  const [vals, setVals] = useState<Record<number, number>>({});
  const s = l.steps[n], end = n === l.steps.length - 1;
  const v = vals[n] ?? s.dial?.start ?? 0;
  const go = (d: number) => setN((x) => Math.max(0, Math.min(l.steps.length - 1, x + d)));

  useEffect(() => { box.current?.showModal();
    box.current?.focus();
  }, []);

  return (
    <dialog
      ref={box}
      className="closer"
      tabIndex={-1}
      aria-label={l.name}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === 'INPUT') return;
        const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
        if (d) { e.preventDefault(); go(d); }
      }}
    >
      <MotionConfig reducedMotion="user">
        <motion.div className="closer-card" initial={{ opacity: 0, y: 70, rotate: -1.5, scale: 0.94 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.96 }} transition={{ type: 'spring', stiffness: 210, damping: 24 }}>
          <motion.div className="closer-art" style={{ background: tone }} onPanEnd={(_, p) => { if (Math.abs(p.offset.x) > 45 && Math.abs(p.offset.x) > Math.abs(p.offset.y)) go(p.offset.x < 0 ? 1 : -1); }}>
            <svg viewBox="0 0 400 300" role="img" aria-label={`${s.title} ${s.text}`}>
              <path className="wave-a" d="M-120 268Q-80 254 -40 268T40 268T120 268T200 268T280 268T360 268T440 268T520 268V320H-120z" fill="#fff" opacity="0.4" />
              <path className="wave-b" d="M-120 284Q-80 272 -40 284T40 284T120 284T200 284T280 284T360 284T440 284T520 284V320H-120z" fill="#fff" opacity="0.55" />
              <l.Art n={n} v={v} />
            </svg>
          </motion.div>
          <div className="closer-side">
            <h2>{l.name}</h2>
            <div className="closer-words" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={n} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
                  <p className={`closer-kind ${s.kind}`}>{NAMES[s.kind]}</p>
                  <p className="closer-title">{s.title}</p>
                  <p className="closer-text">{s.text}</p>
                </motion.div>
              </AnimatePresence>
              {s.dial && (
                <label className="dial">
                  <span>{s.dial.label}<b>{s.dial.show ? s.dial.show(v) : v}</b></span>
                  <input type="range" min={s.dial.min} max={s.dial.max} step="1" value={v} style={{ '--at': `${((v - s.dial.min) / (s.dial.max - s.dial.min)) * 100}%` } as CSSProperties} onChange={(e) => setVals({ ...vals, [n]: +e.target.value })} />
                </label>
              )}
              {end && paperId && <PaperLink id={paperId} />}
            </div>
            <div className="closer-nav">
              <button type="button" className="icon back" disabled={n === 0} onClick={() => go(-1)} aria-label="Previous step"><Next /></button>
              <div className="closer-dots">{l.steps.map((x, i) => <button key={x.title} type="button" aria-current={i === n ? 'step' : undefined} onClick={() => setN(i)} aria-label={`Step ${i + 1}, ${x.title}`}><i className={i <= n ? 'on' : ''} /></button>)}</div>
              {end ? <button type="button" className="closer-go" onClick={onClose}>Back to the journey</button> : <button type="button" className="closer-go" onClick={() => go(1)}>Next</button>}
            </div>
          </div>
          <button type="button" className="icon closer-x" onClick={onClose} aria-label="Close"><Close /></button>
        </motion.div>
      </MotionConfig>
    </dialog>
  );
}
