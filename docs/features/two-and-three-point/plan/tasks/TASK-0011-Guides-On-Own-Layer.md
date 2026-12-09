---
type: "[[task]]"
id: TASK-0011
title: "Draw the guides on a layer of their own, as fast as the device allows"
status: backlog
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "M"
due: ""
depends: ["[[TASK-0007-Device-Probe-Shapes-And-Layers]]", "[[TASK-0010-Draw-Guides-Lasso-Button]]"]
blocks: []
related: ["[[RISK-0002-Line-Insert-Speed]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Draw the guides on a layer of their own, as fast as the device allows

## Definition of Done
- [ ] Guides go onto a layer named "Guides", created if the page has none. The user can hide it or delete it in the device's layer panel, which removes every guide at once.
- [ ] If [[TASK-0007-Device-Probe-Shapes-And-Layers]] showed `insertElements` is faster than one `insertGeometry` per line, guides are inserted in one batch; otherwise they stay one call per line. The report says which was used.
- [ ] If the probe showed that layers cannot be created or targeted from a plugin, this task records that, drops the layer bullet, and says so in [[FEAT-0002-Two-And-Three-Point]]'s Acceptance before it closes.
- [ ] `npm test` and `npx tsc --noEmit` pass, and the rebuilt package is on the device.

## Notes
Undo removes one line per tap, and 48 lines take about 17 seconds ([[TST-0002-Fan-Draws-On-Device]]). A layer of its own is what makes a set of guides removable in one step. The exact calls depend on the probe; do not build this before it reports.
