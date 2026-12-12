---
type: "[[task]]"
id: TASK-0065
title: "Compact guides screen: \"Old guides\" first, one short line per row"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, on build 1.1.9: \"Two issues on the guides page ... 1, it scrolls off the bottom and it is unclear that there is more detail below, 2. it should be at the top. I think we need to look at making the options smaller so more can fit onto the main screen. Review and suggest how to handle?\"", "Edwin, 2026-12-12, cockpit card 30d7c9d8a125: One short line per row; Plain buttons for the Lines row"]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: ["[[TASK-0064-Old-Guides-Row-Replace-Or-Keep]]"]
blocks: []
related: ["[[TASK-0032-Supernote-Style-Screen-With-Descriptions]]", "[[TASK-0048-Name-And-Description-Left-Controls-Right]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Compact guides screen: "Old guides" first, one short line per row

In build 1.1.9 the guides screen shows eight rows and the ninth, "Old guides", is below the Draw button's edge with nothing to say it is there. After this task all nine rows fit on the screen, "Old guides" is the first row, and a marker shows whenever a list is longer than the screen.

> [!quote] Edwin, 2026-12-12, on build 1.1.9
> Two issues on the guides page ... 1, it scrolls off the bottom and it is unclear that there is more detail below, 2. it should be at the top. I think we need to look at making the options smaller so more can fit onto the main screen. Review and suggest how to handle?

"It" is read as the "Old guides" row; he was told this reading and saw the row first in the picture he chose from.

## What Edwin decided (cockpit card 30d7c9d8a125, 2026-12-12)
- **One short line per row.** Each row keeps its name and one line of explanation; the long texts move to the README.
- **Plain buttons for "Lines".** Straight and Curved become text buttons like Thick and Thin, so every row is the same height.

He chose from `/private/tmp/claude-502/s/821018871762/scratchpad/guides-screen-proposal.png`, made by `mock.js` in the same folder. The left half is a screenshot of build 1.1.9 from his Supernote.

## The numbers behind it
The Supernote's screen is 1920 by 2560 px at 300 dpi, which is 1024 by 1365 in the units the styles use. Today a row is its padding (22 above and below), its name, and one to three lines of text at 26 each: 110 for one line, 136 for two, 162 for three. Eight such rows, the title bar (72), the "Found…" line (about 43) and the Draw button's footer (about 122) fill the screen. With 16 of padding and one line of text a row is about 96. Nine rows then take 864, and about 260 of the 1365 stay free.

## What changes
- **Order.** "Old guides" is the first row on the guides screen and on the fan screen. The other rows keep their order.
- **One line each.** Every row description is one sentence or two short ones of at most 85 characters, so it stays on one line on the device (today's lines break at about 88 to 94 characters). A test checks the limit for every row. Drafts, to be kept unless one reads wrong against the code:
  - Old guides: "Replace removes the plugin's earlier guides in this panel first. Keep adds to them."
  - Number of lines: "How many guide lines fan out from each vanishing point."
  - Line colour: "Light grey is easiest to draw over."
  - Horizon: "The level line through your vanishing points, one shade darker than the guides."
  - Lines: "Straight: ruler lines. Curved: fish-eye, guides bend like a wide-angle lens."
  - Spokes: "Straight keeps the lines through the point straight. Bent curves them too."
  - Type: "2-point: curves meet at your two points. 4-point: adds points above and below."
  - Vertical lines: "Adds upright lines for walls and posts. They lean with a tilted horizon."
  - Floor grid: "Adds lines across the floor that get closer together toward the horizon."
  - Panel edges: "Guides stop at the template's boxes plus the straight lines on this layer."
  - Layer: "The layer the guides go on. Hide it in the Layers panel to see your drawing alone."
- **Black line colour.** While black is chosen the row shows its warning in place of the usual line, also within 85 characters: "Black: draw your own marks with another pen, or they are taken for guides."
- **The long texts.** Every fact today's descriptions state is in the README bullet of that row. Add what is missing there.
- **Spacing.** Row padding goes from 22 to 16 above and below, and the gap between name and text from 8 to 6. Fonts stay as they are. No row may be taller than about 100.
- **"Lines" row.** Two text buttons in the style of "Horizon". The picture buttons, their styles and any image no other place uses go.
- **"More below" marker.** A short line "▼ More below" sits just above the Draw button while the list is longer than its window and is not scrolled to the end. A pure function in `src/plan.ts` decides it from the list's height, the window's height and the scroll position, with a few pixels of tolerance; it is unit-tested. It covers the guides screen and the fan screen; the two sub-pages (Layer, Panel edges) get it too if they share the list code.

## What stays the same
- What each row does, its choices and start values.
- The messages above and below the rows, and the Draw button.

## Not checked by this task
Nothing here can be seen on the device until Edwin installs the build and opens the screen. The fit is worked out from the styles and from the 1.1.9 screenshot. The README picture `docs/images/guides-screen.png` shows the old screen until a new screenshot is taken with the build open.

## Impact and risks
- [[TASK-0032-Supernote-Style-Screen-With-Descriptions]] gave every row a full description on the screen. Edwin now trades that for a screen without scrolling; the full texts stay in the README.
- Risk scan: no new dependency, setting file, path, long-running step or credential.

## Definition of Done
- [x] "Old guides" is the first row on both screens (tests for the row order).
- [x] Every row description, and the black-colour line, is at most 85 characters (a test over all rows); the README holds the facts the long texts stated.
- [x] The "Lines" row uses text buttons; no unused image, import or style is left.
- [x] The "More below" decision is tested: shown when the list is longer than the window and not at its end; hidden when it fits or is scrolled to the end.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: build 1.1.10 (versionCode 69); the md5 on the device, `b4797007cabf69df00084273bd159efa`, matches the build.
- [x] [[FEAT-0004-Guides-Screen-Redesign]] and a change note say what the build now does; [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] lists what Edwin should look at. Evidence: the "What build 1.1.10 does" section of FEAT-0004, [[CHG-20261212-Compact-Guides-Screen]], and the "Decided" bullet under Next Actions in TASK-0056.

## Outcome
The code, the build (1.1.10, versionCode 69), the install and the close-out notes are done. Nothing has been seen on the device: Edwin has not tried build 1.1.10, so whether all nine rows fit and each text stays on one line there is unchecked. That check is part of [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

- "Old guides" is the first row on the guides screen and on the fan screen, in `guidesRows`, `fanRows` and the JSX in `App.tsx`.
- Every row has one line of at most 85 characters (`ROW_DESCRIPTION_MAX`). The drafts above are used as written, except "Old guides": "in this panel" became "in this area", because the fan screen has no panel and clears its whole layer. While black is chosen, the black-colour line replaces the "Line colour" line instead of being added to it.
- The README bullets now hold the two facts only the old screen texts stated: the black-colour warning (under "Line colour") and "the edges of the panel around your marks" (under "Panel edges"). The "Old guides" bullet moved to the top of the list.
- Row padding is 16 and the name-to-text gap 6. A row works out at about 94: 16 + 60 (name 28, gap 6, text 26) + 16 + the 2 px line. Nine rows take about 850 of the 1365.
- "Lines" uses the same text buttons as "Horizon". The `Image` import, `LINES_PICTURES`, the `pictureImage` styles and the eight `assets/lines-*` files (PNG, @2x, @3x and SVG) are gone.
- "▼ More below" shows over the bottom of the list, just above the footer, while `showsMoreBelow` says the list is longer than its window and not at its end (4 px tolerance). One `ListWindow` component draws every list, so the Layer and Panel edges sub-pages have the marker too.
- `npm test`: 504 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.
