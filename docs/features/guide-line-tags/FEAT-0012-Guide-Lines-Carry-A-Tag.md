---
type: "[[feature]]"
id: FEAT-0012
title: "Every guide line carries a tag that names its drawing and its part"
status: planned
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-16, in the Layer Tools project: \"We can update the other plugins, please suggest\"; and to the question whether Tone Fill and Perspective Guides take the shared tag: \"1. yes\"", "Edwin, 2026-12-17, cockpit card 99d4db789a1d, on what goes into 1.3.0: \"And FEAT 0012 and possibly more.\""]
goal: "Each new guide line says that it is a Perspective Guides line, which draw it came from and what kind of line it is, so Layer Tools can move or remove only some of the guides."
requirements: []
tasks: ["[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]", "[[FEAT-0010-Line-Width]]"]
---

# Every guide line carries a tag that names its drawing and its part

This feature holds [[TASK-0073-Guide-Lines-Carry-A-Tag]]. Edwin planned it into 1.3.0 on 2026-12-17. The build order across all of 1.3.0 is in the plan of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]: TASK-0073 comes after the four fixes and before [[FEAT-0010-Line-Width]], which needs the tag to know its own wide lines. The look on the tablet is in [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. The task was first filed under [[FEAT-0004-Guides-Screen-Redesign]]. It moved here on 2026-12-17, when FEAT-0004 was finished, because the tag is not part of the guides screen.

## Findings
- The form, the parts and what must keep working are in TASK-0073.
- Figure Guides already writes the same form with its own mark; its `src/tag.ts` is the working example.
- The form is explained in the Layer Tools repository, `docs/reference/REF-0001-Tagging-What-A-Plugin-Draws.md`.

## Open questions
- None. TASK-0073 is ready to build.
