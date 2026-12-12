---
type: "[[task]]"
id: TASK-0067
title: "Bent fish-eye spokes curve toward the upright line or toward the horizon, by choice"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-12"
source: ["Edwin, 2026-12-12, on build 1.1.10: \"Also the curved spokes seem to be a little all over the place, some spokes curve one way and others another way.\"", "Edwin, 2026-12-12, after the picture of choices A and B: \"Can we have the option between A and B?\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "S"
due: ""
depends: ["[[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]"]
blocks: []
related: ["[[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Bent fish-eye spokes curve toward the upright line or toward the horizon, by choice

With "Spokes: Bent", each fish-eye spoke turns toward its nearest 45 degree diagonal, so neighbours on either side of a diagonal curve toward each other. After this task every bent spoke curves the same way in its quarter, and a new row "Bend" lets Edwin choose which way: toward the upright line or toward the horizon.

> [!quote] Edwin, 2026-12-12, on build 1.1.10
> Also the curved spokes seem to be a little all over the place, some spokes curve one way and others another way.

> [!quote] Edwin, 2026-12-12, after the picture of choices A and B
> Can we have the option between A and B?

> [!quote] Edwin, 2026-12-12, while this task was being built
> You can say in the guides page that bent lines are not what a real lens can handle.

He saw the two choices in `/private/tmp/claude-502/s/821018871762/scratchpad/fish-eye-parity.png`, made by `render7.js` in the same folder. The function `variant(sign)` in that script drew them and is the reference for the rule. On cockpit card 9a4e3c5166eb I had recommended A; he asked for both.

## The rule
A spoke leaves the centre at its direction θ. ψ is its angle from the horizon, 0 to 90 degrees, measured in the horizon's own axes so a tilted horizon works. At the share t of its length (0 at the centre, 1 at the circle) its direction is θ plus a turn of `BEND_MAX_TURN × sin(2ψ) × t²`.
- **Toward the upright line (choice A):** the turn raises ψ, so the spoke swings toward the upright line through the centre.
- **Toward the horizon (choice B):** the same turn with the other sign, so the spoke flattens toward the horizon.

The turn is zero along the horizon and along the upright, and largest (about 14 degrees at the circle) at 45 degrees. Left and right halves are mirror images, and so are top and bottom. The old rule (toward the nearer diagonal, `|sin(4θ)|`) goes.

## The screen
- **"Spokes"** keeps its two choices, Straight and Bent. Its one line of text now says that bent spokes are not what a real lens shows (Edwin, 2026-12-12: "You can say in the guides page that bent lines are not what a real lens can handle."): "A real lens keeps these lines straight. Bent curves them, for effect only."
- **A new row "Bend"** shows right below "Spokes" while Lines is Curved, the marks give one point, and Spokes is Bent. Its choices are "To upright" and "To horizon"; it starts on "To upright". The choice is kept while the plugin runs, as the "Spokes" choice is.
- **Its one line of text**, within the 85-character limit: "Bent spokes curve toward the upright line or toward the horizon."
- With the row showing, a fish-eye draw has ten rows. At about 94 each they still fit the screen ([[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]).

## What stays the same
- Straight spokes, the spokes' directions and number, the arcs, the tilt and the floor arcs ([[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]).

## Impact and risks
- [[FEAT-0003-Curved-Guides]] recorded Edwin's "add the bend option too, straight by default" (2026-12-10). Straight stays the start value; only the way a bent spoke curves changes.
- Risk scan: no new dependency, setting file, path, long-running step or credential. The number of curves does not change.

## Definition of Done
- [x] Bent spokes follow the rule for both choices (tests: the turn at the circle for a spoke at a known ψ; every spoke in a quarter turns the same way; left and right, top and bottom mirror each other; "To horizon" is "To upright" with the opposite turn; a tilted horizon turns the bent picture about the centre).
- [x] The "Bend" row shows only for Curved, one point, Spokes: Bent; it starts on "To upright" and its text is within 85 characters (tests for the rows).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A rendering from the built code is compared with the picture; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: a rendering from the built code (`/private/tmp/claude-502/s/821018871762/scratchpad/bend-row-preview.png`, made by `render8.js` beside it) was compared with the picture Edwin saw (`fish-eye-parity.png`): "To upright" matches choice A, "To horizon" matches choice B, and both turn with a 15 degree lean. The curve count is unchanged (65 at 24 lines; 80 leaning with Floor grid on). Build 1.1.12 (versionCode 71) was made with `npm run build:plugin` and installed with `npm run install:device`; the md5 on the device (`4dc3c419462bc27a41db39b23f9c4240`) matches the build. Edwin is told the version in the hand-over; he has not tried it yet, and nobody has seen on the device whether ten rows fit the screen with "Bend" showing (worked out as about 94 units a row).
- [x] The README, [[FEAT-0003-Curved-Guides]] and a change note say what the build now does; [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] lists the row as one more thing for Edwin to try. Evidence: the README has the new "Spokes" wording and a "Bend" bullet; [[FEAT-0003-Curved-Guides]] has a "Build 1.1.12" entry; [[CHG-20261212-Bend-Row-For-Bent-Spokes]] is the change note; TASK-0056 and [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] (step 19) ask Edwin to try the row.

## Outcome
- Bent spokes now turn by `BEND_MAX_TURN × sin(2φ) × t²`, where φ is the spoke's angle from the tilted horizon. This equals the note's rule: sin(2ψ) with the sign that raises ψ in each quarter is sin(2φ). "To horizon" flips the sign. The old nearest-diagonal rule is gone from `fishEyeGuides` in `src/guides.ts`.
- The choice reaches the drawing as a new last parameter, `fishEyeGuides(centre, radius, count, spokes, rect?, withGrid = false, tilt = 0, bend: BendDirection = 'upright')`, and as `curvedGuides(..., {bend})`. Straight spokes ignore it.
- The screen has a "Bend" row below "Spokes" (choices "To upright", "To horizon", starting on "To upright", kept while the plugin runs). `guidesScreenState` takes the Spokes choice as a new last parameter and returns `showBend`. The "Spokes" row's text is now "A real lens keeps these lines straight. Bent curves them, for effect only." The README has the new Spokes wording and a Bend bullet.
- `npm test`: 10 suites, 531 tests, all passing; `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing. Verified on the build, not yet by Edwin on the device: see the two ticked boxes above.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> Curved guides from two points or from a box: should their curves from each vanishing point also sit closer together near the horizon, as the fish-eye spokes now do?
> → Accept — option 1: Yes, same rule: Recommended. Today those curves are spread by even angles, as the fish-eye spokes were before build 1.1.11. A rendering comes with the build.
