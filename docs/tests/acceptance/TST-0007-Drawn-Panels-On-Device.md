---
type: "[[test]]"
id: TST-0007
title: "Guides fill panels drawn on the page, on a Supernote"
status: active
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Edwin, 2026-12-11, correcting the earlier answer: \"Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: ""
last_verified: ""
covers: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]"]
issues: []
tasks: ["[[TASK-0040-Panel-Edges-From-The-Page]]", "[[TASK-0041-Run-Drawn-Panels-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
area: "Panels"
after: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
readiness_for: {supernote: {kind: decision, reason: "Not part of the 2026-12-17 tablet run. The note records an earlier pass (mark: done) that is not in the ledger yet; Edwin decides whether to carry it over.", result: excused}}
---

# Guides fill panels drawn on the page, on a Supernote

## Purpose
Shows that guides fill the panel the page shows: a template box split by a drawn line gives two panels, a template line covered in white merges two boxes into one, and drawing again replaces guides only in the panel that holds the marks.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
The plugin `PerspectiveGuides.snplg` with [[TASK-0040-Panel-Edges-From-The-Page]] is installed (`npm run install:device`). A note page uses the 4-horizontal-panels comic template. On the Main Layer, with a pen about as thick as the template lines (the marks in the steps go on another layer, "Layer 2"):
- Box 1 is split into a left and a right panel by a straight line from its top line to its bottom line.
- The template line between box 2 and box 3 is covered with white pen from edge to edge, so boxes 2 and 3 read as one panel.
- Box 4 is left as the template draws it.

## Steps
1. In the left half of box 1, draw two Xs. Lasso them, tap "Draw guides", open "Panel edges", tick "Main Layer" and untick "Background Layer" (so only Main Layer is ticked), tap ‹, and tap "Draw".
2. In the right half of box 1, draw one X. Lasso it, draw guides with the same settings.
3. Erase the guides' marks, draw two new Xs in the left half of box 1, lasso them and draw again.
4. Inside the merged boxes 2 and 3, draw two Xs. Lasso them and draw guides with "Panel edges" on Main Layer only.
5. On Layer 2, draw a straight line across the merged panel, then draw guides again in it with "Panel edges" on Main Layer only.
6. Draw a closed freehand shape (a small loop) in box 4, put two Xs so that their midpoint falls inside the shape, lasso the Xs and draw guides. The guides fill the whole of box 4, because freehand strokes make no panel edge.
7. Draw two Xs in box 4 away from the shape, lasso them and draw guides with "Panel edges" on Main Layer only.
8. In the left half of box 1, draw two new Xs, lasso them and draw guides with "Panel edges" on "Background Layer" only (the template; untick Main Layer).

## Expect
- Step 1: the guides fill only the left half of box 1 and stop at the drawn line. The screen closes by itself after the draw.
- Step 2: the right half fills with its own guides. The left half's guides are still there.
- Step 3: the left half's old guides are replaced; the right half's guides are unchanged.
- Step 4: the guides cross the covered line and fill boxes 2 and 3 as one panel. They do not cross into box 1 or box 4.
- Step 5: the line on Layer 2 does not stop the guides, and neither does the white cover-up. The "Panel edges" row shows "Main Layer ›" with the description under it. Tapping it opens a "Panel edges" sub-page with ‹ back, listing the layers in the order of the Layers panel (top layer first; the layer the guides go on is not listed), then "Background Layer", with a tick on each source in use and no "None" line.
- Step 6: the guides fill the whole of box 4; the loop does not become the panel, because only straight lines make panel edges (Edwin, 2026-12-11: "the panel lines are always using straight lines").
- Step 7: the guides fill box 4 as in 1.0.0, and the loop does not stop them.
- Step 8: the guides fill the whole template box 1, ignoring the drawn divider. The screen closes by itself after the draw.

## Not this check
- Which guides are drawn for a given set of marks: [[TST-0003-Guides-From-Marks-On-Device]] (straight) and [[TST-0004-Curved-Guides-On-Device]] (curved).
- The guides screen's rows and layer choice: [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- Saving the page as a template: [[TASK-0042-Probe-Saving-The-Page-As-A-Template]] is a probe with no check.

## Evidence (fill after running)
- Build 1.0.5 (md5 807a159f998b238db81338cef43c56f1), run by Edwin on 2026-12-11 on his test page (Probe.note page 4, the 4-panel comic template, not the exact setup in Setup), with a screenshot over USB. Layers were chosen on the "Panel edges" page, Main Layer.
- Covers step 1 and step 4 in part: in the left half of the middle box, split by two straight dividers on the Main Layer, the guides stay inside the half and the horizon runs the full half width through the "+" mark. Not checked on this run: that the report names the panel, and the drawn marks being two Xs.
- Covers step 4 and step 5 in part: the bottom two boxes are joined by a wide white freehand stroke on the Main Layer. The guides cross the painted-out line, stay inside the joined panel, and the horizon runs edge to edge through both "+" marks.
- Covers step 5 in part: the "Panel edges" page lists Sketch above Main Layer, the order of Edwin's Layers panel, and a straight line on the Sketch layer did not stop the guides. Edwin: "the order is correct, sketch lines are ignored".
- Also seen: the top box's guides cover the whole page, because Edwin's white test cut opens that box's border. This is the expected result of a cut through the border, not a step of this check.
- Not run: step 2 (right half draws its own guides, the left half's stay), step 3 (draw again in one half; only that half's guides change), step 6 (closed freehand loop), step 7, step 8 ("Template only" and the report wording), and the "Panel edges" row text and description under the row. Earlier runs on 1.0.1 to 1.0.4 are in [[TASK-0041-Run-Drawn-Panels-On-Device]] Notes and do not count as a pass of these steps.
- Second run on 1.0.5, Edwin on 2026-12-11, verbatim: "1. works 2. works, 3. works, 4. works, 5. 60 secs with template, 35 secs after the template has been read". In the order I asked: the right half of the split box draws its own guides (step 2); drawing again in the left half changes only that half's guides (step 3); a closed freehand loop around the marks does not shrink the panel (step 6); "Template only" ignores the Main Layer lines (step 8, the guides part).
- Draw time: 60 s for the first draw on the page, when the template is read, and 35 s for each draw after. Before FEAT-0006 a draw of 24 guides took about 3 s. This is too slow to pass. Build 1.0.6 logs each step's time so the slow step can be found ([[TASK-0041-Run-Drawn-Panels-On-Device]]).
- Still not seen: step 7, the report wording in steps 1 and 8, and the text under the "Panel edges" row.
- Later the same day, the guides screen on 1.0.7 (screenshot over USB) shows the "Panel edges" row as "Main Layer ›", with the description under it: "Guides stop at the edges of the panel around your marks: the template's boxes plus the straight lines on this layer. White paint on this layer removes an edge. None: guides cover the whole page." Step 5's row text is seen.
- The report wording in steps 1 and 8 cannot be seen after a good draw. Since FEAT-0004 the screen closes by itself after a clean draw, so the report sentence shows only when a draw falls back to the whole page. Those two Expect lines are out of date. Only step 7 is left to run.
- Step 7, Edwin on 2026-12-11: "I tried step 7 already, that works." The guides fill box 4, and the loop does not stop them.
- Result: every step has now been seen on the device. Step 7 was run by Edwin on 2026-12-11 ("I tried step 7 already, that works"). The draw time that failed on 1.0.5 is fixed: about 19 s per draw on 1.0.8 and later, plus about 24 s for the template on the first draw ([[TASK-0044-One-Page-Read-Per-Draw]]), and the screen shows a progress bar meanwhile ([[TASK-0046-Show-Progress-While-Drawing]]). Edwin accepted the build on the device on 2026-12-11 (1.0.23): "That is it, let's release this as 1.1.0". `mark: done` records this; the check rests at `active` like the other acceptance checks, and its verdict for release 1.1.0 belongs in the release ledger.
