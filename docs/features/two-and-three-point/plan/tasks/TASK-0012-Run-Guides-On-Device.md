---
type: "[[task]]"
id: TASK-0012
title: "Run the guide check on a Supernote and record the results"
status: backlog
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-17
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: ["[[TASK-0011-Guides-On-Own-Layer]]"]
blocks: []
related: ["[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]"]
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Run the guide check on a Supernote and record the results

## Definition of Done
- [ ] Every step of [[TST-0003-Guides-From-Marks-On-Device]] is settled, and its Evidence section holds what Edwin saw and the draw time of step 2. Settled by two things together. The computer tests that TST-0003 names under "Where each step is checked" settle its steps on the computer; they are in [[TST-0012-Screen-Tests-With-The-SDK-Mocked]] and [[TST-0013-Draws-Against-An-In-Memory-Note]] and run in CI. Edwin's run of lines 1 to 8 and 19 to 22 of [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] settles the ten steps with a tablet part (2 to 8, 10, 15 and 19).
- [ ] Anything that failed is fixed under [[FEAT-0002-Two-And-Three-Point]] or recorded as an open question in it. Settled after the 2026-12-17 run, from the Evidence of [[TST-0003-Guides-From-Marks-On-Device]].

## Notes
Move [[TST-0003-Guides-From-Marks-On-Device]] from `draft` to `active` when the package with [[TASK-0011-Guides-On-Own-Layer]] is on the device.
