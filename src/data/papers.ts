export interface Paper {
  id: string;
  short: string;
  title: string;
  who: string;
  year: number;
  /** What it changed, in one breath. */
  gist: string;
  url: string;
}

const ax = (id: string) => `https://arxiv.org/abs/${id}`;

export const PAPERS: Paper[] = [
  { id: 'attention', short: 'Attention', title: 'Attention Is All You Need', who: 'Vaswani et al.', year: 2017, gist: 'Every word can look at every other word. The engine inside today\u2019s models.', url: ax('1706.03762') },
  { id: 'rag', short: 'RAG', title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', who: 'Lewis et al.', year: 2020, gist: 'Gave the idea its name. Pair a model with a library it can look things up in.', url: ax('2005.11401') },
  { id: 'middle', short: 'Lost in the Middle', title: 'Lost in the Middle: How Language Models Use Long Contexts', who: 'Liu et al.', year: 2023, gist: 'Facts at the start and end get used. Facts in the middle get missed.', url: ax('2307.03172') },
  { id: 'rot', short: 'Context Rot', title: 'Context Rot: How Increasing Input Tokens Impacts LLM Performance', who: 'Hong, Troynikov, Huber (Chroma)', year: 2025, gist: 'Tested 18 models. Longer input made results less reliable, even on simple tasks.', url: 'https://research.trychroma.com/context-rot' },
  { id: 'ruler', short: 'RULER', title: 'RULER: What\u2019s the Real Context Size of Your Long-Context Language Models?', who: 'Hsieh et al.', year: 2024, gist: 'The window a model claims and the window it can use well are different sizes.', url: ax('2404.06654') },
  { id: 'contextual', short: 'Contextual Retrieval', title: 'Introducing Contextual Retrieval', who: 'Anthropic', year: 2024, gist: 'Pin a short note on each piece before indexing, and far fewer pages go missing.', url: 'https://www.anthropic.com/news/contextual-retrieval' },
  { id: 'late', short: 'Late Chunking', title: 'Late Chunking: Contextual Chunk Embeddings Using Long-Context Embedding Models', who: 'G\u00fcnther et al.', year: 2024, gist: 'Read the whole document first, cut second. Each piece remembers its surroundings.', url: ax('2409.04701') },
  { id: 'raptor', short: 'RAPTOR', title: 'RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval', who: 'Sarthi et al.', year: 2024, gist: 'Build a tree of summaries, then search every level of it.', url: ax('2401.18059') },
  { id: 'word2vec', short: 'word2vec', title: 'Efficient Estimation of Word Representations in Vector Space', who: 'Mikolov et al.', year: 2013, gist: 'Showed that meaning can live in a direction.', url: ax('1301.3781') },
  { id: 'dpr', short: 'DPR', title: 'Dense Passage Retrieval for Open-Domain Question Answering', who: 'Karpukhin et al.', year: 2020, gist: 'Trained search by meaning to beat search by words on open questions.', url: ax('2004.04906') },
  { id: 'colbert', short: 'ColBERT', title: 'ColBERT: Efficient and Effective Passage Search via Contextualized Late Interaction over BERT', who: 'Khattab, Zaharia', year: 2020, gist: 'Keep one point per word, not one per page, and match them all.', url: ax('2004.12832') },
  { id: 'colpali', short: 'ColPali', title: 'ColPali: Efficient Document Retrieval with Vision Language Models', who: 'Faysse et al.', year: 2024, gist: 'Search pages as pictures. Tables and charts survive.', url: ax('2407.01449') },
  { id: 'limit', short: 'LIMIT', title: 'On the Theoretical Limitations of Embedding-Based Retrieval', who: 'Weller et al.', year: 2025, gist: 'One point per page cannot express every possible answer set. It is a limit, not a bug.', url: ax('2508.21038') },
  { id: 'hnsw', short: 'HNSW', title: 'Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs', who: 'Malkov, Yashunin', year: 2016, gist: 'Highways, roads and streets for points in space.', url: ax('1603.09320') },
  { id: 'faiss', short: 'FAISS', title: 'Billion-scale similarity search with GPUs', who: 'Johnson, Douze, J\u00e9gou', year: 2017, gist: 'Made search over a billion points practical.', url: ax('1702.08734') },
  { id: 'bm25', short: 'BM25', title: 'The Probabilistic Relevance Framework: BM25 and Beyond', who: 'Robertson, Zaragoza', year: 2009, gist: 'The keyword formula from the 1990s that still refuses to retire.', url: 'https://doi.org/10.1561/1500000019' },
  { id: 'rrf', short: 'RRF', title: 'Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods', who: 'Cormack, Clarke, B\u00fcttcher', year: 2009, gist: 'Merge rankings by position alone. Two lines of code.', url: 'https://doi.org/10.1145/1571941.1572114' },
  { id: 'rerank', short: 'BERT Rerank', title: 'Passage Re-ranking with BERT', who: 'Nogueira, Cho', year: 2019, gist: 'Read question and page together, and ranking gets much sharper.', url: ax('1901.04085') },
  { id: 'hyde', short: 'HyDE paper', title: 'Precise Zero-Shot Dense Retrieval without Relevance Labels', who: 'Gao et al.', year: 2022, gist: 'Write a pretend answer, then search for real pages near it.', url: ax('2212.10496') },
  { id: 'stepback', short: 'Step-Back paper', title: 'Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models', who: 'Zheng et al.', year: 2023, gist: 'Ask the bigger question first.', url: ax('2310.06117') },
  { id: 'graphrag', short: 'GraphRAG', title: 'From Local to Global: A Graph RAG Approach to Query-Focused Summarization', who: 'Edge et al. (Microsoft)', year: 2024, gist: 'Answer questions about a whole library through a graph and its neighbourhoods.', url: ax('2404.16130') },
  { id: 'hippo', short: 'HippoRAG', title: 'HippoRAG: Neurobiologically Inspired Long-Term Memory for Large Language Models', who: 'Guti\u00e9rrez et al.', year: 2024, gist: 'Let the question ripple through a graph, the way one memory wakes another.', url: ax('2405.14831') },
  { id: 'hippo2', short: 'HippoRAG 2', title: 'From RAG to Memory: Non-Parametric Continual Learning for Large Language Models', who: 'Guti\u00e9rrez et al.', year: 2025, gist: 'Graph memory that no longer loses to plain search on simple facts.', url: ax('2502.14802') },
  { id: 'lightrag', short: 'LightRAG', title: 'LightRAG: Simple and Fast Retrieval-Augmented Generation', who: 'Guo et al.', year: 2024, gist: 'Search details and themes together, and add new pages without a rebuild.', url: ax('2410.05779') },
  { id: 'pathrag', short: 'PathRAG', title: 'PathRAG: Pruning Graph-based Retrieval Augmented Generation with Relational Paths', who: 'Chen et al.', year: 2025, gist: 'Hand over the paths that matter, not the whole neighbourhood.', url: ax('2502.14902') },
  { id: 'react', short: 'ReAct', title: 'ReAct: Synergizing Reasoning and Acting in Language Models', who: 'Yao et al.', year: 2022, gist: 'Think, act, look, repeat. The heartbeat of agents.', url: ax('2210.03629') },
  { id: 'flare', short: 'FLARE', title: 'Active Retrieval Augmented Generation', who: 'Jiang et al.', year: 2023, gist: 'Stop mid-sentence when unsure, and go look it up.', url: ax('2305.06983') },
  { id: 'selfrag', short: 'Self-RAG', title: 'Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection', who: 'Asai et al.', year: 2023, gist: 'A model trained to ask itself whether it needs to look, and whether the page backs it up.', url: ax('2310.11511') },
  { id: 'crag', short: 'CRAG', title: 'Corrective Retrieval Augmented Generation', who: 'Yan et al.', year: 2024, gist: 'Grade the pages. If they are poor, search again elsewhere.', url: ax('2401.15884') },
  { id: 'adaptive', short: 'Adaptive-RAG', title: 'Adaptive-RAG: Learning to Adapt Retrieval-Augmented Large Language Models through Question Complexity', who: 'Jeong et al.', year: 2024, gist: 'Easy questions take the short road, hard ones the long road.', url: ax('2403.14403') },
  { id: 'spec', short: 'Speculative RAG', title: 'Speculative RAG: Enhancing Retrieval Augmented Generation through Drafting', who: 'Wang et al.', year: 2024, gist: 'A small model drafts several answers, a large one picks.', url: ax('2407.08223') },
  { id: 'graphr1', short: 'Graph-R1', title: 'Graph-R1: Towards Agentic GraphRAG Framework via End-to-end Reinforcement Learning', who: 'Luo et al.', year: 2025, gist: 'An agent that learns, by practice, how to walk a graph.', url: ax('2507.21892') },
  { id: 'arag', short: 'A-RAG', title: 'A-RAG: Scaling Agentic Retrieval-Augmented Generation via Hierarchical Retrieval Interfaces', who: 'Du et al.', year: 2026, gist: 'Give the model three tools, word search, meaning search and read, then step aside.', url: ax('2602.03442') },
  { id: 'agsurvey', short: 'Agentic RAG Survey', title: 'Agentic Retrieval-Augmented Generation: A Survey on Agentic RAG', who: 'Singh et al.', year: 2025, gist: 'A field map of retrieval that steers itself.', url: ax('2501.09136') },
  { id: 'cag', short: 'CAG', title: 'Don\u2019t Do RAG: When Cache-Augmented Generation is All You Need for Knowledge Tasks', who: 'Chan et al.', year: 2024, gist: 'If the whole library is small, just load it once and keep it warm.', url: ax('2412.15605') },
  { id: 'memgpt', short: 'MemGPT', title: 'MemGPT: Towards LLMs as Operating Systems', who: 'Packer et al.', year: 2023, gist: 'Treat the window like fast memory and page things in and out.', url: ax('2310.08560') },
  { id: 'ace', short: 'ACE', title: 'Agentic Context Engineering: Evolving Contexts for Self-Improving Language Models', who: 'Zhang et al.', year: 2025, gist: 'Let the working notes improve themselves, one small edit at a time.', url: ax('2510.04618') },
  { id: 'cesurvey', short: 'Context Survey', title: 'A Survey of Context Engineering for Large Language Models', who: 'Mei et al.', year: 2025, gist: 'The whole craft of filling the window, in one survey.', url: ax('2507.13334') },
  { id: 'anthropicce', short: 'Effective Context', title: 'Effective context engineering for AI agents', who: 'Anthropic', year: 2025, gist: 'Find the smallest set of high-signal tokens that gets the job done.', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
  { id: 'seven', short: 'Seven Failures', title: 'Seven Failure Points When Engineering a Retrieval Augmented Generation System', who: 'Barnett et al.', year: 2024, gist: 'Seven places where real systems break, taken from real projects.', url: ax('2401.05856') },
];

export const paper = (id?: string) => PAPERS.find((p) => p.id === id);
