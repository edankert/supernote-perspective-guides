---
type: "[[task]]"
id: TASK-0088
title: "Template tests on a template picture built in the test"
status: backlog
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
tests: ["[[TST-0011-Device-Checks-Run-By-Command]]"]
---

# Template tests on a template picture built in the test

The third build task of [[FEAT-0011-Automated-Device-Checks]]. It tests the template path of a draw: the plugin asks the SDK for a picture of the page's template, reads it, finds the box holding the marks, and keeps the guides inside it.

## Definition of Done
- [ ] A helper builds the 4-panel comic template as a PNG in code: the box positions in `__tests__/comic-page.test.ts` (8 px lines, x 157 to 1834), encoded like `__tests__/pixels.test.ts` encodes its PNGs. No picture from the tablet is committed.
- [ ] The mock answers `getNotePageTemplate` with a name and md5, `getPluginDirPath` with a folder, and `generateNoteTemplatePng` by recording the path. `fetch` of that path returns the built PNG.
- [ ] `__tests__/device-checks/template.test.tsx` has one test for each of these steps, named by its check step and run-sheet step: 36 (TST-0004.13, TST-0005.9), 44 (TST-0005.10), 46 (TST-0005.12).
- [ ] Step 36 (computer part): the screen shows "Reading the template" with its bar; every inserted point lies inside the box holding the X; no inserted piece is shorter than 8 px.
- [ ] Step 44: a second draw on a page with the same md5, in the same module memory, makes no `generateNoteTemplatePng` call and shows no "Reading the template"; the guides stay inside the box.
- [ ] Step 46: with "Panel edges" on "None", no template call is made and the inserted guides span the whole page and cross the box lines.
- [ ] Each check fails when the behaviour breaks, checked by breaking the code once per kind and recorded in the test note's "Adequacy".
- [ ] `npm test` passes locally and in CI.
- [ ] A test note is made with `tools/skills/test-authoring/SKILL.md`, with `command: "npm test -- __tests__/device-checks/template.test.tsx"`, and linked from this task and from the feature.
- [ ] No file under `src/`, `App.tsx` or `index.js` changes.

## Steps
- [ ] Move the comic box positions into a shared helper if both tests need them, without changing `comic-page.test.ts`'s results.
- [ ] Write the PNG builder and the three tests.

## Notes
`readTemplateInkMap` and `prepareTemplateRegion` are in `src/supernote.ts`; the PNG decoding is in `src/pixels.ts`. Whether the tablet's real template picture matches the built one is the manual part of step 36.
