---
type: "[[task]]"
id: TASK-0055
title: "Tilted horizon for one point, from the flatter bar of a cross"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-15
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\"", "Edwin, 2026-12-12, cockpit card 0ea4b8537e36 (verbatim in TASK-0052, Decision record)"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]"]
blocks: ["[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
---

# Tilted horizon for one point, from the flatter bar of a cross

When the only vanishing point comes from a cross, the horizon will lean the way the cross's flatter bar leans, and the fan and upright lines will follow it. Today one point always gives a level horizon. Edwin chose this mark on 2026-12-12; his words are under "Decisions" below. This task can run at the same time as [[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]]; the two touch no file in common.

## Decisions
- **Edwin, card answer, 2026-12-12** (verbatim in [[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]], "Decision record"): "Why a third line, why not use the most horizontal line in the cross as the tilt?"
- **Edwin, 2026-12-12, later the same day:** "On the level bar, you can see the degrees when drawing a line on the supernote, so use the exact drawn bar degrees always."
- What these decide: no third line; the flatter bar of the cross sets the tilt; there is no minimum lean. A bar drawn at 2 degrees tilts the horizon 2 degrees, and only a bar at 0 degrees is level.
- **Planner's choice, not Edwin's words:** a flatter bar leaning more than 30 degrees means an X (its bars lean about 45 degrees) and gives no tilt, so the X marks people draw today keep a level horizon. The constant is `CROSS_TILT_MAX_DEG = 30`, a first guess to tune on the device.
- **Planner's choice, not Edwin's words:** the lean is rounded to the nearest whole degree before use, because the Supernote shows a straight line's angle in whole degrees while it is drawn. A bar the Supernote showed at 0 degrees then stays level even when its two ends differ by a pixel in height.

## Found on the device (2026-12-15, build 1.1.15)
Edwin's cross on page 4 of "Sketchbook" drew a level horizon, although its flatter bar leans 5 degrees. Edwin asked: "Can you check on the tablet (current page) why the horizon line is not tilted ?"

- **What the screenshot shows.** Measured on a screen capture (1920 x 2560, the page's own pixels): the upright bar runs from y 793 to y 1030 at x 483, so it is 238 px long. The flatter bar runs from about (335, 890) to (619, 865), so it is about 285 px long and leans -5 degrees (rising to the right).
- **Why no tilt.** `takeXMarks` reads two lines as a cross only when both are at most `X_MAX_LINE_LENGTH` (250 px) long. The 285 px bar is longer, so the two lines were read by rule 6 instead ("exactly two lines make a point where they cross"). That gives the same point, but only a cross carries a tilt, so the horizon stayed level. The fan, the floor grid and the upright lines all followed the level horizon.
- **Decision (Edwin, 2026-12-15): "Do not change the cross rule, mark for future."** A change raising the limit to 400 px was made without being asked for and was undone the same day; it never reached a commit. It ran on the tablet only as build 1.1.16. The rule for the future is in [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]].

## Files this task may touch
- `src/marks.ts`, `src/guides.ts`, `src/perspective.ts`, `src/plan.ts`, `App.tsx`.
- `__tests__/marks.test.ts`, `__tests__/guides.test.ts`, `__tests__/fanOverRect.test.ts` or `__tests__/perspective.test.ts`, `__tests__/plan.test.ts`.

Not `src/grid.ts` or `__tests__/grid.test.ts` ([[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]] owns them), and not `README.md` ([[TASK-0054-Floor-Grid-Row-And-Draw]] writes the README sentence about the tilt).

## Definition of Done
- [x] **Reading the lean.** In `takeXMarks` (`src/marks.ts`), each cross also yields the signed lean of its flatter bar from level: in degrees, measured in page coordinates (y down), between -90 and 90, rounded to the nearest whole degree. A new exported constant `CROSS_TILT_MAX_DEG = 30`. There is no minimum constant.
- [x] **The marks result.** The `ok` variant of `MarksResult` gets an optional `tilt` (radians). It is set only when the result has exactly one point, that point came from a cross, and the rounded lean is not 0 and at most `CROSS_TILT_MAX_DEG` in size. Every other set of marks reads exactly as before: the existing tests in `__tests__/marks.test.ts` pass unchanged.
- [x] **The fan's start angle.** `fanOverRect` (`src/perspective.ts`) takes an optional start angle. With the point inside the rectangle, the rays start at that angle instead of 0. With the point outside, or no start angle, the output is exactly as before (existing `fanOverRect` tests pass unchanged).
- [x] **The guides.** `guideLines(points, rect, count, options)` in `src/guides.ts` takes `options.tilt` (radians). It applies only when there is exactly one point and that point is level (`isVerticalPoint` is false). Then the horizon is the line through the point along the tilt, instead of `levelLine`. The upright lines come from `uprightLines` (built in TASK-0052) with the point and a second point one unit along the tilt, so they are at right angles to the horizon. The fan starts at the tilt angle, so one ray lies along the horizon and is dropped by `withoutDuplicates`, as the level ray is today. `guideSet` passes the option through.
- [x] **Without a tilt**, or with two or more points, `guideLines` returns exactly what it returns today. Curved guides and the toolbar's fan screen ignore the tilt.
- [x] **The screen text.** `describeMarks` (`src/plan.ts`) adds a sentence when `tilt` is set, in whole degrees, for example "Tilted horizon: 12 degrees." No sentence is added without a tilt.
- [x] **App.tsx** passes the tilt from the marks to the three `guideLines` calls (through `guidesInput` / `GuidesInput` in `src/plan.ts`, or directly; implementer's choice).
- [x] The tests below pass. `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.

## Tests
- [x] `__tests__/marks.test.ts`: a "+" whose flatter bar leans 15 degrees gives one point and `tilt` of 15 degrees (in radians, within 0.5 degree). A bar leaning the other way gives a negative tilt. A bar at about 3 degrees gives 3 degrees. A bar exactly level gives no `tilt`. A bar whose ends differ by 1 px over 200 px (0.3 degrees, rounds to 0) gives no `tilt`. An X with bars near 45 degrees gives no `tilt`. Two crosses give no `tilt`, whatever their lean. A box gives no `tilt`.
- [x] `__tests__/fanOverRect.test.ts` (or `perspective.test.ts`): with a start angle and the point inside, one ray leaves the point at exactly that angle; with the point outside, the output equals the output without a start angle.
- [x] `__tests__/guides.test.ts`: with one point and a tilt of 12 degrees, the horizon runs through the point at 12 degrees (within half a degree), every upright line is at right angles to it (within half a degree), and no fan ray duplicates the horizon. With one point and no tilt, the output equals today's. With two points and a tilt, the tilt is ignored.
- [x] `__tests__/plan.test.ts`: `describeMarks` names the tilt in whole degrees when it is set, and is unchanged when it is not.

## Steps
- [x] Measure each cross's two bars in `takeXMarks`; keep the flatter bar's rounded signed lean beside the point.
- [x] Set `tilt` on the `ok` result under the rule above; check that every existing marks test still passes.
- [x] Add the start angle to `fanOverRect`.
- [x] Add `options.tilt` to `guideLines` and `guideSet`.
- [x] Add the sentence to `describeMarks` and pass the tilt in `App.tsx`.
- [x] Write the tests above.

## Outcome
Built on 2026-12-12; not yet seen on the device. A lone "+" whose flatter bar leans now tilts the one-point horizon by that bar's lean in whole degrees, and the screen says so before the draw.

- **Marks** (`src/marks.ts`): `leanDeg` measures a bar's lean from level in whole degrees, from -90 to 90, positive when it falls toward the right on the page. `takeXMarks` returns the flatter bar's lean beside each point. `readMarks` sets `tilt` (radians) only when the result has exactly one point, that point is a cross, and the lean is not 0 and at most `CROSS_TILT_MAX_DEG` (30). Every other result has no `tilt` key at all.
- **Fan** (`src/perspective.ts`): `fanOverRect` takes an optional `startAngle`, used only when the point is inside the rectangle.
- **Guides** (`src/guides.ts`): `guideLines` and `guideSet` take `GuideOptions` (`verticals`, `tilt`). One level point with a non-zero tilt goes to `tiltedOnePoint`: the horizon along the tilt, `uprightLines` at right angles to it, and a fan starting along it. The two rays along the horizon are dropped as repeats of it.
- **Screen and app** (`src/plan.ts`, `App.tsx`): `describeMarks` adds "Tilted horizon: N degrees." `GuidesInput` carries `tilt`, and `App.tsx` passes it to the three `guideLines` calls.
- **Readings the note left open.** The screen sentence gives the size of the lean without its sign, because the device's own angle readout may count the other way round from page coordinates (y down). The second point on the horizon is 100 px along the tilt, not one unit: `uprightLines` and `horizonLine` treat two points closer than 1 px as one point, and `Math.hypot(cos, sin)` can come out a hair under 1. With "Vertical lines: Off" the tilt still sets the horizon and the fan.
- **Tests:** `npm test` 312 passed, 0 failed (9 suites). `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` are clean.

## Acceptance checks reopened
- [[TST-0003-Guides-From-Marks-On-Device]]: a "+" that leans now gives a tilted horizon for one point.
- [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], the tilted-cross steps.

## Notes
- 2026-12-15: Edwin ran the device run ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]). His one finding is the cross length under "Found on the device" above, kept for a later version as [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]]; the rule of this task is unchanged. The task is `done`.
- `src/marks.ts` rule 6 reads a nearly flat line that two or more others cross as the horizon. This task does not change that rule; the tilt comes only from a cross.
- The code of [[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]] (`uprightLines` in `src/guides.ts`) is in the working tree, built and unit-tested but not yet committed or seen on the device. This task builds on it.

## Next Actions (handoff, 2026-12-12)
- **Done.** The code and its unit tests are finished and committed; `npm test` (437 passed), `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- **Why the status is not `done`.** The task lists [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], a hand-run device check still at `draft`, and nothing has been built for the device. The status moves to `done` after Edwin's device run ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]).
