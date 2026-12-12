---
type: "[[task]]"
id: TASK-0060
title: "Lines across start at the same height for one and two vanishing points"
status: doing
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, on build 1.1.4: \"why does the floor horizontal lines start higher on the two point?\"", "Cockpit card 2badf70328be, answered 2026-12-12 (Decision record on TASK-0056): \"Same height for both\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Lines across start at the same height for one and two vanishing points

In build 1.1.4 the first line across the floor sits about half way from the panel's edge to the horizon with two vanishing points, and about a third of the way with one. After this task it sits at the same height for both, set only by "Number of lines".

> [!quote] Edwin, 2026-12-12, on build 1.1.4
> why does the floor horizontal lines start higher on the two point?

## Why they differed
Line `j` across is at page distance `m / (1 + j * r)` from the horizon ([[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]). Build 1.1.4 works the step `r` out from a tile a quarter of the panel wide and the viewing distance. One point assumes a viewing distance as long as the panel's diagonal. Two points fix the viewing distance themselves, and it is usually shorter, so `r` is larger and the first line lands higher.

## What Edwin decided (cockpit card 2badf70328be)
"Same height for both": the first line sits about a third of the way to the horizon at 24 lines, set only by "Number of lines". This is still true perspective. With lines across only, the size of one floor step is a free choice.

## What changes
- In `src/grid.ts` the step is `r = Math.min(ACROSS_STEP_LINES / count, 1)` with `ACROSS_STEP_LINES = 12`. At 24 lines `r` is 0.5, so the first gap is a third of the floor height `m`. At 96 lines it is a ninth. At 12 lines or fewer it is half, the limit build 1.1.4 already has.
- The step no longer depends on the vanishing points' positions, the panel's shape or a viewing distance. One point, two points, and two points with a vertical point give the same lines across when their horizon and panel are the same.
- The positions `m / (1 + j * r)`, the 8 px stop, the horizon's direction, the floor side and the ceiling fallback stay as they are.
- Values that only fed the old step (the tile, the viewing distance, the centre of view between two points) are removed from `src/grid.ts` with their tests, unless something else still uses them.

## Definition of Done
- [ ] The step is `min(12 / count, 1)`; tests check 24, 96, 12 and 4 lines.
- [ ] A test shows one point and two points on the same level horizon in the same panel get identical lines across.
- [ ] Values and tests that only served the old step are gone.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [ ] A rendering is looked at; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version.
- [ ] [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], [[RISK-0002-Line-Insert-Speed]] and the change note say what the build now does.
