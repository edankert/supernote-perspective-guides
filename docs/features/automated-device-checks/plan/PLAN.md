---
type: "[[plan]]"
title: "Tablet checks run by command: plan"
status: draft
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
implements: ["[[FEAT-0011-Automated-Device-Checks]]"]
related: ["[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]"]
---

# Tablet checks run by command: plan

## Delivery sequence
1. **Probe one injected pen stroke** on the scratch note ([[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]]). Nothing else on the tablet side starts until it shows that an injected stroke becomes a mark the plugin reads. If it does not, the B steps go back to Edwin, and the plan is his decision.
2. **Jest screen tests** for the 41 A steps ([[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]). These need no tablet and can start at once, beside step 1.
3. **State lines in the device log** ([[TASK-0083-State-Lines-In-The-Device-Log]]). Build with `npm run build:plugin` and tell Edwin the new version.
4. **The device-check script** with its commands and the scratch-note check ([[TASK-0084-Device-Check-Script]]).
5. **The scripted run of the 24 B steps**, writing Evidence ([[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]).
6. **The reduced run sheet** with only the C steps ([[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]).

## Dependencies
- **Hard:** step 1 before steps 4 and 5. Steps 3 and 4 before step 5. Steps 2 and 5 before step 6.
- **Soft:** step 3 before step 2's last mock shapes, so the mocks can use shapes recorded on the tablet.

## Which steps go where
Classes: **A** Jest with the SDK mocked; **B** on the tablet by command; **C** needs Edwin. The rule for each class is in [[FEAT-0011-Automated-Device-Checks]], "How a step is classed". Counts: 41 A, 24 B, 2 C.

- A: steps 1, 2, 3, 4, 13, 15, 18, 20, 21, 22, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 41, 43, 45, 46, 47, 48, 49, 51, 52, 56, 58, 60, 61, 63, 64, 66.
- B: steps 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 17, 19, 23, 27, 36, 42, 44, 50, 54, 55, 57, 59, 62, 65.
- C: steps 53, 67.

"Guide pixels" means screenshot pixels in the grey band of the guide colour, outside the marks. The probe measures the bands for black, dark grey (pen colour 157) and light grey (201), because an e-ink screenshot may not hold exactly those values. "The state line" means a `PGSTATE` line from [[TASK-0083-State-Lines-In-The-Device-Log]].

| Step | Check step | Class | Why, and what reads the result back |
| - | - | - | - |
| 1 | TST-0003.1, TST-0005.1 | A | Render `App.tsx` with the lasso mock returning one X. The title, "Found 1 vanishing point.", the row order and values, the Straight and Curved buttons and the Draw button are all in the render tree. The overall look is step 67. |
| 2 | TST-0005.2 | A | Fire layout, content-size and scroll events on the list in the render. "▼ More below" shows until the scroll reaches the end (`showsMoreBelow`). Whether the list really overflows at the A5X2's heights is not checked. |
| 3 | TST-0005.3 | A | Press "+" in the render until it is disabled: steps of 4, stopping at 96. |
| 4 | TST-0005.4 | A | The same with "−", stopping at 4. |
| 5 | TST-0005.5 | B | Whether 24 and dark grey come back depends on the tablet rebuilding the screen for each lasso tap, which Jest can only assume. Read back: the state line the plugin logs when it opens (count 24, colour 157). |
| 6 | TST-0003.2 | B | The first proof that what the plugin inserts is drawn. Read back: the log line for the screen closing; on a screenshot, pixels sampled along each logged guide segment fall in the dark-grey band and along the horizon in the black band; vertical lines show as dark-grey columns. The bar filling is A (a render with a draw in progress). |
| 7 | TST-0003.3 | B | Read back: after the draw the state line lists the page's layers top first ("Guides", "Main Layer") and the number of elements on "Guides", which must equal the number inserted. The Layers panel itself is not read; it shows the same layers from the note file. |
| 8 | TST-0003.4 | B | Tap undo at its toolbar position. Read back: the count of guide pixels (dark-grey band, outside the X) before and after. Near 0 means "every guide", a drop of about one line's pixels means "one line", no change means "nothing". |
| 9 | TST-0003.5 | B | Tap redo. Read back: the guide-pixel count returns to its value before the undo, within 2%. |
| 10 | TST-0003.6 | B | Open the Layers panel and tap the eye of the "Guides" row, at positions found from a screenshot of the panel. Read back: guide pixels near 0, and the X's black pixels unchanged. |
| 11 | TST-0003.7 | B | Tap the eye again. Read back: the guide-pixel count is back to its earlier value. |
| 12 | TST-0003.8 | B | Delete "Guides" through the panel and its confirmation, by taps. Read back: guide pixels near 0 and the X unchanged; the next time the plugin opens, its state line lists no "Guides" layer. |
| 13 | TST-0003.9 | A | Lasso mock with the two converging lines: the sentence, and every element passed to the mocked `insertElements` lies on a line through one point right of the page. |
| 14 | TST-0003.10 | B | The sentence and the new guides are A. "The previous guides are gone" is the first removal across a whole page on the tablet. Read back: the log line "draw: deleteElements N" with N equal to the count drawn in step 13, and the element count on "Guides" after the draw equal to the new count. |
| 15 | TST-0003.11 | A | Lasso mock with a frame and an X: the panel sentence, no "Panel edges" row, and every inserted point inside the frame. |
| 16 | TST-0003.12 | B | The first removal inside one panel on the tablet. Read back: guide pixels inside the first frame unchanged within 1%, and inside the second frame more than 0. |
| 17 | TST-0003.13 | B | Read back: the logged removed count equals the first frame's earlier count, the inserted count matches 48 lines, and guide pixels inside the second frame are unchanged within 1%. |
| 18 | TST-0003.14 | A | Lasso mock with two parallel lines: the sentence and the disabled Draw button. |
| 19 | TST-0003.15 | B | The screen text for a `.pdf` path is A. "Still there after reopening" needs the tablet: a scratch PDF pushed over adb is opened, drawn on, closed and reopened from the file list by taps. Read back: guide pixels on a screenshot after reopening. |
| 20 | TST-0003.16 | A | Lasso mock with a box face: "A box: 2 vanishing points", on or off the page, and no question. |
| 21 | TST-0003.17 | A | The inserted elements fan from both box points, one of them off the page, plus vertical lines. |
| 22 | TST-0003.18 | A | Lasso mock with a corner showing three faces: the sentence, fans from three points, and no separate vertical lines. |
| 23 | TST-0003.19 | B | The word is an injected scribble that is not straightened. "Draw guides is in the lasso menu" is read back indirectly: a tap where the item sits opens the plugin, which logs that it opened. "The word is still there": black pixels inside the word's box are unchanged after the draw. Guides from the box alone are A. |
| 24 | TST-0004.1 | A | Choose Curved in the render: "Spokes" and "Floor grid" rows, no "Vertical lines" and no "Type". |
| 25 | TST-0004.2 | A | The inserted curves: spokes closer together near the horizon, two sets of arcs inside the frame, and a horizon in colour 0 at width 200. That black and thick lines show on the tablet is proven by step 6. |
| 26 | TST-0004.3 | A | Choose Bent: a "Bend" row on "To vertical". |
| 27 | TST-0004.4 | B | The bend is A: the inserted curves bend most halfway between the horizon and the upright, away from the horizon. "The old guides are gone" is the first removal of curves on the tablet. Read back: the logged deleteElements count and the element count after the draw. |
| 28 | TST-0004.5 | A | Mount the screen again in the render: Curved, Bent and To vertical are still chosen (they are kept in module memory). |
| 29 | TST-0004.6 | A | Lasso mock with a frame and two level Xs: a "Type" row with 2-point and 4-point, and no "Spokes". |
| 30 | TST-0004.7 | A | The inserted 4-point curves pass through both Xs and through points above and below the middle; the horizon is straight and black. |
| 31 | TST-0004.8 | A | Right X higher: the inserted horizon has the slope between the Xs, and the grid turns with it. |
| 32 | TST-0004.9 | A | The 2-point curves meet at the two Xs. Removing curves on the tablet is proven by step 27. |
| 33 | TST-0004.10 | A | Four Xs: the "Curved guides need one point…" sentence and a disabled Draw button. |
| 34 | TST-0004.11 | A | Choosing Straight clears the sentence and enables Draw. |
| 35 | TST-0004.12 | A | Three Xs in a wide, flat triangle: the test records which of the two outcomes this input gives, curves or the square-box sentence. |
| 36 | TST-0004.13, TST-0005.9 | B | Needs the real template picture and a plugin that has not read this template since it started. Read back: the state log shows the "Reading the template…" message and a fresh "panel: template" line, and the draw takes longer than the cached draw of step 44. On a screenshot, no guide pixel lies on the template's box lines, which come from a screenshot of the empty page. No inserted piece in the state log is shorter than 8 px. |
| 37 | TST-0004.14 | A | Box face, 2-point curved: each set of curves meets its box point, with a darker horizon through both. |
| 38 | TST-0004.15 | A | 4-point from the box: the curves pass through both box points. |
| 39 | TST-0004.16 | A | Corner showing three faces, curved: three sets meet at the three box points. |
| 40 | preparation | A | It only sets Lines back to Straight. Each Jest test sets its own starting state, so the step drops out. |
| 41 | TST-0005.6 | A | Black: the close call is made and every inserted element has colour 0. Black on the tablet is proven by the horizon in step 6. |
| 42 | TST-0005.7 | B | The first light-grey draw on the tablet, and another whole-page replace. Read back: pixels along the logged segments fall in the light-grey band; the horizon falls in the dark-grey band and is wider than the guides; no black-band pixels are left outside the X. |
| 43 | TST-0005.8 | A | Horizon Thin: the horizon element has the guides' width and colour 157. |
| 44 | TST-0005.10 | B | The template is cached inside the plugin on the tablet. Read back: no "Reading the template" in the state log, the template step logged as cached, and guide pixels only inside the box. |
| 45 | TST-0005.11 | A | With the layer list from the mock: the "Panel edges" page lists the layers without "Guides", then "Template only" and "None", with the tick on "Main Layer". |
| 46 | TST-0005.12 | A | None: the template is not read and the inserted guides span the whole page. |
| 47 | TST-0005.13 | A | Mount the screen again: the row shows "None". |
| 48 | TST-0005.14 | A | Choose Main Layer: the row shows "Main Layer". |
| 49 | TST-0005.15 | A | Keep: no `deleteElements` call, the screen stays open, and the "Done. Kept … old guides …" sentence shows. |
| 50 | TST-0005.16 | B | "Keep" still chosen is A. Read back: the element count on "Guides" after the draw is the old count plus the new one. |
| 51 | TST-0005.17 | A | Replace after Keep: the close call, and one removal of every guide on the page. Whole-page removal on the tablet is proven by step 14. |
| 52 | TST-0005.18 | A | With a mocked layer list holding Sketch, Guides, Main Layer and the background: the "Layer" page order, no background, the tick on Guides, and "+ New layer" last. |
| 53 | TST-0005.19 | C | It compares the plugin's list with the names in the tablet's own Layers panel, and nothing yet reads those names back. It becomes B if the probe finds that `adb shell uiautomator dump` lists them. |
| 54 | TST-0005.20 | B | The row is A. Read back: element counts per layer after the draw. "Sketch" holds its strokes plus the new guides, and "Guides" is unchanged. |
| 55 | TST-0005.21 | B | Hide and show "Sketch" through the panel by taps. The guides on both layers lie on the same lines, so the script draws the "Sketch" set in black and the "Guides" set in light grey. Read back: black pixels (strokes and guides) gone while hidden; light-grey pixels unchanged. |
| 56 | TST-0005.22 | A | "+ New layer": the name field holds "Guides 2", with the tick on "+ New layer". |
| 57 | TST-0005.23 | B | The keyboard belongs to the tablet. Read back: `adb shell dumpsys input_method` reports the keyboard shown after the tap on the field. Not yet tried. |
| 58 | TST-0005.24 | A | Empty name: the row says "New layer" and Draw is disabled. |
| 59 | TST-0005.25 | B | Type with `adb shell input text`. Read back: the state log lists a layer "Perspective 1" whose element count equals the inserted count. |
| 60 | TST-0005.26 | A | Typed name "Sketch" while Sketch exists: no `insertLayer` call, and the elements go to Sketch's layer id. |
| 61 | TST-0005.27 | A | Open the screen again: the row shows "Guides". |
| 62 | TST-0005.28 | B | Add layers in the panel by taps until the count stops rising. Read back: the screen's sentence from the state log, and the element counts per layer, which say where the guides went. |
| 63 | TST-0005.29 | A | Render with the toolbar button's id: the title, the page size, the four rows and "Draw fan". Deleting the added layers is clean-up the script does after step 62. |
| 64 | TST-0005.30 | A | Draw fan: the screen stays open with "Done. Close this screen to see the lines." |
| 65 | TST-0005.31 | B | The fan screen clears the whole "Guides" layer on the tablet. Read back: the log shows the clear succeeded and the element count on "Guides" equals the fan's; pixels along the logged segments meet near (960, 1024). |
| 66 | TST-0005.32 | A | `getLayers` mocked to fail with code 804: the sentence, no rows, and Draw disabled. Code 804 was measured on the tablet earlier. |
| 67 | TST-0005.33 | C | A judgement of how the screen looks. |

## The B steps whose read-back is weakest
- **Steps 8 and 9 (undo and redo)** count guide pixels on an e-ink screenshot. A partial refresh can leave stale pixels, so the script forces a full refresh first. The undo and redo buttons are found by position.
- **Steps 10, 11, 12 and 55** drive the tablet's own Layers panel by tap positions taken from a screenshot. The pixel read-back is sound; the driving breaks if the panel's layout changes.
- **Step 23** reads "Draw guides is in the lasso menu" only indirectly: the plugin logs that it opened after a tap where the item should be.
- **Step 36** needs an empty template cache, and needs the box lines from a screenshot of the empty page (open question 1 in the feature).
- **Step 57** relies on `dumpsys input_method`, not yet tried on this tablet.
- **Step 19** opens and reopens a PDF through the tablet's file list by taps.
- **Steps 5, 7, 14, 50, 54, 59 and 62** rely on the plugin reporting on itself through the state lines. They read the note file through the SDK, not what the screen shows.

## Open questions
- The two questions in [[FEAT-0011-Automated-Device-Checks]]: restarting the tablet for step 36, and whether a 1.2.x build with state lines counts for the 1.2.0 checks.
- Settled by the probe, not by Edwin: whether `uiautomator dump` reads the plugin's text and the Layers panel; whether `dumpsys input_method` shows the keyboard; whether `input swipe` with `--source stylus` draws ink as well as `sendevent` does.
