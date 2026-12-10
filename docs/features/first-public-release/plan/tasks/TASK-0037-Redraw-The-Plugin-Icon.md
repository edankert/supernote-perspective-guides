---
type: "[[task]]"
id: TASK-0037
title: "Redraw the plugin icon in the style of the Supernote's own icons"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"can we work on the icon a little bit more, it is not in line with some of our other icons.\""]
parent: "[[FEAT-0005-First-Public-Release]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0036-Publish-On-GitHub]]"]
related: ["[[TASK-0034-User-Guide-Licence-And-Version]]"]
tests: ["[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Redraw the plugin icon in the style of the Supernote's own icons

The plugin's icon shows in the Supernote's plugin list, on the toolbar's "Perspective" button and on the lasso's "Draw guides" button. The current icon is a rounded page frame filled with thin guide lines. Next to the official Sticker plugin's icon it looks busy, and its thin lines blur at toolbar size. The Supernote's own icons are a single bold outline shape with even, round-capped strokes and no frame.

## Definition of Done

- [x] Edwin picks one of the drafted icons (A: a fan of lines from a point on the horizon; B5: a box with guide lines to the horizon; C: a floor grid under the horizon), or asks for another. Edwin, 2026-12-10: "B5, go ahead". The drafts are 48 × 48 SVGs with a 3-unit stroke and round caps, black on transparent.
- [x] `assets/icon.svg` holds the chosen design, and `assets/icon.png`, `icon@2x.png` and `icon@3x.png` are rendered from it (48, 96 and 144 px). Rendered with rsvg-convert, built into 0.0.31.
- [x] The README's top picture or title uses the same icon where it shows one. The README title now shows `assets/icon.svg`.
- [x] On the device, the plugin list, the toolbar button and the lasso button show the new icon, and it reads clearly at toolbar size. Seen 2026-12-10 on 0.0.31: the "Draw guides" item in the lasso menu shows the box icon, the same size and weight as the Supernote's own menu icons (docs/images/lasso-draw-guides.png). Seen 2026-12-10 on 1.0.0: the toolbar's Plugins menu shows "Perspective" with the box icon, as clear as the Sticker plugin's icon beside it. The plugin list and the plugin's own page show it too.

## Notes

- The file picker under "Select Plugin Package" shows a page with an "!" for the `.snplg` file. That is the Supernote's own picture for a file type it has no thumbnail for, not the plugin's icon, and a plugin cannot change it (seen 2026-12-10).

## Outcome

Handoff 2026-12-10: 0.0.31 with the B5 icon is built and copied to the device. Next: Edwin installs it and checks the icon in the plugin list, on the toolbar and on the lasso button.
