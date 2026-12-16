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
consequences: ["Perspective Guides needs its tag before it can draw wider guides (FEAT-0010)", "Perspective Guides draws its horizon at 400 with Thick lines; 400 is not a shared width", "Figure Guides already conforms", "Tone Fill's Size row stays outside the standard; its sizes are reviewed separately", "Every plugin repository holds an identical copy of the standard, kept the same by its version line"]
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
Option 1. The standard below is the full text. Every plugin repository holds an identical copy of it (Edwin, 2026-12-16); this ADR is Perspective Guides' copy.

### The standard
Standard version: 1 (2026-12-16)

Every drawing plugin that lets the user set how wide its lines are has:
- a row named **Line width**;
- the choices **Thin**, **Medium** and **Thick**, in that order;
- drawn at pen widths **100**, **200** and **300**;
- starting on **Thin**;
- the one-line description **"How wide the guides are drawn. Thin stays out of the way of the drawing."**, with "guides" replaced by the plugin's own word for its lines where that reads better.

The three widths are the standard. A plugin may draw one line wider than Thick for emphasis, outside the row, when its own decision says so. Perspective Guides does: its horizon is one step wider than the lines, so with Thick lines it is drawn at 400 (Edwin, 2026-12-16, [[FEAT-0010-Line-Width]] open question 1). 400 is that plugin's horizon only and is not a shared width. Figure Guides' contour strokes stay inside the three widths (`contourWidth` caps them at Thick).

A plugin must not use the pen width to recognise its own lines once it offers this row, because a user can draw at the same widths. It uses the shared tag in `userData` (Layer Tools REF-0001, "How to tag what a Supernote plugin draws").

A row that sets line width together with something else, such as Tone Fill's Size row (width and spacing), is not a Line width row and is outside this standard. Lines such a plugin draws apart from that row, such as outlines, use the three widths.

### How the copies are kept the same
- Each copy starts with the line "Standard version: N (date)". Copies with the same version hold the same text under "The standard".
- A change to the standard is made in every repository that holds a copy (Perspective Guides, Figure Guides, Tone Fill and Layer Tools today) in the same session, and the version number goes up by one in all of them.
- A copy with a lower version is out of date, and the session that finds it brings it up to the newest copy.
- A plugin's own exceptions, such as Perspective Guides' 400 horizon, sit outside "The standard", in that plugin's own decision text.

## Alternatives
- Each plugin keeps its own names and widths (option 2).
- Four widths including 400 (option 3).
- Widths in page pixels rather than pen units: the SDK takes pen units, and the pixel ratio is measured, not documented.

## Consequences
- **Perspective Guides** (this repository): [[FEAT-0010-Line-Width]] adds the row. It needs [[TASK-0073-Guide-Lines-Carry-A-Tag]] first, because today the plugin knows its own lines by width. Its horizon goes one step past Thick, to 400, with Thick lines; no other plugin needs to offer 400.
- **Figure Guides**: already conforms. Follow-up in a session in that repository: add an identical copy of "The standard" (version 1) as its own decision, and keep `WIDTH_CHOICES` and `ROW_DESCRIPTIONS.width` as they are. Its contour strokes are already capped at Thick (`contourWidth`).
- **Tone Fill**: its Size row stays as it is, outside the standard, because it sets line width and spacing together (Edwin, 2026-12-16). Outlines it draws use the three widths. Edwin added "We might need more sizes though ... review and suggest"; Tone Fill's sizes are being reviewed separately, in that repository. Follow-up in a session in that repository: add an identical copy of "The standard" (version 1) as its own decision.
  - Edwin, 2026-12-16, on cockpit card 22bfb9bd16c0, chose to add both "Very coarse" and "Very fine" to Tone Fill's Size row, and asked: "Would it make sense to redefine 1px line to very fine?" Edwin agreed the scale on cockpit card 208bb537687b (2026-12-16, "Fine becomes 1.5 px"): Very fine (lines 1 px, dots 7 px apart), Fine (lines 1.5 px, dots 10 px), Medium (2 px, 16 px), Coarse (4 px, 24 px), Very coarse (8 px, 36 px). Only Fine's line width changes, so a saved tone on Medium or Coarse looks as before. Whether the Supernote draws a 1.5 px line (pen width about 144) visibly between 1 and 2 px is not known. The work belongs in the Tone Fill repo.
- **Layer Tools**: draws nothing, so it has no row. Follow-up in a session in that repository: add an identical copy of "The standard" (version 1) as its own decision, so every plugin repository holds one.
- A future drawing plugin starts from the newest copy, and joins the list of repositories that hold one.

## Acceptance
- [x] **Where the text lives:** a full, identical copy in every plugin repository (Edwin, 2026-12-16). This ADR is Perspective Guides' copy; the other three are follow-ups in those repositories.
- [x] **Tone Fill's Size row:** outside the standard (Edwin, 2026-12-16). Its sizes are reviewed separately.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> 2 questions
> → Accept:
> 1. Where should the shared line-width standard for all drawing plugins (Thin 100, Medium 200, Thick 300, starting on Thin, as Figure Guides has) be kept? → Copy in each repo: The full text in every plugin repo; each copy must be kept the same.
> 2. Should Tone Fill's "Size" row follow the line-width standard? → No, keep Size: Recommended. Size sets line width and spacing together, so it is not a pure line-width row. Outlines it draws use the three widths. — We might need more sizes though ... review and suggest.
