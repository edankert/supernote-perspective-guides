---
type: "[[task]]"
id: TASK-0064
title: "\"Old guides\" row: replace them or keep them when drawing again"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"currently the panel gets cleaned/erased before the new guide lines are added, can we have an option to not erase the panel, this would allow for interesting perspective guides to be created in the same panel/screen? Review and suggest\"", "Edwin, 2026-12-12, cockpit card f4704cc39a7c: New row \"Old guides\"; Keep stays chosen while the plugin runs"]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[TASK-0011-Guides-On-Own-Layer]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[RISK-0002-Line-Insert-Speed]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# "Old guides" row: replace them or keep them when drawing again

Today the plugin removes its old guides from a panel before it draws new ones. After this task a row "Old guides" lets Edwin choose Keep, so a second set of guides is added to the first in the same panel.

> [!quote] Edwin, 2026-12-12
> currently the panel gets cleaned/erased before the new guide lines are added, can we have an option to not erase the panel, this would allow for interesting perspective guides to be created in the same panel/screen? Review and suggest

## What Edwin decided (cockpit card f4704cc39a7c, 2026-12-12)
- **A new row "Old guides"** with Replace (as today, the start value) and Keep. With Keep the new guides are added on the same layer and nothing is removed. A later draw with Replace removes every set in that panel at once.
- **Keep stays chosen while the plugin runs**, as "Floor grid" does. The line after a draw says the old guides were kept, so a forgotten Keep shows.

## What happens today
`drawSegments` in `src/supernote.ts` draws on the layer chosen in the Layer row. When the page already has that layer:
- **Guides screen** (the lasso button): the plugin's own guides inside the panel on that layer are deleted first (`guideElementsToRemove` in `src/plan.ts`). The user's lines stay. Guides on other layers stay.
- **Fan screen** (the toolbar button): the whole "Guides" layer is cleared with `clearLayerElements`.
- **A PDF** has no layers; nothing is removed there.

## What changes
- **The row.** Name "Old guides", choices "Replace" and "Keep", start value Replace. It shows in notes, on the guides screen right after the Layer row and on the fan screen as its last row. It does not show for a PDF (nothing is removed there) or for a note without layers. The choice is kept while the plugin runs, the way the "Panel edges" and "Floor grid" choices are.
- **Drawing with Keep.** Nothing is deleted and the layer is not cleared, on either screen. The "Removing the old guides" step does not run, and the progress bar does not count it.
- **The line after a draw.** With Keep it says the old guides were kept. When the page's elements were already read for the panel (`extra.listed`), it gives the number: "Kept 57 old guides in this panel." or "No old guides in this panel." No extra page read is made only to count.
- **One decision, tested.** A pure function in `src/plan.ts` says what a draw does with old guides (clear the layer, remove in the panel, keep, or make the layer), and `drawSegments` follows it. That function is unit-tested, since device calls are not.
- **Texts.** A description under the new row says: Replace removes the plugin's old guides in the same area on the layer first; Keep adds the new guides to them, to combine guides from several sets of marks; a later draw with Replace removes all of them at once; a set that should be redrawn alone goes on its own layer. The Layer row's description and the README (the sentence under "How to use it" and the Layer bullet) no longer say that drawing again always replaces; the README gets an "Old guides" bullet.

## What stays the same
- With Replace every draw behaves exactly as in build 1.1.8.
- Old guides never stop new guides at a panel edge and never count as marks; the code already skips them (`pageStrokeKind`, `markCentre`).

## Limits, told to Edwin before he chose
- Sets on one layer cannot be told apart: the plugin knows its guides only by their pen. Replace removes all sets in the panel.
- Drawing the same marks twice with Keep doubles the lines. The page gets heavier ([[RISK-0002-Line-Insert-Speed]]).

## Impact and risks
- The rule "old guides are removed first so they never pile up" ([[TASK-0011-Guides-On-Own-Layer]], [[TASK-0030-Choose-Or-Name-The-Layer]]) still holds for the start value. Keep is the user's explicit choice to let them pile up.
- Risk scan: no new dependency, setting file, path, long-running step or credential. Keep makes one device call fewer.

## Definition of Done
- [x] The row shows in notes on both screens and not for a PDF or a note without layers; it starts on Replace and the choice is kept while the plugin runs (tests for the rows and the description).
- [x] The decision function is tested: Replace gives today's behaviour for both screens; Keep removes nothing and clears nothing; a new layer is still made.
- [x] The line after a draw with Keep says the old guides were kept, with the number when it is known.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: build 1.1.9 (versionCode 68); the md5 of the package on the device is `43d0292f2485a74f622af69d2bf8b5ab`, the same as the build's.
- [x] The README, [[FEAT-0004-Guides-Screen-Redesign]] and a change note say what the build now does; [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] lists the row as one more thing for Edwin to try. Evidence: the README was changed with the code; FEAT-0004 has "What build 1.1.9 does", [[CHG-20261212-Old-Guides-Row]] is the change note, and TASK-0056 has a "Decided" bullet with the steps to try.

## Outcome
- The "Old guides" row (Replace, Keep) shows on the guides screen right after the Layer row and on the fan screen as its last row, in a note with layers only. It starts on Replace, and the choice is kept in a module-level variable while the plugin runs, like "Floor grid".
- `oldGuidesAction` in `src/plan.ts` decides what a draw does with old guides (make the layer, keep, remove in the panel, clear the layer), and `drawSegments` follows it. With Keep no device call removes anything and the progress bar leaves out the removing step (`drawShare`, new `withRemove` argument).
- After a draw with Keep the guides screen stays open instead of closing, so the line is seen: "Done. Kept 57 old guides in this panel. Close this screen to see the lines." (or "No old guides in this panel.", or "Kept the old guides in this panel." when the page was not read for the panel). The fan screen says "Done. Kept the old guides on this layer. Close this screen to see the lines." With Replace every message and the closing are as in build 1.1.8.
- The Layer row's description and the README no longer say that drawing again always replaces; the README has an "Old guides" bullet and a sentence in the toolbar section.
- `npm test`: 499 tests pass, 0 fail. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing. Built as 1.1.9 (versionCode 68) and copied to `MyStyle` on the Supernote. Nothing has run on the device: Edwin has not tried it, and the Keep path of `drawSegments` is checked only through the unit-tested `oldGuidesAction`. The screen staying open after a Keep draw is the implementer's choice, so that the line can be read; Edwin has not ruled on it.
