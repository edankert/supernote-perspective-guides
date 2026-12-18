---
type: "[[test]]"
id: TST-0015
title: "The panel is found in about a second on a Supernote"
status: draft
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
Shows on the device that the plugin's native module decodes the template picture in under 2 seconds and finds the same panel as the JavaScript decode.

## Setup
A note page with a comic template of several panels, and the probe build from [[TASK-0097-Probe-Native-Template-Decoding]] installed. The Supernote is connected by USB, so logcat (tag ReactNativeJS) can be read. Before the steps, restart the plugin, so its memory of templates read is empty; for example, restart the Supernote.

## Steps
1. Draw two crosses inside one template box. Lasso them and tap "Draw guides".
2. Tap the draw button and wait for the guides.
3. Note the panel sentence on the screen.
4. Read the PGTIME lines for this draw from logcat.

## Expect
- The screen shows "Reading the template" briefly, and the guides fill the box the crosses are in.
- The log has "PGTIME panel: native decode N ms" with N under 2000, not "native decode unavailable".
- The log line comparing the two decodes shows the same count of ink cells for native and JavaScript, and 0 cells that differ.
- The panel sentence is the same as the 1.2.0 build gives for the same page and crosses.

## Not this check
- Whether the panel is the right one for a drawn or a whited-out line: that is [[TST-0007-Drawn-Panels-On-Device]].
- The time of the rest of the draw (inserting lines): that is [[RISK-0002-Line-Insert-Speed]].

## Evidence (fill after running)
- Not run yet.
