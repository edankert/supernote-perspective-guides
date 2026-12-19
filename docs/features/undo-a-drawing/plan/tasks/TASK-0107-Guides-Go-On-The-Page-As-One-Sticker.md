---
type: "[[task]]"
id: TASK-0107
title: "A draw in a note puts its guides on the page as one sticker, so one undo takes them all away"
status: doing
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
parent: "[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]"
effort: "L"
due: ""
depends: ["[[TASK-0073-Guide-Lines-Carry-A-Tag]]", "[[TASK-0079-Line-Width-Lists-Every-Pen-Size]]", "[[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]", "[[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]]"]
blocks: []
related: ["[[RISK-0003-New-SDK-Calls]]", "[[RISK-0002-Line-Insert-Speed]]", "[[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]]"]
tests: ["[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0017-Undo-A-Drawing-On-Device]]"]
---

# A draw in a note puts its guides on the page as one sticker, so one undo takes them all away

After a draw in a standard note, one tap on the Supernote's undo takes all the new guides away, and the user's own strokes from before the draw can still be undone. Today the draw greys out the undo button, because it writes to the file with `insertElements` and then calls `reloadFile` (`drawSegments` in `src/supernote.ts`).

## The route
The facts are in `../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo", measured with supernote-event-probe (its TST-0007, TST-0008 and TST-0009). supernote-composition-guides builds the same route in its FEAT-0003 (`src/supernote.ts`, `__tests__/draw.test.ts`); copy and adapt it rather than writing it again.
1. Make each guide with `createElement`, carrying its tag in `userData` ([[TASK-0073-Guide-Lines-Carry-A-Tag]]) and its width ([[TASK-0079-Line-Width-Lists-Every-Pen-Size]]).
2. Write them to one sticker file with `convertElement2Sticker`, under one fixed name in the plugin's own folder (`getPluginDirPath`).
3. Open the layer the guides go on with `modifyLayers`, because a sticker always lands on the open layer.
4. `insertSticker`, wait until `getLassoRect` answers (about 0.4 s), `resizeLassoRect` to the guides' place, and `setLassoBoxState(2)` to close the selection. That is one undo step.
5. Delete the sticker file, and open the user's own layer again.

No `reloadFile` follows. Both "Draw guides" and "Draw fan" use the route.

## What stays as it is
- **Removing old guides with "Old guides: Replace"** still goes through the file before the sticker, so the history before the draw is lost for that one draw. [[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]] changes that.
- **A PDF and a recognition note** keep `insertPageElements`. Whether a sticker can be undone there is not known; a sticker there is not part of 1.3.0. [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]] records what undo does on a PDF page with today's path.
- **When a sticker call fails,** the draw goes the old way and the screen's sentence after the draw says that undo will not take this drawing away. The device log names the call that failed.

## Definition of Done
- [x] `__tests__/device-checks/draw.test.tsx` ([[TST-0013-Draws-Against-An-In-Memory-Note]]): a draw in a note calls the five steps in order, never calls `reloadFile`, opens the user's layer again at the end (also when a call throws), and deletes the sticker file. A failing `insertSticker` falls back to `insertElements` and `reloadFile`, with the sentence.
- [x] Curved guides go into the sticker as one many-point element each, as today.
- [x] The progress bar's steps (`DRAW_STAGES`, `src/plan.ts`) and the keep-awake estimate (`fanDrawSeconds`) use the new step lengths: about 83 ms per guide to make and about 0.5 s to place, with no reload step. Unit tests in `__tests__/plan.test.ts` and `__tests__/progress.test.ts`.
- [x] PGTIME log lines for each new step, in the format of the existing ones.
- [x] The README says that one undo takes a drawing away in a note.
- [x] `npm test`, `npx tsc --noEmit` and eslint on the changed files pass.

## Notes
- Built after TASK-0073 (the tag), TASK-0079 (the width, which changes the same `drawSegments`), [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] (the fan on a user's layer) and [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]] (the PDF branch of the same function).
- Not measured, and tried in [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]], the one 1.3.0 tablet session: whether `modifyLayers` before and after the sticker leaves the undo list alone; whether a curve of 33 points keeps its shape in a sticker; whether a wide line keeps its width.
- Tablet finding, 2026-12-19: `convertElement2Sticker` answered `result: false` because the sticker's marks named the guides' layer; the Supernote accepts only layer 0 marks ("sticker trails must be on main layer"). `prepare` in `src/supernote.ts` now makes the elements with `STICKER_LAYER` (0), and the old way sets each element's `layerNum` to the guides' layer just before `insertElements`; the sticker still lands on the open guides layer.
- The sticker file in the plugin's own folder is a new file path. It is overwritten by every draw and deleted after it, so nothing is left in `MyStyle`.
- CI failed on 3cd4c1a (2026-12-19) with a different set of draw checks each run (TST-0004 alone, then TST-0001, TST-0004 and TST-0005), though every check passes on the Mac. The draw tests waited a fixed 760 ms for the screen to close, and the screen closes 700 ms after the draw ends, so a draw that ended more than 60 ms late made them read the note too early (measured on the Mac: the close came 635 to 729 ms after the wait began). `Screen.waitForDrawEnd` in `test-support/screen.ts` now waits until the screen has closed or the Draw button works again, and `draw.test.tsx` and `template.test.tsx` use it. The app code is unchanged.
- CI failed again on 3ae4b08 (2026-12-19): the template check TST-0004.13, TST-0005.9 sampled only one frame with the "Reading the template" bar on the slower Ubuntu runner, and asked for more than one. `template.test.tsx` now needs one frame, and checks that the bar never goes back and, with two or more frames, ends no emptier than it began; `draw.test.tsx` samples no frames. The app code is unchanged.

## Outcome
Built as 1.2.15. The task stays `doing`: the validator will not accept `done` while the acceptance check [[TST-0017-Undo-A-Drawing-On-Device]] has no tablet verdict. In a note, "Draw guides" and "Draw fan" now put their guides on the page as one sticker, so one tap on the Supernote's undo should take the whole drawing away. Whether the tablet does this is not shown by the computer tests; [[TASK-0096]] and [[TST-0017-Undo-A-Drawing-On-Device]] check it.

- `drawSegments` in `src/supernote.ts` follows the route above. It makes the elements, writes `guides.sticker` in the plugin folder (`convertElement2Sticker`), opens the guides layer with `modifyLayers` when it is not the open one, calls `insertSticker`, polls `getLassoRect`, moves the box with `resizeLassoRect` when the guides do not cover the page, closes the selection with `setLassoBoxState(2)`, deletes the file, and opens the user's layer again. No `reloadFile` follows. A throw in the middle still deletes the file and opens the user's layer again.
- **The fallback.** When a step before the placing is refused (the device type or folder, `convertElement2Sticker`, `modifyLayers`, `insertSticker`), the draw goes the old way with `insertElements` and `reloadFile`, and the screen stays open with "The Supernote's undo will not take this drawing away. Close this screen to see the lines." (`UNDO_LOST_MESSAGE`). A selection that never answers, or a move that fails and cannot be undone, throws `MISPLACED_MESSAGE`, as supernote-composition-guides does.
- **Replace.** Removing old guides (`deleteElements` or `clearLayerElements`) still goes through the file before the sticker, so the draw reloads the note once after it; nothing else reloads. [[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]] changes that.
- A new stage, `make`, is in `DRAW_STAGES` (8 s), and `draw` is now the 0.5 s of placing (`MAKE_SECONDS_PER_GUIDE` 0.083, `PLACE_SECONDS` 0.5). `fanDrawSeconds` is 0.5 + 2 + guides × 0.083 (at least 1 s) + 0.5. PGTIME lines: `draw: makeElements`, `convertElement2Sticker`, `modifyLayers, open`, `insertSticker`, `wait for the selection`, `resizeLassoRect`, `setLassoBoxState`, `saveCurrentNote`, `delete sticker file`.
- The README says one undo takes a drawing away in a note, and names the cases that still clear undo.
- The stand-in SDK (`test-support/sdk.ts`) now has `getDeviceType`, `convertElement2Sticker`, `insertSticker`, `getLassoRect`, `resizeLassoRect`, `setLassoBoxState`, `deleteLassoElements` and `modifyLayers`, and a note opens its first layer when its setup names none. `lastInserted()` reads the sticker's elements.
- Tests: six new in `draw.test.tsx` (order, layers, a throw, `insertSticker` refused, the file refused, a frame moves the box, curves), five in `plan.test.ts`, and the progress and keep-awake tests changed to the new step lengths. `npm test` passes 740 of 740; `tsc --noEmit` and eslint on the changed files are clean.

Readings chosen: the note says the undo sentence appears "after the draw", so a fallback draw keeps the screen open (it does not close by itself). A settle wait of 1 s after the selection closes gives the Supernote time to list the undo step (supernote-composition-guides found up to 0.55 s); it is not in the 0.5 s of `PLACE_SECONDS`. The waits are skipped under jest.

For the tablet (TASK-0096): one tap of undo removes all the guides of a draw and a second tap undoes the user's own earlier stroke; redo brings the guides back; the user's layer is open again after the draw; a curve of 33 points keeps its shape and a wide line keeps its width; the time of a 96-line draw is near the PGTIME figures above.
