---
type: "[[task]]"
id: TASK-0008
title: "Cut guide lines at any rectangle and spread them over the part that is visible"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0009-Guide-Sets-For-Two-And-Three-Points]]"]
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Cut guide lines at any rectangle and spread them over the part that is visible

## Definition of Done
- [x] `clipToPage` in `src/perspective.ts` becomes a clip to any rectangle (left, top, right, bottom). The page is the rectangle from (0, 0) to its width and height. Existing callers keep working.
- [x] A fan from a point outside the target rectangle puts all of its N lines across that rectangle: the lines are spaced evenly over only the angles from the point that reach the rectangle. Today a far-away point gets one or two lines, because lines go out every 360/N degrees.
- [x] A fan from a point inside the rectangle stays as now: N lines every 360/N degrees.
- [x] Unit tests cover a point inside, a point just off one edge, a point far off a corner, and a point directly level with an edge. The existing tests in [[TST-0001-Geometry-Unit-Tests]] still pass. `npm test` and `npx tsc --noEmit` pass.

## Steps
- [x] Generalise the clip.
- [x] Work out the angle range from the corners of the rectangle, taking care where the range crosses the 180-degree line.
- [x] Tests.

## Notes
Pure maths, no device, can start now. Spacing evenly by angle is the default. The other option from the proposed direction, spacing the line ends evenly along the rectangle's far edge, is left for later unless the device run shows the angle spacing looks wrong.

## Outcome
`clipToPage` now takes a page size or a rectangle (`Rect`). New pure functions in `src/perspective.ts`: `pageRect`, `angleRangeToRect` and `fanOverRect`. A point outside the rectangle gets all N lines spread over the directions that reach it, each at the middle of its share so none grazes a corner. A point inside keeps 360/N spacing. `onePointFan` is unchanged, because its existing test expects fewer than N lines for an off-page point; TASK-0009 should call `fanOverRect`. Tests are in `__tests__/fanOverRect.test.ts`: 17 pass in total, and `npx tsc --noEmit` is clean.
