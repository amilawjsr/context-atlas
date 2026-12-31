# Contributing to Context Atlas

Thank you for helping. The rule is simple: **if a picture can say it, do not write it.**

## Add a technique or a paper

1. Papers go in [`src/data/papers.ts`](src/data/papers.ts). Check the title, first author and year against the source.
2. Techniques go in [`src/data/atlas.ts`](src/data/atlas.ts). Give each one an honest `good` and an honest `breaks`.
3. The flow is a short script such as `q>w,v | w,v>f | f>k`. Letters are named in `nodes`. The map draws and animates it for you.

## Add or change a picture

1. Words live in [`src/data/journey.ts`](src/data/journey.ts). One short sentence for each beat.
2. The matching scene lives in `src/scenes`. A scene says where particles, labels, lines and the spark go.
3. Use `f.tall` to lay the scene out for phones.

## Add or change a close-up

1. The "Look closer" lessons live in `src/lessons`. Each has three to five steps and one small drawing function.
2. Start with something from daily life, then what really happens, then the catch.
3. Draw with the pieces in `kit.tsx`. Keep them on stage between steps, so they glide instead of jumping.

## Before you open a pull request

- [ ] `npm run build` passes
- [ ] `node scripts/pr-audit.mjs` passes
- [ ] Checked at 1440 px and 390 px wide, with no overlaps and no sideways scroll
- [ ] Checked with reduced motion turned on
- [ ] Claims point to a primary source
