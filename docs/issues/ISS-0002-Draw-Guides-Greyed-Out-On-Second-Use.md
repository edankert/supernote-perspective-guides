---
type: "[[issue]]"
id: ISS-0002
title: "The plugin's button is greyed out the second time, until another menu is opened"
status: triage
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11, on 1.0.7"]
reported_by: "user:edwin"
question: "Which menu shows the greyed-out button: the lasso menu's 'Draw guides', or the toolbar's Plugins menu ('Perspective')? Did it also happen on 1.0.0? Recommendation: once that is known, try clearing the lasso (setLassoBoxState(2)) before the screen closes, or re-enabling the button with setButtonState."
severity: medium
component: "index.js, App.tsx (closing the screen after a draw)"
parent: ""
related: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[TASK-0044-One-Page-Read-Per-Draw]]"]
tests: []
---

# The plugin's button is greyed out the second time, until another menu is opened

## Problem
After one draw, the plugin's button is greyed out when Edwin tries to use it again. It works again after Edwin opens another menu, such as Layers. It is not yet known which button this is, or whether 1.0.0 did the same.

> [!quote] As reported — 2026-12-11 (user:edwin)
> There is one other thing, trying to use the perspective guides the second time, they are disabled in the menu, I first need to select another option like layers before they are enabled again.

## Repro
1. Lasso marks and tap "Draw guides"; draw. The screen closes by itself after the draw.
2. Try to use the plugin again: the button is greyed out.
3. Open another menu, such as Layers: the button is enabled again.

## Expected
The button works again straight after a draw.

## Actual
The button stays greyed out until another menu is opened.

## Evidence
- Not yet seen over USB.
- The plugin library has `PluginManager.setButtonState(id, enabled)` and `getButtonState(id)`, so the device keeps an enabled state for each plugin button. `PluginCommAPI.setLassoBoxState(2)` removes the lasso completely. The plugin calls neither. After a draw it calls `closePluginView` with the lasso still on the page.

## Next Actions
- [ ] Ask Edwin which menu shows it, and whether 1.0.0 did the same.
- [ ] Reproduce over USB with screenshots, then try clearing the lasso before closing, or re-enabling the button.
