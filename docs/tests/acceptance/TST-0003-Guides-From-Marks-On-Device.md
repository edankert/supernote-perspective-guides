---
type: "[[test]]"
id: TST-0003
title: "Guides drawn from marks on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: ""
last_verified: ""
covers: ["[[FEAT-0002-Two-And-Three-Point]]"]
issues: []
tasks: ["[[TASK-0010-Draw-Guides-Lasso-Button]]", "[[TASK-0011-Guides-On-Own-Layer]]", "[[TASK-0012-Run-Guides-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Fan-Draws-On-Device]]"]
area: "Drawing guides"
after: ["[[TST-0002-Fan-Draws-On-Device]]"]
---

# Guides drawn from marks on a Supernote

## Purpose
Shows that marks drawn with the device's shape tool place vanishing points and a panel, and that the guides land on a layer of their own.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
The plugin `PerspectiveGuides.snplg` with [[TASK-0011-Guides-On-Own-Layer]] is installed (Settings → Apps → Plugins → Add Plugin). A note is open on an empty page. The shape tool is selected.

## Steps
1. Draw a small circle near the middle of the page. Lasso it and tap "Draw guides". Choose 24 lines and tap "Draw".
2. Close the plugin screen and open the layer panel.
3. Hide the guides layer, then show it again. Delete it.
4. Draw two straight lines that would meet well off the right edge of the page if extended. Lasso both, tap "Draw guides", choose 24, tap "Draw".
5. Delete the guides layer. Draw a nearly horizontal line across the page and two lines that cross it, one far to the left and one far to the right. Lasso all three, tap "Draw guides", tap "Draw".
6. Delete the guides layer. Draw a rectangle about a quarter of the page in size with the shape tool. Lasso it together with the marks from step 5, tap "Draw guides", tap "Draw".
7. Lasso two parallel lines and tap "Draw guides".
8. Write down the report after each draw: inserted, failed, total time, slowest line.

## Expect
- Step 1: the screen says it found 1 vanishing point; after drawing, the lines fan out from the circle's centre to the page edges, with vertical lines across the page.
- Step 2: the guides are on a layer of their own, not on the layer the circle is on.
- Step 3: hiding the layer hides every guide; deleting it removes every guide.
- Step 4: all 24 lines cross the page, fanning towards a point off the right edge.
- Step 5: the screen says it found 2 vanishing points; the guides show the horizon, a fan from each point, and vertical lines.
- Step 6: the same guides as step 5, but every line stops at the rectangle's edges.
- Step 7: the screen says the lines are parallel and draws nothing.

## Not this check
- The fixed-point fan from the toolbar "Perspective" button is [[TST-0002-Fan-Draws-On-Device]].
- The maths for reading marks, clipping and spreading lines is in the unit tests ([[TST-0001-Geometry-Unit-Tests]]).
- 3-point with an off-page third point waits on an open question in [[FEAT-0002-Two-And-Three-Point]].

## Evidence (fill after running)
