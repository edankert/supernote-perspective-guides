---
type: "[[task]]"
id: TASK-0009
title: "Build the guide lines for one, two and three vanishing points"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: ["[[TASK-0008-Clip-And-Spread-Lines]]"]
blocks: ["[[TASK-0010-Draw-Guides-Lasso-Button]]"]
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Build the guide lines for one, two and three vanishing points

## Definition of Done
- [x] One pure function takes the vanishing points (one, two or three), the target rectangle and a line count, and returns the guide segments.
- [x] One point: a fan from the point plus vertical lines spaced evenly across the rectangle.
- [x] Two points: the horizon through both points across the rectangle, a fan from each point, plus vertical lines.
- [x] Three points: a fan from each point and no separate vertical lines (the third point's fan replaces them).
- [x] Every segment lies inside the target rectangle. No two segments are the same line.
- [x] Unit tests cover each case, with points both on and off the page. `npm test` and `npx tsc --noEmit` pass.

## Notes
Pure maths, no device. The line count is per vanishing point; the number of vertical lines uses the same count unless Edwin asks otherwise. The total for 3 points at 48 lines each is 144 lines, about 50 seconds with today's insert speed ([[RISK-0002-Line-Insert-Speed]]).

## Outcome
`guideSet(points, rect, count)` in `src/guides.ts` returns the segments for 1, 2 or 3 points inside a rectangle (page or panel); tests in `__tests__/guides.test.ts`. `npm test`: 4 suites, 55 tests passed; `npx tsc --noEmit` clean.
- Vertical lines sit at the middle of each of `count` equal shares of the rectangle width, full height. The horizon (two points) is the line through both, cut at the rectangle, and left out when it misses the rectangle or the points coincide.
- A segment lying along an earlier one (within 1.5 px, contained in it) is dropped, in the order horizon, verticals, fans. Two collinear rays that only partly overlap are both kept.
- Reading: the vertical-line count equals `count`, as the Notes say. Status is left for the closer.
