---
type: "[[task]]"
id: TASK-0006
title: "Work out vanishing points from the marks the user lassoed"
status: backlog
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0010-Draw-Guides-Lasso-Button]]"]
related: ["[[TASK-0007-Device-Probe-Shapes-And-Layers]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Work out vanishing points from the marks the user lassoed

## Definition of Done
- [ ] A new pure module, `src/marks.ts`, takes the shapes `getLassoGeometries` returns and gives back the vanishing points, the panel rectangle (if any) and a plain-words error when the marks make no sense. It imports nothing from `sn-plugin-lib`.
- [ ] Two straight lines give one vanishing point where they cross, whether that point is on the page or off it.
- [ ] A horizon line plus one or two more straight lines gives one point per extra line, where it crosses the horizon. The horizon is the line closest to horizontal.
- [ ] A small circle gives a point at its centre. The circle's stored form is taken from the `Element` type in `sn-plugin-lib` (`GEO_circle`, `ellipseCenterPoint`) until [[TASK-0007-Device-Probe-Shapes-And-Layers]] confirms it on the device; if the device stores it differently, this task follows the device.
- [ ] A rectangle drawn with the shape tool is returned as the panel, not as a source of points. Until the probe reports its stored type, the module accepts a `GEO_polygon` with four corners and uses their bounding box.
- [ ] Each of these errors comes back as a sentence a user understands, and draws nothing: two lines that are parallel or nearly so (they never meet on any sensible page), no marks that make a point, more than three points, more than one rectangle.
- [ ] Unit tests in `__tests__/marks.test.ts` cover every bullet above, including a crossing far off the page and the hand-drawn line recorded in [[TST-0002-Fan-Draws-On-Device]] (Evidence) as a fixture. `npm test` and `npx tsc --noEmit` pass.

## Steps
- [ ] Write the shape types the module reads (`straightLine` with two `points`, circle, polygon) as narrow local types, not `any`.
- [ ] Line intersection with a near-parallel cut-off; choose the angle threshold and say it in a comment.
- [ ] Classify the marks, then build the points in the order above.
- [ ] Tests.

## Notes
This task is pure maths and can start now. It needs no device. The rules for reading marks come from the proposed direction in [[FEAT-0002-Two-And-Three-Point]] ("Proposed direction"), which Edwin has not yet confirmed. If he picks dragging points on a picture of the page instead, this task is cancelled and [[TASK-0008-Clip-And-Spread-Lines]] still stands.

How the user marks a third, off-page point for 3-point perspective is not decided (the feature's open questions). Until Edwin answers, a third point comes only from a circle. Do not invent a line rule for it.

A shape-tool line is stored as `{type: "straightLine", points: [a, b]}` in page pixels, proven on a Supernote Nomad on 2026-12-09 ([[TST-0002-Fan-Draws-On-Device]]).

## Next Actions
- Not started. This task waits on Edwin's answer to cockpit card b4cb0a65fa90, filed 2026-12-09. The card asks whether points are placed by drawing marks or by dragging them on a picture of the page, and how to mark an off-page third point. If he picks dragging, this task is cancelled.
- Meanwhile [[TASK-0008-Clip-And-Spread-Lines]] is done (`fanOverRect`, `angleRangeToRect`, `clipToPage` with a `Rect`; `npm test` 17 passed). [[TASK-0007-Device-Probe-Shapes-And-Layers]] needs Edwin at the device.
- Edwin's words that started this feature: "Mark it as done, I have reviewed. Next steps".
- No approaches set aside yet. Nothing is committed.
