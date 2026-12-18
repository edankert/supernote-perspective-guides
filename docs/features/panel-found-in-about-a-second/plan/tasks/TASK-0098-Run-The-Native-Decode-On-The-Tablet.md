---
type: "[[task]]"
id: TASK-0098
title: "Run the native decode on the tablet"
status: done
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, answering the proposal on cockpit card 8507d776400e to probe native PNG decoding: \"Make it so.\""]
parent: "[[FEAT-0016-Panel-Found-In-About-A-Second]]"
effort: "S"
due: ""
depends: ["[[TASK-0097-Probe-Native-Template-Decoding]]"]
blocks: ["[[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]]"]
related: ["[[RISK-0004-Png-Decoding-Dependency]]"]
tests: ["[[TST-0015-Panel-Found-In-About-A-Second-On-Device]]"]
---

# Run the native decode on the tablet

Edwin installs the probe build and draws on a template page; the device log says whether the native decode loaded, how long it took, and whether it found the same ink as the JavaScript decode.

## Definition of Done
- [x] Before the session, [[TST-0015-Panel-Found-In-About-A-Second-On-Device]] is set from `draft` to `active` and its steps name the build version from [[TASK-0097-Probe-Native-Template-Decoding]].
- [x] Edwin runs [[TST-0015-Panel-Found-In-About-A-Second-On-Device]] on the Supernote. Its Evidence holds the PGTIME lines and the panel sentence, with the build version.
- [x] **Pass:** the log has "PGTIME panel: native decode N ms" with N under 2000; the ink cell counts of the two paths are equal; and the panel sentence is the same as the JavaScript path gives (the same as the 1.2.0 build on the same page).
- [x] **Fail or not loaded:** the result and the log line are recorded in [[RISK-0004-Png-Decoding-Dependency]] and in the feature note, and [[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]] stays in the backlog. If the package did not load, the JavaScript fallback must still have drawn the guides.

## Steps
- [x] Hand Edwin the build version and the steps of [[TST-0015-Panel-Found-In-About-A-Second-On-Device]].
- [x] Read the PGTIME lines from logcat (tag ReactNativeJS) and record them.

## Outcome (2026-12-18)
- Edwin ran [[TST-0015-Panel-Found-In-About-A-Second-On-Device]] on the Supernote Nomad at 13:21 with build 1.2.1 (versionCode 77). The host logged "load nativeCodePackage:.../app_1797600067029.npk" and "getPackages packageName:com.perspectiveguides.TemplateDecoderPackage", so the native package loaded.
- **Pass, all three conditions.** "PGTIME panel: native decode 573 ms (in Kotlin 253 ms)" is under 2000. "ink cells native 4422, js 4422, differ 0" shows equal counts. Both draws made 57 lines, the same as the 1.2.0 run on the same page at 13:18 and 13:19, so the panel found is the same.
- The JavaScript decode of the same picture took 25268 ms (unpack 11851, unfilter 13417). The second draw read the template from memory in 23 ms.
- Other times on these draws, for the record: getElements 1609 ms, flood fill about 750 ms, insertElements for 57 lines about 6.5 s. The insert is now the slowest step ([[RISK-0002-Line-Insert-Speed]]).
- The full log is at `/Users/edwin/.claude/jobs/b2f892a7/tmp/tst-0015-run-2026-12-18.log`.

## Notes
How the two paths are compared: on the first template read after a plugin start, the probe build decodes the template both ways and logs one line with the count of ink cells from each, and how many cells differ. The panel sentence on the screen is the second check: the same template and marks must give the same panel as before.
