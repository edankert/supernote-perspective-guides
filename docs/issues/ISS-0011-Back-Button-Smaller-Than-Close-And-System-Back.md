---
type: "[[issue]]"
id: ISS-0011
title: "The back button ‹ in the title bar is much smaller than ✕ and the Supernote's own back icon"
status: open
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"for this and other supernote projects, the back button icon < is not big enough, it seems to be significantly smaller than the usual back icon, can you review and raise issues in all the different supernote plugin projects?\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
reported_by: "user:edwin"
question: ""
severity: low
component: "App.tsx (TitleBar)"
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
related: ["[[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]", "[[TASK-0093-Sub-Pages-Show-Only-Back]]", "[[FEAT-0004-Guides-Screen-Redesign]]"]
tests: []
---

# The back button ‹ in the title bar is much smaller than ✕ and the Supernote's own back icon

## Problem
On the Layer and Panel edges pages, the back button at the top left of the black title bar is a small, thin ‹. It looks much smaller than the ✕ in the same bar, and Edwin finds it much smaller than the back icon on the Supernote's own screens. Anyone who opens one of these pages sees it.

The cause: `TitleBar` in `App.tsx` draws the back button as the text character ‹ (U+2039, a single angle quotation mark). It uses the same text style as ✕. A ‹ is a punctuation mark: the font draws it at the height of small letters and with thin strokes, so at the same font size it comes out much smaller than ✕.

The same code is in all six plugins that show a ‹: Perspective Guides, Tone Fill, Figure Guides, Layer Tools, Comic Panels and Composition Guides. Each plugin gets its own issue; this one covers Perspective Guides.

> [!quote] As reported — 2026-12-18 (user:edwin)
> for this and other supernote projects, the back button icon < is not big enough, it seems to be significantly smaller than the usual back icon, can you review and raise issues in all the different supernote plugin projects?

## Repro
On the current release: lasso something in a standard note, tap "Draw guides", then tap the "Layer" row or the "Panel edges" row. Look at the top left of the black bar.

These are the only two pages in this plugin that show ‹. The main "Perspective guides" screen and the "One-point perspective" screen show only ✕ (`App.tsx` line 656 passes `onBack` only when the Layer or Panel edges page is open).

## Expected
The ‹ reads as big as the ✕ in the same bar, and as big as the back icon on the Supernote's own screens. Its strokes are about as thick as the ✕'s.

## Actual
The ‹ is less than half as wide as the ✕ and about 70 % of its height, with thinner strokes.

## Evidence
- `App.tsx` line 121, in `TitleBar`: `<Text style={styles.barIcon}>‹</Text>`. Line 117 draws ✕ with the same style.
- `App.tsx` line 826: `barIcon: {fontSize: 34, color: '#ffffff'}`. The bar is `titleBar` (height 72, line 823) and each button is `barButton` (padding 20 left and right, height 72, line 825).
- Measured on a tablet screenshot of Perspective Guides (2026-12-17, 1920 x 2560 px): the title bar is 135 px tall. The style says 72, so 1 style unit is about 1.875 px. The ✕ is 41 px wide and 42 px tall. Font size 34 is therefore about 64 px.
- Rendered on the computer in Roboto at 64 px (the tablet's text looks like Roboto): ‹ is about 19 px wide and 30 px tall; a capital P is 46 px tall. So ‹ is less than half as wide as ✕ and about 70 % of its height. This is an estimate from the font, not a measurement on the tablet.
- Not measured: the size of the Supernote's own back icon. A tablet screenshot of the Layer page next to a Supernote system screen with its back icon would settle the target size.
- Sibling search: ISS-0008 (sub-pages show ✕ as well as ‹) touches the same title bar but is about which buttons show, not their size. No earlier issue about the size of the bar's icons (searched: back button, ‹, barIcon, title bar).

## Suggested fix (not decided; for whoever plans it)
- Draw the back icon as a shape, not a text character. For example, a `View` with a left and a bottom border, turned 45 degrees, sized like the ✕ (about 22 style units across, borders about 2 units thick). Or, simpler, give ‹ alone a larger font size until it matches ✕; its strokes then stay thinner than the ✕'s.
- Keep the tap area at least as big as `barButton` is now.
- Keep `accessibilityLabel="Back"`.
- The same fix goes into all six plugins. The rule for the shared title bar will be recorded in `../supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md`; link to it rather than copy it.
- After [[TASK-0093-Sub-Pages-Show-Only-Back]], the ‹ is the only button on a sub-page, in the ✕'s place. It should still match the ✕ on the main screen.

## How to check
After the fix, take a tablet screenshot of the Layer page and one of the main guides screen. Measure the ‹ against the ✕: about the same width and height, with strokes about as thick. Compare it with the back icon on a Supernote system screen.

Risk scan: no trigger applies (no new dependency, setting, path, long step or exposure).

## Next Actions
- [x] Planned into 1.3.0 as part of [[TASK-0093-Sub-Pages-Show-Only-Back]], which changes the same `TitleBar` (Edwin, 2026-12-18: "Can we include the open issues"). The screenshots are taken in [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
- [ ] Take the tablet screenshot of the Supernote's own back icon to set the target size.
- [ ] Name the matching issues in the other five plugins here once they are filed.
