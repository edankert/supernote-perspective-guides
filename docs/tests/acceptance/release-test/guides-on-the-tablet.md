---
type: "[[reference]]"
title: "Procedure — Guides on the tablet"
status: active
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
section: "Guides on the tablet"
requires:
  8: [7]
  12: [11]
  13: [12]
  15: [14]
  18: [17]
  20: [19]
  23: [22]
setup_for:
  usb: all
  pen: all
  page-a: all
  lasso: all
  rows: all
  page-b: [21]
  pdf: [22]
  page-c: [24]
related: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]", "[[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]"]
tags: [release-test, procedure]
---

# Procedure — Guides on the tablet

The steps of TST-0003, TST-0004 and TST-0005 that only the tablet can show. Every other step of those checks runs on the computer, in `npm test` and CI. The order follows [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]], so later steps reuse the marks and layers of earlier ones.

## Setup

- [usb] Keep the Supernote connected by USB. The person watching reads the draw times from the log (`adb logcat -d | rg PGTIME`); you do nothing for them.
- [pen] Draw every mark with Smart Straight Line: hold the pen still at the end of a stroke until the line straightens.
- [page-a] In a new standard note, page A uses the blank template. Draw a small X near its middle on "Main Layer", and keep the top and bottom quarters empty. In the Layers panel, add a layer "Sketch" with a few strokes away from the X, then make "Main Layer" current again.
- [lasso] "Lasso the X" means: on page A, lasso the X and tap "Draw guides" in the lasso menu. "Draw guides from" marks means: lasso them, tap "Draw guides", then tap "Draw".
- [rows] Change a row on the guides screen only when a step says so. If "Lines" shows "Curved" at the start, choose "Straight" once.
- [page-b] Page B of the note uses the blank template. Draw one face of a box in perspective in the middle: its top and bottom edges slant towards each other.
- [pdf] Have a PDF on the tablet with a small X drawn on a blank page.
- [page-c] Page C of the note uses a template with boxes, for example the comic template, not used with the plugin since the tablet was switched on. Draw a small X inside one box.

## Steps

### The first guides on page A

Start: page A is open with the X and the "Sketch" layer, and "Main Layer" is current.

1. Lasso the X and tap "Draw".
   - `TST-0003.2`
2. Open the Layers panel.
   - `TST-0003.3`
3. Close the Layers panel and tap undo once.
   - `TST-0003.4`
4. Tap redo once.
   - `TST-0003.5`
5. In the Layers panel, hide "Guides".
   - `TST-0003.6`
6. Show "Guides" again and close the Layers panel.
   - `TST-0003.7`

### Replacing old guides

Start: page A shows the guides of the first draw.

7. In the top quarter, draw two long lines that would meet off the right edge. Draw guides from them.
8. Bottom quarter: draw a nearly level line, crossed near each end by a line. Draw guides from all three.
   - `TST-0003.10`
9. Lasso the X, tap the light grey square on "Line colour", and tap "Draw".
   - `TST-0005.7`
10. In the Layers panel, delete "Guides".
    - `TST-0003.8`

### Choosing a layer

Start: page A has no "Guides" layer, and the Layers panel is closed.

11. Lasso the X and tap "Draw".
12. Lasso the X, tap the "Layer" row, write down the order of its list, and close with ✕.
13. Open the Layers panel and compare its order with the plugin's list.
    - `TST-0005.19`
14. Close the panel. Lasso the X, tap the "Layer" row, choose "Sketch", and tap "Draw".
15. In the Layers panel, hide "Sketch", then show it again.
    - `TST-0005.21`
16. Lasso the X, tap the "Layer" row, tap "+ New layer", and tap the name field. Then close with ✕.
    - `TST-0005.23`
17. In the Layers panel, add layers until it refuses another. Write down how many the page has.
18. Lasso the X, tap the "Layer" row, tap "+ New layer", type "Too many", tap ‹, and tap "Draw".
    - `TST-0005.28`
19. In the Layers panel, delete the layers you just added, and "Too many" if it was made.
20. Tap "Perspective" in the toolbar, tap "Draw fan", then close with ✕.
    - `TST-0005.31`

### Page B and the PDF

Start: page B shows the box face.

21. Write a short word next to the box face. At once, lasso both, tap "Draw guides", then "Draw".
    - `TST-0003.19`
22. Open the PDF. Lasso its X, tap "Draw guides", read the screen, and tap "Draw".
23. Close the PDF and open it again.
    - `TST-0003.15`

### A template on page C

Start: page C is open, and its template has not been used with the plugin since the tablet was switched on.

24. Lasso the X in the box, tap "Draw guides", choose "Curved" on "Lines", and tap "Draw".
    - `TST-0004.13`
    - `TST-0005.9`

### The guides screen as a whole

Start: page A is open.

25. Lasso the X, look at the guides screen, then close with ✕.
    - `TST-0005.33`

## Not covered here

Every step these three checks owe by hand is covered. Their other steps run on the computer; each check lists them under "Where each step is checked".
