import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { setMusic, setVolume, useMusic } from '../engine/music';
import { Mute, Sound, SoundLow } from './Icons';

export function Volume() {
  const { on, volume } = useMusic();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const shown = on ? Math.round(volume * 100) : 0;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    addEventListener('pointerdown', away);
    addEventListener('keydown', key);
    return () => {
      removeEventListener('pointerdown', away);
      removeEventListener('keydown', key);
    };
  }, [open]);

  return (
    <div className="volume" ref={box}>
      <button ref={button} type="button" className="icon" aria-expanded={open} aria-label={on ? `Music, volume ${shown}%` : 'Music, off'} onClick={() => setOpen(!open)}>
        {!on ? <Mute /> : volume < 0.5 ? <SoundLow /> : <Sound />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="volume-pop" role="group" aria-label="Music" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            <button type="button" className="volume-switch" role="switch" aria-checked={on} onClick={() => setMusic(!on)}>
              <span>Music</span><i />
            </button>
            <div className="volume-row">
              <SoundLow />
              <input type="range" min="0" max="100" step="1" value={shown} style={{ '--at': `${shown}%` } as CSSProperties} onChange={(e) => setVolume(+e.target.value / 100)} aria-label="Volume" />
              <Sound />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
