---
type: "[[test]]"
id: TST-0004
title: "Curved guides drawn on a Supernote"
status: active
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: []
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: ""
last_verified: ""
covers: ["[[FEAT-0003-Curved-Guides]]", "[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
issues: []
tasks: ["[[TASK-0023-Draw-Curves-And-Screen-Choices]]", "[[TASK-0024-Run-Curved-Guides-On-Device]]", "[[TASK-0025-Curved-Guides-From-A-Box]]", "[[TASK-0027-Curves-Meet-At-The-Marks]]", "[[TASK-0028-Fish-Eye-Fills-The-Panel]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
area: "Drawing guides"
after: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Curved guides drawn on a Supernote

## Purpose
Shows that the guides screen draws fish-eye and four-point guides as smooth curves, that they stop at panels and template lines, and that the new choices show only when they apply.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
The plugin `PerspectiveGuides.snplg` at version 0.0.25 or later (the version that has [[TASK-0027-Curves-Meet-At-The-Marks]] and [[TASK-0028-Fish-Eye-Fills-The-Panel]]) is installed (`npm run install:device`). A note is open on an empty page with no template lines, and a second page uses a template with boxes (for example the comic template).

## Steps
1. Draw a frame about half the page wide with the line tool, and a small X in its middle. Lasso both, tap "Draw guides". Choose "Lines: Curved", 24 lines, and tap "Draw".
2. Lasso the same marks again, tap "Draw guides", choose "Spokes: Bent" and tap "Draw".
3. Delete the guides layer. Draw a circle with the circle tool, larger than a quarter of the page's width, around a small X. Lasso both, tap "Draw guides", choose "Lines: Curved" and tap "Draw".
4. Delete the guides layer. Draw a frame and, inside it, two small Xs at the same height near its left and right edges. Lasso them, tap "Draw guides", choose "Lines: Curved" and "Two points: Both ends", and tap "Draw". Repeat with the right X drawn a little higher than the left. Then repeat with "Two points: Two directions".
5. Lasso four Xs, tap "Draw guides" and choose "Lines: Curved". Then choose "Lines: Straight". Then lasso three Xs in a triangle, choose "Lines: Curved" and tap "Draw".
6. On the template page, put one X inside a box of the template. Lasso it, tap "Draw guides", choose "Lines: Curved" and tap "Draw".
7. Close and reopen the plugin's guides screen with any marks.
8. Write down the report after each draw: inserted, failed, total time.
9. Draw a box with two vanishing points (a level face) and a box with three (a corner). Lasso each, tap "Draw guides", choose "Lines: Curved" and tap "Draw". With the two-point box, also choose "Two points: Both ends": the four-point grid passes through both of the box's points.

## Expect
- Step 1: the guides are straight spokes from the X and two sets of smooth arcs, centred on the X. With no circle drawn, the circle reaches the frame's corner farthest from the X, so the guides fill the whole frame. The level line through the X is dark grey. "Spokes" shows; "Vertical lines" does not. The draw takes about 5 s or less.
- Step 2: the old guides in the frame are replaced. The spokes bend between the level and upright lines; the level, upright and 45-degree spokes stay straight.
- Step 3: the circle drawn by hand sets the size and place of the grid, and its centre is the grid's centre.
- Step 4: with "Both ends", arcs run through both Xs, and a second set runs through points above and below the middle; the horizon through the Xs is a straight dark grey line. With the right X higher, the whole grid tilts with the horizon. With "Two directions", two families meet exactly at the two Xs, as they do for a box with two points. "Spokes" does not show.
- Step 5: with four Xs and Curved, the screen says curved guides need one point (fish-eye), two points on a horizon, or three points, and "Draw" is disabled. With Straight, "Draw" is enabled again. Three Xs in a triangle draw three families that meet at the three Xs.
- Step 6: the curves stop at the box's lines and do not cross into the next box; there are no tiny leftover pieces.
- Step 7: the "Lines" and "Spokes" choices are as they were last set.
- Step 9: each family of curves meets exactly at its box point, and the horizon is a dark grey line. A drawing takes about 6 s or less.

## Not this check
- Straight guides, panels from frames and the "Vertical lines" choice are [[TST-0003-Guides-From-Marks-On-Device]].
- The curve maths and cutting are in the unit tests ([[TST-0001-Geometry-Unit-Tests]]).

## Evidence (fill after running)
Partly run, 2026-12-10, version 0.0.25, on Edwin's Supernote (Probe note, pages 2 and 4). Edwin's words after trying it: "I have tried it, it looks fantastic." A screenshot taken right after shows page 2 with all four panels drawn by 0.0.25: `/private/tmp/claude-502/s/522775177244/scratchpad/final.png`. Screenshots of page 4 (boxes) from 0.0.22 to 0.0.24 are in the notes of [[TASK-0025-Curved-Guides-From-A-Box]] and [[TASK-0027-Curves-Meet-At-The-Marks]]. Edwin ran the steps on the Probe pages' own marks, not by the numbered steps below, so each step is recorded by what the screenshot shows.

| Step | Result |
| - | - |
| 1 | Seen in part. Page 2 panel 2 (one cross, fish-eye) fills its panel with spokes and two arc families. Straight spokes only. The frame-and-X marks of the step were not drawn, and the draw time was not read. |
| 2 | Not seen. Bent spokes were not tried on the device. |
| 3 | Not seen. No large circle was drawn on the device. |
| 4 | Seen in part. Page 2 panel 1 (two crosses on a horizon) and panel 3 (two X marks on a tilted line) show families meeting at the marks. Which "Two points" choice each used, and the right-X-higher repeat, were not recorded. |
| 5 | Seen in part. Page 2 panel 4 (three crosses in a blunt triangle) draws three families that meet at the crosses. The four-cross message and the disabled "Draw" were not recorded. |
| 6 | Not seen. No curve was drawn in a template box. |
| 7 | Not seen. |
| 8 | Not recorded. No inserted, failed or time figures were read. |
| 9 | Seen on 0.0.22 to 0.0.24 (page 4 boxes, in the task notes), not on 0.0.25. Edwin was "not sure" about 0.0.23; the fit in 0.0.24 was built for that. Page 4 was not checked again on 0.0.25. |

What Edwin still needs to check before this test is settled: step 2 (bent spokes), step 3 (a drawn large circle), step 6 (cutting at template lines), step 8 (the draw time, 5 s or less for 24 curves, and about 6 s for a box), the four-cross message in step 5, and step 9 on 0.0.25. No verdict is recorded here: the repo has no release ledger, so the test settles with `mark: done` and `verdict_date:` once those are seen, as [[TST-0002-Fan-Draws-On-Device]] did.
