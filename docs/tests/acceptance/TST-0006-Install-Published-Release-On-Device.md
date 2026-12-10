---
type: "[[test]]"
id: TST-0006
title: "Published release installs and draws on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
scope: feature
level: acceptance
entrypoint: "GitHub release page, then Settings → Apps → Plugins"
command: ""
last_verified: ""
covers: ["[[FEAT-0005-First-Public-Release]]"]
issues: []
tasks: ["[[TASK-0033-Remove-Developer-Only-Parts]]", "[[TASK-0034-User-Guide-Licence-And-Version]]", "[[TASK-0036-Publish-On-GitHub]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Fan-Draws-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
area: "Release"
after: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Published release installs and draws on a Supernote

## Purpose
Shows that a Supernote owner who follows only the public README and release page can install Perspective Guides 1.0.0 and draw guides, and that no developer-only button reaches them.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
Release v1.0.0 is published at `github.com/edankert/supernote-perspective-guides/releases`. The Supernote is connected to a computer by USB so a file can be copied to it. Remove any earlier Perspective Guides from Settings → Apps → Plugins first, so the install starts clean. Open a note with layers and an empty page.

## Steps
1. On a computer, open the release page, download `PerspectiveGuides.snplg` and read the install steps on the page.
2. Copy the file to the `MyStyle` folder on the Supernote, as the page says.
3. On the Supernote, open Settings → Apps → Plugins → Add Plugin and add Perspective Guides.
4. Look at its entry in the plugin list.
5. Open the note. Look at the toolbar's plugin buttons.
6. Draw two crosses on one level, lasso them and look at the lasso menu.
7. Tap "Draw guides", keep the default settings and tap "Draw".
8. Open the repository's front page and read the README's "How to mark vanishing points" section.

## Expect
- The release page has `PerspectiveGuides.snplg` attached and lists the install steps.
- The plugin list shows "Perspective Guides", version 1.0.0, author "Edwin Dankert", and a description that says how to start.
- The toolbar shows "Perspective" and no "Probe curves" button.
- The lasso menu shows "Draw guides" and no "Inspect shapes" button.
- Two-point guides are drawn on a layer called "Guides", and the plugin screen closes by itself.
- The README explains crosses, a box and a large circle, in words that match what the screen shows.
- The repository shows the MIT licence.

## Not this check
- Whether every setting draws the right guides: [[TST-0003-Guides-From-Marks-On-Device]], [[TST-0004-Curved-Guides-On-Device]] and [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- The toolbar fan: [[TST-0002-Fan-Draws-On-Device]].
