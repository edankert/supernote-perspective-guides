---
type: "[[task]]"
id: TASK-0091
title: "A test that the guides screen stays open when fewer lines went in than asked for"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["FEAT-0004 independent review, round 1, 2026-12-17: removing `report.inserted === report.requested` from `closesAfterDraw` left all 629 tests passing."]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# A test that the guides screen stays open when fewer lines went in than asked for

After a draw, the guides screen closes only when every line went in (`closesAfterDraw` in `src/plan.ts`). One review of FEAT-0004 found that no test covers a draw where fewer lines went in than asked for while none were reported failed. Taking that check out of `closesAfterDraw` left every test passing. The code is right; only the test is missing. A gap in the tests of code this feature changed, so it is fixed here (QUALITY.md).

## Definition of Done
- [x] `__tests__/plan.test.ts`, "closesAfterDraw": a draw with `inserted` one less than `requested` and `failed: 0` keeps the screen open.
- [x] `npm test` passes.
- [x] No file under `src/` or `App.tsx` changes.

## Outcome
`__tests__/plan.test.ts`, "closesAfterDraw", now also expects a draw with `inserted` one less than `requested` and `failed: 0` to keep the screen open. Without the `report.inserted === report.requested` check, `closesAfterDraw` returns true for that report, so the new line fails. `npm test`: 14 suites, 629 tests passed (the case is a new `expect` inside an existing test). Only `__tests__/plan.test.ts` changed in code.
