---
type: "[[task]]"
id: TASK-0028
title: "The default fish-eye circle fills the whole panel"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10: \"around the single point vanishing point one, these are a bit too small, the circle finishes before the panel finishes this looks wrong if we don't know the size of the sphere, I think it should always allow to fill up the full panel?\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "S"
due: ""
depends: ["[[TASK-0022-Curve-Maths-And-Cutting]]"]
blocks: ["[[TASK-0024-Run-Curved-Guides-On-Device]]"]
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]","[[TST-0004-Curved-Guides-On-Device]]"]
---

# The default fish-eye circle fills the whole panel

With one point and no drawn circle, the fish-eye guides stopped at a circle of half the panel's width around the point. When the point was not in the middle, the guides ended before the panel's far side and left its corners empty. Now the default circle reaches the panel corner farthest from the point, so the guides cover the whole panel. A large circle drawn with the circle tool still sets the size, and the guides still stop at it, because then the size of the sphere is known.

## Definition of Done
- [x] `curvedGuides` in `src/guides.ts` uses, for one point without a drawn circle, a radius equal to the distance from the point to the farthest corner of the panel. Evidence: `src/guides.ts`, the one-point branch of `curvedGuides`.
- [x] A unit test shows an off-centre point's horizon running from the panel's left edge to its right edge, and that a drawn circle still sets the radius. Evidence: "defaults the fish-eye circle to reach the farthest corner" and "uses a large circle for its centre and radius" in `__tests__/guides.test.ts`; the off-centre case fails with the old half-width radius (it reaches only x 1000 of 1400).
- [x] `npm test`, `npx tsc --noEmit` and eslint pass; the plugin is built with `npm run build:plugin` and installed with `npm run install:device`, and Edwin is told the new version. Evidence: 199 passed; tsc and eslint clean; built and installed as 0.0.25; Edwin told on 2026-12-10.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0004, the linked device check is settled. Set it to done when that check is run.

Handoff (2026-12-10): installed as 0.0.25, together with TASK-0027's changes. A rendering is at a local picture (not kept). Waiting for Edwin's device check (TST-0004, TASK-0024). A bigger default circle bends less; a drawn circle still sets the size.
