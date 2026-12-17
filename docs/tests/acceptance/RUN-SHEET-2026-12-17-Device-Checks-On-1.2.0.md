---
type: "[[reference]]"
id: RUN-SHEET-2026-12-17
title: "Run sheet: the device checks of 2026-12-17 on Perspective Guides 1.2.0"
status: deprecated
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
scope: "One device session: TST-0003, TST-0004 and TST-0005 on 1.2.0"
source: ["Edwin, cockpit card d8410d1c0b94, 2026-12-17: \"Device checks first: I update the three old tablet checklists (TST-0003, 0004, 0005) to today's screen. You run them in one session on 1.2.0. That closes FEAT-0002, 0003 and 0004 and 13 tasks.\""]
related: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]", "[[FEAT-0011-Automated-Device-Checks]]"]
---

# Run sheet: the device checks of 2026-12-17 on Perspective Guides 1.2.0

This sheet runs three tablet checks in one sitting, in 67 steps. Part 1 is the straight guides ([[TST-0003-Guides-From-Marks-On-Device]]), part 2 the curved guides ([[TST-0004-Curved-Guides-On-Device]]), and part 3 the guides screen and the fan screen ([[TST-0005-Redesigned-Guides-Screen-On-Device]]). The order lets later steps reuse the pages, layers and marks of earlier ones.

> [!warning] Replaced on 2026-12-17 by [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]. Do not run this sheet. Its 18 steps that need the tablet are on the new sheet, in 24 lines. The other 49 steps run on the computer, in [[TST-0012-Screen-Tests-With-The-SDK-Mocked]], [[TST-0013-Draws-Against-An-In-Memory-Note]] and [[TST-0014-Template-Tests-On-A-Built-Template-Picture]]. Step 40 is dropped. This sheet is kept because the tests and the checks name its step numbers.

Each step says what to do, what to look for, and in brackets which check step it settles. "Look for" is a short form; the check's own Expect line has the full wording. The person watching over USB records the results and the draw times, so you only do and look.

## Before you start
- Perspective Guides 1.2.0 is installed. No new build is needed.
- The tablet stays connected by USB for the whole session.
- Make one standard note with five pages. Pages A, B, C and D use the blank template. Page E uses a template with boxes, for example the comic template, that you have not used with the plugin since the tablet was last switched on.
- Have a PDF with a blank page, and a real-time recognition note, ready to open.
- Draw every mark with Smart Straight Line: hold the pen still at the end of a stroke until the line straightens.
- "A frame" is four straight lines whose ends meet at the corners.
- Do not change a row unless the step says so.

## Steps
## Part 1: straight guides, on pages A, B and C

1. On page A, draw a small X near the middle. Lasso it and tap "Draw guides". Look at the screen before touching anything. Look for: A black title bar with ✕ and "Perspective guides". "Found 1 vanishing point." Rows with a name, one line of text and a control at the right. "Old guides" first, 24 lines, dark grey marked, "Straight" and "Curved" as text buttons. A full-width black "Draw" button. (TST-0003 step 1, TST-0005 step 1)
2. Scroll the rows to the end. Look for: "▼ More below" above the Draw button until the last row is in view. (TST-0005 step 2)
3. Tap "+" on "Number of lines" until it stops. Look for: Steps of 4, stops at 96, "+" greyed out. (TST-0005 step 3)
4. Tap "−" until it stops. Look for: Steps of 4, stops at 4, "−" greyed out. (TST-0005 step 4)
5. Close the screen with ✕. Lasso the X again and tap "Draw guides". Look for: 24 lines and dark grey again. (TST-0005 step 5)
6. Tap "Draw". Look for: A bar of blocks fills, then the screen closes. A fan from the X to the page edges, vertical lines, a black horizon. (TST-0003 step 2)
7. Open the Layers panel. Look for: A "Guides" layer above "Main Layer", holding the guides. (TST-0003 step 3)
8. Close the Layers panel and tap undo once. Look for: Say what one undo removed. (TST-0003 step 4)
9. Tap redo once. Look for: What undo removed comes back. (TST-0003 step 5)
10. Open the Layers panel and hide "Guides". Look for: Every guide goes; the X stays. (TST-0003 step 6)
11. Show "Guides" again. Look for: Every guide comes back. (TST-0003 step 7)
12. Delete the "Guides" layer and close the Layers panel. Look for: Every guide is gone; the X stays. (TST-0003 step 8)
13. In the top quarter of page A, draw two long lines that would meet well off the right edge if extended. Lasso them, tap "Draw guides", tap "Draw". Look for: "Found 1 vanishing point." Every fan line crosses the page towards a point off the right edge. (TST-0003 step 9)
14. In the bottom quarter of page A, draw a nearly level line across the page and two lines crossing it, far left and far right. Lasso the three lines, tap "Draw guides", tap "Draw". Look for: "Found 2 vanishing points." A horizon, a fan from each crossing, vertical lines. The previous guides are gone. (TST-0003 step 10)
15. On page B, draw a frame in the top half with a small X inside. Lasso both, tap "Draw guides", tap "Draw". Look for: The frame's size on the screen and no "Panel edges" row. The guides stay inside the frame. (TST-0003 step 11)
16. On page B, draw a second frame in the bottom half with a small X inside. Lasso both, tap "Draw guides", tap "Draw". Look for: The second frame fills; the first frame's guides stay. (TST-0003 step 12)
17. Lasso the first frame and its X, tap "Draw guides", set "Number of lines" to 48, tap "Draw". Look for: The first frame gets denser guides with none of its old ones left. The second frame is unchanged. (TST-0003 step 13)
18. In a top corner of page C, draw two parallel lines. Lasso them and tap "Draw guides". Then close with ✕. Look for: The sentence about lines that run parallel, and a greyed-out Draw button. (TST-0003 step 14)
19. Open the PDF. Draw a small X on a blank page, lasso it, tap "Draw guides", tap "Draw". Close the PDF and open it again. Look for: "Guides go on the current layer of this document." and no Old guides, Panel edges or Layer row. The guides are still there after reopening. (TST-0003 step 15)
20. Back in the note, in the middle of page C, draw one face of a box in perspective, its top and bottom edges slanting together. Lasso it and tap "Draw guides". Look for: "A box: 2 vanishing points", saying whether they are on or off the page. No question. (TST-0003 step 16)
21. Tap "Draw". Look for: Fans from both points, also from a point off the page, with vertical lines. (TST-0003 step 17)
22. Lower on page C, draw a box corner showing three faces. Lasso it, tap "Draw guides", tap "Draw". Look for: "A box: 3 vanishing points". Fans from all three points, no separate vertical lines. (TST-0003 step 18)
23. Write a short word by hand next to the box face. At once, lasso the box face with the word, tap "Draw guides", tap "Draw". Look for: "Draw guides" is in the lasso menu. The guides come from the box. The word is still there after the screen closes. (TST-0003 step 19)

## Part 2: curved guides, on pages D and E

24. On page D, draw a frame about half the page wide with a small X in its middle. Lasso both, tap "Draw guides", choose "Lines: Curved". Look for: A "Spokes" row and a "Floor grid" row. No "Vertical lines", no "Type". (TST-0004 step 1)
25. Tap "Draw". Look for: Straight spokes, closer together near the horizon, and two sets of arcs filling the frame. A black, thick horizon. (TST-0004 step 2)
26. Lasso the same frame and X, tap "Draw guides", choose "Spokes: Bent". Look for: A "Bend" row under "Spokes", on "To vertical". (TST-0004 step 3)
27. Tap "Draw". Look for: The old guides are gone. Spokes halfway between the horizon and the upright bend the most, away from the horizon. (TST-0004 step 4)
28. Lasso the same frame and X and tap "Draw guides". Look for: "Lines: Curved", "Spokes: Bent" and "Bend: To vertical" as left. (TST-0004 step 5)
29. Close with ✕. In a new frame on page D, draw two small Xs at the same height near its left and right edges. Lasso them with the frame and tap "Draw guides". Look for: A "Type" row with "2-point" and "4-point". No "Spokes". (TST-0004 step 6)
30. Choose "Type: 4-point" and tap "Draw". Look for: Arcs through both Xs and through points above and below the middle. A straight black horizon. (TST-0004 step 7)
31. In a new frame, draw two Xs with the right one a little higher. Lasso them with the frame, tap "Draw guides", tap "Draw". Look for: The whole grid tilts with the horizon. (TST-0004 step 8)
32. Lasso the frame of the two level Xs again, tap "Draw guides", choose "Type: 2-point", tap "Draw". Look for: The old guides are gone. Two sets of curves meet exactly at the two Xs. (TST-0004 step 9)
33. In a new frame, draw four Xs. Lasso them with the frame and tap "Draw guides". Look for: The sentence "Curved guides need one point…", and a greyed-out Draw button. (TST-0004 step 10)
34. Choose "Lines: Straight", then "Lines: Curved" again, and close with ✕. Look for: With Straight the sentence goes and Draw works. (TST-0004 step 11)
35. In a new frame, draw three Xs in a wide, flat triangle. Lasso them with the frame, tap "Draw guides", tap "Draw". Look for: Three sets of curves meeting at the three Xs, or a sentence about a square box (say which). (TST-0004 step 12)
36. On page E, draw one X inside a box of the template. Lasso it, tap "Draw guides", tap "Draw". This is the first draw on page E. Look for: "Reading the template" with a bar while it draws, and a longer draw. The curves stop at the box's lines, with no tiny pieces. (TST-0004 step 13, TST-0005 step 9)
37. On page D, draw one box face with two vanishing points. Lasso it, tap "Draw guides", choose "Type: 2-point", tap "Draw". Look for: Each set of curves meets at its box point; a darker horizon through both. (TST-0004 step 14)
38. Lasso the same box, tap "Draw guides", choose "Type: 4-point", tap "Draw". Look for: The four-point grid passes through both box points. (TST-0004 step 15)
39. On page D, draw a box corner showing three faces. Lasso it, tap "Draw guides", tap "Draw". Look for: Three sets of curves meet at the three box points. (TST-0004 step 16)

## Part 3: the guides screen, on pages A and E, the fan screen and the recognition note

40. Lasso the X on page A, tap "Draw guides", choose "Lines: Straight", and close with ✕. Look for: Nothing to check: this sets the screen back to straight guides. (preparation)
41. Lasso the X on page A, tap "Draw guides", choose the black square, tap "Draw". Look for: The screen closes. Black guides and a black horizon. (TST-0005 step 6)
42. Lasso the X, tap "Draw guides", choose the light grey square, tap "Draw". Look for: Light grey guides replace the black ones; a dark grey horizon, thicker than the guides. (TST-0005 step 7)
43. Lasso the X, tap "Draw guides", choose "Horizon: Thin" and the light grey square, tap "Draw". Look for: A dark grey horizon as thin as the guides. (TST-0005 step 8)
44. On page E, draw one X in another box. Lasso it, tap "Draw guides", tap "Draw". Look for: No "Reading the template" this time. The guides stay in the box. (TST-0005 step 10)
45. On page E, draw one X in a third box. Lasso it, tap "Draw guides", tap the "Panel edges" row. Look for: A "Panel edges" page with ‹: the layers without "Guides", then "Template only" and "None". ✓ on "Main Layer". (TST-0005 step 11)
46. Choose "None" and tap "Draw". Look for: The guides fill the whole page and cross the box lines. (TST-0005 step 12)
47. Lasso the same X and tap "Draw guides". Look for: The "Panel edges" row shows "None". (TST-0005 step 13)
48. Tap the "Panel edges" row, choose "Main Layer", close with ✕. Look for: The row showed "Main Layer". (TST-0005 step 14)
49. Lasso the X on page A, tap "Draw guides", choose "Old guides: Keep", tap "Draw". Look for: The screen stays open: "Done. Kept … old guides … Close this screen to see the lines." (TST-0005 step 15)
50. Close with ✕. Lasso the X again and tap "Draw guides". Look for: Old and new guides together on the page. "Old guides: Keep" is still chosen. (TST-0005 step 16)
51. Choose "Old guides: Replace" and tap "Draw". Look for: The screen closes. One set of guides. (TST-0005 step 17)
52. In the Layers panel, add a layer "Sketch" to page A and draw a few strokes on it. Lasso the X, tap "Draw guides", tap the "Layer" row. Look for: A "Layer" page with ‹: "Sketch", "Guides", "Main Layer", no "Background Layer". ✓ on "Guides". "+ New layer" last. (TST-0005 step 18)
53. Open the Layers panel and compare its order with the plugin's list. Close the Layers panel. Look for: The same order. (TST-0005 step 19)
54. Lasso the X, tap "Draw guides", tap "Layer", choose "Sketch", tap "Draw". Look for: The row showed "Sketch". The strokes on "Sketch" and the guides on "Guides" are still there. (TST-0005 step 20)
55. In the Layers panel, hide "Sketch", then show it again. Look for: Hiding it hides its strokes and its new guides; the guides on "Guides" stay. (TST-0005 step 21)
56. Lasso the X, tap "Draw guides", tap "Layer", tap "+ New layer". Look for: A name field with "Guides 2"; ✓ on "+ New layer". (TST-0005 step 22)
57. Tap the name field. Look for: The on-screen keyboard. (TST-0005 step 23)
58. Clear the name field and tap ‹. Look for: The "Layer" row says "New layer", and Draw is greyed out. (TST-0005 step 24)
59. Tap "Layer", type "Perspective 1", tap ‹, tap "Draw". Look for: A new layer "Perspective 1" in the Layers panel, with the guides. (TST-0005 step 25)
60. Lasso the X, tap "Draw guides", tap "Layer", tap "+ New layer", type "Sketch", tap ‹, tap "Draw". Look for: No second "Sketch" layer; the guides go on the existing one. (TST-0005 step 26)
61. Lasso the X and tap "Draw guides". Look for: The "Layer" row shows "Guides" again. Close with ✕. (TST-0005 step 27)
62. In the Layers panel, add layers until it refuses another. Lasso the X, tap "Draw guides", tap "Layer", tap "+ New layer", type "Too many", tap ‹, tap "Draw". Look for: Say what the screen says and where the guides went, if anywhere. (TST-0005 step 28)
63. Delete the layers you just added. Tap the "Perspective" button in the toolbar. Look for: The same black bar, titled "One-point perspective". The page size, then "Old guides", "Number of lines", "Line colour" and "Horizon" in the same style. A full-width "Draw fan" button. (TST-0005 step 29)
64. Tap "Draw fan". Look for: The screen stays open: "Done. Close this screen to see the lines." (TST-0005 step 30)
65. Close with ✕ and look at the page. Look for: One fan from a point a little above the middle, with a horizon. The earlier guides on "Guides" are gone. (TST-0005 step 31)
66. Open the real-time recognition note. Draw a small X, lasso it, tap "Draw guides". Look for: "This is a real-time recognition note. These notes have no layers…" No rows, and Draw greyed out. (TST-0005 step 32)
67. Say whether the guides screen looks right. Look for: Your own words are written down. (TST-0005 step 33)

## After the session
The person watching over USB writes the results into the 2026-12-17 Evidence block of each check, with the draw times from the log.
