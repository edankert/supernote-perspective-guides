---
type: "[[feature]]"
id: FEAT-0014
title: "Several fish-eyes in one drawing, as in Rembert Montaldo's \"infinite fisheye loop\" (later)"
status: backlog
phase: "[[PHASE-999-Parking-Lot]]"
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, sharing the transcript of Rembert Montaldo's YouTube video \"How to Draw an Infinite Fisheye perspective\": \"suggest how to create a perspective using multiple fisheyes ... review this and suggest if and how we can do this with the current tools already and or how we could update the perspective guides to allow for this\"", "Edwin, 2026-12-17, cockpit card 4419541cfe7d: \"Backlog feature\""]
goal: "One draw gives several connected fish-eye balls: from a row of crosses on a horizon, one ball between each pair of neighbouring crosses."
requirements: []
tasks: []
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0003-Curved-Guides]]", "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
---

# Several fish-eyes in one drawing, as in Rembert Montaldo's "infinite fisheye loop" (later)

Rembert Montaldo draws a fish-eye picture as a chain of balls, so a long or cramped space can be drawn in one picture. The plugin draws one fish-eye or one four-point grid per draw. This feature would draw the whole chain at once. Edwin filed it for the backlog on 2026-12-17; nothing is built until he picks it up, and 1.3.0 stays the four fixes of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]].

## Findings

**What the video draws** (Rembert Montaldo, "How to Draw an Infinite Fisheye perspective", YouTube; Edwin pasted the transcript on 2026-12-17):
- A horizon a little above the middle with a row of dots on it ("our line dot dot dot dot dot").
- Between each pair of neighbouring dots a ball: arcs through both dots ("the contours of a ball"), and arcs through its top and bottom. The balls should "ideally be all the same, the same size".
- Neighbouring balls share a dot, so their curves run into one another: "these ones skip towards the other point. So this one doesn't go to this one. This one goes to the other one."
- Balls may also overlap or sit inside one another ("a ball within a ball within a ball") and be stacked up and down ("you can keep stacking them and they get foreshortened").
- It is drawn by eye: "it doesn't have to be mathematically accurate". The artist chooses which ball a shape follows ("you can choose which circle you want to lean on").

**Each ball is a grid the plugin already draws.** A ball between two dots is the four-point grid ("Lines: Curved", "Type: 4-point", `fourPointGuides` in `src/guides.ts`). A ball around one point inside a drawn large circle is the fish-eye (`fishEyeGuides`), which stops at the circle.

**A workaround with 1.2.0, not tried on the tablet.**
1. Draw the horizon and the crosses on it, about evenly spaced.
2. Draw a square frame a little wider than the gap between the first two crosses, centred between them. The four-point grid bows its arcs out to the frame's edges, so the frame holds one ball.
3. Lasso the two crosses and the frame. Choose "Lines: Curved", "Type: 4-point" and "Old guides: Keep", and tap "Draw".
4. Repeat for each next pair, still with "Keep".
- Balls within balls: lasso one cross and a large circle (radius over 200 px), "Lines: Curved", "Keep". Repeat with other circles.
- Limits: each ball is its own draw of about 5 s. No ball's curves are cut where another ball lies. Three crosses in a row are read as a box today, and four or more give the "Curved guides need…" sentence, so the chain is built a pair at a time. "Replace" in a frame removes every set in it, so the whole chain is drawn with "Keep". Whether points lying close to the frame's edge are still read inside the frame is not checked.

**Three ways to build it, cheapest first.**
1. **A row of crosses gives the whole chain in one draw.** Three or more crosses roughly on one line, with "Lines: Curved", give one ball between each pair of neighbours. Each ball is `fourPointGuides` kept inside its own circle (or square). Today three points go to the box fit (`boxGuides`), and four or more give the message, so a rule is needed to tell a row from a box.
2. **Several large circles in one lasso, each its own fish-eye.** Today only the largest circle counts (`src/marks.ts`, rule 5). A later step could cut an older ball's curves inside a newer one.
3. **Balls stacked up and down**, a grid of balls: the rule of idea 1 on the upright line too. Built on idea 1.

## Open questions
These are for Edwin when he picks the feature up.
1. **Try the workaround first?** One tablet session would show whether a frame holds each ball and how the chain looks. Recommendation: yes, before any design.
2. **How to tell a row from a box.** Three crosses in a row could be a box seen at an angle. Recommendation: crosses within a few degrees of one straight line are a row; anything else stays a box.
3. **Inside the circle or inside the square?** The video's balls bulge past the circle ("more force on the outside"). Recommendation: the square around each circle, as the workaround draws it.
4. **Equal sizes.** Should the plugin even out the spacing of the crosses, or keep the spacing as drawn? Recommendation: as drawn.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> Multiple fish-eyes (Rembert Montaldo's "infinite fisheye loop"): should I record it as a feature, and when? My suggestion: a row of crosses on a horizon draws one ball between each pair in one draw, with several large circles as a later step.
> → Accept — option 1: Backlog feature: Recommended. File a feature note in the backlog now, with the workaround and the three ideas as findings. Nothing built until you pick it; 1.3.0 stays the four fixes.

The cockpit wrote this answer into TASK-0092 (the snapshot's focus task when the card was filed); it was moved here, where it belongs.
