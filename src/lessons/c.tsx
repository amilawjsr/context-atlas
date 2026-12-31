import { Arrow, B, Bar, Bot, C, Cross, Dot, Frame, G, Lens, Page, Person, Row, Say, Shelf, Slab, T, Tag, Tick, lesson, seq, spot, step, type At } from './kit';

/** Chapters nine to fourteen. Links, summaries, agents, context, tracing. */

const gap = lesson('Two halves of a treasure map', [
  step('like', 'Each half is useless alone.', 'One half shows the island. The other shows the cross. You need both, side by side.'),
  step('real', 'The answer sits across two pages.', 'Page one says Mira fixed the lamp. Page two says Tomas trained Mira. Neither one answers the question.'),
  step('catch', 'Search finds only the first half.', 'The question mentions a light being fixed. Page two never does, so it looks unrelated and is left behind.'),
  step('real', 'The name is the bridge.', 'Mira appears on both. Follow that shared name and the second page is one step away. Each such step is called a hop.'),
], ({ n }) => (
  <>
    {n === 0 && seq(2).map((k) => <G key={k} at={[k ? 262 : 138, 140]} r={k ? 4 : -4} d={k * 0.2}><path d={k ? 'M-50 -75H70V75H-50L-60 45L-46 15L-62 -15L-46 -45z' : 'M-70 -75H50L60 -45L44 -15L58 15L44 45L50 75H-70z'} fill="#f0dcae" stroke="#b8703f" strokeWidth="2" />{k ? <path d="M10 20L38 48M38 20L10 48" stroke={C.red} strokeWidth="8" strokeLinecap="round" /> : <path d="M-46 30Q-40 -20 -8 -14T26 -36" fill="none" stroke={C.ink} strokeWidth="4" strokeDasharray="4 9" strokeLinecap="round" />}</G>)}
    <G at={[200, 38]} on={n > 0}><Say t="Who taught the person who fixed the light?" c={C.gold} z={15} /></G>
    {(['Mira|fixed the lamp', 'Tomas|trained Mira'] as const).map((t, k) => <G key={t} at={[105 + k * 190, 165]} on={n > 0} o={n === 2 && k ? 0.35 : 1} d={k * 0.2}><B w={136} h={96} r={4} /><T t={t} z={17} /><T t={`Page ${k + 1}`} y={66} z={13} /></G>)}
    <Arrow a={[170, 62]} b={[115, 110]} on={n === 2} c={C.leaf} w={4} /><Arrow a={[240, 62]} b={[290, 110]} on={n === 2} c={C.red} dash d={0.3} /><G at={[352, 108]} on={n === 2} d={0.6}><Cross /></G>
    <Arrow a={[105, 122]} b={[318, 145]} bend={42} on={n === 3} c={C.ember} w={5} flow /><G at={[215, 100]} on={n === 3} d={0.6}><Tag t="Mira" c={C.ember} z={17} /></G>
  </>
));

const NET: [string, At, string][] = [['Mira', [200, 145], C.gold], ['Lamp', [85, 90], C.sky], ['Tomas', [320, 90], '#f3a5b5'], ['Workshop', [310, 215], '#9ad6b3'], ['KP-7', [90, 210], C.sky]];
const link = lesson('Pins and string on a wall', [
  step('like', 'A detective does not reread the files.', 'They pin up names and run string between them. The wall shows at a glance what the files hide.'),
  step('real', 'Each sentence becomes a small fact.', 'A model reads the page and writes thing, link, thing. This is called a triple.'),
  step('real', 'Same name, same pin.', 'A second page mentions Mira too. Instead of a new pin, its string is tied to hers. Now two pages are joined.'),
  step('catch', 'Is M. Voss the same person?', 'Matching names is the hard part. A wrong merge invents a link, and a missed one leaves a gap. Keep the source page on every string.'),
], ({ n }) => (
  <>
    <G at={[200, 145]} on={n !== 1}><B w={370} h={220} c="#c58d58" r={8} line="#8a5a30" /></G>
    {NET.slice(1).map(([t, p], i) => { const on = n === 0 || n === 3 || n === 2; const to: At = t === 'Workshop' ? NET[2][1] : t === 'KP-7' ? NET[1][1] : NET[0][1]; return <Arrow key={t} a={to} b={p} on={on} head={false} c={C.red} w={3} d={n === 2 && (i === 1 || i === 2) ? 0.8 : 0.1} t={n === 3 ? ['page 1', 'page 2', 'page 2', 'page 4'][i] : undefined} />; })}
    {NET.map(([t, p, c], i) => <G key={t} at={p} on={n !== 1} d={n === 2 && (i === 2 || i === 3) ? 0.8 : i * 0.08} r={i * 3 - 6}><B w={t.length * 10 + 22} h={34} c={c} r={2} /><T t={t} z={16} /><circle cy="-15" r="4.500" fill={C.red} /></G>)}
    <G at={[200, 75]} on={n === 1}><B w={320} h={50} /><T t="Mira Voss repaired the lamp" z={20} /></G>
    {([['Mira Voss', 82, C.gold], ['repaired', 200, C.paper], ['Lamp', 318, C.sky]] as const).map(([t, x, c], i) => <G key={t} at={[x, 190]} from={[x, 75]} on={n === 1} d={0.5 + i * 0.3}><Tag t={t} c={c} z={17} /></G>)}
    <Arrow a={[134, 190]} b={[156, 190]} on={n === 1} d={1.3} head={false} c={C.red} /><Arrow a={[244, 190]} b={[284, 190]} on={n === 1} d={1.4} c={C.red} />
    <G at={[200, 240]} on={n === 1} d={1.6}><T t="Thing" x={-118} z={15} /><T t="Link" z={15} /><T t="Thing" x={118} z={15} /></G>
    <G at={[200, 196]} on={n === 3} d={0.4} r={-4}><Tag t="M. Voss ?" c={C.paper} z={16} /></G>
  </>
));

const RING: [At, number, string][] = [[[70, 150], 0, 'Lamp'], [[160, 85], 1, 'Mira'], [[165, 215], 1, 'KP-7'], [[255, 75], 2, 'Tomas'], [[262, 165], 2, 'Boat'], [[250, 235], 2, 'Stores'], [[345, 110], 3, 'Workshop']];
const RL = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [3, 6], [4, 6]];
const walk = lesson('A drop of ink', [
  step('like', 'Ink spreads where the water runs.', 'Let one drop fall at the lamp. It moves along every channel, and gets paler as it goes.'),
  step('try', 'Let it spread.', 'One hop reaches what touches the lamp. Two hops reach what touches those.', { label: 'Hops', min: 0, max: 3, start: 1 }),
  step('real', 'Watch where it gathers.', 'A place fed by several channels stays dark even when it is far away. Those are the pages worth reading. HippoRAG uses this trick.'),
  step('catch', 'Do not let it run forever.', 'After a few hops, nearly everything is a bit inky. Two or three hops is usually plenty.'),
], ({ n, v }) => {
  const h = n === 0 ? 0 : n === 1 ? v : 3;
  const dark = (d: number, i: number) => (d > h ? 0 : n === 2 ? [1, 0.7, 0.35, 0.6, 0.45, 0.2, 0.75][i] : n === 3 ? 0.5 : 1 - d * 0.27);
  return (
    <>
      {RL.map(([a, b], i) => <Arrow key={i} a={RING[a][0]} b={RING[b][0]} head={false} w={13} c="#fff" />)}
      {RL.map(([a, b], i) => <Arrow key={`i${i}`} a={RING[a][0]} b={RING[b][0]} head={false} w={6} c={C.sea} on={RING[b][1] <= h} d={n === 1 ? 0 : RING[b][1] * 0.35} />)}
      {RING.map(([p, d, t], i) => <g key={t}><circle cx={p[0]} cy={p[1]} r="25" fill="#fff" /><Ink o={dark(d, i)} p={p} /><T t={t} x={p[0]} y={p[1] + 37} z={13} w={700} /></g>)}
      <G at={[70, 62]} on={n === 0}><path d="M0 -30C16 -6 20 4 20 12A20 20 0 0 1 -20 12C-20 4 -16 -6 0 -30z" fill={C.sea} /></G>
      <G at={[345, 62]} on={n === 2} d={1}><Tag t="Fed twice" c={C.leaf} z={13} /></G>
    </>
  );
});
function Ink({ o, p }: { o: number; p: At }) { return <G at={p} o={o}><circle r="22" fill={C.sea} /></G>; }

const hopStep = lesson('A phone book, or a friend\u2019s hand', [
  step('like', 'Look up a number, or just be introduced.', 'With a phone book you search again for every person. With a friend you follow a hand straight to the next one.'),
  step('real', 'A table looks up every step.', 'Links are rows. To follow one, the database searches an index, gets a key, then searches again for the next.'),
  step('real', 'A graph database stores the way there.', 'Each thing holds direct pointers to its neighbours. No search between steps. Not every product works this way inside, so check.'),
  step('do', 'For one or two steps, a table is fine.', 'Graph stores earn their keep on long, tangled paths. If your questions are only one link deep, keep the database you have.'),
], ({ n }) => (
  <>
    <G at={[105, 145]} on={n === 0}><B w={120} h={150} c={C.gold} r={5} /><T t="Phone|book" z={22} w={700} /></G>
    {n === 0 && seq(2).map((k) => <G key={k} at={[250 + k * 85, 155]} d={0.3 + k * 0.2}><Person c={k ? C.rose : C.sea} hair={k ? '#8a4b20' : C.ink} /></G>)}<Arrow a={[268, 172]} b={[318, 172]} on={n === 0} c="#d99a6c" w={8} head={false} d={0.7} />
    <G at={[200, 145]} on={n === 1}><B w={150} h={210} r={5} />{seq(9).map((i) => <rect key={i} x="-68" y={-98 + i * 22} width="136" height="17" rx="3" fill={i === 2 || i === 5 || i === 7 ? C.gold : '#e6ecee'} />)}</G>
    {n === 1 && ['Lamp', 'Mira', 'Tomas'].map((t, i) => <g key={t}><G at={[62, 66 + i * 78]} d={i * 0.8}><Tag t={t} c={C.sea} z={16} /></G><Arrow a={[96, 66 + i * 78]} b={[126, [100, 166, 210][i]]} d={0.3 + i * 0.8} />{i < 2 && <Arrow a={[276, [100, 166][i]]} b={[92, 128 + i * 78]} bend={-46} d={0.6 + i * 0.8} dash c={C.red} />}<G at={[332, 66 + i * 78]} d={0.4 + i * 0.8} s={0.7}><Lens /></G></g>)}
    {(n === 2 || n === 3) && ['Lamp', 'Mira', 'Tomas', 'Quay'].map((t, i) => <g key={t}>{i < 3 && <Arrow a={[80 + i * 82, i % 2 ? 185 : 110]} b={[142 + i * 82, i % 2 ? 122 : 172]} c={n === 3 && i > 1 ? C.fog : C.ember} w={5} d={0.2 + i * 0.3} />}<G at={[68 + i * 88, i % 2 ? 190 : 105]} d={i * 0.3}><circle r="30" fill={i < 3 || n === 2 ? C.sea : C.fog} /><T t={t} c="#fff" z={15} /></G></g>)}
    <G at={[110, 246]} on={n === 3} d={0.6}><Tag t="1 or 2 steps, table is fine" z={13} /></G><G at={[312, 246]} on={n === 3} d={0.8}><Tag t="Many steps, graph" c={C.ember} z={13} /></G>
  </>
));

const door = lesson('Take a taxi, then walk', [
  step('like', 'The taxi drops you in the right street.', 'It cannot get you to the exact door. From there you follow the house numbers on foot.'),
  step('real', 'Meaning picks the street.', 'Vector search turns a loose question into one or two good starting points in the graph.'),
  step('real', 'Links do the walking.', 'From those points, follow the strings to neighbours that the question never mentioned.'),
  step('real', 'Hand over both.', 'The facts from the path and the pages they came from go to the model together. Loose question in, precise trail out.'),
], ({ n }) => {
  const g: At[] = [[215, 120], [285, 80], [340, 140], [290, 200], [215, 215]];
  return (
    <>
      <G at={n === 0 ? [235, 190] : [470, 190]} from={[-60, 190]} on={n === 0}><path d="M-60 18Q-60 -6 -38 -8L-20 -32H26L44 -8Q62 -6 62 18z" fill={C.gold} /><path d="M-14 -26H2V-10H-26zM8 -26H22L34 -10H8z" fill={C.sky} /><rect x="-9" y="-42" width="22" height="10" rx="3" fill={C.ink} /><circle cx="-32" cy="20" r="11" fill={C.ink} /><circle cx="34" cy="20" r="11" fill={C.ink} /></G>
      {n === 0 && seq(4).map((i) => <G key={i} at={[70 + i * 88, 95]} d={i * 0.1}><rect x="-32" y="-28" width="64" height="62" fill={[C.rose, C.sea, C.plum, C.ember][i]} /><path d="M-38 -28L0 -58L38 -28z" fill={C.ink} /><rect x="-9" y="8" width="18" height="26" fill={C.paper} /><T t={`${i * 2 + 1}`} y={-8} c="#fff" z={16} /></G>)}
      <G at={[72, 80]} on={n > 0}><Say t="Who trained|our fixer?" c={C.gold} /></G>
      {n > 0 && seq(14).map((i) => <Dot key={i} at={spot(i + 1, 25, 150, 125, 92)} r={5} c={C.fog} />)}
      <G at={[85, 262]} on={n > 0}><T t="Meaning" /></G><G at={[285, 262]} on={n > 0}><T t="Links" /></G>
      {[[0, 1], [1, 2], [2, 3], [0, 4], [4, 3]].map(([a, b], i) => <Arrow key={i} a={g[a]} b={g[b]} on={n > 0} head={false} c={n > 1 && i < 2 ? C.ember : '#fff'} w={n > 1 && i < 2 ? 7 : 4} />)}
      {['Mira', 'Tomas', 'Quay', 'Boat', 'Lamp'].map((t, i) => <G key={t} at={g[i]} on={n > 0} d={i * 0.05}><circle r="25" fill={n > 1 && i < 3 ? C.ember : n === 1 && i === 0 ? C.leaf : C.sea} /><T t={t} c="#fff" z={14} /></G>)}
      <Dot at={[96, 185]} on={n > 0} c={C.leaf} r={9} ring /><Arrow a={[108, 182]} b={[184, 130]} on={n === 1 || n === 2} c={C.leaf} w={5} d={0.4} flow={n === 1} />
      {n === 3 && seq(2).map((i) => <G key={i} at={[g[i][0] - 32, g[i][1] - 30]} d={0.3 + i * 0.3}><Page w={32} h={40} n={3} hot={1} hc={C.leaf} /></G>)}
    </>
  );
});

const PIC = (i: number) => (i < 10 ? C.sky : i > 14 ? C.sea : C.gold);
const Jig = ({ on }: { on: (i: number) => boolean }) => <>{seq(20).map((i) => <G key={i} at={[104 + (i % 5) * 48, 62 + Math.floor(i / 5) * 48]} on={on(i)} d={(i % 7) * 0.05}><rect x="-23" y="-23" width="46" height="46" rx="5" fill={PIC(i)} />{i % 5 < 4 && <circle cx="24" r="7" fill={PIC(i)} />}</G>)}</>;
const forest = lesson('What is this a puzzle of?', [
  step('like', 'One piece cannot tell you.', 'You hold a bit of blue. Sky? Sea? No single piece has the answer printed on it.'),
  step('catch', 'Nearest pages give you a corner.', 'Search returns the few closest pieces. For a question about the whole, there are no closest pieces, so you get a random corner.'),
  step('real', 'Some questions need everything.', 'What are the main themes? What keeps going wrong? The answer is spread thinly over every page.'),
  step('do', 'So prepare the big picture first.', 'You cannot read it all for each question. Group and summarise ahead of time. The next pages show how.'),
], ({ n }) => (
  <>
    <G at={[200, 134]}><rect x="-126" y="-102" width="252" height="204" rx="8" fill="#fff" opacity="0.5" /></G>
    <Jig on={(i) => (n === 0 ? i === 2 : n === 1 ? [0, 1, 5, 6].includes(i) : true)} />
    <G at={[330, 70]} on={n < 2}><T t="?" z={60} c={C.red} w={700} /></G><G at={[200, 256]} on={n > 1} d={0.5}><Tag t={n === 2 ? 'A boat, at last' : 'Boat on a calm sea, evening'} c={n === 2 ? C.paper : C.gold} /></G>
    <G at={[200, 146]} on={n > 1} d={0.6}><path d="M-46 22H46L32 42H-32z" fill={C.ink} /><path d="M-2 16V-40L36 16z" fill={C.paper} /><path d="M-8 16V-26L-32 16z" fill={C.red} /></G>
  </>
));

const PEOPLE: [At, At, number][] = [[[120, 90], [90, 85], 0], [[250, 70], [140, 80], 0], [[90, 200], [85, 140], 0], [[310, 110], [145, 140], 0], [[200, 140], [280, 90], 1], [[150, 230], [325, 105], 1], [[340, 200], [265, 145], 1], [[60, 130], [320, 155], 1], [[260, 230], [165, 215], 2], [[220, 60], [215, 235], 2], [[330, 60], [245, 200], 2]];
const PAIR = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [4, 5], [4, 6], [5, 7], [6, 7], [4, 7], [8, 9], [8, 10], [9, 10], [3, 4], [7, 10], [2, 8]];
const HUE = [C.rose, C.sea, C.gold];
const towns = lesson('Groups at a party', [
  step('like', 'Nobody assigns tables. Groups just form.', 'Walk in late and you can see them. People talk more inside a circle than across it.'),
  step('real', 'Count the strings.', 'A good group has many links inside and few going out. The computer tries groupings and keeps the ones that score better.'),
  step('real', 'Then treat each group as one dot.', 'Group the groups, and again. You get streets, then districts, then the whole city. The Leiden method does this.'),
], ({ n }) => (
  <>
    {PAIR.map(([a, b], i) => { const k = n > 0 ? 1 : 0, out = PEOPLE[a][2] !== PEOPLE[b][2]; return <Arrow key={i} a={PEOPLE[a][k] as At} b={PEOPLE[b][k] as At} head={false} w={out && n ? 2 : 4} c={out && n ? C.red : '#fff'} />; })}
    {([[115, 112, 66], [297, 124, 66], [207, 216, 54]] as const).map(([x, y, r], i) => <G key={i} at={[x, y]} on={n === 2} d={0.2 + i * 0.15}><circle r={r} fill={HUE[i]} /><T t={['Repairs', 'Ferries', 'Trade'][i]} z={20} c={i === 2 ? C.ink : '#fff'} w={700} /></G>)}
    {n < 2 && PEOPLE.map(([a, b, g], i) => <G key={i} at={n ? b : a} s={0.62}><Person c={n ? HUE[g] : C.soft} hair={[C.ink, '#8a4b20', '#c98b3a'][i % 3]} skin={['#d99a6c', '#8d5a3a', '#f0c49a'][(i * 2) % 3]} /></G>)}
    <G at={[200, 28]} on={n === 1} d={0.6}><Tag t="13 inside, 3 across" z={14} /></G>
  </>
));

const climb = lesson('How a front page is written', [
  step('like', 'Reporters, then editors, then one headline.', 'Nobody reads every notebook. Each level writes a shorter version for the level above.'),
  step('real', 'Summaries are written ahead of time.', 'A model writes a short report for each group in the graph, before anyone asks anything.'),
  step('real', 'Every report answers a little.', 'At question time each report is asked separately and says how useful its answer is. Weak ones are dropped.'),
  step('real', 'Then the answers are merged.', 'The strongest partial answers are combined into one reply about the whole collection.'),
], ({ n }) => {
  const low = seq(6).map((i): At => [48 + i * 61, 222]), mid: At[] = [[80, 142], [200, 142], [320, 142]], q = [90, 15, 70];
  return (
    <>
      {low.map((p, i) => <Arrow key={i} a={[p[0], 192]} b={[mid[i >> 1][0], 172]} on={n < 2} d={i * 0.08} w={2.5} />)}
      {low.map((p, i) => <G key={i} at={p} d={i * 0.06} o={n > 1 ? 0.4 : 1}><Page w={40} h={50} n={4} /></G>)}
      {mid.map((p, i) => <G key={i} at={p} d={0.4 + i * 0.1} o={n === 3 && i === 1 ? 0.3 : 1}><B w={100} h={54} c={[C.rose, C.sky, C.gold][i]} /><T t={n === 0 ? 'Editor' : ['Repairs', 'Ferries', 'Trade'][i]} z={16} c={i ? C.ink : '#fff'} w={700} /></G>)}
      {mid.map((p, i) => <Arrow key={i} a={[p[0], 112]} b={[170 + i * 30, 76]} on={n === 0 || (n === 3 && i !== 1)} d={0.6 + i * 0.1} c={n === 3 ? C.leaf : C.ink} w={4} />)}
      <G at={[200, 48]} on={n === 0 || n === 3} d={0.9}><Tag t={n === 0 ? 'Front page' : 'A harbour learning to rebuild'} c={n === 0 ? C.paper : C.leaf} z={18} /></G>
      <G at={[200, 42]} on={n === 2}><Say t="What are the main themes?" c={C.gold} z={16} /></G>
      {n === 2 && mid.map((p, i) => <G key={i} at={[p[0], 96]} d={0.5 + i * 0.2}><Tag t={`Useful ${q[i]}`} c={q[i] > 50 ? C.leaf : C.fog} z={13} /></G>)}
    </>
  );
});

const price = lesson('Build a bridge, or hire a boat', [
  step('like', 'A bridge is wonderful. Do you cross that often?', 'For one trip, a boat is quicker and cheaper. For thousands of trips, build the bridge.'),
  step('real', 'You pay before the first question.', 'Plain search turns pages into numbers, which is cheap. A graph needs a model to read every page, and to write every summary.'),
  step('real', 'Then the pages change.', 'New pages mean new links, changed groups and stale summaries. Someone has to keep the bridge painted.'),
  step('do', 'Let the question decide.', 'Looking up a fact? Plain or hybrid search. Tracing links? A graph. Asking about everything? Summaries.'),
], ({ n }) => (
  <>
    {n === 0 && <><path d="M20 118H380" stroke={C.ink} strokeWidth="9" /><path d="M40 118Q120 28 200 112Q280 28 360 118" fill="none" stroke={C.red} strokeWidth="6" />{seq(11).map((i) => <path key={i} d={`M${50 + i * 30} 116V${[108, 86, 74, 78, 96, 108, 96, 78, 74, 86, 108][i]}`} stroke={C.red} strokeWidth="2.500" />)}<rect x="112" y="118" width="14" height="120" fill={C.soft} /><rect x="274" y="118" width="14" height="120" fill={C.soft} /></>}
    <G at={[200, 218]} from={[80, 218]} on={n === 0} d={0.4}><path d="M-44 0H44L30 22H-30z" fill={C.ember} /><path d="M0 -4V-50L32 -4z" fill={C.paper} /></G>
    {n === 1 && <><T t="Work before the first question" x={200} y={42} z={16} /><T t="Plain search" x={128} y={104} a="end" z={15} /><Row x={140} y={104} w={34} h={34} c={C.sea} /><T t="Graph" x={128} y={172} a="end" z={15} />{([['Read', C.ember, 0, 90], ['Link', C.gold, 92, 52], ['Sum up', C.rose, 146, 76]] as const).map(([t, c, x, w], i) => <g key={t}><Row x={140 + x} y={172} w={w} h={34} c={c} d={0.4 + i * 0.35} /><G at={[140 + x + w / 2, 172]} d={0.7 + i * 0.35}><T t={t} z={13} c={i === 2 ? '#fff' : C.ink} /></G></g>)}<T t="A sketch, not a measurement" x={200} y={234} z={13} c={C.soft} /></>}
    {n === 2 && <><G at={[200, 145]}><circle r="58" fill={C.gold} /><T t="Trade" z={22} w={700} /></G>{seq(5).map((i) => { const a = i * 1.256; return <G key={i} at={[200 + Math.cos(a) * 130, 142 + Math.sin(a) * 88]} from={[420, 20]} d={0.3 + i * 0.25}><Page w={38} h={46} n={3} hot={i % 3} /></G>; })}<G at={[252, 100]} d={1.4} r={10}><Tag t="Out of date" c={C.red} /></G></>}
    {n === 3 && ([['One fact', 'Hybrid search', C.sea], ['A trail of links', 'Graph', C.ember], ['Everything', 'Summaries', C.rose]] as const).map(([a, b, c], i) => <g key={a}><G at={[100, 70 + i * 74]} d={i * 0.15}><Tag t={a} z={16} w={146} /></G><Arrow a={[178, 70 + i * 74]} b={[228, 70 + i * 74]} d={0.2 + i * 0.15} w={4} /><G at={[306, 70 + i * 74]} d={0.4 + i * 0.15}><Slab t={b} c={c} w={136} h={44} /></G></g>)}
  </>
));

const STOPS = ['Search', 'Rank', 'Answer'];
const rail = lesson('A train cannot turn', [
  step('like', 'Fast, cheap, on time. Only on rails.', 'If your town is on the line, a train is perfect. If the bridge is out, it still goes there.'),
  step('real', 'A pipeline always runs the same steps.', 'Search once, rank once, answer once. Every question gets the same treatment, easy or hard.'),
  step('catch', 'Bad pages roll straight through.', 'If the search brings back rubbish, nothing on this line can say stop, or try again.'),
  step('do', 'Rails are still a fine choice.', 'Known question types, tight budgets, quick replies. Start here, and leave the rails only when you can show they fail.'),
], ({ n }) => (
  <>
    <rect x="0" y="196" width="400" height="6" fill={C.ink} />{seq(16).map((i) => <rect key={i} x={6 + i * 26} y="202" width="12" height="9" fill="#7c4627" />)}
    {STOPS.map((t, i) => <G key={t} at={[85 + i * 115, 76]} on={n > 0} d={i * 0.15}><Tag t={t} z={17} c={C.gold} /><rect x="-2" y="16" width="4" height="100" fill={C.ink} /></G>)}
    <G at={[n === 0 ? 210 : n === 1 ? 200 : 300, 166]} from={[-90, 166]}><rect x="-20" y="-30" width="70" height="48" rx="6" fill={C.red} /><rect x="6" y="-22" width="30" height="20" rx="3" fill={C.sky} /><rect x="-82" y="-16" width="56" height="34" rx="4" fill={n === 2 ? C.fog : C.sea} />{n > 1 && <T t={n === 2 ? 'Rubbish' : 'Pages'} x={-54} y={1} z={12} c={n === 2 ? C.ink : '#fff'} w={700} />}<rect x="36" y="-46" width="10" height="16" fill={C.ink} />{[-68, -40, -6, 34].map((x) => <circle key={x} cx={x} cy="22" r="8.500" fill={C.ink} />)}</G>
    <G at={[290, 238]} on={n === 2} d={0.8}><Tag t="Here is your answer!" c={C.red} /></G><G at={[348, 120]} on={n === 3} d={0.6} s={1.5}><Tick /></G>
  </>
));

const LOOP: [string, string, At][] = [['Think', 'What do I still need?', [200, 62]], ['Act', 'search("lamp repair")', [313, 204]], ['Look', 'Mira Voss, at dawn', [87, 204]]];
const tools = lesson('A detective with a notebook', [
  step('like', 'One clue leads to the next.', 'A detective does not plan every step at breakfast. They ask, listen, and decide where to go next.'),
  step('real', 'Think.', 'The model reads what it has so far and writes down what is still missing.'),
  step('real', 'Act. It asks for a tool.', 'The model only writes the request. Your program runs the search and can refuse, so you stay in control.'),
  step('real', 'Look. Then go round again.', 'The result is added to the window. If that is enough it answers. If not, the loop turns once more.'),
], ({ n }) => (
  <>
    <G at={[125, 160]} on={n === 0} s={1.5}><Person c="#8a6a45" hair="#5a4630" /><path d="M-22 -20H22L14 -26Q12 -40 0 -40Q-12 -40 -14 -26z" fill="#5a4630" /></G>
    <G at={[185, 185]} on={n === 0} s={0.9}><Lens /></G>
    {n === 0 && ['Wet boots', 'A torn page', 'KP-7'].map((t, i) => <G key={t} at={[290 + (i % 2) * 24, 70 + i * 68]} d={0.4 + i * 0.4}><Tag t={t} c={[C.sky, C.paper, C.gold][i]} z={16} /></G>)}
    <G at={[200, 150]} on={n > 0}><Bot look={n === 1 ? [0, -1] : n === 2 ? [1, 1] : [-1, 1]} /></G>
    <Arrow a={[255, 78]} b={[318, 170]} bend={26} on={n > 0} c={n === 2 ? C.ember : '#fff'} w={6} /><Arrow a={[262, 236]} b={[138, 236]} bend={26} on={n > 0} c={n === 3 ? C.ember : '#fff'} w={6} /><Arrow a={[82, 170]} b={[145, 78]} bend={26} on={n > 0} c={n === 3 ? C.ember : '#fff'} w={6} />
    {LOOP.map(([a, b, p], i) => <G key={a} at={p} on={n > 0} s={n === i + 1 ? 1.08 : 0.88} o={n >= i + 1 ? 1 : 0.55}><B w={156} h={52} c={n === i + 1 ? C.gold : C.paper} r={8} /><T t={a} y={-11} z={16} w={700} /><T t={b} y={11} z={12.5} /></G>)}
  </>
));

const loop = lesson('Every step is a small risk', [
  step('like', 'Ten careful steps on a wet wall.', 'Each step is almost certainly safe. All ten together are less certain than they feel.'),
  step('try', 'Add more steps.', 'Suppose each step goes right 95 times in 100, and nothing catches a mistake. This is what is left at the end.', { label: 'Steps', min: 1, max: 20, start: 3 }),
  step('real', 'Checks bend the curve back.', 'An agent that notices a bad result and tries again does much better than this sum. That is why it must look at what came back.'),
  step('do', 'Set a limit. Ask for a stop.', 'Cap the steps, cap the spend, and let it say I could not find this. Easy questions should finish in one look.'),
], ({ n, v }) => {
  const N = n === 1 ? v : 10;
  return (
    <>
      {(n === 0 || n === 3) && seq(8).map((i) => <G key={i} at={[52 + i * 43, 232 - i * 18]} d={i * 0.06} o={n === 3 && i > 4 ? 0.25 : 1}><rect x="-21" y="-9" width="42" height="60" rx="3" fill={i % 2 ? '#8a9aa3' : '#77888f'} /></G>)}
      <G at={n === 3 ? [224, 118] : [181, 134]} from={[52, 186]} on={n === 0 || n === 3} d={0.4}><Person /></G>
      <G at={[288, 82]} on={n === 3} d={0.5}><rect x="-4" y="0" width="8" height="74" fill={C.ink} /><path d="M-14 -34H14L34 -14V14L14 34H-14L-34 14V-14z" fill={C.red} /><T t="Stop" c="#fff" z={18} w={700} /></G>
      {(n === 1 || n === 2) && <><Arrow a={[40, 222]} b={[375, 222]} w={2} />{seq(20).map((i) => <Bar key={i} x={56 + i * 15.6} y={222} w={11} h={i < N || n === 2 ? 0.95 ** (i + 1) * 150 : 3} c={i === N - 1 && n === 1 ? C.ember : n === 2 ? C.fog : C.sea} />)}{n === 2 && seq(19).map((i) => <Arrow key={i} a={[56 + i * 15.6, 222 - 0.992 ** (i + 1) * 150]} b={[71.6 + i * 15.6, 222 - 0.992 ** (i + 2) * 150]} head={false} c={C.leaf} w={5} d={i * 0.04} />)}</>}
      <G at={[200, 36]} on={n === 1}><T t={`All ${v} right, ${Math.round(0.95 ** v * 100)}% of the time`} z={20} w={700} /></G>
      <G at={[200, 38]} on={n === 2}><Tag t="With checks (a sketch)" c={C.leaf} /></G><G at={[205, 244]} on={n === 1 || n === 2}><T t="Steps" z={13} /></G>
    </>
  );
});

const judge = lesson('A customs officer for pages', [
  step('like', 'Not everything off the boat gets in.', 'The officer opens each crate and asks one thing. Is this what we ordered?'),
  step('real', 'A small model grades each page.', 'Does this page help with this question? It is quick, and it is done before any answer is written.'),
  step('real', 'Good passes. Weak goes back.', 'Good pages are trimmed to the useful lines. If all of them are weak, the search is repeated somewhere else.'),
  step('catch', 'The judge can be wrong too.', 'It adds time, and it will sometimes wave rubbish through. Test it on pages you have graded yourself.'),
], ({ n }) => (
  <>
    <Arrow a={[20, 205]} b={[385, 205]} head={false} w={10} c={C.soft} />
    <G at={[200, 125]}>{n === 0 ? <Person c={C.ink} hair={C.red} /> : <Bot look={[-1, 1]} mood={n === 3 ? 'lost' : 'calm'} />}</G><G at={[200, 60]} on={n < 2}><Tag t={n ? 'Does it help?' : 'Customs'} c={C.gold} /></G>
    {(['Repair notes', 'Harbour log', 'Cake recipe'] as const).map((t, i) => { const bad = i === 2, at: At = n < 2 ? [58 + i * (n ? 42 : 40), 174] : bad ? (n === 3 ? [345, 166] : [70, 120]) : [290 + i * 50, n === 3 ? 100 : 166]; return <G key={t} at={at} d={i * 0.15}>{n === 0 ? <><B w={34} h={40} c="#d49a6a" r={3} /><path d="M-17 0H17" stroke="#8a5a30" strokeWidth="3" /></> : <Page w={38} h={48} n={4} c={bad ? C.fog : C.paper} hot={bad ? -1 : 1} hc={C.leaf} />}{n > 1 && <G at={[0, -36]} d={0.4}>{bad ? <Cross /> : <Tick />}</G>}</G>; })}
    <Arrow a={[160, 95]} b={[92, 60]} on={n === 2} c={C.red} d={0.6} w={4} /><G at={[82, 42]} on={n === 2} d={0.9}><Tag t="Search elsewhere" c={C.red} z={13} /></G>
    <G at={[312, 238]} on={n === 3} d={0.7}><Tag t="Slipped through" c={C.red} /></G>
  </>
));

const clutter = lesson('A desk at the end of a long day', [
  step('like', 'It was tidy at nine.', 'Every task left something behind. By evening you are working in the one clear corner.'),
  step('try', 'Let the agent work.', 'Each step adds its request and its full result. The goal is still there, buried under everything since.', { label: 'Steps done', min: 0, max: 12, start: 3 }),
  step('catch', 'Old notes are worse than no notes.', 'An early wrong guess is still in the window. The model reads it again on every step and may believe it.'),
  step('real', 'Quality slips before the window is full.', 'Tests of many models found answers getting less reliable as inputs grew, even on easy tasks. Do not wait for the limit.'),
], ({ n, v }) => (
  <>
    <G at={[200, 205]} on={n === 0}><B w={350} h={16} c="#a9683f" r={4} /></G><G at={[200, 78]} on={n === 0}><circle r="30" fill={C.paper} stroke={C.ink} strokeWidth="4" /><path d="M0 0V-19M0 0L13 9" stroke={C.ink} strokeWidth="4" strokeLinecap="round" /></G>
    {n === 0 && seq(17).map((i) => <G key={i} at={spot(i + 1, 42, 128, 316, 58)} r={((i * 53) % 80) - 40} d={i * 0.13}><Page w={32} h={40} n={3} c={[C.paper, C.sky, C.gold, '#f3c9c0'][i % 4]} /></G>)}
    <G at={[200, 142]} on={n === 1 || n === 2}><Frame w={190} h={226} /></G>
    <G at={[200, 46]} on={n === 1 || n === 2}><Slab t="Goal, relight the lamp" c={C.gold} w={174} h={24} /></G>
    {n === 1 && seq(12).map((i) => <G key={i} at={[200, 68 + i * 15.6]} from={[200, 270]} on={i < v}><rect x="-87" y="-6.500" width="174" height="13" rx="3" fill={i % 2 ? C.sky : C.sea} /></G>)}
    <G at={[342, 140]} on={n === 1}><T t={v > 9 ? 'Almost|full' : v > 5 ? 'Crowded' : 'Clear'} z={17} c={v > 5 ? C.red : C.leaf} w={700} /></G>
    {n === 2 && ([['Step 2. Lamp is fine', C.red], ['Step 5. Glass is broken', C.sky], ['Step 9. Part KP-7 needed', C.sky]] as const).map(([t, c], i) => <G key={t} at={[200, 95 + i * 46]} d={i * 0.2}><Slab t={t} c={c} w={174} h={34} /></G>)}
    <G at={[338, 192]} on={n === 2} d={0.6} s={0.9}><Bot look={[-1, -1]} mood="lost" /></G><Arrow a={[312, 160]} b={[292, 104]} bend={12} on={n === 2} c={C.red} d={0.8} />
    {n === 3 && <><Arrow a={[50, 225]} b={[372, 225]} w={2} />{seq(12).map((i) => <Bar key={i} x={72 + i * 25} y={225} w={18} h={150 - i * i * 0.75 - i * 2} c={i < 5 ? C.leaf : i < 9 ? C.gold : C.red} d={i * 0.05} />)}<T t="Reliability" x={85} y={48} z={14} /><T t="More in the window (a sketch, not scores)" x={210} y={246} z={13} /></>}
  </>
));

const moves = lesson('Four ways to keep the desk clear', [
  step('do', 'Write it down.', 'Keep a notebook outside the window. Save the plan and the findings to a file, then read back only the line you need.'),
  step('do', 'Pick with care.', 'A big toolbox is good. Tipping it all on the table is not. Fetch the page or tool for this step, at this step.'),
  step('do', 'Shrink the story.', 'Replace a long history with a short summary. Keep decisions, open problems and names. Something is always lost, so save the full copy.'),
  step('do', 'Split the work.', 'Give a helper one question and a clean window. It may read a hundred pages and hand back a paragraph.'),
], ({ n }) => (
  <>
    <G at={[125, 130]} on={n === 0}><Frame w={150} h={190} /></G><G at={[125, 62]} on={n === 0}><Slab t="Working now" c={C.gold} w={130} /></G>
    <G at={[300, 145]} on={n === 0} d={0.2}><B w={124} h={150} c={C.rose} r={6} /><B w={106} h={136} x={5} r={3} flat />{seq(6).map((i) => <circle key={i} cx="-58" cy={-60 + i * 24} r="4" fill={C.ink} />)}{['Plan', 'Mira fixed it', 'KP-7 fitted'].map((t, i) => <G key={t} at={[4, -40 + i * 36]} on={n === 0} d={0.8 + i * 0.4}><T t={t} z={14} /></G>)}</G>
    <Arrow a={[200, 100]} b={[232, 110]} bend={-10} on={n === 0} d={0.5} c={C.ember} w={5} /><Arrow a={[232, 195]} b={[196, 185]} bend={-10} on={n === 0} d={2} c={C.leaf} w={5} />
    <G at={[125, 170]} on={n === 0} d={2.4}><Slab t="KP-7 fitted" c={C.leaf} w={130} /></G>
    {n === 1 && <><G at={[200, 78]}><B w={320} h={104} c={C.red} r={10} />{seq(10).map((i) => <G key={i} at={[-130 + (i % 5) * 65, -24 + Math.floor(i / 5) * 48]} o={i === 3 || i === 6 ? 0.2 : 1}><rect x="-26" y="-17" width="52" height="34" rx="4" fill="#8f2417" /><T t={['Web', 'Mail', 'Maps', 'Notes', 'Math', 'Code', 'Search', 'Files', 'Chat', 'Clock'][i]} z={13} c="#fff" /></G>)}</G><G at={[200, 205]}><Frame w={230} h={92} /></G><G at={[145, 205]} from={[265, 54]} d={0.7}><Slab t="Notes" c={C.gold} w={84} h={40} /></G><G at={[255, 205]} from={[135, 102]} d={1.1}><Slab t="Search" c={C.gold} w={84} h={40} /></G></>}
    {n === 2 && <><G at={[95, 145]}>{seq(12).map((i) => <rect key={i} x="-56" y={-96 + i * 16} width={[112, 90, 104, 70][i % 4]} height="11" rx="3" fill={i === 3 || i === 8 ? C.ember : '#fff'} />)}</G><Arrow a={[165, 145]} b={[215, 145]} w={7} c={C.ink} d={0.3} /><G at={[302, 145]} d={0.7}><B w={150} h={96} c={C.gold} /><T t="Glass broken.|KP-7 ordered.|Next, ask Tomas." z={15} /></G></>}
    <G at={[200, 78]} on={n === 3}><Bot look={[0, 1]} mood="sure" /></G>
    {n === 3 && seq(3).map((i) => <g key={i}><Arrow a={[200 + (i - 1) * 24, 118]} b={[75 + i * 125, 158]} d={0.2 + i * 0.1} /><G at={[75 + i * 125, 208]} d={0.4 + i * 0.1}><Frame w={102} h={86} /></G>{seq(8).map((k) => <G key={k} at={[40 + i * 125 + (k % 4) * 23, 192 + Math.floor(k / 4) * 32]} d={0.7 + k * 0.06}><Page w={17} h={24} n={3} /></G>)}<Arrow a={[90 + i * 125, 158]} b={[214 + (i - 1) * 28, 122]} bend={i === 1 ? 14 : 0} d={1.5 + i * 0.1} c={C.leaf} w={4} /></g>)}
    <G at={[295, 62]} on={n === 3} d={1.9}><Say t="Three short|answers" c={C.leaf} tail="left" /></G>
  </>
));

const STACK: [string, string][] = [['Rules', C.plum], ['What we know so far', C.sea], ['Two right pages', C.sky], ['The question', C.gold]];
const clear = lesson('A chef\u2019s counter', [
  step('like', 'Everything ready. Nothing extra.', 'Before cooking, a chef lays out exactly what this dish needs. The rest stays in the cupboard, one reach away.'),
  step('real', 'Set out the window the same way.', 'Steady rules first, what is known next, then the pages, then the question. A steady start is also cheaper, since many services can reuse it.'),
  step('do', 'Ask one thing of every item.', 'If I took this out, would the answer get worse? If not, take it out.'),
  step('do', 'Then measure, and trim again.', 'Keep a list of real questions with known answers. Change one thing at a time and see if the score moves.'),
], ({ n }) => (
  <>
    <G at={[200, 205]} on={n === 0}><B w={360} h={18} c="#a9683f" r={4} /></G>
    {n === 0 && (['Salt', 'Fish', 'Lemon', 'Herbs'] as const).map((t, i) => <G key={t} at={[75 + i * 84, 170]} d={i * 0.15}><path d="M-32 -12H32Q30 24 0 24Q-30 24 -32 -12z" fill={C.paper} /><ellipse cy="-12" rx="32" ry="9" fill={['#fff', C.ember, '#e5d52f', C.leaf][i]} /><T t={t} y={6} z={13} /></G>)}
    <G at={[200, 82]} on={n === 0}><Person c="#fff" /><path d="M-16 -22V-36Q-26 -40 -20 -50Q-12 -58 0 -54Q12 -58 20 -50Q26 -40 16 -36V-22z" fill="#fff" /></G>
    <G at={[180, 142]} on={n > 0}><Frame w={220} h={220} /></G>
    {STACK.map(([t, c], i) => <G key={t} at={[180, 62 + i * 53]} on={n > 0} d={i * 0.2}><Slab t={t} c={c} w={196} h={44} /></G>)}
    <G at={n === 2 ? [334, 212] : [180, 168]} on={n === 2} d={0.5} r={12}><Slab t="Old plan" c={C.fog} w={90} h={36} /></G><G at={[334, 172]} on={n === 2} d={0.9}><T t="Not missed" z={13} c={C.soft} /></G>
    <G at={[338, 90]} on={n === 1}><Bot look={[-1, 1]} mood="sure" /></G>
    {n === 3 && [0.6, 0.7, 0.82, 0.9].map((x, i) => <Bar key={x} x={312 + i * 21} y={230} w={15} h={x * 130} c={i === 3 ? C.leaf : C.sea} d={0.3 + i * 0.25} />)}<G at={[342, 80]} on={n === 3}><T t="Right|answers" z={13} /></G>
  </>
));

const CHAIN = ['Cut', 'Search', 'Rank', 'Window', 'Answer'];
const Chain = ({ bad, from = 0, good }: { bad: number; from?: number; good?: boolean }) => <>{CHAIN.map((t, i) => <g key={t}>{i < 4 && <Arrow a={[79 + i * 76, 145]} b={[93 + i * 76, 145]} head={false} w={5} />}<G at={[48 + i * 76, 145]} o={i >= from ? 1 : 0.35}><circle r="29" fill={good || i < bad ? C.leaf : C.red} /><T t={t} z={13} c="#fff" /></G></g>)}</>;
const wrong = lesson('The whispering game', [
  step('like', 'Mira fixed the lamp. Rita mixed the jam.', 'A whisper passes down the line. The last person says it out loud, and everybody laughs at them.'),
  step('real', 'An answer passes through many hands.', 'Cut, search, rank, window, answer. Each one only sees what the one before it passed on.'),
  step('catch', 'The last one gets the blame.', 'So people swap the model for a bigger one. The whisper was already wrong when it arrived.'),
], ({ n }) => (
  <>
    {n === 0 && seq(4).map((i) => <G key={i} at={[62 + i * 92, 190]} d={i * 0.3}><Person c={[C.sea, C.rose, C.plum, C.ember][i]} hair={[C.ink, '#8a4b20', '#c98b3a', C.ink][i]} skin={['#d99a6c', '#8d5a3a', '#f0c49a', '#b77a50'][i]} /></G>)}
    {n === 0 && ['Mira fixed|the lamp', 'Mia fixed|the lamb', 'Rita mixed|the ham', 'Rita mixed|the jam!'].map((t, i) => <G key={t} at={[62 + i * 92, i % 2 ? 72 : 118]} d={0.3 + i * 0.5}><Say t={t} z={12.5} c={i === 3 ? C.red : C.paper} /></G>)}
    {n > 0 && <Chain bad={n === 2 ? 0 : 5} />}<G at={[340, 70]} on={n === 2} d={0.4}><Say t="Bad model!" c={C.red} /></G><G at={[72, 226]} on={n === 2} d={0.8}><Tag t="It began here" /></G><Arrow a={[52, 208]} b={[50, 182]} on={n === 2} d={1} />
  </>
));

const back = lesson('Finding the leak', [
  step('like', 'Follow the pipe until it is dry.', 'A plumber does not replace the tap. They check each joint and find the first one with no water after it.'),
  step('real', 'Keep a record of every stage.', 'Save the pieces, the search results, the ranking and the exact text the model saw. Without this you are guessing.'),
  step('try', 'Walk it backwards.', 'Slide left. Is the right fact here? The earliest no is your bug.', { label: 'Stage', min: 1, max: 5, start: 5, show: (v) => CHAIN[v - 1] }),
], ({ n, v }) => (
  <>
    {n === 0 && <><path d="M20 90H200V190H330" fill="none" stroke={C.soft} strokeWidth="26" strokeLinejoin="round" /><path d="M20 90H200V140" fill="none" stroke={C.sky} strokeWidth="12" />{seq(4).map((i) => <circle key={i} cx="214" cy="140" r="5" fill={C.sea} className="drip" style={{ animationDelay: `${i * 0.35}s` }} />)}<path d="M318 172H362V214H346V200H318z" fill={C.gold} /><G at={[354, 240]} d={0.5}><T t="Dry" z={15} /></G><G at={[258, 122]} d={0.8}><Tag t="Here" c={C.red} /></G></>}
    {n > 0 && <Chain bad={n === 2 ? 0 : 5} from={n === 2 ? v - 1 : 0} />}
    {n === 1 && CHAIN.map((t, i) => <G key={t} at={[48 + i * 76, 215]} d={i * 0.15}><Page w={44} h={46} n={4} hot={i % 4} /></G>)}
    <G at={[48 + (v - 1) * 76, 92]} on={n === 2} s={0.9}><Lens /></G>
    <G at={[200, 225]} on={n === 2}><Tag t={['No. Her name was cut from|the repair. Here is the bug.', 'No. The right piece|was never found.', 'No. Only wrong pages|to choose from.', 'No. The model|never saw her name.', 'No. The answer names|the harbour master.'][n === 2 ? v - 1 : 0]} c={v === 1 ? C.gold : C.paper} z={15} /></G>
  </>
));

const found = lesson('One cut, one lost name', [
  step('real', 'Here is the page as it was written.', 'Two sentences, one thought. The second leans on the first for its meaning.'),
  step('catch', 'The cutter counted words, not thoughts.', 'It reached its limit between them. Now one card has a name and no repair, the other has a repair and no name.'),
  step('do', 'Move the cut, or tie the cards together.', 'Cut at the end of the thought, overlap the edges, or pin a note on top. Then rebuild the index and ask again.'),
], ({ n }) => (
  <>
    {seq(2).map((k) => <G key={k} at={[200, (k ? 178 : 102) + (n === 1 ? (k ? 24 : -24) : 0)]} r={n === 1 ? (k ? 1.500 : -1.500) : 0}><B w={300} h={74} r={3} /><T t={k ? 'She repaired it by dawn.' : 'Mira Voss reached the tower.'} z={19} /></G>)}
    <Arrow a={[20, 141]} b={[380, 141]} on={n === 1} head={false} dash c={C.red} w={4} />
    <G at={[66, 244]} on={n === 1} d={0.5}><Tag t="Who?" c={C.red} /></G><G at={[325, 42]} on={n === 1} d={0.7}><Tag t="Did what?" c={C.red} /></G>
    <Arrow a={[92, 166]} b={[96, 116]} bend={-26} on={n !== 1} c={C.leaf} w={4} d={0.4} /><G at={[200, 40]} on={n === 2} d={0.4}><Tag t="Harbour log, Mira Voss, lamp repair" c={C.gold} /></G><G at={[352, 215]} on={n === 2} d={0.8} s={1.4}><Tick /></G>
  </>
));

const heal = lesson('Dominoes fall one way', [
  step('like', 'Stand the last one up. It falls again.', 'Nothing you do at the end can stop what was pushed at the start.'),
  step('try', 'Choose what to repair.', 'The first break is at the cut. Repair anything after it and nothing changes. Repair the first and all of them stand.', { label: 'Repair', min: 1, max: 5, start: 5, show: (v) => CHAIN[v - 1] }),
  step('do', 'Fix one thing. Then ask again.', 'Start at the first break and rerun the same question. Keep it on a list, so that mistake can never come back quietly.'),
], ({ n, v }) => {
  const ok = n === 2 || (n === 1 && v === 1);
  return (
    <>
      <rect x="20" y="222" width="360" height="8" rx="4" fill="#7c4627" />
      {CHAIN.map((t, i) => <g key={t}><g style={{ transform: `translate(${46 + i * 63}px, 222px) rotate(${ok ? 0 : 48}deg)`, transition: `transform .6s cubic-bezier(.5,0,.6,1.4) ${i * 0.13}s` }}><rect x="-13" y="-96" width="26" height="96" rx="4" fill={ok ? C.leaf : C.red} /><circle cy="-70" r="4" fill="#fff" /><circle cy="-28" r="4" fill="#fff" /><path d="M-10 -48H10" stroke="#fff" strokeWidth="2" /></g><T t={t} x={46 + i * 63} y={246} z={13} /></g>)}
      <G at={[46 + (v - 1) * 63, 92]} on={n === 1}><path d="M-5 6H5V30H-5zM-15 -16Q-15 4 0 6Q15 4 15 -16L7 -8H-7z" fill={C.ink} /></G>
      <G at={[200, 48]} on={n > 0}><Say t={ok ? 'Mira Voss, at dawn.' : 'The harbour master did.'} c={ok ? C.leaf : C.red} z={17} /></G>
    </>
  );
});

const answer = lesson('Show your working', [
  step('like', 'Your teacher wanted the steps, not just the 42.', 'With the steps shown, anyone can check. Without them, a right answer and a lucky one look the same.'),
  step('real', 'Tie each claim to a page.', 'Ask the model to name the page behind every sentence, then link it so a person can open it.'),
  step('catch', 'A source can be wrong for the claim.', 'The link may be real while the page says something else. Check that the page truly supports the sentence, not just that it exists.'),
  step('do', 'Let it say, I do not know.', 'If no page supports an answer, that is the honest reply. Reward it in your tests, or you will teach it to bluff.'),
], ({ n }) => (
  <>
    {n === 0 && seq(2).map((k) => <G key={k} at={[115 + k * 170, 140]} d={k * 0.3} r={k ? 2 : -2}><B w={140} h={170} r={3} />{k ? <T t="6 x 7|= 6 x 5 + 6 x 2|= 30 + 12|= 42" z={16} /> : <T t="42" z={40} w={700} />}<G at={[50, -72]} d={0.8}>{k ? <Tick /> : <T t="?" z={34} c={C.red} w={700} />}</G></G>)}
    {(n === 1 || n === 2) && (['Mira Voss fixed it', 'at dawn', n === 2 ? 'in ten minutes' : 'with part KP-7'] as const).map((t, i) => { const bad = n === 2 && i === 2; return <g key={t}><G at={[112, 75 + i * 68]} d={i * 0.2}><Slab t={t} c={bad ? C.red : C.leaf} w={166} h={42} /></G><Arrow a={[200, 75 + i * 68]} b={[280, 75 + i * 68]} dash={bad} c={bad ? C.red : C.leaf} w={4} d={0.4 + i * 0.2} /><G at={[322, 75 + i * 68]} d={0.6 + i * 0.2}><Page w={62} h={54} n={4} hot={bad ? -1 : 1} hc={C.leaf} /></G><G at={[362, 57 + i * 68]} d={1 + i * 0.2} s={0.8}>{bad ? <Cross /> : <Tick />}</G></g>; })}
    <G at={[120, 175]} on={n === 3} s={1.2}><Bot mood="calm" look={[1, 0]} /></G><G at={[255, 95]} on={n === 3} d={0.3}><Say t="The pages do not say.|Shall I look elsewhere?" c={C.leaf} z={16} /></G><G at={[290, 190]} on={n === 3} d={0.5} s={0.8}><Shelf /></G>
  </>
));

export const lessonsC = { gap, link, walk, step: hopStep, door, forest, towns, climb, price, rail, tools, loop, judge, clutter, moves, clear, wrong, back, found, heal, answer };
