---
type: "[[test]]"
id: TST-0015
title: "The panel is found in about a second on a Supernote"
status: active
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, answering the proposal on cockpit card 8507d776400e to probe native PNG decoding: \"Make it so.\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button, first draw on a template page after a plugin restart"
command: ""
last_verified: ""
covers: ["[[FEAT-0016-Panel-Found-In-About-A-Second]]"]
issues: []
tasks: ["[[TASK-0098-Run-The-Native-Decode-On-The-Tablet]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0007-Drawn-Panels-On-Device]]"]
area: "Panels"
after: ["[[TST-0007-Drawn-Panels-On-Device]]"]
---

# The panel is found in about a second on a Supernote

## Purpose
Shows on the device that the plugin's native module decodes the template picture in under 2 seconds and finds the same panel as a decode in JavaScript did.

## Setup
A note page with a comic template of several panels, and the build of the 1.3.0 tablet session ([[TASK-0096-Run-The-Fixes-On-The-Tablet]]) installed; any build from 1.2.2 on shows what is checked here. Note, from build 1.2.0 or earlier or from the tablet's notes, the panel sentence and the number of guide lines that the same page and crosses gave. The Supernote is connected by USB, so logcat (tag ReactNativeJS) can be read. Before the steps, restart the plugin, so its memory of templates read is empty; for example, restart the Supernote.

## Steps
1. Draw two crosses inside one template box. Lasso them and tap "Draw guides".
2. Tap the draw button and wait for the guides.
3. Note the panel sentence on the screen.
4. Read the PGTIME lines for this draw from logcat.

## Expect
- The screen shows "Reading the template" briefly, and the guides fill the box the crosses are in.
- The log has "PGTIME panel: native decode N ms" with N under 2000, not "native decode unavailable".
- The panel sentence and the number of guide lines are the same as the 1.2.0 build gave for the same page and crosses (build 1.2.0 decoded in JavaScript). The shipped build no longer runs the JavaScript decode beside the native one, so it logs no count of ink cells to compare.

## Not this check
- Whether the panel is the right one for a drawn or a whited-out line: that is [[TST-0007-Drawn-Panels-On-Device]].
- The time of the rest of the draw (inserting lines): that is [[RISK-0002-Line-Insert-Speed]].

## Evidence (fill after running)
- Build 1.2.1 (versionCode 77), run by Edwin on 2026-12-18 at 13:21 on the Supernote Nomad, a comic-template page; the device log was read over USB. The result is in the working ledger for the Supernote as a pass.
- The package loaded: "load nativeCodePackage:.../app_1797600067029.npk" and "getPackages packageName:com.perspectiveguides.TemplateDecoderPackage".
- First draw after a plugin start: "PGTIME panel: native decode 573 ms (in Kotlin 253 ms)", under 2000. The JavaScript decode of the same picture took 25268 ms (unpack 11851, unfilter 13417).
- "ink cells native 4422, js 4422, differ 0".
- Both draws made 57 lines, the same as the 1.2.0 build on the same page at 13:18 and 13:19, so the panel is the same. The second draw read the template from memory in 23 ms.
- Other times: getElements 1609 ms, flood fill about 750 ms, insertElements for 57 lines about 6.5 s.
- Build 1.2.5 (versionCode 81, md5 b34746437a1794a4156aafb9c332360f), run by Edwin on 2026-12-18 at 16:50 on the Nomad; the device log was read over USB. This build ships an `app.npk` of 678,814 bytes instead of 7,040,030. The result is in the working ledger as a second pass.
- The small package loaded: "load nativeCodePackage:.../app_1797612620278.npk" and "getPackages packageName:com.perspectiveguides.TemplateDecoderPackage", with no ClassNotFound or "Failed to load" lines.
- First draw after a plugin start: "PGTIME panel: native decode 554 ms (in Kotlin 234 ms)", under 2000; template 1212 ms in all, getElements 45 ms, flood fill 145 ms, cut guides 102 ms, makeElements for 57 lines 143 ms, insertElements for 57 lines 4462 ms. Edwin: "that works".
