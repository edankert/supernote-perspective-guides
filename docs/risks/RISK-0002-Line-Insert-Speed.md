---
type: "[[risk]]"
id: RISK-0002
title: "Drawing many lines may be too slow, or undo may remove only one"
status: open
owner: user:edwin
created: 2026-12-09
updated: 2026-12-15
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
- A floor grid ([[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]) adds one element per grid line. A grid of 40 lines adds about 2.5 s to a draw; the feature's acceptance allows about 3 s. Counted in [[TASK-0054-Floor-Grid-Row-And-Draw]] (not yet timed on the device), the real grid is larger: with the grid on, a full-page draw at 24 lines gains 53 to 89 lines (grid lines added, floor-side fan rays left out), which at 63 ms a line is about 3.3 to 5.6 s more, over the 3 s target. At 96 lines the gain is smaller, 33 to 64 lines, because the fans already hold many lines. Since [[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]] (build 1.1.2) the grid lines continue up to the horizon, and the counts are: a full page at 24 lines gains 58 to 97 lines, about 3.7 to 6.1 s; at 96 lines it gains 50 to 67; a 900 × 600 px comic panel at 24 lines gains 7 to 27, under 2 s. Since [[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]] (build 1.1.3) the tiles are three times as wide and stop below the horizon again, and the counts are much lower: a full page at 24 lines gains 10 to 32 lines, about 0.6 to 2 s, inside the 3 s target; at 96 lines it gains at most 37; a 900 × 600 px comic panel at 24 lines changes by -8 to +7. Since [[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]] (build 1.1.4) the grid only adds lines across, and every straight guide has about one and a half times "Number of lines" from each vanishing point on the horizon, so a draw with the grid off is longer than in build 1.1.3. Counted on a full 1920 x 2560 page, not timed (grid off, then on):

  | Marks | 24 lines: off, on | 96 lines: off, on |
  | --- | --- | --- |
  | One point in the page middle (1.1.4) | 57, 77 | 221, 257 |
  | Two points on the page | 89, 102 | 345, 363 |
  | Two points off the page | 85, 99 | 335, 363 |

  Since [[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]] (build 1.1.5) the first line across is at the same height for one and for two points, which adds lines across for two points and for one. Grid-off counts are unchanged. Counted on the same full page, not timed (grid off, then on):

  | Marks | 24 lines: off, on | 96 lines: off, on |
  | --- | --- | --- |
  | One point in the page middle | 57, 74 | 221, 251 |
  | Two points on the page | 89, 106 | 345, 375 |
  | Two points off the page | 85, 102 | 335, 365 |

  Since [[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]] (build 1.1.6) the "Floor grid" row also shows for fish-eye guides (Lines: Curved, one point), where the arcs across below the horizon are spaced by equal floor steps. Each curve is one element. Counted, not timed (row off, then on): a comic panel 1440 x 820 at 24 lines, 44 and 49 curves; the same panel with bent spokes at 48 lines, 91 and 92; a full 1920 x 2560 page at 24 lines, 44 and 67. The tall page adds 23 curves, about 1.5 s at 63 ms each, inside the 3 s target.

  Since [[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]] (build 1.1.7) the arcs across start at the panel's far bottom corner, which replaces the 1.1.6 figures. Counted, not timed (row off, then on): a comic panel 1440 x 820 at 24 lines, 44 and 55 curves; the same panel with bent spokes at 48 lines, 91 and 102; a full 1920 x 2560 page at 24 lines, 44 and 56. The row now adds about 11 curves, about 0.7 s at 63 ms each, inside the 3 s target.

  Since [[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]] (build 1.1.8) the row also shows for the 4-point curved grid (Lines: Curved, two points, "4-point"). Counted, not timed (row off, then on) at 24 lines: two points at the sides of a 1440 x 820 comic panel, 31 and 37 curves; the same panel with the points at different heights, 31 and 36; a tall 1000 x 1900 panel reaching below the circle, 30 and 36. The row adds 5 or 6 curves, about 0.4 s at 63 ms each, inside the 3 s target.

  Since [[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]] (build 1.1.11) fish-eye spokes follow the straight fan's rule, 32 spokes at 24 lines where there were 20, which replaces the 1.1.7 figures. Counted, not timed, in the 1440 x 820 comic panel with the centre in the panel at 24 lines: row off 65 curves (53 in build 1.1.10), row on 73 (61); leaning 15 degrees, 65 and 80. A fish-eye draw has 12 more curves, about 0.8 s at 63 ms each, inside the 3 s target.

  Since [[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]] (build 1.1.13) the curves from each point on the horizon of two points or a box follow the straight fan's angles, 18 per direction where there were 19 at 20 per direction. Counted, not timed, in the 1440 x 820 comic panel at 24 lines (pieces in the panel, horizon included), before then after: two points inside the panel 52 then 50; two points outside the panel 28 then 34 (6 more curves, about 0.4 s at 63 ms each); a box (three points) 54 then 52 (2 fewer). Inside the 3 s target.

  The straight grid now adds 17 lines at 24 lines (about 1.1 s) and 30 at 96 lines (about 1.9 s), both inside the 3 s target. The build 1.1.4 figures that follow are kept for the denser fan.
  At about 63 ms a line, the denser fan adds roughly 0.6 s per vanishing point at 24 lines with the grid off, compared with build 1.1.3. The grid itself adds 13 to 20 lines at 24 lines (about 0.8 to 1.3 s), inside the 3 s target, and 18 to 36 at 96 lines (about 1.1 to 2.3 s). The factor is 1.5, but the drawn count is about a third more than "Number of lines" for a point inside the panel (32 at 24), because the lines within 1.2 degrees of the horizon are dropped, and fewer for a point outside it (corrected 2026-12-15 after the review). `ACROSS_MIN_GAP_PX` (8 px) and the factor 1.5 are first guesses, and Edwin tunes them on the device; [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] records the real draw time at 24 and 96 lines.
- Since [[TASK-0064-Old-Guides-Row-Replace-Or-Keep]] (build 1.1.9) the "Old guides" row can be set to Keep. Drawing the same marks twice with Keep doubles the lines on the page, so the page gets heavier and later draws are slower; each draw still adds only its own lines. Not timed.
- Measured on the tablet, 2026-12-15 (the log of Edwin's device run, [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]): `PGTIME draw: insertElements 75 6919 ms` (92 ms an element), `60 7715 ms` (129 ms), `49 5136 ms` (105 ms) and `101 10463 ms` (104 ms). An element took 92 to 129 ms, more than the 63 ms used above. The log holds no draw that can be named as a floor-grid draw at 24 or 96 lines (it does not record the row or the number of lines), so the floor grid's own added time is still not measured. The 101-element draw, the largest, inserted in 10.5 s, and the whole draw (asked to stay awake to released) took 15 s.
- 3-point perspective at 48 lines per point is about 144 lines, roughly 50 seconds at the measured speed. If batch insert does not help, offer fewer lines per point.

## Triggers
- The report shows a total over a few seconds for 48 lines, or undo removes one line.
