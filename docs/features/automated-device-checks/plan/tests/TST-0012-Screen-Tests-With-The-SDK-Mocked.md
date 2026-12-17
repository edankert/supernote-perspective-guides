---
type: "[[test]]"
id: TST-0012
title: "The plugin's screen, with the Supernote SDK mocked: 22 tablet steps run on the computer"
status: active
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
scope: feature
level: integration
entrypoint: "__tests__/device-checks/screen.test.tsx"
command: "npm test -- __tests__/device-checks/screen.test.tsx"
last_verified: 2026-12-17
covers: ["[[FEAT-0011-Automated-Device-Checks]]"]
issues: []
tasks: ["[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]"]
artifacts: []
adequacy: "Each kind of check was broken once in the plugin and the matching test failed: a row, a sentence, a greyed-out button, a remembered choice, the 'More below' marker, the default layer, the recognition-note code and the fan title. See Adequacy."
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0011-Device-Checks-Run-By-Command]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The plugin's screen, with the Supernote SDK mocked: 22 tablet steps run on the computer

## Purpose
Runs 22 steps of the tablet run sheet (`docs/tests/acceptance/RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0.md`) on the computer, where the result is on the plugin's screen alone: which rows show, what the sentences say, which buttons are greyed out, and which choices the screen remembers. `App.tsx` is rendered with `react-test-renderer`, and `sn-plugin-lib` is replaced by an in-memory stand-in (`__mocks__/sn-plugin-lib.ts`, `test-support/sdk.ts`) that keeps a note and records every call. The tests name each step as "TST-0003.1, TST-0005.1 (step 1)".

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-0012` reproduces an executable test's run locally without writing anything.

## Procedure
- Run `npm test -- __tests__/device-checks/screen.test.tsx`.
- `npm test -- __tests__/device-checks` also runs `harness.test.tsx`: 25 tests of the stand-in note, its call log and failures, the lasso shape helpers and the screen helper.

## Expected results
- All 22 screen tests pass: steps 1, 2, 3, 4, 5, 18, 20, 24, 26, 28, 29, 33, 34, 45, 47, 48, 52, 56, 58, 61, 63 and 66 of the run sheet.
- The plugin's source (`App.tsx`, `index.js`, `src/`) is unchanged.

## Evidence (fill after running)
- 2026-12-17, `npm test -- __tests__/device-checks/screen.test.tsx`: 1 suite, 22 tests passed.
- 2026-12-17, `npm test`: 12 suites, 592 tests passed (the 545 earlier tests, 22 screen tests, 25 harness tests). `npx tsc --noEmit` is clean, and `npx eslint` reports nothing for the new files.

## Adequacy (who verifies this test?)
Each kind of check was broken once in the plugin's code, the screen tests were run, and the code was restored with `git checkout`. The restored tree has no change under `src/` or `App.tsx`.

| Kind | Break | Test that failed |
| - | - | - |
| A row | `guidesRows` no longer pushes `'type'` | step 29 (TST-0004.6) |
| A sentence | "Curved guides need one point" reworded | step 33 (TST-0004.10) |
| A greyed-out button | "More lines" never disabled | step 3 (TST-0005.3) |
| A remembered choice | `linesMemory` is no longer written | step 28 (TST-0004.5) |
| The "▼ More below" marker | `showsMoreBelow` always false | step 2 (TST-0005.2) |
| The layer the row starts on | `defaultLayerChoice` never finds "Guides" | steps 52 and 61 (TST-0005.18, TST-0005.27) |
| The recognition-note code | 804 changed to 805 | step 66 (TST-0005.32) |
| A title | "One-point perspective" reworded | step 63 (TST-0005.29) |

Each break failed exactly the test or tests named, and no other. The screen tests compare no floating-point numbers, so they need no tolerance on Node 20.
