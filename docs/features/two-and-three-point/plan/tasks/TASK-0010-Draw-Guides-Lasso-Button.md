---
type: "[[task]]"
id: TASK-0010
title: 'Add a "Draw guides" lasso button that draws from the selected marks'
status: backlog
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "M"
due: ""
depends: ["[[TASK-0006-Vanishing-Points-From-Marks]]", "[[TASK-0007-Device-Probe-Shapes-And-Layers]]", "[[TASK-0009-Guide-Sets-For-Two-And-Three-Points]]"]
blocks: ["[[TASK-0011-Guides-On-Own-Layer]]"]
related: []
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Add a "Draw guides" lasso button that draws from the selected marks

## Definition of Done
- [ ] A new lasso-toolbar button, "Draw guides", appears when the selection holds shapes. "Inspect shapes" stays.
- [ ] Tapping it reads the lasso, works out the points and panel ([[TASK-0006-Vanishing-Points-From-Marks]]), and opens the plugin screen showing what it found: for example "2 vanishing points, panel 800 × 600 px" or the error sentence.
- [ ] The screen keeps the line-count and grey choices from the prototype and a "Draw" button. Drawing uses the panel if there is one, otherwise the page.
- [ ] The report (inserted, failed, total time, slowest line) still shows after drawing.
- [ ] The toolbar "Perspective" button still draws the prototype's fixed fan, so [[TST-0002-Fan-Draws-On-Device]] still holds.
- [ ] `npm test` and `npx tsc --noEmit` pass, and the rebuilt package is on the device.

## Notes
Device calls go in `src/supernote.ts`, the screen in `App.tsx`, the button in `index.js` with a new id in `src/buttons.ts`. Whether a second lasso button shows at all comes from [[TASK-0007-Device-Probe-Shapes-And-Layers]]. If it does not, "Inspect shapes" becomes "Draw guides" and the raw JSON moves behind a small link on its screen.

This task draws on the current layer, as the prototype does. Drawing on a layer of its own is [[TASK-0011-Guides-On-Own-Layer]].
