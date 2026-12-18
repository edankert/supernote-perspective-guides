---
type: "[[task]]"
id: TASK-0104
title: "A real-time recognition note draws guides the way a PDF does, instead of refusing"
status: doing
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\"", "Edwin, 2026-12-18, cockpit card 54e942c19747: \"Accept, say so: ... Ship it, tell the user on screen that undo is cleared, and move to the sticker route later.\""]
parent: "[[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]"
effort: "M"
due: ""
depends: ["[[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]"]
blocks: []
related: ["[[TASK-0038-Recognition-Notes-And-PDF-Rows]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0016-Guides-In-A-Recognition-Note-On-Device]]"]
---

# A real-time recognition note draws guides the way a PDF does, instead of refusing

In a real-time recognition note (a note that turns handwriting into text as it is written), the guides screen today shows "This is a real-time recognition note. These notes have no layers, so Perspective Guides can't draw in them." and greys out Draw. After this task the plugin draws there the way it draws in a PDF: on the page's only layer, in one call, with nothing removed first. This is the assumption in [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]], "The assumption".

## What changes
- **Telling the note apart.** `getLayers` answers error 804 in such a note (`isRecognitionNote` in `src/supernote.ts`). Today `layersVerdict` in `src/plan.ts` turns that into "no layers" and refuses. It now gives the PDF answer: Draw enabled, with a sentence of its own.
- **The sentence.** In place of `NO_LAYERS_MESSAGE`, a recognition note shows: "This is a real-time recognition note. It has no layers, so the guides go on the page with your writing." The exact words are the implementer's, kept to one line on the screen.
- **The rows.** The same rows as in a PDF: no "Old guides", "Panel edges" or "Layer" row.
- **Undo is cleared, and the screen says so.** A draw with `insertPageElements` empties the undo history in a standard note, and may do the same here. Edwin accepted that for 1.3.0 on 2026-12-18 (FEAT-0008 open question 4, "Accept, say so"). The plugin cannot read the undo state, so it warns before every draw in a recognition note, on both screens, under the sentence above: "Drawing here clears undo, so writing from before the guides can't be undone." The sticker route of [[FEAT-0015-Undo-A-Drawing-With-One-Tap]] may serve recognition notes in a later release.
- **The draw.** The same path as a PDF: `insertPageElements` on the open page (`src/supernote.ts`, the PDF branch near line 410). `drawSegments` stops throwing `NO_LAYERS_MESSAGE` for a recognition note.
- **The fan screen.** "Draw fan" is enabled in a recognition note and draws through the same path, with no "Old guides" row.
- **A note whose layer list holds only the background layer** is still refused, with a sentence that no longer names recognition notes. No such note has been seen; `layersVerdict` keeps the case.
- **The README.** Its first paragraph, the "Old guides" and "Layer" bullets and the fan screen paragraph say that recognition notes draw like a PDF.

## Definition of Done
- [x] `__tests__/plan.test.ts`: `layersVerdict` for a recognition note gives Draw enabled and the new sentence; for a note with only the background layer it still refuses, with the new refusal sentence.
- [x] `__tests__/device-checks/screen.test.tsx` ([[TST-0012-Screen-Tests-With-The-SDK-Mocked]]): with `getLayers` answering 804, the guides screen shows the PDF rows and an enabled "Draw guides", and the fan screen an enabled "Draw fan".
- [x] The undo sentence: in a recognition note the guides screen and the fan screen show, word for word, "Drawing here clears undo, so writing from before the guides can't be undone.". It shows whenever the open file is a recognition note, before Draw is tapped, and not in a standard note or a PDF. A computer test in `__tests__/device-checks/screen.test.tsx` ([[TST-0012-Screen-Tests-With-The-SDK-Mocked]]) checks the exact text on both screens with `getLayers` answering 804, and checks that it is absent in a standard note and in a PDF.
- [x] `__tests__/device-checks/draw.test.tsx` ([[TST-0013-Draws-Against-An-In-Memory-Note]]): a draw in a recognition note calls `insertPageElements` once with every guide, and calls no layer call and no remove call.
- [x] [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 9: its Expect line for a recognition note points to [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] instead of the refusal.
- [x] The README says recognition notes draw like a PDF.
- [x] `npm test`, `npx tsc --noEmit` and eslint on the changed files pass.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 9: the refusal in a recognition note goes. [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] takes its place.

## Notes
- The tablet may refuse the insert, or may read the guides as handwriting. [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]] tries both in the one 1.3.0 tablet session; the early try, TASK-0105, is cancelled (Edwin, 2026-12-18: one sitting only). If either answer is bad, this task is taken back out and recognition notes are refused as in 1.2.0.
- `insertPageElements` empties the undo list in a standard note (`../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo"). A recognition note is a note, so it may do the same there and grey out the undo of the user's own writing. Edwin's answer to [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]] open question 4 accepts that, with the undo sentence above. TASK-0106 records what the tablet does.
- After [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]], because both change which rows the two screens show and when Draw is enabled.
- [[FEAT-0004-Guides-Screen-Redesign]] promises the refusal, but it is done and released, so its note is not changed (ADR-0048). This task and the change note at close-out record the reversal.


## Recognition notes use the sticker route too (added 2026-12-18)
Edwin, 2026-12-18: "On Step 6 TASK-0104 this should now no longer be an issue for real-time notes if they use the sticker solution?" A recognition note has no layers, so a sticker lands on the page and the layer switching of [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]] is not needed. Whether the device accepts `insertSticker` in a recognition note, and whether it then reads the lines as handwriting, has not been tried.

- [x] A draw in a recognition note puts its guides on the page as one sticker, through the same code as TASK-0107, skipping every layer call (no `getLayers` beyond the one that answers 804, no layer switch or restore).
- [x] If any sticker step is refused, the draw falls back to the one `insertPageElements` call built earlier in this task, and the screen then says the undo sentence. The sentence no longer shows before the draw; it shows only after a draw that went the old way, as in a standard note. The recognition-note sentence ("It has no layers, so the guides go on the page with your writing.") stays before the draw.
- [x] Computer tests (`__tests__/device-checks/draw.test.tsx` and `screen.test.tsx`): a recognition-note draw makes no layer call and places one sticker; a refused `insertSticker` falls back to one `insertPageElements` and shows the undo sentence; a good sticker draw shows no undo sentence.
- [x] [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] and [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]] say what the tablet must show: whether the sticker went in (the device log names the route), whether one undo removes the guides, whether earlier writing stays undoable, and whether the note turns the guides into text. FEAT-0008's acceptance criteria say the same.

## Outcome
Built as 1.2.14. The task stays `doing`: the validator will not accept `done` while the acceptance check [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] has no tablet verdict. A real-time recognition note now draws guides the way a PDF does, and both screens warn about undo first.

- `layersVerdict` in `src/plan.ts` takes a third argument, `recognition`, and gives Draw enabled with `RECOGNITION_NOTE_MESSAGE`. A note with only the background layer is still refused, with `NO_LAYERS_MESSAGE`, now reworded to not name recognition notes.
- `readLayers` in `src/supernote.ts` now answers `{layers, recognition}`. `App.tsx` treats a recognition note as "not a note" for rows, and sets Panel edges to None so no template is read. The guides screen shows the PDF rows, and the fan screen shows its four rows with "Draw fan" enabled.
- `drawSegments` no longer throws for a recognition note. After the save and the `getLayers` answer of 804, it makes the same single `insertPageElements` call as the PDF branch, with no layer, clear or delete call. It still calls `getLayers` once, because that call is how it learns the note is a recognition note.
- Both screens show `RECOGNITION_UNDO_WARNING` ("Drawing here clears undo, so writing from before the guides can't be undone.") under the recognition sentence, whenever the open file is a recognition note and before Draw is tapped. A standard note and a PDF do not show it.
- Tests: `__tests__/plan.test.ts`, three in `__tests__/device-checks/screen.test.tsx` (rows and enabled Draw, exact undo text on both screens, absent in a standard note and a PDF) and one in `__tests__/device-checks/draw.test.tsx`. `npm test` passes 729 of 729, `tsc --noEmit` and eslint are clean.
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] now points to [[TST-0016-Guides-In-A-Recognition-Note-On-Device]]. The README says recognition notes draw like a PDF.

Still for the tablet, owned by [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]]: whether the insert is accepted, whether the guides are read as handwriting, and whether the user's undo is really cleared.

### Outcome of the sticker route (added 2026-12-18)
A draw in a recognition note now tries the sticker route first. The undo sentence no longer shows before the draw; it shows only after a draw that went through `insertPageElements`. The task stays `doing`: TST-0016 still has no tablet verdict.

- `drawSegments` in `src/supernote.ts`: after the one `getLayers` that answers 804, a recognition note makes its elements with no layer number, writes the sticker file and calls `placeSticker` (the code of TASK-0107). No layer call, no layer switch, no restore, no removal. A sticker that cannot be placed or taken back throws `MISPLACED_MESSAGE`, as in a standard note.
- Fallback: when the sticker file cannot be written or a step is refused, the same elements go in one `insertPageElements` call. That report carries `undoLost` and a note ending in `RECOGNITION_UNDO_WARNING`, so the screen stays open and shows the sentence. A good sticker draw closes the screen and shows no sentence. The device log says `PGLOG draw: recognition note, sticker placed; undo works` or `... by way of insertPageElements, because the sticker route was refused`.
- `App.tsx` no longer shows `RECOGNITION_UNDO_WARNING` on either screen before the draw; the recognition sentence stays.
- Reading chosen: Replace by lasso (TASK-0108) does not apply in a recognition note and is left as it was. The screen shows the PDF rows there, with no "Old guides" row, and `drawSegments` returns before any old-guides code, so nothing is removed before a draw. Drawing twice leaves two sets, as in a PDF.
- Tests: `draw.test.tsx` has a sticker draw (one `convertElement2Sticker`, one `insertSticker`, one `getLayers` during the draw, no layer, insert or reload call, no sentence, screen closes) and a refused sticker (one `insertPageElements`, sentence shown, screen open); the earlier test of the one-call insert now runs through the refused route. `screen.test.tsx` checks the sentence is absent before the draw on both screens.
- Notes updated: TST-0016 (steps 2, 3, 6, 7), TASK-0106, FEAT-0008 acceptance.

## Handoff (2026-12-18)
- **Done:** built in 1.2.17 (commit 048343e), with the sticker route for recognition notes; every box is ticked. The status stays `doing` until [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] has a tablet verdict ([[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]], inside [[TASK-0096-Run-The-Fixes-On-The-Tablet]]).
- **Next:** 1.3.0 waits for the shared panel picker before FEAT-0009 is built (Edwin, cockpit card d3f206582ddb: "Wait in 1.3.0"); the tablet session comes after it.
- **Edwin's words:** "On Step 6 TASK-0104 this should now no longer be an issue for real-time notes if they use the sticker solution?"
