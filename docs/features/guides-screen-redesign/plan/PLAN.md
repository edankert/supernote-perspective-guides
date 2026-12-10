---
type: "[[plan]]"
title: "Guides screen redesign plan"
status: active
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
implements: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
related: ["[[FEAT-0003-Curved-Guides]]", "[[TASK-0011-Guides-On-Own-Layer]]"]
---

# Guides screen redesign plan

## Delivery sequence
1. Rebuild the guides screen as a form and change its controls ([[TASK-0029-Form-Layout-And-Controls]]). This covers proposal items 1 to 7 and 10 to 12: the label column, the Draw button's width, the line-count stepper, black as a colour, the two picture buttons for "Lines", the "Type" row, "Don't stop", the removed "No panel" sentence, the shorter template message, and closing after a successful draw. It changes `App.tsx`, `src/plan.ts`, `src/supernote.ts` (the no-stop path), `src/marks.ts` (black as a guide colour) and adds two PNG files under `assets/`.
2. Add the layer row and refuse notes without layers ([[TASK-0030-Choose-Or-Name-The-Layer]]). This covers items 8 and 9. It changes `drawSegments` in `src/supernote.ts` to take the chosen layer, and replaces the whole-layer clear with removing only the plugin's guides in the area drawn. The choice of layer and the "can this page be drawn on" rule go in `src/plan.ts` with unit tests.
3. Build with `npm run build:plugin`, install, and run [[TST-0005-Redesigned-Guides-Screen-On-Device]] with Edwin ([[TASK-0031-Run-Redesigned-Screen-On-Device]]). The first thing to check is what `getLayers` answers for a note without layers, since step 2 guesses it.

## Dependencies
- **Hard:** step 3 needs steps 1 and 2.
- **Soft:** steps 1 and 2 both edit `App.tsx`; doing step 1 first avoids laying out the new layer row twice.
- **Soft:** commit [[FEAT-0003-Curved-Guides]]'s uncommitted 0.0.26 changes before step 1, so the redesign is a separate commit. The probe code from [[TASK-0021-Probe-Curves-From-Straight-Pieces]] is still in `App.tsx`; it can stay, but the device check is easier on a build without the probe button.

## Open questions
- Black guides and the user's black lines look the same to the plugin ([[FEAT-0004-Guides-Screen-Redesign]], open question 1).
- Closing after a draw hides the draw time that [[TST-0004-Curved-Guides-On-Device]] still needs (open question 2).
- Whether PDF documents are refused or keep drawing on their current layer (open question 3).
