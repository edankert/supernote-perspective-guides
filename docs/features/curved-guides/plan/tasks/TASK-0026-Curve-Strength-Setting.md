---
type: "[[task]]"
id: TASK-0026
title: "A curve strength choice for curved guides from a box"
status: superseded
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"add the curve strength setting\""]
parent: "[[FEAT-0003-Curved-Guides]]"
superseded_by: "[[TASK-0027-Curves-Meet-At-The-Marks]]"
effort: "S"
due: ""
depends: ["[[TASK-0025-Curved-Guides-From-A-Box]]"]
blocks: ["[[TASK-0024-Run-Curved-Guides-On-Device]]"]
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]","[[TST-0004-Curved-Guides-On-Device]]"]
---

# A curve strength choice for curved guides from a box

Curved guides from a box ([[TASK-0025-Curved-Guides-From-A-Box]]) bend only gently when the box's points are far apart, because the box describes a narrow view. A new choice on the guides screen lets Edwin bend them more.

## How it works
- **The choice.** "Curve strength: Box / Medium / Strong", shown only when Curved is chosen and the guides come from a box (three points, or two points from a box). "Box" is the default and draws exactly what 0.0.22 draws. The choice is remembered for as long as the plugin runs, like "Stop at".
- **What it changes.** The box's three directions stay the same. Only the fish-eye scale k changes, in "a direction lands at c + k times its angle from the view direction". Box: k = f, as now. Medium: the panel's width spans at least 120 degrees, so k = min(f, (panel width / 2) / (60 degrees in radians)). Strong: the panel's width spans at least 180 degrees, so k = min(f, (panel width / 2) / (90 degrees in radians)). Taking the smaller of the two means a choice never bends less than the box already does.
- **Side effect.** With a smaller k the places where each family of curves meets move toward the centre of view. This is expected: a wider view puts the box's directions nearer the middle.
- One point (fish-eye) and two points from X marks (four-point) are not affected; their circle or points already set the bend.

## Definition of Done
- [x] The guides screen shows "Curve strength: Box / Medium / Strong" only for curved guides from a box, Box by default, remembered while the plugin runs. Evidence: The guides screen shows "Curve strength" (Box / Medium / Strong) through `showStrength` in `guidesScreenState` (`src/plan.ts`), true only for curved guides from a box; `App.tsx` keeps it in `strengthMemory`, default Box. Tests in `__tests__/plan.test.ts`.
- [x] Box draws the same curves as 0.0.22; Medium and Strong use the smaller k above. Evidence: `curveScale` and the `strength` argument of `boxGuides` and `curvedGuides` (`src/guides.ts`). A test checks `boxGuides(..., 'box')` equals the call without a strength, so Box draws what 0.0.22 drew.
- [x] Unit tests: Box gives k = f; Medium and Strong give the panel-width angles above; a box that already bends more than Medium keeps its own k; each family still passes through where its direction lands; the screen shows the choice only for box curves. Evidence: New tests in `__tests__/guides.test.ts` and `__tests__/plan.test.ts` cover each item.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass; the plugin is built with `npm run build:plugin` and installed with `npm run install:device`, and Edwin is told the new version. Evidence: `npm test` 200 passed, 0 failed; `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` clean; built and installed as 0.0.23 (matching md5 d9dd042e...). Edwin is told in the report to the main session; the device check is still to do.

## Outcome
Built 2026-12-10, installed as version 0.0.23; the device check is still to do, so the task stays `doing`. The new screen choice is "Curve strength: Box / Medium / Strong", shown for curved guides from a box. `curveScale` in `src/guides.ts` turns it into the fish-eye scale k: Box is k = f, Medium and Strong are the smaller of f and (panel width / 2) / (60 or 90 degrees in radians). Straight, one-point fish-eye and four-point from X marks are untouched.

Evidence: `npm test` 200 passed, 0 failed; `npx tsc --noEmit` and eslint clean. Renderings of one three-point box (panel 1400 by 1800, f = 1500): `/private/tmp/claude-502/s/522775177244/scratchpad/strength-box.png` (k 1500, 39 curves), `strength-medium.png` (k 668, 70 curves) and `strength-strong.png` (k 446, 86 curves) in the same folder.

Readings chosen:
- "Panel width" is the width of the rectangle the guides fill (the panel, or the page when there is none).
- With a stronger setting more curves stay inside the panel, so the element count rises: 86 curves is about 6.5 s at 63 ms per element plus 1.1 s, over the roughly 6 s TASK-0025 aimed for. Worth watching on the device.

## Withdrawn
TASK-0027 removed "Curve strength" at Edwin's approval (2026-12-10, "Okay build it"): the curves are now fitted to meet at the marked points, so the points alone set how strongly the view bends. `curveScale`, `CurveStrength`, the screen row and its tests are gone from the code. The task is `superseded` by [[TASK-0027-Curves-Meet-At-The-Marks]], the one status in `STATUSES.md` for built work that a later task replaced (`cancelled` is for work that will not be done). The boxes above record what was built in 0.0.23.
