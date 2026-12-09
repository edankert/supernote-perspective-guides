---
type: "[[feature]]"
id: FEAT-0003
title: "Fish-eye perspective"
status: backlog
phase:
owner: unassigned
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"And how do we handle fish eye?\""]
goal: "The plugin draws curved fish-eye (curvilinear) perspective guides on the page, for drawings with a very wide field of view."
requirements: []
tasks: []
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0002-Two-And-Three-Point]]"]
---

# Fish-eye perspective

## Goal
The plugin draws curved fish-eye (curvilinear) perspective guides on the page, for drawings with a very wide field of view. It is filed for later, after straight-line 2- and 3-point perspective ([[FEAT-0002-Two-And-Three-Point]]).

## Findings
Moved here from [[FEAT-0002-Two-And-Three-Point]] on 2026-12-09:
- Fish-eye (curvilinear) perspective: most guide lines become curves. The SDK's shapes are straightLine, GEO_circle, GEO_ellipse and GEO_polygon, with no arc. So a curve is either many short straight pieces or one pen stroke through sample points (`insertElements` takes a list of strokes in one call). The 24- and 48-line timings from [[TST-0002-Fan-Draws-On-Device]] decide whether short straight pieces are fast enough.

How [[FEAT-0002-Two-And-Three-Point]] places vanishing points and whether `insertElements` is faster (its device probe, [[TASK-0007-Device-Probe-Shapes-And-Layers]]) both feed this feature.

## Open questions
- Are curves drawn as many short straight lines, or as one pen stroke per curve through sample points?
- Which fish-eye model: curves through 4 or 5 vanishing points on a circle, or a projection of a 3-point grid?
- How does the user set the circle that bounds the view?
