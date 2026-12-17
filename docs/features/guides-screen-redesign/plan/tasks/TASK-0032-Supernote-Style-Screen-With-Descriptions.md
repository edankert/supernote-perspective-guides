---
type: "[[task]]"
id: TASK-0032
title: "Make the guides screen look like a Supernote settings page, with a description under each row"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10, after trying 0.0.27: \"The Draw button still feels in the wrong place can you check on other pages on the super note, I would think that this should be near the bottom? Layers are in a certain order, it would be good if we could keep that and maybe bring up the same layer selection screen as is normal for the supernote? Still the page is not very nicely designed, can we get some descriptions for each of the fields so we know in detail what happens when selecting them?\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "M"
due: ""
depends: ["[[TASK-0029-Form-Layout-And-Controls]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]"]
blocks: ["[[TASK-0031-Run-Redesigned-Screen-On-Device]]"]
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Make the guides screen look like a Supernote settings page, with a description under each row

After trying 0.0.27, Edwin found the screen still poorly laid out. The Draw button sat in the wrong place, the layer list did not feel like the Supernote's own, and nothing said what each choice does. This task restyles the guides screen after the Supernote's own Settings pages and Layers panel, which were looked at on the device on 2026-12-10.

## What the Supernote's own screens do (seen on the device, 2026-12-10)

- **Settings pages** (Display & Input, Security & Privacy):
  - A black title bar runs across the top, with white text and a ✕ or ‹ on its left.
  - Below it, each setting is a full-width row separated by a thin black line.
  - The setting's name sits on the left. Its control (an ON/OFF switch, a value with a ›) sits at the right edge.
  - Some rows have a sentence or two of smaller description text under the name ("Usage and Diagnostics").
  - A main action is a full-width black button with white text ("Log out").
  - A list of choices is a sub-page with a ‹ back arrow and one row per choice, the chosen one marked with a round black ✓ ("Font Size").
- **Layers panel** (toolbar):
  - The layers are listed top layer first: "Guides", "Main Layer", "Background Layer".
  - The current layer is boxed, and each row has an eye icon.
  - The panel's tools are add, rename, move up, move down and delete.
  - The sn-plugin-lib library has no call that opens this panel from a plugin, so the plugin draws its own list in the same style.

## Definition of Done

- [x] The guides screen opens with a black title bar holding a white ✕ on the left (it closes the screen) and the title "Perspective guides". The line saying what was found ("Found 2 vanishing points.") sits under the bar. Edwin, 2026-12-10, after trying 0.0.29: "I think that is perfect".
- [x] Each setting is a full-width row with a thin divider, its name on the left and its control right-aligned, as on the Supernote's Settings pages. Under the name, in smaller text, one or two plain sentences say what the choice does on the page. The texts are below under "Descriptions", and they live in `src/plan.ts` so a unit test can check that every row shown has one. Edwin, 2026-12-10, after trying 0.0.29: "I think that is perfect".
- [x] "Draw" is a full-width black button with white text, pinned to the bottom of the screen, so it stays in the same place whatever rows are shown and the rows scroll above it. Messages from a draw show just above it. Edwin, 2026-12-10, after trying 0.0.29: "I think that is perfect".
- [x] The Layer row shows the chosen layer's name with a ›, like "Font Size". Tapping it opens a "Layer" sub-page with a ‹ back arrow. The sub-page lists the page's layers in the same order as the Supernote's Layers panel (top layer first, the background left out), with a ✓ on the chosen one, and a "+ New layer" row at the bottom with the name field. Picking a layer goes back to the main screen. Edwin, 2026-12-10, after trying 0.0.29: "I think that is perfect".
- [x] The order shown matches the Layers panel on the device. If `getLayers` returns the layers bottom first, the plugin reverses them; this is checked on a page with three or more layers. Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 18 and 19.
- [x] The toolbar "Perspective" fan screen uses the same title bar, row style and bottom button. Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 29.
- [x] Tests, tsc and eslint pass, and the build is installed with `npm run build:plugin` and `npm run install:device`. `npm test` 228 passed, 0 failed; `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` print nothing; 0.0.29 was pushed to `/sdcard/MyStyle` and the md5 sums match.

## Descriptions

The text under each row. Check each against the code before using it, and correct it where the code does something else.

- **Number of lines:** "How many guide lines fan out from each vanishing point. More lines make a denser grid."
- **Line colour:** "The colour of the guide lines. Light grey is easiest to draw over." When black is chosen, add: "Draw your own marks with another pen: a black line from the thinnest technical pen is taken for a guide."
- **Horizon:** "The horizon line is always one shade darker than the guides. Thick also draws it one pen width wider, so it stands out."
- **Lines:** "Straight: ordinary perspective, every guide is a ruler line. Curved: fish-eye perspective, guides bend away from the centre as through a wide lens."
- **Spokes** (one point, curved): "Straight keeps the lines through the vanishing point straight, as a real lens does. Bent curves them too, for a livelier look."
- **Type** (two points on one level): "2-point: lines run to the two vanishing points, one for each side of a box. 4-point: lines also run to the two opposite points behind you, so they curve across the whole panel."
- **Vertical lines:** "Adds the upright lines, for walls and posts. They run to the third vanishing point when there is one, otherwise straight up and down."
- **Stop at:** "Template lines: guides stop at the panel borders of your template. All layers below: they also stop at lines you drew on the layers under the guides. Don't stop: they cross the whole panel or page."
- **Layer:** "The layer the guides go on. Drawing again replaces the plugin's old guides in the same area on that layer; your own lines stay. Hide the layer in the Layers panel to see your drawing alone."

## Notes

- Keep every behaviour from TASK-0029 and TASK-0030. This task changes how the screen looks, the layer sub-page and the order of layers, not what a draw does.
- The ✕ moves from the top right to the left of the title bar, as on the Supernote's Settings.

## Outcome

Handoff 2026-12-10 (later): Edwin tried 0.0.29: "I think that is perfect". The four layout boxes are ticked. Still open, for Edwin on the device: the layer order on a page with three or more layers, and the toolbar fan screen. Edwin asked what is needed to publish; a five-step plan was sent (device checks, remove probe/inspect, README and 1.0.0, close-out, commit and release). Waiting for Edwin's answers: where to publish (GitHub suggested), licence (MIT suggested), author name shown on the device. Earlier: 0.0.29 is built and copied to the device. Next: Edwin reinstalls it and opens the guides screen; then check each layout box from a screenshot, and the layer order on a page with three or more layers (reverse in `layersTopFirst` if upside down). Set aside: opening the Supernote's own Layers panel, because sn-plugin-lib has no call for it. Edwin's words are in `source:`.

The screen is rebuilt in `App.tsx` and installed as 0.0.29. It has not been seen on the device (Edwin reinstalls it through the Supernote UI), so the layout boxes above stay open for the device check in [[TASK-0031-Run-Redesigned-Screen-On-Device]].

What is built, all in `App.tsx` except the texts and rules in `src/plan.ts`:
- A black title bar (72 dp high, white 26 dp title centred) with a white ✕ on the left that closes the plugin. The sub-page adds a ‹ beside it. The fan screen uses the same bar, rows and bottom button ("Draw fan").
- Each setting is a `SettingRow`: full width inside 28 dp margins, a 2 px black divider, the name at 24 dp on the left, the control right-aligned, and the description at 19 dp under the name. Sizes were read off the 1920 x 2560 screenshots (row about 87 dp high, name about 24 dp, description about 0.8 of that). "Vertical lines" is an ON/OFF switch like "Auto Refresh"; "Layer" shows the chosen name with a ›.
- "Draw" is a full-width black button with white text in a footer under the scrolling rows. The draw message sits just above it.
- The "Layer" sub-page lists `layersTopFirst(layers)`, a ✓ in a round black disc on the chosen row, and "+ New layer" last with the name field under it once chosen. Picking an existing layer goes back; picking "+ New layer" stays so the name can be typed, and ‹ goes back.
- `src/plan.ts` holds `ROW_DESCRIPTIONS`, `rowDescription`, `guidesRows` (which rows the screen shows) and `FAN_ROWS`; `__tests__/plan.test.ts` checks that every row either screen can show has a text.
- Probe and inspect modes are kept, with the new title bar. No guide maths changed.

Descriptions corrected against the code: "Horizon" (the colour is one shade darker, but black guides keep a black horizon, so the text says so, and says the thick width is a plain "wider"); "Lines: Curved" (guides meet at the vanishing points); "Type: 4-point" (the two points become the far left and right of the view and two more are added above and below the middle, not "points behind you"); "Vertical lines" (the upright lines are always straight up and down and never run to a third point; with three points none are added); "Stop at" (it is hidden when a frame was drawn, and "All layers below" stops at strokes on every layer except the plugin's own, not only the layers below); "Number of lines" (the upright lines use the same count); the black-colour note says "thinnest pen width", since `isPluginGuide` checks width and colour, not the pen type.

Layer order: `getLayers` documents no order and the Layer type has no position field. On the Probe note, page 2, the plugin's row listed "Guides" before "Main Layer", the same as the native panel, so the order is kept as returned (no reversal). This is not certain: TASK-0007's notes record the background first on one note and last on another. Device check left open: on a page with three or more layers, compare the sub-page with the Layers panel; if it is upside down, reverse the list in `layersTopFirst`.

## Outcome
2026-12-17, 1.2.0, release test REL-0003: step 19 passed on the tablet: the plugin's layer list is in the same order as the Layers panel, so no reversal is needed. Step 29 is covered by a computer test that runs in CI. TST-0005 is passed in the ledger. The ✕ next to ‹ on the Layer page is ISS-0008 and does not fail the layout.
