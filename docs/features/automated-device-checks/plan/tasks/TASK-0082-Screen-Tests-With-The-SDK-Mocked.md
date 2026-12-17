---
type: "[[task]]"
id: TASK-0082
title: "The test harness and the screen tests, with the Supernote SDK mocked"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "M"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0011-Device-Checks-Run-By-Command]]"]
---

# The test harness and the screen tests, with the Supernote SDK mocked

The first build task of [[FEAT-0011-Automated-Device-Checks]]. It builds what the other two build tasks use: a mock of `sn-plugin-lib` that keeps a note in memory, and a helper that renders `App.tsx`. Then it writes one test for each run-sheet step whose result is on the plugin's screen alone.

## Definition of Done
- [ ] `__mocks__/sn-plugin-lib.ts` mocks `PluginManager`, `PluginCommAPI`, `PluginFileAPI`, `PluginNoteAPI` and `FileUtils`, covering every call in `App.tsx`, `index.js` and `src/supernote.ts`. Each call is recorded with its arguments, in order.
- [ ] The mock keeps an in-memory note that a test sets up: the file path (`.note` or `.pdf`), the page number and size, the layers top first (background included), and the elements with `layerNum`, `numInPage`, pen colour, width and points. `insertLayer`, `insertElements`, `insertPageElements`, `deleteElements` and `clearLayerElements` change it; `getLayers` and `getElements` read it. `deleteElements` leaves the other elements' `numInPage` as they were (see the feature, "Assumptions").
- [ ] A test can make any call fail with a given code and message, for example `getLayers` with 804.
- [ ] The lasso returns shapes a test sets, built by helpers: an X, a line, two converging lines, a frame, a box face, a box corner, and a handwritten word. Their shape follows `getLassoGeometries` as `src/marks.ts` reads it.
- [ ] A render helper mounts `App.tsx` with `react-test-renderer` 19.0.0 under the `react-native` Jest preset. It presses the lasso button or the toolbar button through the listener `App.tsx` registers, finds rows, buttons and sentences by their text, and waits for the screen to settle after a press.
- [ ] A test chooses whether the module memory (remembered rows, cached template pictures) starts fresh, with `jest.isolateModules`, or carries over from the test before.
- [ ] The helpers live outside `__tests__/` (for example `test-support/`), because Jest runs every file under `__tests__/` as a test.
- [ ] `__tests__/device-checks/screen.test.tsx` has one test for each of these steps, named by its check step and run-sheet step, such as "TST-0003.1, TST-0005.1 (step 1)": 1 (TST-0003.1, TST-0005.1), 2 (TST-0005.2), 3 (TST-0005.3), 4 (TST-0005.4), 5 (TST-0005.5), 18 (TST-0003.14), 20 (TST-0003.16), 24 (TST-0004.1), 26 (TST-0004.3), 28 (TST-0004.5), 29 (TST-0004.6), 33 (TST-0004.10), 34 (TST-0004.11), 45 (TST-0005.11), 47 (TST-0005.13), 48 (TST-0005.14), 52 (TST-0005.18), 56 (TST-0005.22), 58 (TST-0005.24), 61 (TST-0005.27), 63 (TST-0005.29), 66 (TST-0005.32). What each test checks is the step's row in `plan/PLAN.md`, "Which steps go where".
- [ ] Each kind of check fails when the behaviour breaks: a row, a sentence, a disabled button, a remembered value. This is checked by breaking the code once per kind, and the result goes in the test note's "Adequacy".
- [ ] `npm test` passes locally and in CI, and the 545 earlier tests still pass.
- [ ] A test note is made with `tools/skills/test-authoring/SKILL.md`, with `command: "npm test -- __tests__/device-checks/screen.test.tsx"`, and linked from this task and from the feature.
- [ ] No file under `src/`, `App.tsx` or `index.js` changes.

## Steps
- [ ] Read the call sites in `src/supernote.ts` and `App.tsx` and list every SDK call and the shape of its answer.
- [ ] Write the mock and the in-memory note, with a small test of the note itself.
- [ ] Write the render helper and the lasso shape helpers.
- [ ] Write the 22 screen tests.

## Notes
React 19 marks `react-test-renderer` as deprecated, but it still works. If it does not work under React Native 0.79, use `@testing-library/react-native` and add the new dev dependency to the feature's risk scan. The draw and template tests ([[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]], [[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]) build on this harness.
