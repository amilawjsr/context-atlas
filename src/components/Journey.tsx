import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BEATS, CHAPTERS, pick } from '../data/journey';
import { LINKS } from '../data/links';
import type { Beat } from '../engine/types';
import { sceneA } from '../scenes/journey-a';
import { sceneB } from '../scenes/journey-b';
import { P } from '../scenes/palettes';
import { Choice, Spoken } from './Bits';
import { Close, Heart, Look, Menu, Next, Pause, Play, Star } from './Icons';
import { Stage, type StageHandle } from './Stage';

const load = () => import('./Closer');
const Closer = lazy(load);
/** A soft paper colour for each chapter. */
const TONE: Record<string, string> = { light: '#bfd9e3', frozen: '#c5d6ea', window: '#c9d3f0', cut: '#bfe0d6', place: '#bcdce8', fast: '#c6e3c4', two: '#eecbd8', twice: '#f2cdbd', graph: '#e9c9cf', whole: '#e0cde6', steer: '#f8d6b0', tend: '#cfe4e2', rewind: '#c8e0ef', day: '#d3e8ee' };
const isCloser = () => location.hash.endsWith('/closer');

const SKY = { light: P.shore, frozen: P.frozen, window: P.window, cut: P.cut, place: P.place, fast: P.fast, two: P.two, twice: P.twice, graph: P.graph, whole: P.whole, steer: P.steer, tend: P.tend, rewind: P.rewind, day: P.day } as Record<string, Beat['palette']>;
const TRACK: Beat[] = BEATS.map((b) => ({ id: b.id, scene: sceneA[b.id] ?? sceneB[b.id], palette: SKY[b.chapter.id], hold: b.first && b.index ? 1.5 : 0 }));
const READER = BEATS.map((b) => [b.first ? b.chapter.title : '', ...(Array.isArray(b.say) ? b.say : [b.say]), b.deep ?? ''].filter(Boolean).join('. '));

interface Props { beat?: string; onRoute: (r: string) => void; onInk: (dark: boolean) => void }

export function Journey({ beat, onRoute, onInk }: Props) {
  const first = useMemo(() => Math.max(0, BEATS.findIndex((b) => b.id === beat || b.chapter.id === beat)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(first);
  const [vals, setVals] = useState<Record<number, number>>({});
  const [deep, setDeep] = useState(isCloser);
  const [menu, setMenu] = useState(false);
  const [auto, setAuto] = useState(false);
  const stage = useRef<StageHandle>(null);
  const b = BEATS[i];
  const v = vals[i] ?? 0;
  const dark = !TRACK[i].palette.night;

  const onBeat = useCallback((n: number) => {
    setI(n);
    if (!isCloser()) history.replaceState(null, '', `#/journey/${BEATS[n].id}`);
  }, []);

  useEffect(() => onInk(dark), [dark, onInk]);

  // Links from the map and the myths land on an exact scene.
  useEffect(() => {
    const n = BEATS.findIndex((x) => x.id === beat || x.chapter.id === beat);
    if (n >= 0) stage.current?.go(n, true);
  }, [beat]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isCloser() || (e.target as HTMLElement).closest('input')) return;
      const d = ({ ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 } as Record<string, number>)[e.key];
      if (e.key === 'Escape') setMenu(false);
      if (!d || (e.key === ' ' && (e.target as HTMLElement).closest('button,a'))) return;
      e.preventDefault();
      setAuto(false);
      stage.current?.go(i + d);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [i]);

  const choose = (n: number) => {
    setVals((x) => ({ ...x, [i]: n }));
    stage.current?.value(i, n);
  };

  // Play mode walks through every choice before moving on.
  useEffect(() => {
    if (!auto) return;
    const n = b.choices?.length ?? 1;
    const id = setTimeout(() => {
      if (v < n - 1) choose(v + 1);
      else if (i === BEATS.length - 1) setAuto(false);
      else stage.current?.go(i + 1);
    }, i === 0 ? 3500 : 6800);
    return () => clearTimeout(id);
  }, [auto, i, v]); // eslint-disable-line react-hooks/exhaustive-deps

  // The close-up has its own address, so the back button closes it and a link can open it.
  useEffect(() => {
    const sync = () => setDeep(isCloser());
    addEventListener('popstate', sync);
    addEventListener('hashchange', sync);
    return () => {
      removeEventListener('popstate', sync);
      removeEventListener('hashchange', sync);
    };
  }, []);
  useEffect(() => stage.current?.rest(deep), [deep]);
  const open = () => {
    setAuto(false);
    history.pushState({ closer: true }, '', `#/journey/${b.id}/closer`);
    setDeep(true);
  };
  const close = () => {
    if (history.state?.closer) history.back();
    else {
      history.replaceState(null, '', `#/journey/${b.id}`);
      setDeep(false);
    }
  };

  const hero = b.id === 'hero', last = b.id === 'end';
  const next = () => {
    setAuto(false);
    stage.current?.go(i + 1);
  };
  const say = pick(b.say, v)!;
  const term = pick(b.term, v);

  return (
    <Stage ref={stage} beats={TRACK} reader={READER} start={first} onBeat={onBeat} onTouch={() => auto && setAuto(false)}>
      <AnimatePresence>
        {hero && (
          <motion.div className="hero" key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.8 }}>
            <h1>Context Atlas</h1>
            <p>How machines find the right page</p>
            <button type="button" className="go" onClick={() => stage.current?.go(1)}>Follow the spark</button>
            <button type="button" className="how look" onPointerEnter={load} onClick={open}><Look />Look closer</button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {b.first && !hero && (
          <motion.div key={b.chapter.id} className="card" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 2.3, times: [0, 0.22, 0.68, 1] }}>
            <motion.span initial={{ scale: 0.86, y: 24 }} animate={{ scale: 1.05, y: 0 }} transition={{ duration: 2.3, ease: [0.15, 0.7, 0.2, 1] }}>{b.chapter.title}</motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {!hero && (
        <div className={`caption${b.first ? ' is-first' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.div key={`${i}-${v}`} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
              {b.first && v === 0 && <motion.h2 initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>{b.chapter.title}</motion.h2>}
              <Spoken text={say} className="say" />
              {term && <motion.p className="term" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.6 }}>{term}</motion.p>}
            </motion.div>
          </AnimatePresence>
          <div className="acts">
            {b.choices && <Choice options={b.choices} value={v} onPick={(n) => { setAuto(false); choose(n); }} label={say} />}
            <button type="button" className="how look" onPointerEnter={load} onClick={open}><Look />Look closer</button>
            {last && (
              <>
                <button type="button" className="go" onClick={() => onRoute('map')}>Open the map</button>
                <button type="button" className="how" onClick={() => onRoute('myths')}>Test the myths</button>
              </>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {deep && <Suspense key="closer" fallback={null}><Closer beat={b.id} tone={TONE[b.chapter.id]} start={b.id === 'moves' ? v : 0} paperId={b.paper} onClose={close} /></Suspense>}
      </AnimatePresence>

      <div className="dock">
        <button type="button" className="icon" onClick={() => setMenu(true)} aria-label="Chapters"><Menu /></button>
        <button type="button" className="rail" onClick={() => setMenu(true)} aria-label={`Chapter ${b.chapterIndex + 1} of ${CHAPTERS.length}, ${b.chapter.title}`}>
          {CHAPTERS.map((c, n) => {
            const from = BEATS.findIndex((x) => x.chapter === c);
            const fill = n < b.chapterIndex ? 1 : n > b.chapterIndex ? 0 : (i - from + 1) / c.beats.length;
            return <span key={c.id} style={{ flexGrow: c.beats.length }}><i style={{ transform: `scaleX(${fill})` }} /></span>;
          })}
        </button>
        <button type="button" className="icon" onClick={() => setAuto(!auto)} aria-pressed={auto} aria-label={auto ? 'Pause' : 'Play the journey'}>{auto ? <Pause /> : <Play />}</button>
        <button type="button" className="icon solid" disabled={last} onClick={next} aria-label="Next"><Next /></button>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.nav className="menu" aria-label="Chapters" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <button type="button" className="icon menu-close" onClick={() => setMenu(false)} aria-label="Close" autoFocus><Close /></button>
            <ol>
              {CHAPTERS.map((c, n) => (
                <motion.li key={c.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * n, duration: 0.4 }}>
                  <button type="button" aria-current={n === b.chapterIndex} onClick={() => { setMenu(false); setAuto(false); stage.current?.go(BEATS.findIndex((x) => x.chapter === c)); }}>
                    <span className="menu-sky" style={{ background: `linear-gradient(${SKY[c.id].top}, ${SKY[c.id].bottom})` }} />
                    {c.title}
                  </button>
                </motion.li>
              ))}
            </ol>
            <p className="menu-links">
              <a href={LINKS.repo} target="_blank" rel="noopener noreferrer"><Star /> Star on GitHub</a>
              <a href={LINKS.donate} target="_blank" rel="noopener noreferrer"><Heart /> Donate</a>
            </p>
          </motion.nav>
        )}
      </AnimatePresence>
    </Stage>
  );
}
