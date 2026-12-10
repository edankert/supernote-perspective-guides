---
type: "[[plan]]"
title: "Curved guides plan"
status: active
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"1. yes 2. curve them too\"", "Edwin, 2026-12-10: \"add the bend option too, straight by default\""]
implements: ["[[FEAT-0003-Curved-Guides]]"]
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]", "[[TASK-0021-Probe-Curves-From-Straight-Pieces]]"]
---

# Curved guides plan

## Delivery sequence
1. Work out the curves and cut them, as pure maths with unit tests and no device ([[TASK-0022-Curve-Maths-And-Cutting]]). This covers the fish-eye and four-point curve families, bent spokes, cutting many-point lines at the region and template lines, and the screen's choice logic: which choices show, and when "Draw" is disabled.
2. Draw and remove many-point elements on the device, and add the "Lines" and "Spokes" choices to the guides screen ([[TASK-0023-Draw-Curves-And-Screen-Choices]]). This changes `src/supernote.ts` and `App.tsx`, and reads large circles in `src/marks.ts`.
3. Run [[TST-0004-Curved-Guides-On-Device]] on the Supernote with Edwin ([[TASK-0024-Run-Curved-Guides-On-Device]]).

## Dependencies
- **Hard:** step 2 needs step 1; step 3 needs step 2.
- **Soft:** the probe code from [[TASK-0021-Probe-Curves-From-Straight-Pieces]] is still in `App.tsx`, `index.js` and `src/probe.ts`, waiting for Edwin to reopen the probe screen so the agent can press "4 Clean up". Removing it before step 2 avoids editing `App.tsx` around code that is about to go. Step 3 should run on a build without the probe button.
- **Soft:** [[FEAT-0002-Two-And-Three-Point]] is still `doing`. Its horizon rule ([[TASK-0020-Always-A-Horizon-Line]]) and "Vertical lines" choice ([[TASK-0018-Vertical-Lines-On-Off]]) are used here as they stand.

## Open questions
- Should fish-eye guides stop at the circle, or carry on to the panel's edges? The plan stops them at the circle (FEAT-0003, "Assumptions").
- Should a large circle alone, with no other mark, be enough for fish-eye? The plan says no until Edwin answers: with no point, the marks give no vanishing point and the screen shows today's message.
