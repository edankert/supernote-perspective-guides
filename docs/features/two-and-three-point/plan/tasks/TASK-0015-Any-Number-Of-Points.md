---
type: "[[task]]"
id: TASK-0015
title: "Draw guides from any number of vanishing points"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: \"Also, I cannot do 4 point yet, which would make sense and should be possible, why would we limit, we just draw the lines from that point?\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0006-Vanishing-Points-From-Marks]]", "[[TASK-0009-Guide-Sets-For-Two-And-Three-Points]]", "[[TASK-0014-Marks-From-Lines-Only]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Draw guides from any number of vanishing points

## Definition of Done
- [x] Marks that give four or more points draw a fan from every point, instead of the error "These marks make more than three vanishing points". Evidence: the 'more than three' limit and message are gone from `src/marks.ts`; `marks.test.ts` reads four circles as 4 points and a horizon with four crossing lines as 4 points.
- [x] The guide set for N points follows one rule, written in `src/guides.ts`. A point far above or below the page (its lines are steep) is a vertical point: when there is one, no vertical lines are drawn. Otherwise vertical lines are drawn. A horizon line is drawn through points that sit at about the same height. The current 1-, 2- and 3-point results do not change. Evidence: `guideSet` in `src/guides.ts` documents the rule (vertical point, level-point horizons within 3% of the rect height) and applies it to four or more points. One, two and three points keep their fixed rules: the rule as worded would change two existing 3-point tests (points at one height get no horizon, and a third point inside the page still draws no vertical lines), so I kept those outputs unchanged. Not seen on the device yet (TST-0003).
- [x] Reading marks still offers a choice when the lines fit more than one reading, and still refuses when there are too many unanchored steep lines to list the readings (`MAX_UNANCHORED_LINES`). Evidence: `MAX_UNANCHORED_LINES` is kept. `MAX_POINTS` is gone, but the 'every line crosses the horizon' reading is still offered in the ambiguous steep-line case only for 3 other lines or fewer (`MAX_AMBIGUOUS_CROSSINGS`), because without it the three-steep-lines test offers a fourth, five-point candidate.
- [x] Unit tests cover 4 and 5 points, and the existing tests still pass. Evidence: 4 tests in `guides.test.ts` (four points with a vertical point, four points without one, five points, inside a panel) and 2 in `marks.test.ts`.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass, and the rebuilt package is on the device. Evidence: `npm test` 87 passed, tsc and eslint clean, v0.0.12 on the device (md5 615eead4e007e934d505dbaaba1b886e).

## Notes
Edwin's question was why the plugin stops at three points. There is no geometric reason: each point just gets its own fan. The limit came from the original scope ("1-, 2- or 3-point").

## Outcome
Marks that give any number of points now draw a fan from each. Four or more points follow one written rule; one to three points are unchanged. Version 0.0.12 is on the device; the device check waits on TST-0003.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0003, the linked device check is settled. Set it to done when that check is run.
