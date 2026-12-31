import { AnimatePresence, motion } from 'motion/react';
import { paper } from '../data/papers';
import { Close, Out } from './Icons';

/** Words arrive one after another, like a subtitle being spoken. */
export function Spoken({ text, className }: { text: string; className?: string }) {
  return (
    <p className={className}>
      {text.split(' ').map((w, i) => (
        <motion.span key={`${w}${i}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12 + i * 0.045, ease: [0.2, 0.7, 0.2, 1] }}>
          {w}{' '}
        </motion.span>
      ))}
    </p>
  );
}

export function Choice({ options, value, onPick, label }: { options: string[]; value: number; onPick: (i: number) => void; label: string }) {
  return (
    <div className="choice" role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button key={o} type="button" role="radio" aria-checked={i === value} onClick={() => onPick(i)}>
          {i === value && <motion.span layoutId="choice" className="choice-on" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span>{o}</span>
        </button>
      ))}
    </div>
  );
}

export function PaperLink({ id }: { id: string }) {
  const p = paper(id);
  if (!p) return null;
  return (
    <a className="paper" href={p.url} target="_blank" rel="noopener noreferrer">
      <span><b>{p.short}</b> {p.who}, {p.year}</span>
      <Out />
    </a>
  );
}

export function Deep({ open, text, paperId, onClose }: { open: boolean; text?: string; paperId?: string; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.aside className="deep" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
          <button type="button" className="icon deep-close" onClick={onClose} aria-label="Close"><Close /></button>
          {text && <p>{text}</p>}
          {paperId && <PaperLink id={paperId} />}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
