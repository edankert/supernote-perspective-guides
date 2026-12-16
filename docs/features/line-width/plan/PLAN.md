---
type: "[[plan]]"
title: "Line width plan"
status: draft
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
implements: ["[[FEAT-0010-Line-Width]]"]
related: ["[[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
---

# Line width plan

## Delivery sequence
1. Every guide line carries the `pg1` tag, and Replace removes by tag ([[TASK-0073-Guide-Lines-Carry-A-Tag]], under FEAT-0004). Not part of this feature, but it must land first.
2. The lasso and the panel search skip tagged lines, at any width ([[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]).
3. The "Line width" row on both screens, the chosen width on every line, the horizon one step wider (400 with Thick lines), and the README ([[TASK-0079-Line-Width-Row-Thin-Medium-Thick]]). Build with `npm run build:plugin`.
4. Edwin runs [[TST-0010-Line-Width-On-Device]] on the Supernote ([[TASK-0080-Run-Line-Width-On-Device]]).

## Dependencies
- **Hard:** TASK-0073 before steps 2 and 3. Step 2 before step 3, so no build ever draws a wide guide the lasso would take for a mark.
- **Soft:** [[TASK-0074-Panel-Edge-Choices-Become-A-Set]] (FEAT-0009) also edits `pageStrokeKind`.

## Open questions
- The horizon at Thick is answered (Edwin, 2026-12-16): a fourth width, 400, for the horizon only.
- Also answered (Edwin, 2026-12-16): every plugin repository holds an identical copy of the standard, and Tone Fill's Size row stays outside it ([[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]).
