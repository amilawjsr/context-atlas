# Contributing to Context Atlas

Thank you for helping make **Context Atlas** the sharpest open-source visual reference for RAG, GraphRAG, Agentic Search, and Context Engineering!

## Ways to Contribute

1. **Add a New RAG Technique or Research Paper**:
   - Edit [`src/data/ragData.ts`](src/data/ragData.ts) to add entries to `RAG_TAXONOMY` or `RESEARCH_PAPERS`.
   - Include honest **fatal weaknesses**, real benchmarks/citations, and concise execution flows.
2. **Enhance or Add an Interactive Visual Lab**:
   - Create a self-contained visual lab inside `src/components/labs/`.
   - Prioritize **interactive visual intuition over walls of text**. Every concept should be manipulable with sliders, toggles, or animated diagrams.
   - Ensure generous typography, WCAG AAA readability in both Light & Dark modes, and responsive mobile layouts.
3. **Fix Bugs or Improve Accessibility**:
   - Open an issue or PR with a brief description and screenshot.

## Pull Request Checklist

- [ ] `npm run build` passes with zero TypeScript or Vite errors.
- [ ] Tested on both desktop and mobile viewports.
- [ ] Tested in both Light and Dark themes, and with the `A+` large-text mode enabled.
- [ ] Claims and research benchmarks cite primary papers or verifiable engineering reports.
