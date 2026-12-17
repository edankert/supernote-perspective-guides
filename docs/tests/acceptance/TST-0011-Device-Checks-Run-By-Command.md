---
type: "[[test]]"
id: TST-0011
title: "The computer tests cover every step they can, and the short run sheet keeps only the tablet steps"
status: active
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
scope: feature
level: acceptance
entrypoint: "__tests__/device-checks/"
command: ""
last_verified: ""
mark: done
verdict_date: 2026-12-17
covers: ["[[FEAT-0011-Automated-Device-Checks]]"]
issues: []
tasks: ["[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]", "[[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]]", "[[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]", "[[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]", "[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]"]
area: "Drawing guides"
after: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
readiness_for: {supernote: {kind: decision, reason: "Not part of the 2026-12-17 tablet run. The note records an earlier pass (mark: done) that is not in the ledger yet; Edwin decides whether to carry it over.", result: excused}}
---

# The computer tests cover every step they can, and the short run sheet keeps only the tablet steps

## Purpose
Shows that every step of TST-0003, TST-0004 and TST-0005 with a computer part has a passing Jest test, and that the run sheet left for Edwin holds only the steps whose result shows on the tablet alone. No tablet is needed for this check.

## Setup
- A checkout of the repository with `npm ci` run.
- The table in `docs/features/automated-device-checks/plan/PLAN.md`, "Which steps go where".

## Steps
1. Run `npm test -- __tests__/device-checks`.
2. Compare the test names with the table's steps marked "Computer" or "Computer + manual".
3. Open [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]], and compare its "Check step (old step)" column with the table's steps marked "Manual" or "Computer + manual".
4. Run `git diff` against the commit before the tests on `src/`, `App.tsx` and `index.js`.

## Expect
- Step 1: every test passes.
- Step 2: each of the 57 steps with a computer part has exactly one test named by its check step and run-sheet step.
- Step 3: the sheet holds the 18 manual steps, each with a one-line reason, and no step that is computer only. Lines marked "setup" prepare a later line and check nothing.
- Step 4: no change to the plugin's code.

## Evidence

### 2026-12-17, on the computer (no tablet)
Run by the agent that wrote the short run sheet, at the close of [[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]].

| Step | Result |
| - | - |
| 1 | `npx jest __tests__/device-checks`: 4 suites, 84 tests passed (22 screen, 32 draw, 5 template, 25 harness). The full `npm test`: 14 suites, 629 tests passed. |
| 2 | Each of the 57 steps with a computer part has a test whose name holds "(step N". Step 44 has two: the step itself, and "(step 44, other side)", which checks that a restarted plugin asks for the template again. No test names a step outside the 57. |
| 3 | [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] lists the 18 steps 6, 7, 8, 9, 10, 11, 12, 14, 19, 23, 36, 42, 53, 55, 57, 62, 65 and 67, each with a reason. No computer-only step is on it. Four lines are marked setup. |
| 4 | `git diff --stat 333ec69^ HEAD -- src App.tsx index.js` prints nothing: the plugin's code is unchanged. |

## Not this check
- Whether the guides are right on the tablet: TST-0003, TST-0004 and TST-0005 say that, through the new run sheet.
- The adequacy of each Jest test: the test notes of the three build tasks record it.
