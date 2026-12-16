---
type: "[[adr]]"
id: ADR-0001
title: "Line widths shared by the drawing plugins: the Supernote pen sizes, plus 0.05 and 0.075"
status: proposed
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\"", "Edwin, 2026-12-16, in chat: \"In general I think we should introduce new pen sizes 0.05 and 0.075 instead and allow all the pen sizes to be specified for the guides line width.\""]
decision: "Every drawing plugin that lets the user set how wide its lines are offers the Supernote's pen sizes 0.1 to 2.0 plus two thinner sizes, 0.05 and 0.075, each drawn as wide as the pen of that size (measured pixels x 96 units), starting on 0.05. Standard version 2."
context: "Edwin asked for a line thickness choice in Perspective Guides and for it to be standardised across the plugins. Figure Guides already has such a row; Perspective Guides draws at 100 with a 200 horizon; Tone Fill's Size row mixes width and spacing; Layer Tools draws no lines."
alternatives: ["Thin, Medium and Thick at 100, 200 and 300 (standard version 1)", "Each plugin keeps its own names and widths", "Four widths including 400", "Pen units of 1150 x size"]
consequences: ["Perspective Guides needs its tag before it can draw wide guides (FEAT-0010)", "Perspective Guides' Thick horizon is the next size in the list; no extra width", "Figure Guides moves from Thin, Medium and Thick to the list", "Tone Fill keeps its Size row; its sizes can be named by these widths", "Every plugin repository holds an identical copy of the standard, kept the same by its version line"]
supersedes: ""
superseded: ""
amends: ""
related: ["[[FEAT-0010-Line-Width]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
---

# Line widths shared by the drawing plugins: the Supernote pen sizes, plus 0.05 and 0.075

## Context
Edwin asked on 2026-12-16 for the thickness of the guide lines to be a choice, and for it to be "standardised across the plugins". Edwin's drawing plugins for the Supernote today set widths in three different ways:

| Plugin | What it offers today | Pen widths |
| --- | --- | --- |
| Figure Guides | A "Line width" row: Thin, Medium, Thick, starting on Thin. Description: "How wide the guides are drawn. Thin stays out of the way of the drawing." | 100, 200, 300 (`PEN_WIDTH_THIN`, `PEN_WIDTH_MEDIUM`, `PEN_WIDTH_THICK` in `src/plan.ts`) |
| Perspective Guides | No row. Guides at the thinnest pen; the horizon one step wider when "Horizon" is Thick | 100, horizon 200 |
| Tone Fill | No line-width row. "Size" (Fine, Medium, Coarse) sets the line width and the spacing together | about 1, 2 and 4 pixels: 100, 192, 384 |
| Layer Tools | Draws no lines; moves and removes other plugins' lines | none |

The pen width is the number the SDK takes in `penWidth`. The Supernote refuses a width under 100. On the device, 96 units draw about one page pixel (`PEN_UNITS_PER_PX`, measured 2026-12-11), so 100, 200 and 300 draw about 1, 2 and 3 pixels.

Edwin then decided in chat on 2026-12-16: "In general I think we should introduce new pen sizes 0.05 and 0.075 instead and allow all the pen sizes to be specified for the guides line width." This replaces standard version 1 (Thin, Medium and Thick at 100, 200 and 300).

## Options
1. **Adopt Figure Guides' row as the standard.** Row "Line width"; Thin 100, Medium 200, Thick 300; starts on Thin. This was standard version 1; replaced on 2026-12-16.
2. **Each plugin keeps its own.** Costs nothing now; a user who moves between plugins sees different names and widths for the same thing.
3. **A wider scale with four steps (100, 200, 300, 400).** One more button, and still no link to the sizes the user knows from the pen menu.
4. **The Supernote's pen sizes, plus 0.05 and 0.075.** The user picks a guide width in the same numbers as the pen menu, and a guide at 0.5 is as wide as a pen line at 0.5. Fourteen choices need a list sub-page rather than a row of buttons.

## Decision
Option 4 (Edwin, 2026-12-16, in chat). The standard below is the full text. Every plugin repository holds an identical copy of it (Edwin, 2026-12-16); this ADR is Perspective Guides' copy.

### The standard
Standard version: 2 (2026-12-16)

Every drawing plugin that lets the user set how wide its lines are:
- has a row named **Line width**, which shows the chosen size and opens a list of the sizes, thinnest first;
- offers these sizes, labelled as the Supernote's pen menu labels them, with 0.05 and 0.075 added as the plugins' own sizes, thinner than any pen;
- draws each size at the pen units in the table: the measured width of the Supernote pen of that size in page pixels, times 96 units a pixel. 0.05 and 0.075 are about 1 and 1.5 px;
- starts on **0.05**.

| Size | Width on the page | Pen units |
|---|---|---|
| 0.05 | about 1 px | 100 |
| 0.075 | about 1.5 px | 144 |
| 0.1 | 2 px | 192 |
| 0.2 | 3 px | 288 |
| 0.3 | 4 px | 384 |
| 0.4 | 5 px | 480 |
| 0.5 | 6 px | 576 |
| 0.6 | 7 px | 672 |
| 0.7 | 9 px | 864 |
| 0.8 | 10 px | 960 |
| 0.9 | 11 px | 1056 |
| 1.0 | 12 px | 1152 |
| 1.5 | 18 px | 1728 |
| 2.0 | 24 px | 2304 |

The units come from the measured pixels, not from 1150 × size, because the thin pens are drawn wider than their number ("Measured" below). A plugin that draws one line wider than the others for emphasis uses the next size in the list, and the same size at 2.0.

A plugin must not use the pen width to recognise its own lines once it offers this row, because a user can draw at the same widths. It uses the shared tag in `userData` (Layer Tools REF-0001, "How to tag what a Supernote plugin draws").

A row that sets line width together with something else, such as Tone Fill's Size row (width and spacing), is not a Line width row and is outside this standard. Lines such a plugin draws apart from that row, such as outlines, use sizes from the list.

### How the copies are kept the same
- Each copy starts with the line "Standard version: N (date)". Copies with the same version hold the same text under "The standard".
- A change to the standard is made in every repository that holds a copy (Perspective Guides, Figure Guides, Tone Fill and Layer Tools today) in the same session, and the version number goes up by one in all of them.
- A copy with a lower version is out of date, and the session that finds it brings it up to the newest copy.
- A plugin's own rules, such as Perspective Guides' horizon, sit outside "The standard", in that plugin's own decision text.

## Alternatives
- Thin, Medium and Thick at 100, 200 and 300 (option 1, standard version 1).
- Each plugin keeps its own names and widths (option 2).
- Four widths including 400 (option 3).
- Pen units of 1150 × size: matches the pen at 1.0 and above, but draws 0.1 at about 1 px where the pen draws 2 px.

## Consequences
- **Perspective Guides** (this repository): [[FEAT-0010-Line-Width]] adds the row and its list. It needs [[TASK-0073-Guide-Lines-Carry-A-Tag]] first, because today the plugin knows its own lines by width. With "Horizon: Thick" its horizon is the next size in the list, and the same size at 2.0. Edwin's earlier answer on card 6689fa2a51b5 ("one step wider, a fourth width" of 400) is now carried by the list itself, so no width outside the list is drawn.
- **Figure Guides**: moves from Thin, Medium and Thick (`WIDTH_CHOICES`, 100, 200, 300) to the list, starting on 0.05, with a sub-page in place of three buttons. Its contour strokes, one width step wider today (`contourWidth`), become one size step wider. Saved recipes store the width (`w`); old values need mapping. Follow-up in a session in that repository, which also adds an identical copy of "The standard" (version 2).
- **Tone Fill**: keeps its Size row, outside the standard. Observation only: its agreed sizes can be named by these widths. Very fine 1 px is 0.05, Fine 1.5 px is 0.075, Medium 2 px is 0.1, Coarse 4 px is 0.3, and Very coarse 8 px sits between 0.6 (7 px) and 0.7 (9 px). Follow-up in a session in that repository: add an identical copy of "The standard" (version 2).
  - Edwin, 2026-12-16, on cockpit card 22bfb9bd16c0, chose to add both "Very coarse" and "Very fine" to Tone Fill's Size row, and asked: "Would it make sense to redefine 1px line to very fine?" Edwin agreed the scale on cockpit card 208bb537687b (2026-12-16, "Fine becomes 1.5 px"): Very fine (lines 1 px, dots 7 px apart), Fine (lines 1.5 px, dots 10 px), Medium (2 px, 16 px), Coarse (4 px, 24 px), Very coarse (8 px, 36 px). Only Fine's line width changes, so a saved tone on Medium or Coarse looks as before. Whether the Supernote draws a 1.5 px line (pen width about 144) visibly between 1 and 2 px is not known. The work belongs in the Tone Fill repo.
- **Layer Tools**: draws nothing, so it has no row. Follow-up in a session in that repository: add an identical copy of "The standard" (version 2), so every plugin repository holds one.
- A future drawing plugin starts from the newest copy, and joins the list of repositories that hold one.
- Whether a common area for all the Supernote plugins is needed, for measurements and shared decisions, is being asked of Edwin separately.

## Acceptance
- [x] **Where the text lives:** a full, identical copy in every plugin repository (Edwin, 2026-12-16). This ADR is Perspective Guides' copy; the other three are follow-ups in those repositories.
- [x] **Tone Fill's Size row:** outside the standard (Edwin, 2026-12-16).
- [x] **Which widths:** the pen sizes 0.1 to 2.0 plus 0.05 and 0.075 (Edwin, 2026-12-16, in chat).

## Measured: the Supernote's pen sizes in pixels (2026-12-16)
Edwin drew one straight line with each pen size (0.1 to 1.0, then 1.5 and 2.0) on Sketchbook page 11. The widths were measured on a screenshot over USB, in 17 columns per line, and every column gave the same width. Each line also has one light edge pixel (about a quarter grey), not counted below.

| Pen size | Width on the page | Pen units for a plugin line that wide (96 a pixel) |
|---|---|---|
| 0.1 | 2 px | about 190 |
| 0.2 | 3 px | about 290 |
| 0.3 | 4 px | about 380 |
| 0.4 | 5 px | about 480 |
| 0.5 | 6 px | about 580 |
| 0.6 | 7 px | about 670 |
| 0.7 | 9 px | about 860 |
| 0.8 | 10 px | about 960 |
| 0.9 | 11 px | about 1060 |
| 1.0 | 12 px | about 1150 |
| 1.5 | 18 px | about 1730 |
| 2.0 | 24 px | about 2300 |

So a pen size is close to true millimetres: about 12 px for each 1.0 of pen size, at the screen's 300 pixels per inch (11.8 px a millimetre). The thinnest sizes are drawn a little wider than that, never under 2 px. The pen-unit column uses the 96 units a pixel measured for plugin lines in TASK-0040 (1200 units drew 13 px, 2400 units 25 px); what the Supernote stores for a user's own stroke was not read.

What it means for the widths in use today:
- A plugin line at 100 units is about 1 px, thinner than the thinnest pen (0.1, 2 px). That is why guides at 100 look lighter than anything a user draws.
- The shared widths Thin 100, Medium 200 and Thick 300 are about 1, 2 and 3 px: thinner than the 0.1 pen, the 0.1 pen, and the 0.2 pen.
- Tone Fill's agreed sizes: Very fine 1 px and Fine 1.5 px are thinner than any pen; Medium 2 px is the 0.1 pen; Coarse 4 px is the 0.3 pen; Very coarse 8 px is between the 0.6 and 0.7 pens.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> 2 questions
> → Accept:
> 1. Where should the shared line-width standard for all drawing plugins (Thin 100, Medium 200, Thick 300, starting on Thin, as Figure Guides has) be kept? → Copy in each repo: The full text in every plugin repo; each copy must be kept the same.
> 2. Should Tone Fill's "Size" row follow the line-width standard? → No, keep Size: Recommended. Size sets line width and spacing together, so it is not a pure line-width row. Outlines it draws use the three widths. — We might need more sizes though ... review and suggest.

> [!note] Decided in chat — 2026-12-16 (user:edwin)
> In general I think we should introduce new pen sizes 0.05 and 0.075 instead and allow all the pen sizes to be specified for the guides line width.
