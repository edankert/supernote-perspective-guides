---
type: "[[task]]"
id: TASK-0097
title: "Probe native decoding of the template picture"
status: done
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
- [x] A Kotlin native module in `android/app/src/main/java/com/perspectiveguides/` has one method, `inkMapFromPng(path, cell)`, and a `ReactPackage` for it is registered in `MainApplication.kt`.
- [x] The method decodes the PNG with `BitmapFactory`, reads the pixels, and marks a cell as ink when any pixel in it is ink, with the same rule and the same 4 × 4 pooling as `isInkPixel` and `inkMapRows` in `src/pixels.ts` (alpha above 128 and `299r + 587g + 114b` below 128000). It returns the cells compactly (for example a base64 bitset, one bit per cell, row by row), with `width`, `height`, `cols`, `rows` and the time it took in ms.
- [x] A wrapper in `src/supernote.ts` calls the method when `NativeModules` has it and turns the result into the same `CellGrid` the JavaScript decode makes. It logs "PGTIME panel: native decode N ms". When the module is missing or the call throws, it logs "PGTIME panel: native decode unavailable: <reason>" and decodes in JavaScript as today.
- [x] For the tablet comparison, the first template read after a plugin start also runs the JavaScript decode once and logs the count of ink cells from both paths, for example "PGTIME panel: ink cells native 41230, js 41230, differ 0". This debug comparison is removed in [[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]].
- [x] The unpacking of the bitset is a pure function in `src/pixels.ts`. A computer test in `__tests__/pixels.test.ts` packs `inkMapFromRaw`'s result for a small PNG fixture into a bitset the way the Kotlin code does, unpacks it, and gets the same `CellGrid`. The decode itself runs only on Android, so only the tablet can test it; the test note says so.
- [x] `npm run build:plugin` succeeds on the Mac. The generated `PluginConfig.json` has `"nativeCodePackage": "/app.npk"`, and the `.snplg` holds `app.npk` (check with `unzip -l build/outputs/PerspectiveGuides.snplg`). The build time before and after is recorded in Notes.
- [x] `npm test` passes, and the new plugin version is handed to Edwin for [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]].

## Steps
- [x] Read `buildPlugin.sh` (the native scan near line 426 and the gradle step near line 504) to confirm what it looks for, then write the module and the package in Kotlin.
- [x] Write the wrapper and the fallback in `src/supernote.ts`, inside `readTemplateInkMap`; keep `decodeTemplate` as the JavaScript path. The "Reading the template" progress step fills in one go on the native path.
- [x] Write the bitset unpacking and its test.
- [x] Run `npm run build:plugin`, check `PluginConfig.json` and the package contents, and time the build.
- [x] **Risk scan, two triggers apply:** a new build step (gradle builds an APK inside `npm run build:plugin`, so every build takes longer) and a new artifact in the package (`app.npk`). Update [[RISK-0004-Png-Decoding-Dependency]] with the native module, the build time, and the new hazard that PluginHost may not load the package; add this task to its mitigation.
- [x] Update `docs/ARCHITECTURE.md`: the line for `android/` (line 41) now says it holds the template decoder, and the Kotlin file gets its own line.

## Notes
- The PNG is the one `generateNoteTemplatePng` writes into the plugin's own folder; the path the wrapper passes is the path `readTemplateInkMap` already builds. The file is deleted after the read, as today.
- `BitmapFactory` may return a premultiplied bitmap. For a template's opaque pixels this changes nothing, but set `inPremultiplied = false` so semi-transparent pixels give the same colour values as the PNG bytes.
- Reading the pixels with `getPixels` into one `IntArray` of 1920 × 2560 is about 20 MB; reading a band of rows at a time keeps memory lower. Either is fine for the probe.
- The ink cell count compared on the tablet should be equal. A small difference would point at premultiplied alpha or colour conversion in `BitmapFactory`; record it in [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]] rather than guess.

## Outcome
- Built `TemplateDecoderModule.kt` (module name `PerspectiveTemplateDecoder`, method `inkMapFromPng(path, cell)`, decodes on its own thread, reads 64 rows at a time, bitset is base64, lowest bit first) and `TemplateDecoderPackage.kt`, registered in `MainApplication.kt`.
- `readTemplateInkMap` in `src/supernote.ts` tries the native decode first (`decodeTemplateNative`) and falls back to the JavaScript decode with the "native decode unavailable" log line. The first read after a plugin start also runs the JavaScript decode and logs "ink cells native N, js N, differ D". The "Reading the template" bar jumps to full on the native path.
- `unpackInkBits` in `src/pixels.ts` is tested in `__tests__/pixels.test.ts` against `inkMapFromRaw`. `npm test`: 14 suites, 632 tests passed; `tsc` and `eslint` clean.
- `npm run build:plugin` made version 1.2.1 (versionCode 77) in 164 s. The `.snplg` holds `app.npk` (7.0 MB, its `classes14.dex` holds the module), and the generated `PluginConfig.json` has `nativeCodePackage` and `reactPackages`. The build time before the native module was not measured; the gradle step is the whole addition.
- Reading chosen: in the timings, `readMs` now covers the native decode on the native path and `decodeMs` is near zero; the PGTIME native line gives the real figure.
- Not done here: nothing was sent to the tablet; [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]] runs 1.2.1 there. Not ticked by evidence on the tablet: none of this task's boxes needed it.

## Closed (2026-12-18)
- The tablet run in [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]] passed on 1.2.1, so this task is done. The first template read took 573 ms natively, against 25268 ms for the JavaScript decode of the same picture.

## Handoff (2026-12-18)
- **Done:** the native decoder and its JavaScript fallback are built and committed (77d5295). Build 1.2.1 is in `build/outputs/PerspectiveGuides.snplg` with `app.npk` inside it. `npm test`: 14 suites, 632 passed.
- **Why the status is doing, not done:** every box is ticked, but validate-docs refuses `done` while TST-0015, the acceptance check covering this task, has no ledger verdict (VERIFY-ACCEPTANCE). The task closes with TASK-0098.
- **Next:** Edwin installs 1.2.1 (`npm run install:device` with the tablet connected), restarts the plugin, draws on a template page twice, and says when. Then read `adb logcat -d | rg PGTIME`: pass if "PGTIME panel: native decode" is under 2000 ms, the ink-cell counts of the native and JavaScript decodes match, and the panel sentence is unchanged. Record the result in the ledger for TST-0015, then set this task and TASK-0098 done.
- **Set aside:** writing our own JavaScript decoder (the slowness is the tablet's JavaScript engine, and half of the 26 s is already our own code); restricting panels to straight lines for speed (not needed if the native decode works).
- **After the tablet run:** Edwin decided on 2026-12-18 (card 718b75e9a0f9) that [[TASK-0100-Remember-Template-Ink-Maps-And-Read-Early]] waits for it; if the native decode takes well under a second, it may not be worth building.
- **Edwin's decisions, in his words:** "let's try and build a native solution" (card 646c352f1070); "Probe + cache ... It depends on where these saved files are going to exist and how many we expect" (card 8507d776400e); and "Make it so." (2026-12-18, to the proposal on card 8507d776400e to probe native PNG decoding).
