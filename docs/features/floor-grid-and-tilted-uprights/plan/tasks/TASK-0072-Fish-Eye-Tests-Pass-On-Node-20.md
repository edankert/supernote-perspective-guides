---
type: "[[task]]"
id: TASK-0072
title: "Two fish-eye floor-grid tests fail on the x64 machines CI uses"
status: done
phase:
owner: unassigned
created: 2026-12-15
updated: 2026-12-15
source: ["CI run 49636949363 on commit f87435a (release 1.2.0 push), 2026-12-15: TST-0001 failing, 2 failed, 543 passed"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[REL-0003-v1.2.0]]", "[[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Two fish-eye floor-grid tests fail on the x64 machines CI uses

GitHub's check for the 1.2.0 push failed: two tests in `__tests__/guides.test.ts` fail there and pass on Edwin's Mac. After this task they pass on both. The plugin's drawing does not change.

## Why it happens
The first guess below, the Node version, was wrong; the Outcome gives the confirmed cause, the processor type. GitHub's workflow (`.github/workflows/validate-docs.yml`) runs the tests on Node 20 (v20.20.2); the Mac has Node 24 (v24.14.0). One failing test is "fish-eye guides with the floor grid › without a panel: Q is the circle's lowest point, arc 1 crosses halfway at 12 lines, and only the arcs below are replaced". Its helper `expectSwapped` (around line 1150) turns each curve into a text key with the exact coordinates (`keyOf`, `p.x + ',' + p.y`) and looks for the key of each removed arc among the old arcs (`expect(i).toBeGreaterThanOrEqual(0)`, line 1154). The old arcs come from a saved fixture, or are worked out again in the test. A last-digit difference in `Math.sin`, `Math.cos` or `Math.pow` between the two Node versions changes the text key, so the lookup finds nothing. The second failing test is not named in the CI excerpt; it is in the same suite.

## Definition of Done
- [x] Both tests pass on Node 20 and on Node 24. Run them on Node 20 locally, for example with `npx -p node@20 -- node node_modules/.bin/jest`.
- [x] Coordinates are compared to a fixed tolerance (rounded keys, for example 1e-6 px), not as exact text. The tests still fail if an arc really moves.
- [x] No change to `src/`.
- [x] Every test passes; `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` are clean.

## Outcome
The cause was the CPU type, not the Node version. Node 20.20.2 on the Mac's arm64 chip passes all 545 tests. Node 20.20.2 built for x64 (run under Rosetta) fails the same two tests as CI, so `Math.sin`, `Math.cos` or `Math.pow` differ in the last digits between arm64 and x64 (CI is x64 Linux).

The two failing tests, both in the "fish-eye guides with the floor grid" suite in `__tests__/guides.test.ts`: "with the flag off (and tilt 0), the arcs are exactly those drawn before TASK-0061" (exact `toEqual` against the saved fixture), and "without a panel: Q is the circle's lowest point, arc 1 crosses halfway at 12 lines, and only the arcs below are replaced" (exact text keys in `expectSwapped`).

The fix is in the tests only: in that suite, `keyOf` and `arcsOnly` now round every coordinate to 1e-6 px (`snap`, `snapCurve`). A mutation (every evenly spread arc moved 0.001 px) made two tests fail, so a real move is still caught. No change to `src/` or the fixtures. Full suite: 545 passed on Node 24.14.0 (arm64), Node 20.20.2 (arm64) and Node 20.20.2 (x64); `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` are clean.
