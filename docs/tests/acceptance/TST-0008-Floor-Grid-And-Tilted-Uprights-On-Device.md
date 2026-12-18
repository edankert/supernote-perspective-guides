---
type: "[[test]]"
id: TST-0008
title: "Floor grid and tilted upright lines on a Supernote"
status: active
owner: user:edwin
created: 2026-12-12
updated: 2026-12-15
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: ""
last_verified: ""
covers: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
issues: []
tasks: ["[[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]]", "[[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]]", "[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]", "[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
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
readiness_for: {supernote: {kind: decision, reason: "Not part of the 2026-12-17 tablet run. The note records an earlier pass (mark: done) that is not in the ledger yet; Edwin decides whether to carry it over.", result: excused}}
---

# Floor grid and tilted upright lines on a Supernote

## Purpose
Shows these things on the device. Upright lines stay at right angles to a tilted horizon. One cross whose flatter bar leans gives a horizon at exactly that lean. The "Floor grid" row adds lines across the floor that get closer toward the horizon, over the same fan of lines as with the row off. Fish-eye guides draw their spokes closer together near the horizon, and lean with a leaning cross. With "Spokes: Bent", a "Bend" row sets whether the spokes curve toward the upright line or toward the horizon. Curved guides from two crosses or a box put the curves from each point on the horizon closer together near the horizon.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
The plugin `PerspectiveGuides.snplg` with this feature (build 1.1.13 or later) is installed (`npm run install:device`). Note pages with the 4-horizontal-panels comic template; each step uses a fresh, empty panel unless it says "again". Marks are drawn with the Smart Straight Line feature, which shows each line's angle in degrees while it is drawn. "Lines" is "Straight" and "Number of lines" is 24 unless a step says otherwise.

## Steps
1. **Two points at different heights.** Draw two Xs, the right one clearly higher than the left. Lasso them, tap "Draw guides", leave "Vertical lines: On", and tap "Draw".
2. **Two points at the same height.** Draw two Xs at the same height. Lasso them and draw guides with the same settings.
3. **Uprights off.** Draw again in the panel of step 1 with "Vertical lines: Off".
4. **A tilted cross.** Draw one "+" whose flatter bar the Supernote shows at about 15 degrees. Lasso it, open "Draw guides", read the text above the rows, and draw with "Vertical lines: On".
5. **A slightly tilted cross.** Draw one "+" whose flatter bar the Supernote shows at about 3 degrees. Lasso it, read the text above the rows, and draw.
6. **A level cross.** Draw one "+" whose flatter bar the Supernote shows at 0 degrees. Lasso it, read the text above the rows, and draw.
7. **An X.** Draw one X (bars at about 45 degrees). Lasso it, read the text above the rows, and draw.
8. **Grid row shown or not.** Lasso two Xs and open "Draw guides" with "Lines: Straight"; then switch to "Lines: Curved" (with "2-point" chosen, then with "4-point"). Then lasso three Xs that are all level points and open "Draw guides".
9. **Grid from two crosses.** Draw two Xs at the same height, above the panel's middle. Lasso them, turn "Floor grid" on, and draw. Time the draw.
10. **Grid with a small and a large "Number of lines".** Draw again in the panel of step 9 with "Number of lines" at 8, then again at 96. Time the draw at 96.
11. **Grid from a box.** Draw a box in perspective. Lasso it, turn "Floor grid" on, and draw.
12. **One-point grid.** Draw one X above the panel's middle. Lasso it, turn "Floor grid" on, and draw.
13. **Grid under a tilted cross.** Draw one "+" leaning about 15 degrees, above the panel's middle. Lasso it, turn "Floor grid" on, and draw.
14. **Horizon below the panel.** Draw a panel frame (four straight lines), and two Xs at the same height below its bottom edge. Lasso the frame and the Xs, turn "Floor grid" on and draw.
15. **Grid off again.** Draw again in the panel of step 9 with "Floor grid" off.
16. **Fish-eye guides with "Floor grid" on.** Draw one X above the panel's middle. Lasso it, open "Draw guides", switch to "Lines: Curved", and look for the "Floor grid" row. Turn it on and draw; then draw again in the same panel with it off. Look at the spokes: they are closer together near the horizon than near the upright line.
17. **4-point curved grid with "Floor grid" on.** Draw two Xs at the same height in a comic panel, about 100 px in from each side. Lasso them, switch to "Lines: Curved", choose "4-point", and look for the "Floor grid" row. Turn it on and draw; draw again in the same panel with it off; then choose "2-point" and look for the row. Repeat with the right X clearly higher than the left, and with two Xs low in a tall panel so the panel reaches below the circle through them.
18. **Fish-eye guides under a leaning cross.** Draw one "+" whose flatter bar the Supernote shows at about 15 degrees, with its centre in the panel. Lasso it, switch to "Lines: Curved", and draw with "Floor grid" off; then draw again in the same panel with it on.
19. **Bent spokes and the "Bend" row.** Draw one X above the panel's middle. Lasso it, open "Draw guides", switch to "Lines: Curved", and choose "Spokes: Bent". Look for a row "Bend" below "Spokes" and read its text and the "Spokes" text. Draw with "To vertical"; draw again in a fresh panel with "To horizon". Repeat with a "+" leaning about 15 degrees. Count the rows on the screen, and read every row's one-line text on the screen (build 1.1.14 reworded all twelve), checking that each stays on one line. Choose "Black" for "Line colour" and read its text.
20. **Curves from two crosses and from a box.** Draw two Xs at the same height, about 100 px in from each side of a comic panel. Lasso them, open "Draw guides", switch to "Lines: Curved", choose "Type: 2-point", and draw. Then draw a box in perspective in a fresh panel, lasso it, keep "Lines: Curved", and draw. Look at the curves from each of the two points on the horizon, and at the curves from the third point.
21. **A long leaning horizon with one line across it.** Draw one long straight line across most of a comic panel (over 250 px, the Supernote showing about 5 degrees), and one other line across it at about a right angle, also over 250 px. Lasso both, open "Draw guides", read the text above the rows, and draw with "Vertical lines: On". Then draw two long lines that meet at about 50 degrees, lasso them and read the text.

## Expect
- Step 1: the dark grey horizon runs through both Xs and tilts; every upright line is at right angles to it, and the upright lines cover the panel.
- Step 2: the horizon is level and the upright lines are straight up the page, as before this feature.
- Step 3: no upright lines; the horizon and the fans are as in step 1.
- Step 4: the text says "Tilted horizon: 15 degrees" (or the angle the Supernote showed). The horizon runs through the cross at that lean, the upright lines are at right angles to it, and one fan ray lies along the horizon rather than beside it.
- Step 5: the text names a tilt of about 3 degrees, and the horizon visibly tilts by 3 degrees.
- Step 6: no tilt sentence; the horizon is level and the guides are as before this feature.
- Step 7: no tilt sentence; the horizon is level and the guides are as before this feature.
- Step 8: "Floor grid" shows for two Xs with "Lines: Straight", and is set to Off. With "Lines: Curved" it is hidden for "2-point" and shows for "4-point". It does not show for three level points.
- Step 9: the fans from the two crosses are the same lines as in step 15 with the row off, and they are closer together near the horizon (about 2 degrees apart there, about 20 straight away from it). The grid adds lines across the floor, parallel to the horizon, wide apart near the viewer and closer toward the horizon. At 24 lines the first line across is a third of the way from the panel's far edge to the horizon. They stop a little below the horizon, where two would be within 8 px of each other, and the fan goes on to the horizon. No line crosses the horizon or the panel's edge.
- Step 10: 8 lines give few fan lines and few lines across, 96 give many of both. The lines across are equal steps on the floor and none is skipped. The fan has about a third more lines than "Number of lines" in each case.
- Step 11: the fans and the lines across come from the box's vanishing points; the lines across do not line up with the box's bottom face, and that is expected.
- Step 12: the fan from the X is the same as with the row off. The lines across are level and get closer together toward the horizon. The first line across is a third of the way to the horizon at 24 lines, at the same height as in step 9 with two points.
- Step 13: the lines across follow the tilted horizon: they are parallel to it. The fan is the same as with the row off.
- Step 14: the lines across are drawn above the horizon, on the ceiling side.
- Step 15: the lines across are gone; the fans and horizon are the same as in step 9.
- Step 16: with "Lines: Curved" and one cross, the "Floor grid" row shows. With it on, the arcs across below the horizon are wide apart near the viewer and close up toward the horizon, and the arcs start at the panel's far bottom corner, so both the bottom left and the bottom right corners of the panel have arcs across (build 1.1.6 left a gap there). With it off, the guides are as before: arcs across spread evenly. The row does not show for curved guides from a box. The spokes are closer together near the horizon, none lies within about 1 degree of it, and there are about a third more than "Number of lines" of them (32 at 24).
- Step 17: with "4-point" the "Floor grid" row shows; with "2-point" it is hidden. With the row on, the arcs across below the horizon are wide apart near the viewer and close up toward the horizon, also when the pair is tilted; with it off they are spread evenly. In the tall panel, the arcs across beyond the circle through the two Xs stay evenly spread. The horizon, the arcs through the top and bottom points and the upright line are the same with the row on or off. The draw takes about 0.4 s longer with the row on (5 or 6 more curves).
- Step 18: the horizon, the arcs, the spokes and the floor arcs all lean with the cross, as one picture turned about the centre; the circle keeps its centre and size. With the row on, the floor arcs follow the leaning horizon too.
- Step 19: with "Spokes: Straight" the "Bend" row is hidden; with "Spokes: Bent" it shows right below "Spokes", on "To vertical" (builds 1.1.12 and 1.1.13 said "To upright"). The "Spokes" text says "The lines from the vanishing point. Straight is true to a lens; Bent is for effect." and the "Bend" text says "Which way bent spokes curve: up toward the vertical, or flat toward the horizon." (build 1.1.14; earlier builds had longer texts that said "upright"). Every row's text fits on one line, and "Line colour" shows "The colour of the guide lines. Light grey is the easiest to draw over." for every colour, black included, with no warning. With "To vertical" every spoke curves toward the vertical line, with "To horizon" toward the horizon, and no two neighbours curve toward each other; the spokes along the horizon and the upright stay straight. With the leaning cross the bent picture leans with it. Ten rows still fit the screen (about 94 units a row, worked out and not yet seen). The number of curves is the same as with straight spokes.
- Step 20: the curves from each of the two points on the horizon are closer together near the horizon and wider apart toward the upright, as the straight fan's lines are. None lies on the horizon, and the two sides of the upright mirror each other. The curves from the point above or below (the upright direction) are evenly spread. The number of curves is about the same as before build 1.1.13. The draw takes about the same time (0.4 s longer with two points outside the panel).
- Step 21 ([[TASK-0111-A-Long-Leaning-Horizon-Line-Sets-The-Tilt]], build 1.2.13 or later): the text names a tilted horizon of about 5 degrees, the horizon runs through the crossing at that lean, and the upright lines are at right angles to it. The two lines at 50 degrees give no tilt sentence and a level horizon.
- Every straight guide, with the grid on or off: the lines from a point on the horizon are closer together near the horizon, and there are about a third more than "Number of lines" of them.
- At 24 lines, a draw with the grid takes no more than about 3 s longer than the same draw without it. Record the times from steps 9 and 10 in Evidence for [[RISK-0002-Line-Insert-Speed]].

## Not this check
- Which fans and horizons are drawn for a set of marks: [[TST-0003-Guides-From-Marks-On-Device]].
- The rest of the guides screen's rows: [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- The grid maths in detail: the unit tests under [[TST-0001-Geometry-Unit-Tests]].

## Evidence (fill after running)
- 2026-12-15, run by Edwin on the Supernote ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]). His words: "Both the stay awake and tghe floor-grid have been run on the tablet, so remove any references to this. Do not change the cross rule, mark for future. ... I have done the device run." He gave no result per step. His one finding is that a long leaning line with one line across it gives no tilt (the crosses of steps 4 to 7); it is kept for a later version as [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]] and [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]], and 1.2.0 keeps the rule.
- Choices of the planner on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]: Edwin ran the build and raised only the cross-length point; no other choice was overruled.
- Draw times from the tablet's log of 2026-12-15 (`PGTIME draw: insertElements`): 75 elements in 6919 ms, 60 in 7715 ms, 49 in 5136 ms and 101 in 10463 ms. The log does not say which draws had "Floor grid" on or what "Number of lines" was, so it holds no full floor-grid draw at 24 or 96 lines; those two times for steps 9 and 10 were not recorded. The times are in [[RISK-0002-Line-Insert-Speed]].
- `mark: done` records that Edwin ran the check, as on [[TST-0002-Fan-Draws-On-Device]] and [[TST-0007-Drawn-Panels-On-Device]]. It is not a per-step pass: he gave no result per step, and the note rests at `active`.
