---
type: "[[task]]"
id: TASK-0024
title: "Run the curved guides check on a Supernote"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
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
- [ ] Every step of [[TST-0004-Curved-Guides-On-Device]] has been run on the device, with the version, the date and the draw times written under its Evidence. Settled by every step of [[TST-0004-Curved-Guides-On-Device]], with its "Timings", in the run of 2026-12-17.
- [ ] Each "Expect" line either held, or has a follow-up task or issue. Settled after the 2026-12-17 run, from the Evidence of [[TST-0004-Curved-Guides-On-Device]].
- [x] Edwin has seen a fish-eye grid and a four-point grid and said whether they look right. Evidence: 2026-12-10, version 0.0.25: "I have tried it, it looks fantastic." See the Evidence table in [[TST-0004-Curved-Guides-On-Device]].

## Notes
- Run in part on 2026-12-10 (0.0.25). Steps 2, 3, 6 and 8 and the four-cross message are not yet seen; the list is under Evidence in [[TST-0004-Curved-Guides-On-Device]].
- The draw report on the screen gives the time for each draw; 24 curves should take about 5 s or less ([[RISK-0002-Line-Insert-Speed]]).

## Next Actions

Handoff (2026-12-10): Edwin tried 0.0.25 and said "I have tried it, it looks fantastic." The screenshot a local picture (not kept) shows Probe page 2 drawn correctly. Still to run on the device (TST-0004): bent spokes, a drawn large circle, curves stopping at template box lines, the draw times, the four-cross message, both "Two points" settings, and the page 4 boxes on 0.0.25. Edwin has been given this list. Edwin then said "yes, commit it": committed as 5da574e on branch curved-guides (not pushed; inbox/ and .cockpit/ left out). Then 4db3a5a ignores inbox/. Later, at Edwin's remark about boxes, "Two points: Both ends" was offered for two box points too (TASK-0027), installed as 0.0.26, not yet committed; Edwin was asked whether to commit it. The device checks above should now be run on 0.0.26. Edwin then asked for a redesign of the guides screen (form layout, line-count widget, all colours, nicer Lines choice, Two points wording, a "Don't stop" option, choosing or naming the layer, notes without layers, removing the "No panel" and "only the first time" texts, closing after drawing, Draw button width). A 12-point proposal was sent; waiting for Edwin's go-ahead before writing the notes and building it. and the probe clean-up (TASK-0021) is still waiting on Edwin.
