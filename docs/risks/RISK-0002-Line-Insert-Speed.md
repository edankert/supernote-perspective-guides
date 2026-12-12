---
type: "[[risk]]"
id: RISK-0002
title: "Drawing many lines may be too slow, or undo may remove only one"
status: open
owner: user:edwin
created: 2026-12-09
updated: 2026-12-12
source: ["https://docs.supernote.com/en/api-reference/supernote-plugin/plugin-comm-api/insert-geometry.md"]
likelihood: medium
impact: medium
mitigation: ["[[TASK-0003-Run-On-Device]]", "[[TASK-0011-Guides-On-Own-Layer]]"]
related: ["[[FEAT-0001-One-Point-Prototype]]", "[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]", "[[RISK-0003-New-SDK-Calls]]"]
---

# Drawing many lines may be too slow, or undo may remove only one

## Description
The SDK has no batch insert for shapes, so each guide line is its own `insertGeometry` call. A 3-point grid may need over 100 lines. If each call is slow on e-ink, drawing takes too long. If undo removes one line at a time, a mistaken fan is tedious to remove.

## Mitigation
- Measured on a Supernote Nomad on 2026-12-09 ([[TST-0002-Fan-Draws-On-Device]]): 24 lines took 7.2 s and 48 lines 17.1 s, and one undo removes one line. Both triggers below fired.
- Put guides on a layer of their own, so they can be hidden or deleted in one step, and use `insertElements` if it is faster ([[TASK-0011-Guides-On-Own-Layer]], after the probe in [[TASK-0007-Device-Probe-Shapes-And-Layers]]).
- Curved guides ([[FEAT-0003-Curved-Guides]]) draw each curve as one element with many points, which the probe in [[TASK-0021-Probe-Curves-From-Straight-Pieces]] showed costs the same as one straight line (about 63 ms). Cutting at template lines splits curves into more pieces, so a fish-eye grid may reach 50 to 70 elements, about 4 to 6 s.
- A floor grid ([[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]) adds one element per grid line. A grid of 40 lines adds about 2.5 s to a draw; the feature's acceptance allows about 3 s. Counted in [[TASK-0054-Floor-Grid-Row-And-Draw]] (not yet timed on the device), the real grid is larger: with the grid on, a full-page draw at 24 lines gains 53 to 89 lines (grid lines added, floor-side fan rays left out), which at 63 ms a line is about 3.3 to 5.6 s more, over the 3 s target. At 96 lines the gain is smaller, 33 to 64 lines, because the fans already hold many lines. Since [[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]] (build 1.1.2) the grid lines continue up to the horizon, and the counts are: a full page at 24 lines gains 58 to 97 lines, about 3.7 to 6.1 s; at 96 lines it gains 50 to 67; a 900 × 600 px comic panel at 24 lines gains 7 to 27, under 2 s. Since [[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]] (build 1.1.3) the tiles are three times as wide and stop below the horizon again, and the counts are much lower: a full page at 24 lines gains 10 to 32 lines, about 0.6 to 2 s, inside the 3 s target; at 96 lines it gains at most 37; a 900 × 600 px comic panel at 24 lines changes by -8 to +7. `MIN_GRID_GAP_PX` (20 px since build 1.1.3; the closest two grid lines may sit) is a first guess, and Edwin tunes it on the device; [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] records the real draw time at 24 and 96 lines.
- 3-point perspective at 48 lines per point is about 144 lines, roughly 50 seconds at the measured speed. If batch insert does not help, offer fewer lines per point.

## Triggers
- The report shows a total over a few seconds for 48 lines, or undo removes one line.
