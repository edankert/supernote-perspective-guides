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
related: ["[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]", "[[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]]", "[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]", "[[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# A Floor grid row, upright lines that lean with a tilted horizon, and a tilt read from a cross

## Summary
Nothing in this change has been run on the device yet. It is built and unit-tested only (`npm test`: 10 suites, 463 passed). Build 1.1.3 holds it and is copied to `MyStyle` on the Supernote. The device run is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]], with [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]].

The guides screen has a new "Floor grid" row, upright lines now stand at right angles to a tilted horizon, and one cross can tilt the horizon.

## Impact
- No screen changed as a separate surface note: this project has no SUR-* notes. On the guides screen, a new "Floor grid" row (Off or On, Off by default) follows "Vertical lines". It shows only for "Lines: Straight" when the marks give one or two level points and at most one vertical point. It is remembered while the plugin runs.
- With the row on, the plugin draws floor tiles that shrink toward the horizon, worked out from the vanishing points alone (`src/grid.ts`, called from `guideLines` in `src/guides.ts`). The tile size comes from "Number of lines": that number divided by 6 is the number of tiles across the near edge, so 4 tiles at 24 lines. The grid takes the place of the fan lines on the floor side of the horizon; the fans on the other side, the horizon and the upright lines stay. Every tile line is drawn, one tile apart, and each set of lines stops where the next would be closer than 20 px, a little below the horizon. In the strip between there and the horizon the ordinary fan lines are kept ([[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]). Two earlier builds differed: 1.1.1 had tiles a third as wide and left an empty triangle under the horizon; 1.1.2 skipped tile lines to reach the horizon ([[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]), which Edwin rejected. With the row off, the guides are exactly as before.
- With two level points at different heights, the "Vertical lines" now lean to stay at right angles to the tilted horizon, where they used to run straight up the page. Two points at the same height, one point without a tilt, three points and "Vertical lines: Off" draw as before.
- With one point from a cross, the flatter bar's lean sets the horizon's tilt, in whole degrees, up to 30 (`CROSS_TILT_MAX_DEG`). A bar at 0 degrees stays level, and so does an X, whose bars lean about 45 degrees. The marks line on the screen adds "Tilted horizon: N degrees." The fan and the upright lines follow the tilt.
- `README.md` describes the new row, the leaning upright lines and the cross's tilt.

## Why this needs a device run
The plugin's drawing speed is the open worry. With the grid on, a full-page draw at 24 lines gains 10 to 32 lines, about 0.6 to 2 s at 63 ms a line, inside the feature's 3 s target ([[RISK-0002-Line-Insert-Speed]]); this is counted, not timed on the device. `MIN_GRID_GAP_PX = 20` and the tile size are first guesses to tune on the device. Edwin also still has to confirm the planner's choices listed on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]] ("Agreed design"): the tile size from "Number of lines", the grid replacing the floor-side fan rays, the 30-degree limit, and whole-degree rounding of the lean.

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
- [ ] Run TST-0008 with Edwin (TASK-0056), record the draw time at 24 and 96 lines in RISK-0002, and tune `MIN_GRID_GAP_PX`.
- [ ] Independent review of FEAT-0007 before it reaches `done`.
