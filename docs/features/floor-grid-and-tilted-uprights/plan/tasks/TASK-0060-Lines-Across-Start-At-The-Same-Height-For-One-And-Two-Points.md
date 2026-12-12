---
type: "[[task]]"
id: TASK-0060
title: "Lines across start at the same height for one and two vanishing points"
status: done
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
- [x] The step is `min(12 / count, 1)`; tests check 24, 96, 12 and 4 lines.
- [x] A test shows one point and two points on the same level horizon in the same panel get identical lines across.
- [x] Values and tests that only served the old step are gone.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A rendering is looked at; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: a rendering from the built code shows the first line across a third of the way up in both the one-point and the two-point panel. Build 1.1.5 (versionCode 64) was made with `npm run build:plugin` and installed with `npm run install:device`; the md5 on the device (`cc8eac4d38f2e731483dbe4bf0b1cf7e`) matches the build.
- [x] [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], [[RISK-0002-Line-Insert-Speed]] and the change note say what the build now does.

## Outcome
The first line across now sits a third of the way from the panel's far edge to the horizon at 24 lines, for one point and for two. `acrossStep(count)` in `src/grid.ts` returns `min(ACROSS_STEP_LINES / count, 1)` with `ACROSS_STEP_LINES = 12`.

- Removed from `src/grid.ts`: the tile and its constants `LINES_PER_TILE`, `MIN_TILES_ACROSS` and `MIN_TILE_PX`; the viewing distance; the centre of view between two points; and the `vertical` option, which only moved that centre. `FloorGridAcross` no longer has `f` or `tile`. `src/guides.ts` no longer passes the vertical point to the grid.
- Kept: `horizon.c`, now the point on the horizon nearest the panel's centre. The lines need some point on the horizon, and which one does not change them.
- Tests: `__tests__/grid.test.ts` checks the step at 24, 96, 12 and 4 lines, and checks that one point and two points on the horizon y = 380 in the panel (140, 80)-(1580, 900) give identical lines at 4, 24 and 96 lines. The tests of the tile and viewing distance are gone. Two numbers in pinned tests changed: in the 1440 x 820 panel, the last of the 9 lines for one point is at y = 395 (was 387), and two points at (-300, 250) and (1900, 250) now give 10 lines (were 8).
- `npm test`: 464 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` are clean.
- The "Floor grid" text in `src/plan.ts` and the README still read true: a higher number of lines still puts the lines closer together. Neither was changed.
- Build 1.1.5 (versionCode 64) is installed in `MyStyle`; the md5 on the device is `cc8eac4d38f2e731483dbe4bf0b1cf7e`, the same as the build. Edwin has not tried it yet; that is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]. The linked test is [[TST-0001-Geometry-Unit-Tests]], as for TASK-0059.
- Lines on a full 1920 x 2560 page, counted and not timed (grid off, then on): one point in the middle, 24 lines 57 and 74, 96 lines 221 and 251; two points on the page, 24 lines 89 and 106, 96 lines 345 and 375; two points off the page, 24 lines 85 and 102, 96 lines 335 and 365. The grid adds 17 lines at 24 lines and 30 at 96. The numbers are in [[RISK-0002-Line-Insert-Speed]].
