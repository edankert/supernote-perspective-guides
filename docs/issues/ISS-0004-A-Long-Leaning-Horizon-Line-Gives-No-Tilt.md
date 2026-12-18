---
type: "[[issue]]"
id: ISS-0004
title: "A long leaning horizon line with one line across it gives no tilt"
status: open
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-18
source: ["Edwin, 2026-12-15: \"Why is there a limit at all? I would have expected to be able to draw a line all the way across and its tilt would still be recognised as the horizon tilt?\"", "Edwin, 2026-12-15: \"Do not change the cross rule, mark for future.\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
reported_by: "user:edwin"
question: "Edwin said on 2026-12-15 'Do not change the cross rule, mark for future', and on 2026-12-18 asked to include the open issues in 1.3.0. Build the rule under Next Actions in 1.3.0 (TASK-0111), or keep the 2026-12-15 decision? Recommendation: build it; it changes only the case of exactly two long crossing lines, which gives no tilt today."
severity: low
component: "src/marks.ts"
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
related: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0111-A-Long-Leaning-Horizon-Line-Sets-The-Tilt]]"]
tests: []
---

# A long leaning horizon line with one line across it gives no tilt

## Problem
A one-point horizon tilts only when the mark is a small cross, with both bars at most 250 px long. A horizon drawn all the way across the panel, with one line crossing it, gives the same vanishing point but a level horizon, whatever its lean. Edwin expected the long line's lean to set the tilt. 1.2.0 kept the rule as it is. On 2026-12-18 Edwin asked to include the open issues in 1.3.0, so the fix is planned there as [[TASK-0111-A-Long-Leaning-Horizon-Line-Sets-The-Tilt]], under [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]. That reverses his "mark for future" of 2026-12-15, and the rule is not agreed yet, so TASK-0111 waits for his answer to the question in this note.

> [!quote] As reported — 2026-12-15 (user:edwin)
> Why is there a limit at all? I would have expected to be able to draw a line all the way across and its tilt would still be recognised as the horizon tilt?

> [!quote] Decision — 2026-12-15 (user:edwin)
> Do not change the cross rule, mark for future.

## Repro
Draw a "+" whose flatter bar is longer than 250 px and leans a few degrees (Edwin's on 2026-12-15: a 285 px bar leaning -5 degrees through a 238 px upright bar). Lasso it and draw guides with build 1.1.15.

## Expected
The horizon leans with the flatter line, as it does for a small cross.

## Actual
The horizon, the fan, the floor grid and the vertical lines are level. `takeXMarks` in `src/marks.ts` takes two lines as a cross only when both are at most `X_MAX_LINE_LENGTH` (250 px). Longer lines are read as two crossing lines, which give the point but no tilt.

## Evidence
- The measurement is in [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]], "Found on the device (2026-12-15, build 1.1.15)".

## Why the limit exists
The 250 px limit keeps small crosses (one point each) apart from long lines, which are read together as a horizon with lines crossing it. Without a limit, a long horizon and the first line across it would be taken as a cross before the horizon rule runs, and the other crossing lines would be read wrongly.

## Next Actions
- [ ] The rule suggested on 2026-12-15, not yet agreed: two lines that cross within both lengths at roughly right angles (within about 20 degrees of square) count as a "+" at any length, and the flatter one sets the tilt. It applies only when exactly two lines are left after boxes and small crosses, so a horizon with two or more lines across it still reads as two points. Small crosses keep the 250 px limit. Two lines meeting at a sharp angle, such as two road edges, still give no tilt.
- [x] Plan a task: [[TASK-0111-A-Long-Leaning-Horizon-Line-Sets-The-Tilt]], in 1.3.0 (Edwin, 2026-12-18).
- [ ] Agree the rule with Edwin before TASK-0111 is built.
