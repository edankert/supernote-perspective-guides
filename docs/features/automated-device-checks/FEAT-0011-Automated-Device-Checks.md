---
type: "[[feature]]"
id: FEAT-0011
title: "Device checks tested on the computer, so Edwin's tablet session keeps only what the tablet must show"
status: review
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
goal: "Every step of the tablet checks TST-0003, TST-0004 and TST-0005 that a computer can check runs in npm test and CI, against App.tsx rendered with a mocked Supernote SDK that keeps an in-memory note. Edwin's tablet session shrinks to the 18 steps whose result only the tablet can show. Nothing drives the tablet by command."
requirements: []
tasks: ["[[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]]", "[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]", "[[TASK-0083-State-Lines-In-The-Device-Log]]", "[[TASK-0084-Device-Check-Script]]", "[[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]", "[[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]", "[[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]]", "[[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[RISK-0009-Driving-The-Supernote-By-Command]]", "[[FEAT-0009-Panel-Edges-From-Several-Layers]]", "[[FEAT-0010-Line-Width]]", "[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]"]
---

# Device checks tested on the computer, so Edwin's tablet session keeps only what the tablet must show

## Goal
The 67-step tablet session in [[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]] shrinks to 18 steps that Edwin does on the Supernote. 57 steps get a Jest test that runs in `npm test` and in CI. Nine of those 57 also keep a short look on the tablet, because part of their result shows only on its screen. One step, 40, only resets a row and drops out.

> [!quote] As requested (Edwin, 2026-12-17)
> Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.

> [!quote] Then, after the first plan proposed driving the tablet by command (Edwin, 2026-12-17)
> I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.

The result lets Edwin's tablet session cover only the steps no computer test can, with the rest proven by `npm test` and CI.

## What happens today
- **Every tablet step is run by hand.** The run sheet has 67 steps over five pages of a note, a PDF and a real-time recognition note.
- **The pure logic is already tested.** `npm test` runs 545 Jest tests on the line maths, the marks, the panel search and the screen's decisions in `src/plan.ts`. Nothing renders `App.tsx`. So which rows show, what the buttons say, and which elements a draw inserts or deletes are seen only on the tablet.
- **Every device call lives in `src/supernote.ts`.** It goes through `PluginCommAPI`, `PluginFileAPI`, `PluginNoteAPI` and `PluginManager` from `sn-plugin-lib`. A mock of that one package therefore sees every call the plugin makes.
- **The remembered rows and the template picture are kept in module memory**, not in storage. A Jest test sees them by mounting the screen again in the same module instance.

## How a step is classed
Every run-sheet step is a computer test, manual on the tablet, or both. The table with a reason for each step is in `plan/PLAN.md`, "Which steps go where".
- **Computer test.** The plugin works the result out from what the SDK hands it. A Jest test renders `App.tsx` with `sn-plugin-lib` mocked and checks the screen, or checks the note the mock keeps in memory after a draw: its layers, its elements and their `numInPage` (each element's number on the page).
- **Manual on the tablet.** The result shows only on the tablet: pixels on its screen, its own Layers panel, undo and redo, its lasso menu, its keyboard, or a PDF it saved. Each kind of SDK effect gets one manual look, not one per step. For example step 14 is the only look at a removal, because every later removal uses the same `deleteElements` call.
- **Both.** The computer test checks what the plugin asks the SDK to do, and a short manual look checks that the tablet did it.

Counts: 48 computer only, 9 both, 9 manual only, 1 dropped (step 40). So 57 steps have a computer test and 18 steps have a manual part.
- Computer only: 1, 2, 3, 4, 5, 13, 15, 16, 17, 18, 20, 21, 22, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 41, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 54, 56, 58, 59, 60, 61, 63, 64, 66.
- Both: 6, 7, 14, 19, 23, 36, 42, 62, 65.
- Manual only: 8, 9, 10, 11, 12, 53, 55, 57, 67.

## Scope
In scope:
1. **The test harness and the screen tests** ([[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]). A mock of `sn-plugin-lib` keeps an in-memory note and records every call. A helper renders `App.tsx` with `react-test-renderer` and presses the lasso or toolbar button. One test for each of the 22 screen-only steps.
2. **The draw tests** ([[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]]). One test for each of the 32 steps whose result is what a draw inserts, deletes or clears in the note.
3. **The template tests** ([[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]). Steps 36, 44 and 46, on a template picture the test builds in code.
4. **The short run sheet** ([[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]). Only the 18 manual steps, in one order with shared setup.

Each test is named by its check step and run-sheet step, for example "TST-0003.2 (step 6)".

Out of scope:
- **Driving the tablet by command.** No injected pen strokes, taps, screenshots or log reading. Edwin said he does the manual tests himself. [[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]], [[TASK-0083-State-Lines-In-The-Device-Log]], [[TASK-0084-Device-Check-Script]] and [[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]] are cancelled, and [[RISK-0009-Driving-The-Supernote-By-Command]] is closed.
- **Any change to the plugin.** The tests check today's code. No new build is needed, and the 1.2.0 package stays the one Edwin tests on.
- The other tablet checks (TST-0002, TST-0006 to TST-0010). The harness is written so they can use it later.

## Assumptions
- **The mock answers like the tablet.** Element, layer and lasso shapes follow the types in `sn-plugin-lib`, the code's own types in `src/plan.ts`, the recorded page in `__tests__/fixtures/comic-page-strokes.json`, and the facts in `../supernote-plugins-common` REF-0004 (for example error 804 for `getLayers` in a recognition note).
- **`numInPage` stays fixed after a delete** in the mock. Whether the tablet renumbers is not known (REF-0004). It does not change a result, because the plugin reads the elements again before each removal.
- **No Supernote picture is committed.** The template picture is built in the test from the box positions already used by `__tests__/comic-page.test.ts`, and encoded as a PNG the way `__tests__/pixels.test.ts` does. The repository is public ([[RISK-0006-Private-Material-In-A-Public-Repo]]).

## Open questions
None. The earlier question, whether Edwin should run the 67-step session or wait for the short one, no longer applies: the short sheet [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] has replaced the 67-step sheet.

## Acceptance
- `npm test` runs a test for each of the 57 steps with a computer part, each named by its check step and run-sheet step, and all pass on today's code, locally and in CI.
- Each of the three build tasks has a test note with a `command:` that runs only its tests.
- The new run sheet lists only the 18 manual steps, each with its check step and a one-line reason, and the shared setup.
- The plugin's source is unchanged by this feature.

## Verification
Built; waiting for its independent review. [[TST-0011-Device-Checks-Run-By-Command]] is the acceptance check, at `active`. [[TST-0012-Screen-Tests-With-The-SDK-Mocked]] runs the 22 screen steps (TASK-0082). [[TST-0013-Draws-Against-An-In-Memory-Note]] runs the 32 draw steps (TASK-0087). [[TST-0014-Template-Tests-On-A-Built-Template-Picture]] runs the 3 template steps (TASK-0088). Each of the three test notes has a `command:` that runs only its own test file.

Full run, 2026-12-17: `npm test` gives 14 suites and 629 tests, all passing (545 tests from before this feature, 25 harness tests, 22 screen tests, 32 draw tests, 5 template tests). The plugin's source (`App.tsx`, `index.js`, `src/`) is unchanged by this feature.

The short run sheet is [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]: the 18 steps with a manual part, in 24 lines.

## Review
Owed. `tools/instructions/QUALITY.md`, "Independent review (clean-context)", asks for one independent review before a feature reaches `done`, so the feature rests at `review`. Every task is done or cancelled, and no linked test holds a failing verdict, so the review is the only thing left. The packet for the two reviewers is written; the reviewers have not been run.

## Spec-ambiguity check (2026-12-17)
- **Terms.** "The manual tests" means the steps whose result shows only on the tablet. "On the computer" means Jest in `npm test`, run locally and in CI, with no tablet attached.
- **Observable.** Each step's row in the plan names what its test checks, or why it stays manual.
- **Bounded.** See Scope, "Out of scope".
- **Verifiable.** [[TST-0011-Device-Checks-Run-By-Command]] is rewritten to this plan.
- **Conflicts.** None with a requirement or ADR. See Impact.
- **No requirement note** is made, as in the other features of this project.

## Impact
Checked: [[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]] and [[FEAT-0004-Guides-Screen-Redesign]] with their checks and their "run on device" tasks (TASK-0012, TASK-0024, TASK-0031); [[FEAT-0009-Panel-Edges-From-Several-Layers]] and [[FEAT-0010-Line-Width]]; [[RISK-0006-Private-Material-In-A-Public-Repo]]; the CI workflow and the pre-push settings in `SNAPSHOT.yaml`. Findings:
- **CI and the pre-push run need no new setting.** The earlier plan would have added `ci.suite_command` and `prepush.skip_needs: [network, device]` before a test note carried a tablet command. No note now carries one. CI already runs `npm ci` and every test note's `command:`, so the new Jest notes run there as they are. Neither setting was ever written to `SNAPSHOT.yaml`, so nothing is undone.
- **FEAT-0009 and FEAT-0010 change what these tests check.** TASK-0073 to TASK-0076, TASK-0078 and TASK-0079 change the "Panel edges" page, the layer rows and the inserted elements. Whichever lands second updates the named tests (steps 45 to 48 and 52 for FEAT-0009; the width checks of steps 25, 42 and 43 for FEAT-0010). No behaviour conflicts.
- **The "run on device" tasks say Edwin runs every step.** TASK-0012, TASK-0024 and TASK-0031 are not edited now. [[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]] rewrites them once the tests pass.
- **Phases.** No active phase. Nothing here depends on PHASE-999.

## Risks
- Risk scan: no trigger applies. No new dependency (`react-test-renderer` 19.0.0 is already a dev dependency; TASK-0082 records it if it must fall back to `@testing-library/react-native`). No new environment variable or configuration. No new artifact path or long-running step: the tests run inside `npm test`. No exposure: no tablet picture or note content is committed.
- [[RISK-0009-Driving-The-Supernote-By-Command]] is closed: nothing drives the tablet.

## Links
- Plan: `docs/features/automated-device-checks/plan/PLAN.md`
- Build tasks, in order: [[TASK-0082-Screen-Tests-With-The-SDK-Mocked]], [[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]], [[TASK-0088-Template-Tests-On-A-Built-Template-Picture]], then [[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]
- Cancelled: [[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]], [[TASK-0083-State-Lines-In-The-Device-Log]], [[TASK-0084-Device-Check-Script]], [[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]
- Tests: [[TST-0011-Device-Checks-Run-By-Command]]
- Code: `App.tsx`, `index.js`, `src/supernote.ts`, `src/plan.ts`, `src/pixels.ts`, `jest.config.js`, `__tests__/fixtures/`

## Decision record

- 2026-12-17, Edwin, cockpit card 727c47773f64: (1) "No reboot": nothing restarts the tablet. (2) A log-only 1.2.x build counts as evidence for the 1.2.0 checks. Both answered the plan that drove the tablet; with that plan dropped, the manual steps run on 1.2.0 as it is, and no new build is made.
- 2026-12-17, Edwin: "I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer." The tablet is not driven by command. Everything a computer can check becomes a Jest test; Edwin keeps the steps only the tablet can show.
