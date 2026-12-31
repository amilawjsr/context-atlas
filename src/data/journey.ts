export interface BeatCopy {
  id: string;
  /** One sentence, or one per choice. */
  say: string | string[];
  /** Names the real technique once the picture has explained it. */
  term?: string | string[];
  /** How it works underneath, for people who want one level more. */
  deep?: string;
  /** Paper id in papers.ts */
  paper?: string;
  choices?: string[];
}

export interface Chapter {
  id: string;
  title: string;
  beats: BeatCopy[];
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'light',
    title: 'The light',
    beats: [
      { id: 'hero', say: 'How machines find the right page.' },
      { id: 'beam', say: 'An AI can only think about what its light touches.' },
      { id: 'aim', say: 'So one skill matters most. Aim the light.', term: 'Context engineering' },
    ],
  },
  {
    id: 'frozen',
    title: 'A frozen mind',
    beats: [
      { id: 'train', say: 'Training presses a library into one mind.', deep: 'Text is squeezed into billions of numbers called weights. No page is stored whole, only patterns.', paper: 'attention' },
      { id: 'freeze', say: 'Then it freezes. The world does not.', term: 'Knowledge cutoff' },
      { id: 'guess', say: 'Ask about last night and it guesses.', term: 'Hallucination', deep: 'A model predicts likely words. When it has no fact, a likely guess still sounds sure.' },
      { id: 'hand', say: 'So hand it the page.', term: 'Retrieval-augmented generation, or RAG', deep: 'Three moves. Retrieve pages, add them to the prompt, generate from them. The weights never change.', paper: 'rag' },
    ],
  },
  {
    id: 'window',
    title: 'One small window',
    beats: [
      { id: 'frame', say: 'Everything it reads must fit in one window.', term: 'Context window', deep: 'Measured in tokens, about three quarters of an English word each. Rules, tools, history and pages all share it.' },
      { id: 'fade', say: ['A few pages stay bright.', 'Add more, and the middle starts to fade.', 'Fill it, and the answer sinks in the middle.'], term: 'Lost in the middle', choices: ['3 pages', '30 pages', '300 pages'], deep: 'Models tend to use the start and end of a long input better than its middle. The effect varies by model and task.', paper: 'middle' },
      { id: 'less', say: 'So a few right pages beat a flood.', deep: 'Look-alike pages hurt more than random ones, because they compete for attention.', paper: 'rot' },
    ],
  },
  {
    id: 'cut',
    title: 'Cut the book',
    beats: [
      { id: 'slice', say: 'A book is too big to hand over. So cut it.', term: 'Chunking' },
      { id: 'size', say: ['Too small, and no piece means anything.', 'One whole thought per piece.', 'Too big, and the answer drowns.'], choices: ['Tiny', 'Just right', 'Huge'], deep: 'One vector must stand for the whole piece. Mix five topics and it points at none of them.' },
      { id: 'orphan', say: 'A bad cut leaves words with no owner.', deep: 'She, it, they and the company all lose their meaning when the sentence before is cut away.' },
      { id: 'pin', say: 'So pin the context back on.', term: 'Contextual retrieval', deep: 'A model writes a short note for each piece before indexing. Anthropic measured 49% fewer failed retrievals with notes plus keyword search, and 67% with reranking too.', paper: 'contextual' },
    ],
  },
  {
    id: 'place',
    title: 'Meaning has a place',
    beats: [
      { id: 'numbers', say: 'Turn each piece into a point in space.', term: 'Embedding', deep: 'A model maps text to a list of numbers, often around a thousand long. This picture shows three of them.', paper: 'word2vec' },
      { id: 'near', say: 'Things that mean the same land close together.', term: 'Vector space', deep: 'It learned this by reading. Words used in the same company end up in the same place.' },
      { id: 'drop', say: 'Drop a question in. Its neighbours are the answer.', term: 'Semantic search', choices: ['Who fixed the light?', 'When is the ferry?', 'Is there fresh bread?'], deep: 'Closeness is the angle between two arrows. cosine = (q x d) / (|q| |d|). Same direction scores 1.', paper: 'dpr' },
      { id: 'close', say: 'But close is not the same as correct.', deep: 'Opposite sentences share almost every word and topic, so they can sit side by side. Nearness measures topic, not truth.' },
    ],
  },
  {
    id: 'fast',
    title: 'Find it fast',
    beats: [
      { id: 'brute', say: 'Checking every point works. It is just slow.', term: 'Exact search', deep: 'Double the pages and you double the work. At a billion pages that is a billion comparisons per question.' },
      { id: 'layers', say: 'So build roads. A few long ones, many short ones.', term: 'HNSW index', deep: 'Each point links to near neighbours. A small random few also appear on the upper layers, with longer links.', paper: 'hnsw' },
      { id: 'hop', say: 'Start high, jump far, then drop closer.', deep: 'At each stop, move to whichever neighbour is nearest the question. Stop when none is nearer. It can miss, which is why it is called approximate.', paper: 'hnsw' },
      { id: 'filter', say: ['Every point keeps its facts.', 'So you can ask for only this year.', 'Or only what this person may see.'], term: 'Vector database', choices: ['Everything', 'Only 2026', 'Only yours'], deep: 'A vector database is points, roads, and attached facts such as date, source and access. Permission belongs here, before the model sees anything.', paper: 'faiss' },
    ],
  },
  {
    id: 'two',
    title: 'Two kinds of search',
    beats: [
      { id: 'blur', say: 'Meaning is blurry on exact names.', deep: 'To an embedding, KP-7 and KP-1 are nearly the same thing. A small parts code carries little meaning.', paper: 'limit' },
      { id: 'exact', say: ['Word search hits exact names dead on.', 'But it is blind when the words differ.'], term: 'Keyword search, BM25', choices: ['KP-7', 'fixed the light'], deep: 'A list from each word to its pages, like the index of a book. Rare words count more. Repeats count less each time.', paper: 'bm25' },
      { id: 'fuse', say: 'Run both. Let the two rankings vote.', term: 'Hybrid search', deep: 'Reciprocal rank fusion. Each list gives a page 1 / (60 + rank). Add them up. Pages both lists like rise to the top.', paper: 'rrf' },
    ],
  },
  {
    id: 'twice',
    title: 'Look twice',
    beats: [
      { id: 'net', say: 'First, a wide net. Quick and rough.', term: 'Recall', deep: 'Grab 50 or 100 candidates. The only job here is not to miss the right page.' },
      { id: 'side', say: 'Then read each one beside the question.', term: 'Reranking', deep: 'A cross-encoder reads question and page together, word against word. Slower, far sharper. It can only reorder what the net caught.', paper: 'rerank' },
      { id: 'keep', say: 'Keep the best few. Let the rest go.', term: 'Precision' },
      { id: 'ask', say: 'Or ask a better question in the first place.', term: 'Query rewriting', deep: 'Split it, widen it, or draft a pretend answer and search near that. The pretend answer can be wrong and still land in the right place.', paper: 'hyde' },
    ],
  },
  {
    id: 'graph',
    title: 'Between the pages',
    beats: [
      { id: 'gap', say: 'Some answers are not on any single page.', term: 'Multi-hop question' },
      { id: 'link', say: 'So pull out the things, and how they connect.', term: 'Knowledge graph', deep: 'A model reads each page and writes small facts. Thing, link, thing. The same name on two pages becomes one node.' },
      { id: 'walk', say: ['Find the lamp.', 'Step to who fixed it.', 'Step again, to who taught her.'], choices: ['Start', '1 step', '2 steps'], deep: 'HippoRAG lets the signal spread along every link at once, like ripples, and keeps the pages where it pools.', paper: 'hippo2' },
      { id: 'step', say: 'A table searches again for every step. A graph just steps.', term: 'Graph database', deep: 'Native graph stores keep direct pointers from node to node, so one hop costs the same however big the database grows.' },
      { id: 'door', say: 'Meaning finds the door. Links walk the rest.', term: 'Vector plus graph', deep: 'Search by meaning to pick starting nodes, then follow their links. One question, two indexes.', paper: 'lightrag' },
    ],
  },
  {
    id: 'whole',
    title: 'See the whole shore',
    beats: [
      { id: 'forest', say: 'What are all these stories about?', term: 'Global question', deep: 'No page says it. Searching for the nearest pages cannot answer a question about all of them.' },
      { id: 'towns', say: 'First, find the neighbourhoods.', term: 'Community detection', deep: 'The Leiden method groups nodes that link to each other more than to the rest.' },
      { id: 'climb', say: 'Sum up each one. Then sum up the sums.', term: 'GraphRAG', deep: 'Summaries are written ahead of time. At question time each one gives a partial answer, and those are merged.', paper: 'graphrag' },
      { id: 'price', say: 'Powerful, and costly. Save it for big questions.', deep: 'A model must read every page to build the graph, and changes mean updates. For a simple lookup, plain search is cheaper and often as good.' },
    ],
  },
  {
    id: 'steer',
    title: 'Let it steer',
    beats: [
      { id: 'rail', say: 'So far, every question rode the same rails.', term: 'Pipeline' },
      { id: 'tools', say: 'Now give the model the tools, and let it steer.', term: 'Agentic search', deep: 'A loop. Think, act, look at the result, think again. The model picks the next search from what it just learned.', paper: 'react' },
      { id: 'loop', say: ['An easy one takes one look.', 'A hard one takes a few, with a wrong turn.'], choices: ['Easy question', 'Hard question'], deep: 'Each step costs time and money, and each step can go wrong. Set a limit on steps.', paper: 'arag' },
      { id: 'judge', say: 'Check the evidence before speaking.', term: 'Corrective RAG', deep: 'A small judge grades each page. Good ones pass. If they are all weak, search somewhere else.', paper: 'crag' },
    ],
  },
  {
    id: 'tend',
    title: 'Tend the light',
    beats: [
      { id: 'clutter', say: 'Long work fills the window with leftovers.', term: 'Context rot', paper: 'rot' },
      { id: 'moves', say: ['Write it down outside. Read it back later.', 'Pick only what this step needs.', 'Shrink the long story to its point.', 'Send a helper with a window of its own.'], term: ['Memory', 'Selection', 'Compaction', 'Sub-agents'], choices: ['Write', 'Pick', 'Shrink', 'Split'], deep: 'Four moves cover most of context engineering. All of them protect the same scarce thing, which is attention.', paper: 'cesurvey' },
      { id: 'clear', say: 'The right things, at the right time. Nothing else.', term: 'Context engineering', paper: 'anthropicce' },
    ],
  },
  {
    id: 'rewind',
    title: 'Rewind a mistake',
    beats: [
      { id: 'wrong', say: 'A wrong answer. Which link broke?' },
      { id: 'back', say: 'Do not blame the model. Walk it backwards.', term: 'Tracing', deep: 'Look at each stage and ask one thing. Was the right page here? The first no, reading from the start, is your bug.', paper: 'seven' },
      { id: 'found', say: 'There. A cut threw away her name.' },
      { id: 'heal', say: 'Fix the first break and the rest heals.', deep: 'Errors only travel forward. A better model at the end cannot restore what an early stage dropped.' },
    ],
  },
  {
    id: 'day',
    title: 'Daylight',
    beats: [
      { id: 'answer', say: 'One question. The right page. A true answer.', term: 'Grounded, with a source' },
      { id: 'end', say: 'Now you can see the whole coast.' },
    ],
  },
];

export interface FlatBeat extends BeatCopy {
  chapter: Chapter;
  chapterIndex: number;
  first: boolean;
  index: number;
}

export const BEATS: FlatBeat[] = CHAPTERS.flatMap((chapter, chapterIndex) => chapter.beats.map((b, i) => ({ ...b, chapter, chapterIndex, first: i === 0, index: 0 }))).map((b, index) => ({ ...b, index }));

export const pick = (x: string | string[] | undefined, v: number) => (Array.isArray(x) ? x[Math.min(v, x.length - 1)] : x);
