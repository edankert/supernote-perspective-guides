---
type: glossary
id: GLOSSARY
status: active
owner: team:docs
created: 2026-01-26
updated: 2026-12-12
tags: [glossary]
---

# Glossary

## Words for the drawing
- **vanishing point**: the point on the page where parallel lines in the scene appear to meet.
- **horizon**: the line through the vanishing points at eye level. It is level unless the marks tilt it.
- **guide**: one line the plugin draws to sketch along.
- **fan**: the set of guide lines drawn outward from one vanishing point.
- **mark**: what the user draws to show where a vanishing point is, always made of straight lines.
- **cross**: a mark of two short lines that cross; the vanishing point is where they cross.
- **box**: a mark drawn as a box in perspective; its leaning sides point to the vanishing points.
- **frame**: a level rectangle the user draws from four lines; the guides stay inside it.
- **panel**: the area the guides fill: a frame, a box of the template, or the whole page.
- **template**: the page's printed background, for example a comic page with panel boxes.
- **straight guides**: ordinary perspective, in which every guide is a ruler line.
- **curved guides**: guides that bend as a wide-angle lens bends straight lines.
- **fish-eye**: curved guides from one vanishing point.
- **four-point**: curved guides through four points: far left, far right, top and bottom of the view.
- **spoke**: in fish-eye guides, a line running out from the vanishing point.
- **upright lines**: the evenly spaced lines for walls and posts, at right angles to the horizon. The screen calls them "Vertical lines".
- **floor grid**: lines across the floor that get closer together toward the horizon, the way equal steps do.
- **lines across**: the floor grid's own lines, parallel to the horizon.
- **tilt**: the angle of a horizon that is not level; the upright lines lean by the same angle.

## Words for the Supernote
- **straight line**: a pen stroke the Supernote has straightened. Its name on the device is "Smart Straight Line". These are the only lines the plugin reads as marks.
- **lasso**: the Supernote's selection tool; the "Draw guides" item is in its menu.
- **element**: one stored item on a page: a stroke, a straight line, a picture. Each guide is one element.
- **layer**: a sheet of a note's page that can be hidden or deleted on its own. The guides go on a layer called "Guides".
- **Guides layer**: the layer the plugin draws on unless the user picks another.
- **PluginHost**: the Supernote system app that runs plugins inside NOTE and DOC.
- **plugin package**: the `.snplg` file a build writes and a Supernote installs.
- **MyStyle**: the folder on the Supernote where a plugin package is put to install it.
- **InkHub**: the plugin directory on the Supernote, where owners find and install plugins.
- **EMR coordinates**: the pen digitiser's own units, used by `sn-plugin-lib` 0.1.65 and earlier instead of page pixels.
- **page pixels**: the units the code works in: 1920 × 2560 to a page, from the top-left corner.

## Words for the documentation system
- **workflow**: A canonical “front door” activity documented under `workflows/`.
- **feature**: A work package (goal + scope + acceptance) tracked under `features/`.
- **issue**: A problem/gap/bug tracked under `issues/`.
- **change note**: A “what changed and why” record under `changes/`.
- **release test**: Testing a release by hand, check by check. Until 2026-09-27 it was called the walk (project-os-dev ADR-0050).
- **release test sheet**: The generated document a release is tested from — the changed screens first, then every owed check in order with its setup, steps and expected result inline (`tools/instructions/TESTING.md`, "The release test").
- **tester**: The person doing the release test.
- **section**: A group of checks that share one setup state — one build, one account tier, one piece of hardware on the bench — tested in one go.
- **what changed**: The release test sheet's first part: the screens this release changed, one sentence per change, with the screen at the last release beside the screen now.
- **result**: What a tester records for a check: pass, fail, partial, question, blocked, N/A or excused. A ledger entry stores it under `result`.
- **test kind**: Feature, regression or automated: which of the three kinds a check is, derived from its `covers:` and `command:`.
- **procedure**: A written script for one section — the setup stated once, then numbered steps, each naming the screen it happens on. One file per section under `docs/tests/acceptance/release-test/`.
- **owed part**: One numbered step of a check this platform still owes, which is what a procedure is counted against. A check whose steps are not numbered is one part.
- **expectation tag**: A label such as `TST-0648.4` on a line of a procedure step, saying that line satisfies step 4 of that check.
- **section order**: `docs/tests/acceptance/RELEASE-TEST.md`, the one file per project that authors the order of the sections.
