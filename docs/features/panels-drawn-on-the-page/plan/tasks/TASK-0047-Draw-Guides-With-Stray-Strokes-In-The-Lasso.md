---
type: "[[task]]"
id: TASK-0047
title: "Draw guides is enabled when the lasso also catches handwriting"
status: doing
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: \"It is the extra selection on the left, all good, although it might be good to enable it if it sees 2 straight lines and not care about the other stray lines?\""]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]]", "[[TASK-0045-Draw-Guides-Button-Stays-Enabled]]"]
tests: []
---

# Draw guides is enabled when the lasso also catches handwriting

On a busy page, a lasso around the marks often catches a stray sketch stroke too. The device then greys out "Draw guides", because the button was registered for selections of shapes only (`editDataTypes: [5]`). The plugin already reads only the straight lines and shapes in the lasso (`getLassoGeometries`), and it already ignores its own guides. So handwriting caught in the lasso can simply be allowed.

## Definition of Done
- [x] `index.js` registers Draw guides for handwriting and shapes (`editDataTypes: [0, 5]`).
- [ ] On the device, a lasso holding the marks and a stray sketch stroke shows Draw guides enabled, and the guides come from the marks alone.
- [ ] A lasso of handwriting only also shows the button. The screen then says the selection holds no marks; that is acceptable.

## Steps
- [x] Change the registration; remove the PGLASSO diagnostic from ISS-0002, which is no longer needed.
- [ ] Build, install; Edwin checks.

## Notes
The numbers come from the plugin library's own comment: 0 handwritten strokes, 1 title, 2 image, 3 text, 4 link, 5 geometric shapes (`node_modules/sn-plugin-lib/src/bean/PluginButton.ts`). The button is registered when the plugin starts, so the change takes effect after installing the new build.

Built as 1.0.17 and installed in MyStyle. The `setLassoBoxState(2)` call from TASK-0045 is removed too. It always failed with code 904, delayed the close by about 2 s, and fixed nothing. 270 tests pass; tsc and eslint are clean. Handoff: Edwin installs 1.0.17, lassoes the marks with a stray stroke, and checks that Draw guides is enabled and the guides come from the marks.
