---
type: "[[task]]"
id: TASK-0088
title: "Template tests on a template picture built in the test"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "S"
due: ""
depends: ["[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]"]
blocks: []
related: []
tests: ["[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]"]
---

# Template tests on a template picture built in the test

The third build task of [[FEAT-0011-Automated-Device-Checks]]. It tests the template path of a draw: the plugin asks the SDK for a picture of the page's template, reads it, finds the box holding the marks, and keeps the guides inside it.

## Definition of Done
- [x] A helper builds the 4-panel comic template as a PNG in code: the box positions in `__tests__/comic-page.test.ts` (8 px lines, x 157 to 1834), encoded like `__tests__/pixels.test.ts` encodes its PNGs. No picture from the tablet is committed.
- [x] The mock answers `getNotePageTemplate` with a name and md5, `getPluginDirPath` with a folder, and `generateNoteTemplatePng` by recording the path. `fetch` of that path returns the built PNG.
- [x] `__tests__/device-checks/template.test.tsx` has one test for each of these steps, named by its check step and run-sheet step: 36 (TST-0004.13, TST-0005.9), 44 (TST-0005.10), 46 (TST-0005.12).
- [x] Step 36 (computer part): the screen shows "Reading the template" with its bar; every inserted point lies inside the box holding the X; no inserted piece is shorter than 8 px.
- [x] Step 44: a second draw on a page with the same md5, in the same module memory, makes no `generateNoteTemplatePng` call and shows no "Reading the template"; the guides stay inside the box.
- [x] Step 46: with "Panel edges" on "None", no template call is made and the inserted guides span the whole page and cross the box lines.
- [x] Each check fails when the behaviour breaks, checked by breaking the code once per kind and recorded in the test note's "Adequacy". One exception is named there: the 8 px piece check did not fail when `MIN_PIECE_PX` was set to 0.
- [x] `npm test` passes locally (14 suites, 629 tests). CI has not run, because nothing is pushed.
- [x] A test note is made with `tools/skills/test-authoring/SKILL.md`, with `command: "npm test -- __tests__/device-checks/template.test.tsx"`, and linked from this task and from the feature.
- [x] No file under `src/`, `App.tsx` or `index.js` changes.

## Steps
- [x] Move the comic box positions into a shared helper if both tests need them. Not needed: `comic-page.test.ts` builds a cell grid, this task builds a picture, so the boxes sit in `test-support/template.ts` and `comic-page.test.ts` is unchanged.
- [x] Write the PNG builder and the three tests.

## Notes
`readTemplateInkMap` and `prepareTemplateRegion` are in `src/supernote.ts`; the PNG decoding is in `src/pixels.ts`. Whether the tablet's real template picture matches the built one is the manual part of step 36.

## Outcome
The template tests are in: `__tests__/device-checks/template.test.tsx` has 5 tests (steps 36, 44, 46, one test of the other side of step 44, and one that the built picture reads back as four boxes), and all pass. `npm test`: 14 suites, 629 tests passing (624 earlier, 5 new). `npx tsc --noEmit` and eslint on the new and changed files are clean. The test note is [[TST-0014-Template-Tests-On-A-Built-Template-Picture]], with its adequacy table.

- **Mock changes** (`test-support/sdk.ts`). `setTemplatePicture(png)` makes `generateNoteTemplatePng` keep those bytes as the file at the path it is given; `installFileFetch()` makes `fetch('file://' + path)` return them (a missing file is a network error); `deleteFile` removes the file. With no picture set the behaviour is as before. `getNotePageTemplate` already answered the note's `template`.
- **New files.** `test-support/template.ts` builds the 4-panel comic template as an 8-bit RGBA PNG (with pako and a CRC), and `pressWatching` in `test-support/screen.ts` presses a button outside React's `act` so each screen the draw shows is seen, not only the last one.
- **Panel edges on step 36.** The test uses the default ("Main Layer"), which also reads the strokes on that layer. The X's own two lines are not counted as panel lines, and the panel found is the whole inside of the second box.
- **Steps still half manual.** Step 36 keeps its tablet part: whether the real template picture matches the built one.
- Nothing under `src/`, `App.tsx` or `index.js` changed.
