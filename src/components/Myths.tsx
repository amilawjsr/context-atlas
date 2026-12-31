import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MYTHS } from '../data/myths';
import type { Beat } from '../engine/types';
import { sceneM } from '../scenes/myths';
import { P } from '../scenes/palettes';
import { Deep, Spoken } from './Bits';
import { Next } from './Icons';
import { Stage, type StageHandle } from './Stage';

const TRACK: Beat[] = MYTHS.map((m, i) => ({ id: m.id, scene: sceneM[m.id], palette: i % 2 ? P.truth : P.myth }));
const READER = MYTHS.map((m) => `Claim. ${m.claim}`);

export function Myths({ onRoute, onInk }: { onRoute: (r: string) => void; onInk: (dark: boolean) => void }) {
  const [i, setI] = useState(0);
  const [said, setSaid] = useState<Record<number, boolean>>({});
  const [deep, setDeep] = useState(false);
  const stage = useRef<StageHandle>(null);
  const m = MYTHS[i];
  const done = i in said;
  const right = done && said[i] === m.isTrue;
  const score = Object.entries(said).filter(([k, v]) => MYTHS[+k].isTrue === v).length;
  const onBeat = useCallback((n: number) => { setI(n); setDeep(false); }, []);
  useEffect(() => onInk(false), [onInk]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = ({ ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 } as Record<string, number>)[e.key];
      if (d) { e.preventDefault(); stage.current?.go(i + d); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [i]);

  const answer = (t: boolean) => {
    setSaid((s) => ({ ...s, [i]: t }));
    stage.current?.value(i, 1);
  };

  return (
    <Stage ref={stage} beats={TRACK} reader={READER} start={0} onBeat={onBeat}>
      <div className="caption">
        <AnimatePresence mode="wait">
          <motion.div key={`${i}${done}`} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} aria-live="polite">
            {done && <motion.p className={`verdict ${right ? 'yes' : 'no'}`} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}>{right ? 'You got it.' : 'Fooled you.'} {m.isTrue ? 'It is true.' : 'It is a myth.'}</motion.p>}
            <Spoken text={done ? m.truth : m.claim} className="say" />
          </motion.div>
        </AnimatePresence>
        <div className="acts">
          {done ? (
            <>
              {m.see && <button type="button" className="how" onClick={() => onRoute(`journey/${m.see}`)}>See why</button>}
              {m.paper && <button type="button" className="how" aria-expanded={deep} onClick={() => setDeep(!deep)}>The paper</button>}
              {i === MYTHS.length - 1 && <button type="button" className="go" onClick={() => onRoute('map')}>Open the map</button>}
            </>
          ) : (
            <>
              <button type="button" className="go" onClick={() => answer(true)}>True</button>
              <button type="button" className="go" onClick={() => answer(false)}>Myth</button>
            </>
          )}
        </div>
      </div>
      <Deep open={deep} paperId={m.paper} onClose={() => setDeep(false)} />
      <div className="dock">
        <span className="score">{score} of {Object.keys(said).length} right</span>
        <span className="rail" aria-hidden="true">{MYTHS.map((x, n) => <span key={x.id} style={{ flexGrow: 1 }}><i style={{ transform: `scaleX(${n <= i ? 1 : 0})` }} /></span>)}</span>
        <button type="button" className="icon solid" disabled={i === MYTHS.length - 1} onClick={() => stage.current?.go(i + 1)} aria-label="Next myth"><Next /></button>
      </div>
    </Stage>
  );
}
