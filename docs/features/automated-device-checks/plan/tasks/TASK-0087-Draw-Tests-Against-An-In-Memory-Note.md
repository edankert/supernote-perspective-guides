---
type: "[[task]]"
id: TASK-0087
title: "Draw tests: what a draw inserts, deletes and clears in an in-memory note"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "M"
due: ""
depends: ["[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]"]
blocks: []
related: []
tests: ["[[TST-0013-Draws-Against-An-In-Memory-Note]]"]
---

# Draw tests: what a draw inserts, deletes and clears in an in-memory note

The second build task of [[FEAT-0011-Automated-Device-Checks]]. Using the harness from [[TASK-0082-Screen-Tests-With-The-SDK-Mocked]], each test presses Draw and then checks the note the mock keeps in memory: which layer the guides went on, their colours, widths and points, and which old elements were deleted or cleared.

## Definition of Done
- [x] `__tests__/device-checks/draw.test.tsx` has one test for each of these steps, named by its check step and run-sheet step, such as "TST-0003.2 (step 6)": 6 (TST-0003.2), 7 (TST-0003.3), 13 (TST-0003.9), 14 (TST-0003.10), 15 (TST-0003.11), 16 (TST-0003.12), 17 (TST-0003.13), 19 (TST-0003.15), 21 (TST-0003.17), 22 (TST-0003.18), 23 (TST-0003.19), 25 (TST-0004.2), 27 (TST-0004.4), 30 (TST-0004.7), 31 (TST-0004.8), 32 (TST-0004.9), 35 (TST-0004.12), 37 (TST-0004.14), 38 (TST-0004.15), 39 (TST-0004.16), 41 (TST-0005.6), 42 (TST-0005.7), 43 (TST-0005.8), 49 (TST-0005.15), 50 (TST-0005.16), 51 (TST-0005.17), 54 (TST-0005.20), 59 (TST-0005.25), 60 (TST-0005.26), 62 (TST-0005.28), 64 (TST-0005.30), 65 (TST-0005.31). What each test checks is the step's row in `plan/PLAN.md`, "Which steps go where". For a step marked "Computer + manual", the test name ends in "computer part".
- [x] Geometry is checked with tolerances, not exact numbers: for example, every inserted line passes within 2 px of the vanishing point, and every inserted point lies inside the frame. A helper does the geometry, so one test reads as the step's own words.
- [x] Steps that remove old guides (14, 17, 27, 32, 42, 51) check the exact `numInPage` list passed to `deleteElements`, and that the user's own strokes (the X, the frame, the handwritten word of step 23) stay in the note.
- [x] Step 62 makes `insertLayer` fail and checks that nothing is inserted and the screen shows the error sentence.
- [x] Step 65 checks `clearLayerElements` on the "Guides" layer and that the fan meets near (960, 1024).
- [x] Each kind of check fails when the behaviour breaks: a colour, a layer, a deleted element, a point outside the frame. This is checked by breaking the code once per kind, and the result goes in the test note's "Adequacy".
- [x] `npm test` passes locally. CI has not run, because nothing is pushed.
- [x] A test note is made with `tools/skills/test-authoring/SKILL.md`, with `command: "npm test -- __tests__/device-checks/draw.test.tsx"`, and linked from this task and from the feature.
- [x] No file under `src/`, `App.tsx` or `index.js` changes.

## Steps
- [x] Add the geometry helpers.
- [x] Write the tests in run-sheet order, with each part's pages set up in the in-memory note as the run sheet lays them out.

## Notes
Step 35 records which outcome the wide, flat triangle gives today, curves or the square-box sentence, and the test name says which. A curve is inserted as one `straightLine` element with many points (`drawSegments` in `src/supernote.ts`).

## Outcome
The draw tests are in: `__tests__/device-checks/draw.test.tsx` has 32 tests, one for each listed step, and all pass. `npm test`: 13 suites, 624 tests passing (592 earlier, 32 new). `npx tsc --noEmit` and eslint on the new and changed files are clean. The test note is [[TST-0013-Draws-Against-An-In-Memory-Note]], with the adequacy table: six kinds of break (a colour, a layer, a deleted element, a point outside the frame, a failed `insertLayer`, a clear on the wrong layer), each caught by the tests it should affect.

- **Files.** New: `test-support/draw.ts` (what a draw put in the note, and the geometry), `__tests__/device-checks/draw.test.tsx`. Changed: `test-support/shapes.ts` gained `levelBoxFace`, `levelBoxPoints`, `boxFacePoints` and `boxCornerPoints`, and a `scale` for `boxCorner`. The mock (`__mocks__`, `test-support/sdk.ts`) needed no change. Nothing under `src/`, `App.tsx` or `index.js` changed.
- **Gate.** TST-0011 stays unsettled, so this task lists its own command test note, as TASK-0082 did.
- **Step 35 reading.** The wide, flat triangle (Xs at (300, 1450), (1600, 1400), (950, 1250)) gives curves, not the square-box sentence, and the test name says "curves". Edwin's own triangle on the tablet may give the other outcome.
- **Steps 37 to 39 use boxes with the points on the page.** The test boxes have their vanishing points at (360, 550) and (1560, 550), and (180, 1150), (1740, 1180) and (990, 2380), so "the curves meet at the point" can be measured. A box with the points far off the page cannot be measured this way, because the curves are cut at the page edge.
- **Step 21 and 22 fan lines** are compared with a line through the point and the guide's own middle, so a short guide cut off at the page corner is judged by where its ends are, not by an angle that half a pixel moves by ten pixels at the point.
- **Each tablet step left to Edwin** (the "manual" half of the eight "computer part" tests) is unchanged: the tablet's own screen, Layers panel, PDF saving and lasso menu.
