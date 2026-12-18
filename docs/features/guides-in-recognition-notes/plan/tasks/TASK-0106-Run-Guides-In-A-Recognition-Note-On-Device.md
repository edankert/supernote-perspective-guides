---
type: "[[task]]"
id: TASK-0106
title: "Run guides in a recognition note on the Supernote, in the 1.3.0 tablet session"
status: backlog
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
related: ["[[TASK-0096-Run-The-Fixes-On-The-Tablet]]", "[[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0016-Guides-In-A-Recognition-Note-On-Device]]"]
---

# Run guides in a recognition note on the Supernote, in the 1.3.0 tablet session

Edwin runs every step of [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] on the one 1.3.0 build, in the same session as [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. This closes [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]].

This is the first time the plugin draws in a recognition note on the tablet. Edwin chose one sitting only on 2026-12-18, so the checks of the cancelled early try, [[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]], are part of this task.

## Definition of Done
- [ ] [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] is set from `draft` to `active` before the session.
- [ ] Every step of TST-0016 on the build of TASK-0096, with one ledger entry in `docs/releases/ledgers/WORKING-supernote.json`.
- [ ] The device log (`adb logcat -d -s ReactNativeJS` for PGTIME lines, and `adb logcat | grep -E "RedoUndoStack|setUndoState"` for the undo list) is read after the run. Notes say whether the sticker went in (the `PGLOG draw:` line names the route), whether one undo then removes the guides and earlier writing stays undoable, whether `insertPageElements` answered with an error code, whether the recognised text changed, and what one undo took away.
- [ ] Step 6, undo, is judged against Edwin's answer to FEAT-0008 open question 4 ("Accept, say so"): undo may be cleared, as long as the screen said so in step 2. If undo was not cleared, the sentence about undo is untrue, and it is taken out before the release.
- [ ] If the tablet refused the lines, or the note read them as handwriting: Edwin is asked whether to keep refusing recognition notes (the recommendation in FEAT-0008 open question 3), and TASK-0104 is taken back out of the release build if he agrees.
- [ ] Anything that does not hold is fixed in this feature, or filed as an issue when its cause is not known.

## Notes
- The release test section "Guides on the tablet" (`docs/tests/acceptance/release-test/guides-on-the-tablet.md`) gets TST-0016 before the session, as TASK-0096 says for its own checks.
