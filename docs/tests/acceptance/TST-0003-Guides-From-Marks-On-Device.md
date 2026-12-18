---
type: "[[test]]"
id: TST-0003
title: "Guides drawn from marks on a Supernote"
status: active
owner: user:edwin
created: 2026-12-09
updated: "2026-12-17"
source: []
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: "npm test -- __tests__/device-checks -t TST-0003"
hand_steps: [2, 3, 4, 5, 6, 7, 8, 10, 15, 19]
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
related: ["[[TST-0002-Fan-Draws-On-Device]]", "[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]", "[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]", "[[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]"]
area: "Drawing guides"
after: ["[[TST-0002-Fan-Draws-On-Device]]"]
---

# Guides drawn from marks on a Supernote

## Purpose
Shows that straight-line marks give the right vanishing points and panels, and that the straight guides land on a layer of their own that the user can hide or delete in one go. It also records how long each draw takes on the device.

> [!note] Since 2026-12-17 most steps of this check run on the computer, in `npm test` and CI ([[FEAT-0011-Automated-Device-Checks]]). `command:` runs those tests, and `hand_steps:` lists the steps that still need the tablet: 2, 3, 4, 5, 6, 7, 8, 10, 15, 19. Edwin tests those steps in the cockpit's release test, section "Guides on the tablet" (`docs/tests/acceptance/release-test/guides-on-the-tablet.md`), and each result goes to the ledger. "Where each step is checked" below names the test for each step.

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
- The screen says "Found 1 vanishing point." The rows are Old guides, Number of lines, Line colour, Horizon, Lines, Vertical lines, Floor grid, Panel edges and Layer, with the values listed under Setup.
- A bar fills, then the screen closes. A fan runs from the X to the page edges, with vertical lines and a black horizon.
- The panel lists a layer "Guides" above "Main Layer", and the guides are on "Guides".
- Write down what one undo removes: one line, every guide, or something else.
- What the undo removed comes back.
- Every guide disappears, and the X stays.
- Every guide comes back.
- Every guide is gone, and the X stays.
- The screen said "Found 1 vanishing point." Every fan line crosses the page and runs towards one point off the right edge.
- "Found 2 vanishing points." A horizon through both crossings, a fan from each, vertical lines. The guides from the top two lines are gone. The guides run past the X of step 1 without a gap.
- The screen said "Found 1 vanishing point." and named the frame's size, for example "Panel 1200 × 900 px.", and showed no "Panel edges" row. Every guide stays inside the first frame.
- The second frame fills with its own guides, and the first frame's guides are still there.
- The first frame gets the denser guides, with none of its old guides left. The second frame's guides are unchanged.
- The screen says "Two of the lines you selected run parallel, or nearly so, so they never meet on the page. Redraw one of them at a clearer angle." The Draw button is greyed out.
- "Guides go on the current layer of this document." shows, with no Old guides, Panel edges or Layer row. The guides stay after reopening.
- The screen says "A box: 2 vanishing points" and says whether the points are on or off the page. No question is asked.
- The guides fan from both points, also from a point off the page, with vertical lines.
- The screen said "A box: 3 vanishing points". The guides fan from all three points, and no separate vertical lines are added.
- "Draw guides" was in the lasso menu. The guides come from the box alone, and the handwritten word is still on the page.

## Where each step is checked
Each step is settled by the computer test named here, by a line of [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]], or by both. A step with a test only is not done on the tablet. A step with both has a test for what the plugin asks the tablet to do, and a line for what the tablet then shows. The tests run in `npm test` and in CI; the test names below are the Jest names.

The "Tablet sheet" column names the lines of the old run sheet, which the cockpit release test replaced on 2026-12-17 ([[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]). The steps with a line there are the steps in `hand_steps:`.

Of 19 steps, 9 are computer only, 5 are both, and 5 are tablet only.

| Step | Computer test | Tablet sheet |
| - | - | - |
| 1 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0003.1, TST-0005.1 (step 1): one X gives the title, the sentence, the rows in order and a Draw button" | None |
| 2 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.2 (step 6, computer part): Draw fills the bar and closes the screen; the note holds a fan to the page edges, vertical lines and a black horizon" | Line 1 |
| 3 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.3 (step 7, computer part): insertLayer makes "Guides" above "Main Layer", and every inserted element is on it" | Line 2 |
| 4 | None | Line 3 |
| 5 | None | Line 4 |
| 6 | None | Line 5 |
| 7 | None | Line 6 |
| 8 | None | Line 8 |
| 9 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.9 (step 13): two converging lines give one point right of the page; every inserted line goes through it or is vertical, and the layer is made" | None |
| 10 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.10 (step 14, computer part): drawing again deletes exactly the guides of step 13, and the note then holds a horizon, two fans and vertical lines"; "TST-0003.10 (step 10, computer part): an X on Main Layer inside the template box does not stop the guides" | Line 7 |
| 11 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.11 (step 15): a frame and an X give the panel sentence and no "Panel edges" row, and every inserted point lies inside the frame" | None |
| 12 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.12 (step 16): a second frame deletes nothing in the first, and every new element lies inside the second" | None |
| 13 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.13 (step 17): 48 lines in the first frame delete exactly its old guides; the second frame's elements stay" | None |
| 14 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0003.14 (step 18): two parallel lines give the sentence about parallel lines and a greyed-out Draw" | None |
| 15 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.15 (step 19, computer part): in a PDF the screen says so, shows no layer rows, and the lines go through insertPageElements" | Line 21 and 22 |
| 16 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0003.16 (step 20): a box face says how many points it gives and whether they are on the page, with no question" | None |
| 17 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.17 (step 21): a box face gives fans from both box points, one of them off the page, and vertical lines" | None |
| 18 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.18 (step 22): a box corner showing three faces gives fans from three points and no separate vertical lines" | None |
| 19 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0003.19 (step 23, computer part): a lasso with a box face and a handwritten word draws from the box alone, and no delete touches the word" | Line 19 and 20 |

## Timings
The person watching over USB records these from `adb logcat -d | rg PGTIME` after step 2, the first draw of the release test. Nothing here needs the person at the tablet. Steps 10, 11, 13, 17 and 18 now run on the computer, which cannot time the tablet, so their draws are no longer timed.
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
- 3-point with an off-page third point: decided on 2026-12-10 in [[FEAT-0002-Two-And-Three-Point]], "Points off the page" (a box gives the points). The box steps 16 to 18 check it.

## Evidence (fill after running)

### 2026-12-17, version 1.2.0
Results are not written here. Edwin records each tablet step in the cockpit's release test, and the result goes to the ledger, `docs/releases/ledgers/WORKING-supernote.json`. A step checked only on the computer has CI's run of the test named under "Where each step is checked" as its result.

Timings from the log, written here by the person watching over USB:

| Step | Whole draw | insertElements | Other lines |
| - | - | - | - |
| 2 | | | |

## Decision record

> [!note] Answered in the bar, asked by user:edwin — 2026-12-17 (user:edwin)
> Check Guides drawn from marks on a Supernote
> → Decline
