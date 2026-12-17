---
type: "[[test]]"
id: TST-0013
title: "Draws against an in-memory note: 32 tablet steps run on the computer"
status: active
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
scope: feature
level: integration
entrypoint: "__tests__/device-checks/draw.test.tsx"
command: "npm test -- __tests__/device-checks/draw.test.tsx"
last_verified: 2026-12-17
covers: ["[[FEAT-0011-Automated-Device-Checks]]"]
issues: []
tasks: ["[[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]]"]
artifacts: []
adequacy: "Each kind of check was broken once in the plugin and the matching tests failed: a pen colour, a layer number, a deleted element, a point outside the frame, a failed insertLayer and a clearLayerElements on the wrong layer. See Adequacy."
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0011-Device-Checks-Run-By-Command]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Draws against an in-memory note: 32 tablet steps run on the computer

## Purpose
Runs 32 steps of the tablet run sheet (`docs/tests/acceptance/RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0.md`) on the computer, where the result is what a draw does to the note: which layer the guides go on, their pen colours and widths, where their points lie, and which old elements are deleted or cleared. Each test renders `App.tsx`, presses Draw, and reads the in-memory note and the call log of the Supernote SDK stand-in (`test-support/sdk.ts`). The geometry is judged by `test-support/draw.ts`, in page pixels with a tolerance. Eight tests end "computer part": they check what the plugin asks the SDK to do, and Edwin still looks once at what the tablet shows (steps 6, 7, 14, 19, 23, 42, 62 and 65).

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-0013` reproduces an executable test's run locally without writing anything.

## Procedure
- Run `npm test -- __tests__/device-checks/draw.test.tsx`. It takes about 45 seconds, because a draw that closes the screen waits 760 ms for the screen's own 700 ms pause.

## Expected results
- All 32 tests pass: steps 6, 7, 13, 14, 15, 16, 17, 19, 21, 22, 23, 25, 27, 30, 31, 32, 35, 37, 38, 39, 41, 42, 43, 49, 50, 51, 54, 59, 60, 62, 64 and 65 of the run sheet.
- Step 35 passes with the outcome "curves": for three Xs at (300, 1450), (1600, 1400) and (950, 1250) the plugin draws curves through all three, and does not show the square-box sentence.
- The plugin's source (`App.tsx`, `index.js`, `src/`) is unchanged.

## Evidence (fill after running)
- 2026-12-17, `npm test -- __tests__/device-checks/draw.test.tsx`: 1 suite, 32 tests passed.
- 2026-12-17, `npm test`: 13 suites, 624 tests passed (592 earlier, 32 draw tests). `npx tsc --noEmit` is clean, and `npx eslint` reports nothing for the new and changed files.

## Adequacy (who verifies this test?)
Each kind of check was broken once in the plugin's code, the draw tests were run, and the file was restored with `git checkout`. The restored tree has no change under `src/` or `App.tsx`.

| Kind | Break | Tests that failed |
| - | - | - |
| A pen colour | `horizonColour` always answers 157 | steps 6, 25, 30, 37 and 41 |
| A layer | `makeElements` puts every element on layer 0 | 13 tests: steps 7, 14, 16, 17, 23, 27, 32, 42, 51, 54, 59, 60 and 65 |
| A deleted element | `deleteElements` is sent the list without its first number | steps 14, 17, 27, 32, 42 and 51 |
| A point outside the frame | straight guides in a frame are made for the whole page | steps 15, 16 and 17 |
| A failed insertLayer | the check of the `insertLayer` answer is removed | step 62 |
| A clear on the wrong layer | `clearLayerElements` is sent layer + 1 | step 65 |

Each break failed the tests named and no others. A colour break that leaves the guides' own colour alone shows in the horizon tests only; a layer break shows wherever a test reads the layer number.

## Assumptions the tests make
- **The template read finds no panel.** On a page with no frame the plugin first reads the page template. The stand-in writes no picture, so the read fails and the guides cover the whole page, as they do on a blank template. Template boxes are TASK-0088.
- **Float tolerance.** A straight guide goes through a point when both its ends lie within 1 to 4 px of a line through the point and the guide's middle; a curve when it passes within 1.5 px of the point. The plugin rounds every point to a whole pixel, so exact equality is never asked of a float.
- **The tablet's real layer limit and its error code are not known.** Step 62 uses an invented code (1599) and the message "too many layers"; the test checks only that a failed `insertLayer` stops the draw and its error reaches the screen.
