---
type: "[[feature]]"
id: FEAT-0011
title: "Tablet checks run by command, so Edwin's run sheet keeps only the steps that need him"
status: planned
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
goal: "Most steps of the tablet checks TST-0003, TST-0004 and TST-0005 run without Edwin: screen behaviour as Jest tests with the Supernote SDK mocked, and what only the tablet can show by a script that draws with an injected pen, taps, takes screenshots and reads the log over USB. Edwin's run sheet keeps only the steps that need his eyes."
requirements: []
tasks: ["[[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]]", "[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]", "[[TASK-0083-State-Lines-In-The-Device-Log]]", "[[TASK-0084-Device-Check-Script]]", "[[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]", "[[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[RISK-0009-Driving-The-Supernote-By-Command]]", "[[ISS-0005-What-The-Pen-Events-Deliver-Is-Not-Known]]", "[[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]]"]
---

# Tablet checks run by command, so Edwin's run sheet keeps only the steps that need him

## Goal
The 67-step tablet session in [[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]] shrinks to the 2 steps that need Edwin. Of the other 65 steps, 41 become Jest tests that render the plugin's screen with the Supernote SDK mocked. The remaining 24 run on the tablet by command: a script draws marks with an injected pen, taps, takes screenshots and reads the plugin's log over USB.

> [!quote] As requested (Edwin, 2026-12-17)
> Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.

The result lets the session of 2026-12-17 (TST-0003, TST-0004 and TST-0005) be replaced by a run that needs Edwin only for what a command cannot judge. The rest runs by command.

## What happens today
- **Every tablet step is run by hand.** The run sheet has 67 steps over five pages of a note, a PDF and a real-time recognition note. Edwin draws, taps and looks; a second person watches over USB and writes the results and the draw times from `adb logcat` into each check's Evidence block.
- **The pure logic is already tested.** `npm test` runs 545 Jest tests on the line maths, the marks, the panel search and the screen's decisions in `src/plan.ts`. Nothing renders `App.tsx`, so which rows show, what the buttons say and when Draw is greyed out are tested only on the tablet.
- **The plugin logs only draw times.** `PGTIME` lines in `src/supernote.ts` give the time of each step of a draw. Nothing logs what the screen shows or what the note file holds after a draw.
- **What a machine can do on the tablet** (Supernote A5X2, Android 11, probed over USB on 2026-12-17). The pen is `/dev/input/event7` ("Wacom-pen"), writable by the adb shell, with `sendevent` present. Its axes run 0 to 16224 and 0 to 21632, both 8.45 pen units per screen pixel. `adb shell input` taps, swipes and types. `adb exec-out screencap -p` gives the 1920 × 2560 screen, and `adb logcat` gives the plugin's log. No stroke has yet been drawn by an injected pen.

## How a step is classed
Every run-sheet step gets exactly one class. The table with a reason for each step is in `plan/PLAN.md`, "Which steps go where".
- **A, Jest.** The plugin works the result out from what the SDK hands it, so a render of `App.tsx` with the SDK mocked shows it. That covers the screen's text, rows and buttons, and the elements the plugin would insert or remove. An earlier B step must have shown that the tablet draws such output. Example: black guides are A, because step 6 shows a black horizon on the tablet.
- **B, on the tablet by command.** The result exists only on the tablet. That means what it draws on the screen, the note file's layers and elements, the template picture, the plugin's memory between openings, or the tablet's own Layers panel and keyboard. Each B step names what reads its result back: a pixel rule on a screenshot, a log line, or the plugin's new state lines.
- **C, needs Edwin.** No command can read the result back, or the step is a judgement.

Counts: 41 A, 24 B, 2 C. The 2 C steps are 53 (does the plugin's layer list match the order in the Layers panel) and 67 (does the screen look right). Step 53 becomes B if the probe finds that `adb shell uiautomator dump` lists the names in the Layers panel.

## Scope
In scope:
1. **A probe** ([[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]]). One pen stroke is injected on a blank page of a scratch note. It shows where the pen coordinates land on the screen, and whether a stroke held still at its end becomes a Smart Straight Line that the lasso and the plugin read as a mark.
2. **Jest screen tests** ([[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]). A test harness renders `App.tsx` with a mock of `sn-plugin-lib` that records every call, plus one test for each of the 41 A steps, named by its check step (for example "TST-0003.1").
3. **State lines in the device log** ([[TASK-0083-State-Lines-In-The-Device-Log]]). The plugin also logs, under a `PGSTATE` prefix, what its screen shows, what a draw did, and the layers and element counts after a draw. These are log lines only; nothing Edwin sees changes.
4. **A device-check script** ([[TASK-0084-Device-Check-Script]]) in `scripts/device-check/`, written in Node with no new dependency. Its commands draw a cross, a line, a frame, a box face, a box corner and a scribble; lasso a region; tap a named position; take a screenshot; check pixels; and read the log. It refuses to draw unless the scratch note is the open file.
5. **A scripted run of the 24 B steps** ([[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]). It writes its results, with the measured numbers, into the Evidence blocks of TST-0003, TST-0004 and TST-0005.
6. **A reduced run sheet** ([[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]): only the C steps, and the one-time setup.

Out of scope:
- Cancelling the manual session. Edwin decided on device checks first. [[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]] stays as written until this feature's tasks are built; it carries one line saying so.
- The other tablet checks (TST-0002, TST-0006 to TST-0010). The script is written so they can use it later.
- The pen events a plugin can listen to. [[ISS-0005-What-The-Pen-Events-Deliver-Is-Not-Known]] is parked in PHASE-999; this feature injects pen input from outside, over adb, and builds no Event Probe plugin.
- Parsing the note file pulled from `/sdcard`. The plugin's own state lines read the file instead.

## Assumptions
- **Edwin makes the scratch note once**, named "PG Device Check", with pages laid out as in the run sheet's "Before you start" (page E on the comic template). He also makes a second note, "PG Device Check Other", used only to prove the script refuses to draw on a note that is not the scratch note. A scratch PDF is pushed over adb. A scratch real-time recognition note is made by Edwin, since adb cannot make one. This is one-time setup, not a step of any check.
- **The B run tests a build with the state lines**, a 1.2.x build made by `npm run build:plugin`, not the 1.2.0 package itself. The state lines change no behaviour. Open question 2 asks whether that counts for the 1.2.0 checks.
- **The Jest mocks answer with data shaped like the tablet's.** Lasso shapes, layer lists and element lists follow what was recorded on the tablet (`__tests__/fixtures`, the state lines of [[TASK-0083-State-Lines-In-The-Device-Log]]), not invented shapes.
- **Step 55 changes a row.** The run sheet says to change no row unless a step says so. The script draws the "Sketch" guides in black and the "Guides" guides in light grey, so that a screenshot can tell the two sets apart.

## Open questions
1. **Step 36 needs a plugin that has not read the comic template since it started.** The plugin keeps the template it read until it restarts. Should the script restart the tablet with `adb reboot` before a run? Recommended: no reboot. Instead the run uses a box template the plugin has not used since the tablet was last switched on, and reports step 36 as "not run" when it cannot tell.
2. **Does a run on a 1.2.x build with the state lines count as evidence for the 1.2.0 checks?** Recommended: yes. The state lines only log, and the release ledger records the build that was run.

## Acceptance
- `npm test` runs one Jest test for each of the 41 A steps, each named by its check step, and all pass on the current code.
- The device-check script draws only on "PG Device Check". With "PG Device Check Other" open it stops before any pen or tap input and says why.
- One command runs the 24 B steps on the tablet. It writes a dated Evidence block into TST-0003, TST-0004 and TST-0005 with a result and the measured number for each B step.
- No screenshot is committed. The Evidence holds numbers and verdicts only.
- `npm test` in CI and the pre-push run never start the tablet run.
- A new run sheet lists only the C steps and the one-time setup.

## Verification
Not built yet. [[TST-0011-Device-Checks-Run-By-Command]] is the acceptance check. [[TASK-0082-Screen-Tests-With-The-SDK-Mocked]] and [[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]] each add a test note with a command once their tests exist.

## Spec-ambiguity check (2026-12-17)
- **Terms.** "The tests" means the tablet checks on the current run sheet: TST-0003, TST-0004 and TST-0005, 67 steps. The other tablet checks are out of scope. "Automated" means Jest, or a command over USB that reads its own result back.
- **Observable.** Each step's class names what reads the result back.
- **Bounded.** See Scope, "Out of scope".
- **Verifiable.** [[TST-0011-Device-Checks-Run-By-Command]] is written.
- **Conflicts.** None with a requirement or ADR. The tensions are listed under Impact.
- **Sibling search.** No earlier issue about automating the tablet checks (searched `docs/issues/` for "automat", "adb", "sendevent", "screencap").
- **No requirement note** is made, as in the other features of this project.

## Impact
Checked: [[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]] and [[FEAT-0004-Guides-Screen-Redesign]] with their checks and their "run on device" tasks (TASK-0012, TASK-0024, TASK-0031); [[FEAT-0009-Panel-Edges-From-Several-Layers]] and [[FEAT-0010-Line-Width]], which edit the same files; [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]]; [[ISS-0005-What-The-Pen-Events-Deliver-Is-Not-Known]]; [[RISK-0006-Private-Material-In-A-Public-Repo]]; the CI workflow and the pre-push settings in `SNAPSHOT.yaml`. Tensions:
- **CI and the pre-push run would start a tablet run (material).** CI runs every test note's `command:`, because `SNAPSHOT.yaml` has no `ci.suite_command`. The pre-push run skips only notes that need the network. Before any note carries a tablet command, [[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]] adds `ci.suite_command: "npm test"` and `prepush.skip_needs: [network, device]`, and the note gets `needs: [device]`.
- **The "run on device" tasks say Edwin runs every step.** TASK-0012, TASK-0024 and TASK-0031 are not edited now. Once the script exists, their Definition of Done is met by the scripted Evidence plus the C steps. [[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]] rewrites them.
- **The state lines touch `App.tsx` and `src/supernote.ts`.** TASK-0073 (FEAT-0004), TASK-0074 to TASK-0076 (FEAT-0009) and TASK-0078 and TASK-0079 (FEAT-0010) edit the same files. Whichever lands second merges; no behaviour conflicts.
- **The run keeps the screen on.** The script sets `svc power stayon usb` for the run and restores it after. While it is set, [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]] cannot happen, so the scripted run does not test it.
- **Screenshots may show Edwin's own notes.** The repository is public ([[RISK-0006-Private-Material-In-A-Public-Repo]]). Screenshots stay in `build/device-check/`, which git ignores, and only numbers go into the notes.
- **Phases.** No active phase. Nothing here depends on PHASE-999; ISS-0005 stays parked.

## Risks
- [[RISK-0009-Driving-The-Supernote-By-Command]]: injected pen strokes and taps could land on one of Edwin's notes, or a screenshot could capture one.
- Risk scan: a new configuration surface (the state-line flag and the calibration file of tap positions), a new artifact path (`build/device-check/`), a new long-running step (the tablet run, several minutes, run in the background per `LIFECYCLE.md`, "Execution"), and an exposure of Edwin's device and private notes all apply; RISK-0009 covers them. No new npm dependency: PNG decoding uses Node's built-in `zlib`. No new environment variable.

## Links
- Plan: `docs/features/automated-device-checks/plan/PLAN.md`
- Tasks: [[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]], [[TASK-0082-Screen-Tests-With-The-SDK-Mocked]], [[TASK-0083-State-Lines-In-The-Device-Log]], [[TASK-0084-Device-Check-Script]], [[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]], [[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]
- Tests: [[TST-0011-Device-Checks-Run-By-Command]]
- Risk: [[RISK-0009-Driving-The-Supernote-By-Command]]
- Code: `App.tsx`, `index.js`, `src/supernote.ts` (`timed`, `drawSegments`, `readLayers`), `src/plan.ts`, `jest.config.js`, `scripts/device-check/` (to be made)

## Decision record

- 2026-12-17, Edwin, cockpit card 727c47773f64 (marked "Decline" in the cockpit, with these options chosen): (1) "No reboot": the script never restarts the tablet; it uses a box template not used since the tablet was switched on, and reports step 36 as "not run" when it cannot tell. (2) "Counts": a 1.2.x build that adds log-only lines counts as evidence for the 1.2.0 checks, and the record names the exact build that was run.
