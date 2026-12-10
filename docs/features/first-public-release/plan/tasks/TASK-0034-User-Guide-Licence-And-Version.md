---
type: "[[task]]"
id: TASK-0034
title: "Write the README as a user guide, add the MIT licence and build the plugin as version 1.0.0"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
parent: "[[FEAT-0005-First-Public-Release]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0036-Publish-On-GitHub]]"]
related: ["[[TASK-0013-Bump-Version-Every-Build]]","[[FEAT-0004-Guides-Screen-Redesign]]","[[TASK-0032-Supernote-Style-Screen-With-Descriptions]]"]
tests: ["[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Write the README as a user guide, add the MIT licence and build the plugin as version 1.0.0

A Supernote owner who finds the repository reads the README first, and today it describes the one-point prototype and how to test it. This task rewrites it as a user guide, adds the MIT licence, rewrites the description the device shows in its plugin list, and makes the release build come out as version 1.0.0.

## Definition of Done
- [x] `README.md` is a user guide, in this order: what the plugin does (one paragraph); how to mark vanishing points (crosses, a box, a large circle for fish-eye), with the lasso and the "Draw guides" button; what each setting on the guides screen does; the toolbar "Perspective" fan; install (download `PerspectiveGuides.snplg` from the GitHub release, copy it to the `MyStyle` folder, then Settings → Apps → Plugins → Select Plugin Package, the item name seen on the device on 2026-12-10, since the firmware has no "Add Plugin" item); build from source (`npm install`, `npm test`, `npm run build:plugin`, `npm run install:device`, the exact-version option); licence. The "Test on the device" section and the prototype wording are gone.
- [x] Every setting the README describes matches the screen. The texts under each row in `ROW_DESCRIPTIONS` (`src/plan.ts`) are the starting point, since they were checked against the code ([[TASK-0032-Supernote-Style-Screen-With-Descriptions]]).
- [x] The README tells users not to draw their own marks in black with the thinnest pen width, because the plugin takes such a line for one of its guides ([[FEAT-0004-Guides-Screen-Redesign]], open question 1), unless Edwin has chosen another answer by then.
- [x] `LICENSE` at the repository root holds the standard MIT licence text with the line "Copyright (c) 2026 Edwin Dankert". `package.json` has `"license": "MIT"`.
- [x] `PluginConfig.json` `desc` says in one or two sentences what the plugin does and how to start ("Draw crosses or a box where the vanishing points are, lasso them and tap Draw guides."). It is checked on the device that the plugin list shows it in full. `author` stays "Edwin Dankert"; `name` and `pluginID` do not change. Seen 2026-12-10 on 1.0.0: the plugin's page in Settings → Apps → Plugins shows the whole description under "About This Plugin".
- [x] The build can be given an exact version name: for example `PLUGIN_VERSION=1.0.0 npm run build:plugin` writes `versionName` 1.0.0 into `PluginConfig.json` and `package.json` and still raises `versionCode` by one. Without the variable the build behaves as today. A version name lower than the current one is refused.
- [x] `SECURITY.md` says what the plugin really asks for: file read and write (`plugin.permission.FILE:READ`, `FILE:WRITE` in `PluginConfig.json`), no internet. `ROADMAP.md` moves publishing from "Later" to "Now".
- [x] The developer notes the README drops (the file layout, the `sn-plugin-lib` 0.2.5 pin and why, keeping `pluginID`) are kept, in `docs/ARCHITECTURE.md` or in the README's "Build from source".
- [x] `npm test` passes, including any test added for the exact-version option.
- [x] The README shows how the plugin works with pictures taken on the device, as Edwin asked on 2026-12-10: "The public repo readme needs pictures of the way it works ... feel free to use the ones we have created on the device as examples." At least: marks lassoed on a page, the guides screen, and finished guides (straight, curved, fish-eye), cropped to the part that matters and stored under `docs/images/` at a size GitHub shows well (about 800–1200 px wide).

## Steps
- [x] Read `App.tsx` and `src/plan.ts` for the current screen, rows and texts; draft the README from them.
- [x] Add `LICENSE`; set `license` in `package.json`.
- [x] Rewrite `desc` in `PluginConfig.json`.
- [x] Add the exact-version option to `scripts/bump-version.js` and describe it in the README and in the comment at the top of the script.
- [x] Correct `SECURITY.md` and `ROADMAP.md`.

## Acceptance checks reopened
- None on the device: the screen does not change. The plugin list entry is checked by [[TST-0006-Install-Published-Release-On-Device]].

## Notes
- Do not set `versionName` to 1.0.0 by hand: `npm run build:plugin` would then build 1.0.1 ([[TASK-0013-Bump-Version-Every-Build]]). The 1.0.0 build is made in [[TASK-0036-Publish-On-GitHub]] with the exact-version option. The CLAUDE.md rule "never `./buildPlugin.sh` alone" still holds.
- Assumption: the option is an environment variable, `PLUGIN_VERSION`, because `npm run build:plugin -- 1.0.0` would hand the argument to `./buildPlugin.sh`, not to the bump script.
- Pictures: if Edwin wants screenshots in the README ([[FEAT-0005-First-Public-Release]], open question 2), they go in `docs/images/`, taken over USB during the device checks. Without an answer, leave a heading where they would go.

## Outcome
- `README.md` is rewritten as a user guide in the order the Definition of Done gives. The settings are described with the texts of `ROW_DESCRIPTIONS`. It tells users not to draw marks in black with the thinnest pen. The developer notes (file layout, the `sn-plugin-lib` 0.2.5 pin, keeping `pluginID`) sit in "Build from source". The install steps use "Select Plugin Package", not "Add Plugin"; `docs/ARCHITECTURE.md` is corrected the same way. The release link in the README points to `github.com/edankert/supernote-perspective-guides`, which does not exist yet.
- `LICENSE` (MIT, "Copyright (c) 2026 Edwin Dankert"); `package.json` has `"license": "MIT"`, `"author"` and a new description. `PluginConfig.json` `desc` is rewritten.
- `scripts/bump-version.js` takes `PLUGIN_VERSION`: it sets that `versionName`, raises `versionCode` by one and refuses a lower or malformed value. The logic is in `nextVersion`, tested in `__tests__/bumpVersion.test.ts` (5 tests). `versionName` was not set to 1.0.0 by hand; it is 0.0.30 after the build check.
- `SECURITY.md` names the two file permissions and no internet access. `ROADMAP.md` lists publishing under "Now".
- Edwin, 2026-12-10, after the release: "That first image in the readme is terrible". `marks-and-guides.png` showed one panel with guides and one still empty. It is replaced by `two-point-box.png`, the two-point box panel cropped from `straight-from-boxes.png`.
- Edwin, 2026-12-10: "we do not need to spell out how to install this (that is a supernote thing) and the intention is for it to be available using the supernote plugin directory in inkhub." The README's Install section is now one paragraph pointing to InkHub and the release, and `install-plugins-page.png` is removed.
- Pictures, all from the device, cropped and resized to 780–1000 px wide in `docs/images/`: `marks-and-guides.png` (from q1.png), `curved-guides.png` and `fish-eye-one-cross.png` (from set5.png), `straight-from-boxes.png` (from q5.png), `layers-panel.png` (from layers1.png) and `install-plugins-page.png` (from plugins-page.png).
- Left open, so two boxes stay unticked: (1) the guides-screen picture was taken from 0.0.31 on 2026-12-10 and is in the README as `docs/images/guides-screen.png`; the lassoed-marks picture was taken the same day after Edwin drew the lasso, and is in the README as `docs/images/lasso-draw-guides.png`. It showed that "Draw guides" sits in the lasso menu's "⋯" list, not on the lasso toolbar itself, so step 2 of the README now says so. A lasso drawn over adb does nothing, because the page takes pen input only. (2) The plugin list entry (`desc`, shown in full) is checked on the device in [[TST-0006-Install-Published-Release-On-Device]].
- `npm test`: 7 suites, 236 tests pass.
