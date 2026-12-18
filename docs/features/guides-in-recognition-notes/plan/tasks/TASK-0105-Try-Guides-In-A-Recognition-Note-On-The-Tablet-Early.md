---
type: "[[task]]"
id: TASK-0105
title: "Try guides in a recognition note on the tablet, before the rest of 1.3.0 is built on it"
status: cancelled
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
parent: "[[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]"
effort: "S"
due: ""
depends: ["[[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]]"]
blocks: []
related: ["[[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0016-Guides-In-A-Recognition-Note-On-Device]]"]
---

# Try guides in a recognition note on the tablet, before the rest of 1.3.0 is built on it

> [!note] Cancelled on 2026-12-18
> Edwin chose one tablet sitting for 1.3.0, on cockpit card 54e942c19747: "One sitting only: Everything is tried at the end in TASK-0096; a surprise there costs more rework." So there is no early sitting for this task to run in. Every check below that TST-0016 does not already hold moved into [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]]: setting TST-0016 to `active`, reading the device log, the error code of `insertPageElements`, and what happens if the tablet refuses the lines or reads them as handwriting. No box below was ticked, and nothing was run.

Edwin draws guides once in a real-time recognition note on a build that holds [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]]. The run answers the two questions that could stop [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]: does the tablet accept the lines, and does the note read them as handwriting? It also records what undo does there.

This runs in the early tablet sitting of 1.3.0, together with [[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]], on one build made after step 11 of the build order in FEAT-0013's plan. Edwin sets the tablet up once for both.

## Definition of Done
- [ ] [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] is set from `draft` to `active` before the sitting.
- [ ] One build with `npm run build:plugin`, copied with `npm run install:device`; its version and md5 are in Notes.
- [ ] Edwin runs TST-0016 steps 1 to 6. Notes hold, for each step, what he saw. The device log (`adb logcat -d -s ReactNativeJS` for PGTIME lines, and `adb logcat | grep -E "RedoUndoStack|setUndoState"` for the undo list) is read after the run.
- [ ] Notes say whether `insertPageElements` answered with an error code, whether the recognised text changed, and what one undo took away.
- [ ] If the tablet refused the lines, or the note read them as handwriting: Edwin is asked whether to keep refusing recognition notes (the recommendation in FEAT-0008 open question 3), and TASK-0104 is taken back out of the build if he agrees.

## Notes
- The run needs no cable during the draw; the log is read afterwards.
- A result here is not the release verdict. [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]] runs all of TST-0016 on the 1.3.0 build.
