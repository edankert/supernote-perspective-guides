---
type: "[[reference]]"
id: RUN-SHEET-2026-12-17-TABLET
title: "Run sheet: the tablet steps of 2026-12-17 on Perspective Guides 1.2.0"
status: deprecated
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
scope: "One tablet session on 1.2.0: the 18 steps of TST-0003, TST-0004 and TST-0005 that only the tablet can show"
source: ["Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
related: ["[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]", "[[FEAT-0011-Automated-Device-Checks]]", "[[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]"]
---

# Run sheet: the tablet steps of 2026-12-17 on Perspective Guides 1.2.0

> [!warning] Replaced on 2026-12-17 by the cockpit's release test ([[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]). Do not run this sheet. Open the cockpit's Tests pane, "Release test · 1.2.0", section "Guides on the tablet". It has the same steps in the same order, from `docs/tests/acceptance/release-test/guides-on-the-tablet.md`, and each result goes to the ledger instead of the checks' Evidence tables. This sheet is kept because the checks' "Where each step is checked" tables name its line numbers.

This sheet is Edwin's tablet session on 1.2.0. It has 24 lines and covers the 18 steps whose result only the tablet's screen can show. It replaces the 67-step sheet [[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]].

Of the other 49 steps of that sheet, 48 are checked on the computer by `npm test`: [[TST-0012-Screen-Tests-With-The-SDK-Mocked]] (the screen), [[TST-0013-Draws-Against-An-In-Memory-Note]] (what a draw does to the note) and [[TST-0014-Template-Tests-On-A-Built-Template-Picture]] (template boxes). The 49th, step 40, only reset a row and is gone. Which test settles which step is listed in each check, under "Where each step is checked".

Each line is one action and one thing to look at. "Check step" names the check and its step, for example TST-0003.2 is step 2 of [[TST-0003-Guides-From-Marks-On-Device]]; "old step" is the step number on the 67-step sheet. Lines marked "setup" prepare a later line and have nothing to check.

## Before you start
Do all of this once. Every line below reuses these marks and layers.
- Perspective Guides 1.2.0 is installed. No new build is needed.
- The tablet stays connected by USB. The person watching reads the draw times from the log after lines 1 and 23 (`adb logcat -d | rg PGTIME`); you do nothing for them.
- Draw every mark with Smart Straight Line: hold the pen still at the end of a stroke until the line straightens.
- Make one standard note with three pages:
  - **Page A**, blank template: a small X near the middle, on "Main Layer". Then, in the Layers panel, add a layer "Sketch" and draw a few strokes on it away from the X. Make "Main Layer" the current layer again, so the lasso picks up the X.
  - **Page B**, blank template: one face of a box in perspective in the middle, its top and bottom edges slanting towards each other.
  - **Page C**, a template with boxes, for example the comic template, that you have not used with the plugin since the tablet was last switched on: a small X inside one box.
- Have a PDF ready with a small X drawn on a blank page.
- "Lasso the X" means: on page A, lasso the X and tap "Draw guides" in the lasso menu.
- Do not change a row on the guides screen unless the line says so. If "Lines" shows "Curved" when you start, choose "Straight" once.

## Lines

| # | Do | See | Check step (old step) | Why on the tablet |
| - | - | - | - | - |
| 1 | Lasso the X and tap "Draw". | The bar fills and the screen closes. A dark grey fan runs from the X to the page edges, with vertical lines and a black horizon. | TST-0003.2 (6) | The computer checks the lines in the note; only the tablet shows them on its screen. |
| 2 | Open the Layers panel. | A layer "Guides" is above "Main Layer". | TST-0003.3 (7) | The Layers panel belongs to the tablet. |
| 3 | Close the Layers panel and tap undo once. | Say what one undo removed: one line, every guide, or something else. | TST-0003.4 (8) | Undo belongs to the tablet; the plugin makes no call. |
| 4 | Tap redo once. | What the undo removed comes back. | TST-0003.5 (9) | Redo belongs to the tablet. |
| 5 | In the Layers panel, hide "Guides". | Every guide goes; the X stays. | TST-0003.6 (10) | Hiding a layer happens in the tablet's Layers panel. |
| 6 | Show "Guides" again and close the Layers panel. | Every guide comes back. | TST-0003.7 (11) | As line 5. |
| 7 | Lasso the X, tap the light grey square on "Line colour", tap "Draw". | The dark grey guides are gone. The new guides are light grey, and the horizon is dark grey and thicker than them. | TST-0003.10 (14), TST-0005.7 (42) | The one look at a removal on the screen, and the first light grey draw on e-ink. |
| 8 | In the Layers panel, delete "Guides". | Every guide is gone; the X and the strokes on "Sketch" stay. | TST-0003.8 (12) | Deleting a layer happens in the tablet's Layers panel. |
| 9 | Lasso the X and tap "Draw". | Guides are back, on a new "Guides" layer. | setup for line 10 | |
| 10 | Lasso the X and tap the "Layer" row. Write down the order of the list, then close with ✕. | The plugin's "Layer" page lists the layers, with "+ New layer" last. | TST-0005.19 (53), first half | |
| 11 | Open the Layers panel. | Its layers are in the same order as the plugin's list in line 10. | TST-0005.19 (53) | No computer test can read the tablet's Layers panel. |
| 12 | Lasso the X, tap the "Layer" row, choose "Sketch", tap "Draw". | New guides appear. | setup for line 13 (old step 54 is a computer test) | |
| 13 | In the Layers panel, hide "Sketch". | Its strokes and the guides of line 12 go; the guides on "Guides" stay. | TST-0005.21 (55) | The one look that the tablet honours the layer number the plugin puts on its lines. |
| 14 | Lasso the X, tap the "Layer" row, tap "+ New layer", tap the name field. Then close with ✕. | The on-screen keyboard comes up. | TST-0005.23 (57) | The keyboard belongs to the tablet. |
| 15 | In the Layers panel, add layers until it refuses another. | Write down how many layers the page then has. | setup for line 16 | |
| 16 | Lasso the X, tap the "Layer" row, tap "+ New layer", type "Too many", tap ‹, tap "Draw". | Write down what the screen says, and which layer got the guides, if any. | TST-0005.28 (62) | Only the tablet knows its layer limit and its real error. |
| 17 | In the Layers panel, delete the layers added in line 15, and "Too many" if it was made. | Nothing to check. | setup for line 18 | |
| 18 | Tap "Perspective" in the toolbar, tap "Draw fan", then close with ✕. | The guides of line 9 are gone. One fan runs from a point a little above the middle, with a horizon. | TST-0005.31 (65) | No other step clears a layer on the tablet (`clearLayerElements`). |
| 19 | On page B, write a short word by hand next to the box face. At once, lasso the box face with the word. | "Draw guides" is in the lasso menu. | TST-0003.19 (23) | The tablet decides what its lasso menu shows. |
| 20 | Tap "Draw guides", then "Draw". | After the screen closes, the handwritten word is still on the page. | TST-0003.19 (23) | Only the tablet shows that the handwriting survived the draw. |
| 21 | In the PDF, lasso the X, tap "Draw guides", tap "Draw". | Guides appear on the PDF page. | TST-0003.15 (19), first half | |
| 22 | Close the PDF and open it again. | The guides are still there. | TST-0003.15 (19) | Only the tablet saves the PDF. |
| 23 | On page C, lasso the X in the box, tap "Draw guides", choose "Curved" on "Lines", tap "Draw". | The curves stop at the lines of that box, with no tiny pieces left over. | TST-0004.13, TST-0005.9 (36) | The computer uses a template picture it builds; only the tablet makes the real one. |
| 24 | Lasso the X, look at the guides screen, then close with ✕. | Say in your own words whether the guides screen looks right. | TST-0005.33 (67) | A judgement of how the screen looks. |

## After the session
The person watching over USB writes the results into the 2026-12-17 Evidence block of each check, against the check step in the fourth column, with the draw times of lines 1 and 23.
