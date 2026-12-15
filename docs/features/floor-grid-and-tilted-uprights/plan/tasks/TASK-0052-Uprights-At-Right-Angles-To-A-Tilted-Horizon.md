---
type: "[[task]]"
id: TASK-0052
title: "Upright lines at right angles to a tilted horizon, for two points at different heights"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-15"
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[TASK-0018-Vertical-Lines-On-Off]]", "[[TASK-0020-Always-A-Horizon-Line]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
---

# Upright lines at right angles to a tilted horizon, for two points at different heights

When two level vanishing points sit at different heights, the horizon tilts but the upright lines stay straight up the page. After this task the upright lines are at right angles to the tilted horizon, which is what a tilted camera shows. Nothing waits on Edwin; this task can start now.

## Definition of Done
- [x] With exactly two level points at different heights and "Vertical lines: On", `guideLines` in `src/guides.ts` returns upright lines at right angles to the horizon through the two points (the line `horizonLine` draws), within half a degree.
- [x] There are `count` upright lines, spread evenly along the horizon's direction so that together they cover the panel, each cut at the panel's edges. None is shorter than `MIN_PIECE_PX` and none lies along the horizon or a fan line (the existing `withoutDuplicates` step still runs).
- [x] With one point, two points at the same height, three points, four or more points, or "Vertical lines: Off", the output is the same as before. The existing tests in `__tests__/guides.test.ts` pass unchanged, except any that pinned exactly vertical lines for two points at different heights; each changed test is named in Notes with the reason.
- [x] New tests in `__tests__/guides.test.ts`: two level points at different heights give upright lines at right angles to the horizon (dot product of directions near zero) that cover the panel; a small tilt (a few pixels) still tilts the uprights to match; two points at the same height give lines identical to the old `verticalLines` output.
- [x] The "Vertical lines" row keeps its name; its description (in `App.tsx` or `src/plan.ts`, wherever it is written) and the user guide in `README.md`, if they say "vertical", say the lines are at right angles to the horizon. Notes says what was changed or why nothing needed to.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.

## Steps
- [x] Give `verticalLines` a direction: the unit vector at right angles to the horizon, pointing down the page. With no tilt this is straight down, and the lines must come out exactly as today (same x values, same rounding).
- [x] Spread the lines along the horizon's direction: project the panel's four corners onto that direction, split the span into `count` equal shares, and put one line through the middle of each share. Cut each line to the panel with the existing `horizonLine` helper (a point plus a second point along the upright direction).
- [x] In `guideLines`, pass the tilted direction only in the two-level-point case that `horizonsFor` draws as one line through both points; every other case passes straight down.
- [x] Write the tests above, then update the row description and `README.md` if needed.

## Acceptance checks reopened
- [[TST-0003-Guides-From-Marks-On-Device]]: the two-point guides look different when the two points are at different heights; the upright lines lean.
- [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], steps 1 to 3.

## Notes
- 2026-12-15: Edwin ran the device run ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] steps 1 to 3) and raised no point about the upright lines. The task is `done`.
- Built 2026-12-12: `uprightLines` in `src/guides.ts`, used by `guideLines` for exactly two level points. No existing test changed; six new tests sit under "upright lines under a tilted horizon (TASK-0052)" in `__tests__/guides.test.ts`. `npm test` passes (285 tests), and `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.
- With a steep tilt and a high line count, the outermost lines only clip a corner of the panel. A piece under `MIN_PIECE_PX` (20 px) is dropped, so such a draw can hold a few lines fewer than the count.
- Texts changed: the "Vertical lines" row description in `src/plan.ts` and the same bullet in `README.md` now say the lines lean with a tilted horizon. The row keeps its name.
- The task stays `doing` until the device check ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]); nothing has been built for the device or committed yet.
- The tilt follows the horizon as drawn, however small. Snapping a nearly level horizon to level is not part of this task, because the horizon is not snapped today ([[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], Assumptions).
- A tilted horizon for one point is [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]], which reuses the direction added here.

## Next Actions (handoff, 2026-12-12)
- **Done.** `uprightLines` in `src/guides.ts`, six new tests, and the two texts (the row description in `src/plan.ts`, the bullet in `README.md`). `npm test`, `tsc` and `eslint` pass. All of it is uncommitted in the working tree, together with the FEAT-0007 notes, TST-0008, the RISK-0002 addition and the two "Later" sections in `ROADMAP.md`.
- **Why the status is not `done`.** The task lists [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], which is a hand-run device check still at `draft`. No plugin build has been made, so nothing has been seen on the device. The status moves to `done` after Edwin's device run ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]).
- **Next.** Edwin answers the three open questions on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]] (filed as cockpit card 0ea4b8537e36). Then [[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]] starts; under answer (b) alone it is rewritten first. A commit and `npm run build:plugin` wait for Edwin's word.
- **Set aside.** Snapping a nearly level horizon to level before leaning the uprights: closed because the horizon line itself is not snapped, and uprights that disagree with the drawn horizon are the defect this task fixes. Giving the uprights exactly `count` lines at any tilt: closed because a steep tilt leaves corner pieces under 20 px, which are dropped like every other short piece.
- **Edwin's decisions, in his words (2026-12-12).** "I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together." On the other suggestions: "For grid on a wall, guide through chosen point, slope points, you need already have drawn something or know where things go beyond playing with the initial perspective, so this is for a different phase. The distortion circle (I don't fully understand), setup without marks and tidying are things which are not necessary and can already be handled by current capabilities. (these would be enhancements which I would mark for a later stage)".

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> 3 questions
> → Accept:
> 1. FEAT-0007, open question 1: how do you tell the plugin where the floor grid goes and how big one tile is? → Both: A drawn tile wins when there is one; otherwise the screen offers a tile size. More to build and to explain. — Do we need this at all, can we not just assume a default spacing? Also, in the guides how does the person specify the size?
> 2. FEAT-0007, open question 2: when the mark is a box, which plane gets the grid? → The ground under the box (proposed): One grid, on the plane the box stands on, with the box footprint as one tile. — Probably but this is not really necessary, since the box is only there as a guide?
> 3. FEAT-0007, open question 3: how do you mark a tilted horizon when there is only one vanishing point? → A long line through the cross (proposed): A third, longer line through the cross is the horizon; the fan and upright lines tilt with it. — Why a third line, why not use the most horizontal line in the cross as the tilt?
