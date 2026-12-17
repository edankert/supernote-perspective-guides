---
type: "[[task]]"
id: TASK-0094
title: "The \"One-point perspective\" screen closes by itself after a good draw"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, release test of 1.2.0, TST-0005 step 31: \"raise the bug that the user needs to close this screen manually, this should be automatically.\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0091-Test-A-Short-Insert-Keeps-The-Screen-Open]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The "One-point perspective" screen closes by itself after a good draw

Fixes [[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]. After a good "Draw fan", the screen the "Perspective" toolbar button opens stays open and says "Done. Close this screen to see the lines." After this task it does what the guides screen does: the progress bar shows full for a moment and the screen closes. A draw that failed, put in fewer lines than asked, could not reload the note, or kept the old guides ("Old guides: Keep") keeps the screen open with its sentence, as on the guides screen.

## The fix
The fan screen's `draw` in `App.tsx` ends with `setMessage(afterDrawMessage(drawn, true))`. Send its report through `finishDraw` instead, the path the guides screen uses (`closesAfterDraw` in `src/plan.ts` decides). If the fan screen shows no progress bar, the 700 ms pause before closing still applies.

Assumption: a fan draw with "Old guides: Keep" stays open, because `closesAfterDraw` keeps every Keep draw open, so the line saying what was kept can be read. The issue does not mention Keep.

## Definition of Done
- [ ] `__tests__/device-checks/draw.test.tsx`, the test now named "TST-0005.30 (step 64): Draw fan leaves the screen open…", is rewritten: after a good "Draw fan" the screen closes (the mocked close is called) and the note holds the fan. Rename it to say so.
- [ ] A computer test that a fan draw with "Old guides: Keep" stays open with "Done. Kept …", and one that a failed fan draw stays open with the failure sentence.
- [ ] `__tests__/plan.test.ts`, "afterDrawMessage": the case expecting `DONE_MESSAGE` for the fan changes to match the new code. If `DONE_MESSAGE` and the `fan` argument have no use left, remove them and their tests.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]]: the Expect line for step 30 becomes "The bar fills, then the screen closes by itself." Step 31 becomes "Look at the page." The computer-test row for step 30 names the renamed test.
- [ ] `npm test`, `npx tsc --noEmit` and eslint pass.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 30 and 31: step 30 is a computer test; step 31 (hand step) is rerun in [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
