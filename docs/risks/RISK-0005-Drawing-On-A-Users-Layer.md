---
type: "[[risk]]"
id: RISK-0005
title: "Drawing on a layer the user picks may remove the user's own lines, or fail"
status: open
owner: user:edwin
created: 2026-12-10
updated: 2026-12-12
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
likelihood: medium
impact: high
mitigation: ["[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[TASK-0031-Run-Redesigned-Screen-On-Device]]", "[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]"]
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[RISK-0003-New-SDK-Calls]]", "[[TASK-0011-Guides-On-Own-Layer]]"]
---

# Drawing on a layer the user picks may remove the user's own lines, or fail

## Description
Until now the plugin drew only on its own "Guides" layer, so clearing old guides could not touch the user's drawing. [[FEAT-0004-Guides-Screen-Redesign]] lets the user pick any layer, or type a name for a new one. Three things can go wrong:
- **The user's lines are deleted.** Before drawing again, the plugin removes its old guides. It recognises them only by pen: the thinnest technical pen (width 100) in a guide colour (`isPluginGuide` in `src/marks.ts`). A user's own line drawn with that pen and colour on the same layer, inside the area drawn, would be removed too. Adding black to the guide colours makes this much more likely, because black is the colour most people draw in. If the whole-layer clear (`clearLayerElements`) were kept for a draw with no panel, it would delete everything on the user's layer.
- **Guides pile up on a layer.** Since [[TASK-0064-Old-Guides-Row-Replace-Or-Keep]] (build 1.1.9) the "Old guides" row can be set to Keep, and then nothing is removed before a draw, so every set stays on the chosen layer. Sets cannot be told apart, so a later draw with Replace removes all of them in the panel. The plugin's guides still stay recognised only by pen, and Keep removes nothing, so it adds no risk to the user's own lines.
- **A new layer cannot be made.** A Supernote page holds only a few layers. `insertLayer` on a full page has never been tried, nor a name the user typed (very long, empty, or already used).
- **The screen no longer warns about thin black lines.** A lassoed line in the thinnest pen in black or either grey is still skipped as a mark, and "Replace" still removes such lines only on the guides layer. Build 1.1.9 and 1.1.10 showed a warning on the "Line colour" row while black was chosen; build 1.1.14 ([[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]]) removes it, so the README sentence under "Line colour" is the only notice. Edwin chose this on 2026-12-12: "Why is the Line colour black text there, is this not assured by allowing to select the layers and by allowing the user to select the layer of their guides?", "The current functionality sounds to me like it is correct?", and on cockpit card 82977d401376 "Just remove the text".
- **Wider guides cannot be told apart by pen.** [[FEAT-0010-Line-Width]] lets guides be drawn at every Supernote pen size from 0.1 to 2.0 (192 to 2304 units), and at 0.075 (144). A user draws at those widths too, so the pen rule cannot be widened to them. New guides are known by their `pg1` tag ([[TASK-0073-Guide-Lines-Carry-A-Tag]]); only untagged lines at 100 or 200 in a guide colour keep the old rule. Replace removes the tagged lines first, whatever their width, and the untagged lines in the old guide pen (100 or 200) second. If a tag were lost (for example by a lasso move, not yet tried), Replace would leave a wide guide behind rather than delete a user's line.
- **The name field does not work.** A React Native `TextInput` inside the plugin screen, and the device's on-screen keyboard for it, have never been tried.

## Mitigation
- Never clear a whole layer the user chose. Remove only lines that `isPluginGuide` accepts, inside the area being drawn, with unit tests that keep a user stroke on the same layer ([[TASK-0030-Choose-Or-Name-The-Layer]]).
- Decide with Edwin how black guides are told apart from black marks ([[FEAT-0004-Guides-Screen-Redesign]], open question 1).
- If `insertLayer` fails, draw nothing and keep the screen open with the reason.
- Try the name field, a full page and the pen widths on the device ([[TASK-0031-Run-Redesigned-Screen-On-Device]]).

## Triggers
- A user's stroke disappears from a layer after the plugin drew on it.
- `insertLayer` fails, or the new layer has a different name from the one typed.
- The keyboard does not appear when the name field is tapped.
