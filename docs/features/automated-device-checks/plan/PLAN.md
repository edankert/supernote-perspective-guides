---
type: "[[plan]]"
title: "Device checks tested on the computer: plan"
status: draft
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
implements: ["[[FEAT-0011-Automated-Device-Checks]]"]
related: ["[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]"]
---

# Device checks tested on the computer: plan

## Delivery sequence
1. **The harness and the screen tests** ([[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]): the mocked SDK with its in-memory note, the render helper, and the 22 screen-only steps.
2. **The draw tests** ([[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]]): the 32 steps whose result is what a draw does to the note.
3. **The template tests** ([[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]): steps 36, 44 and 46.
4. **The short run sheet** ([[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]): the 18 manual steps.

Nothing here needs the tablet until step 4's sheet is handed to Edwin.

## Dependencies
- **Hard:** step 1 before steps 2 and 3, which use its harness. Steps 1, 2 and 3 before step 4, because a test may show that a step cannot be checked on the computer after all.
- Steps 2 and 3 can run side by side once step 1 is done.

## Where the tests live
- The mock: `__mocks__/sn-plugin-lib.ts`, beside `node_modules`, so Jest uses it for every test without a `jest.mock` call.
- The in-memory note and the render helper: a folder Jest does not treat as tests, such as `test-support/`. Every file under `__tests__/` is run as a test file, so a helper there fails with "no tests".
- The tests: `__tests__/device-checks/screen.test.tsx`, `draw.test.tsx` and `template.test.tsx`, one per build task, so each task's test note can run its own file.

## Which steps go where
"Computer" means a Jest test in `npm test`; the task in brackets builds it. "Manual" means Edwin does it on the tablet. "Computer + manual" means the test checks what the plugin asks the SDK to do, and Edwin looks once at what the tablet did. The rule for each class is in [[FEAT-0011-Automated-Device-Checks]], "How a step is classed".

Counts: 48 computer only, 9 computer + manual, 9 manual only, 1 none. By task: TASK-0082 has 22 steps, TASK-0087 has 32, TASK-0088 has 3.

| Step | Check step | Where | Why |
| - | - | - | - |
| 1 | TST-0003.1, TST-0005.1 | Computer (TASK-0082) | Render `App.tsx` with the lasso returning one X. The title, "Found 1 vanishing point.", the rows in order with their values, Straight and Curved, and the Draw button are all in the render. How it looks is step 67. |
| 2 | TST-0005.2 | Computer (TASK-0082) | Fire layout, content-size and scroll events on the list: "▼ More below" shows until the scroll reaches the end. Whether the list really overflows at the A5X2's height is not checked. |
| 3 | TST-0005.3 | Computer (TASK-0082) | Press "+" until it is disabled: steps of 4, stopping at 96. |
| 4 | TST-0005.4 | Computer (TASK-0082) | The same with "−", stopping at 4. |
| 5 | TST-0005.5 | Computer (TASK-0082) | Close, then press the lasso button again, once on the same mounted screen and once on a fresh mount: 24 and dark grey both times. That covers either way the tablet rebuilds the screen. |
| 6 | TST-0003.2 | Computer (TASK-0087) + manual | Computer: the bar fills, the screen closes, and the note holds a fan to the page edges, vertical lines and a black horizon. Manual: the lines appear on the tablet's screen. This is the first draw of the session. |
| 7 | TST-0003.3 | Computer (TASK-0087) + manual | Computer: `insertLayer` makes "Guides" above "Main Layer", and every inserted element is on it. Manual: the tablet's own Layers panel shows "Guides" above "Main Layer". |
| 8 | TST-0003.4 | Manual | Undo belongs to the tablet. The plugin makes no call when Edwin taps it. |
| 9 | TST-0003.5 | Manual | Redo belongs to the tablet. |
| 10 | TST-0003.6 | Manual | Hiding a layer happens in the tablet's Layers panel, and only the screen shows the result. |
| 11 | TST-0003.7 | Manual | Showing it again, as step 10. |
| 12 | TST-0003.8 | Manual | Deleting a layer happens in the tablet's Layers panel. That the next draw makes a new "Guides" layer is in step 13's computer test. |
| 13 | TST-0003.9 | Computer (TASK-0087) | Two converging lines: the sentence, and every inserted element lies on a line through one point right of the page. The note starts with no "Guides" layer, so `insertLayer` is called. |
| 14 | TST-0003.10 | Computer (TASK-0087) + manual | Computer: `deleteElements` receives the `numInPage` of every guide from step 13; the note then holds a horizon, two fans and vertical lines, and nothing from before. Manual: the old guides disappear from the screen. This is the one look at a removal; steps 17, 27, 32 and 51 use the same `deleteElements` call. |
| 15 | TST-0003.11 | Computer (TASK-0087) | Frame and X: the panel sentence, no "Panel edges" row, and every inserted point inside the frame. |
| 16 | TST-0003.12 | Computer (TASK-0087) | Second frame: no element inside the first frame is deleted, and every new element lies inside the second frame. |
| 17 | TST-0003.13 | Computer (TASK-0087) | 48 lines in the first frame: `deleteElements` receives exactly the first frame's old guides, and the second frame's elements stay. The tablet side of a removal is step 14. |
| 18 | TST-0003.14 | Computer (TASK-0082) | Two parallel lines: the sentence and the disabled Draw button. |
| 19 | TST-0003.15 | Computer (TASK-0087) + manual | Computer: for a `.pdf` path the screen says "Guides go on the current layer of this document.", shows no layer rows, and the lines go through `insertPageElements`. Manual: the guides are still there after the PDF is closed and opened again; only the tablet saves the PDF. |
| 20 | TST-0003.16 | Computer (TASK-0082) | Box face: "A box: 2 vanishing points", on or off the page, and no question. |
| 21 | TST-0003.17 | Computer (TASK-0087) | The inserted elements fan from both box points, one of them off the page, plus vertical lines. |
| 22 | TST-0003.18 | Computer (TASK-0087) | Corner showing three faces: the sentence, fans from three points, and no separate vertical lines. |
| 23 | TST-0003.19 | Computer (TASK-0087) + manual | Computer: a lasso holding the box face and a handwritten word draws from the box alone, and no delete touches the word. Manual: the tablet shows "Draw guides" in its lasso menu when the lasso holds handwriting, and the word is still on the page. The tablet decides what its lasso menu shows. |
| 24 | TST-0004.1 | Computer (TASK-0082) | Choose Curved: "Spokes" and "Floor grid" rows, no "Vertical lines" and no "Type". |
| 25 | TST-0004.2 | Computer (TASK-0087) | The inserted curves: spokes closer together near the horizon, two sets of arcs inside the frame, and a horizon in colour 0 at width 200. Black, thick lines show on the tablet in step 6. |
| 26 | TST-0004.3 | Computer (TASK-0082) | Choose Bent: a "Bend" row on "To vertical". |
| 27 | TST-0004.4 | Computer (TASK-0087) | The old curves are deleted, and the new curves bend most halfway between the horizon and the upright, away from the horizon. A curve is a `straightLine` element with many points, the same kind step 14 removes on the tablet. |
| 28 | TST-0004.5 | Computer (TASK-0082) | Mount the screen again: Curved, Bent and To vertical are still chosen. They are kept in module memory. |
| 29 | TST-0004.6 | Computer (TASK-0082) | Frame and two level Xs: a "Type" row with 2-point and 4-point, and no "Spokes". |
| 30 | TST-0004.7 | Computer (TASK-0087) | The inserted 4-point curves pass through both Xs and through points above and below the middle; the horizon is straight and black. |
| 31 | TST-0004.8 | Computer (TASK-0087) | Right X higher: the inserted horizon has the slope between the Xs, and the grid turns with it. |
| 32 | TST-0004.9 | Computer (TASK-0087) | 2-point: the old curves are deleted, and the new curves meet at the two Xs. |
| 33 | TST-0004.10 | Computer (TASK-0082) | Four Xs: the "Curved guides need one point…" sentence and a disabled Draw button. |
| 34 | TST-0004.11 | Computer (TASK-0082) | Choosing Straight clears the sentence and enables Draw. |
| 35 | TST-0004.12 | Computer (TASK-0087) | Three Xs in a wide, flat triangle: the test records which outcome this input gives, curves or the square-box sentence. |
| 36 | TST-0004.13, TST-0005.9 | Computer (TASK-0088) + manual | Computer: with a template picture built in the test (the boxes of the 4-panel comic template), the screen shows "Reading the template" with its bar, the panel is the box holding the X, every inserted point is inside it, and no piece is shorter than 8 px. Manual: the tablet makes the real template picture on a template not read since it was switched on, and the curves stop at the box lines on the screen. |
| 37 | TST-0004.14 | Computer (TASK-0087) | Box face, 2-point curved: each set of curves meets its box point, with a darker horizon through both. |
| 38 | TST-0004.15 | Computer (TASK-0087) | 4-point from the box: the curves pass through both box points. |
| 39 | TST-0004.16 | Computer (TASK-0087) | Corner showing three faces, curved: three sets meet at the three box points. |
| 40 | preparation | None | It only sets Lines back to Straight. Each computer test sets its own starting state, so there is nothing to test. |
| 41 | TST-0005.6 | Computer (TASK-0087) | Black: the close call is made and every inserted element has colour 0. Black on the tablet is shown in step 6. |
| 42 | TST-0005.7 | Computer (TASK-0087) + manual | Computer: the guides have colour 201, the horizon has colour 157 and is wider, and the black guides are deleted. Manual: light grey shows as light grey on the e-ink screen. It is the first light-grey draw. |
| 43 | TST-0005.8 | Computer (TASK-0087) | Horizon Thin: the horizon element has the guides' width and colour 157. |
| 44 | TST-0005.10 | Computer (TASK-0088) | A second draw on a page with the same template md5 does not ask for the template picture again, shows no "Reading the template", and keeps the guides inside the box. The picture is cached in module memory, like the rows in step 28. |
| 45 | TST-0005.11 | Computer (TASK-0082) | The "Panel edges" page lists the layers without "Guides", then "Template only" and "None", with the tick on "Main Layer". |
| 46 | TST-0005.12 | Computer (TASK-0088) | None: no template call is made, and the inserted guides span the whole page and cross the box lines. |
| 47 | TST-0005.13 | Computer (TASK-0082) | Mount the screen again: the row shows "None". |
| 48 | TST-0005.14 | Computer (TASK-0082) | Choose Main Layer: the row shows "Main Layer". |
| 49 | TST-0005.15 | Computer (TASK-0087) | Keep: no `deleteElements` call, the screen stays open, and the "Done. Kept … old guides …" sentence shows. |
| 50 | TST-0005.16 | Computer (TASK-0087) | "Keep" is still chosen, and "Guides" in the note holds the old guides plus the new ones. |
| 51 | TST-0005.17 | Computer (TASK-0087) | Replace after Keep: the close call, and one removal of every guide on the page. |
| 52 | TST-0005.18 | Computer (TASK-0082) | Layers Sketch, Guides, Main Layer and the background: the "Layer" page order, no background, the tick on Guides, and "+ New layer" last. |
| 53 | TST-0005.19 | Manual | It compares the plugin's list with the tablet's own Layers panel, and no computer test can read that panel. |
| 54 | TST-0005.20 | Computer (TASK-0087) | The row shows "Sketch"; the inserted elements carry Sketch's layer number; Sketch's strokes and the elements on "Guides" are unchanged. |
| 55 | TST-0005.21 | Manual | Hiding "Sketch" happens in the tablet's Layers panel. It is also the one look that the tablet honours the layer number the plugin puts on its elements. |
| 56 | TST-0005.22 | Computer (TASK-0082) | "+ New layer": the name field holds "Guides 2", with the tick on "+ New layer". |
| 57 | TST-0005.23 | Manual | The on-screen keyboard belongs to the tablet. |
| 58 | TST-0005.24 | Computer (TASK-0082) | Empty name: the row says "New layer" and Draw is disabled. |
| 59 | TST-0005.25 | Computer (TASK-0087) | Type "Perspective 1" into the field: `insertLayer` gets that name, and the elements go on its layer number. That `insertLayer` works on the tablet is step 7's manual look. |
| 60 | TST-0005.26 | Computer (TASK-0087) | Typed name "Sketch" while Sketch exists: no `insertLayer` call, and the elements go to Sketch's layer number. |
| 61 | TST-0005.27 | Computer (TASK-0082) | Open the screen again: the row shows "Guides". |
| 62 | TST-0005.28 | Computer (TASK-0087) + manual | Computer: when `insertLayer` fails, nothing is drawn and the screen shows the error sentence. Manual: the tablet's own layer limit, and what the screen says with the tablet's real error. Only the tablet knows both. |
| 63 | TST-0005.29 | Computer (TASK-0082) | Render with the toolbar button's id: the title, the page size, the four rows and "Draw fan". |
| 64 | TST-0005.30 | Computer (TASK-0087) | Draw fan: the screen stays open with "Done. Close this screen to see the lines." |
| 65 | TST-0005.31 | Computer (TASK-0087) + manual | Computer: the fan screen calls `clearLayerElements` on "Guides", and the note keeps only the fan, which meets near (960, 1024). Manual: the earlier guides disappear from the screen; no other step uses `clearLayerElements`. |
| 66 | TST-0005.32 | Computer (TASK-0082) | `getLayers` fails with code 804: the sentence, no rows, and Draw disabled. Code 804 was measured on the tablet earlier. |
| 67 | TST-0005.33 | Manual | A judgement of how the screen looks. |

## The short run sheet
[[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]] writes it. The order below is the starting point. It shares pages and layers between steps, and joins steps whose manual part is one look.

Setup: Perspective Guides 1.2.0 installed, no new build. One note with page A blank, page C blank, and page E on a box template not used with the plugin since the tablet was switched on. A PDF with a blank page. No real-time recognition note is needed, since step 66 is a computer test.

1. Page A: draw an X, lasso it, Draw guides, Draw. The dark-grey fan, the vertical lines and the black horizon appear (step 6).
2. Layers panel: "Guides" is above "Main Layer" (step 7).
3. Undo once and say what went; redo once and it comes back (steps 8 and 9).
4. Layers panel: hide "Guides", then show it (steps 10 and 11).
5. Lasso the X, choose light grey, Draw. The dark-grey guides are gone, the new ones are light grey, and the horizon is dark grey and thicker (steps 14 and 42).
6. Layers panel: delete "Guides". The guides go and the X stays (step 12).
7. Page C: a box face and a handwritten word, lassoed together. "Draw guides" is in the lasso menu; after Draw the word is still there (step 23).
8. The PDF: an X, Draw, close the PDF, open it again. The guides are still there (step 19).
9. Page E: an X in a box, Draw. "Reading the template" shows, and the guides stop at the box lines (step 36).
10. Page A: draw from the X once so "Guides" has guides again. Add a layer "Sketch" with a few strokes. The plugin's "Layer" page lists the layers in the same order as the Layers panel (step 53).
11. Draw onto "Sketch". In the Layers panel hide "Sketch": its strokes and its new guides hide, and the guides on "Guides" stay. Show it again (step 55).
12. "Layer", "+ New layer", tap the name field: the keyboard comes up (step 57).
13. Add layers in the Layers panel until it refuses one. Draw onto a new layer "Too many". Say what the screen says and where the guides went (step 62).
14. Delete the added layers. Toolbar "Perspective", "Draw fan", close. The earlier guides on "Guides" are gone, and one fan meets a little above the middle (step 65).
15. Say whether the guides screen looks right (step 67).

## Open questions
- [[FEAT-0011-Automated-Device-Checks]], "Open questions": whether Edwin runs today's 67-step session or waits for the 18-step one.
