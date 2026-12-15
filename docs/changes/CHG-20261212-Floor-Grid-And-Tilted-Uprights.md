---
type: "[[change]]"
id: CHG-20261212-Floor-Grid-And-Tilted-Uprights
title: "A Floor grid row, upright lines that lean with a tilted horizon, and a tilt read from a cross"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together.\"", "Edwin, 2026-12-12: \"On the level bar, you can see the degrees when drawing a line on the supernote, so use the exact drawn bar degrees always.\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]", "[[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]]", "[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]", "[[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]", "[[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]", "[[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]]", "[[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]", "[[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]", "[[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]", "[[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# A Floor grid row, upright lines that lean with a tilted horizon, and a tilt read from a cross

## Summary
Nothing in this change has been run on the device yet. It is built and unit-tested only (`npm test`: 10 suites, 520 passed). Build 1.1.11 (versionCode 70, md5 `ef9c00445c3a92a46bbb397639c878de`) held it, and build 1.1.12 (versionCode 71, md5 `4dc3c419462bc27a41db39b23f9c4240`) now holds it and the "Bend" row; 1.1.12 is copied to `MyStyle` on the Supernote and Edwin has not tried it. The device run is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]], with [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]].

The guides screen has a new "Floor grid" row that adds lines across the floor, upright lines now stand at right angles to a tilted horizon, one cross can tilt the horizon, and every straight guide now has more lines near the horizon.

## Impact
- No screen changed as a separate surface note: this project has no SUR-* notes. On the guides screen, a new "Floor grid" row (Off or On, Off by default) follows "Vertical lines". For "Lines: Straight" it shows when the marks give one or two level points and at most one vertical point. For "Lines: Curved" it shows with one point (fish-eye guides, since build 1.1.6) and with two points when "4-point" is chosen (since build 1.1.8). It is remembered while the plugin runs.
- Every straight guide now draws more lines near the horizon. The lines from a vanishing point on the horizon are closer together near the horizon (about 2 degrees apart there and about 20 straight away from it), and there are about a third more of them than "Number of lines" for a point inside the panel, 32 at the default 24, and fewer for a point outside it (`fanTowardHorizon` in `src/perspective.ts`); the lines within 1.2 degrees of the horizon are dropped. This note first said about one and a half times, 36 at 24; corrected 2026-12-15 after the independent review. That is the count with the grid on or off, so every draw takes longer: roughly 0.6 s more per vanishing point at 24 lines. A vertical point keeps its even fan. The README now says a point on the horizon gets about a third more than the number, and fewer for a point outside the panel.
- With the row on, the plugin adds lines across the floor, parallel to the horizon, for one and for two vanishing points (`src/grid.ts`, called from `guideLines` in `src/guides.ts`). They are equal steps on the floor, so they crowd toward the horizon, and the first gap is doubled. The first line across is at the same height for one and for two points: the step is `min(12 / count, 1)`, set only by "Number of lines", so at 24 lines it is a third of the way from the panel's far edge to the horizon (build 1.1.4 put it about half way with two points). The tile, the viewing distance and the centre of view between two points are gone from `src/grid.ts` ([[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]]). They stop where one comes within 8 px of the one before. When the horizon is below the whole panel they go on the ceiling side. No fan line is dropped, so the lines from the vanishing points are the same with the row on or off. With the row off, the guides differ from build 1.1.3 only by the denser fan.
- Earlier builds differed. Builds 1.1.1 to 1.1.3 drew tile edges running to the vanishing points in place of the fan below the horizon, and every one left the area near the horizon bare, which Edwin rejected three times ([[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]], [[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]). Build 1.1.4 ([[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]) replaced the tiles after Edwin's three answers on cockpit card eda01aef0595.
- Build 1.1.6 ([[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]): the "Floor grid" row also shows for fish-eye guides (Lines: Curved, one vanishing point). Turned on, the evenly spread arcs across below the horizon are replaced by arcs through the circle's far left and right points, spaced by equal steps on the floor with the same step `min(12 / count, 1)` as the straight lines across. The first arc touched the panel's bottom edge below the centre, which left the bottom left and right corners without arcs. With the row off the fish-eye guides are unchanged. The 4-point grid and curved guides from a box or two directions do not get the row.
- Build 1.1.7 ([[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]) answers Edwin's report on 1.1.6: "The first arc is not correct since this curves this leaves a gap at the left and right bottom corners". The arcs across now start at the panel's far bottom corner, so both bottom corners have arcs. The first drawn arc is a third of the floor height above that corner at 24 lines (the share the straight grid uses), the rest follow by equal steps on the floor, and they stop where two come within 8 px. The 75-degree limit is removed. A comic panel at 24 lines goes from 44 to 55 curves, and a full page from 44 to 56 (about 0.7 s more).
- Build 1.1.8 ([[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]): the "Floor grid" row also shows for the 4-point curved grid (Lines: Curved, two vanishing points, "4-point"), and not with "2-point". Edwin asked "What is the story with the 4-point grid and arcs?", then "can you show a picture first?", and after the picture said "yes, add it to the 4-point grid". Turned on, the arcs across below the horizon are spaced by equal steps on the floor, by the fish-eye rule of build 1.1.7, measured from the horizon through the two points, so a tilted pair works. Arcs across beyond the circle through the two points stay evenly spread. A panel wholly above the horizon gets the same on the ceiling side. With the row off the 4-point grid is unchanged. At 24 lines the row adds 5 or 6 curves (about 0.4 s). `npm test`: 487 passed.
- Build 1.1.11 ([[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]) answers Edwin's report on 1.1.10: "The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting". Fish-eye guides (Lines: Curved, one point) now spread their spokes by the straight fan's rule: about one and a half times "Number of lines", closer together near the horizon, none within 1.2 degrees of it (32 spokes at 24 lines, 20 before). They also tilt with a leaning cross: the whole picture, floor arcs included, turns about the centre. `fanDirections` in `src/perspective.ts` gives the directions to the straight fan and to the spokes. The bend rule of "Spokes: Bent" was unchanged in this build; build 1.1.12 changed it ([[CHG-20261212-Bend-Row-For-Bent-Spokes]]). Whether curved guides from two points or a box should crowd toward the horizon was answered "Yes, same rule" on cockpit card c115b0319f96 and built in build 1.1.13 ([[CHG-20261212-Two-Point-And-Box-Curves-Closer-Near-The-Horizon]]). A fish-eye draw has 12 more curves (65 against 53 with the row off in a comic panel at 24 lines, about 0.8 s). `npm test`: 520 passed.
- With two level points at different heights, the "Vertical lines" now lean to stay at right angles to the tilted horizon, where they used to run straight up the page. Two points at the same height, one point without a tilt, three points and "Vertical lines: Off" draw as before.
- With one point from a cross, the flatter bar's lean sets the horizon's tilt, in whole degrees, up to 30 (`CROSS_TILT_MAX_DEG`). A bar at 0 degrees stays level, and so does an X, whose bars lean about 45 degrees. The marks line on the screen adds "Tilted horizon: N degrees." The fan and the upright lines follow the tilt.
- `README.md` describes the new row (also for fish-eye guides), the leaning upright lines and the cross's tilt.

## Why this needs a device run
The plugin's drawing speed is the open worry. Counted on a full page at 24 lines, the grid adds 17 lines (about 1.1 s at 63 ms a line), inside the feature's 3 s target, and the denser fan adds about 0.6 s per vanishing point even with the grid off ([[RISK-0002-Line-Insert-Speed]]); none of this is timed on the device. The factor 1.5, the power 2.2 and the 8 px stop are first guesses to tune on the device. Edwin also still has to confirm the planner's choices listed on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]] ("Agreed design"), including the 30-degree limit and whole-degree rounding of the lean. The first fish-eye arc a third of the floor height above the far bottom corner is a planner's choice Edwin has not seen on the device.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Run TST-0008 with Edwin (TASK-0056), record the draw time at 24 and 96 lines in RISK-0002, and tune the factor 1.5 and the 8 px stop.
- [x] Cockpit card c115b0319f96 (should curves from two points or a box crowd toward the horizon) is answered, "Yes, same rule", and built in build 1.1.13 ([[CHG-20261212-Two-Point-And-Box-Curves-Closer-Near-The-Horizon]]). The bent-spoke direction, the card's other question, is settled by the "Bend" row ([[CHG-20261212-Bend-Row-For-Bent-Spokes]]).
- [ ] Independent review of FEAT-0007 before it reaches `done`.
