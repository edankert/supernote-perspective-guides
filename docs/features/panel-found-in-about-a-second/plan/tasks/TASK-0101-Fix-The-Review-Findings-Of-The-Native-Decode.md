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
- [ ] Acceptance criterion 2 in the feature note, and TST-0015's Setup and Expect, describe what build 1.2.2 and later can show: the same panel sentence and the same number of lines as a build that decodes in JavaScript, on the same page. TST-0015's Setup names the build that runs it next (the 1.3.0 tablet session, [[TASK-0096-Run-The-Fixes-On-The-Tablet]]), not the probe build.
- [ ] A computer test drives `readTemplateInkMap` with a fake `NativeModules.PerspectiveTemplateDecoder`: when the module answers, its grid is used and the picture is not fetched or decoded in JavaScript; when it is missing or rejects, the JavaScript decode runs and the log says "native decode unavailable: <reason>".
- [ ] `decodeTemplateNative` checks the module's answer: `cell` equals `CELL`, and `cols` and `rows` match the width and height. A mismatch is treated like a failure: logged as "unavailable" and decoded in JavaScript.
- [ ] On the native path the progress bar plans about 1 second for "Reading the template", not 26 (the `say('template', …, 26)` calls in `src/supernote.ts`, and `DRAW_STAGES` in `src/plan.ts` if it feeds the same estimate). The JavaScript fallback keeps 26.
- [ ] [[TST-0001-Geometry-Unit-Tests]] lists FEAT-0016 in `covers:` and says that the Kotlin decode itself is checked only on the tablet (TST-0015).
- [ ] [[RISK-0004-Png-Decoding-Dependency]] names the colour hazard: `BitmapFactory` may apply a PNG's iCCP, gAMA or sRGB chunk, which the JavaScript decode ignored, so the two could disagree on a template that carries one. One template has been compared (0 cells differ).
- [ ] `npm test`, tsc and eslint pass, and `npm run build:plugin` succeeds.
