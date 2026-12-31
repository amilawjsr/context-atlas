import { Arrow, B, Bar, Bot, C, Cross, Dot, G, Needle, Page, Person, Row, Say, Shelf, Slab, T, Tag, Tick, clamp, lesson, seq, spot, step, type At } from './kit';

/** Chapters five to eight. Meaning, speed, two searches, looking twice. */

const FOOD: [string, number, number, string][] = [['Honey', 0.92, 0.2, C.gold], ['Lemon', 0.12, 0.95, '#e5d52f'], ['Orange', 0.7, 0.6, C.ember], ['Bread', 0.2, 0.24, '#b8703f'], ['Lemonade', 0.78, 0.85, C.leaf]];
const numbers = lesson('Describe a taste with two numbers', [
  step('like', 'How sweet? How sour?', 'Two numbers put every food on a map. Honey lands far right, lemon lands high. You never compared their names.'),
  step('real', 'A model does this for meaning.', 'Text goes in, a list of numbers comes out. The list is called an embedding, and it works like an address.'),
  step('real', 'Not two numbers. Often a thousand or so.', 'Nobody names the scales. The model invents them while learning, and most do not match a tidy human word.'),
  step('real', 'Different words, almost the same address.', 'These sentences share few words. They mean the same thing, so their numbers nearly match.'),
], ({ n }) => (
  <>
    <Arrow a={[70, 235]} b={[365, 235]} on={n === 0} /><Arrow a={[70, 235]} b={[70, 30]} on={n === 0} />
    <G at={[330, 254]} on={n === 0}><T t="Sweet" /></G><G at={[38, 40]} on={n === 0}><T t="Sour" /></G>
    {FOOD.map(([t, x, y, c], i) => <G key={t} at={[85 + x * 235, 220 - y * 165]} from={[200, 0]} on={n === 0} d={0.4 + i * 0.2}><circle r="13" fill={c} /><T t={t} y={24} /></G>)}
    <G at={[82, 140]} on={n === 1 || n === 2}><Page w={96} h={62} n={0} /><T t="Mira fixed|the lamp" z={15} /></G>
    <G at={[200, 135]} on={n === 1 || n === 2}><Bot look={n === 2 ? [1, 0] : [-1, 0]} /><T t="Embedding model" y={50} z={13} /></G>
    <Arrow a={[134, 140]} b={[162, 140]} on={n === 1 || n === 2} /><Arrow a={[238, 140]} b={[272, 140]} on={n === 1 || n === 2} d={0.4} />
    {[0.21, -0.7, 0.88, 0.05].map((x, i) => <G key={x} at={[325, 82 + i * 38]} on={n === 1} d={0.6 + i * 0.15}><Tag t={`${x}`} c={C.gold} z={16} w={76} /></G>)}
    {n === 2 && seq(48).map((i) => { const x = Math.sin(i * 7.3) * 0.5 + 0.5; return <G key={i} at={[290 + Math.floor(i / 16) * 32, 50 + (i % 16) * 12]} d={i * 0.012}><rect x="-13" y="-4" width="26" height="8" rx="2" fill={C.paper} /><rect x="-13" y="-4" width={26 * x} height="8" rx="2" fill={[C.ember, C.sea, C.rose][Math.floor(i / 16)]} /></G>; })}
    {n === 3 && ['Mira fixed the lamp', 'The light works again, thanks to Voss'].map((t, k) => <G key={t} at={[200, 72 + k * 108]} d={k * 0.4}><Tag t={t} z={16} />{seq(18).map((i) => { const h = 6 + Math.abs(Math.sin(i * 1.9)) * 26 + (k ? Math.sin(i * 5) * 3 : 0); return <rect key={i} x={-118 + i * 13.200} y={54 - h} width="9" height={h} rx="2" fill={k ? C.sea : C.ember} />; })}</G>)}
  </>
));

const near = lesson('You know a word by its friends', [
  step('like', 'You can guess a stranger by their company.', 'If someone is always with sailors, nets and gulls, you do not need to be told they work at sea.'),
  step('real', 'Words that fit the same gap are alike.', 'Ferry and boat keep turning up in the same sentences. Bread does not. The model notices.'),
  step('real', 'So training pulls and pushes.', 'Texts that belong together are pulled closer. Texts that do not are pushed apart. Repeat many times and a map appears.'),
  step('real', 'Even directions start to mean something.', 'The step from man to woman is much like the step from king to queen. This famous result is approximate, not a law.'),
], ({ n }) => {
  const w: [string, At, At, string][] = [['ferry', [90, 90], [110, 105], C.sea], ['boat', [300, 80], [155, 140], C.sea], ['ship', [200, 210], [90, 165], C.sea], ['bread', [150, 150], [310, 100], C.gold], ['oven', [80, 215], [280, 160], C.gold], ['flour', [320, 200], [335, 185], C.gold]];
  const q: [string, At][] = [['man', [100, 200]], ['woman', [230, 220]], ['king', [150, 80]], ['queen', [280, 100]]];
  return (
    <>
      <G at={[200, 165]} on={n === 0} s={1.1}><Person c={C.fog} /><T t="?" y={18} z={24} c="#fff" /></G>
      {['Nets', 'Gulls', 'Sailors', 'Ropes', 'Tide'].map((t, i) => { const a = Math.PI + (i / 4) * Math.PI; return <G key={t} at={[200 + Math.cos(a) * 130, 165 + Math.sin(a) * 105]} on={n === 0} d={0.2 + i * 0.15}><Tag t={t} c={C.sky} z={16} /></G>; })}
      <G at={[200, 70]} on={n === 1}><B w={300} h={50} /><T t="The" x={-122} z={18} /><rect x="-98" y="-16" width="82" height="32" rx="5" fill="#f2e6cb" /><T t="sailed at nine" x={56} z={18} /></G>
      {[['ferry', 95, 1], ['boat', 200, 1], ['bread', 305, 0]].map(([t, x, ok], i) => <G key={t} at={[x as number, 165]} on={n === 1} d={0.3 + i * 0.25}><Slab t={t as string} c={ok ? C.sea : C.gold} w={76} h={34} /><G at={[0, 42]} on={n === 1} d={0.8 + i * 0.25}>{ok ? <Tick /> : <Cross />}</G></G>)}
      {w.map(([t, a, b, c], i) => <G key={t} at={n === 2 ? b : a} from={a} on={n === 2} d={0.5 + i * 0.05}><Slab t={t} c={c} w={62} h={30} /></G>)}
      <Arrow a={[222, 128]} b={[190, 128]} on={n === 2} c={C.red} d={1} /><Arrow a={[232, 128]} b={[262, 128]} on={n === 2} c={C.red} d={1} />
      <G at={[227, 232]} on={n === 2} d={1}><T t="Pull friends in. Push strangers out." /></G>
      {q.map(([t, p], i) => <G key={t} at={[p[0], p[1]]} on={n === 3} d={i * 0.1}><Tag t={t} z={16} c={i > 1 ? C.gold : C.paper} /></G>)}
      <Arrow a={[132, 205]} b={[192, 215]} on={n === 3} d={0.5} c={C.ember} w={4} /><Arrow a={[182, 85]} b={[242, 95]} on={n === 3} d={0.9} c={C.ember} w={4} />
    </>
  );
});

const drop = lesson('Two compass needles', [
  step('like', 'Do they point the same way?', 'Forget how long the needles are. All that matters is the angle between them.'),
  step('real', 'The question becomes a needle too.', 'It goes through the same model as your pages, so question and pages live on one map.'),
  step('try', 'Turn the page\u2019s needle.', 'The score is the cosine of the angle. Same way gives 1. Square corners give 0. Opposite gives minus 1.', { label: 'Angle', min: 0, max: 180, start: 25, show: (v) => `${v}\u00b0` }),
  step('real', 'Sort by score. Take the top few.', 'That is semantic search. No keyword matched, only direction. These scores are examples.'),
], ({ n, v }) => {
  const c: At = [200, 150], a = n === 2 ? v : 40, q = -30 * 0.01745, p = q + a * 0.01745, cos = Math.cos(a * 0.01745);
  return (
    <>
      <G at={c} on={n < 3}><circle cx="4" cy="6" r="108" fill="#0c2233" opacity="0.14" /><circle r="108" fill={C.paper} /><circle r="96" fill="none" stroke={C.fog} strokeWidth="2" strokeDasharray="2 10" /></G>
      <Needle a={c} b={[200 + Math.cos(q) * 86, 150 + Math.sin(q) * 86]} w={8} on={n < 3} /><Needle a={c} b={[200 + Math.cos(p) * 86, 150 + Math.sin(p) * 86]} c={C.sea} w={8} on={n < 3} />
      <G at={c} on={n < 3}><circle r="8" fill={C.ink} /></G>
      <G at={[330, 80]} on={n === 1 || n === 2} d={0.3}><Tag t="Question" c={C.ember} /></G>
      <G at={[clamp(200 + Math.cos(p) * 132, 40, 362), clamp(150 + Math.sin(p) * 118, 22, 262)]} on={n === 1 || n === 2} d={n === 1 ? 0.6 : 0}><Tag t="Page" c={C.sea} /></G>
      <G at={[62, 52]} on={n === 2}><B w={96} h={62} c={C.ink} r={10} /><T t="Score" y={-16} c="#fff" z={13} /><T t={cos.toFixed(2)} y={10} c={cos > 0.7 ? '#8be8ba' : cos > 0.2 ? C.gold : '#ff9a8a'} z={24} w={700} /></G>
      {n === 3 && ([['Repair notes', 0.86, C.leaf], ['Harbour log', 0.81, C.leaf], ['Stores log', 0.64, C.leaf], ['Ferry times', 0.22, C.fog], ['Bread prices', 0.08, C.fog]] as const).map(([t, x, k], i) => <G key={t} at={[0, 58 + i * 42]} d={i * 0.1}><T t={t} x={130} a="end" z={15} /><Row x={142} y={0} w={x * 200} h={26} c={k} d={0.2 + i * 0.1} /><T t={x.toFixed(2)} x={152 + x * 200} a="start" /></G>)}
      <Arrow a={[30, 162]} b={[380, 162]} on={n === 3} head={false} dash c={C.red} d={0.9} />
    </>
  );
});

const LINE = ['The', 'lamp', 'is', 'safe', 'to', 'relight'];
const close = lesson('Twins who disagree', [
  step('like', 'These keys look the same. One opens the door.', 'From across the room you cannot tell them apart. You have to try them in the lock.'),
  step('real', 'One small word, opposite meaning.', 'Six words match and one does not. On the map they are neighbours, because they are about the same thing.'),
  step('catch', 'Near means same topic. Not same truth.', 'The search has no idea which one is right, or which one is out of date.'),
  step('do', 'Let something read them properly.', 'Check dates, keep the newest version, and use a reranker or the model itself to read the few pages found.'),
], ({ n }) => (
  <>
    {seq(2).map((k) => <G key={k} at={[130 + k * 130, 125]} on={n === 0} d={k * 0.2}><path d={`M-7 0V82H${k ? 26 : 18}V70H7V62H${k ? 16 : 26}V50H7V0z`} fill={C.gold} stroke={C.ink} strokeWidth="2" /><circle cy="-14" r="26" fill={C.gold} stroke={C.ink} strokeWidth="2" /><circle cy="-14" r="10" fill={C.sky} /></G>)}
    <G at={[172, 205]} on={n === 0} d={0.7}><Cross /></G><G at={[304, 205]} on={n === 0} d={0.9}><Tick /></G>
    {n > 0 && seq(2).map((k) => <G key={k} at={[200, 90 + k * 78]}><B w={350} h={48} c={n === 3 && k === 0 ? '#e9e2d3' : C.paper} />{(k ? ['The', 'lamp', 'is', 'not', 'safe', 'to', 'relight'] : LINE).map((w, i) => { const x = k ? [-152, -108, -70, -36, 10, 52, 104][i] : [-140, -92, -48, 0, 46, 100][i]; const no = w === 'not'; return <g key={w}>{n < 3 && <rect x={x - w.length * 4.5 - 5} y="-14" width={w.length * 9 + 10} height="28" rx="5" fill={no ? C.red : C.sky} opacity={no ? 1 : 0.5} />}<T t={w} x={x} z={17} c={no && n < 3 ? '#fff' : C.ink} /></g>; })}</G>)}
    {n === 2 && <><Needle a={[200, 250]} b={[296, 214]} w={6} /><Needle a={[200, 250]} b={[300, 224]} c={C.sea} w={6} /></>}
    <G at={[100, 238]} on={n === 2}><Tag t="Almost no angle" /></G>
    <G at={[75, 52]} on={n === 3} d={0.2}><Tag t="2019" c={C.fog} /></G><G at={[75, 207]} on={n === 3} d={0.4}><Tag t="2026" c={C.gold} /></G>
    <G at={[368, 90]} on={n === 3} d={0.6}><Cross /></G><G at={[368, 168]} on={n === 3} d={0.8}><Tick /></G>
  </>
));

const brute = lesson('Open every drawer', [
  step('like', 'You will find it. Eventually.', 'Open each drawer, look, close it, move on. You cannot miss, and you cannot hurry.'),
  step('real', 'One question, compared with every point.', 'Measure the angle to each page, remember the best, repeat to the end of the list.'),
  step('try', 'Grow the library.', 'Twice the pages means twice the comparisons, for every question anyone asks.', { label: 'Pages', min: 3, max: 9, start: 3, show: (v) => (10 ** v).toLocaleString('en') }),
  step('do', 'For a small library, just do this.', 'With some thousands of pages, checking all of them is quick and never misses. Add an index when it becomes slow.'),
], ({ n, v }) => (
  <>
    <G at={[200, 135]} on={n === 0}><B w={250} h={196} c="#a9683f" r={8} /></G>
    {n === 0 && seq(12).map((i) => <G key={i} at={[109 + (i % 4) * 61, 72 + Math.floor(i / 4) * 62]}><g className="drawer" style={{ animationDelay: `${i * 0.35}s` }}><rect x="-27" y="-26" width="54" height="52" rx="4" fill={i === 9 ? C.gold : '#d49a6a'} /><circle cy="4" r="5" fill={C.ink} /></g></G>)}
    {n === 1 && seq(30).map((i) => { const p = spot(i + 1, 35, 30, 330, 225); return <g key={i}><Arrow a={[200, 145]} b={p} head={false} w={1.500} c={i === 17 ? C.leaf : C.fog} d={i * 0.06} /><Dot at={p} r={i === 17 ? 10 : 6} c={i === 17 ? C.leaf : C.sea} d={i * 0.06} /></g>; })}
    <Dot at={[200, 145]} on={n === 1} c={C.ember} r={13} ring />
    <G at={[200, 60]} on={n === 2}><T t="Comparisons for one question" z={15} /></G>
    <G at={[200, 98]} on={n === 2}><T t={(10 ** (n === 2 ? v : 3)).toLocaleString('en')} z={34} w={700} /></G>
    {n === 2 && seq(7).map((i) => <Bar key={i} x={80 + i * 40} y={245} w={28} h={i <= v - 3 ? 12 + i * i * 3 : 4} c={i === v - 3 ? C.ember : i < v - 3 ? C.sea : C.fog} />)}
    <G at={[125, 135]} on={n === 3}><Shelf /></G><G at={[290, 130]} on={n === 3} d={0.4} s={2.6}><Tick /></G><G at={[290, 188]} on={n === 3} d={0.6}><T t="Exact, every time" z={15} /></G>
  </>
));

const LAY: At[][] = [[[85, 0], [150, 14], [240, -8], [315, 10]], [[60, 6], [110, -10], [150, 14], [205, 4], [240, -8], [290, -14], [340, 8]], [[45, 8], [70, -12], [92, 14], [120, -4], [150, 14], [178, -14], [200, 4], [220, 18], [240, -8], [270, 14], [300, -10], [325, 12], [352, -4]]];
const Deck = ({ y, k, on, flat }: { y: number; k: number; on: boolean; flat?: boolean }) => (
  <G at={[0, y]} on={on} d={(2 - k) * 0.25}>
    <path d="M52 -32H378L348 32H22z" fill="#0c2233" opacity="0.13" transform="translate(4 6)" /><path d="M52 -32H378L348 32H22z" fill={[C.gold, '#fbe3ae', C.paper][k]} />
    {LAY[k].slice(1).map((p, i) => <path key={i} d={`M${LAY[k][i][0]} ${LAY[k][i][1]}L${p[0]} ${p[1]}`} stroke={C.sea} strokeWidth={4 - k} opacity={flat ? 0.3 : 0.8} />)}
    {LAY[k].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={7 - k} fill={C.ink} />)}
  </G>
);
const layers = lesson('Flight, train, then walk', [
  step('like', 'Nobody walks across a country.', 'You fly near, take a train closer, then walk the last street. Three maps of one place, each with more detail.'),
  step('real', 'The bottom map holds every point.', 'Each point keeps links to a few near neighbours. Like a village where everyone knows the people next door.'),
  step('real', 'A random few are copied upstairs.', 'Upstairs there are fewer points, so the links between them stretch further. That is all the magic there is.'),
  step('catch', 'Speed is paid for in memory.', 'All those links must be stored and kept up to date. This structure is called HNSW, and most vector databases offer it.'),
], ({ n }) => (
  <>
    {n === 0 && ([['Flight', C.gold, 60, 80, 250], ['Train', C.sea, 140, 250, 330], ['Walk', C.ember, 215, 330, 362]] as const).map(([t, c, y, a, b], i) => <g key={t}><Arrow a={[a, y]} b={[b, y + (i < 2 ? 68 : 0)]} bend={i ? 10 : 34} c={c} w={5} d={i * 0.7} flow /><G at={[a - 38, y]} d={i * 0.7}><Tag t={t} c={c} /></G></g>)}
    <Deck k={2} y={n === 1 ? 145 : 222} on={n > 0} /><Deck k={1} y={140} on={n > 1} /><Deck k={0} y={62} on={n > 1} />
    {n === 2 && ([[150, 1], [240, 1], [150, 0], [240, 0]] as const).map(([x, k], i) => <Arrow key={i} a={[x, (k ? 222 : 140) + (x === 150 ? 14 : -8)]} b={[x, (k ? 140 : 62) + (x === 150 ? 14 : -8)]} dash head={false} c={C.red} d={0.8 + i * 0.2} />)}
    <G at={[74, 22]} on={n === 3}><Tag t="Few, long links" c={C.sea} z={13} w={118} /></G><G at={[296, 264]} on={n === 3} d={0.3}><Tag t="Everyone, short links" c={C.sea} z={13} w={160} /></G>
  </>
));

const TOWN: Record<string, At> = { a: [45, 220], b: [110, 185], c: [72, 126], d: [180, 215], e: [175, 135], f: [130, 60], g: [255, 180], h: [250, 95], i: [320, 125], j: [345, 200], k: [325, 55] };
const ROADS = 'ab ac bc bd be ce cf ef eh dg ge gh gj hi ij ik'.split(' ');
const WALK = ['a', 'b', 'e', 'h', 'i', 'k'];
const GOAL: At = [350, 32];
const hop = lesson('Asking for directions at every corner', [
  step('like', 'Which of your streets goes nearest?', 'At each corner you ask one local that question, take the street, and ask again. You never see a map of the whole town.'),
  step('try', 'Take the walk.', 'At each stop, compare only the linked neighbours and move to the nearest one. A handful of checks, not millions.', { label: 'Hops', min: 0, max: 5, start: 0 }),
  step('catch', 'You can stop on the wrong hill.', 'If no neighbour is nearer, the walk ends, even when a better point sits past a gap. That is why it is called approximate.'),
  step('do', 'Keep a few walkers, not one.', 'Real systems remember many good stops and explore from each. More walkers find more and take longer. You choose the balance.'),
], ({ n, v }) => {
  const k = n === 1 ? v : n === 0 ? 1 : 5, here = TOWN[WALK[k]];
  return (
    <>
      {ROADS.map((r) => { const cut = n === 2 && r === 'ik'; return <Arrow key={r} a={TOWN[r[0]]} b={TOWN[r[1]]} head={false} w={cut ? 2 : 5} c={C.paper} on={!cut} />; })}
      {WALK.slice(1, (n === 2 ? 4 : k) + 1).map((x, i) => <Arrow key={x} a={TOWN[WALK[i]]} b={TOWN[x]} head={false} w={6} c={C.ember} />)}
      {n === 3 && ['bd', 'dg', 'gj', 'ce', 'cf'].map((r, i) => <Arrow key={r} a={TOWN[r[0]]} b={TOWN[r[1]]} head={false} w={6} c={i < 3 ? C.sea : C.plum} d={0.3 + i * 0.2} />)}
      {Object.entries(TOWN).map(([id, p]) => <Dot key={id} at={p} r={9} c={C.ink} />)}
      <Dot at={n === 2 ? TOWN.i : here} r={13} c={C.ember} ring />
      <G at={GOAL}><path d="M0 0V-22L20 -15L0 -8" fill={C.red} stroke={C.ink} strokeWidth="2.500" /></G><G at={[322, 20]}><T t="Question" z={13} a="end" /></G>
      <G at={[140, 252]} on={n === 1}><Tag t={v === 5 ? 'Arrived. Nothing is nearer.' : `Distance left ${Math.round(Math.hypot(here[0] - GOAL[0], here[1] - GOAL[1]))}`} c={v === 5 ? C.leaf : C.paper} /></G>
      <G at={[120, 240]} on={n === 0} d={0.4}><Say t="That way." tail="left" /></G>
      <G at={[235, 235]} on={n === 2} d={0.5}><Say t="No street goes nearer. Stuck." c={C.red} /></G>
    </>
  );
});

const filter = lesson('Boxes with labels on the side', [
  step('like', 'You do not open a box marked 2019 to find this year.', 'The label lets you skip it without looking inside.'),
  step('real', 'Each record is three things.', 'The numbers for searching by meaning, the text to hand over, and plain facts such as date, source and who may read it.'),
  step('real', 'Filter first, then find the nearest.', 'Only points with the right label may compete. The five you get back are all allowed.'),
  step('catch', 'Filter last and you can end with nothing.', 'If the nearest three all have the wrong label, throwing them out afterwards leaves an empty hand. Ask your database which way it works.'),
], ({ n }) => {
  const pts = seq(22).map((i): [At, boolean] => [spot(i + 1, 40, 35, 320, 195), i % 3 === 0]);
  const q: At = [200, 140], sorted = [...pts].sort((a, b) => Math.hypot(a[0][0] - q[0], a[0][1] - q[1]) - Math.hypot(b[0][0] - q[0], b[0][1] - q[1]));
  const good = sorted.filter((p) => p[1]).slice(0, 3), any = sorted.filter((p) => !p[1]).slice(0, 3), hits = n === 2 ? good : any;
  return (
    <>
      {n === 0 && ['2019', '2026', '2021', '2026', '2020', '2018'].map((t, i) => <G key={i} at={[85 + (i % 3) * 115, 95 + Math.floor(i / 3) * 98]} d={i * 0.1} o={t === '2026' ? 1 : 0.5}><B w={92} h={74} c="#d49a6a" r={4} /><rect x="-46" y="-6" width="92" height="7" fill="#b8703f" /><G at={[0, 18]}><Tag t={t} c={t === '2026' ? C.gold : C.paper} z={15} /></G></G>)}
      <G at={[200, 145]} on={n === 1}><B w={250} h={200} r={10} /></G>
      {([['Numbers', '0.21, -0.70, 0.88 ...', C.ember], ['Text', 'Mira repaired the lamp', C.sea], ['Facts', '2026, harbour log, staff', C.plum]] as const).map(([a, b, c], i) => <G key={a} at={[200, 82 + i * 62]} on={n === 1} d={0.2 + i * 0.25}><rect x="-112" y="-25" width="224" height="50" rx="7" fill={c} /><T t={a} y={-10} c="#fff" z={13} /><T t={b} y={10} c="#fff" z={15} /></G>)}
      {n > 1 && pts.map(([p, ok], i) => <Dot key={i} at={p} r={ok ? 9 : 7} c={ok ? C.leaf : n === 2 ? '#c9d4d6' : C.fog} d={i * 0.015} />)}
      {n > 1 && hits.map(([p], i) => <g key={`${n}${i}`}><Arrow a={q} b={p} head={false} c={n === 2 ? C.leaf : C.red} w={3} d={0.5 + i * 0.2} /><G at={[p[0] + 12, p[1] - 12]} on={n === 3} d={1 + i * 0.2} s={0.75}><Cross /></G></g>)}
      <Dot at={q} on={n > 1} c={C.ember} r={12} ring />
      <G at={[200, 262]} on={n > 1}><Tag t={n === 2 ? 'Green is 2026. Three found.' : 'Three found. None from 2026.'} c={n === 2 ? C.leaf : C.red} /></G>
    </>
  );
});

const blur = lesson('A number plate through fog', [
  step('like', 'You can tell it is a car. Not which car.', 'The shape is clear. The one detail you need is the one that blurs.'),
  step('real', 'A code gets broken into scraps.', 'The model has rarely seen KP-7, so it is cut into pieces like these. The pieces carry almost no meaning.'),
  step('catch', 'So all the codes huddle together.', 'KP-1, KP-7 and KP-9 land in nearly one spot, because all the model can tell is that each is some sort of part code.'),
  step('do', 'For exact things, match exact letters.', 'Names, codes, error numbers and dates belong to word search. That is the next page.'),
], ({ n }) => (
  <>
    <G at={[200, 135]} on={n === 0}><path d="M-120 30Q-118 -8 -80 -10L-52 -48H46L82 -10Q120 -6 120 30z" fill={C.rose} /><path d="M-42 -38H-4V-12H-62zM6 -38H40L64 -12H6z" fill={C.sky} /><circle cx="-68" cy="32" r="20" fill={C.ink} /><circle cx="70" cy="32" r="20" fill={C.ink} /><g className="foggy"><B w={92} h={30} y={18} c={C.paper} r={4} /><T t="KP-7" y={18} z={22} w={700} /></g></G>
    <G at={[200, 80]} on={n === 1}><Tag t="KP-7" z={34} c={C.gold} w={150} /></G>
    {['K', 'P', '-', '7'].map((t, i) => <G key={t} at={[110 + i * 60, 185]} from={[200, 80]} on={n === 1} d={0.5 + i * 0.12}><Slab t={t} c={C.sea} w={46} h={42} /></G>)}
    <G at={[200, 145]} on={n === 2}><circle r="58" fill={C.paper} opacity="0.7" /></G>
    {([['KP-1', -38, -22], ['KP-7', 6, 8], ['KP-9', 40, -26], ['KP-3', -26, 34], ['KP-8', 38, 36]] as const).map(([t, x, y], i) => <G key={t} at={[200 + x, 145 + y]} on={n === 2} d={i * 0.1}><Tag t={t} z={13} c={t === 'KP-7' ? C.gold : C.sky} /></G>)}
    <G at={[55, 60]} on={n === 2} d={0.5}><Tag t="ferry" /></G><G at={[345, 70]} on={n === 2} d={0.5}><Tag t="bread" /></G><G at={[60, 225]} on={n === 2} d={0.5}><Tag t="storm" /></G>
    {n === 3 && seq(2).map((r) => ['K', 'P', '-', '7'].map((t, i) => <G key={`${r}${i}`} at={[110 + i * 60, 95 + r * 90]} d={r * 0.2 + i * 0.15}><B w={48} h={52} c={r ? C.gold : C.paper} /><T t={t} z={26} w={700} /></G>))}
    {n === 3 && seq(4).map((i) => <Arrow key={i} a={[110 + i * 60, 124]} b={[110 + i * 60, 156]} c={C.leaf} w={4} d={0.8 + i * 0.15} head={false} />)}
  </>
));

const exact = lesson('The index at the back of the book', [
  step('like', 'Look up the word. Turn to the page.', 'Nobody reads a whole book to find one name. The index already lists where each word appears.'),
  step('real', 'Computers build the same list.', 'Each word points to the pages holding it. One quick lookup, however large the library.'),
  step('real', 'Rare words count for more.', 'Every page says the. Hardly any say KP-7. So a match on KP-7 is worth much more.'),
  step('try', 'Repeat a word.', 'The second mention helps, the tenth barely does. That stops a page from winning by shouting. This is the usual BM25 curve.', { label: 'Times the word appears', min: 1, max: 12, start: 1 }),
  step('catch', 'No shared word, no match.', 'Search for fixed and a page saying repaired stays invisible. It matches letters, not meaning.'),
], ({ n, v }) => {
  const sat = (k: number) => (k * 2.2) / (k + 1.2);
  return (
    <>
      <G at={[200, 140]} on={n < 2}><B w={n ? 330 : 240} h={196} r={6} /></G>
      <G at={[200, 60]} on={n === 0}><T t="Index" z={20} w={700} /></G>
      {n === 0 && ['bread ........ 12, 40', 'ferry ......... 3, 18', 'KP-7 .......... 27', 'lamp .......... 2, 9, 27'].map((t, i) => <G key={t} at={[200, 98 + i * 32]} d={i * 0.1}>{i === 2 && <rect x="-104" y="-14" width="208" height="28" rx="5" fill={C.gold} />}<T t={t} z={16} /></G>)}
      {n === 1 && [['ferry', [0, 1]], ['KP-7', [2]], ['lamp', [0, 2, 3]]].map(([t, l], i) => <g key={t as string}><G at={[95, 75 + i * 62]} d={i * 0.15}><Slab t={t as string} c={i === 1 ? C.gold : C.sea} w={78} h={34} /></G>{(l as number[]).map((x) => <Arrow key={x} a={[136, 75 + i * 62]} b={[282, 66 + x * 49]} c={i === 1 ? C.ember : C.fog} w={i === 1 ? 4 : 2.500} d={0.4 + i * 0.2} head={false} />)}</g>)}
      {n === 1 && seq(4).map((i) => <G key={i} at={[306, 66 + i * 49]} d={0.2}><Page w={38} h={42} n={3} hot={i === 2 ? 1 : -1} /></G>)}
      {n === 2 && ([['the', 12, 14], ['lamp', 62, 22], ['KP-7', 150, 34]] as const).map(([t, h, z], i) => <g key={t}><Bar x={95 + i * 105} y={220} w={66} h={h} c={[C.fog, C.sky, C.ember][i]} d={i * 0.2} /><G at={[95 + i * 105, 200 - h]} d={0.4 + i * 0.2}><T t={t} z={z} w={700} /></G></g>)}
      <G at={[200, 242]} on={n === 2}><T t="How much one match is worth" z={15} /></G>
      <Arrow a={[50, 225]} b={[370, 225]} on={n === 3} w={2} />
      {n === 3 && seq(12).map((i) => <Bar key={i} x={72 + i * 25} y={225} w={18} h={i < v ? sat(i + 1) * 78 : 3} c={i === v - 1 ? C.ember : C.sea} />)}
      <Arrow a={[50, 53]} b={[370, 53]} on={n === 3} dash head={false} c={C.red} /><G at={[330, 38]} on={n === 3}><T t="Ceiling" z={13} c={C.red} /></G>
      <G at={[110, 90]} on={n === 3}><T t={`Score ${(n === 3 ? sat(v) : 1).toFixed(2)}`} z={20} w={700} /></G>
      <G at={[88, 140]} on={n === 4}><Tag t="fixed" z={24} c={C.gold} /></G><G at={[306, 140]} on={n === 4}><Tag t="repaired" z={24} /></G><G at={[200, 140]} on={n === 4} d={0.4} s={1.7}><Cross /></G><G at={[200, 195]} on={n === 4} d={0.6}><T t="Same meaning, no shared letters" z={15} /></G>
    </>
  );
});

const RANKS: [string, number, number, string][] = [['Stores log', 1, 2, C.gold], ['Ferry notes', 2, 0, C.sky], ['Harbour log', 3, 1, '#f3a5b5'], ['Storm report', 0, 3, '#9ad6b3']];
const fuse = lesson('Two judges, one podium', [
  step('like', 'One scores out of 10. One scores out of 1.', 'You cannot add a 7 to a 0.8 and call it fair. But both judges can tell you who came first.'),
  step('real', 'So throw the scores away. Keep the places.', 'Word search made one list. Meaning search made another. Only the order matters now.'),
  step('real', 'Each place earns a small fraction.', 'One divided by 60 plus the place. First earns 1/61, second 1/62. Missing earns nothing.'),
  step('real', 'Add them up.', 'A page both judges like beats a page only one adores. This is reciprocal rank fusion, and it needs no training.'),
], ({ n }) => {
  const sum = RANKS.map((r) => (r[1] ? 1 / (60 + r[1]) : 0) + (r[2] ? 1 / (60 + r[2]) : 0)), order = [...sum].sort((a, b) => b - a);
  return (
    <>
      {seq(2).map((k) => <G key={k} at={[115 + k * 170, 170]} on={n === 0} s={1.2} d={k * 0.2}><Person c={k ? C.plum : C.sea} hair={k ? '#8a4b20' : C.ink} /><G at={[0, -68]}><Tag t={k ? '0.83' : '12.4'} z={24} c={C.gold} /></G></G>)}
      <G at={[95, 35]} on={n === 1 || n === 2}><T t="By words" z={16} w={700} /></G><G at={[305, 35]} on={n === 1 || n === 2}><T t="By meaning" z={16} w={700} /></G>
      {(n === 1 || n === 2) && seq(2).map((k) => RANKS.filter((r) => r[k + 1]).map(([t, a, b, c]) => { const r = k ? b : a; return <G key={`${k}${t}`} at={[95 + k * 210, 30 + r * 62]} d={r * 0.15}><B w={156} h={46} c={c} /><T t={t} x={n === 2 ? -22 : 12} z={n === 2 ? 13 : 15} />{n === 1 ? <T t={`${r}`} x={-60} z={20} w={700} /> : <T t={`1/${60 + r}`} x={52} z={16} w={700} />}</G>; }))}
      {n === 3 && RANKS.map(([t, , , c], i) => { const place = order.indexOf(sum[i]); return <G key={t} at={[200, 58 + place * 56]} from={[i % 2 ? 340 : 60, 140]} d={0.2 + place * 0.2}><B w={330} h={46} c={C.paper} /><rect x="-165" y="-23" width={sum[i] * 9400} height="46" rx="6" fill={c} /><T t={`${place + 1}.  ${t}`} x={-152} a="start" z={16} w={700} /><T t={sum[i].toFixed(4)} x={152} a="end" z={15} /></G>; })}
    </>
  );
});

const net = lesson('A net, not a hook', [
  step('like', 'Cast wide. Sort on deck.', 'The net brings up boots and weeds along with the fish. That is fine. The mistake would be leaving the fish in the sea.'),
  step('real', 'The slow work was done last night.', 'Every page was turned into numbers ahead of time. Only the question is new, so the first pass takes moments.'),
  step('real', 'Recall is the share you caught.', 'Five pages could help and the net holds four of them. Recall is 4 out of 5, or 80 percent.'),
  step('catch', 'What the net misses is gone.', 'No later step can use a page that never came aboard. When answers go wrong, check here first.'),
], ({ n }) => {
  const fish = (c: string) => <path d="M-16 0Q-4 -13 12 0Q-4 13 -16 0L-26 -9V9z" fill={c} />;
  const at: At[] = [[150, 130], [210, 160], [180, 190], [245, 125], [345, 95]], junk: At[] = [[170, 160], [225, 195], [205, 115], [255, 170], [140, 185]];
  return (
    <>
      <G at={[200, 60]} on={n !== 1}><path d="M-62 -14H62L44 12H-44z" fill={C.red} /><path d="M0 -16V-48L30 -18z" fill={C.paper} /></G>
      <G at={[198, 150]} on={n !== 1}><path d="M-85 -60Q-95 72 0 75Q95 72 85 -60" fill="none" stroke={C.ink} strokeWidth="3" />{seq(6).map((i) => <path key={i} d={`M${-70 + i * 28} -50Q${-50 + i * 20} 20 0 74`} fill="none" stroke={C.ink} strokeWidth="1" opacity="0.5" />)}{seq(3).map((i) => <path key={i} d={`M${-84 + i * 6} ${-30 + i * 32}Q0 ${-4 + i * 34} ${84 - i * 6} ${-30 + i * 32}`} fill="none" stroke={C.ink} strokeWidth="1" opacity="0.5" />)}</G>
      {at.map((p, i) => <G key={i} at={p} on={n !== 1} d={i * 0.1}>{fish(i === 4 && n > 1 ? C.red : C.ember)}</G>)}
      {junk.map((p, i) => <G key={i} at={p} on={n !== 1} o={n === 2 ? 0.35 : 1} d={0.3 + i * 0.05} s={0.8}><path d="M-8 -12H4V4H16V12H-8z" fill={C.soft} /></G>)}
      <G at={[82, 238]} on={n === 2} d={0.4}><Tag t="Recall 4 of 5" c={C.leaf} z={17} /></G><G at={[334, 128]} on={n > 1} d={0.6}><T t="Missed" c={C.red} z={15} /></G>
      {n === 1 && <><G at={[100, 60]}><Tag t="Last night" c={C.ink} /></G>{seq(4).map((i) => <G key={i} at={[60, 105 + i * 40]} d={i * 0.1}><Page w={30} h={32} n={3} /></G>)}{seq(4).map((i) => <g key={i}><Arrow a={[82, 105 + i * 40]} b={[118, 105 + i * 40]} d={0.3 + i * 0.1} w={2} /><G at={[150, 105 + i * 40]} d={0.6 + i * 0.1}><Slab t="0.2, 0.9" c={C.sea} w={58} h={24} /></G></g>)}<G at={[300, 60]}><Tag t="Right now" c={C.ember} /></G><G at={[315, 165]} d={0.9}><Say t="Who fixed it?" c={C.gold} /></G><Arrow a={[262, 165]} b={[190, 165]} c={C.ember} w={4} d={1.1} flow /></>}
    </>
  );
});

const QW = ['who', 'fixed', 'light'], PW = ['Mira', 'repaired', 'the', 'lamp'], HEAT = [[0.95, 0.25, 0.05, 0.1], [0.2, 0.98, 0.05, 0.3], [0.05, 0.25, 0.1, 0.96]];
const side = lesson('Try the shoe on', [
  step('like', 'The size on the box is only a hint.', 'To know if it fits, you put it on. That takes longer, so you only try the few that looked right.'),
  step('real', 'The first pass never read them together.', 'Question and page were each squeezed into numbers alone, then the numbers were compared. Detail was lost before they met.'),
  step('real', 'A reranker reads both at once.', 'Every word of the question looks at every word of the page. Bright squares show strong links. This grid is a sketch.'),
  step('catch', 'It is sharper, and far slower.', 'One full read for each pair. So use it on the top 50, never on the whole library. And it can only reorder what it is given.'),
], ({ n }) => (
  <>
    {n === 0 && seq(3).map((i) => <G key={i} at={[90 + i * 110, 175]} d={i * 0.15}><B w={88} h={50} c="#b8703f" y={26} /><T t="42" y={28} c="#fff" z={20} w={700} /><G at={[0, -30]} d={0.4 + i * 0.2}><path d="M-34 14V-12Q-24 -16 -14 -12Q-4 4 24 4Q36 6 36 14z" fill={[C.fog, C.fog, C.ember][i]} /><path d="M-34 14H36V20H-34z" fill={C.ink} /></G><G at={[0, -80]} d={0.8 + i * 0.2}>{i === 2 ? <Tick /> : <Cross />}</G></G>)}
    {n === 1 && <><G at={[80, 80]}><Tag t="Who fixed|the light?" c={C.gold} /></G><G at={[80, 205]}><Page w={84} h={62} n={0} /><T t="Mira repaired|the lamp" z={13} /></G>{seq(2).map((k) => <g key={k}><Arrow a={[130, 80 + k * 125]} b={[190, 80 + k * 125]} d={0.3} /><G at={[240, 80 + k * 125]} d={0.6}><Slab t="0.2, 0.9 ..." c={k ? C.sea : C.ember} w={92} h={36} /></G><Arrow a={[290, 82 + k * 120]} b={[325, 118 + k * 48]} d={0.9} /></g>)}<G at={[345, 142]} d={1.2}><Tag t="0.81" z={18} /></G></>}
    {n === 2 && <>{PW.map((w, j) => <G key={w} at={[132 + j * 66, 52]} d={j * 0.05}><T t={w} z={15} /></G>)}{QW.map((w, i) => <g key={w}><G at={[72, 96 + i * 58]} d={i * 0.05}><T t={w} z={15} /></G>{PW.map((_, j) => <G key={j} at={[132 + j * 66, 96 + i * 58]} d={0.2 + (i + j) * 0.1}><rect x="-30" y="-26" width="60" height="52" rx="6" fill={C.paper} /><rect x="-30" y="-26" width="60" height="52" rx="6" fill={C.ember} opacity={HEAT[i][j]} /></G>)}</g>)}</>}
    {n === 3 && ['Harbour log', 'Ferry notes', 'Repair notes', 'Stores log'].map((t, i) => { const to = [1, 3, 0, 2][i]; return <G key={t} at={[250, 62 + to * 52]} from={[90, 62 + i * 52]} d={0.5 + to * 0.15}><B w={200} h={42} c={to < 2 ? C.gold : C.paper} /><T t={`${to + 1}.  ${t}`} x={-84} a="start" z={16} /><T t={['0.97', '0.88', '0.31', '0.04'][to]} x={84} a="end" /></G>; })}
    <G at={[82, 140]} on={n === 3}><Bot look={[1, 0]} /></G>
  </>
));

const GOOD = [1, 1, 0, 1, 0, 0, 1, 0];
const keep = lesson('Packing a small bag', [
  step('like', 'Every item must earn its place.', 'The big net was for not missing things. Now the question flips. What can you leave behind?'),
  step('real', 'Precision is the share that is useful.', 'You hand over four pages and three help. Precision is 3 out of 4, or 75 percent.'),
  step('try', 'Move the line.', 'Keep few and you may drop a good page. Keep many and you carry junk. There is no perfect line, only a choice.', { label: 'Pages kept', min: 1, max: 8, start: 3 }),
  step('do', 'Start small, then measure.', 'Take 20 real questions with known answers. Try 3, 5 and 10 pages. Keep the smallest number that still answers well.'),
], ({ n, v }) => {
  const k = n === 2 ? v : n === 3 ? 3 : 4, hit = seq(k).filter((i) => GOOD[i]).length;
  return (
    <>
      <G at={[200, 175]} on={n === 0}><path d="M-34 -52Q0 -96 34 -52" fill="none" stroke={C.ink} strokeWidth="7" /><B w={150} h={104} c={C.leaf} r={16} /><rect x="-42" y="-6" width="84" height="40" rx="7" fill="#1c6b47" /></G>
      {n === 0 && (['Map', 'Lamp', 'Anvil', 'Piano'] as const).map((t, i) => <G key={t} at={[70 + i * 88, 58]} r={i * 6 - 9} d={0.2 + i * 0.15}><Tag t={t} z={16} c={i < 2 ? C.gold : C.fog} /></G>)}
      {n > 0 && GOOD.map((g, i) => <G key={i} at={[46 + i * 44, 130]} o={i < k ? 1 : 0.3} d={n === 1 ? i * 0.06 : 0}><Page w={36} h={58} n={4} c={g ? C.gold : C.paper} />{i < k && <G at={[0, 44]} s={0.7}>{g ? <Tick /> : <Cross />}</G>}</G>)}
      <Arrow a={[68 + (k - 1) * 44, 78]} b={[68 + (k - 1) * 44, 200]} on={n > 0} head={false} c={C.red} w={4} />
      <G at={[110, 48]} on={n > 0}><Tag t={`Useful ${hit} of ${k}`} c={hit / k > 0.7 ? C.leaf : C.red} z={16} /></G><G at={[290, 48]} on={n > 1}><Tag t={`Caught ${hit} of 4`} c={hit > 2 ? C.leaf : C.red} z={16} /></G>
      <G at={[110, 236]} on={n === 2}><T t={`Precision ${Math.round((hit / k) * 100)}%`} z={16} /></G><G at={[290, 236]} on={n === 2}><T t={`Recall ${Math.round((hit / 4) * 100)}%`} z={16} /></G>
    </>
  );
});

const ask = lesson('The police sketch', [
  step('like', 'The drawing is wrong. It still finds the man.', 'A sketch is not a photo. It only has to look more like him than your words did.'),
  step('real', 'Clean up the question.', 'People type half thoughts. A model can turn that one from before into a full question, using the chat so far.'),
  step('real', 'Split a big question.', 'One search for two things finds a muddle. Two searches find each one.'),
  step('real', 'Or sketch the answer first.', 'Questions and answers do not look alike. So a model writes a pretend answer, and that is what gets searched. The method is called HyDE.'),
], ({ n }) => (
  <>
    <G at={[110, 140]} on={n === 0}><B w={130} h={160} r={3} /><g fill="none" stroke={C.ink} strokeWidth="3" strokeLinecap="round"><path d="M-32 -10Q-34 -52 0 -54Q34 -52 32 -8Q26 44 0 46Q-28 42 -32 -10M-18 -10h10M8 -10h10M-2 -4L-6 12H4M-12 26Q0 20 13 27M-34 -20Q-20 -46 34 -24" /></g></G>
    <Arrow a={[185, 140]} b={[230, 140]} on={n === 0} d={0.4} /><G at={[295, 140]} on={n === 0} s={1.7} d={0.6}><Person /></G>
    <G at={[95, 75]} on={n === 1}><Say t="and the other one?" c={C.fog} /></G><G at={[200, 145]} on={n === 1} d={0.2}><Bot look={[0, 1]} /></G><Arrow a={[110, 105]} b={[165, 140]} bend={-10} on={n === 1} d={0.3} /><G at={[215, 226]} on={n === 1} d={0.8}><Tag t="Who fixed the second lamp?" c={C.gold} z={17} /></G>
    <G at={[200, 60]} on={n === 2}><Tag t="Compare the 2019 and 2026 repairs" z={16} /></G>
    {seq(2).map((k) => <g key={k}><Arrow a={[200, 80]} b={[110 + k * 180, 130]} on={n === 2} d={0.3} /><G at={[110 + k * 180, 152]} on={n === 2} d={0.7}><Tag t={k ? 'Repairs in 2026' : 'Repairs in 2019'} c={C.gold} z={15} /></G><G at={[110 + k * 180, 215]} on={n === 2} d={1.1}><Page w={48} h={56} hot={2} hc={C.leaf} /></G></g>)}
    <G at={[290, 95]} on={n === 3}><circle r="68" fill={C.paper} opacity="0.7" /></G><G at={[290, 180]} on={n === 3}><T t="Where real answers live" /></G>
    {([[268, 72], [318, 82], [300, 128]] as At[]).map((p, i) => <G key={i} at={p} on={n === 3} s={0.6}><Page w={40} h={46} n={4} hot={1} hc={C.leaf} /></G>)}
    <G at={[75, 225]} on={n === 3}><Tag t="Question" c={C.ember} /></G><Arrow a={[75, 205]} b={[92, 150]} on={n === 3} d={0.4} /><G at={[100, 118]} on={n === 3} d={0.7}><Tag t="Pretend answer|Tom fixed the|lamp on Friday" c={C.gold} /></G><Arrow a={[165, 112]} b={[238, 100]} on={n === 3} d={1.1} c={C.leaf} w={4} flow />
  </>
));

export const lessonsB = { numbers, near, drop, close, brute, layers, hop, filter, blur, exact, fuse, net, side, keep, ask };
