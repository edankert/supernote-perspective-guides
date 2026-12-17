---
type: "[[test]]"
id: TST-0003
title: "Guides drawn from marks on a Supernote"
status: active
owner: user:edwin
created: 2026-12-09
updated: 2026-12-17
source: []
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: ""
last_verified: ""
covers: ["[[FEAT-0002-Two-And-Three-Point]]"]
issues: []
tasks: ["[[TASK-0010-Draw-Guides-Lasso-Button]]", "[[TASK-0011-Guides-On-Own-Layer]]", "[[TASK-0012-Run-Guides-On-Device]]", "[[TASK-0017-Guides-Stop-At-Template-Lines]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Fan-Draws-On-Device]]", "[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]"]
area: "Drawing guides"
after: ["[[TST-0002-Fan-Draws-On-Device]]"]
---

# Guides drawn from marks on a Supernote

## Purpose
Shows that straight-line marks give the right vanishing points and panels, and that the straight guides land on a layer of their own that the user can hide or delete in one go. It also records how long each draw takes on the device.

> [!note] Once [[FEAT-0011-Automated-Device-Checks]] is built, its Jest tests and its scripted tablet run replace the manual run of the steps it classes A and B; until then this is run by hand as written.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
- Perspective Guides 1.2.0 is installed on the Supernote. It is the released build; no new build is needed.
- A standard note is open. Pages A, B and C use the blank template, with no template lines.
- A PDF document with at least one blank page is on the tablet, for step 15.
- Every mark is drawn with Smart Straight Line: hold the pen still at the end of a stroke until the line straightens.
- "Draw guides from" some marks means: lasso the marks, tap "Draw guides" in the lasso menu, then tap "Draw" without changing any row.
- The guides screen starts with these values unless a step says otherwise: "Old guides: Replace", "Number of lines: 24", "Line colour: dark grey", "Horizon: Thick", "Lines: Straight", "Vertical lines: ON", "Floor grid: OFF", "Layer: Guides".
- Draw times come from the tablet's log, read over USB with `adb logcat -d | rg PGTIME`. The person watching over USB reads them after each draw; the person at the tablet does nothing for them. See "Timings" below.

## Steps
1. On page A, draw a small X near the middle of the page. Lasso it and tap "Draw guides".
2. Tap "Draw".
3. Open the Layers panel from the toolbar.
4. Close the Layers panel and tap undo once.
5. Tap redo once.
6. Open the Layers panel and hide the "Guides" layer.
7. Show the "Guides" layer again.
8. Delete the "Guides" layer.
9. In the top quarter of page A, draw two long lines that would meet well off the right edge of the page if they were extended. Draw guides from the two lines.
10. In the bottom quarter of page A, draw a nearly level line across the page and two lines that cross it, one far to the left and one far to the right. Draw guides from these three lines.
11. On page B, draw a frame in the top half of the page: four straight lines whose ends meet at the corners. Draw a small X inside it. Draw guides from the frame and the X.
12. On page B, draw a second frame in the bottom half of the page with a small X inside it. Draw guides from the second frame and its X.
13. Lasso the first frame and its X again, tap "Draw guides", set "Number of lines" to 48 and tap "Draw".
14. In a top corner of page C, draw two parallel lines. Lasso them and tap "Draw guides".
15. Open the PDF, draw a small X on a blank page and draw guides from it. Close the PDF and open it again.
16. In the middle of page C, draw one face of a box in perspective: four lines joined end to end, with the top and bottom edges slanting towards each other. Lasso it and tap "Draw guides".
17. Tap "Draw".
18. Lower on page C, draw a box corner that shows three faces. Draw guides from it.
19. Next to the box of step 16, write a short word by hand. At once, lasso the box together with the word and draw guides from them.

## Expect
- Step 1: the screen says "Found 1 vanishing point." The rows are Old guides, Number of lines, Line colour, Horizon, Lines, Vertical lines, Floor grid, Panel edges and Layer, with the values listed under Setup.
- Step 2: a bar of blocks fills above the Draw button, and then the screen closes by itself. Guide lines fan out from the crossing of the X to the edges of the page, with vertical lines across the page and a black horizon through the X.
- Step 3: the panel lists a layer "Guides" above "Main Layer", and the guides are on "Guides".
- Step 4: write down what one undo removes: one line, every guide, or something else.
- Step 5: what the undo removed comes back.
- Step 6: every guide disappears, and the X stays.
- Step 7: every guide comes back.
- Step 8: every guide is gone, and the X stays.
- Step 9: the screen said "Found 1 vanishing point." Every fan line crosses the page and runs towards one point off the right edge.
- Step 10: the screen said "Found 2 vanishing points." The guides show the horizon through both crossings, a fan from each crossing, and vertical lines. The guides of step 9 are gone, because "Old guides: Replace" removed them.
- Step 11: the screen said "Found 1 vanishing point." and named the frame's size, for example "Panel 1200 × 900 px.", and showed no "Panel edges" row. Every guide stays inside the first frame.
- Step 12: the second frame fills with its own guides, and the first frame's guides are still there.
- Step 13: the first frame gets the denser guides, with none of its old guides left. The second frame's guides are unchanged.
- Step 14: the screen says "Two of the lines you selected run parallel, or nearly so, so they never meet on the page. Redraw one of them at a clearer angle." The Draw button is greyed out.
- Step 15: the screen showed "Guides go on the current layer of this document." and had no Old guides, Panel edges or Layer row. The guides are on the PDF page, and they are still there after the PDF is opened again.
- Step 16: the screen says "A box: 2 vanishing points" and says whether the points are on or off the page. No question is asked.
- Step 17: the guides fan from both points, also from a point off the page, with vertical lines.
- Step 18: the screen said "A box: 3 vanishing points". The guides fan from all three points, and no separate vertical lines are added.
- Step 19: the "Draw guides" item was in the lasso menu, and the guides come from the box alone. After the screen closes, the handwritten word is still on the page.

## Timings
The person watching over USB records these from `adb logcat -d | rg PGTIME` after steps 2, 10, 11, 13, 17 and 18. Nothing here needs the person at the tablet.
- The whole draw: from the line "PGTIME awake: asked for …" to the line "PGTIME awake: released". The README says a draw takes about 20 s.
- The lines drawn: the number and the time in the line "PGTIME draw: insertElements N … ms". One such line per draw shows the guides went in one batch.
- Removing old guides: the "PGTIME draw: deleteElements" line, when there is one.
- Reading the template, on a page that has one: the "PGTIME panel: template" line.

## Dropped steps
- The old step 11, "write down the report after each draw", is dropped: the screen now closes after a clean draw, so the report is never seen. The draw times come from the device log instead (see Timings).
- The old expectation "24 lines take about 3 seconds" is dropped: a point now gets about a third more lines than "Number of lines", and a draw also saves the note and removes old guides. The log times replace it.
- The old step 3 is split into steps 3 to 8, one action each.

## Not this check
- The toolbar "Perspective" fan: [[TST-0002-Fan-Draws-On-Device]] for the lines, and [[TST-0005-Redesigned-Guides-Screen-On-Device]] for its screen.
- Curved guides: [[TST-0004-Curved-Guides-On-Device]].
- The guides screen's rows, the layer choice and "Old guides: Keep": [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- Template panels and lines drawn on the page as panel edges: [[TST-0007-Drawn-Panels-On-Device]].
- The floor grid and a tilted horizon: [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]].
- The maths for reading marks, clipping and spreading lines is in the unit tests ([[TST-0001-Geometry-Unit-Tests]]).
- 3-point with an off-page third point waits on an open question in [[FEAT-0002-Two-And-Three-Point]].

## Evidence (fill after running)

### 2026-12-17, version 1.2.0
Run by: . Watched over USB by: . The run sheet is [[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]].

| Step | Result |
| - | - |
| 1 | |
| 2 | |
| 3 | |
| 4 | |
| 5 | |
| 6 | |
| 7 | |
| 8 | |
| 9 | |
| 10 | |
| 11 | |
| 12 | |
| 13 | |
| 14 | |
| 15 | |
| 16 | |
| 17 | |
| 18 | |
| 19 | |

Timings from the log:

| Step | Whole draw | insertElements | Other lines |
| - | - | - | - |
| 2 | | | |
| 10 | | | |
| 11 | | | |
| 13 | | | |
| 17 | | | |
| 18 | | | |
