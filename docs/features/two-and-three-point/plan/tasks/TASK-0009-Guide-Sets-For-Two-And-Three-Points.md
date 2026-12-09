---
type: "[[task]]"
id: TASK-0009
title: "Build the guide lines for one, two and three vanishing points"
status: backlog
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
- [ ] One pure function takes the vanishing points (one, two or three), the target rectangle and a line count, and returns the guide segments.
- [ ] One point: a fan from the point plus vertical lines spaced evenly across the rectangle.
- [ ] Two points: the horizon through both points across the rectangle, a fan from each point, plus vertical lines.
- [ ] Three points: a fan from each point and no separate vertical lines (the third point's fan replaces them).
- [ ] Every segment lies inside the target rectangle. No two segments are the same line.
- [ ] Unit tests cover each case, with points both on and off the page. `npm test` and `npx tsc --noEmit` pass.

## Notes
Pure maths, no device. The line count is per vanishing point; the number of vertical lines uses the same count unless Edwin asks otherwise. The total for 3 points at 48 lines each is 144 lines, about 50 seconds with today's insert speed ([[RISK-0002-Line-Insert-Speed]]).
