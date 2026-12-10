---
type: "[[task]]"
id: TASK-0016
title: "Find out on the device whether the plugin can read a picture of the page quickly"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"1. option, template only or all the layers underneath. 2. yes\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[RISK-0003-New-SDK-Calls]]", "[[RISK-0004-Png-Decoding-Dependency]]"]
tests: []
---

# Find out on the device whether the plugin can read a picture of the page quickly

## Definition of Done
Each answer is recorded in Notes, with the numbers the device showed:
- [x] Does `PluginFileAPI.generateNoteTemplatePng` make a PNG of the page's template, and where can the plugin write it? Answer: yes, in 971 ms, into the plugin's own folder (`PluginManager.getPluginDirPath()`, `/data/user/0/com.ratta.supernote.pluginhost/files/plugins/…`). `getNotePageTemplate` returns the template's name ("user_Comic-Template-Note") and an md5, which can key a cache.
- [x] Can the plugin read that file's bytes (for example `fetch('file://…')`), and how long does it take? Answer: yes, `fetch('file://…')` works: 180,387 bytes in 200–340 ms for the template, 1,040,222 bytes in 1.1 s for a full page.
- [x] How long does decoding the PNG to pixels take in the plugin, for the template and for `generateNotePng` (types 0 and 1)? Is `generateNotePng` type 0 the drawn layers without the template? Answer: far too slow to do on every draw. `upng-js` took 20.8 s to decode the template and 5.5 s more to convert it to RGBA (26.5 s in all); a full page took 28.5 s. Types 0 and 1 gave identical files (1,040,222 bytes), so `type` seems to be ignored and both include the template. All three pictures are 1920 × 2560 RGBA with 8 bits per channel.
- [x] Walking outward from the lassoed marks over the template's pixels, does the plugin find the box Edwin's marks sit in? Answer: not yet. The ink rule was wrong: the pictures are opaque, so "alpha above 128 is ink" made every pixel ink (4,912,640 of 4,915,200) and the box collapsed to the centre point. The rule must be "opaque and dark". The search itself took 2 ms.
- [x] Probe code removed, or kept off `main`, when this closes. Evidence: `src/probe.ts`, `src/upng-js.d.ts`, `BUTTON_PROBE`, the Probe button in `index.js` and the `ProbeScreen` block in `App.tsx` are deleted; `grep PROBE` over `App.tsx index.js src __tests__` finds nothing. `src/pixels.ts` stays with the ink rule "opaque and dark" (`isInkPixel`, tested). The `upng-js` dependency is gone.

## Notes
A temporary "Probe" lasso button runs the experiments and shows the raw results, as in [[TASK-0007-Device-Probe-Shapes-And-Layers]]. Edwin opens a note with his box template, draws an X inside one box, lassoes it, taps "Probe" and leaves the screen open; the agent reads the results over USB. The probe writes only PNG files outside his notes and never changes a note.

Built in version 0.0.13 (2026-12-10), not yet run on the device. The "Probe" lasso button (id 500) opens a screen with six buttons, in this order: `templatePng`, `readBytes`, `decodeTemplate`, `findBox`, `notePng0`, `notePng1`. Results show newest first as raw JSON with timings. PNGs go first to the folder `PluginManager.getPluginDirPath()` returns, then to `/sdcard/Download/PerspectiveGuidesProbe/`; the first one that works is reported as `folderChosen`. The probe calls no insert, layer or save API. It asks for the file read and write permissions, which the plugin already uses. Probe code lives in `src/probe.ts`, `src/upng-js.d.ts`, the `ProbeScreen` block in `App.tsx`, `BUTTON_PROBE` in `src/buttons.ts` and the last button in `index.js`; every line is marked "PROBE (TASK-0016)". The pixel search in `src/pixels.ts` (10 unit tests in `__tests__/pixels.test.ts`) is not probe code and stays.

## Results (Edwin's Probe.note with his comic template, 2026-12-10, version 0.0.13)
Raw numbers are in the ticked boxes above. What follows for [[TASK-0017-Guides-Stop-At-Template-Lines]]:
- Read the template once per template and keep the result. `getNotePageTemplate` gives an md5 for each template, so the plugin can save a small ink map (for example one cell per 4 × 4 pixels, a cell is ink if any of its pixels is) in its own folder, and reuse it. Only the first draw on a new template pays the decode time.
- Decoding needs to be faster even for that one time: skip the RGBA conversion (the data is already RGBA), and try `pako` directly with a tight unfilter loop instead of `UPNG.decode`.
- "All layers below" should not decode a full page on every draw (28.5 s). Use the strokes' own points from `PluginFileAPI.getElements` as lines to stop at instead. That call has not run on the device yet.
- The ink rule in `src/pixels.ts` must be "opaque and dark".

## Closed
Closed 2026-12-10. The probe code is removed (version 0.0.14); `src/pixels.ts` stays with the fixed ink rule. The findings are built into [[TASK-0017-Guides-Stop-At-Template-Lines]].
