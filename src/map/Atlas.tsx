import { select } from 'd3-selection';
import 'd3-transition';
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PaperLink } from '../components/Bits';
import { Close, Minus, Out, Plus, Search } from '../components/Icons';
import { ISLANDS, PLACES } from '../data/atlas';
import { PAPERS } from '../data/papers';
import { FlowArt } from './FlowArt';
import { chart, type Spot } from './layout';

const SEA = ['#b9dbe4', '#c8e4ea', '#d8edf0', '#e6f3f2', '#fbf6e4', '#f3e9cb', '#eadcb4'];
const FILTERS = [['all', 'All'], ['idea', 'Ideas'], ['technique', 'Techniques'], ['paper', 'Papers']] as const;
type Filter = (typeof FILTERS)[number][0];

export default function Atlas({ id, onRoute }: { id?: string; onRoute: (r: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const view = useRef<ZoomTransform>(zoomIdentity);
  const zoomer = useRef<ZoomBehavior<HTMLCanvasElement, unknown> | null>(null);
  const draw = useRef<() => void>(() => {});
  const hover = useRef<Spot | null>(null);
  const [tall, setTall] = useState(() => innerWidth / innerHeight < 0.9);
  const [filter, setFilter] = useState<Filter>('all');
  const [find, setFind] = useState(false);
  const [query, setQuery] = useState('');
  const map = useMemo(() => chart(tall), [tall]);
  const picked = id ? map.byId.get(id) ?? null : null;
  const state = useRef({ picked, filter });
  state.current = { picked, filter };

  const open = useCallback((s: string | null) => onRoute(s ? `map/${s}` : 'map'), [onRoute]);

  // Camera flights.
  const fly = useCallback((x: number, y: number, k: number, ms = 900) => {
    const el = live.current!, w = el.clientWidth, h = el.clientHeight;
    const panel = state.current.picked;
    const cx = panel && w > 820 ? (w - 420) / 2 : w / 2, cy = panel && w <= 820 ? h * 0.24 : h / 2;
    const to = zoomIdentity.translate(cx - x * k, cy - y * k).scale(k);
    const s = select(el);
    if (ms) zoomer.current!.transform(s.transition().duration(ms) as never, to);
    else zoomer.current!.transform(s, to);
  }, []);
  const fit = useCallback(() => { const el = live.current!; return Math.min(el.clientWidth / map.W, (el.clientHeight - 60) / map.H); }, [map]);

  useEffect(() => {
    const b = base.current!, l = live.current!, bx = b.getContext('2d')!, lx = l.getContext('2d')!;
    let dpr = 1, w = 0, h = 0, raf = 0;
    const spine = new Path2D();
    map.route.forEach(([x, y], i) => { if (!i) spine.moveTo(x, y); else { const [px, py] = map.route[i - 1]; spine.quadraticCurveTo((px + x) / 2 + (y - py) * 0.18, (py + y) / 2 - (x - px) * 0.18, x, y); } });
    const curve = (p: Spot, q: Spot): [number, number] => [(p.x + q.x) / 2 + (q.y - p.y) * 0.12, (p.y + q.y) / 2 - (q.x - p.x) * 0.12];
    const shown = (s: Spot) => state.current.filter === 'all' || s.kind === state.current.filter;
    const near = () => { const f = state.current.picked ?? hover.current; if (!f) return null; const set = new Set([f]); map.edges.forEach(([p, q]) => { if (p === f) set.add(q); if (q === f) set.add(p); }); return set; };

    const paint = () => {
      const t = view.current, k = t.k, set = near();
      bx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bx.fillStyle = SEA[0];
      bx.fillRect(0, 0, w, h);
      bx.setTransform(dpr * k, 0, 0, dpr * k, dpr * t.x, dpr * t.y);
      map.land.forEach(({ path, level }) => {
        bx.fillStyle = SEA[level + 1];
        bx.fill(path);
        bx.lineWidth = (level === 3 ? 1.8 : 0.8) / k;
        bx.strokeStyle = level === 3 ? '#5b7f86' : level > 3 ? 'rgba(150,120,60,.28)' : 'rgba(60,120,140,.24)';
        bx.stroke(path);
      });
      bx.setLineDash([10 / k, 9 / k]);
      bx.lineWidth = 2 / k;
      bx.strokeStyle = 'rgba(232,89,12,.55)';
      bx.stroke(spine);
      bx.setLineDash([]);
      map.edges.forEach(([p, q]) => {
        const on = set ? set.has(p) && set.has(q) && (p === (state.current.picked ?? hover.current) || q === (state.current.picked ?? hover.current)) : false;
        if (!shown(p) && !shown(q)) return;
        const [cx, cy] = curve(p, q);
        bx.beginPath(); bx.moveTo(p.x, p.y); bx.quadraticCurveTo(cx, cy, q.x, q.y);
        bx.lineWidth = (on ? 2.4 : 1) / Math.max(k, 0.5);
        bx.strokeStyle = on ? '#e8590c' : `rgba(29,51,69,${set ? 0.06 : 0.17})`;
        bx.stroke();
      });
      map.spots.forEach((s) => {
        const on = !set || set.has(s), vis = shown(s);
        bx.globalAlpha = vis ? (on ? 1 : 0.22) : 0.1;
        const r = s.kind === 'idea' ? 8 : s.kind === 'technique' ? 6 : 5;
        const y = s.y - s.size * 0.62;
        bx.fillStyle = s.island.hue; bx.strokeStyle = s.island.hue; bx.lineWidth = 2;
        bx.beginPath();
        if (s.kind === 'idea') { bx.arc(s.x, y, r, 0, 7); bx.fill(); bx.beginPath(); bx.arc(s.x, y, r + 4, 0, 7); bx.stroke(); }
        else if (s.kind === 'technique') { bx.arc(s.x, y, r, 0, 7); bx.fill(); }
        else { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 - 1.571, q = i % 2 ? r * 0.42 : r * 1.35; bx.lineTo(s.x + Math.cos(a) * q, y + Math.sin(a) * q); } bx.closePath(); bx.fillStyle = '#1d3345'; bx.fill(); }
        if (s.size * k > 8.2) {
          bx.font = s.kind === 'idea' ? `${s.size}px "Young Serif", serif` : `${s.kind === 'paper' ? 500 : 650} ${s.size}px "Instrument Sans Variable", sans-serif`;
          bx.textAlign = 'center';
          bx.lineWidth = 5; bx.lineJoin = 'round'; bx.strokeStyle = 'rgba(251,246,228,.85)';
          const ty = s.y + s.size * 0.78;
          bx.strokeText(s.name, s.x, ty);
          bx.fillStyle = s === state.current.picked ? '#c2410c' : s.kind === 'paper' ? '#3d5566' : '#12283a';
          bx.fillText(s.name, s.x, ty);
        }
        bx.globalAlpha = 1;
      });
      // Names of the islands keep their size on screen while zoomed out.
      map.islands.forEach((s) => {
        const px = Math.max(w < 600 ? 15 : 19, Math.min(34, 40 * k)), f = px / k;
        bx.globalAlpha = set ? 0.35 : 1;
        bx.font = `${f}px "Young Serif", serif`;
        bx.textAlign = 'center';
        const far = 14.5 * k < 6;
        const y = far ? s.y : s.y - s.r * 0.72;
        bx.lineJoin = 'round'; bx.lineWidth = f * 0.32; bx.strokeStyle = 'rgba(251,246,228,.92)';
        bx.strokeText(s.name, s.x, y);
        bx.fillStyle = s.hue;
        bx.fillText(s.name, s.x, y);
        bx.globalAlpha = 1;
      });
    };
    draw.current = paint;

    // The spark sails the journey route. Light runs along the links of the chosen place.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spineAt = (u: number): [number, number] => {
      const n = map.route.length - 1, i = Math.min(n - 1, Math.floor(u * n)), q = u * n - i;
      const [ax, ay] = map.route[i], [cx, cy] = map.route[i + 1];
      const mx = (ax + cx) / 2 + (cy - ay) * 0.18, my = (ay + cy) / 2 - (cx - ax) * 0.18;
      return [(1 - q) ** 2 * ax + 2 * (1 - q) * q * mx + q * q * cx, (1 - q) ** 2 * ay + 2 * (1 - q) * q * my + q * q * cy];
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const t = view.current, k = t.k;
      lx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lx.clearRect(0, 0, w, h);
      lx.setTransform(dpr * k, 0, 0, dpr * k, dpr * t.x, dpr * t.y);
      const focus = state.current.picked ?? hover.current;
      const dot = (x: number, y: number, r: number, a: number) => { lx.globalAlpha = a; lx.beginPath(); lx.arc(x, y, r / k, 0, 7); lx.fillStyle = '#f97316'; lx.fill(); };
      if (!focus) {
        const u = (now / 26000) % 1;
        for (let i = 14; i >= 0; i--) { const v = u - i * 0.0035; if (v > 0) dot(...spineAt(v), i ? 4.5 * (1 - i / 16) : 6, i ? 0.35 * (1 - i / 15) : 1); }
        dot(...spineAt(u), 15 + Math.sin(now / 280) * 2, 0.16);
      } else {
        const y = focus.y - focus.size * 0.62, q = (now / 1500) % 1;
        lx.globalAlpha = 1 - q; lx.strokeStyle = '#e8590c'; lx.lineWidth = 2.5 / k;
        lx.beginPath(); lx.arc(focus.x, y, (12 + q * 26) / Math.max(k, 0.5), 0, 7); lx.stroke();
        map.edges.forEach(([a, b], i) => {
          if (a !== focus && b !== focus) return;
          const [s, e] = a === focus ? [a, b] : [b, a], v = (now / 1600 + i * 0.13) % 1, [cx, cy] = curve(a, b);
          dot((1 - v) ** 2 * s.x + 2 * (1 - v) * v * cx + v * v * e.x, (1 - v) ** 2 * s.y + 2 * (1 - v) * v * cy + v * v * e.y, 4, Math.sin(v * 3.1416));
        });
      }
      lx.globalAlpha = 1;
    };

    const z = zoom<HTMLCanvasElement, unknown>().extent([[0, 0], [innerWidth, innerHeight]]).translateExtent([[-map.W * 0.35, -map.H * 0.35], [map.W * 1.35, map.H * 1.35]]).on('zoom', (e) => { view.current = e.transform; paint(); });
    zoomer.current = z;
    const sel = select(l).call(z).on('dblclick.zoom', null);
    const size = () => {
      w = box.current!.clientWidth; h = box.current!.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
      for (const c of [b, l]) { c.width = w * dpr; c.height = h * dpr; }
      z.extent([[0, 0], [w, h]]).scaleExtent([fit() * 0.8, 2.6]);
      setTall(w / h < 0.9);
    };
    size();
    const s = state.current.picked;
    if (s) fly(s.x, s.y, 1, 0);
    else { fly(map.W / 2, map.H / 2, fit() * 0.72, 0); if (!still) fly(map.W / 2, map.H / 2, fit() * (tall ? 1 : 1.04), 1600); else fly(map.W / 2, map.H / 2, fit(), 0); }
    const onSize = () => { size(); fly(map.W / 2, map.H / 2, fit(), 0); };
    addEventListener('resize', onSize);

    const hit = (e: MouseEvent) => {
      const r = l.getBoundingClientRect(), [x, y] = view.current.invert([e.clientX - r.left, e.clientY - r.top]), k = view.current.k;
      const pad = 8 / k;
      return map.spots.filter(shown).find((p) => p.size * k > 6 && Math.abs(p.x - x) < p.w / 2 + pad && Math.abs(p.y - y) < p.h / 2 + pad) ?? null;
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.buttons) return; const n = hit(e); if (n !== hover.current) { hover.current = n; l.style.cursor = n ? 'pointer' : 'grab'; paint(); } };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const n = hit(e);
      if (n) return open(n.id);
      if (state.current.picked) return open(null);
      // Tapping an island from far away flies to it.
      const r = l.getBoundingClientRect(), [x, y] = view.current.invert([e.clientX - r.left, e.clientY - r.top]);
      const isle = map.islands.find((s) => Math.hypot(s.x - x, s.y - y) < s.r * 1.1);
      if (isle && view.current.k < 0.8) fly(isle.x, isle.y, Math.min(1.1, w / (isle.r * 2.5)));
    };
    l.addEventListener('pointermove', onMove);
    l.addEventListener('click', onClick);
    document.fonts.ready.then(paint);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', onSize); l.removeEventListener('pointermove', onMove); l.removeEventListener('click', onClick); sel.on('.zoom', null); };
  }, [map, fit, fly, open, tall]);

  useEffect(() => { draw.current(); if (picked) fly(picked.x, picked.y, Math.max(view.current.k, 0.95)); }, [picked, fly]);
  useEffect(() => draw.current(), [filter]);
  useEffect(() => { const on = (e: KeyboardEvent) => { if (e.key === 'Escape') { setFind(false); open(null); } }; addEventListener('keydown', on); return () => removeEventListener('keydown', on); }, [open]);

  const by = (d: number) => zoomer.current!.scaleBy(select(live.current!).transition().duration(300) as never, d);
  const q = query.trim().toLowerCase();
  const place = picked && picked.kind !== 'paper' ? PLACES.find((p) => p.id === picked.id) : null;
  const pap = picked?.kind === 'paper' ? PAPERS.find((p) => `paper-${p.id}` === picked.id) : null;

  return (
    <div className="map" ref={box}>
      <canvas ref={base} aria-hidden="true" />
      <canvas ref={live} aria-label="Map of every idea, technique and paper. Use Find for a list." />
      <div className="map-tools">
        <div className="choice" role="radiogroup" aria-label="Show">
          {FILTERS.map(([f, name]) => <button key={f} type="button" role="radio" aria-checked={f === filter} onClick={() => { setFilter(f); if (id) open(null); }}>{f === filter && <motion.span layoutId="filter" className="choice-on" />}<span>{name}</span></button>)}
        </div>
        <button type="button" className="icon solid" onClick={() => setFind(true)} aria-label="Find"><Search /></button>
      </div>
      <div className="map-zoom">
        <button type="button" className="icon solid" onClick={() => by(1.6)} aria-label="Zoom in"><Plus /></button>
        <button type="button" className="icon solid" onClick={() => by(1 / 1.6)} aria-label="Zoom out"><Minus /></button>
      </div>

      <AnimatePresence>
        {picked && (
          <motion.aside key={picked.id} className="sheet" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
            <button type="button" className="icon sheet-close" onClick={() => open(null)} aria-label="Close"><Close /></button>
            {place && (
              <>
                <h2>{place.name}</h2>
                <p className="sheet-say">{place.say}</p>
                {place.flow && place.nodes && <FlowArt flow={place.flow} nodes={place.nodes} name={place.name} />}
                {place.good && <p className="fact good"><b>Shines</b>{place.good}</p>}
                {place.breaks && <p className="fact bad"><b>Breaks</b>{place.breaks}</p>}
                {place.see && <button type="button" className="go wide" onClick={() => onRoute(`journey/${place.see}`)}>Watch it in the journey</button>}
                {place.see && <button type="button" className="how wide" onClick={() => onRoute(`journey/${place.see}/closer`)}>Look closer, step by step</button>}
                {place.papers?.map((p) => <PaperLink key={p} id={p} />)}
                <div className="near">{map.edges.filter((e) => e.includes(picked) && !e.some((s) => s.kind === 'paper')).map(([a, b]) => (a === picked ? b : a)).map((s) => <button key={s.id} type="button" onClick={() => open(s.id)}>{s.name}</button>)}</div>
              </>
            )}
            {pap && (
              <>
                <h2>{pap.short}</h2>
                <p className="sheet-say">{pap.gist}</p>
                <p className="sheet-full">{pap.title}<br />{pap.who}, {pap.year}</p>
                <a className="go wide" href={pap.url} target="_blank" rel="noopener noreferrer">Read it <Out /></a>
                <div className="near">{map.edges.filter((e) => e.includes(picked)).map(([a, b]) => (a === picked ? b : a)).map((s) => <button key={s.id} type="button" onClick={() => open(s.id)}>{s.name}</button>)}</div>
              </>
            )}
          </motion.aside>
        )}
        {find && (
          <motion.div className="find" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="Find on the map">
            <div className="find-top"><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find an idea, technique or paper" aria-label="Find an idea, technique or paper" /><button type="button" className="icon" onClick={() => setFind(false)} aria-label="Close"><Close /></button></div>
            {ISLANDS.map((s) => {
              const hits = map.spots.filter((x) => x.island.id === s.id && (!q || x.name.toLowerCase().includes(q)));
              return hits.length > 0 && (
                <section key={s.id}><h3 style={{ color: s.hue }}>{s.name}</h3><div className="near">{hits.map((x) => <button key={x.id} type="button" className={x.kind} onClick={() => { setFind(false); setQuery(''); open(x.id); }}>{x.kind === 'paper' && <span className="star" aria-label="Paper">{'\u2726'}</span>}{x.name}</button>)}</div></section>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
