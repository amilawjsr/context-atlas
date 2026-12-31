# Context Atlas

**See how machines find the right page.** RAG, vector search, hybrid search, GraphRAG, agents and context engineering, explained with moving pictures and very few words.

Live site: **[amilawjsr.github.io/context-atlas](https://amilawjsr.github.io/context-atlas/)**

## What is inside

- **Journey.** One question, one spark of light, 14 chapters. It starts with a single idea (an AI can only think about what its light touches) and builds up to agents and context engineering. Scroll, swipe, use the arrow keys, or press play.
- **Look closer.** A small button on every page opens a paper theatre. An everyday picture first, then how it really works, with sliders to try and the catch to watch for.
- **Myths.** Nine claims. You vote, then the picture answers.
- **Map.** Every idea, technique and paper on one sea chart, with the links between them. Each technique opens a small animated flow, where it shines and where it breaks.

The background music is "Steadfast Horizon" by Amila Wijesooriya, made with ACE Music. It starts softly after the first tap. The speaker button at the top changes the volume or turns it off.

## How it is built

- React 19, TypeScript and Vite
- three.js with custom shaders for the particle world
- d3 zoom and contours for the map
- motion for interface transitions

| Folder | What it holds |
| --- | --- |
| `src/data` | All words: chapters, myths, map places, papers |
| `src/scenes` | One small function per picture |
| `src/lessons` | The paper close-ups, one small drawing function per idea |
| `src/engine` | The particle renderer and the background music |
| `src/map` | The sea chart and the animated flows |
| `src/components` | Pages and controls |

The vector search scene runs a real greedy search over a real 1,200 point graph. The number of points it checks is counted, not made up. Bars marked "not to scale" show direction only.

## Run it

```bash
npm install
npm run dev
```

## Contribute

Pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Repository and donation links live in [src/data/links.ts](src/data/links.ts).

## License

MIT
