---
type: "[[plan]]"
title: "Two- and three-point perspective plan"
status: active
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
implements: ["[[FEAT-0002-Two-And-Three-Point]]"]
related: ["[[FEAT-0001-One-Point-Prototype]]"]
---

# Two- and three-point perspective plan

## Delivery sequence
1. Work out vanishing points and the panel from the lassoed marks, in a new pure module `src/marks.ts` with unit tests ([[TASK-0006-Vanishing-Points-From-Marks]]).
2. On the device, find out how circles and rectangles are stored, whether a second lasso button shows, and how layers and batch inserts behave ([[TASK-0007-Device-Probe-Shapes-And-Layers]]). Needs Edwin and the Supernote; runs alongside steps 1 and 3.
3. Cut lines at any rectangle and spread a far point's lines over the part of the rectangle it can reach, in `src/perspective.ts` ([[TASK-0008-Clip-And-Spread-Lines]]).
4. Build the guide lines for one, two and three points, with vertical lines for one and two ([[TASK-0009-Guide-Sets-For-Two-And-Three-Points]]).
5. Add the "Draw guides" lasso button that ties steps 1 and 4 to the device ([[TASK-0010-Draw-Guides-Lasso-Button]]).
6. Put the guides on a layer of their own, using a batch insert if the probe shows it is faster ([[TASK-0011-Guides-On-Own-Layer]]).
7. Run [[TST-0003-Guides-From-Marks-On-Device]] on the Supernote ([[TASK-0012-Run-Guides-On-Device]]).

Steps 1, 3 and 4 are pure maths with unit tests and need no device. Step 3 is useful whichever way Edwin chooses to place points.

## Dependencies
- **Hard:** step 5 needs steps 1, 2 and 4; step 6 needs steps 2 and 5.
- **Hard:** a Supernote whose firmware runs plugins built with `sn-plugin-lib` 0.2.5 ([[RISK-0001-Plugin-Library-Compatibility]]); proven for the prototype.
- **Soft:** step 2 should report before step 1 closes, so the circle and rectangle formats in `src/marks.ts` match the device ([[RISK-0003-New-SDK-Calls]]).

## Open questions
- Placing points by drawing marks is the proposed direction, not Edwin's decision yet. If he chooses dragging points on a picture of the page, step 1 is cancelled and steps 3, 4 and 6 still stand.
- How a third, off-page vanishing point is marked; see [[FEAT-0002-Two-And-Three-Point]], Open questions.
- Spacing a far point's lines evenly by angle is the default; spacing their ends evenly along the far edge is the alternative if the device run shows the first looks wrong.

## Impact analysis (2026-12-09)
- Shared code with [[FEAT-0001-One-Point-Prototype]] (done): `src/perspective.ts`, `src/supernote.ts`, `App.tsx`, `index.js`. The plan keeps the toolbar "Perspective" button and the "Inspect shapes" lasso button working as they are, so [[TST-0002-Fan-Draws-On-Device]] is not reopened. Generalising `clipToPage` must keep [[TST-0001-Geometry-Unit-Tests]] passing.
- The project has no requirements, decisions or phases yet, so there is nothing to conflict with. No conflict found.

## Risk scan (2026-12-09)
- New SDK surface: `insertElements`, `getLayers`, `insertLayer`, `modifyLayers`, `clearLayerElements`, and the stored form of circles and rectangles. None has run on a device. Recorded as [[RISK-0003-New-SDK-Calls]].
- Longer drawing time: 3-point at 48 lines per point is about 144 lines, roughly 50 seconds at today's speed. Recorded in [[RISK-0002-Line-Insert-Speed]].
- No new package, environment variable, file layout change, or security exposure.
