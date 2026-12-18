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
- The plugin package grows from about 1.2 MB to 7.2 MB, because `app.npk` is about 7 MB. `npm run build:plugin` also takes longer, since gradle builds the native package (164 s for 1.2.1).
- The panel found is unchanged: both draws on the tablet made 57 lines, the same as 1.2.0 on the same page.

## Evidence
- Edwin's run on 2026-12-18 at 13:21 on the Supernote Nomad, build 1.2.1 (versionCode 77): "PGTIME panel: native decode 573 ms (in Kotlin 253 ms)", against 25268 ms for the JavaScript decode of the same picture.
- "ink cells native 4422, js 4422, differ 0". The result is in [[TST-0015-Panel-Found-In-About-A-Second-On-Device]] and in the working ledger.
- The slowest step of a draw is now inserting the lines, about 6.5 s for 57 lines ([[RISK-0002-Line-Insert-Speed]]).

## Left open
- [[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]] makes the native decode permanent and shares it with the other panel plugins; it removes the JavaScript comparison that 1.2.1 still runs on the first read.
- [[TASK-0100-Remember-Template-Ink-Maps-And-Read-Early]] may not be worth building now that the read takes under a second; it waits for Edwin's decision.
