import { Arrow, B, Bar, Bot, C, Cross, Dot, Frame, G, Lens, Needle, Page, Person, Row, Say, Scissors, Shelf, Slab, T, Tag, Tick, clamp, lesson, seq, step, type At } from './kit';

/** Chapters one to four. The light, the frozen mind, the window, the cut. */

const whole = lesson('A clever friend and a library', [
  step('like', 'One can talk. One knows the facts.', 'The model is quick with words but has never read your pages. The library holds the facts but cannot speak.'),
  step('real', 'First, search the library.', 'Your question goes to a search engine, not to the model. It brings back a few pages that look useful.'),
  step('real', 'Then hand over the pages.', 'The pages and your question are placed together in front of the model. This is all it will see.'),
  step('real', 'It answers from the pages.', 'And it can say which page it used, so you can check. Every technique in this journey improves one of these steps.'),
], ({ n }) => {
  const spots: At[] = n < 2 ? [[158, 175], [200, 190], [242, 175]] : [[262, 214], [272, 228], [282, 242]];
  return (
    <>
      <G at={[200, 75]}><Shelf hot={n > 0 ? 12 : -1} /></G>
      <G at={[62, 190]}><Person t="You" /></G>
      <G at={[335, 185]}><Bot look={n > 1 ? [-1, 1] : [0, 0]} mood={n > 2 ? 'sure' : 'calm'} t="Model" /></G>
      <G at={[70, 118]} on={n < 3}><Say t="Who fixed|the light?" c={C.gold} /></G>
      <Arrow a={[78, 88]} b={[130, 56]} bend={14} on={n === 1} />
      {spots.map((p, i) => <G key={i} at={p} from={[200, 90]} on={n > 0} d={n === 1 ? 0.5 + i * 0.15 : i * 0.08}><Page w={36} h={46} n={4} hot={i === 1 ? 2 : -1} /></G>)}
      <Arrow a={[300, 175]} b={[92, 175]} bend={-22} on={n === 3} c={C.leaf} flow />
      <G at={[82, 118]} on={n === 3} d={0.6}><Say t="Mira Voss.|Page 2." c={C.leaf} /></G>
    </>
  );
});

const beam = lesson('A room with one mail slot', [
  step('like', 'Imagine a room with no windows.', 'Notes arrive through a slot. Whatever is not written on a note, you simply do not know.'),
  step('real', 'Every call starts empty.', 'The model keeps nothing from the last call. A chat feels continuous because the app sends the whole conversation again each time.'),
  step('real', 'It writes one small piece at a time.', 'It reads the whole note, picks a likely next word, adds it to the note, then reads it all again.'),
  step('do', 'Change the note, change the answer.', 'Same model, same question. The only thing you control is what goes through the slot.'),
], ({ n }) => (
  <>
    <G at={[250, 150]}><B w={220} h={190} c="#2c4d63" r={10} /><rect x="-96" y="-81" width="192" height="162" rx="5" fill="#3b6580" /></G>
    <rect x="133" y="132" width="16" height="40" rx="4" fill={C.ink} />
    <G at={[300, 182]}><Bot look={[-1, 0]} mood={n === 3 ? 'sure' : 'calm'} /></G>
    <G at={[42, 60]} on={n < 2}><circle r="20" fill={C.gold} /><T t="News" y={34} z={13} /></G>
    <G at={[46, 222]} on={n < 2}><path d="M-30 0H30L20 16H-20z" fill={C.red} /><path d="M0 -4V-34L22 -4z" fill={C.paper} /><T t="The world" y={32} z={13} /></G>
    <G at={n === 0 ? [104, 142] : [205, 118]} on={n < 2} d={0.2}><Page w={74} h={86} n={6} /></G>
    <G at={[205, 118]} on={n === 1} d={0.4}><Tag t="Whole chat" c={C.gold} z={13} /></G>
    <G at={[225, 98]} on={n === 2}><B w={156} h={76} c={C.paper} r={4} />
      {['The', 'lamp', 'was', 'fixed', 'by', 'Mira'].map((w, i) => <G key={w} at={[-50 + (i % 3) * 49, -16 + Math.floor(i / 3) * 32]} on={n === 2} d={i < 3 ? 0 : 0.3 + (i - 2) * 0.7}><T t={w} z={15} c={i < 3 ? C.ink : C.ember} w={700} /></G>)}
    </G>
    <Arrow a={[290, 142]} b={[262, 140]} bend={-14} on={n === 2} c={C.gold} flow />
    <G at={[62, 105]} on={n === 3}><Page w={58} h={50} n={3} /><T t="Empty note" y={38} z={13} /></G>
    <G at={[62, 205]} on={n === 3} d={0.2}><Page w={58} h={50} n={3} hot={1} hc={C.leaf} /><T t="Harbour log" y={38} z={13} /></G>
    <G at={[222, 96]} on={n === 3} d={0.4}><Say t="The master?" c={C.red} tail="right" /></G>
    <G at={[214, 206]} on={n === 3} d={0.6}><Say t="Mira Voss." c={C.leaf} tail="right" /></G>
  </>
));

const aim = lesson('Same worker, two desks', [
  step('like', 'The worker is the same.', 'Two people of equal skill sit down to one job. The only difference is what is on the desk.'),
  step('catch', 'This desk holds everything.', 'Old notes, wrong pages, half a plan. The answer is in there somewhere, under the rest.'),
  step('real', 'This desk holds what the job needs.', 'One clear task, the right page, nothing else. The same worker now looks brilliant.'),
  step('do', 'Setting the desk is the craft.', 'Choose which rules, pages, tools and history go in, and in what order. That is context engineering.'),
], ({ n }) => (
  <>
    {[110, 290].map((x, k) => <G key={x} at={[x, 165]} o={(n === 1 && k) || (n === 2 && !k) ? 0.35 : 1}>
      <G at={[0, -45]}><Bot look={[0, 1]} mood={k ? (n > 1 ? 'sure' : 'calm') : n > 0 ? 'lost' : 'calm'} /></G>
      <B w={160} h={14} y={42} c="#a9683f" r={4} /><rect x="-70" y="49" width="10" height="38" fill="#7c4627" /><rect x="60" y="49" width="10" height="38" fill="#7c4627" />
      {k === 0 ? seq(11).map((i) => <G key={i} at={[-62 + i * 12.5, 22 - ((i * 13) % 17)]} r={((i * 47) % 70) - 35} d={i * 0.04}><Page w={30} h={38} n={3} hot={i === 5 ? 1 : -1} /></G>) : <><G at={[-24, 10]} d={0.3}><Page w={38} h={46} n={4} hot={1} /></G><G at={[26, 16]} d={0.4}><Tag t="Task" c={C.gold} z={13} /></G></>}
    </G>)}
    <G at={[110, 50]} on={n === 1 || n === 3} d={0.3}><Say t="Hard to say..." c={C.red} /></G>
    <G at={[290, 50]} on={n > 1} d={0.3}><Say t="Mira Voss." c={C.leaf} /></G>
  </>
));

const DIALS = seq(8);
const train = lesson('A wall of tiny dials', [
  step('like', 'Like learning a song by filling gaps.', 'Hide one word, guess it, then check. Do it enough and you start to feel what comes next.'),
  step('real', 'At first it guesses badly.', 'The model reads real text with the next word hidden. Its first guesses are close to random.'),
  step('real', 'Each miss turns the dials a hair.', 'The dials are numbers called weights. All of them shift slightly so the right word is a bit more likely next time.'),
  step('real', 'Repeat over a whole library.', 'After a very large number of tiny turns, the guesses become good. That is all training is.'),
  step('catch', 'The patterns stay. The pages do not.', 'You cannot open a dial and read a page. That is why it can speak well and still not know a fact exactly.'),
], ({ n }) => (
  <>
    <G at={[200, 60]} on={n < 4}><B w={300} h={50} /><T t="The ship reached the" x={-52} z={17} /><rect x="42" y="-15" width="92" height="30" rx="5" fill="#f2e6cb" /></G>
    <G at={[288, 60]} on={n === 1 || n === 2} d={0.3}><T t="banana" z={17} c={C.red} w={700} /></G>
    <G at={[288, 60]} on={n === 3} d={0.8}><T t="harbour" z={17} c={C.leaf} w={700} /></G>
    <G at={[354, 40]} on={n === 1 || n === 2} d={0.6}><Cross /></G><G at={[354, 40]} on={n === 3} d={1}><Tick /></G>
    <Arrow a={[290, 92]} b={[250, 128]} bend={-12} on={n === 2} c={C.red} />
    <G at={[200, 185]}><B w={310} h={118} c="#2c4d63" r={10} /></G>
    {DIALS.map((i) => { const x = 82 + (i % 4) * 79, y = 158 + Math.floor(i / 4) * 54, a = ((i * 97 + (n > 1 ? 34 : 0) + (n > 2 ? 80 + i * 21 : 0)) % 300) * 0.01745 - 4.1; return <g key={i}><circle cx={x} cy={y} r="21" fill={C.paper} /><circle cx={x} cy={y} r="21" fill="none" stroke={n > 1 ? C.gold : C.fog} strokeWidth="3" /><Needle a={[x, y]} b={[x + Math.cos(a) * 14, y + Math.sin(a) * 14]} w={4} /></g>; })}
    <T t={n === 4 ? '' : 'Weights'} x={200} y={258} z={14} />
    {seq(5).map((i) => <G key={i} at={[100 + i * 50, n === 4 ? 40 : 90]} r={i * 9 - 18} on={n === 4} o={0.45} d={i * 0.1}><Page w={40} h={52} n={4} /></G>)}
    <G at={[200, 92]} on={n === 4} d={0.7}><Tag t="Read once, then gone" c={C.red} /></G>
  </>
));

const EV = ['Storm', 'Lamp out', 'Mira fixes it'];
const freeze = lesson('A letter sealed on one day', [
  step('like', 'Sealed in wax, sent across the sea.', 'The writer knew everything up to that morning. Nothing that happened later can be inside.'),
  step('real', 'Training stops on a date.', 'After it, the weights are fixed. Talking to the model does not teach it anything new.'),
  step('real', 'The world keeps writing.', 'New pages, prices and repairs appear every hour. None of them reach the sealed letter.'),
  step('catch', 'It may not know what it missed.', 'The model has no alarm for old news. Hand it fresh pages instead of hoping it knows.'),
], ({ n }) => (
  <>
    <G at={n === 0 ? [200, 135] : [82, 100]} s={n === 0 ? 1.6 : 0.8}><B w={130} h={84} c={C.paper} r={4} /><path d="M-65 -42L0 8L65 -42" fill="none" stroke={C.fog} strokeWidth="2.500" /><circle cy="8" r="15" fill={C.red} /><path d="M-4 14V3H4V14M-6 3L0 -3L6 3" fill="none" stroke="#fff" strokeWidth="2" /></G>
    <Arrow a={[30, 190]} b={[375, 190]} on={n > 0} w={4} />
    <Row x={30} y={190} w={n > 0 ? 130 : 0} h={14} c={C.sea} d={0.3} />
    <G at={[95, 214]} on={n > 0} d={0.4}><T t="What it read" /></G>
    <G at={[160, 176]} on={n > 0} d={0.5}><rect x="-2" y="-52" width="4" height="82" fill={C.red} /><G at={[0, -62]}><Tag t="Cutoff" c={C.red} z={13} /></G></G>
    {EV.map((t, i) => <G key={t} at={[208 + i * 64, i % 2 ? 236 : 152]} on={n > 1} d={0.2 + i * 0.3}><rect x="-1" y={i % 2 ? -42 : 14} width="2" height="26" fill={C.ink} /><Tag t={t} c={C.gold} z={13} /></G>)}
    <G at={[352, 88]} on={n === 3} d={0.3}><Bot mood="lost" /></G>
    <G at={[205, 44]} on={n === 3} d={0.6}><Say t="The lamp? Working, I think." tail="right" /></G>
  </>
));

const WORDS = ['the master', 'a keeper', 'the crew', 'Mira Voss'];
const guess = lesson('A student who never leaves a blank', [
  step('like', 'No answer earns nothing. A guess might.', 'So a student writes something that sounds right. A model does the same, and with perfect handwriting.'),
  step('real', 'Each next word is a bet.', 'The model gives every possible word a chance, then picks from the likely ones. These numbers are made up to show the idea.'),
  step('catch', 'Likely is not the same as true.', 'Harbour masters often fix things in stories, so that wins. Nothing in this step checks a fact.'),
  step('try', 'Slide a page into the window.', 'With the facts in front of it, the bet moves. The weights have not changed at all.', { label: 'Harbour log', min: 0, max: 1, start: 0, show: (v) => (v ? 'In the window' : 'Missing') }),
], ({ n, v }) => {
  const p = n === 3 && v ? [4, 3, 2, 88] : [41, 27, 19, 2];
  return (
    <>
      <G at={[80, 150]} on={n === 0} s={1.3}><Person /></G>
      <G at={[255, 140]} on={n === 0} d={0.2}><Page w={150} h={170} n={0} /><T t="Who fixed the light?" y={-40} z={14} /><T t="The harbour|master, for sure" y={10} z={15} c={C.ember} w={700} /><rect x="-60" y="38" width="120" height="2" fill={C.fog} /></G>
      <G at={[200, 48]} on={n > 0}><B w={300} h={40} /><T t="The light was fixed by" x={-40} z={16} /><rect x="58" y="-13" width="78" height="26" rx="5" fill="#f2e6cb" /></G>
      {n > 0 && WORDS.map((w, i) => { const best = p[i] === Math.max(...p); return <g key={w}><T t={w} x={118} y={100 + i * 38} a="end" z={15} /><Row x={130} y={100 + i * 38} w={p[i] * 2} h={24} c={best && n > 1 ? (i === 3 ? C.leaf : C.red) : C.sea} d={n === 1 ? i * 0.12 : 0} /><T t={`${p[i]}%`} x={142 + p[i] * 2} y={100 + i * 38} a="start" z={14} /></g>; })}
      <G at={[298, 58]} on={n === 2} d={0.3} r={-8}><Tag t="Sounds right" c={C.red} z={13} /></G>
      <G at={n === 3 && v ? [348, 112] : [440, 112]} on={n === 3} r={6}><Page w={54} h={68} n={5} hot={2} hc={C.leaf} /></G>
    </>
  );
});

const hand = lesson('An open-book exam', [
  step('like', 'Closed book tests memory. Open book tests reading.', 'The student is no smarter. They just have the right page on the table.'),
  step('real', 'Retrieve. Find a few pages.', 'A search runs over your own documents and returns the closest matches.'),
  step('real', 'Augment. Build the note.', 'The app writes one long message. Rules first, then the pages, then the question.'),
  step('real', 'Generate. Answer from the note.', 'The model reads the note and writes. Update a document today and the next answer can use it, with no training.'),
], ({ n }) => (
  <>
    <G at={[105, 150]} on={n === 0} s={1.2}><Person c={C.rose} /><G at={[0, 60]}><Tag t="Closed book" c={C.fog} z={12} /></G></G>
    <G at={[285, 150]} on={n === 0} s={1.2} d={0.2}><Person /><path d="M-34 32Q-17 24 0 32Q17 24 34 32V46Q17 38 0 46Q-17 38 -34 46z" fill={C.paper} stroke={C.ink} strokeWidth="1.500" /><G at={[0, 60]}><Tag t="Open book" c={C.gold} z={12} /></G></G>
    <G at={[75, 100]} on={n > 0} s={0.85}><Shelf hot={14} /></G>
    <G at={[75, 175]} on={n === 1} d={0.3}><Lens /></G>
    <G at={[205, 140]} on={n > 1}><Frame w={128} h={190} /><T t="The note" y={-108} /></G>
    <G at={[205, 72]} on={n > 1}><Slab t="Rules" c={C.plum} /></G>
    {seq(2).map((i) => <G key={i} at={n > 1 ? [205, 114 + i * 42] : [210 + i * 92, 130]} from={[75, 100]} on={n > 0} d={0.4 + i * 0.2}><Page w={n > 1 ? 110 : 74} h={n > 1 ? 36 : 96} n={3} hot={i ? -1 : 1} hc={C.leaf} /></G>)}
    <G at={[205, 208]} on={n > 1} d={0.6}><Slab t="Who fixed it?" c={C.gold} /></G>
    <G at={[335, 190]} on={n > 1}><Bot look={[-1, 0]} mood={n === 3 ? 'sure' : 'calm'} /></G>
    <Arrow a={[274, 170]} b={[300, 178]} on={n === 3} flow />
    <G at={[325, 105]} on={n === 3} d={0.7}><Say t="Mira Voss,|says the log." c={C.leaf} /></G>
  </>
));

const PARTS: [string, string, number][] = [['Rules', C.plum, 22], ['Tools', C.sea, 26], ['Chat so far', C.rose, 0], ['Pages', C.sky, 72], ['Question', C.gold, 22], ['Room to answer', C.leaf, 26]];
const frame = lesson('One suitcase for the whole trip', [
  step('like', 'If it does not fit, it stays home.', 'Shoes, books, a coat. Each thing you add takes space from the next.'),
  step('real', 'It counts tokens, not words.', 'Text is chopped into small known pieces. A common word is one piece. A rare one is several. In English, a token is about three quarters of a word.'),
  step('real', 'Everything shares one space.', 'Your rules, tool descriptions, the chat, the pages, and even the answer being written.'),
  step('try', 'Let the chat grow.', 'The suitcase stays the same size. As the chat gets longer, the pages are what get squeezed out.', { label: 'Messages so far', min: 1, max: 20, start: 3 }),
], ({ n, v }) => {
  const chat = n === 3 ? 10 + v * 4.3 : 30, pages = Math.max(0, 94 - chat);
  let y = 44;
  return (
    <>
      <G at={[200, 160]} on={n === 0}><path d="M-28 -72V-92H28V-72" fill="none" stroke={C.ink} strokeWidth="8" /><B w={230} h={146} c="#b8703f" r={14} /><rect x="-102" y="-60" width="204" height="120" rx="8" fill="#7c4627" /></G>
      {([[130, 140, C.plum, 'Shoes'], [200, 130, C.gold, 'Coat'], [268, 142, C.sky, 'Books'], [160, 192, C.rose, 'Maps'], [240, 194, C.leaf, 'Tea']] as const).map(([x, yy, c, t], i) => <G key={t} at={[x, yy]} from={[x, 20]} on={n === 0} d={0.2 + i * 0.15} r={i * 4 - 8}><Slab t={t} c={c} w={62} h={40} /></G>)}
      <G at={[200, 90]} on={n === 1}><Tag t="The unshakeable lighthouse" z={20} /></G>
      {[['The', 62], ['un', 118], ['shake', 178], ['able', 240], ['light', 300], ['house', 358]].map(([t, x], i) => <G key={t} at={[(x as number) - 8, 180]} from={[200, 90]} on={n === 1} d={0.4 + i * 0.12}><Slab t={t as string} c={[C.sky, C.gold, C.gold, C.gold, C.ember, C.ember][i]} w={52} h={36} /></G>)}
      <G at={[200, 226]} on={n === 1} d={1.2}><T t="3 words, 6 tokens in this example" /></G>
      <G at={[200, 146]} on={n > 1}><Frame w={176} h={218} /></G>
      {PARTS.map(([t, c, h0], i) => { const h = i === 2 ? chat : i === 3 ? pages : h0; const at: At = [200, y + h / 2]; y += h + (h ? 3 : 0); return <G key={t} at={at} on={n > 1 && h > 0} d={n === 2 ? i * 0.12 : 0}><Slab t={h > 15 ? t : ''} c={c} w={160} h={h} /></G>; })}
      <G at={[335, 150]} on={n === 3 && pages < 40} r={8}><Tag t={pages < 16 ? 'No room|for facts' : 'Getting|tight'} c={C.red} /></G>
    </>
  );
});

const U = (x: number) => 0.32 + 0.6 * Math.abs(x - 0.5) ** 1.6 * 3.03;
const uAt = (x: number): At => [60 + x * 280, 215 - U(x) * 150];
const fade = lesson('You remember how the speech began', [
  step('like', 'And how it ended. The middle is a blur.', 'Long inputs work a little like a long speech. The edges stick better than the centre.'),
  step('real', 'Researchers moved one page around.', 'Same question, same pages. They only changed where the right page sat in the pile, then measured how often the answer came out right.'),
  step('try', 'Move the page yourself.', 'The curve shows the shape they found, not exact scores. Newer models are flatter, but many still dip.', { label: 'Place in the pile', min: 1, max: 20, start: 1 }),
  step('do', 'Put the best pages at the edges.', 'Best page first, second best last, weakest in the middle. Or simply send fewer pages.'),
], ({ n, v }) => {
  const x = n === 2 ? (v - 1) / 19 : n === 1 ? 0 : 0.5, p = uAt(x);
  return (
    <>
      <G at={[70, 185]} on={n === 0} s={1.2}><Person c={C.plum} /></G>
      {['Dear friends', 'and so then', 'blah blah', 'moreover', 'Thank you'].map((t, i) => <G key={t} at={[250, 55 + i * 42]} on={n === 0} o={[1, 0.6, 0.3, 0.5, 1][i]} d={0.2 + i * 0.25}><Say t={t} tail="left" z={16} /></G>)}
      <motionless.Curve on={n === 1 || n === 2} />
      <G at={[60, 236]} on={n === 1 || n === 2}><T t="Start" z={13} /></G><G at={[200, 236]} on={n === 1 || n === 2}><T t="Middle" z={13} /></G><G at={[340, 236]} on={n === 1 || n === 2}><T t="End" z={13} /></G>
      <G at={[92, 28]} on={n === 1}><T t="Used well" z={13} /></G>
      {n === 1 && seq(6).map((i) => <G key={i} at={[uAt(i / 5)[0], uAt(i / 5)[1] - 20]} d={0.3 + i * 0.3}><Page w={26} h={32} n={3} hot={1} /></G>)}
      <Dot at={p} on={n === 2} c={U(x) > 0.6 ? C.leaf : C.red} r={10} ring />
      <G at={[clamp(p[0], 90, 310), p[1] - 32]} on={n === 2}><Tag t={U(x) > 0.7 ? 'Usually used' : U(x) > 0.45 ? 'Sometimes used' : 'Often missed'} c={U(x) > 0.6 ? C.leaf : C.red} /></G>
      {n === 3 && [1, 3, 5, 6, 4, 2].map((k, i) => <G key={k} at={[60 + i * 56, 140]} from={[60 + (k - 1) * 56, 60]} d={0.3 + k * 0.12} o={k > 4 ? 0.55 : 1}><Page w={44} h={60} n={4} c={k < 3 ? C.gold : C.paper} /><T t={`${k}`} y={46} z={16} w={700} /></G>)}
      <G at={[200, 226]} on={n === 3} d={1.2}><T t="1 is the best match" /></G>
    </>
  );
});
const motionless = {
  Curve: ({ on }: { on: boolean }) => (
    <>
      <Arrow a={[40, 218]} b={[372, 218]} on={on} w={2} /><Arrow a={[40, 218]} b={[40, 36]} on={on} w={2} />
      {seq(20).map((i) => <Arrow key={i} a={uAt(i / 20)} b={uAt((i + 1) / 20)} on={on} d={i * 0.03} w={5} c={C.ember} head={false} />)}
    </>
  ),
};

const less = lesson('One voice in a crowded room', [
  step('like', 'Your friend is speaking. So is everyone else.', 'You can still hear them. It just takes more effort with each new voice.'),
  step('try', 'Add more pages.', 'Attention is shared out. With more pages, the right one gets a thinner slice. Real shares are uneven, so take this as a sketch.', { label: 'Pages', min: 1, max: 24, start: 3 }),
  step('catch', 'Look-alikes hurt the most.', 'A page about bread is easy to ignore. A page about a different lamp repair is not. It sounds right and says the wrong thing.'),
  step('do', 'Send the fewest pages that hold the answer.', 'Not the most that will fit. Start with three to five good ones and add only if answers improve.'),
], ({ n, v }) => {
  const N = n === 1 ? v : 1;
  return (
    <>
      <G at={[200, 185]} on={n === 0}><Person /></G>
      {seq(7).map((i) => { const a = Math.PI + (i / 6) * Math.PI; return <G key={i} at={[200 + Math.cos(a) * 145, 180 + Math.sin(a) * 118]} on={n === 0} d={i * 0.1} s={i === 3 ? 1 : 0.85}><Say t={i === 3 ? 'It was Mira' : ['Bread!', 'Ferry?', 'Tea?', '', 'Rain', 'Hello', 'Fish'][i]} c={i === 3 ? C.gold : C.paper} /></G>; })}
      <G at={[200, 45]} on={n === 1}><T t="Share of attention for the right page" /></G>
      <g>{n === 1 && <><B w={320} h={56} x={200} y={90} c={C.fog} />{seq(N).map((i) => <rect key={i} x={40 + (320 / N) * i + 1} y={62} width={320 / N - 2} height={56} rx="3" fill={i === 0 ? C.ember : i % 2 ? '#cbd8dd' : '#bccbd2'} />)}</>}</g>
      {n === 1 && seq(N).map((i) => <G key={i} at={[56 + (i % 12) * 26, 165 + Math.floor(i / 12) * 48]}><Page w={22} h={32} n={3} hot={i ? -1 : 1} c={i ? C.paper : C.gold} /></G>)}
      {n === 2 && [['Bread prices', C.paper, 'Easy to ignore'], ['Lamp repaired|in 2019', C.sky, 'Pulls hard'], ['Lamp repaired|in 2026', C.gold, 'The right one']].map(([t, c, s], i) => <G key={t} at={[75 + i * 125, 130]} d={i * 0.25} s={i === 0 ? 0.85 : 1}><B w={108} h={92} c={c} r={5} /><T t={t} z={15} /><T t={s} y={64} z={13} c={i === 1 ? C.red : C.soft} /></G>)}
      {n === 3 && <><G at={[200, 135]}><Frame w={240} h={140} /></G>{seq(3).map((i) => <G key={i} at={[130 + i * 70, 135]} d={0.2 + i * 0.15}><Page w={52} h={74} hot={i === 1 ? 2 : -1} hc={C.leaf} /></G>)}<G at={[318, 72]} d={0.8}><Tick /></G></>}
    </>
  );
});

const slice = lesson('A cookbook cut into recipe cards', [
  step('like', 'You want one recipe, not the whole book.', 'Cards are easy to find, easy to hand over, and each one makes sense alone.'),
  step('real', 'Cut where the writer paused.', 'Headings, paragraphs and lists are natural seams. Cutting every 500 words slices straight through sentences.'),
  step('real', 'Let the edges overlap.', 'Repeat a sentence or two on both cards. If a thought crosses the cut, at least one card holds all of it.'),
  step('real', 'Label every card.', 'File name, page, heading, date. Later this lets you filter, and lets the answer show its source.'),
], ({ n }) => (
  <>
    <G at={[90, 140]} on={n === 0}><B w={110} h={150} c={C.rose} r={5} /><rect x="-55" y="-75" width="14" height="150" fill="#9c3850" /><T t="Every|recipe" x={6} z={20} c="#fff" w={700} /></G>
    {['Soup', 'Bread', 'Pie'].map((t, i) => <G key={t} at={[240 + i * 44, 100 + i * 40]} from={[90, 140]} on={n === 0} r={i * 5 - 5} d={0.4 + i * 0.2}><B w={104} h={64} /><T t={t} y={-16} z={16} w={700} />{seq(2).map((k) => <rect key={k} x="-40" y={2 + k * 11} width={k ? 50 : 76} height="4" rx="2" fill={C.fog} />)}</G>)}
    {n > 0 && seq(3).map((i) => { const gap = n === 1 ? 8 : 0, y = n < 3 ? 62 + i * (n === 2 ? 66 : 72) + gap : 62 + i * 76; return <G key={i} at={[n === 2 && i === 1 ? 216 : 185, y]}><B w={210} h={n === 2 ? 78 : 62} c={C.paper} r={4} /><rect x="-94" y="-24" width="70" height="8" rx="3" fill={C.ink} />{seq(3).map((k) => <rect key={k} x="-94" y={-8 + k * 10} width={[180, 160, 110][k]} height="4" rx="2" fill={C.fog} />)}</G>; })}
    {n === 2 && seq(2).map((i) => <G key={i} at={[200, 95 + i * 66]} d={0.5 + i * 0.3}><rect x="-98" y="-8" width="196" height="16" rx="4" fill={C.gold} opacity="0.85" /><T t="shared sentence" z={12} /></G>)}
    <G at={[60, 105]} on={n === 1} d={0.4}><Scissors /></G><G at={[60, 177]} on={n === 1} d={0.7}><Scissors /></G>
    {n === 3 && ['p. 3|2026', 'p. 4|2026', 'p. 9|2024'].map((t, i) => <G key={t} at={[326, 62 + i * 76]} d={0.3 + i * 0.2} r={5}><path d="M-52 0L-34 -10V10z" fill={C.gold} /><Tag t={t} c={C.gold} z={13} /></G>)}
  </>
));

const PAINT = ['#e8a317', '#d2506c', '#187886', '#69498a', '#26875b', '#ee7420'];
const DIR = [0, 62, 128, 185, 246, 304];
const size = lesson('Mix every paint and you get mud', [
  step('like', 'One colour is clear. Six colours are brown.', 'A piece of text about one thing has a clear colour. A piece about six things does not.'),
  step('real', 'Each piece gets just one arrow.', 'However long the piece is, it becomes one list of numbers. That one arrow must point at what the piece is about.'),
  step('try', 'Put more topics in one piece.', 'Every topic pulls its own way. The average ends up short and points at nothing in particular.', { label: 'Topics in the piece', min: 1, max: 6, start: 1 }),
  step('catch', 'Too small is just as bad.', 'Cut to scraps and each arrow is sharp, but the scrap no longer says anything. Aim for one whole thought.'),
], ({ n, v }) => {
  const k = n === 2 ? v : 1, c: At = [265, 140];
  const m = seq(k).reduce<At>((s, i) => [s[0] + Math.cos((DIR[i] - 40) * 0.01745) / k, s[1] + Math.sin((DIR[i] - 40) * 0.01745) / k], [0, 0]);
  return (
    <>
      {n === 0 && PAINT.map((p, i) => <G key={p} at={[60 + i * 56, 70]} d={i * 0.1}><path d="M0 -26C16 -4 20 4 20 12A20 20 0 0 1 -20 12C-20 4 -16 -4 0 -26z" fill={p} /></G>)}
      <G at={[200, 190]} on={n === 0} d={0.9}><ellipse rx="92" ry="34" fill="#0c2233" opacity="0.16" cy="5" cx="3" /><ellipse rx="92" ry="34" fill="#6d5546" /><T t="Mud" c="#fff" z={18} /></G>
      <G at={[88, 140]} on={n === 1 || n === 2}><B w={106} h={170} r={5} />{seq(k).map((i) => <rect key={i} x="-42" y={-74 + (150 / k) * i} width="84" height={150 / k - 5} rx="4" fill={PAINT[i]} opacity="0.9" />)}</G>
      <Arrow a={[148, 140]} b={[178, 140]} on={n === 1 || n === 2} />
      <G at={c} on={n === 1 || n === 2}><circle r="86" fill={C.paper} opacity="0.75" /><circle r="4" fill={C.ink} /></G>
      {n > 0 && n < 3 && seq(k).map((i) => <Needle key={i} a={c} b={[c[0] + Math.cos((DIR[i] - 40) * 0.01745) * 74, c[1] + Math.sin((DIR[i] - 40) * 0.01745) * 74]} c={PAINT[i]} w={k > 1 ? 2.5 : 0} />)}
      <Needle a={c} b={[c[0] + m[0] * 74, c[1] + m[1] * 74]} c={k > 3 ? '#6d5546' : PAINT[0]} w={9} on={n === 1 || n === 2} />
      <G at={[265, 246]} on={n === 1 || n === 2}><T t={k === 1 ? 'Points clearly' : k < 4 ? 'Getting vague' : 'Points nowhere much'} z={15} /></G>
      {n === 3 && ['The', 'lamp. Mira', 'rowed', 'it by', 'dawn'].map((t, i) => <G key={t} at={[75 + (i % 3) * 122, 95 + Math.floor(i / 3) * 80]} r={((i * 37) % 24) - 12} d={i * 0.12}><Tag t={t} z={16} /></G>)}
      <G at={[322, 178]} on={n === 3} d={0.8}><T t="?" z={54} c={C.red} w={700} /></G>
    </>
  );
});

const orphan = lesson('Half a postcard', [
  step('like', 'She fixed it at dawn. Who? Fixed what?', 'You found the lower half of a torn postcard. The names were on the upper half.'),
  step('real', 'Small words lean on earlier ones.', 'She, it, they and that all point backwards. Cut above them and the arrows point at nothing.'),
  step('catch', 'Search cannot find it either.', 'Ask about Mira and this piece does not match, because her name is not in it. The answer exists and stays hidden.'),
  step('do', 'Keep the owner with the words.', 'Cut between ideas, overlap the edges, or write the missing names back on.'),
], ({ n }) => {
  const gap = n === 3 ? 0 : 26;
  return (
    <>
      <G at={[200, 92 - gap / 2]} o={n === 0 || n === 2 ? 0.35 : 1}><path d="M-130 -42H130V30L104 38L78 28L52 38L26 28L0 38L-26 28L-52 38L-78 28L-104 38L-130 30z" fill={C.paper} /><T t="Mira Voss rowed out|to the broken lamp." y={-6} z={18} /></G>
      <G at={[200, 172 + gap / 2]}><path d="M-130 -30L-104 -22L-78 -32L-52 -22L-26 -32L0 -22L26 -32L52 -22L78 -32L104 -22L130 -30V42H-130z" fill={C.paper} /><T t="She repaired it by dawn." y={8} z={18} /></G>
      <Arrow a={[94, 170 + gap / 2]} b={[106, 80 - gap / 2]} bend={30} on={n === 1 || n === 3} c={n === 3 ? C.leaf : C.red} dash={n === 1} />
      <Arrow a={[205, 168 + gap / 2]} b={[224, 114 - gap / 2]} bend={20} on={n === 1 || n === 3} c={n === 3 ? C.leaf : C.red} dash={n === 1} d={0.2} />
      <G at={[330, 118]} on={n === 0} d={0.4}><T t="?" z={60} c={C.red} w={700} /></G>
      <G at={[62, 128]} on={n === 2}><Lens /></G><G at={[180, 128]} on={n === 2} d={0.2}><Tag t="Search for: Mira" c={C.gold} z={13} /></G>
      <G at={[318, 238]} on={n === 2} d={0.6}><Tag t="No match" c={C.red} /></G><G at={[336, 238]} on={n === 3} d={0.6}><Tick /></G>
    </>
  );
});

const pin = lesson('A luggage tag on every bag', [
  step('like', 'A black bag alone could be anyone\u2019s.', 'Add a tag with a name and a flight, and it finds its way home.'),
  step('real', 'A model reads the whole document once.', 'For each piece it is asked one thing. Where does this belong, and who is it about?'),
  step('real', 'It writes a short note. The note is glued on.', 'Search then sees the note and the piece together, so the missing names are back.'),
  step('real', 'Far fewer misses.', 'Anthropic measured how often the right piece was missing from the top 20 results. Lower is better.'),
], ({ n }) => (
  <>
    <G at={[180, 150]} on={n === 0}><path d="M-22 -58V-76H22V-58" fill="none" stroke={C.ink} strokeWidth="8" /><B w={170} h={112} c={C.ink} r={12} /></G>
    <G at={[285, 118]} on={n === 0} r={12} d={0.5}><path d="M-60 -2Q-80 -10 -84 -24" fill="none" stroke={C.ember} strokeWidth="3" /><Tag t="Mira Voss|Flight 7" c={C.gold} z={16} /></G>
    <G at={[70, 130]} on={n === 1 || n === 2}><Page w={90} h={130} n={9} hot={5} /></G>
    <G at={[200, 175]} on={n === 1 || n === 2}><Bot look={n === 1 ? [-1, -1] : [1, 0]} /></G>
    <Arrow a={[120, 140]} b={[160, 165]} on={n === 1} flow /><Arrow a={[235, 150]} b={[262, 122]} on={n === 2} flow />
    <G at={[222, 58]} on={n === 1} d={0.4}><Say t="What is this piece about?" z={13} /></G>
    <G at={[312, 134]} on={n === 1 || n === 2}><B w={140} h={56} r={4} /><T t="She repaired it|by dawn." z={15} /></G>
    <G at={[312, 84]} from={[200, 150]} on={n === 2} d={0.4}><B w={140} h={46} c={C.gold} r={4} /><T t="From the harbour log,|Mira Voss and the lamp" z={12} /></G>
    {n === 3 && ([['Plain', 5.7, C.fog], ['Notes', 3.7, C.sky], ['Notes and|word search', 2.9, C.sea], ['And|reranking', 1.9, C.leaf]] as const).map(([t, x, c], i) => <Bar key={t} x={70 + i * 87} y={222} w={56} h={x * 28} c={c} top={`${x}%`} d={i * 0.15} />)}
    {n === 3 && ['Plain', 'Notes', 'Notes and|word search', 'And|reranking'].map((t, i) => <T key={t} t={t} x={70 + i * 87} y={242} z={13} />)}
  </>
));

export const lessonsA = { hero: whole, end: whole, beam, aim, train, freeze, guess, hand, frame, fade, less, slice, size, orphan, pin };
