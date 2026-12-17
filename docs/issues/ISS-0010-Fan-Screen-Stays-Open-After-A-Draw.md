---
type: "[[issue]]"
id: ISS-0010
title: "The \"One-point perspective\" screen stays open after a good draw, so you have to close it yourself"
status: open
phase:
owner: unassigned
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, during the release test of 1.2.0, TST-0005 step 31: \"raise the bug that the user needs to close this screen manually, this should be automatically.\""]
reported_by: "user:edwin"
question: ""
severity: low
component: "App.tsx (fan screen), src/plan.ts (afterDrawMessage)"
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[REL-0003-v1.2.0]]"]
tests: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The "One-point perspective" screen stays open after a good draw, so you have to close it yourself

## Problem
The "One-point perspective" screen is the one the "Perspective" toolbar button opens; its button is "Draw fan". After a good draw it stays open and says "Done. Close this screen to see the lines." You then have to tap ✕ to see the guides. Edwin expects it to close by itself.

The "Perspective guides" screen, the one "Draw guides" opens from a lasso, already does this. After a good draw it shows the progress bar full for a moment and closes (`finishDraw` and `closesAfterDraw` in `App.tsx`). The fan screen does not use that path. `afterDrawMessage` in `src/plan.ts` gives it `DONE_MESSAGE` instead.

> [!quote] As reported — 2026-12-17 (user:edwin)
> raise the bug that the user needs to close this screen manually, this should be automatically.

## Repro
On 1.2.0 (REL-0003), in a standard note: tap the "Perspective" button in the toolbar, then tap "Draw fan".

## Expected
The draw finishes, the progress bar fills, and the screen closes by itself, as the "Perspective guides" screen does. The page shows the new fan. A failed draw still keeps the screen open with its sentence.

## Actual
The screen stays open and says "Done. Close this screen to see the lines." The fan is only visible after tapping ✕.

## Evidence
- Tablet, 15:38:52: the fan draw put 33 lines on the page in 3.5 s. Edwin then closed the screen with ✕ (TST-0005 step 31). The page shows one fan from a point a little above the middle, with a horizon.
- `src/plan.ts` line 143: `DONE_MESSAGE = 'Done. Close this screen to see the lines.'`. Line 158: the fan screen gets it.
- TST-0005's Expect line for step 30 asks for this behaviour: "The screen stays open and says \"Done. Close this screen to see the lines.\"" So the check passes as written. Edwin's report changes what the check should expect.

## Next Actions
- [ ] Planned for 1.3.0 on 2026-12-17: [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]], under [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]. The tablet check is [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
- [ ] Not fixed yet. Assumed to follow Edwin's decision on [[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]: fix it after the 1.2.0 release test, in the next release.
- [ ] Whoever plans it: send the fan screen's good draw through the same close path as the guides screen. Update TST-0005's Expect line for step 30 and the computer test of `afterDrawMessage`.
