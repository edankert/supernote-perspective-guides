---
type: "[[task]]"
id: TASK-0069
title: "Guides screen: reworded row texts, no black warning, and \"vertical\" throughout"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"Can you review the descriptions for each of these options? They sound a little strange I would for instance not mention 'the plugin' as part of these descriptions. Review carefully and suggest replacement texts.\"", "Edwin, 2026-12-12, cockpit card 9e5619491808: \"Yes, all as suggested\" with the note \"But can we remove the specific black text ???\", and \"Vertical\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]", "[[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Guides screen: reworded row texts, no black warning, and "vertical" throughout

Every row on the guides screen gets a new line of explanation, the warning that replaced the "Line colour" text while black was chosen goes, and the screen says "vertical" wherever it said "upright".

> [!quote] Edwin, 2026-12-12
> Can you review the descriptions for each of these options? They sound a little strange I would for instance not mention 'the plugin' as part of these descriptions. Review carefully and suggest replacement texts.

I reviewed the texts and suggested thirteen replacements. On cockpit card 9e5619491808 (answered, built in build 1.1.14) he chose "Yes, all as suggested" and added: "But can we remove the specific black text ???". On the same card he chose "Vertical" as the one word for the screen.

## The texts
| Row | Text |
|---|---|
| Old guides | Replace: earlier guides in this panel are removed. Keep: the new guides are added. |
| Number of lines | How many lines run from each vanishing point. More lines take longer to draw. |
| Line colour | The colour of the guide lines. Light grey is the easiest to draw over. |
| Horizon | The horizon is drawn a shade darker than the guides. Thick also makes it wider. |
| Lines | Straight: ordinary perspective. Curved: guides bend as through a fish-eye lens. |
| Spokes | The lines from the vanishing point. Straight is true to a lens; Bent is for effect. |
| Bend | Which way bent spokes curve: up toward the vertical, or flat toward the horizon. |
| Type | 2-point: curves meet at your two points. 4-point: two more points, above and below. |
| Vertical lines | Adds vertical lines for walls and posts. On a tilted horizon they lean with it. |
| Floor grid | Adds lines across the floor, closer together toward the horizon, like floor tiles. |
| Panel edges | The guides stay inside one panel. Tap to choose which lines count as panel edges. |
| Layer | The guides go on this layer. Hide it in the Layers panel to see only your drawing. |

Each is at most 83 characters, inside `ROW_DESCRIPTION_MAX` (85).

## The black warning
While black was the line colour, the "Line colour" row showed "Black: draw your own marks with another pen, or they are taken for guides." in place of its usual text (`BLACK_COLOUR_NOTE`, `rowDescription` in `src/plan.ts`). It goes: the row shows the same text for every colour.

The rule behind it does not change. A lassoed line in the thinnest pen in black or either grey is still skipped as a mark, whatever layer it is on, and "Replace" still removes such lines only on the guides layer. Edwin, 2026-12-12: "Why is the Line colour black text there, is this not assured by allowing to select the layers and by allowing the user to select the layer of their guides?" and "The current functionality sounds to me like it is correct?". On card 82977d401376, which offered to change that rule, he chose "Just remove the text" (2026-12-12; the cockpit wrote it into [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] under "Decision record"). The README keeps one sentence about the rule, since the screen no longer says it. [[RISK-0005-Drawing-On-A-Users-Layer]] records that the screen no longer warns.

## "Vertical" throughout
- The "Bend" button "To upright" becomes "To vertical". The stored value in the code may keep its name.
- Any other text the screen shows that says "upright" changes to "vertical". The implementer lists what it finds.
- The README describes the screen, so where it names a button or quotes a row it follows. Its own prose about upright lines may stay.

## Impact and risks
- [[TASK-0065-Compact-Guides-Screen-Old-Guides-First]] set the one-line texts and the 85-character limit; the limit stays.
- "Old guides" says "in this panel". The same text shows on the screen that opens without lassoed marks, where Replace clears the whole layer. I pointed this out with the suggestion and Edwin accepted the text as suggested.
- Risk scan: no new dependency, setting file, path, long-running step or credential.

## Definition of Done
- [x] The twelve texts are on the screen as in the table; the black warning is gone and "Line colour" shows one text for every colour; "To vertical" is the button; no text the screen shows says "upright" or "the plugin" in a row's explanation (tests for the texts, the limit, and the label).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: build 1.1.14 (versionCode 73) was made with `npm run build:plugin` and copied with `npm run install:device`; the md5 on the device (`7457cca3b22768e1e0090ab3696be07c`) matches the build. Edwin is told the version in the hand-over; he has not tried it yet.
- [x] The README, [[FEAT-0004-Guides-Screen-Redesign]], [[RISK-0005-Drawing-On-A-Users-Layer]] and a change note say what the build now does; [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] asks Edwin to check that each text fits on one line. Evidence: the README "Line colour" bullet keeps one sentence about the rule and its "Bend" bullet names "To vertical"; [[FEAT-0004-Guides-Screen-Redesign]] has a "What build 1.1.14 does" section; [[RISK-0005-Drawing-On-A-Users-Layer]] says the screen no longer warns; [[CHG-20261212-Row-Texts-Reworded-And-Vertical-Throughout]] is the change note; TASK-0056 and [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] (step 19) ask Edwin to read each text and try "To vertical".

## Outcome
The guides screen now shows the twelve approved texts, and the "Line colour" row shows the same text for every colour. `ROW_DESCRIPTIONS` in `src/plan.ts` holds the texts; `BLACK_COLOUR_NOTE` and `rowDescription` are gone, and `App.tsx` reads `ROW_DESCRIPTIONS[key]` directly. The "Bend" button says "To vertical"; its stored value is still `'upright'`. The only other on-screen texts that said "upright" were the old "Bend" and "Vertical lines" row texts, which the table replaced. The README's "Line colour" bullet now states the rule in one sentence, and its "Bend" bullet names "To vertical". `npm test` passes 538 of 538; `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass. Boxes 3 and 4 (build, install, close-out notes) were ticked at close-out. Not seen on the device: whether each text stays on one line. The 85-character limit comes from a screenshot of build 1.1.9, and each text is at most 83 characters.
