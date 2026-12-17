---
type: "[[test]]"
id: TST-0004
title: "Curved guides drawn on a Supernote"
status: active
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: []
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: "npm test -- __tests__/device-checks -t TST-0004"
hand_steps: [13]
last_verified: ""
covers: ["[[FEAT-0003-Curved-Guides]]", "[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
issues: []
tasks: ["[[TASK-0023-Draw-Curves-And-Screen-Choices]]", "[[TASK-0024-Run-Curved-Guides-On-Device]]", "[[TASK-0025-Curved-Guides-From-A-Box]]", "[[TASK-0027-Curves-Meet-At-The-Marks]]", "[[TASK-0028-Fish-Eye-Fills-The-Panel]]", "[[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]]", "[[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]", "[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]", "[[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]"]
area: "Drawing guides"
after: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Curved guides drawn on a Supernote

## Purpose
Shows that the guides screen draws fish-eye and four-point guides as smooth curves, that they stop at panels and template lines, and that the curved-only rows show only when they apply.

> [!note] Since 2026-12-17 most steps of this check run on the computer, in `npm test` and CI ([[FEAT-0011-Automated-Device-Checks]]). `command:` runs those tests, and `hand_steps:` lists the steps that still need the tablet: 13. Edwin tests those steps in the cockpit's release test, section "Guides on the tablet" (`docs/tests/acceptance/release-test/guides-on-the-tablet.md`), and each result goes to the ledger. "Where each step is checked" below names the test for each step.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
- Perspective Guides 1.2.0 is installed on the Supernote. It is the released build; no new build is needed.
- A standard note is open. Page D uses the blank template, with no template lines. Page E uses a template with boxes, for example the comic template.
- Every mark is drawn with Smart Straight Line: hold the pen still at the end of a stroke until the line straightens.
- "A frame" is four straight lines whose ends meet at the corners. Each step that draws a frame uses a free part of page D.
- "Draw guides from" some marks means: lasso the marks, tap "Draw guides" in the lasso menu, then tap "Draw" without changing any row.
- The guides screen starts with "Old guides: Replace", "Number of lines: 24", "Line colour: dark grey" and "Horizon: Thick". The rows "Lines", "Spokes", "Bend" and "Type" keep their last choice until the Supernote restarts the plugin.
- Draw times come from the tablet's log, read over USB with `adb logcat -d | rg PGTIME`. The person watching over USB reads them; the person at the tablet does nothing for them. See "Timings" below.

## Steps
1. On page D, draw a frame about half the page wide with a small X in its middle. Lasso both, tap "Draw guides", and choose "Lines: Curved".
2. Tap "Draw".
3. Lasso the same frame and X again, tap "Draw guides", and choose "Spokes: Bent".
4. Tap "Draw".
5. Lasso the same frame and X again, and tap "Draw guides".
6. Close the screen with ✕. On page D, draw a new frame with two small Xs at the same height, near its left and right edges. Lasso them with the frame and tap "Draw guides".
7. Choose "Type: 4-point" and tap "Draw".
8. In a new frame, draw two Xs with the right X a little higher than the left. Draw guides from them with "Type: 4-point".
9. Lasso the frame of step 6 with its two Xs again, tap "Draw guides", choose "Type: 2-point" and tap "Draw".
10. In a new frame, draw four Xs. Lasso them with the frame and tap "Draw guides".
11. Choose "Lines: Straight", then "Lines: Curved" again, and close the screen with ✕.
12. In a new frame, draw three Xs in a wide, flat triangle: two low Xs far apart and one X not far above them. Draw guides from them.
13. On page E, draw one X inside a box of the template. Draw guides from it.
14. On page D, draw a box in perspective with two vanishing points: one face, its top and bottom edges slanting towards each other. Lasso it, tap "Draw guides", choose "Type: 2-point" and tap "Draw".
15. Lasso the same box again, tap "Draw guides", choose "Type: 4-point" and tap "Draw".
16. On page D, draw a box corner that shows three faces. Draw guides from it.

## Expect
- A "Spokes" row (Straight) and a "Floor grid" row (OFF) show. "Vertical lines" and "Type" do not show.
- The guides are straight spokes from the X and two sets of smooth arcs centred on the X, and they fill the whole frame. The spokes are closer together near the horizon. The level line through the X is the horizon, drawn black and thick.
- A "Bend" row shows under "Spokes", set to "To vertical".
- The old guides in the frame are gone. The spokes next to the horizon and next to the upright line stay almost straight. The spokes halfway between them bend the most, away from the horizon.
- The screen opens with "Lines: Curved", "Spokes: Bent" and "Bend: To vertical", as they were last set.
- A "Type" row shows with "2-point" and "4-point". No "Spokes" row shows.
- One set of arcs runs through both Xs, and a second set runs through points above and below the middle. The horizon through the Xs is a straight black line.
- The whole grid tilts with the horizon through the two Xs.
- The old guides in that frame are gone. Two sets of curves meet exactly at the two Xs.
- The screen says "Curved guides need one point (fish-eye), two points on a horizon, or three points (a box or crosses). Choose Lines: Straight, or change the marks." The Draw button is greyed out.
- With "Lines: Straight" the sentence goes and the Draw button works.
- Three sets of curves meet at the three Xs. If the screen instead says "These three points cannot be the corners of a square box", write down the triangle's shape.
- The curves stop at the lines of the X's box. None crosses into the next box, and no tiny pieces are left over.
- Each set of curves meets exactly at its box point, and the horizon is a darker line through both points.
- The four-point grid passes through both of the box's points.
- Three sets of curves meet at the three box points.

## Where each step is checked
Each step is settled by the computer test named here, by a line of [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]], or by both. A step with a test only is not done on the tablet. A step with both has a test for what the plugin asks the tablet to do, and a line for what the tablet then shows. The tests run in `npm test` and in CI; the test names below are the Jest names.

The "Tablet sheet" column names the lines of the old run sheet, which the cockpit release test replaced on 2026-12-17 ([[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]). The steps with a line there are the steps in `hand_steps:`.

Of 16 steps, 15 are computer only, 1 are both, and 0 are tablet only.

| Step | Computer test | Tablet sheet |
| - | - | - |
| 1 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0004.1 (step 24): choosing Curved shows "Spokes" and "Floor grid", and neither "Vertical lines" nor "Type"" | None |
| 2 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.2 (step 25): curved guides give spokes closer together near the horizon, two sets of arcs inside the frame, and a black, thick horizon" | None |
| 3 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0004.3 (step 26): choosing Bent adds a "Bend" row under "Spokes", on "To vertical"" | None |
| 4 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.4 (step 27): Bent spokes delete the old curves, and the spokes halfway between the horizon and the upright bend the most, away from the horizon" | None |
| 5 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0004.5 (step 28): opened again, the screen still has Curved, Bent and To vertical chosen" | None |
| 6 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0004.6 (step 29): two level Xs in a frame give a "Type" row with 2-point and 4-point, and no "Spokes"" | None |
| 7 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.7 (step 30): 4-point curves pass through both Xs and bow above and below the middle; the horizon is straight and black" | None |
| 8 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.8 (step 31): with the right X higher, the horizon has the slope between the Xs and the grid turns with it" | None |
| 9 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.9 (step 32): 2-point deletes the old curves, and the new curves meet at the two Xs" | None |
| 10 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0004.10 (step 33): four Xs with Curved give the "Curved guides need one point…" sentence and a greyed-out Draw" | None |
| 11 | [[TST-0012-Screen-Tests-With-The-SDK-Mocked]]: "TST-0004.11 (step 34): choosing Straight again removes the sentence and enables Draw" | None |
| 12 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.12 (step 35, curves): three Xs in a wide, flat triangle give curves that meet at the three Xs, not the square-box sentence" | None |
| 13 | [[TST-0014-Template-Tests-On-A-Built-Template-Picture]]: "TST-0004.13, TST-0005.9 (step 36, computer part): "Reading the template" shows with its bar, and every inserted point lies in the box holding the X" | Line 23 |
| 14 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.14 (step 37): a level box face, 2-point curved, gives sets that meet at each box point and a darker horizon through both" | None |
| 15 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.15 (step 38): the 4-point grid from the box passes through both box points" | None |
| 16 | [[TST-0013-Draws-Against-An-In-Memory-Note]]: "TST-0004.16 (step 39): a box corner showing three faces, curved, gives three sets that meet at the three box points" | None |

## Timings
The person watching over USB records these from `adb logcat -d | rg PGTIME` after step 13, the template draw on page C of the release test. Nothing here needs the person at the tablet. Its "insertElements" line still gives the number of curves and their time, for the 5 s target of [[FEAT-0003-Curved-Guides]]. Steps 2, 7, 14 and 16 now run on the computer, which cannot time the tablet, so their draws are no longer timed.
- The whole draw: from the line "PGTIME awake: asked for …" to the line "PGTIME awake: released".
- The curves drawn: the number and the time in the line "PGTIME draw: insertElements N … ms". [[FEAT-0003-Curved-Guides]] asks for 24 curves in about 5 s or less.
- Reading the template, on page E: the "PGTIME panel: template" line.

## Dropped steps
- The old step 3 was dropped on 2026-12-10: the Supernote has no circle tool, so a user cannot draw the large circle it needs. Edwin: "you cannot draw a circle on the supernote, only with a plugin".
- The old step 8, "write down the report after each draw", is dropped: the screen now closes after a clean draw, so the report is never seen. The draw times come from the device log instead (see Timings).
- The old expectation that the level line through the X is dark grey is replaced: the horizon is now one shade darker than the guides, so black with dark grey guides.
- The old expectation that the 45-degree spokes stay straight is replaced: since build 1.1.12 the spokes halfway between the horizon and the upright line bend the most.
- The old "Two points: Both ends" and "Two directions" are now "Type: 4-point" and "Type: 2-point".

## Not this check
- Straight guides, panels from frames and the "Vertical lines" row: [[TST-0003-Guides-From-Marks-On-Device]].
- "Bend: To horizon", the fish-eye floor grid and a leaning cross: [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]].
- The curve maths and cutting are in the unit tests ([[TST-0001-Geometry-Unit-Tests]]).

## Evidence (fill after running)

### 2026-12-17, version 1.2.0
Results are not written here. Edwin records each tablet step in the cockpit's release test, and the result goes to the ledger, `docs/releases/ledgers/WORKING-supernote.json`. A step checked only on the computer has CI's run of the test named under "Where each step is checked" as its result.

Timings from the log, written here by the person watching over USB:

| Step | Whole draw | insertElements | Other lines |
| - | - | - | - |
| 13 | | | |

### 2026-12-10, version 0.0.25
The step numbers in this record are those of the 2026-12-10 version of this check, before it was renumbered on 2026-12-17.

Partly run, 2026-12-10, version 0.0.25, on Edwin's Supernote (Probe note, pages 2 and 4). Edwin's words after trying it: "I have tried it, it looks fantastic." A screenshot taken right after shows page 2 with all four panels drawn by 0.0.25: a local picture (not kept). Screenshots of page 4 (boxes) from 0.0.22 to 0.0.24 are in the notes of [[TASK-0025-Curved-Guides-From-A-Box]] and [[TASK-0027-Curves-Meet-At-The-Marks]]. Edwin ran the steps on the Probe pages' own marks, not by the numbered steps below, so each step is recorded by what the screenshot shows.

| Step | Result |
| - | - |
| 1 | Seen in part. Page 2 panel 2 (one cross, fish-eye) fills its panel with spokes and two arc families. Straight spokes only. The frame-and-X marks of the step were not drawn, and the draw time was not read. |
| 2 | Not seen. Bent spokes were not tried on the device. |
| 3 | Dropped: the device has no circle tool. |
| 4 | Seen in part. Page 2 panel 1 (two crosses on a horizon) and panel 3 (two X marks on a tilted line) show families meeting at the marks. Which "Two points" choice each used, and the right-X-higher repeat, were not recorded. |
| 5 | Seen in part. Page 2 panel 4 (three crosses in a blunt triangle) draws three families that meet at the crosses. The four-cross message and the disabled "Draw" were not recorded. |
| 6 | Not seen. No curve was drawn in a template box. |
| 7 | Not seen. |
| 8 | Not recorded. No inserted, failed or time figures were read. |
| 9 | Seen on 0.0.22 to 0.0.24 (page 4 boxes, in the task notes), not on 0.0.25. Edwin was "not sure" about 0.0.23; the fit in 0.0.24 was built for that. Page 4 was not checked again on 0.0.25. |

What Edwin still needs to check before this test is settled: step 2 (bent spokes), step 6 (cutting at template lines), step 8 (the draw time, 5 s or less for 24 curves, and about 6 s for a box), the four-cross message in step 5, and step 9 on 0.0.25. No verdict is recorded here: the repo has no release ledger, so the test settles with `mark: done` and `verdict_date:` once those are seen, as [[TST-0002-Fan-Draws-On-Device]] did.
