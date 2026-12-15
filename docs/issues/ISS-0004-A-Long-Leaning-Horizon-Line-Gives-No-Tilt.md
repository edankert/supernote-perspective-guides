---
type: "[[issue]]"
id: ISS-0004
title: "A long leaning horizon line with one line across it gives no tilt"
status: open
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"Why is there a limit at all? I would have expected to be able to draw a line all the way across and its tilt would still be recognised as the horizon tilt?\"", "Edwin, 2026-12-15: \"Do not change the cross rule, mark for future.\""]
reported_by: "user:edwin"
question: ""
severity: low
component: "src/marks.ts"
parent: ""
related: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]"]
tests: []
---

# A long leaning horizon line with one line across it gives no tilt

## Problem
A one-point horizon tilts only when the mark is a small cross, with both bars at most 250 px long. A horizon drawn all the way across the panel, with one line crossing it, gives the same vanishing point but a level horizon, whatever its lean. Edwin expected the long line's lean to set the tilt. This is kept for a later version; 1.2.0 keeps the rule as it is.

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
- [ ] Agree the rule with Edwin before planning a task.
