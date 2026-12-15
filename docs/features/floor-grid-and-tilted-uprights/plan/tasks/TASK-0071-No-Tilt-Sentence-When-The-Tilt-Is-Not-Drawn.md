---
type: "[[task]]"
id: TASK-0071
title: "The screen names a tilt only when the tilt is drawn"
status: done
phase:
owner: unassigned
created: 2026-12-15
updated: 2026-12-15
source: ["Independent review of FEAT-0007, round 1, reviewer 1, 2026-12-15: claim 3 refuted for a cross placed steeply above or below the panel"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# The screen names a tilt only when the tilt is drawn

A leaning cross placed well above or below the panel makes the guides screen say "Tilted horizon: N degrees.", but the guides are drawn without that tilt. After this task the sentence appears only when the tilt is drawn.

## Why it happens
`readMarks` (`src/marks.ts`) sets `tilt` for any lone cross whose flatter bar leans 1 to 30 degrees. `guideLines` (`src/guides.ts`, line ~261) uses the tilt only when the one point is not a vertical point (`isVerticalPoint(rect, points[0])` is false): a point steeply above or below the panel is the vertical lines' vanishing point, and the tilt is rightly ignored there. `describeMarks` (`src/plan.ts`, line ~216) writes the sentence whenever `result.tilt` is set, so the screen and the drawing disagree. The reviewer's probe: `guideLines([{x: 700, y: 150}], {left: 100, top: 200, right: 1300, bottom: 1700}, 24, {tilt})` drew no tilt for every lean from 1 to 30 degrees.

## Definition of Done
- [x] The tilt sentence shows only when `guideLines` would draw the tilt: one point, a tilt that is not 0, and the point not a vertical point for the panel the guides go into. The guides themselves do not change.
- [x] A unit test: a leaning cross steeply above the panel gives no tilt sentence; the same cross inside the panel still gives it.
- [x] Every existing test passes; `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` are clean.

## Files this task may touch
`src/plan.ts`, `src/marks.ts`, `src/guides.ts` (only to export a helper), `App.tsx`, `__tests__/plan.test.ts`, `__tests__/marks.test.ts`.

## Outcome
Done on 2026-12-15; not yet seen on the tablet (it goes into the 1.2.0 build). `describeMarks` in `src/plan.ts` writes the tilt sentence only when there is a tilt, exactly one point, and at least one target panel for which that point is not a vertical point (`isVerticalPoint`). The panels are `targetRects(result.panels, page)` when the page size is known. With no panel at all the sentence still shows. A template panel is found only at draw time, so without a drawn frame the page stands in for it. `guideLines` and `App.tsx` are unchanged.

- **Tests.** A new test in `__tests__/plan.test.ts`: a cross leaning 12 degrees at (700, 150), above the panel, gives no sentence; at (700, 900), inside it, it does. The TASK-0055 test had its point at (700, 900) with a panel ending at y 700, which is a vertical point under this rule; its point moved to (500, 400), and what it checks is unchanged.
- **Run.** `npm test` 545 passed, 0 failed (10 suites); `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` clean.
