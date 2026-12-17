---
type: "[[test]]"
id: TST-0006
title: "Published release installs and draws on a Supernote"
status: active
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
scope: feature
level: acceptance
entrypoint: "GitHub release page, then Settings → Apps → Plugins"
command: ""
last_verified: ""
mark: done
verdict_date: 2026-12-10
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
readiness_for: {supernote: {kind: decision, reason: "Not part of the 2026-12-17 tablet run. The note records an earlier pass (mark: done) that is not in the ledger yet; Edwin decides whether to carry it over.", result: excused}}
---

# Published release installs and draws on a Supernote

## Purpose
Shows that a Supernote owner can install Perspective Guides 1.0.0 and draw guides, and that no developer-only button reaches them.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
Release v1.0.0 is published at `github.com/edankert/supernote-perspective-guides/releases`. The Supernote is connected to a computer by USB so a file can be copied to it. Remove any earlier Perspective Guides from Settings → Apps → Plugins first, so the install starts clean. Open a note with layers and an empty page.

## Steps
1. On a computer, open the release page and download `PerspectiveGuides.snplg`.
2. Copy the file to the `MyStyle` folder on the Supernote.
3. On the Supernote, open Settings → Apps → Plugins → Select Plugin Package and install Perspective Guides.
4. Look at its entry in the plugin list.
5. Open the note. Look at the toolbar's plugin buttons.
6. Draw two crosses on one level, lasso them and look at the lasso menu.
7. Tap "Draw guides", keep the default settings and tap "Draw".
8. Open the repository's front page and read the README's "Marks the plugin understands" section.

## Expect
- The release page has `PerspectiveGuides.snplg` attached and points to InkHub, without spelling out install steps (Edwin, 2026-12-10: "we do not need to spell out how to install this (that is a supernote thing)").
- The plugin list shows "Perspective Guides", version 1.0.0, author "Edwin Dankert", and a description that says how to start.
- The toolbar shows "Perspective" and no "Probe curves" button.
- The lasso menu shows "Draw guides" and no "Inspect shapes" button.
- Two-point guides are drawn on a layer called "Guides", and the plugin screen closes by itself.
- The README explains crosses and a box, in words that match what the screen shows. (The large circle was dropped: the device has no circle tool.)
- The repository shows the MIT licence.

## Evidence
- 2026-12-10, version 1.0.0. Steps 1–2: the file downloaded from the release has md5 f8cfefec29560fd2af727d12c57bc2e0, the same as the copy in `MyStyle`; Edwin installed that copy, because a Mac's Finder cannot open the Supernote (it connects over MTP) and the file is identical. Step 3: installed. Step 7, first half: the guides screen opens on a box and shows "A box: 2 vanishing points, all on the page." with every row and an enabled Draw. Step 7: after Draw, the screen closed by itself and the third panel on page 3 of the "Probe" note has two-point guides from the box, with a thick black horizon through both vanishing points. ("Probe" at the bottom of the page is the note's name; the 1.0.0 bundle contains no "probe" text.) Step 5: the toolbar's Plugins menu lists "Perspective" with the new box icon, then "Sticker" (another plugin) and "Manage Plugins"; there is no "Probe curves". Step 6: with the box lassoed, the lasso menu's "⋯" list ends with "Draw guides" (box icon) and "New Sticker" (the Sticker plugin); there is no "Inspect shapes". Step 4: Settings → Apps → Plugins lists "Perspective Guides" with the box icon; its page shows "By: Edwin Dankert", "Version: 1.0.0", "Size: 1MB" and the whole description under "About This Plugin". Step 8: the README's "Marks the plugin understands" section describes crosses and a box, matching the screen's "A box: 2 vanishing points". GitHub shows the MIT licence and the repository is public. Every Expect line holds: done.

## Not this check
- Whether every setting draws the right guides: [[TST-0003-Guides-From-Marks-On-Device]], [[TST-0004-Curved-Guides-On-Device]] and [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- The toolbar fan: [[TST-0002-Fan-Draws-On-Device]].
