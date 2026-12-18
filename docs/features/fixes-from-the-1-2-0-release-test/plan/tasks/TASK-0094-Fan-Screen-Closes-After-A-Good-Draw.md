---
type: "[[task]]"
id: TASK-0094
title: "The \"One-point perspective\" screen closes by itself after a good draw"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-18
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
- [x] `__tests__/device-checks/draw.test.tsx`, the test now named "TST-0005.30 (step 64): Draw fan leaves the screen open…", is rewritten: after a good "Draw fan" the screen closes (the mocked close is called) and the note holds the fan. Rename it to say so.
- [x] A computer test that a fan draw with "Old guides: Keep" stays open with "Done. Kept …", and one that a failed fan draw stays open with the failure sentence.
- [x] `__tests__/plan.test.ts`, "afterDrawMessage": the case expecting `DONE_MESSAGE` for the fan changes to match the new code. If `DONE_MESSAGE` and the `fan` argument have no use left, remove them and their tests.
- [x] [[TST-0005-Redesigned-Guides-Screen-On-Device]]: the Expect line for step 30 becomes "The bar fills, then the screen closes by itself." Step 31 becomes "Look at the page." The computer-test row for step 30 names the renamed test.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 30 and 31: step 30 is a computer test; step 31 (hand step) is rerun in [[TASK-0096-Run-The-Fixes-On-The-Tablet]].

## Outcome
After a good "Draw fan" the One-point perspective screen now fills its bar, waits 700 ms and closes, the same as the guides screen. In `App.tsx` the fan's `draw` hands its report to `finishDraw`, which moved above `draw` and became a `useCallback` so `draw` can depend on it. The fan screen shows the same progress bar, so the pause needed no extra code. A "Keep" draw, a failed draw and a draw that could not reload the note stay open with their sentence.

`DONE_MESSAGE` and the `fan` argument of `afterDrawMessage` had no use left and are removed, with the `plan.test.ts` case that expected `DONE_MESSAGE`.

Tests, all in `__tests__/device-checks/draw.test.tsx` under step 64: the renamed "Draw fan closes the screen by itself after a good draw, and the note holds the fan" (the close is called once, and the note holds the inserted fan), "a fan draw with "Old guides: Keep" stays open and says "Done. Kept …"", and "a failed fan draw stays open and says what failed" (insertElements fails; the sentence "N of M lines were not drawn." shows and Draw fan is enabled again). TST-0005 step 30 now expects "The bar fills, then the screen closes by itself." and step 31 reads "Look at the page."; the computer-test row names the renamed test. Step 31 stays a hand step, rerun in [[TASK-0096-Run-The-Fixes-On-The-Tablet]]: the tablet must show the bar full, the screen gone by itself, and one fan with a horizon on the page, with the earlier guides gone.

Results: `npm test` 657 passed, 0 failed (16 suites); `npx tsc --noEmit` clean; eslint on the changed files shows no error (four pre-existing no-bitwise warnings in `native-decode.test.ts`). `npm run build:plugin` built version 1.2.8.
