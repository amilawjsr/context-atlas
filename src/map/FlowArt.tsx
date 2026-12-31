import { useEffect, useMemo, useRef } from 'react';

/** Turns "q>s | s>a,b" into a drawn, animated diagram. */
interface Node { id: string; kind: string; name: string; x: number; y: number; row: number }
interface Edge { from: Node; to: Node; step: number; d: string }

const W = 340, ROW = 82;

function plan(flow: string, nodes: Record<string, string>) {
  const steps = flow.split('|').map((s) => { const [a, b] = s.trim().split('>'); return { a: a.split(','), b: b.split(',') }; });
  const row = new Map<string, number>();
  const sent = new Set<string>();
  const pairs: { a: string; b: string; step: number }[] = [];
  steps.forEach((s, step) => {
    s.a.forEach((a) => { if (!row.has(a)) { const mates = s.b.map((b) => row.get(b)).filter((x) => x !== undefined); const peer = s.a.map((q) => row.get(q)).filter((x) => x !== undefined); row.set(a, mates.length ? Math.max(0, mates[0]! - 1) : peer.length ? peer[0]! : 0); } });
    s.b.forEach((b) => { const want = Math.max(...s.a.map((a) => row.get(a)!)) + 1; if (!row.has(b)) row.set(b, want); else if (!sent.has(b)) row.set(b, Math.max(row.get(b)!, want)); });
    s.a.forEach((a) => { sent.add(a); s.b.forEach((b) => pairs.push({ a, b, step })); });
  });
  const rows: string[][] = [];
  row.forEach((r, id) => ((rows[r] ??= []).push(id)));
  const at = new Map<string, Node>();
  rows.forEach((ids, r) => ids.forEach((id, i) => {
    const [kind, name] = nodes[id].split(':');
    const gap = Math.min(112, W / ids.length);
    at.set(id, { id, kind, name, row: r, x: W / 2 + (i - (ids.length - 1) / 2) * gap, y: 34 + r * ROW });
  }));
  const edges: Edge[] = pairs.map(({ a, b, step }) => {
    const f = at.get(a)!, t = at.get(b)!;
    let d: string;
    if (t.row > f.row) { const y1 = f.y + 38, y2 = t.y - 22, m = (y1 + y2) / 2; d = `M${f.x} ${y1}C${f.x} ${m} ${t.x} ${m} ${t.x} ${y2}`; }
    else if (t.row === f.row) d = `M${f.x + 22} ${f.y}L${t.x - 22} ${t.y}`;
    else { const s = Math.max(f.x, t.x) + 74 + (f.row - t.row) * 14; d = `M${f.x + 22} ${f.y}C${s} ${f.y} ${s} ${t.y} ${t.x + 24} ${t.y}`; }
    return { from: f, to: t, step, d };
  });
  return { nodes: [...at.values()], edges, steps: steps.length, h: rows.length * ROW + 6 };
}

const Glyph = ({ kind }: { kind: string }) => {
  switch (kind) {
    case 'ask': return <circle r="7" className="fill-ember" />;
    case 'good': return <path d="M-7 0l5 6L8-6" className="st good" />;
    case 'bad': return <path d="M-6-6L6 6M6-6L-6 6" className="st bad" />;
    case 'page': return <path d="M-7-9H7V9H-7zM-3.500-4h7M-3.500 0h7M-3.500 4H1" className="st" />;
    case 'cloud': return <g className="fill">{[[-7, -3], [-2, -7], [4, -5], [8, 1], [1, 0], [-5, 4], [3, 7], [-1, 4]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.9" />)}</g>;
    case 'word': return <path d="M-9 7L-3.500-7 2 7M-7 2.500H0M9 7V0M9 3.500a3.300 3.300 0 1 1-6 0 3.300 3.300 0 0 1 6 0" className="st" />;
    case 'graph': return <g><path d="M-7 5L0-6 8 3M-7 5L8 3" className="st" /><g className="fill"><circle cx="-7" cy="5" r="3" /><circle cy="-6" r="3" /><circle cx="8" cy="3" r="3" /></g></g>;
    case 'mind': return <g><circle r="9" className="st" /><circle r="3.500" className="fill" /></g>;
    case 'judge': return <path d="M0-8V8M-5 8H5M-9-5H9M-9-5l-2.500 6h5zM9-5L6.500 1h5z" className="st" />;
    case 'window': return <path d="M-9-7H9V7H-9zM-9-2.500H9" className="st" />;
    case 'cut': return <path d="M-8-8H8V-3H-8zM-8 0H8V5H-8zM-8 8.500H8" className="st" />;
    case 'sum': return <path d="M-8-8L0 0 8-8M0 0V9" className="st" />;
    case 'web': return <g><circle r="9" className="st" /><path d="M-9 0H9M0-9C5-4 5 4 0 9M0-9C-5-4-5 4 0 9" className="st" /></g>;
    default: return null;
  }
};

export function FlowArt({ flow, nodes, name }: { flow: string; nodes: Record<string, string>; name: string }) {
  const p = useMemo(() => plan(flow, nodes), [flow, nodes]);
  const root = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = root.current!;
    const paths = [...svg.querySelectorAll<SVGPathElement>('.flow-edge')];
    const dots = [...svg.querySelectorAll<SVGCircleElement>('.flow-dot')];
    const lens = paths.map((x) => x.getTotalLength());
    const boxes = new Map([...svg.querySelectorAll<SVGGElement>('.flow-node')].map((g) => [g.dataset.id!, g]));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return;
    const each = 1000, total = p.steps * each + 900;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) % total;
      const step = Math.floor(t / each), k = (t % each) / 760;
      const e = k >= 1 ? 1 : k * k * (3 - 2 * k);
      const hot = new Set<string>();
      p.edges.forEach((x, i) => {
        const on = x.step === step;
        if (on) { hot.add(e < 0.9 ? x.from.id : x.to.id); const q = paths[i].getPointAtLength(lens[i] * e); dots[i].setAttribute('cx', q.x.toFixed(1)); dots[i].setAttribute('cy', q.y.toFixed(1)); }
        dots[i].style.opacity = on && k < 1.02 ? '1' : '0';
        paths[i].classList.toggle('on', on);
      });
      boxes.forEach((g, id) => g.classList.toggle('on', hot.has(id)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [p]);
  return (
    <svg ref={root} className="flow" viewBox={`0 0 ${W} ${p.h}`} role="img" aria-label={`How ${name} works, step by step`}>
      {p.edges.map((e) => <path key={`${e.from.id}${e.to.id}`} d={e.d} className="flow-edge" />)}
      {p.nodes.map((n) => (
        <g key={n.id} data-id={n.id} className="flow-node" transform={`translate(${n.x} ${n.y})`}>
          <circle r="21" className="flow-disc" />
          <Glyph kind={n.kind} />
          <text y="35">{n.name}</text>
        </g>
      ))}
      {p.edges.map((e) => <circle key={`d${e.from.id}${e.to.id}`} r="5.500" className="flow-dot" style={{ opacity: 0 }} />)}
    </svg>
  );
}
