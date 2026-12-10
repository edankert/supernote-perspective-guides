---
type: "[[change]]"
id: CHG-20261210-Curved-Guides
title: "The guides screen can draw curved guides"
status: merged
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"how do we handle 4 point and fish-eye?\"", "Edwin, 2026-12-10, trying 0.0.25: \"I have tried it, it looks fantastic.\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
features: ["[[FEAT-0003-Curved-Guides]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TST-0004-Curved-Guides-On-Device]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# The guides screen can draw curved guides

## Summary
On the guides screen, choosing "Lines: Curved" now draws curved guides instead of straight ones, so fish-eye and wide-angle views can be drawn. Each curve is one many-point line, cut at panel edges and template lines like the straight guides. It is installed on the device as version 0.0.25.

## Impact
- No screen changed as a separate surface note: this project has no SUR-* notes yet. On the device, the guides screen gained a "Lines" choice (Straight by default, or Curved), a "Spokes" choice (Straight or Bent, shown only for one point) and a "Two points" choice (Two directions or Both ends, shown only for two points that are not from a box). "Vertical lines" is hidden while Curved is chosen.

What Curved draws, by the number of marks:
- One point: fish-eye. Spokes run from the point and two families of arcs cross them. The circle reaches the panel corner farthest from the point, so the guides fill the panel. A circle drawn with the circle tool, with a radius over 200 px, sets the size and place instead.
- Two points, or three points: circle-arc families that meet exactly at the marks. A box gives its directions, and so do crosses. A horizon line is dark grey.
- Two points with "Both ends": the four-point grid, with arcs through both points and arcs above and below.
- Any other number: the screen says curved guides need one point, two points on a horizon, or three points, and "Draw" is disabled.

Contract changes:
- `readMarks` in `src/marks.ts` now returns a large circle beside the points instead of dropping it.
- `src/supernote.ts` inserts a list of points as one `straightLine` element in the guide pen, so `isPluginGuide` still finds it for removal.
- Straight guides are unchanged.
- Builds still go through `npm run build:plugin`.

## Documentation Coverage (All Types Considered)
- features: new
- requirements: not-applicable
- tasks: new
- issues: updated
- tests: new
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin checks the steps of [[TST-0004-Curved-Guides-On-Device]] not yet seen: bent spokes, a drawn large circle, cutting at template lines, draw time (about 6 s for 60 curves, [[RISK-0002-Line-Insert-Speed]]), and the four-cross message.
- [ ] The probe clean-up is still open in [[TASK-0021-Probe-Curves-From-Straight-Pieces]].
- Risk scan: no new dependency, setting outside the screen, artifact path or licence exposure. Draw time is the existing [[RISK-0002-Line-Insert-Speed]]; a box draws about 60 elements and its time has not been measured on the device.
