---
type: "[[issue]]"
id: ISS-0001
title: "Curved guide lines for four-point and fish-eye perspective"
status: fixed
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-18
source: ["Edwin, 2026-12-10: \"how do we handle 4 point and fish-eye?\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
reported_by: "user:edwin"
question: ""
severity: low
component: "guides"
parent: "[[FEAT-0003-Curved-Guides]]"
related: ["[[FEAT-0003-Curved-Guides]]", "[[FEAT-0002-Two-And-Three-Point]]", "[[TASK-0015-Any-Number-Of-Points]]", "[[TASK-0019-Vanishing-Points-From-A-Box]]"]
tests: ["[[TST-0004-Curved-Guides-On-Device]]"]
---

# Curved guide lines for four-point and fish-eye perspective

Fixed: the plugin draws curved guides for both four-point and fish-eye perspective, built by [[FEAT-0003-Curved-Guides]] and shipped in every release since 1.0.0. Set to `fixed` on 2026-12-18, after Edwin asked "I think ISS 0003 and 0001 are fixed?".

## Outcome
- **Fish-eye** (Lines: Curved, one point): straight spokes, two families of arcs through the circle's left and right and top and bottom points, an optional bend of the spokes, and a floor grid (`fishEyeGuides` and `fishEyeAcross` in `src/guides.ts`).
- **Four-point** (Lines: Curved, two points on a horizon, Type: 4-point): arcs through the two far points and through a point above and below, with a floor grid (`fourPointAxes` and `fourPointAcross` in `src/guides.ts`; the Type row in `src/plan.ts`).
- [[FEAT-0003-Curved-Guides]] is `done`, approved by two independent reviews on 2026-12-17.
- [[TST-0004-Curved-Guides-On-Device]] passed on 1.2.0: the release ledger (`docs/releases/ledgers/WORKING-supernote.json`) records Edwin's pass of 2026-12-17. Its one hand step drew curved guides inside one box of the comic template; its other 15 steps are computer tests that run in CI.

## Problem
The plugin draws only straight guide lines. Four-point perspective (a wide panorama) and fish-eye perspective (five-point) bend the lines into curves, so straight guides cannot show them. Drawing from four marked points today gives four straight fans, which suits several boxes turned at different angles, not a curved panorama.

> [!quote] As reported — 2026-12-10 (user:edwin)
> how do we handle 4 point and fish-eye?

## Expected
A choice of curved guides: in four-point perspective, the horizontal lines curve between two points at the far left and right; in fish-eye, all lines bend around a circle.

## Actual
Only straight lines.

## Evidence
- The guide lines are `straightLine` geometries inserted with `insertElements` (`src/supernote.ts`). Circles and ellipses exist as geometry types, but they are whole shapes and cannot be cut at a panel's edge. Whether the SDK draws arcs, or one element made of many points, is not known yet.

## Straight pieces (Edwin, 2026-12-10)
Edwin: "can we mimic the 5 point perspective with straigh guides somehow?"
- In fish-eye (five-point) perspective, the lines through the centre point stay straight; every other guide is a curve that runs between two of the four points on the edge of the picture circle.
- A curve can be drawn as a chain of short straight lines, for example 16 pieces per curve. With 24 curves that is about 400 straight lines, against 48 lines today.
- The device drew 48 lines in one batch in 4.2 s, including saving and reloading the note. How the time grows with 400 lines is not measured. If one element can hold many points (a polyline), each curve is one element and the cost stays low. Both need a probe on the device.
- Four-point perspective can be drawn the same way.
- Probe results ([[TASK-0021-Probe-Curves-From-Straight-Pieces]], 2026-12-10): one `straightLine` element with 17 points draws as a smooth curve, so each curved guide is one element. Elements cost about 63 ms each, so 24 curves take about 4 s in all, the same as 24 straight lines today. Separate short pieces would be far slower (400 took 27 s). Curved guides are practical; cutting them at panel and template lines means cutting the point list, which the pixel walk in `cutSegment` can do piece by piece.

## Design (agreed with Edwin, 2026-12-10)
Edwin decided they want curved guides; they are built as [[FEAT-0003-Curved-Guides]], whose "Scope" holds the agreed design. On the bend: "add the bend option too, straight by default", so fish-eye spokes are straight unless "Spokes: Bent" is chosen. The conversation that led there:
Edwin, after testing v0.0.19: "That all works really well .. how can we enable the curved guides?"
- A new choice on the guides screen, "Lines: Straight / Curved". Straight is today's behaviour.
- Curved with one point: fish-eye (five-point). The point is the centre. Lines through it stay straight. Curves bend through four points on a circle around it: left, right, top and bottom. The circle fits the panel, or a large circle drawn with the circle tool sets its size and place.
- Curved with two points on a horizon: four-point perspective. The two points are the far left and far right of a 180-degree view. Level lines become arcs through both points; upright lines become arcs through a point above and a point below.
- Each curve is one many-point element (17 or more points); it is cut at panel and template lines point by point, like the straight guides.
- Edwin's answers (2026-12-10): "1. yes 2. curve them too" (the Curved choice; upright lines in four-point curve as well). On one point: "not sure how this would represent fish eye ... does this not just create circles around the point ??? Maybe better to show me." A picture of both views was made and shown (four-point in a wide panel, fish-eye in a wide panel, fish-eye as a whole circle): the fish-eye is a globe-like grid of arcs with straight spokes from the centre, not rings. Edwin then asked: "The straight lines going into the one point, should they not also be curved?" Answer given: no. A line heading straight away from the viewer lies in a plane through the lens's centre line, and every such plane shows as a straight line through the picture's centre, so those lines stay straight in a fish-eye. The same holds for the one level line and the one upright line through the centre. Edwin then shared a photo of a fish-eye sketch by Rembert Montaldo (`inbox/2026-12-10T13-17-00-screenshot.png`, kept out of the repo because it is someone else's artwork): "he seems to have it wron in that case, his lines through the point are also curved." In the sketch, one diagonal line through the centre is straight and several lines through or near the centre bend. Answer given: in a real fish-eye lens a line whose image passes through the centre is always straight; bent lines through the centre are an artist's choice for a stronger look, not what a lens does. Proposed: straight spokes by default. Waiting for Edwin to choose between that alone, or also an optional bend. Edwin later heard that bending the lines through the centre is Montaldo's own way of making the perspective more interesting, which fits the "Spokes: Bent" option as a style choice.
- Build as a feature of its own: curve maths with unit tests, many-point drawing and removal in `src/supernote.ts`, the screen choice, then a device check.

## Next Actions
- [x] Edwin decides whether this is wanted: yes, 2026-12-10.
- [x] Device probe for many-point lines: done, they work ([[TASK-0021-Probe-Curves-From-Straight-Pieces]]).
- [x] A feature of its own: [[FEAT-0003-Curved-Guides]].
- [x] Build it: [[TASK-0022-Curve-Maths-And-Cutting]], [[TASK-0023-Draw-Curves-And-Screen-Choices]], [[TASK-0024-Run-Curved-Guides-On-Device]]. Built and installed as 0.0.25 (change: [[CHG-20261210-Curved-Guides]]); Edwin said "it looks fantastic". The feature is done and [[TST-0004-Curved-Guides-On-Device]] passed on 2026-12-17, so this issue is fixed. Since build 1.1.8 the 4-point grid also has a "Floor grid" row ([[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]); that adds to the grid and changes nothing this issue waits on.
