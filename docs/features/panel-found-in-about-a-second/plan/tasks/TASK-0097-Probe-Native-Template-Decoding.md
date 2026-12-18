---
type: "[[task]]"
id: TASK-0097
title: "Probe native decoding of the template picture"
status: backlog
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, answering the proposal on cockpit card 8507d776400e to probe native PNG decoding: \"Make it so.\"", "Edwin, 2026-12-18, his reason: \"The reason why I think this is currently not fast enough is because it seems to be extremely fast to paint the page + panels on the composition guides settings screen (this must have read the data and then have taken that data and parsed it and displayed it on this page) but really slow to then parse it again and identify the panels. So, yes we need to find a faster way to parse this data, do we need this javascript utility for this can we not just write this ourselves?\""]
parent: "[[FEAT-0016-Panel-Found-In-About-A-Second]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0098-Run-The-Native-Decode-On-The-Tablet]]"]
related: ["[[RISK-0004-Png-Decoding-Dependency]]", "[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[TASK-0046-Show-Progress-While-Drawing]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0015-Panel-Found-In-About-A-Second-On-Device]]"]
---

# Probe native decoding of the template picture

The plugin gets a small Android module that decodes the template picture in native code and returns the ink cells. The JavaScript decode stays as the fallback. Edwin's "Make it so" (2026-12-18) starts this task now.

## Definition of Done
- [ ] A Kotlin native module in `android/app/src/main/java/com/perspectiveguides/` has one method, `inkMapFromPng(path, cell)`, and a `ReactPackage` for it is registered in `MainApplication.kt`.
- [ ] The method decodes the PNG with `BitmapFactory`, reads the pixels, and marks a cell as ink when any pixel in it is ink, with the same rule and the same 4 × 4 pooling as `isInkPixel` and `inkMapRows` in `src/pixels.ts` (alpha above 128 and `299r + 587g + 114b` below 128000). It returns the cells compactly (for example a base64 bitset, one bit per cell, row by row), with `width`, `height`, `cols`, `rows` and the time it took in ms.
- [ ] A wrapper in `src/supernote.ts` calls the method when `NativeModules` has it and turns the result into the same `CellGrid` the JavaScript decode makes. It logs "PGTIME panel: native decode N ms". When the module is missing or the call throws, it logs "PGTIME panel: native decode unavailable: <reason>" and decodes in JavaScript as today.
- [ ] For the tablet comparison, the first template read after a plugin start also runs the JavaScript decode once and logs the count of ink cells from both paths, for example "PGTIME panel: ink cells native 41230, js 41230, differ 0". This debug comparison is removed in [[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]].
- [ ] The unpacking of the bitset is a pure function in `src/pixels.ts`. A computer test in `__tests__/pixels.test.ts` packs `inkMapFromRaw`'s result for a small PNG fixture into a bitset the way the Kotlin code does, unpacks it, and gets the same `CellGrid`. The decode itself runs only on Android, so only the tablet can test it; the test note says so.
- [ ] `npm run build:plugin` succeeds on the Mac. The generated `PluginConfig.json` has `"nativeCodePackage": "/app.npk"`, and the `.snplg` holds `app.npk` (check with `unzip -l build/outputs/PerspectiveGuides.snplg`). The build time before and after is recorded in Notes.
- [ ] `npm test` passes, and the new plugin version is handed to Edwin for [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]].

## Steps
- [ ] Read `buildPlugin.sh` (the native scan near line 426 and the gradle step near line 504) to confirm what it looks for, then write the module and the package in Kotlin.
- [ ] Write the wrapper and the fallback in `src/supernote.ts`, inside `readTemplateInkMap`; keep `decodeTemplate` as the JavaScript path. The "Reading the template" progress step fills in one go on the native path.
- [ ] Write the bitset unpacking and its test.
- [ ] Run `npm run build:plugin`, check `PluginConfig.json` and the package contents, and time the build.
- [ ] **Risk scan, two triggers apply:** a new build step (gradle builds an APK inside `npm run build:plugin`, so every build takes longer) and a new artifact in the package (`app.npk`). Update [[RISK-0004-Png-Decoding-Dependency]] with the native module, the build time, and the new hazard that PluginHost may not load the package; add this task to its mitigation.
- [ ] Update `docs/ARCHITECTURE.md`: the line for `android/` (line 41) now says it holds the template decoder, and the Kotlin file gets its own line.

## Notes
- The PNG is the one `generateNoteTemplatePng` writes into the plugin's own folder; the path the wrapper passes is the path `readTemplateInkMap` already builds. The file is deleted after the read, as today.
- `BitmapFactory` may return a premultiplied bitmap. For a template's opaque pixels this changes nothing, but set `inPremultiplied = false` so semi-transparent pixels give the same colour values as the PNG bytes.
- Reading the pixels with `getPixels` into one `IntArray` of 1920 × 2560 is about 20 MB; reading a band of rows at a time keeps memory lower. Either is fine for the probe.
- The ink cell count compared on the tablet should be equal. A small difference would point at premultiplied alpha or colour conversion in `BitmapFactory`; record it in [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]] rather than guess.
