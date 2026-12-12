---
type: "[[change]]"
id: CHG-20261212-Old-Guides-Row
title: "An Old guides row: keep the guides already in a panel when drawing again"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"currently the panel gets cleaned/erased before the new guide lines are added, can we have an option to not erase the panel, this would allow for interesting perspective guides to be created in the same panel/screen? Review and suggest\"", "Edwin, 2026-12-12, cockpit card f4704cc39a7c: New row \"Old guides\"; Keep stays chosen while the plugin runs"]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0064-Old-Guides-Row-Replace-Or-Keep]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# An Old guides row: keep the guides already in a panel when drawing again

## Summary
The guides screen and the fan screen have a new row "Old guides" with two choices, Replace and Keep. Replace is the start value and works as before: the plugin removes its old guides from the panel before it draws. With Keep nothing is removed, so a second set of guides is added to the first in the same panel. Build 1.1.9 (versionCode 68) holds it and is copied to `MyStyle` on the Supernote. Nothing has run on the device: Edwin has not tried it. The device run is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

## Impact
- No screen changed as a separate surface note: this project has no SUR-* notes. The row shows in notes with layers: on the guides screen right after the Layer row, and on the fan screen as its last row. It does not show for a PDF (nothing is removed there) or for a note without layers. The choice is kept while the plugin runs, like "Floor grid".
- With Keep the plugin deletes nothing and no longer clears the fan screen's "Guides" layer. The progress bar leaves out the "Removing the old guides" step. A new layer is still made when the chosen one does not exist.
- After a draw with Keep, the guides screen stays open instead of closing itself. It says, for example, "Done. Kept 57 old guides in this panel. Close this screen to see the lines." It says "No old guides in this panel." when there were none, and "Kept the old guides in this panel." when the page was not read for the panel. The fan screen says "Done. Kept the old guides on this layer. Close this screen to see the lines." Staying open is the implementer's choice, so that the line can be read. Edwin has not ruled on it.
- With Replace every draw, message and closing behaves as in build 1.1.8.
- What a draw does with old guides is decided in one tested function, `oldGuidesAction` in `src/plan.ts`, and `drawSegments` in `src/supernote.ts` follows it. `npm test`: 499 passed. The Keep path of `drawSegments` itself is checked only through that function, not on the device.
- The Layer row's description and the README no longer say that drawing again always replaces the old guides. The README has an "Old guides" bullet.
- Limits told to Edwin before he chose: sets on one layer cannot be told apart, because the plugin knows its guides only by their pen, so Replace removes every set in the panel at once. Drawing the same marks twice with Keep doubles the lines and makes the page heavier ([[RISK-0002-Line-Insert-Speed]]). A set that should be redrawn alone goes on its own layer.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: not-applicable
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin tries the row on the device (TASK-0056): a second set with Keep, a draw with Replace, and the fan screen with Keep.
- [ ] Edwin rules on the screen staying open after a Keep draw.
