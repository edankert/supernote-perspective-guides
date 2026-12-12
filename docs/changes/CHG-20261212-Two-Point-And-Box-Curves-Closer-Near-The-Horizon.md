---
type: "[[change]]"
id: CHG-20261212-Two-Point-And-Box-Curves-Closer-Near-The-Horizon
title: "Curved guides from two points or a box: curves closer together near the horizon"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, on build 1.1.10: \"The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting\"", "Edwin, 2026-12-12, cockpit card c115b0319f96: \"Yes, same rule\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0003-Curved-Guides]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]]", "[[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# Curved guides from two points or a box: curves closer together near the horizon

## Summary
With "Lines: Curved" and two crosses (Type: 2-point) or a box, the curves from each of the two points on the horizon now sit closer together near the horizon, as the straight fan's lines do. Before, they left each point at even angles. Edwin asked on build 1.1.10: "The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting". On cockpit card c115b0319f96 he answered "Yes, same rule". Build 1.1.13 (versionCode 72, md5 `4981df0282faf806b4787bf6b33d6cd5`) holds it and is copied to `MyStyle`; Edwin has not tried it on the device. Built under [[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]]; `npm test`: 10 suites, 537 passed.

## Impact
- Each of the two points on the horizon sends its curves out at the straight fan's angles from the horizon: 1.4, 4.3, 8.9, 15.5, 24.2, 34.9, 47.8, 62.9 and 80.4 degrees at 20 curves, and 180 minus those on the other side of the upright. The two sides mirror each other, and no curve lies within 1.2 degrees of the horizon. `horizonQuarterAngles` in `src/perspective.ts` holds the formula for the straight fan and these curves; `boxCurveAngles` in `src/guides.ts` gives the angles.
- The curves from the third point (the upright direction) stay evenly spread. The horizon, the fish-eye guides, the 4-point grid and the straight guides are unchanged.
- The number of curves per direction stays about the same: 18 where there were 19, at 20 per direction. Edwin's answer was about where the curves sit, so I did not raise the number to one and a half times, as the straight fan's is. This is my reading; he can ask for more after seeing the build.
- Draw time ([[RISK-0002-Line-Insert-Speed]]): in a 1440 x 820 comic panel at 24 lines, two points inside the panel go from 52 to 50 pieces, two points outside the panel from 28 to 34 (6 more, about 0.4 s at 63 ms each), and a box from 54 to 52. No new dependency, file or setting.

## Why this needs a device run
A rendering from the built code (`/private/tmp/claude-502/s/821018871762/scratchpad/two-point-closer.png`) shows a tight bundle of curves along the horizon from both points, but Edwin has not seen it on the Supernote. The check is step 20 of [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], run under [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin tries Curved with two crosses and with a box on the device (step 20 of TST-0008) and says whether he wants more curves.
