---
type: "[[task]]"
id: TASK-0109
title: "Try undo of a drawing on the tablet, before the rest of 1.3.0 is built on it"
status: cancelled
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
related: ["[[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0017-Undo-A-Drawing-On-Device]]"]
---

# Try undo of a drawing on the tablet, before the rest of 1.3.0 is built on it

> [!note] Cancelled on 2026-12-18
> Edwin chose one tablet sitting for 1.3.0, on cockpit card 54e942c19747: "One sitting only: Everything is tried at the end in TASK-0096; a surprise there costs more rework." So there is no early sitting for this task to run in. Every check below that TST-0017 does not already hold moved into [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]: the undo list read from the device log, the six questions, the widths 0.05 and 2.0, the PDF page, and what happens when a question fails. The wait for supernote-composition-guides' check is dropped: the route already passed in supernote-event-probe (FEAT-0015, open question 1). No box below was ticked, and nothing was run.

Edwin runs [[TST-0017-Undo-A-Drawing-On-Device]] on a build that holds [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]] and [[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]]. The run shows whether the sticker route works in Perspective Guides, before FEAT-0009 and the final build go on top of it.

This runs in the early tablet sitting of 1.3.0, together with [[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]], on one build.

## Definition of Done
- [ ] Before the sitting: supernote-composition-guides has run its undo check (its TST-0004, through its TASK-0009) on the tablet, or Edwin runs it at the start of this sitting. Its result is written in Notes. If undo of a sticker failed there, this sitting stops and Edwin decides whether FEAT-0015 moves to 1.3.1.
- [ ] [[TST-0017-Undo-A-Drawing-On-Device]] is set from `draft` to `active` before the sitting.
- [ ] Edwin runs TST-0017 steps 1 to 9. The undo list is read from the device log (`adb logcat | grep -E "RedoUndoStack|setUndoState"`) after each step.
- [ ] Notes answer each of these, with the log lines:
  1. Does one undo take the guides away when they are on the "Guides" layer and the user was on another layer? Does opening the user's layer again with `modifyLayers` leave the undo list alone?
  2. Can the user's own stroke from before the draw still be undone?
  3. Does a curved guide of 33 points keep its shape in a sticker?
  4. Do guides at 0.05 and at 2.0 keep their width?
  5. Does `lassoElements` on the "Guides" layer catch only that layer's lines?
  6. On a PDF page: what does one undo take away after a draw with `insertPageElements`? ([[RISK-0003-New-SDK-Calls]] lists this as never tried.)
- [ ] If question 1 or 2 fails: the sticker route is switched off (the draw goes the old way), and Edwin decides whether FEAT-0015 moves to 1.3.1. If only question 5 fails, Replace keeps the old way and FEAT-0015 ships for Keep and first draws; Edwin is told.

## Notes
- A result here is not the release verdict. [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]] runs all of TST-0017 on the 1.3.0 build.
