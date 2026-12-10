---
type: "[[task]]"
id: TASK-0024
title: "Run the curved guides check on a Supernote"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"1. yes 2. curve them too\"", "Edwin, 2026-12-10: \"add the bend option too, straight by default\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "S"
due: ""
depends: ["[[TASK-0023-Draw-Curves-And-Screen-Choices]]"]
blocks: []
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
tests: ["[[TST-0004-Curved-Guides-On-Device]]"]
---

# Run the curved guides check on a Supernote

This task runs [[TST-0004-Curved-Guides-On-Device]] on Edwin's Supernote and records what it shows. It needs Edwin and the device.

## Definition of Done
- [ ] Every step of [[TST-0004-Curved-Guides-On-Device]] has been run on the device, with the version, the date and the draw times written under its Evidence.
- [ ] Each "Expect" line either held, or has a follow-up task or issue.
- [x] Edwin has seen a fish-eye grid and a four-point grid and said whether they look right. Evidence: 2026-12-10, version 0.0.25: "I have tried it, it looks fantastic." See the Evidence table in [[TST-0004-Curved-Guides-On-Device]].

## Notes
- Run in part on 2026-12-10 (0.0.25). Steps 2, 3, 6 and 8 and the four-cross message are not yet seen; the list is under Evidence in [[TST-0004-Curved-Guides-On-Device]].
- The draw report on the screen gives the time for each draw; 24 curves should take about 5 s or less ([[RISK-0002-Line-Insert-Speed]]).

## Next Actions

Handoff (2026-12-10): Edwin tried 0.0.25 and said "I have tried it, it looks fantastic." The screenshot `/private/tmp/claude-502/s/522775177244/scratchpad/final.png` shows Probe page 2 drawn correctly. Still to run on the device (TST-0004): bent spokes, a drawn large circle, curves stopping at template box lines, the draw times, the four-cross message, both "Two points" settings, and the page 4 boxes on 0.0.25. Edwin has been given this list. Also asked: whether to commit the work so far; and the probe clean-up (TASK-0021) is still waiting on Edwin.
