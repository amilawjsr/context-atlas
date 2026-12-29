# Context Atlas

**An interactive, first-principles visual field guide to RAG, GraphRAG, Agentic Search, and Context Engineering.**

Live site: **[https://amilawjsr.github.io/context-atlas/](https://amilawjsr.github.io/context-atlas/)**

---

## What's Inside (10 Interactive Visual Labs)

1. **7-Stage RAG Pipeline & Compounding Failure Cascade** — Manipulate per-stage reliability sliders and watch multiplicative signal decay ($P = \prod p_i$), noise injection, and Barnett et al.'s 7 failure points in real time.
2. **Chunking & Parsing Lab** — Live document splitter comparing Fixed, Recursive, Semantic (cosine drop-off), Parent-Child, Contextual Retrieval (Anthropic), and Late Chunking (Jina) on real prose + pronouns + Markdown tables.
3. **Embedding Latent Space, Anisotropy & Domain Shift** — Interactive HTML5 Canvas visualizing isotropic ideals vs. real anisotropic cones, out-of-domain drift, Dense vs. BM25 vs. Hybrid RRF vs. ColBERT MaxSim, and ANN/quantization RAM/recall tradeoffs.
4. **GraphRAG Deep Dive & Brutal Failure Modes** — Compare Flat Vector RAG, Microsoft GraphRAG (Leiden), HippoRAG 2 (Dual-Node PPR), and LightRAG—and inject Entity Resolution splits, Supernode $O(d^2)$ explosions, Text-to-Cypher schema drift, and Graph DB scaling limits.
5. **Context Windows, Lost in the Middle & Context Rot** — Interactive attention recall simulator modeled on Liu et al. (2023), NVIDIA RULER (2024), and Chroma Context Rot (2025).
6. **Agentic Search & Self-Corrective RAG Simulator** — Step-by-step replay of Static RAG vs. CRAG vs. Agentic Search (A-RAG / Grep + AST + Hybrid) on real multi-hop, codebase, and policy-conflict queries.
7. **Complete 23-Technique RAG Taxonomy Map** — Filterable scatter constellation of 23 RAG techniques across 6 families with execution flows, costs, latency, fatal flaws, and papers.
8. **SLMs in the RAG Stack & 6 Hardest Production Dependencies** — Interactive SLM vs. Mid vs. Frontier pipeline budgeter plus deep architectural blueprints for Document ACLs, CDC freshness & HNSW tombstones, dirty multimodal PDFs, p99 latency waterfalls, eval drift, and indirect prompt injection.
9. **Honest Capabilities Matrix & Architecture Decision Engine** — Clear CAN / FRAGILE / CANNOT boundaries plus an interactive stack recommender.
10. **Landmark Research Paper Atlas (2020–2026)** — Filterable literature guide linking straight to primary papers and technical reports.

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on adding new papers, techniques, or interactive visual labs via Pull Request.

## License

MIT
