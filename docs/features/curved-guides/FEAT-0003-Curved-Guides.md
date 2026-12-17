---
type: "[[feature]]"
id: FEAT-0003
title: "Curved guides for four-point and fish-eye perspective"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-17
source: ["Edwin, 2026-12-09: \"And how do we handle fish eye?\"", "Edwin, 2026-12-10: \"how do we handle 4 point and fish-eye?\"", "Edwin, 2026-12-10, on the proposed design: \"1. yes 2. curve them too\", and on bending the spokes: \"add the bend option too, straight by default\"", "Edwin, 2026-12-12, on build 1.1.10: \"Also the curved spokes seem to be a little all over the place, some spokes curve one way and others another way.\"", "Edwin, 2026-12-12: \"Can we have the option between A and B?\"", "Edwin, 2026-12-12, on build 1.1.10: \"The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting\"", "Edwin, 2026-12-12, cockpit card c115b0319f96: \"Yes, same rule\""]
goal: "The guides screen can draw curved guides: fish-eye (five-point) guides around one point, and four-point guides between two points on a horizon."
requirements: []
tasks: ["[[TASK-0022-Curve-Maths-And-Cutting]]", "[[TASK-0023-Draw-Curves-And-Screen-Choices]]", "[[TASK-0024-Run-Curved-Guides-On-Device]]", "[[TASK-0025-Curved-Guides-From-A-Box]]", "[[TASK-0026-Curve-Strength-Setting]]", "[[TASK-0027-Curves-Meet-At-The-Marks]]", "[[TASK-0028-Fish-Eye-Fills-The-Panel]]", "[[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]]", "[[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]]"]
fixes: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ["independent-reviewer (claude-opus-5-5, fresh context, reviewer 1)", "independent-reviewer (claude-opus-5-5, fresh context, reviewer 2)", "independent-reviewer (claude-opus-5-5, fresh context, round 2)"]
review_date: 2026-12-17
review_verdict: approved
review_round: 2
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[TASK-0021-Probe-Curves-From-Straight-Pieces]]", "[[TASK-0018-Vertical-Lines-On-Off]]", "[[TASK-0020-Always-A-Horizon-Line]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# Curved guides for four-point and fish-eye perspective

## Goal
The guides screen can draw curved guides as well as straight ones. With one marked point it draws a fish-eye (five-point) grid around that point; with two points on a horizon it draws a four-point grid between them. Edwin asked for it in [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]] and agreed the design below on 2026-12-10.

## Scope
In scope:
- **A "Lines" choice on the guides screen:** "Straight" (the default, today's guides) or "Curved". The screen remembers it for as long as the plugin runs, like "Stop at" and "Vertical lines" in `App.tsx`.
- **Fish-eye, Curved with one point.** The point is the centre of a circle. By default the circle is centred on the point with a radius of half the panel's width (the panel is the rectangle the guides fill). A large circle drawn with the circle tool sets the centre and radius instead; "large" means a radius over `SMALL_CIRCLE_RADIUS` (200 px) in `src/marks.ts`, which today ignores such circles. The guides are: straight spokes from the centre, as many as the line count setting; one family of arcs through the circle's left and right points; and one family through its top and bottom points. The member of each family that passes through the centre is a straight line.
- **A "Spokes" choice, shown only for fish-eye:** "Straight" (the default) or "Bent". Built first (0.0.25) as an arc that bowed toward the nearest 45 degree diagonal (about 8% of the radius times |sin(4 × angle)|), which made neighbours curve toward each other. Since build 1.1.12 every bent spoke in a quarter curves the same way, and a "Bend" row picks the direction; see "Build 1.1.12" below, which holds. This is an artist's look, as in a Rembert Montaldo sketch Edwin shared, not what a real lens does.
- **Four-point, Curved with two level points.** The two points are the far left and far right of the view. A circle is centred between them with a radius of half their distance. The top and bottom points sit on the line through the middle that is perpendicular to the line between the two points, at that radius, so a tilted horizon tilts the whole grid. The guides are: one family of arcs through the left and right points, and one family through the top and bottom points (Edwin: upright lines "curve them too"). The horizon stays a straight dark grey line, as [[TASK-0020-Always-A-Horizon-Line]] draws it.
- **Any other number of points with Curved:** the screen says that curved guides need one point (fish-eye) or two points on a horizon (four-point). "Draw" stays disabled until Straight is chosen or the marks change.
- **The "Vertical lines" choice** from [[TASK-0018-Vertical-Lines-On-Off]] is hidden while Curved is chosen. The top-and-bottom arcs take the place of vertical lines.
- **One element per curve.** Each curve is drawn as one `straightLine` element holding many points; 33 points per curve is enough. The device probe in [[TASK-0021-Probe-Curves-From-Straight-Pieces]] showed that a 17-point element draws as a smooth curve, and that `insertElements` costs about 63 ms per element plus about 1.1 s per draw, so 24 curves take about 4 s.
- **Cutting.** Curves stop at the panel and at template lines, the same way straight guides do. The plugin keeps the parts of each curve inside the region that holds the marks, splits a curve where it meets a blocked cell or leaves the region, and drops pieces shorter than about 20 px. Each remaining piece is its own element.
- **Redrawing.** Old guides inside the panel are removed before drawing, as today. `elementsInsideRects` in `src/plan.ts` counts a many-point element as inside only when every one of its points is inside.

Out of scope:
- Lens-accurate fish-eye projection. The bent spokes are a drawing style, not optics.
- Curved guides from the toolbar "Perspective" button. That button keeps drawing its straight one-point fan.
- Curved guides from four or more points. (Three points, and a box, were out of scope in the agreed design; Edwin then asked for them, and [[TASK-0025-Curved-Guides-From-A-Box]] built them. The first acceptance line holds.)

## Assumptions
These readings are not in the agreed design. Each is the one the design most directly supports; the implementer builds them unless Edwin says otherwise.
- **How arcs are placed.** Every arc is the circle through three points: its two end points and a middle point on the line that runs through the centre at right angles to the line joining the end points. The middle points are spaced evenly along that line. For fish-eye they run from the centre out to the circle, and no arc goes outside the circle. For four-point they run from the centre out to the panel's edges, so arcs that bow further than the circle fill the panel above and below it.
- **How many arcs.** The line count setting gives the number of spokes. Each arc family gets half the line count, rounded up to an odd number, so that one member passes through the centre.
- **Where fish-eye guides stop.** Spokes, straight or bent, and arcs all stop at the circle. Nothing is drawn outside the circle. With the default circle (radius half the panel's width) the circle already spans the panel's width, so this matters mainly for a smaller circle drawn by hand, which then gives the classic round fish-eye picture.
- **Which two points count as four-point.** Both points must be level points. A level point is one that `isVerticalPoint` in `src/guides.ts` does not call vertical. Two points where one is vertical get the "curved guides need" message.
- **The fish-eye horizon.** The straight level line through the centre is the horizon and is drawn in dark grey, as [[TASK-0020-Always-A-Horizon-Line]] does for every guide set. The straight upright line through the centre is drawn in the chosen shade.
- **A large circle alone.** A large circle alone is enough for fish-eye: its centre is the centre point and its radius the circle's, with "Lines: Curved". With "Lines: Straight" it gives no vanishing point, as today. Decided by the agent on 2026-12-10 as the reading closest to "a large circle drawn with the circle tool sets its size and place"; Edwin can change it after trying it.
- **A large circle with two points.** The circle only applies to fish-eye. With two points it is ignored, as today.

## Acceptance
- With "Lines: Curved" and three points, or two points from a box, the guides are three curved families through the box's vanishing points, worked out as in [[TASK-0025-Curved-Guides-From-A-Box]]. Edwin, 2026-12-10: "the box is only there to get the guide lines."
- With "Lines: Straight" the guides screen draws exactly what it draws today, for every number of points.
- With "Lines: Curved" and one point, the guides are straight spokes from the point and two families of arcs inside a circle centred on the point. With no circle drawn, the circle reaches the panel corner farthest from the point, so the guides fill the panel ([[TASK-0028-Fish-Eye-Fills-The-Panel]]; the agreed design said half the panel's width).
- With "Lines: Curved", one point and a large circle (radius over 200 px) in the selection, the circle's centre and radius set the fish-eye circle.
- With "Lines: Curved" and two crosses (Type: 2-point) or a box, the curves from each of the two points on the horizon leave the point at the straight fan's angles (build 1.1.13): closer together near the horizon, none within 1.2 degrees of it, the two sides of the upright mirroring each other. The curves from the third point stay evenly spread.
- "Spokes: Bent" bends the spokes by `BEND_MAX_TURN × sin(2ψ) × t²` (build 1.1.12): the spokes along the horizon and the upright stay straight, every other spoke in a quarter turns the same way, and "Bend" chooses upright or horizon. The "Spokes" choice shows only for fish-eye.
- With "Lines: Curved", two level points not from a box and "Type: 4-point", the guides are arcs through both points and arcs through the top and bottom points, with a straight dark grey horizon through the two points. With "Type: 2-point", the default, the two points are drawn as from a box (the first line above). ("Type" is the row that was "Two points"; "4-point" was "Both ends" and "2-point" was "Two directions".)
- With "Lines: Curved" and marks that give none of the cases above, the screen says "Curved guides need one point (fish-eye), two points on a horizon, or three points (a box or crosses). Choose Lines: Straight, or change the marks." (`CURVED_NEEDS_MESSAGE`), and "Draw" is disabled.
- "Vertical lines" is hidden while "Lines: Curved" is chosen.
- Curved guides stop at the panel and at template lines; pieces shorter than about 20 px are not drawn.
- Drawing curved guides again in the same panel replaces the old guides there, and leaves guides in other panels alone.
- 24 curves draw in about 5 s or less on the device.

## What shipped (0.0.25)
Where the built feature differs from the Scope above, the built version is the one that holds:
- **One point:** with no circle drawn, the fish-eye circle reaches the panel corner farthest from the point, so the guides fill the panel ([[TASK-0028-Fish-Eye-Fills-The-Panel]]). A drawn large circle still sets the size, and the guides stop at it.
- **Three points, or two points from a box:** drawn as three families of circle arcs that meet exactly at the marks, in a stereographic picture fitted to the marks ([[TASK-0025-Curved-Guides-From-A-Box]], [[TASK-0027-Curves-Meet-At-The-Marks]]). The box is only a way to find the directions, so the guides need not follow its edges. Since build 1.1.13 the curves from the two level points sit closer together near the horizon (next section but one). A fit that cannot be found shows "These three points cannot be the corners of a square box".
- **Two points not from a box:** a "Two points" choice, "Two directions" (default, like a box with two points) or "Both ends" (the four-point grid in Scope). It shows only for Curved with two such points.
- **Why:** an earlier equidistant picture met the curves inside the marks and drew nothing for a blunt triangle of crosses; Edwin was "not sure" about 0.0.23. A "Curve strength" choice ([[TASK-0026-Curve-Strength-Setting]]) was built and then dropped, because pinning the curves to the marks leaves nothing for it to set.
- **Bent spokes** of 0.0.25 turned gradually toward the nearer diagonal (up to about 14 degrees at the circle) instead of arcing through the centre, which bunched them there. Build 1.1.12 replaced that rule (next section).

## Build 1.1.12: the "Bend" row ([[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]])
With "Spokes: Bent", neighbouring spokes used to curve toward each other, because each turned toward its nearest diagonal. Edwin, on build 1.1.10: "Also the curved spokes seem to be a little all over the place, some spokes curve one way and others another way." He was shown pictures of two choices, A (toward the upright line) and B (toward the horizon), and answered: "Can we have the option between A and B?" He also said: "You can say in the guides page that bent lines are not what a real lens can handle."
- **The rule.** Every bent spoke in a quarter turns the same way, by `BEND_MAX_TURN × sin(2ψ) × t²`, ψ being the spoke's angle from the (tilted) horizon and t its share of the radius. The turn is largest, about 14 degrees at the circle, halfway between the horizon and the upright.
- **A new "Bend" row** shows right below "Spokes" while Lines is Curved, the marks give one point and Spokes is Bent. Its choices were built as "To upright" (the start value) and "To horizon"; the choice is kept while the plugin runs. TASK-0069 renamed "To upright" to "To vertical" ([[CHG-20261212-Row-Texts-Reworded-And-Vertical-Throughout]]); `BEND_CHOICES` in `src/plan.ts` holds the labels. Its text: "Bent spokes curve toward the upright line or toward the horizon."
- **The "Spokes" text** now reads "A real lens keeps these lines straight. Bent curves them, for effect only." The README has the same wording and a Bend bullet.
- **Seen so far.** A rendering from the built code matches the pictures Edwin saw. Edwin has not tried build 1.1.12 on the device, and nobody has seen whether ten rows fit the screen with "Bend" showing; [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] (step 19) asks.

## Build 1.1.13: curves from two points or a box closer together near the horizon ([[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]])
Curves from two points or a box used to leave each point on the horizon at even angles. Edwin, on build 1.1.10: "The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting". On cockpit card c115b0319f96 he answered "Yes, same rule", so the card is answered and built.
- **The rule.** Each of the two points on the horizon sends its curves out at the straight fan's angles from the horizon, mirrored about the upright, with none within 1.2 degrees of the horizon. `horizonQuarterAngles` in `src/perspective.ts` holds the formula for the straight fan and these curves; `boxCurveAngles` in `src/guides.ts` gives the angles. The third point's curves stay evenly spread. The fish-eye guides, the 4-point grid and the straight guides are unchanged.
- **The number of curves** stays about the same (18 where there were 19, at 20 per direction). I read his answer as being about where the curves sit, so I did not raise the number to one and a half times, as the straight fan's is. He can ask for more after seeing it.
- **Seen so far.** A rendering from the built code shows a tight bundle of curves along the horizon from both points. Edwin has not tried build 1.1.13 on the device; [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] (step 20) asks. [[CHG-20261212-Two-Point-And-Box-Curves-Closer-Near-The-Horizon]] is the change note.

## Review

Round 1, 2026-12-17: two independent reviewers, each in a fresh context, on packet review-packet-FEAT-0003-r1. The packet's diff held TASK-0067 and TASK-0068; the older parts of the feature were judged from the note, the tests and the device results. Combined verdict: **changes-requested**, for three acceptance lines that no longer said what the code does. The code was not changed; the lines were rewritten (above), and this goes to round 2.

| # | Criterion | Combined verdict | Evidence |
|---|---|---|---|
| 1 | Three points, or two from a box: three curved families | holds (reviewer 2) | `curvedGuides` sends three points to `boxGuides`. The out-of-scope list said the opposite; it is corrected |
| 2 | "Lines: Straight" draws as before | holds for the fan angles (both) | `fanDirections` now calls `horizonQuarterAngles`; breaking its 1.2 degree rule failed 27 of 629 tests |
| 3 | One point: circle of radius half the panel's width | **refuted (both)** | `src/guides.ts` uses the farthest panel corner (TASK-0028). The line now says so |
| 4 | A large circle sets the fish-eye circle | holds from the code (reviewer 2) | `options.circle` is used first; `SMALL_CIRCLE_RADIUS = 200` |
| 5 | Two points or a box: curves at the straight fan's angles, mirrored, none within 1.2 degrees; third point evenly spread | holds (both) | Breaking the mirror failed 2 tests; going back to even angles failed 3; the 1.2 degree rule failed 27 |
| 6 | Bent spokes: the sin(2ψ) rule, axes straight, one way per quarter, Bend chooses, Spokes only for fish-eye | holds (both) | Making the bend one-way failed 4 tests; `showSpokes: fishEye`, `showBend: fishEye && spokes === 'bent'` |
| 7 | Two level points: the four-point grid | **refuted as worded (reviewer 2)** | Only with "Two points: Both ends"; the default draws as from a box. The line now says so |
| 8 | Any other number of points: message, Draw disabled | **refuted (reviewer 2)** | Three points draw, and the message names three points. The line now quotes `CURVED_NEEDS_MESSAGE` |
| 9 | "Vertical lines" hidden for Curved | holds (both) | Every curved branch of `guidesScreenState` gives `showVerticals: false` |
| 10 | Curves stop at the panel and template lines; short pieces dropped | holds on the device | TST-0004 step 13 passed on 1.2.0 (curves stayed inside box 2). `MIN_PIECE_PX = 20` |
| 11 | Redrawing replaces guides in that panel only | holds (reviewer 2) | Counting a curve as inside when only some points are failed 4 tests |
| 12 | 24 curves in about 5 s | not checked by either reviewer | Added to Verification: 53 curves in 4,974 ms on the device today |
| T1 | TST-0001 fails when the behaviour breaks | holds (both) | Every break above failed tests. Weak spot: one drawn-angle test compares with `boxCurveAngles` itself |
| T2 | TST-0004 fails when the behaviour breaks | holds; both reviewers' refutation was mistaken | They read "To upright" in the packet's older diff. TASK-0069 renamed the label: `src/plan.ts` line 385 is `{value: 'upright', label: 'To vertical'}`, as TST-0004 says. TST-0004's `tasks:` list now also names TASK-0067 and TASK-0068 |

Round 2, 2026-12-17: one independent reviewer, fresh context, on packet review-packet-FEAT-0003-r2 (since f5beae1). Verdict: **changes-requested**, on one line.
- Criterion 3 (one point, the circle): **fixed**. The line matches `curvedGuides`, which uses the farthest panel corner.
- Criterion 8 (the message, Draw disabled): **fixed**. The quote matches `CURVED_NEEDS_MESSAGE` word for word.
- T2 (TST-0004 and "To vertical"): the author's answer is right. `src/plan.ts` line 385 has `label: 'To vertical'`.
- Criterion 7 (two level points): **not fixed**. The behaviour was right, but the line named the old choices "Two points: Both ends" and "Two directions"; the screen says "Type: 4-point" and "Type: 2-point". The author agrees, so there is no disagreement to adjudicate. The line was reworded after round 2. The code did not change in either round. Whether this closes the review is Edwin's decision.

Outcome, 2026-12-17: Edwin approved on cockpit card ecdc38c10fbb ("Mark both done"), with no further reviewer runs. Both review rounds found wording in the acceptance lines, not defects in the code, and each finding was fixed. The `review_verdict` is his approval.

Other observations, not changed:
- An odd number of curves per direction gives one more curve than asked. The screen cannot ask for one: the line count moves in steps of 4 and `BOX_CURVES_PER_DIRECTION` caps it.
- No curve now leaves a horizon point at exactly 90 degrees. This follows the straight fan's rule, which Edwin asked the curves to share ("Yes, same rule").
- The `fishEyeGuides` comment has a leftover "With `rect`, the" fragment (cosmetic).
- `ROW_DESCRIPTIONS.lines` says Curved bends "like a wide-angle lens", next to the Spokes text "A real lens keeps these lines straight". This is wording for Edwin, not a defect.

What was independent: fresh contexts, separate sessions, no sight of the author's reasoning. What was not: the model, which is the author's.

## Verification
- Unit tests: [[TST-0001-Geometry-Unit-Tests]]. `npm test` 199 passed, 0 failed; `npx tsc --noEmit` and eslint clean (2026-12-10).
- On the device, 2026-12-10, 0.0.25: Edwin tried it and said "I have tried it, it looks fantastic." Page 2 shows all four panels drawn, each family meeting at its marks. Bent spokes, a drawn large circle, cutting at template lines, the draw time and the four-cross message have not been seen; [[TST-0004-Curved-Guides-On-Device]] lists them. The feature stays `doing` until they are.
- Full run, 2026-12-17: `npm test` 14 suites, 629 tests passed, 0 failed.
- On the device, 2026-12-17, release test of 1.2.0 (REL-0003): [[TST-0004-Curved-Guides-On-Device]] passes. Its one hand step, 13, passed at 15:16: curved guides stayed inside box 2 of the template, 60 lines. Its other steps are covered by computer tests. The result is in `docs/releases/ledgers/WORKING-supernote.json`.
- Draw time on the device, 2026-12-17 15:30 (1.2.0, "Lines: Curved", TST-0005 step 21): 53 curved guides went in with one `insertElements` call in 4,974 ms (`PGTIME draw: insertElements 53 4974 ms` in `adb logcat`). At about the same cost per element, 24 curves take well under 5 s, so the last acceptance line holds.

## Risks
- [[RISK-0002-Line-Insert-Speed]]: cutting splits curves into more pieces, and each piece costs about 63 ms. A fish-eye grid of 24 spokes and two families of 13 arcs is about 50 elements, roughly 4.3 s before cutting.
- The risk scan found nothing else: no new dependency, setting outside the screen, artifact path or licence exposure.

## Links
- Plan: `docs/features/curved-guides/plan/PLAN.md`
- Issue: [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]
- Tasks: [[TASK-0022-Curve-Maths-And-Cutting]], [[TASK-0023-Draw-Curves-And-Screen-Choices]], [[TASK-0024-Run-Curved-Guides-On-Device]]
- Tests: [[TST-0001-Geometry-Unit-Tests]], [[TST-0004-Curved-Guides-On-Device]]
- Code: `src/guides.ts`, `src/plan.ts`, `src/pixels.ts`, `src/marks.ts`, `src/supernote.ts`, `App.tsx`

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> Mark FEAT-0003 and FEAT-0004 done after two review rounds?
> → Accept — option 1: Mark both done. Recorded in full in [[FEAT-0004-Guides-Screen-Redesign]] under "Decision record" (card ecdc38c10fbb).
