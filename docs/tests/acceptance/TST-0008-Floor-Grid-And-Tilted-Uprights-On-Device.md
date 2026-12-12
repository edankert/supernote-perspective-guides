---
type: "[[test]]"
id: TST-0008
title: "Floor grid and tilted upright lines on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: ""
last_verified: ""
covers: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
issues: []
tasks: ["[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]", "[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
area: "Floor grid and uprights"
after: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Floor grid and tilted upright lines on a Supernote

## Purpose
Shows three things on the device. Upright lines stay at right angles to a tilted horizon. One cross whose flatter bar leans gives a horizon at exactly that lean. The "Floor grid" row draws square floor tiles that shrink toward the horizon inside the panel.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
The plugin `PerspectiveGuides.snplg` with this feature is installed (`npm run install:device`). Note pages with the 4-horizontal-panels comic template; each step uses a fresh, empty panel unless it says "again". Marks are drawn with the Smart Straight Line feature, which shows each line's angle in degrees while it is drawn. "Lines" is "Straight" and "Number of lines" is 24 unless a step says otherwise.

## Steps
1. **Two points at different heights.** Draw two Xs, the right one clearly higher than the left. Lasso them, tap "Draw guides", leave "Vertical lines: On", and tap "Draw".
2. **Two points at the same height.** Draw two Xs at the same height. Lasso them and draw guides with the same settings.
3. **Uprights off.** Draw again in the panel of step 1 with "Vertical lines: Off".
4. **A tilted cross.** Draw one "+" whose flatter bar the Supernote shows at about 15 degrees. Lasso it, open "Draw guides", read the text above the rows, and draw with "Vertical lines: On".
5. **A slightly tilted cross.** Draw one "+" whose flatter bar the Supernote shows at about 3 degrees. Lasso it, read the text above the rows, and draw.
6. **A level cross.** Draw one "+" whose flatter bar the Supernote shows at 0 degrees. Lasso it, read the text above the rows, and draw.
7. **An X.** Draw one X (bars at about 45 degrees). Lasso it, read the text above the rows, and draw.
8. **Grid row shown or not.** Lasso two Xs and open "Draw guides" with "Lines: Straight"; then switch to "Lines: Curved". Then lasso three Xs that are all level points and open "Draw guides".
9. **Grid from two crosses.** Draw two Xs at the same height, above the panel's middle. Lasso them, turn "Floor grid" on, and draw. Time the draw.
10. **Grid with a small and a large "Number of lines".** Draw again in the panel of step 9 with "Number of lines" at 8, then again at 96. Time the draw at 96.
11. **Grid from a box.** Draw a box in perspective. Lasso it, turn "Floor grid" on, and draw.
12. **One-point grid.** Draw one X above the panel's middle. Lasso it, turn "Floor grid" on, and draw.
13. **Grid under a tilted cross.** Draw one "+" leaning about 15 degrees, above the panel's middle. Lasso it, turn "Floor grid" on, and draw.
14. **Horizon below the panel.** Draw a panel frame (four straight lines), and two Xs at the same height below its bottom edge. Lasso the frame and the Xs, turn "Floor grid" on and draw.
15. **Grid off again.** Draw again in the panel of step 9 with "Floor grid" off.

## Expect
- Step 1: the dark grey horizon runs through both Xs and tilts; every upright line is at right angles to it, and the upright lines cover the panel.
- Step 2: the horizon is level and the upright lines are straight up the page, as before this feature.
- Step 3: no upright lines; the horizon and the fans are as in step 1.
- Step 4: the text says "Tilted horizon: 15 degrees" (or the angle the Supernote showed). The horizon runs through the cross at that lean, the upright lines are at right angles to it, and one fan ray lies along the horizon rather than beside it.
- Step 5: the text names a tilt of about 3 degrees, and the horizon visibly tilts by 3 degrees.
- Step 6: no tilt sentence; the horizon is level and the guides are as before this feature.
- Step 7: no tilt sentence; the horizon is level and the guides are as before this feature.
- Step 8: "Floor grid" shows for two Xs with "Lines: Straight", and is set to Off. It disappears with "Lines: Curved". It does not show for three level points.
- Step 9: square-looking tiles fill the panel below the horizon and get smaller toward it. The grid lines run to the two crosses. No grid line crosses the horizon or the panel's edge. About four tiles fit across the near edge of the panel. The tiles stop a little below the horizon, and in the strip between them and the horizon one or more ordinary fan lines may remain. Among the tiles there are no fan lines, only the grid; above it the fans are drawn as usual.
- Step 10: 8 lines give two large tiles across the near edge, 96 give sixteen small ones. Every tile line is one tile from the next; none is skipped. The tiles stop a little below the horizon.
- Step 11: the grid uses the box's vanishing points; it does not line up with the box's bottom face, and that is expected.
- Step 12: one family of grid lines runs to the X; the other is level and gets closer together toward the horizon. The tiles look square.
- Step 13: the grid follows the tilted horizon: the lines across the view are parallel to it.
- Step 14: the grid is drawn above the horizon, on the ceiling side.
- Step 15: the old grid is gone; the fans and horizon are drawn again as in a draw without the grid.
- At 24 lines, a draw with the grid takes no more than about 3 s longer than the same draw without it. Record the times from steps 9 and 10 in Evidence for [[RISK-0002-Line-Insert-Speed]].

## Not this check
- Which fans and horizons are drawn for a set of marks: [[TST-0003-Guides-From-Marks-On-Device]].
- The rest of the guides screen's rows: [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- The grid maths in detail: the unit tests under [[TST-0001-Geometry-Unit-Tests]].

## Evidence (fill after running)
- Not run yet.
