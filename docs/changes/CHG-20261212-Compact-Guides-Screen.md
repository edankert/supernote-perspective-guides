---
type: "[[change]]"
id: CHG-20261212-Compact-Guides-Screen
title: "A compact guides screen: Old guides first, one short line per row"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, on build 1.1.9: \"Two issues on the guides page ... 1, it scrolls off the bottom and it is unclear that there is more detail below, 2. it should be at the top. I think we need to look at making the options smaller so more can fit onto the main screen. Review and suggest how to handle?\"", "Edwin, 2026-12-12, cockpit card 30d7c9d8a125: One short line per row; Plain buttons for the Lines row"]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[CHG-20261212-Old-Guides-Row]]"]
---

# A compact guides screen: Old guides first, one short line per row

## Summary
The guides screen and the fan screen are shorter, so all nine rows should fit without scrolling, and "Old guides" is the first row. Each row has one line of explanation of at most 85 characters instead of up to three, and the rows are packed closer. Build 1.1.10 (versionCode 69) holds it and is copied to `MyStyle` on the Supernote; the md5 on the device, `b4797007cabf69df00084273bd159efa`, matches the build. Nothing has been seen on the device: Edwin has not tried it. The device run is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

## Impact
- **Order.** "Old guides" moves from after the Layer row to the first row, on the guides screen and the fan screen. The other rows keep their order.
- **One line per row.** The long explanations are gone from the screen and are in the README. A test checks that every row's line, and the black-colour line, is at most 85 characters (`ROW_DESCRIPTION_MAX`).
- **Black line colour.** While black is chosen, the "Line colour" row shows its warning in place of its usual line instead of adding a second one. Build 1.1.14 removed the warning ([[CHG-20261212-Row-Texts-Reworded-And-Vertical-Throughout]]).
- **Wording.** The "Old guides" line says "in this area", not "panel", because the fan screen has no panel.
- **Spacing.** Row padding goes from 22 to 16 above and below, and the gap between a name and its text from 8 to 6. A row is about 94 units high. Nine rows, the title bar, the "Found…" line and the Draw button should use about 1075 of the screen's 1365 units. That figure is worked out from the styles and a screenshot of build 1.1.9, not seen on the device.
- **"Lines" row.** Straight and Curved are text buttons like "Horizon". The eight picture files `assets/lines-*` (PNG, @2x, @3x and SVG), the `Image` import and their styles are deleted. The README picture `docs/images/guides-screen.png` still shows the old screen.
- **"▼ More below".** A line with this text shows over the bottom of any list that is longer than its window and not scrolled to its end. `showsMoreBelow` in `src/plan.ts` decides it, with 4 px of tolerance, and one `ListWindow` component draws every list, so the Layer and Panel edges pages have it too.
- What each row does, its choices and start values, the messages above and below the rows and the Draw button are unchanged.
- `npm test`: 504 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.
- Risk scan: no new dependency, setting, path, long-running step or credential.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin looks at the screen on the device (TASK-0056): all nine rows on screen with "Old guides" first, every explanation on one line, the "Lines" text buttons, and "▼ More below" on a list longer than the screen.
- [ ] Take a new screenshot over USB, with the screen of build 1.1.10 open, to replace `docs/images/guides-screen.png`.
