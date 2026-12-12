---
type: "[[task]]"
id: TASK-0066
title: "Fish-eye guides: spokes closer together near the horizon, and a tilted horizon"
status: doing
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, on build 1.1.10: \"The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting - Also the curved spokes seem to be a little all over the place, some spokes curve one way and others another way.\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "M"
due: ""
depends: ["[[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Fish-eye guides: spokes closer together near the horizon, and a tilted horizon

Straight guides from one vanishing point draw their fan closer together near the horizon, and tilt the horizon when the cross leans. Curved guides from one point (fish-eye) do neither. After this task they do both.

> [!quote] Edwin, 2026-12-12, on build 1.1.10
> The curved option does not seem to have taken in the other updates we have done for the straight version.
> - more lines closer to the horizon for the fan out lines and the horizon tilting
> - Also the curved spokes seem to be a little all over the place, some spokes curve one way and others another way.

## What the code does today
`fishEyeGuides` in `src/guides.ts` draws `count` spokes at even angles around the centre and leaves out the ones along the two axes. `drawCurved` in `App.tsx` never passes the lean of the cross, so the fish-eye horizon is always level, although the line above the rows says "Tilted horizon: N degrees." With "Spokes: Bent" each spoke turns toward the nearer 45 degree diagonal, so two neighbours on either side of a diagonal bend toward each other. That is what Edwin sees as spokes curving one way and the other.

## What changes
- **Spokes by the straight fan's rule.** The spokes take their directions from the rule of `fanTowardHorizon` in `src/perspective.ts` ([[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]): about one and a half times "Number of lines" in total, shared over the four quarters around the horizon, closer together near the horizon (power 2.2), none within 1.2 degrees of it, and for a centre outside the panel only the directions that reach the panel. One function in `src/perspective.ts` gives these directions; `fanTowardHorizon` and the fish-eye spokes both use it, so the two cannot drift apart. A spoke still runs from the centre to the circle and is cut to the panel.
- **A tilted horizon.** `fishEyeGuides` and `fishEyeAcross` take the horizon's tilt in radians (0 by default). The whole picture turns about the centre: the straight horizon, the arcs through the two ends of the horizon on the circle, the arcs through the two points at right angles to it, the straight upright, the spokes, and the floor arcs of "Floor grid" (measured in the tilted axes, as `fourPointAcross` does). `curvedGuides` passes `options.tilt` on for one point, and `drawCurved` passes the lean that straight guides already use. A drawn circle keeps its centre and radius. With tilt 0 every arc is where it is today.
- **Bent spokes follow the tilt.** The bend rule itself stays as it is in this task and is measured from the tilted axes. Which way bent spokes should curve is an open question for Edwin (see below).

## What stays the same
- The arcs of both families, their number, and the floor arcs for a level horizon.
- Curved guides from two or three points. The 4-point grid already tilts with its two points.

## Open, with Edwin
- **Which way bent spokes curve.** He gets a picture of the choices and a cockpit card; the answer gets its own task.
- **Curved guides from two points or a box.** Their curves from each vanishing point are also spread by even angles. Whether they should crowd toward the horizon too is asked on the same card.

## Cost
At 24 lines the spokes go from 20 to about 36, so a fish-eye draw has about 16 more curves, about 1 second more at 63 ms each ([[RISK-0002-Line-Insert-Speed]]). The real counts are recorded at close-out.

## Impact and risks
- This brings [[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]] and [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]] to the fish-eye guides; it contradicts neither. The planner's choices of those tasks (factor 1.5, power 2.2, whole-degree rounding of the lean, the 30-degree limit for an X) apply unchanged.
- Risk scan: no new dependency, setting file, path or credential. The draw gets about a second longer.

## Definition of Done
- [ ] One function gives the fan's directions; `fanTowardHorizon` uses it and its tests pass unchanged.
- [ ] Fish-eye spokes follow those directions (tests: the number of spokes at 24 lines, closer together near the horizon than near the upright, none within 1.2 degrees of the horizon, mirror images left and right for a centred point).
- [ ] With a tilt, every curve equals the level picture turned about the centre by that angle, before cutting to the panel (a test with no panel), and the floor arcs follow the tilted axes (a test with a panel). With tilt 0 the arcs equal the saved fixture.
- [ ] `curvedGuides` passes the tilt for one point and ignores it for two or three; `drawCurved` passes the lean.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [ ] A rendering is looked at; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version.
- [ ] The README, [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], [[RISK-0002-Line-Insert-Speed]] and the change note say what the build now does.
