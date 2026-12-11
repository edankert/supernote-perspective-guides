---
type: "[[task]]"
id: TASK-0042
title: "Find out on the device whether the plugin can save the page picture as a custom template"
status: deferred
phase: "[[PHASE-999-Parking-Lot]]"
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Suggested 2026-12-11 with the drawn-panels fix: a cheap probe to see whether a later \"Save page as template\" could turn a finished panel layout into a clean template. Writing a test file in MyStyle on Edwin's device is agreed, provided it is deleted afterwards."]
parent: ""
origin: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0016-Probe-Page-Pictures]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: []
---

# Find out on the device whether the plugin can save the page picture as a custom template

Lower priority than [[TASK-0040-Panel-Edges-From-The-Page]] and [[TASK-0041-Run-Drawn-Panels-On-Device]]. The outcome decides whether a "Save page as template" follow-up exists; no follow-up is planned until then.

## Definition of Done
Each answer is recorded in Notes, with what the device showed:
- [ ] Can `PluginFileAPI.generateNotePng` write the page picture into the Supernote's custom template folder (`/sdcard/MyStyle/`, or the subfolder Edwin's templates use, such as `/sdcard/MyStyle/a5/Panels/`)? If not, the error it gives.
- [ ] Does the picture hold the template and every layer, including white cover-ups as white? Does it also hold the plugin's guides (which a clean template would not want), and can a layer be left out?
- [ ] Is the picture the page's size (1920 × 2560 on Edwin's device) and does the device's template picker list it as a template?
- [ ] The probe's test file is deleted afterwards, and a listing of the folder shows it gone. Nothing else in `MyStyle` is changed.
- [ ] The probe code is removed, or kept off `main`, when this closes, as in [[TASK-0016-Probe-Page-Pictures]].
- [ ] Notes ends with a one-line outcome: "a follow-up is possible" (and what it would need), or "no follow-up" (and why).

## Steps
- [ ] Add a temporary probe button that calls `generateNotePng` with a path in `MyStyle` and a file name that cannot clash with Edwin's templates (for example `PerspectiveGuides-probe-delete-me.png`). Never overwrite an existing file.
- [ ] Edwin opens his comic page with a split and a merged panel and taps the button. Read the result and the file over USB.
- [ ] Check the template picker with Edwin.
- [ ] Delete the test file (over USB, `adb shell rm` on that exact path), and list the folder to confirm.
- [ ] Remove the probe code.

## Notes
[[TASK-0016-Probe-Page-Pictures]] found that `generateNotePng` types 0 and 1 gave identical 1920 × 2560 pictures that include the template, and that the plugin has written PNGs only into its own folder so far.

Deferred 2026-12-11. Edwin: "Let's park the template saving for now, this works satisfactory." Moved out of [[FEAT-0006-Panels-Drawn-On-The-Page]] so that feature can close for 1.1.0; it waits in [[PHASE-999-Parking-Lot]].
