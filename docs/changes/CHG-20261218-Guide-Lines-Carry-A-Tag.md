---
type: "[[change]]"
id: CHG-20261218-Guide-Lines-Carry-A-Tag
title: "Every guide line the plugin draws carries a tag, and Replace spares other plugins' lines"
status: merged
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-16, in the Layer Tools project: \"We can update the other plugins, please suggest\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0012-Guide-Lines-Carry-A-Tag]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0073-Guide-Lines-Carry-A-Tag]]", "[[TASK-0096-Run-The-Fixes-On-The-Tablet]]"]
---

# Every guide line the plugin draws carries a tag, and Replace spares other plugins' lines

## Summary
Each line drawn by "Draw guides" or "Draw fan" now holds the text `pg1|<drawing id>|<part>` in its `userData`. The drawing id is new for each tap on the draw button. The part is `horizon`, `guide`, `vertical` or `grid`. The Layer Tools plugin can read it to move or remove only some of the guides. Guides already in notes have no tag and stay as they are.

## Impact
- Nothing changes on screen. The lines look as before.
- "Old guides: Replace" still removes untagged guides by their pen, and now also removes any `pg1` line. It leaves a line that carries another plugin's tag (`fg1|…`, `tf1|…`) alone, so a Figure Guides line in the same light grey pen on the same layer is no longer deleted.
- After a Replace the device log says how many removed lines had the tag (`PGLOG removed N old guides, M with the pg1 tag`).

## Evidence
- `npm test`: 17 suites, 700 tests passing, including the draw checks of [[TST-0013-Draws-Against-An-In-Memory-Note]] that read `userData` back from the in-memory note.
- Not yet seen on the Supernote; [[TASK-0096-Run-The-Fixes-On-The-Tablet]] checks it.
