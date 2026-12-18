---
type: "[[change]]"
id: CHG-20261218-Native-Template-Decode
title: "The first template read takes about 0.6 seconds, not 26"
status: merged
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, answering the proposal on cockpit card 8507d776400e to probe native PNG decoding: \"Make it so.\""]
commit: "77d5295"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0016-Panel-Found-In-About-A-Second]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0097-Probe-Native-Template-Decoding]]", "[[TASK-0098-Run-The-Native-Decode-On-The-Tablet]]", "[[TST-0015-Panel-Found-In-About-A-Second-On-Device]]", "[[RISK-0004-Png-Decoding-Dependency]]"]
---

# The first template read takes about 0.6 seconds, not 26

## Summary
The first draw on a template page after the plugin starts now reads the template in about 0.6 seconds on the Supernote. Before build 1.2.1 it took about 26 seconds. The plugin now carries a small Kotlin module, `PerspectiveTemplateDecoder.inkMapFromPng`, shipped inside the package as `app.npk`. The module has Android decode the template picture and hands back the ink cells. The JavaScript decode is still there as the fallback if the module is missing or fails; the device log then says "native decode unavailable" and why.

## Impact
- No screen changed. The "Reading the template" bar on the draw screen now fills in one step on the native path, where it used to crawl for 26 seconds.
- In 1.2.1 the plugin package grew from about 1.2 MB to 7.2 MB, because `app.npk` was about 7 MB; build 1.2.5 brings it down to 0.9 MB (see below). `npm run build:plugin` also takes longer, since gradle builds the native package (164 s for 1.2.1).
- The panel found is unchanged: both draws on the tablet made 57 lines, the same as 1.2.0 on the same page.

## Evidence
- Edwin's run on 2026-12-18 at 13:21 on the Supernote Nomad, build 1.2.1 (versionCode 77): "PGTIME panel: native decode 573 ms (in Kotlin 253 ms)", against 25268 ms for the JavaScript decode of the same picture.
- "ink cells native 4422, js 4422, differ 0". The result is in [[TST-0015-Panel-Found-In-About-A-Second-On-Device]] and in the working ledger.
- The slowest step of a draw is now inserting the lines, about 6.5 s for 57 lines ([[RISK-0002-Line-Insert-Speed]]).

## Builds 1.2.2 to 1.2.5
- **1.2.2 ([[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]]):** the native decode is the only decode that runs first. The slow JavaScript comparison that 1.2.1 ran beside it is removed, so every first draw is fast. The JavaScript decode stays as the fallback when the module is missing or fails.
- **1.2.3 ([[TASK-0101-Fix-The-Review-Findings-Of-The-Native-Decode]]):** the "Reading the template" bar plans 1 second on the native path instead of 26. The plugin also checks the module's answer before it trusts it.
- **1.2.4 ([[TASK-0102-Test-The-Kotlin-Decoder-On-The-Mac]]):** nine JUnit tests run the Kotlin ink rule and bit order on the Mac (`cd android && ./gradlew :app:testDebugUnitTest`: 9 tests, 0 failures). A fixture shared with `npm test` checks that Kotlin and JavaScript agree.
- **1.2.5 ([[TASK-0103-Ship-Only-The-Plugins-Own-Native-Code]]):** `app.npk` holds only the plugin's own classes, the manifest and the resources: 678,814 bytes instead of 7,040,030, and the `.snplg` is 902,464 bytes instead of 7,210,151. This undoes the size growth described under Impact above. `FULL_NPK=1 npm run build:plugin` builds the whole package again if a host ever needs it.
- **Tablet run of 1.2.5** (Edwin, 2026-12-18, 16:50): the host loaded the small package and found `TemplateDecoderPackage`, with no missing-class lines. The first template read took 554 ms (234 ms in Kotlin). Edwin: "that works".

## Left open
- [[TASK-0100-Remember-Template-Ink-Maps-And-Read-Early]] was dropped (Edwin, cockpit card 8c18a0df0ab1): with a read under a second, the file would save at most about 0.6 s.
