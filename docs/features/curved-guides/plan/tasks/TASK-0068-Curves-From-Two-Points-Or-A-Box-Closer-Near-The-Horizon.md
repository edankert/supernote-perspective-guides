---
type: "[[task]]"
id: TASK-0068
title: "Curved guides from two points or a box sit closer together near the horizon"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, on build 1.1.10: \"The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting\"", "Edwin, 2026-12-12, cockpit card c115b0319f96: \"Yes, same rule\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "S"
due: ""
depends: ["[[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]"]
blocks: []
related: ["[[TASK-0025-Curved-Guides-From-A-Box]]", "[[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Curved guides from two points or a box sit closer together near the horizon

Curved guides that meet at two or three marked points (Lines: Curved with two crosses and Type: 2-point, or with a box) spread the curves from each vanishing point by even angles. After this task the curves from each of the two level points sit closer together near the horizon, by the same rule as the straight fan and the fish-eye spokes.

> [!quote] Edwin, 2026-12-12, on build 1.1.10
> The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting

Build 1.1.11 did this for the fish-eye guides from one point ([[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]). I then asked on cockpit card c115b0319f96 whether the curves from two points or a box should follow. His answer, 2026-12-12: "Yes, same rule".

## Before this task
`boxGuides` in `src/guides.ts` draws, for each of the three directions, circles through that direction's point. Each circle is named by the angle `phi` at which it leaves the point, measured from the horizon: 0 and 180 degrees run along the horizon, 90 degrees stands upright. The picture keeps angles true at the point, so `phi` is the angle seen on the page. Today `phi = 180 × j / per` degrees for j = 1 to per − 1, where `per = min(count, BOX_CURVES_PER_DIRECTION)`, so the curves are evenly spread.

## The rule
For each of the two level directions (the ones whose first member is the horizon):
- The half turn from 0 to 180 degrees is two quarters, one on each side of the upright. Each quarter gets `m = round(per / 2)` curves, at least 1.
- In a quarter, curve i (1 to m) leaves the point at `psi = 90 × ((i − 0.5) / m) ^ FAN_HORIZON_POWER` degrees from the horizon, the straight fan's formula with its power (2.2). In the first quarter `phi = psi`; in the second `phi = 180 − psi`.
- A curve with `psi` under `FAN_HORIZON_CLEAR_DEG` (1.2 degrees) is left out, as in the straight fan, so nothing is drawn on top of the horizon.
- The constants come from `src/perspective.ts`, exported if they are not yet. No number is repeated.

The curves on either side of the upright mirror each other. No curve leaves a point exactly upright any more; the two nearest are at about 80 degrees for 20 curves.

## What stays the same
- **The number of curves.** A direction still has about `per` curves, not one and a half times as many. Edwin's answer was about where the curves sit. More curves would add draw time, and `BOX_CURVES_PER_DIRECTION` exists to hold that down ([[RISK-0002-Line-Insert-Speed]]). This is my reading; the picture with the build shows it, and he can ask for more.
- **The third direction** (the upright one, from two points or a box's third point). Its curves stay evenly spread, as the straight guides' vertical lines are.
- **The whole 0 to 90 degrees is used in each quarter**, also when the point lies outside the panel. The straight fan narrows the range to the angles that reach the panel; for a circle that is not one range, so this task does not try.
- The horizon, the fit of the view (`fitView`), the fish-eye guides and the 4-point grid.

## Impact and risks
- [[TASK-0025-Curved-Guides-From-A-Box]] set the even spread; this replaces it for the two level directions only.
- Risk scan: no new dependency, setting file, path, long-running step or credential. The number of curves per direction changes by at most one or two (the curves left out next to the horizon, and the rounding of `per / 2`); the counts go to [[RISK-0002-Line-Insert-Speed]] at close-out.

## Definition of Done
- [x] The curves of each level direction leave its point at the angles the rule gives (tests: the angles at the point for a known `per`; the gaps grow away from the horizon; none within 1.2 degrees of it; the two sides of the upright mirror each other; the upright direction's curves are where they were; the horizon is unchanged; the same holds for a box's three points).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A rendering from the built code, before and after, for two points and for a box, is looked at; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version and shown the picture. Evidence: a rendering from the built code (`/private/tmp/claude-502/s/821018871762/scratchpad/two-point-closer.png`, made by `render9.js` beside it; comic panel 1440 x 820, 24 lines) shows, with both points inside the panel, the curves nearest the horizon from both points in a tight bundle along it. Build 1.1.13 (versionCode 72) was made with `npm run build:plugin` and installed with `npm run install:device`; the md5 on the device (`4981df0282faf806b4787bf6b33d6cd5`) matches the build. Edwin is told the version in the hand-over; he has not tried it yet.
- [x] The README, [[FEAT-0003-Curved-Guides]], [[RISK-0002-Line-Insert-Speed]] and a change note say what the build now does; [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] lists it as one more thing for Edwin to try. Evidence: the README "Lines" bullet says the curves from each point on the horizon sit closer together near it; [[FEAT-0003-Curved-Guides]] has a "Build 1.1.13" entry; [[RISK-0002-Line-Insert-Speed]] has the counts; [[CHG-20261212-Two-Point-And-Box-Curves-Closer-Near-The-Horizon]] is the change note; TASK-0056 and [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] (step 20) ask Edwin to try it.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin), cockpit card c115b0319f96
> Curved guides from two points or from a box: should their curves from each vanishing point also sit closer together near the horizon, as the fish-eye spokes now do?
> → Edwin: "Yes, same rule". Built in build 1.1.13.

## Outcome
The curves from each level point now leave it at the straight fan's angles, mirrored about the upright, and the upright point's curves keep their even spread. With 20 curves per direction the angles are 1.4, 4.3, 8.9, 15.5, 24.2, 34.9, 47.8, 62.9 and 80.4 degrees from the horizon on one side, and 180 minus those on the other; with 4 they are 4.3 and 47.8 degrees, mirrored. The first angle for 20 (0.12 degrees) is under 1.2 degrees, so it is left out.

- `horizonQuarterAngles` in `src/perspective.ts` holds the formula once; `fanDirections` now calls it, and its tests pass unchanged.
- `boxCurveAngles` in `src/guides.ts` gives each direction's angles, and `boxGuides` draws one circle per angle.
- A direction at 24 lines has 18 curves from each level point instead of 19; the upright point keeps 20. With two points in a 1400 × 1800 panel the pieces inside rise from 34 to 37, as more curves near the horizon reach the panel; with three points they go from 58 to 57.
- Tests in `__tests__/guides.test.ts` ("curves closer together near the horizon (TASK-0068)") measure the angle at which each drawn curve leaves its point, for two points and two boxes. They compare the horizon and the upright curves with `__tests__/fixtures/box-upright-before-closer-near-horizon.json`, saved from the code before this task.
- Counted from the built code in the 1440 x 820 comic panel at 24 lines (pieces in the panel, horizon included), before then after: two points inside the panel 52 then 50; two points outside the panel 28 then 34; a box (three points) 54 then 52. The numbers are in [[RISK-0002-Line-Insert-Speed]].
- Reading, recorded as one: Edwin's "Yes, same rule" was about where the curves sit, so the number of curves was not raised to one and a half times, as the straight fan's is. He can ask for more after seeing it.
- Verified on the build, not yet by Edwin on the device: the first two boxes ticked above rest on tests and a rendering; see the third box.
- `npm test`: 537 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.
