---
type: "[[task]]"
id: TASK-0002
title: "Plugin icon"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
parent: "[[FEAT-0001-One-Point-Prototype]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: []
---

# Plugin icon

## Definition of Done
- [x] The toolbar button and the plugin list show a perspective icon instead of the template's placeholder.
- [x] The icon reads clearly in black and white on e-ink.
- [x] The cockpit shows the same icon for this project.

## Steps
- [x] Draw the icon as SVG: a horizon line and lines converging on a vanishing point.
- [x] Render it to `assets/icon.png` (48 px) with `@2x` and `@3x` copies for the toolbar, and point `PluginConfig.json` `iconPath` at `assets/icon@3x.png` for the plugin list.
- [x] Draw a colour tile of the same picture at `.cockpit/icon.svg`.

## Notes
The picture is a page with a horizon and guide lines converging on a vanishing point. The toolbar version is black on transparent for e-ink; its source is `assets/icon.svg`. Re-render with `rsvg-convert -w 48 assets/icon.svg -o assets/icon.png` (and 96 and 144 for `@2x`/`@3x`).
