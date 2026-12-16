---
type: "[[adr]]"
id: ADR-0001
title: "Line widths shared by the drawing plugins: Thin 100, Medium 200, Thick 300"
status: proposed
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
decision: "Every drawing plugin that lets the user set how wide its lines are has a row named Line width with Thin, Medium and Thick, drawn at pen widths 100, 200 and 300, starting on Thin, with the description 'How wide the guides are drawn. Thin stays out of the way of the drawing.'"
context: "Edwin asked for a line thickness choice in Perspective Guides and for it to be standardised across the plugins. Figure Guides already has such a row; Perspective Guides draws at 100 with a 200 horizon; Tone Fill's Size row mixes width and spacing; Layer Tools draws no lines."
alternatives: ["Each plugin keeps its own names and widths", "Four widths including 400", "Widths in page pixels rather than pen units"]
consequences: ["Perspective Guides needs its tag before it can draw wider guides (FEAT-0010)", "Perspective Guides draws its horizon at 400 with Thick lines; 400 is not a shared width", "Figure Guides already conforms", "Tone Fill's Size row stays outside the standard unless Edwin decides otherwise", "The standard's text should also live beside the shared tag guide in Layer Tools"]
supersedes: ""
superseded: ""
amends: ""
related: ["[[FEAT-0010-Line-Width]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
---

# Line widths shared by the drawing plugins: Thin 100, Medium 200, Thick 300

## Context
Edwin asked on 2026-12-16 for the thickness of the guide lines to be a choice, and for it to be "standardised across the plugins". Edwin's drawing plugins for the Supernote today set widths in three different ways:

| Plugin | What it offers today | Pen widths |
| --- | --- | --- |
| Figure Guides | A "Line width" row: Thin, Medium, Thick, starting on Thin. Description: "How wide the guides are drawn. Thin stays out of the way of the drawing." | 100, 200, 300 (`PEN_WIDTH_THIN`, `PEN_WIDTH_MEDIUM`, `PEN_WIDTH_THICK` in `src/plan.ts`) |
| Perspective Guides | No row. Guides at the thinnest pen; the horizon one step wider when "Horizon" is Thick | 100, horizon 200 |
| Tone Fill | No line-width row. "Size" (Fine, Medium, Coarse) sets the line width and the spacing together | about 1, 2 and 4 pixels: 100, 192, 384 |
| Layer Tools | Draws no lines; moves and removes other plugins' lines | none |

The pen width is the number the SDK takes in `penWidth`. The Supernote refuses a width under 100. On the device, 96 units draw about one page pixel (`PEN_UNITS_PER_PX`, measured 2026-12-11), so 100, 200 and 300 draw about 1, 2 and 3 pixels.

## Options
1. **Adopt Figure Guides' row as the standard.** Row "Line width"; Thin 100, Medium 200, Thick 300; starts on Thin; its description. Costs Perspective Guides one row and the tag work; costs Figure Guides nothing.
2. **Each plugin keeps its own.** Costs nothing now; a user who moves between plugins sees different names and widths for the same thing.
3. **A wider scale with four steps (100, 200, 300, 400).** Matches Tone Fill's Coarse more closely; one more button on a screen that is already full, and no plugin asks for it.

## Decision
Option 1. Every drawing plugin that lets the user set how wide its lines are has:
- a row named **Line width**;
- the choices **Thin**, **Medium** and **Thick**, in that order;
- drawn at pen widths **100**, **200** and **300**;
- starting on **Thin**;
- the one-line description **"How wide the guides are drawn. Thin stays out of the way of the drawing."**, with "guides" replaced by the plugin's own word for its lines where that reads better.

The three widths are the standard. A plugin may draw one line wider than Thick for emphasis, outside the row, when its own decision says so. Perspective Guides does: its horizon is one step wider than the lines, so with Thick lines it is drawn at 400 (Edwin, 2026-12-16, [[FEAT-0010-Line-Width]] open question 1). 400 is that plugin's horizon only and is not a shared width. Figure Guides' contour strokes stay inside the three widths (`contourWidth` caps them at Thick).

A plugin must not use the pen width to recognise its own lines once it offers this row, because a user can draw at the same widths. It uses the shared tag in `userData` (Layer Tools REF-0001, "How to tag what a Supernote plugin draws").

## Alternatives
- Each plugin keeps its own names and widths (option 2).
- Four widths including 400 (option 3).
- Widths in page pixels rather than pen units: the SDK takes pen units, and the pixel ratio is measured, not documented.

## Consequences
- **Perspective Guides** (this repository): [[FEAT-0010-Line-Width]] adds the row. It needs [[TASK-0073-Guide-Lines-Carry-A-Tag]] first, because today the plugin knows its own lines by width. Its horizon goes one step past Thick, to 400, with Thick lines; no other plugin needs to offer 400.
- **Figure Guides**: already conforms. Follow-up in that repository: record the standard as its own decision pointing here (or to the shared reference note), and keep `WIDTH_CHOICES` and `ROW_DESCRIPTIONS.width` as they are. Its contour strokes are already capped at Thick (`contourWidth`).
- **Tone Fill**: its Size row is not a line-width row, because it sets spacing as well. Follow-up in that repository: Edwin decides whether Size stays outside the standard (recommended), is mapped to 100, 200 and 300, or a separate Line width row is added ([[FEAT-0010-Line-Width]], open question 3). Either way, Tone Fill's own outlines, where it draws them, use these widths.
- **Layer Tools**: draws nothing, so it has no row. Follow-up in that repository: if Edwin chooses to keep the standard there, add a reference note beside REF-0001 that copies this decision's list, and link it from each plugin's ADR ([[FEAT-0010-Line-Width]], open question 2).
- A future drawing plugin starts from this list.

## Acceptance
- [ ] **Where the text lives:** decided (this ADR, a Layer Tools reference note, or a copy in each repository).
- [ ] **Tone Fill's Size row:** inside or outside the standard. Say which.
