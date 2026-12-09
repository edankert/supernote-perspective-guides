---
type: "[[task]]"
id: TASK-0001
title: "Scaffold the plugin and draw a one-point fan"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
parent: "[[FEAT-0001-One-Point-Prototype]]"
effort: "M"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Scaffold the plugin and draw a one-point fan

## Definition of Done
- [x] The project is created from `@supernote-plugin/sn-plugin-template` with React Native 0.79.2.
- [x] `sn-plugin-lib` is pinned to 0.2.5, which uses page pixels instead of digitiser coordinates.
- [x] The "Perspective" toolbar button draws a fan of 12, 24 or 48 lines and reports counts and timing.
- [x] The "Inspect shapes" lasso button shows the selected shapes as JSON.
- [x] `npm test` passes and `./buildPlugin.sh` writes `build/outputs/PerspectiveGuides.snplg`.

## Steps
- [x] Line maths in `src/perspective.ts`: rays from the vanishing point, cut off at the page edge.
- [x] Device calls in `src/supernote.ts`: page size, one `insertGeometry` call per line, lasso read.
- [x] Plugin screen in `App.tsx`; buttons registered in `index.js`.

## Notes
Each line is sent as `type: "straightLine"` with two points. The SDK documents `points` only for polygons, so the device check decides whether this works.
