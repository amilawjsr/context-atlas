export interface Myth {
  id: string;
  claim: string;
  /** What is really going on. */
  truth: string;
  isTrue: boolean;
  paper?: string;
  /** Journey beat that shows the full story. */
  see?: string;
}

export const MYTHS: Myth[] = [
  { id: 'huge', claim: 'Windows are huge now, so search is dead.', truth: 'It all fits. But the middle fades, and you pay for every page, every time.', isTrue: false, paper: 'middle', see: 'fade' },
  { id: 'cure', claim: 'RAG stops an AI from making things up.', truth: 'It lowers the odds. Hand it the wrong page and it will be wrong with a source.', isTrue: false, paper: 'seven', see: 'judge' },
  { id: 'old', claim: 'A formula from the 1990s can beat modern AI search.', truth: 'Yes. On a simple test called LIMIT, BM25 came close to perfect while top embedding models failed.', isTrue: true, paper: 'limit', see: 'exact' },
  { id: 'more', claim: 'More pages means a better answer.', truth: 'Past a point, extra pages are noise. Look-alikes hurt the most.', isTrue: false, paper: 'rot', see: 'less' },
  { id: 'similar', claim: 'The closest match is the right match.', truth: 'Closest means same topic. The opposite answer can sit right beside it.', isTrue: false, see: 'close' },
  { id: 'order', claim: 'Shuffle the same pages and the answer can change.', truth: 'Yes. The page at the edge gets read. The same page in the middle gets missed.', isTrue: true, paper: 'middle', see: 'fade' },
  { id: 'graphs', claim: 'A graph always beats plain search.', truth: 'For a simple lookup, you built a city to cross the street.', isTrue: false, paper: 'hippo2', see: 'price' },
  { id: 'agents', claim: 'Agents replaced retrieval.', truth: 'Open one up. The tools in its hands are retrieval.', isTrue: false, paper: 'arag', see: 'tools' },
  { id: 'tune', claim: 'To teach a model new facts, retrain it.', truth: 'Training shapes habits. Facts change daily, so keep them on a page you can edit.', isTrue: false, paper: 'rag', see: 'hand' },
];
