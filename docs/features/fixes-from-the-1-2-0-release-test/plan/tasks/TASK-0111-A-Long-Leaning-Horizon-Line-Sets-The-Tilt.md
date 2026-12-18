---
type: "[[task]]"
id: TASK-0111
title: "A long leaning horizon line with one line across it sets the horizon tilt"
status: done
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\"", "Edwin, 2026-12-18, cockpit card 54e942c19747: \"Build it in 1.3.0\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
---

# A long leaning horizon line with one line across it sets the horizon tilt

Fixes [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]]. A horizon drawn all the way across the panel, with one line crossing it, gives a level horizon today, whatever its lean. After this task its lean tilts the horizon, the fan, the floor grid and the vertical lines, as a small cross does.

Edwin said on 2026-12-15 "Do not change the cross rule, mark for future". On 2026-12-18 he asked to include the open issues in 1.3.0, and then answered "Build it in 1.3.0" to the rule below, the one suggested in ISS-0004 (FEAT-0013 open question 4).

## The rule
- Two lines that cross within both their lengths, at roughly right angles (within 20 degrees of square), count as a "+" at any length. The flatter one sets the tilt.
- It applies only when exactly two lines are left after boxes and small crosses. A horizon with two or more lines across it still reads as two points.
- Small crosses keep the 250 px limit (`X_MAX_LINE_LENGTH` in `src/marks.ts`).
- Two lines meeting at a sharp angle, such as two road edges, still give no tilt.

## Definition of Done
- [x] `readMarks` in `src/marks.ts` applies the rule after boxes and small crosses.
- [x] `__tests__/marks.test.ts`: Edwin's case from 2026-12-15 (a 285 px bar leaning -5 degrees through a 238 px upright bar) gives one point and a tilt of -5 degrees. A long horizon with two lines across it still gives two points and no tilt. Two lines at 50 degrees to each other give no tilt. Every existing marks test still passes.
- [x] [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] gets one step with a long leaning horizon and one line across it, run in [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. The step is written (step 21); running it is TASK-0096's box.
- [x] `npm test`, `npx tsc --noEmit` and eslint on the changed files pass.

## Notes
- Only `src/marks.ts` changes, so this task can be built at any point before the final build. It is step 5 of the 1.3.0 build order in FEAT-0013's plan.

## Outcome
A long leaning horizon with one line across it now tilts the horizon, the fan, the floor grid and the vertical lines, as a small cross does. `readMarks` in `src/marks.ts` takes two leftover lines (after boxes and small crosses) as a "+" when they cross within both lengths and meet within `PLUS_SQUARE_DEG` (20) of a right angle. The flatter one sets the tilt, under the same `CROSS_TILT_MAX_DEG` limit as a small cross. Small crosses keep the 250 px limit. Three or more lines, and two lines at a sharp angle, still give no tilt.

Tests: six new cases in `__tests__/marks.test.ts` (Edwin's 285 px bar at -5 degrees through a 238 px upright gives one point and -5 degrees; a level long "+" stays level; a horizon with two lines across gives two points and no tilt; two lines at 50 degrees give none; two near-square lines that miss each other give none; a long "+" steeper than the limit gives none). `npm test`: 725 passed, 0 failed (17 suites). `npx tsc --noEmit` and eslint on the two changed files: clean. Built as 1.2.13 by `npm run build:plugin`.

Reading chosen: the tilt limit of 30 degrees applies to a long "+" too, since the note says it tilts "as a small cross does". Tablet check: [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] step 21, run in TASK-0096.
