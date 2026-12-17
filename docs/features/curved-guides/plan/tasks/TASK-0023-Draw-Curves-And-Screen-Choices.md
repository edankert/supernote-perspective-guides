---
type: "[[task]]"
id: TASK-0023
title: "Draw curved guides on the page, with the Lines and Spokes choices"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10: \"1. yes 2. curve them too\"", "Edwin, 2026-12-10: \"add the bend option too, straight by default\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "M"
due: ""
depends: ["[[TASK-0022-Curve-Maths-And-Cutting]]"]
blocks: ["[[TASK-0024-Run-Curved-Guides-On-Device]]"]
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]","[[TST-0004-Curved-Guides-On-Device]]"]
---

# Draw curved guides on the page, with the Lines and Spokes choices

This task puts curved guides on the page. The guides screen gets the "Lines" and "Spokes" choices, a large circle in the selection sets the fish-eye circle, and each curve is inserted as one element with many points. The rules are in [[FEAT-0003-Curved-Guides]], "Scope" and "Assumptions".

## Definition of Done
- [x] The guides screen shows "Lines: Straight / Curved", Straight by default, remembered for as long as the plugin runs like "Stop at" (module state in `App.tsx`).
- [x] With Curved and one point, the screen shows "Spokes: Straight / Bent", Straight by default and remembered the same way. It is hidden otherwise.
- [x] "Vertical lines" is hidden while Curved is chosen.
- [x] With Curved and a number of points that is neither one nor two level points, the screen shows the message from [[TASK-0022-Curve-Maths-And-Cutting]] and "Draw" is disabled until Straight is chosen or the marks change.
- [x] A circle with a radius over `SMALL_CIRCLE_RADIUS` in the selection reaches the guides screen as the fish-eye circle. `readMarks` in `src/marks.ts` returns it beside the points instead of dropping it, with a unit test. With one point, it sets the centre and radius.
- [x] `src/supernote.ts` inserts a many-point line as one `straightLine` element, keeping the guide pen (width `PEN_WIDTH_MIN`, dark or light grey), so `isPluginGuide` still knows it. Old guides in the panel are removed first, as now.
- [x] With Straight chosen, the screen and the guides are exactly as before.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass; the plugin is built with `npm run build:plugin` and installed with `npm run install:device`, and Edwin is told the new version.

## Steps
- [x] Widen `lineGeometry`, `makeElements` and `drawSegments` in `src/supernote.ts` from two-point segments to lists of points.
- [x] Return large circles from `readMarks`, and update rule 5 in the module comment of `src/marks.ts`.
- [x] Add the two choices and the disabled "Draw" to `App.tsx`, using the screen-state function from [[TASK-0022-Curve-Maths-And-Cutting]].
- [x] Build, install and check by hand that one fish-eye and one four-point draw appears (built and installed as 0.0.20). Evidence: Edwin saw the curved guides on 0.0.25 on 2026-12-10 ("it looks fantastic", recorded in the Evidence of [[TST-0004-Curved-Guides-On-Device]]). The full device run stays with TASK-0024.

## Notes
- The probe code from [[TASK-0021-Probe-Curves-From-Straight-Pieces]] is still in `App.tsx`, `index.js` and `src/probe.ts`. Remove it first if Edwin has run the clean-up step by then.

## Outcome
Done 2026-12-10 except the check on the device. Built with `npm run build:plugin` as versionName 0.0.20 and installed with `npm run install:device` (md5 59b29b6a... matched on the device). `drawSegments` and `makeElements` take a segment or a list of points (`Drawable`), one `straightLine` element per list in the guide pen. `readMarks` returns the largest large circle as `circle`; a lone large circle is still an error result but now carries `circle` and `panels`, so the existing test that expects an error still holds. `App.tsx` has the "Lines" and "Spokes" choices (module state), hides "Vertical lines" when Curved, shows the message and disables "Draw" for other point counts. Tests: `npm test` 181 passed, 0 failed. The probe code is untouched.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0004, the linked device check is settled. Set it to done when that check is run.
