---
type: "[[change]]"
id: CHG-20261217-First-Public-Release
title: "Perspective Guides 1.0.0 is public on GitHub"
status: merged
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-10: \"GitHub, MIT, keep my name, go ahead\"", "Edwin, 2026-12-10: \"publish now, we can do the rest in 1.0.1\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0005-First-Public-Release]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[REL-0001-v1.0.0]]", "[[TST-0006-Install-Published-Release-On-Device]]", "[[TASK-0036-Publish-On-GitHub]]"]
---

# Perspective Guides 1.0.0 is public on GitHub

## Summary
Any Supernote owner can now download Perspective Guides 1.0.0 from a public GitHub release and install it. Before 2026-12-10 only Edwin had the file. The repository https://github.com/edankert/supernote-perspective-guides is public under the MIT licence, release v1.0.0 carries `PerspectiveGuides.snplg` (md5 f8cfefec29560fd2af727d12c57bc2e0), and the plugin was also uploaded to InkHub from the device. The developer-only buttons ("Probe curves", "Inspect shapes") and the draw read-out are gone from this build, and the `docs/` notes are published with the code.

## Impact

- No screen changed in this note. The screens that changed with the release are recorded in the change notes of [[REL-0001-v1.0.0]]. What changed here is who can install the plugin and which developer buttons ship.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: not-applicable

## Follow-ups
- [ ] The device checks of [[TST-0003-Guides-From-Marks-On-Device]], [[TST-0004-Curved-Guides-On-Device]] and [[TST-0005-Redesigned-Guides-Screen-On-Device]] were deferred to 1.0.1 and are still open.
- [ ] The plugin's own messages in `src/marks.ts` still say "with the line tool"; correcting them needs a rebuild.
