---
type: "[[task]]"
id: TASK-0101
title: "Fix the review findings of the native decode: a tablet check the shipped build can pass, tests for the native branch, and a bar that expects a fast read"
status: doing
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["FEAT-0016 independent review, round 1, 2026-12-18 (two reviewers): changes requested"]
parent: "[[FEAT-0016-Panel-Found-In-About-A-Second]]"
effort: "S"
due: ""
depends: ["[[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]]"]
blocks: []
related: ["[[RISK-0004-Png-Decoding-Dependency]]", "[[TASK-0046-Show-Progress-While-Drawing]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0015-Panel-Found-In-About-A-Second-On-Device]]"]
---

# Fix the review findings of the native decode

The independent review of [[FEAT-0016-Panel-Found-In-About-A-Second]] found no fault in the code, but asked for changes. The tablet check and acceptance criterion 2 ask for a log line that build 1.2.2 no longer writes. No computer test drives the native branch of `readTemplateInkMap`. And the progress bar still plans 26 seconds for reading the template when the native decode takes about half a second. The findings are in the feature note, "Review".

## Definition of Done
- [x] Acceptance criterion 2 in the feature note, and TST-0015's Setup and Expect, describe what build 1.2.2 and later can show: the same panel sentence and the same number of lines as a build that decodes in JavaScript, on the same page. TST-0015's Setup names the build that runs it next (the 1.3.0 tablet session, [[TASK-0096-Run-The-Fixes-On-The-Tablet]]), not the probe build.
- [x] A computer test drives `readTemplateInkMap` with a fake `NativeModules.PerspectiveTemplateDecoder`: when the module answers, its grid is used and the picture is not fetched or decoded in JavaScript; when it is missing or rejects, the JavaScript decode runs and the log says "native decode unavailable: <reason>".
- [x] `decodeTemplateNative` checks the module's answer: `cell` equals `CELL`, and `cols` and `rows` match the width and height. A mismatch is treated like a failure: logged as "unavailable" and decoded in JavaScript.
- [x] On the native path the progress bar plans about 1 second for "Reading the template", not 26 (the `say('template', …, 26)` calls in `src/supernote.ts`, and `DRAW_STAGES` in `src/plan.ts` if it feeds the same estimate). The JavaScript fallback keeps 26.
- [x] [[TST-0001-Geometry-Unit-Tests]] lists FEAT-0016 in `covers:` and says that the Kotlin decode itself is checked only on the tablet (TST-0015).
- [x] [[RISK-0004-Png-Decoding-Dependency]] names the colour hazard: `BitmapFactory` may apply a PNG's iCCP, gAMA or sRGB chunk, which the JavaScript decode ignored, so the two could disagree on a template that carries one. One template has been compared (0 cells differ).
- [x] `npm test`, tsc and eslint pass, and `npm run build:plugin` succeeds.

## Outcome
Done in build 1.2.3 (versionCode 79). Its package holds `app.npk` and `PluginConfig.json` has `"nativeCodePackage": "/app.npk"`.

- **Tablet check.** Criterion 2 in FEAT-0016 and TST-0015's Setup and Expect now ask for the same panel sentence and the same number of guide lines as the 1.2.0 build gave on the same page. TST-0015's Setup names the 1.3.0 tablet session, not the probe build.
- **Test of the native branch.** `__tests__/native-decode.test.ts` drives `prepareTemplateRegion` (which calls `readTemplateInkMap`) through a fake `NativeModules.PerspectiveTemplateDecoder`. When the module answers, its grid is used, the picture is not fetched and the JavaScript decode does not run. When the module is missing, rejects, or answers a wrong cell size or grid size, the JavaScript decode runs and the log says "native decode unavailable: <reason>".
- **Answer check.** `decodeTemplateNative` throws, and so falls back, unless `cell` equals `CELL` and `cols` and `rows` match the width and height.
- **Bar.** `TEMPLATE_SECONDS_NATIVE` (1) and `TEMPLATE_SECONDS_JS` (26) are in `src/plan.ts`; `DRAW_STAGES` plans 1 for the template. When the module fails, `readTemplateInkMap` says 26 before the JavaScript decode starts, and `App.tsx` passes that figure to `drawShare` as `templateSeconds`, so the later steps keep the right share.
- **Notes.** TST-0001 covers FEAT-0016 and says the Kotlin decode is checked only on the tablet. RISK-0004 has a section on the colour hazard.
- **Tests.** `npm test`: 15 suites, 637 tests, all pass. `tsc --noEmit` is clean. eslint reports no errors in the changed files (the repo has older warnings and errors elsewhere).
- **Reading chosen.** "About 1 second" is 1 as the planned native time, because the 573 ms measured on the tablet rounds to it. The decode is not run on the tablet here.
