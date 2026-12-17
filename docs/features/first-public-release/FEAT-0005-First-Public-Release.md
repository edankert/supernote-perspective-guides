---
type: "[[feature]]"
id: FEAT-0005
title: "First public release: Perspective Guides 1.0.0 on GitHub"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
goal: "Other Supernote owners can download Perspective Guides 1.0.0 from a public GitHub release, install it from the instructions there, and use it without meeting any developer-only buttons."
requirements: []
tasks: ["[[TASK-0033-Remove-Developer-Only-Parts]]", "[[TASK-0034-User-Guide-Licence-And-Version]]", "[[TASK-0035-Clean-History-For-Publishing]]", "[[TASK-0036-Publish-On-GitHub]]", "[[TASK-0037-Redraw-The-Plugin-Icon]]", "[[TASK-0039-Run-The-Tests-On-GitHub]]", "[[TASK-0051-Docs-Check-Skips-Pictures]]"]
release: "[[REL-0001-v1.0.0]]"
acceptance_exception: ""
acceptance: "[[TST-0006-Install-Published-Release-On-Device]]: mark done, verdict 2026-12-10, 1.0.0, md5 f8cfefec29560fd2af727d12c57bc2e0, recorded in [[REL-0001-v1.0.0]]"
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]", "[[TASK-0021-Probe-Curves-From-Straight-Pieces]]", "[[TASK-0013-Bump-Version-Every-Build]]", "[[RISK-0006-Private-Material-In-A-Public-Repo]]", "[[RISK-0007-Rewriting-The-Git-History]]"]
---

# First public release: Perspective Guides 1.0.0 on GitHub

## Goal
Other Supernote owners can download Perspective Guides 1.0.0 from a public GitHub repository, install it by following the README, and use it without meeting buttons that only a developer needs. Edwin asked "what else do we need to do now for us to publish this?", agreed the five-step plan below, and answered the three questions it raised: publish on GitHub, under the MIT licence, with Edwin's name kept as the author.

> [!quote] As requested (Edwin, 2026-12-10)
> what else do we need to do now for us to publish this?

> [!quote] Answer to the plan (Edwin, 2026-12-10)
> GitHub, MIT, keep my name, go ahead

## Scope
The agreed plan has five steps. This feature owns steps 2, 3 and 5. Steps 1 and 4 belong to existing work and are linked here, not copied.

1. **Device checks, by Edwin** (existing work, linked): [[TST-0004-Curved-Guides-On-Device]] (curved guides on the current build, and a judgement of how long a 48-line curved draw takes), [[TST-0005-Redesigned-Guides-Screen-On-Device]] (close after draw, the stepper limits, "Don't stop", "+ New layer" with a typed name, the layer order on a page with three or more layers, the toolbar fan screen, a note without layers, a PDF) and [[TST-0003-Guides-From-Marks-On-Device]] (two- and three-point). The tasks that hold them are [[TASK-0024-Run-Curved-Guides-On-Device]], [[TASK-0031-Run-Redesigned-Screen-On-Device]] and [[TASK-0012-Run-Guides-On-Device]].
2. **Remove the developer-only parts**: [[TASK-0033-Remove-Developer-Only-Parts]].
3. **Write it up for users**: [[TASK-0034-User-Guide-Licence-And-Version]].
4. **Close out the finished work** (existing work, linked): [[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]], [[FEAT-0004-Guides-Screen-Redesign]] and [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]] each get their change note and the independent review project-os requires (`tools/skills/close-out/SKILL.md`, `tools/skills/independent-review/SKILL.md`). This feature gets the same at its own close-out.
5. **Publish**: [[TASK-0035-Clean-History-For-Publishing]] removes private files from the history and checks the tree; [[TASK-0036-Publish-On-GitHub]] creates the repository, pushes and publishes release v1.0.0. Creating the repository and pushing wait for Edwin's explicit go after the device checks pass.

Out of scope:
- New drawing behaviour. Which guides are drawn does not change.
- Publishing anywhere other than GitHub (no plugin store, no website).
- A signed or store-ready build. The release ships the same `.snplg` file `npm run build:plugin` makes.

## Assumptions
Each reading below is the one the agreed plan most directly supports. The implementer builds it unless Edwin says otherwise.
- **The repository name** is `supernote-perspective-guides`, the name of the folder, under Edwin's GitHub account `edankert`.
- **The whole repository is published**, including `docs/`, `tools/`, `.claude/`, `CLAUDE.md` and `SNAPSHOT.yaml`. The project-os tooling in `tools/` is already public under MIT at `github.com/edankert/project-os`, so it adds no new exposure. See open question 1.
- **"Version set to 1.0.0" means the built package says 1.0.0.** `npm run build:plugin` raises the last number of `versionName` before every build (`scripts/bump-version.js`, [[TASK-0013-Bump-Version-Every-Build]]). Writing 1.0.0 into `PluginConfig.json` would therefore build 1.0.1. [[TASK-0034-User-Guide-Licence-And-Version]] lets the build be given an exact version name (for example `PLUGIN_VERSION=1.0.0 npm run build:plugin`) while `versionCode` still rises by one.
- **"The draw-report text" means the developer read-out**: lines drawn, failures, total time, layer id and template timings. A plain sentence still shows when a draw fails or something needs reading, because the screen stays open then and the user must learn why.

## Open questions
These need Edwin. None of them blocks [[TASK-0033-Remove-Developer-Only-Parts]] or [[TASK-0034-User-Guide-Licence-And-Version]].
1. **Should the project notes be public too?** `docs/` holds Edwin's own words quoted from chats, device findings and the planning history. Nothing secret was found in it, but it is more than a plugin's source. Options: (a) publish everything as it is; (b) publish only the plugin source and README, keeping the notes in a private repository. Recommendation: (a), because the notes hold nothing private and option (b) splits one working repository in two. Blocks only [[TASK-0036-Publish-On-GitHub]].
2. **Pictures in the README.** A user guide for drawing aids is much clearer with a picture of the guides screen and of a page with guides on it. Recommendation: add two or three screenshots taken over USB during the device checks, stored in `docs/images/`. Without an answer, [[TASK-0034-User-Guide-Licence-And-Version]] writes the README without pictures and leaves a place for them.
3. **Black guides still look like marks** ([[FEAT-0004-Guides-Screen-Redesign]], open question 1). Until Edwin chooses, the plugin ships option (a): the README must tell users not to draw their own marks in black with the thinnest pen width.

## Acceptance
- The plugin has no "Probe curves" toolbar button and no "Inspect shapes" lasso button, and its code has no probe or inspect screen.
- After a successful draw nothing shows timings or layer ids; after a failed draw the screen stays open with a plain sentence saying what went wrong.
- `README.md` explains, for a Supernote owner, what the plugin does, how to mark vanishing points (crosses, a box, a large circle), what each setting on the guides screen does, how to install it (copy the `.snplg` file to `MyStyle`, then Settings → Apps → Plugins → Add Plugin) and how to build it from source.
- `LICENSE` holds the MIT licence with "Copyright (c) 2026 Edwin Dankert".
- On the device, the plugin list shows the name "Perspective Guides", version 1.0.0, the author "Edwin Dankert" and a description a new user can follow.
- Nothing in the published history contains `.cockpit/`, and `.cockpit/` is in `.gitignore`.
- `github.com/edankert/supernote-perspective-guides` is public, its `main` branch holds the released code, and release v1.0.0 has `PerspectiveGuides.snplg` attached with the install steps in its text.
- A plugin downloaded from that release page installs and draws guides on a Supernote ([[TST-0006-Install-Published-Release-On-Device]]).

## Verification
Shipped as [[REL-0001-v1.0.0]] on 2026-12-10, and [[REL-0001-v1.0.0]] is `released`. [[TST-0006-Install-Published-Release-On-Device]] is the acceptance check: its verdict is done (2026-12-10, version 1.0.0, md5 f8cfefec29560fd2af727d12c57bc2e0). The release copy downloaded from GitHub installed on Edwin's Supernote, drew two-point guides, showed the name, version and author, and had no "Probe curves" or "Inspect shapes" button. The repository is public at https://github.com/edankert/supernote-perspective-guides, CI is green, and the licence is MIT. [[TST-0001-Geometry-Unit-Tests]] (`npm test`) passes after the probe and inspect code was removed.

Three device checks were not settled before release: [[TST-0003-Guides-From-Marks-On-Device]], [[TST-0004-Curved-Guides-On-Device]] and [[TST-0005-Redesigned-Guides-Screen-On-Device]]. Edwin chose to publish anyway ("publish now, we can do the rest in 1.0.1"). They stay open on [[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]] and [[FEAT-0004-Guides-Screen-Redesign]], and are recorded as release exceptions in [[REL-0001-v1.0.0]]. The change note is [[CHG-20261217-First-Public-Release]]. The feature stays at `doing` until the independent review (`tools/skills/independent-review/SKILL.md`) is recorded; then it moves to `done`.

## Spec-ambiguity check (2026-12-10)
- Terms: "the draw-report text" could mean every message after a draw or only the developer read-out; the second reading is taken (Assumptions). "Version set to 1.0.0" clashes with the build's automatic version raise; the reading taken is the built package's version (Assumptions).
- Observable: each step names a file, a button or a page that a person can look at.
- Bounded: no drawing changes, GitHub only (Scope, out of scope).
- Verifiable: [[TST-0006-Install-Published-Release-On-Device]] is written.
- Conflicts: no `REQ-*` or `ADR-*` exists in this project. The tensions with existing work are under "Impact".

## Impact
Checked: [[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]], [[FEAT-0004-Guides-Screen-Redesign]] (all `doing`), [[TASK-0013-Bump-Version-Every-Build]], [[TASK-0021-Probe-Curves-From-Straight-Pieces]], [[RISK-0002-Line-Insert-Speed]], the acceptance checks TST-0002 to TST-0005, `SECURITY.md`, `ROADMAP.md` and the notes that cite commits or local paths. Tensions:
- **The build raises the version on its own.** A plain `npm run build:plugin` after setting 1.0.0 gives 1.0.1. Resolved by the exact-version option in [[TASK-0034-User-Guide-Licence-And-Version]]; the CLAUDE.md rule "always build with `npm run build:plugin`" still holds.
- **Removing the draw report removes the only timer.** [[TST-0004-Curved-Guides-On-Device]] step 8 and [[RISK-0002-Line-Insert-Speed]] ask for draw times read from the report. The screen already closes after a successful draw, so the report is not seen today either. The agreed plan has Edwin judge the 48-line curved draw by eye or stopwatch; TST-0004 step 8 should be reworded to say so when it is run.
- **The probe button still has work on the device.** [[TASK-0021-Probe-Curves-From-Straight-Pieces]] step 4 ("4 Clean up") clears the probe's lines from the Probe note. Once a build without the probe is installed, that button is gone, so Edwin taps it first or erases the lines by hand. TASK-0021's last box ("the probe code is removed again") is ticked by [[TASK-0033-Remove-Developer-Only-Parts]].
- **Rewriting the history changes every commit id.** Eight notes cite `82d9991`, `358b2c1` or `4240380` (for example [[TASK-0024-Run-Curved-Guides-On-Device]]). After [[TASK-0035-Clean-History-For-Publishing]] those ids no longer exist; the task updates them.
- **`SECURITY.md` is wrong.** It says the plugin "declares no permissions", but `PluginConfig.json` asks for file read and write. A public reader would be misled; [[TASK-0034-User-Guide-Licence-And-Version]] corrects it. `ROADMAP.md` still lists publishing under "Later" and is updated in the same task.
- **Notes cite local picture paths.** Nine notes point at files under `/private/tmp/…/scratchpad/` that will not exist for a public reader. [[TASK-0035-Clean-History-For-Publishing]] rewords them.

## Risks
Risk scan, 2026-12-10. Triggers that apply:
- **Security and licence exposure** (publishing): [[RISK-0006-Private-Material-In-A-Public-Repo]] (new). The licence itself is clear: the plugin is MIT, `sn-plugin-lib` 0.2.5, which the `.snplg` bundles, is MIT, and the project-os tooling in `tools/` is MIT by the same author.
- **A destructive step** (the history rewrite): [[RISK-0007-Rewriting-The-Git-History]] (new). It may also need a new tool, `git-filter-repo`, which is not installed; the built-in `git filter-branch` does the same for four commits.
- **A new configuration surface**: the exact-version option for the build (an environment variable such as `PLUGIN_VERSION`). It is used only for release builds and is described in the README's "Build from source"; no risk note.
- **A new artifact path**: the release asset on GitHub. It is a copy of `build/outputs/PerspectiveGuides.snplg`, so no path changes in the repository.
- No runtime increase and no new dependency of the plugin itself.

## Links
- Plan: `docs/features/first-public-release/plan/PLAN.md`
- Release: [[REL-0001-v1.0.0]]
- Tasks: [[TASK-0033-Remove-Developer-Only-Parts]], [[TASK-0034-User-Guide-Licence-And-Version]], [[TASK-0035-Clean-History-For-Publishing]], [[TASK-0036-Publish-On-GitHub]]
- Tests: [[TST-0006-Install-Published-Release-On-Device]], [[TST-0001-Geometry-Unit-Tests]]
- Code and files: `App.tsx`, `index.js`, `src/probe.ts`, `src/buttons.ts`, `src/supernote.ts`, `README.md`, `LICENSE`, `PluginConfig.json`, `scripts/bump-version.js`, `.gitignore`
