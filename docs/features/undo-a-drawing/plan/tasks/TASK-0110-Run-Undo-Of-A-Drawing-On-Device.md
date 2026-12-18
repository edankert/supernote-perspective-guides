---
type: "[[task]]"
id: TASK-0110
title: "Run undo of a drawing on the Supernote, in the 1.3.0 tablet session"
status: backlog
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
parent: "[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]"
effort: "S"
due: ""
depends: ["[[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]]"]
blocks: []
related: ["[[TASK-0096-Run-The-Fixes-On-The-Tablet]]", "[[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0017-Undo-A-Drawing-On-Device]]"]
---

# Run undo of a drawing on the Supernote, in the 1.3.0 tablet session

Edwin runs every step of [[TST-0017-Undo-A-Drawing-On-Device]] on the one 1.3.0 build, in the same session as [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. This closes [[FEAT-0015-Undo-A-Drawing-With-One-Tap]].

This is the first time the sticker route runs inside Perspective Guides on the tablet. It passed before only in supernote-event-probe (`../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo"). Edwin chose one sitting only on 2026-12-18, so the checks of the cancelled early try, [[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]], are part of this task.

## Definition of Done
- [ ] [[TST-0017-Undo-A-Drawing-On-Device]] is set from `draft` to `active` before the session.
- [ ] Every step of TST-0017 on the build of TASK-0096, with one ledger entry in `docs/releases/ledgers/WORKING-supernote.json`.
- [ ] The undo list is read from the device log (`adb logcat | grep -E "RedoUndoStack|setUndoState"`) after each step.
- [ ] Notes answer each of these, with the log lines:
  1. Does one undo take the guides away when they are on the "Guides" layer and the user was on another layer? Does opening the user's layer again with `modifyLayers` leave the undo list alone?
  2. Can the user's own stroke from before the draw still be undone?
  3. Does a curved guide of 33 points keep its shape in a sticker?
  4. Do guides at 0.05 and at 2.0 keep their width? TST-0017 step 8 draws at 2.0; draw once more at 0.05.
  5. Does `lassoElements` on the "Guides" layer catch only that layer's lines?
  6. On a PDF page: what does one undo take away after a draw with `insertPageElements`? ([[RISK-0003-New-SDK-Calls]] lists this as never tried.) The result is recorded; it does not fail this task.
- [ ] If question 1 or 2 fails: the sticker route is switched off (the draw goes the old way), and Edwin decides whether FEAT-0015 moves to 1.3.1. If only question 5 fails, Replace keeps the old way and FEAT-0015 ships for Keep and first draws; Edwin is told.
- [ ] Step 10, a full page where the guides go on the user's layer, is run on the page TASK-0096 uses for [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]].
- [ ] Anything that does not hold is fixed in this feature, or filed as an issue when its cause is not known.

## Notes
- The release test section "Guides on the tablet" gets TST-0017 before the session, as TASK-0096 says for its own checks.
