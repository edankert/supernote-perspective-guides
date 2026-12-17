---
type: "[[task]]"
id: TASK-0006
title: "Work out vanishing points from the marks the user lassoed"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: "2026-12-09"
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
- [x] A new pure module, `src/marks.ts`, takes the shapes `getLassoGeometries` returns and gives back the vanishing points, the panel rectangle (if any) and a plain-words error when the marks make no sense. It imports nothing from `sn-plugin-lib`.
- [x] Two straight lines give one vanishing point where they cross, whether that point is on the page or off it.
- [x] A horizon line plus one or two more straight lines gives one point per extra line, where it crosses the horizon. The horizon is the line closest to horizontal.
- [x] A small circle gives a point at its centre. The circle's stored form is taken from the `Element` type in `sn-plugin-lib` (`GEO_circle`, `ellipseCenterPoint`) until [[TASK-0007-Device-Probe-Shapes-And-Layers]] confirms it on the device; if the device stores it differently, this task follows the device.
- [x] A rectangle drawn with the shape tool is returned as a panel, not as a source of points. Until the probe reports its stored type, the module accepts a `GEO_polygon` with four corners and uses their bounding box. Several rectangles in one lasso come back as several panels that share the same vanishing points (one scene seen through more than one frame).
- [x] Two straight lines steeper than 45 degrees, lassoed together with a horizon and its receding lines, pair up into the third vanishing point, on or off the page. When the marks allow more than one reading (for example three or more steep lines), the module does not guess: it returns the possible groupings so the plugin screen can ask ([[TASK-0010-Draw-Guides-Lasso-Button]]).
- [x] Lines the plugin drew itself are ignored as marks: pen width 100 in dark grey (157) or light grey (201), the style `drawSegments` uses. This lets the user lasso a frame that already has guides in it.
- [x] Each of these errors comes back as a sentence a user understands, and draws nothing: two lines that are parallel or nearly so (they never meet on any sensible page), no marks that make a point, more than three points. (Later, [[TASK-0015-Any-Number-Of-Points]] removed the "more than three" error at Edwin's request; four or more points now each get a fan.)
- [x] Unit tests in `__tests__/marks.test.ts` cover every bullet above, including a crossing far off the page and the hand-drawn line recorded in [[TST-0002-Fan-Draws-On-Device]] (Evidence) as a fixture. `npm test` and `npx tsc --noEmit` pass.

## Steps
- [x] Write the shape types the module reads (`straightLine` with two `points`, circle, polygon) as narrow local types, not `any`.
- [x] Line intersection with a near-parallel cut-off; choose the angle threshold and say it in a comment.
- [x] Classify the marks, then build the points in the order above.
- [x] Tests.

## Notes
This task is pure maths. It needs no device.

Edwin's decisions, 2026-12-09 (card b4cb0a65fa90, in the Decision record below): points are placed by drawing marks; a third, off-page point comes from two steep lines, and "Maybe we have to ask, I don't mind about that." So the rule is two lines steeper than 45 degrees, and the plugin asks when the marks fit more than one reading. Edwin also wrote: "I think this would work with any type of perspective and could work as well with multiple frames on a page?" Reviewed: yes for both. Each frame is lassoed on its own with its own marks and panel rectangle. Two rectangles in one lasso share one scene's points. Lines the plugin already drew are ignored as marks, so a frame can be lassoed again. For fish-eye ([[FEAT-0003-Curved-Guides]]), a large circle can mark the lens edge, with its centre as the middle point.

A shape-tool line is stored as `{type: "straightLine", points: [a, b]}` in page pixels, proven on a Supernote Nomad on 2026-12-09 ([[TST-0002-Fan-Draws-On-Device]]).

## Outcome
2026-12-09: `src/marks.ts` exports `readMarks(shapes)`, `crossing`, `isPluginGuide` and the thresholds. `readMarks` returns `ok` (points and panels), `choose` (candidate readings with plain-words labels, plus panels) or `error` (a sentence). Lines within 2 degrees of parallel never meet; steep means over 45 degrees from horizontal; a circle counts as a point up to radius 200 px. Tests: `__tests__/marks.test.ts`, 27 tests; `npm test` 43 of 43 pass and `npx tsc --noEmit` is clean. Circle and polygon forms follow the `sn-plugin-lib` types until [[TASK-0007-Device-Probe-Shapes-And-Layers]] confirms them on the device.

## Next Actions
- 2026-12-09: unblocked by Edwin's answers; handed to the implementer.
- [[TASK-0008-Clip-And-Spread-Lines]] is done. [[TASK-0007-Device-Probe-Shapes-And-Layers]] needs Edwin at the device.
- Everything before this is in commit e3ed3dc.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-09 (user:edwin)
> 2 questions
> → Accept:
> 1. How should you place vanishing points for FEAT-0002? → Draw marks (Recommended): Draw circles or lines with the shape tool, lasso them, tap the plugin's lasso button. Works off the page via two crossing lines. — I think this would work with any type of perspective and could work as well with multiple frames on a page? Can you review this remark if this makes sense?
> 2. How should you mark a third vanishing point that is off the page (3-point perspective)? → Two steep lines: Any two lines steeper than 45 degrees pair up into the third point, so it can be off the page. — Maybe we have to ask, I don't mind about that.
