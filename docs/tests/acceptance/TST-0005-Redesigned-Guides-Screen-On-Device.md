---
type: "[[test]]"
id: TST-0005
title: "Redesigned guides screen on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button"
command: ""
last_verified: ""
covers: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
issues: []
tasks: ["[[TASK-0029-Form-Layout-And-Controls]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[TASK-0031-Run-Redesigned-Screen-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]"]
area: "Guides screen"
after: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Redesigned guides screen on a Supernote

## Purpose
Shows that the guides screen reads as a form (labels on the left, choices on the right), that every new control does what its label says, that guides land on the layer the user chose, and that a note without layers is refused with a clear sentence.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
The plugin `PerspectiveGuides.snplg` with [[TASK-0029-Form-Layout-And-Controls]] and [[TASK-0030-Choose-Or-Name-The-Layer]] is installed (`npm run install:device`). Three notes are open in turn:
- Note A: an empty page with no template lines, and no layer called "Guides".
- Note B: a page that already has a layer called "Guides" and one more layer of the user's own, called "Sketch", with a few strokes on it.
- Note C: a note whose page has no layers, if the device can make one. [[TASK-0031-Run-Redesigned-Screen-On-Device]] first finds out how such a note shows up; if the device cannot make one, step 9 is skipped and that is written under Evidence.

## Steps
1. In note A, draw a frame and one small X inside it. Lasso both and tap "Draw guides". Look at the screen before touching anything.
2. Tap "+" on the "Number of lines" row until it stops, then "−" until it stops.
3. Choose each line colour in turn, and each of the two "Lines" buttons (Straight and Curved), drawing once with each.
4. Draw two Xs on a level line inside a new frame. Lasso them, tap "Draw guides", choose "Lines: Curved", and look at the "Type" row. Draw once with "2-point" and once with "4-point".
5. On a page with no drawn frame and a template with boxes, lasso one X inside a box. Tap "Draw guides" and choose "Stop at: Don't stop". Tap "Draw".
6. Open the guides screen for the first time since the plugin started, on a template page, with "Stop at: Template lines". Watch the message while the template is read.
7. In note B, lasso marks inside a frame, tap "Draw guides" and look at the layer row. Draw. Then lasso again, choose "Sketch" on the layer row and draw.
8. Lasso again, choose "New layer…", type the name "Perspective 1" and draw. Close and reopen the guides screen.
9. In note C, lasso any marks and tap "Draw guides".
10. Make a draw fail on purpose, for example with four Xs and "Lines: Curved", and look at whether the screen stays open.

## Expect
- Step 1: every row has its label in a fixed-width column on the left and its choices on the same line to the right. "Draw" is normal width, lined up with the choices column, under the last row. The screen does not say "No panel: drawing on the whole page." From build 1.1.14 each row has its reworded one-line text (the table in [[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]]), each on one line, and "Line colour" shows the same text whichever colour is chosen, black included.
- Step 2: the count moves in steps of 4 and stops at 4 and at 96. It opens at 24.
- Step 3: the colour row offers "Black", "Dark grey" and "Light grey", and the guides come out in the chosen colour. The two "Lines" buttons are text buttons, "Straight" and "Curved", like "Horizon". (Builds before 1.1.10 showed pictures here.)
- Step 4: the row is labelled "Type" and offers "2-point" and "4-point". "2-point" draws two families that meet at the two Xs; "4-point" draws the four-point grid through both Xs.
- Step 5: the guides fill the page and cross the template's box lines.
- Step 6: the message reads "Reading your template…", with no "(only the first time)".
- Step 7: the layer row lists "Guides", "Sketch" and the page's other layers, plus "New layer…". "Guides" is chosen when the screen opens. The second draw puts guides on "Sketch"; the strokes already on "Sketch" are still there, and the guides on "Guides" are still there.
- Step 8: the new layer "Perspective 1" shows in the device's layer panel with the guides on it. On reopening, the layer row has "Guides" chosen again.
- Step 9: the screen says "This note has no layers, so Perspective Guides can't draw on it", and "Draw" is disabled.
- After each successful draw in steps 3 to 8, the plugin screen closes by itself and the guides are on the page. In step 10 the screen stays open and shows why nothing was drawn.

## Not this check
- Which guides are drawn for a given set of marks: [[TST-0003-Guides-From-Marks-On-Device]] (straight) and [[TST-0004-Curved-Guides-On-Device]] (curved).
- The draw time: once the screen closes after drawing, the on-screen report is gone. See the open question on [[FEAT-0004-Guides-Screen-Redesign]].

## Evidence (fill after running)
- 2026-12-10, version 0.0.31, PDF document (not one of the numbered steps; FEAT-0004 open question 3). Edwin drew two Xs with the shape tool on a blank test PDF, lassoed them and opened the guides screen. The screen said "Found 2 vanishing points.", had no Layer row, and said "Guides go on the current layer of this document." in its place. Draw (tapped over USB) closed the screen and drew both fans, the upright lines and a black horizon through both Xs onto the PDF page. Drawing on a PDF works.
- 2026-12-10, version 0.0.33, step 9 (note without layers). A real-time recognition note is the note without layers: on 0.0.31 `getLayers` failed there with code 804 and the raw error showed. On 0.0.33 the screen shows only "Found 2 vanishing points.", then "This is a real-time recognition note. These notes have no layers, so Perspective Guides can't draw in them. Use a standard note instead.", and Draw is disabled. The sentence is reworded from the one in Expect, at Edwin's report ([[TASK-0038-Recognition-Notes-And-PDF-Rows]]).
- 2026-12-10, version 0.0.33, PDF again: the "Stop at" row is gone, as Edwin asked; the rest of the screen is as on 0.0.31.
