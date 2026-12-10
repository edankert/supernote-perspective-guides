

Checked 2026-12-10 in InkHub's own code on the device, after Edwin asked whether a manifest can give the package an icon: the "?" beside PerspectiveGuides.snplg on the form is InkHub's built-in "unknown file" picture (`mipmap/ic_file_unknown`), and no setting in the package changes it. On Upload, InkHub reads `PluginConfig.json` (pluginID, versionCode, iconPath) and adds the PNG or JPEG named by `iconPath` to the listing's pictures; ours, `/icon@3x.png` (144 × 144 PNG), qualifies. Nothing to change before Upload. Asked 2026-12-10 whether the plugin needs a post on r/Supernote_dev, I advised it is optional: wait until InkHub lists the plugin, then prefer r/supernote (owners) over r/Supernote_dev (plugin writers), and I offered to draft the post for Edwin to publish. Edwin then asked for an r/supernote draft (2026-12-10): it is in the scratchpad file reddit-supernote-post.md, for Edwin to post from their own account once InkHub lists the plugin. Edwin's rules for it, in their words: "title: [New Plugin] Perspective Guides" and "do not use terms like I wanted and You Mark, instead leave the you silent and do not use the first person"; the draft was rewritten that way. Edwin then pointed out "there is no shape tool on the supernote, we went through this before" (see TASK-0007: a straight line is a stroke held at its end). The draft and the README now say "straight lines" instead. The plugin's own messages in `src/marks.ts` still say "with the line tool"; correcting them is for 1.0.1, with a rebuild. The InkHub description typed on 2026-12-10 also says "How to use: with the shape tool, draw a cross..."; by then the form had left the screen (Settings → Plugins showed instead), so it is not known whether it was uploaded with that line. A corrected line was given to Edwin to use in an edit or a new upload. Checked the same day in the device's own strings (Note and Document apps): Supernote calls the feature "Smart Straight Line" ("Draw a relatively straight stroke and hold the pen still for 1 second to automatically convert it into a standard straight line."); "shape tool" appears nowhere. The README and the post now use that name. On Edwin's request a full corrected InkHub description (no "shape tool", no "you") was given and saved as the scratchpad file inkhub-description.md; next, Edwin says whether the upload went out, and the agent types the new description in if the form is open. Edwin then said "you are over compensating, there is no need to add the whole way to create straight lines", so the description, the post and the README now just say "straight lines".---
type: "[[task]]"
id: TASK-0036
title: "Publish Perspective Guides 1.0.0 as a public GitHub repository and release"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
parent: "[[FEAT-0005-First-Public-Release]]"
effort: "S"
due: ""
depends: ["[[TASK-0033-Remove-Developer-Only-Parts]]","[[TASK-0034-User-Guide-Licence-And-Version]]","[[TASK-0035-Clean-History-For-Publishing]]","[[TASK-0024-Run-Curved-Guides-On-Device]]","[[TASK-0031-Run-Redesigned-Screen-On-Device]]","[[TASK-0012-Run-Guides-On-Device]]"]
blocks: []
related: ["[[REL-0001-v1.0.0]]"]
tests: ["[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Publish Perspective Guides 1.0.0 as a public GitHub repository and release

This task puts Perspective Guides where other Supernote owners can get it: a public repository `edankert/supernote-perspective-guides` on GitHub and a release v1.0.0 with the plugin file attached. Creating the repository and pushing are outward-facing and cannot be taken back, so they wait for Edwin's explicit go, given after the device checks pass.

## Definition of Done
- [ ] Deferred to 1.0.1 by Edwin, 2026-12-10: "publish now, we can do the rest in 1.0.1". Edwin's device checks have passed: [[TST-0003-Guides-From-Marks-On-Device]], [[TST-0004-Curved-Guides-On-Device]] and [[TST-0005-Redesigned-Guides-Screen-On-Device]] are settled, and [[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]], [[FEAT-0004-Guides-Screen-Redesign]] and [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]] are closed out with their change notes and independent reviews.
- [x] The release build is made with `PLUGIN_VERSION=1.0.0 npm run build:plugin`. `PluginConfig.json` and `package.json` say 1.0.0 and the commit that sets them is on `curved-guides`. Built 2026-12-10: versionName 1.0.0, versionCode 35, md5 f8cfefec29560fd2af727d12c57bc2e0. The package was searched for local paths and Edwin's email address; none found.
- [x] [[REL-0001-v1.0.0]] is filled in by `tools/skills/release-prep/SKILL.md`: features included, known issues, verification, build, the user-facing text. Done 2026-12-10; the three unsettled device checks are recorded as release exceptions with Edwin's reason.
- [x] Edwin has given an explicit go to create the repository and push, and answered whether `docs/` is published ([[FEAT-0005-First-Public-Release]], open question 1). The go is quoted in this note: Edwin, 2026-12-10, "publish now, we can do the rest in 1.0.1". `docs/` is published: "project should be public".
- [x] `curved-guides` is merged into `main` (a fast-forward to 0a1c4db, 2026-12-10).
- [x] `gh repo create edankert/supernote-perspective-guides --public --source . --remote origin` has run, with a one-line description of the plugin, and `main` is pushed. Only `main` is pushed, unless Edwin asks for the branch too. Done 2026-12-10: https://github.com/edankert/supernote-perspective-guides is public.
- [x] The tag `v1.0.0` is on `main` and pushed, and `gh release create v1.0.0 build/outputs/PerspectiveGuides.snplg` has published the release, titled "Perspective Guides 1.0.0", with the user-facing notes and the install steps (copy to `MyStyle`, Settings → Apps → Plugins → Select Plugin Package) in its text. Done 2026-12-10: https://github.com/edankert/supernote-perspective-guides/releases/tag/v1.0.0. The tag is on 0a1c4db. The file downloaded back from the release has md5 f8cfefec29560fd2af727d12c57bc2e0, the same as the build.
- [x] `python3 tools/scripts/ci-status.py --wait` reports green, or reports that the repository has no CI. The first run on 0a1c4db failed because the runner had no Node; fixed in [[TASK-0039-Run-The-Tests-On-GitHub]], and run 48615107073 on a5af289 is green.
- [x] [[TST-0006-Install-Published-Release-On-Device]] has been run from the release page (mark: done, 2026-12-10: the release copy was installed, drawn with, and every Expect line held), and [[REL-0001-v1.0.0]] moves to `released` by `tools/skills/release-verification/SKILL.md`. Released 2026-12-10.
- [ ] Where Supernote owners find plugins is covered. Settings → Apps → Plugins on the device has "Go to InkHub" (seen 2026-12-10); third-party notes say plugins are submitted through InkHub and listed after Ratta's review, but no official source confirms it. Seen on the device 2026-12-10: InkHub's Upload Item form has a "Plugins" category with subcategories Writing, Drawing, Reading, Utility, Game and Other, then License and Package. So plugins can be uploaded from the device, even though the web pages still say "in the future". Checked 2026-12-10: Supernote's InkHub support article (updated 2026-05-29) says InkHub supports notes, templates, drawings, digests and stickers, with plugins "(in the future)"; its only upload path is Upload on the device (title, description, category, subcategory, file). The developer docs at docs.supernote.com do not mention InkHub or any submission or review. The May 2026 blog post says "Plugins, before long". Edwin submits the plugin to InkHub with their Supernote account, or the note records why not. A post on r/Supernote_dev (which Supernote's blog points developers to) and a pull request to the fharper/awesome-supernote list are offered to Edwin; each is outward-facing, so each waits for Edwin's go.

## Steps
- [x] Run `tools/skills/release-prep/SKILL.md` for 1.0.0, platform Supernote: audit the open issues, run `bash tools/scripts/validate-docs.sh` and the docs audit, fill in [[REL-0001-v1.0.0]]. This repository has no release ledger yet; the device checks settle on their notes as [[TST-0002-Fan-Draws-On-Device]] did.
- [x] Build 1.0.0, install it with `npm run install:device` and have Edwin open the guides screen once, so the build that ships has been seen on the device.
- [x] Ask Edwin for the go. Do not create the repository or push before it.
- [x] Merge, create the repository, push `main` and the tag, create the release.
- [x] Before pushing, run `bash tools/scripts/validate-docs.sh --as-committed`.
- [ ] Run [[TST-0006-Install-Published-Release-On-Device]] with Edwin, then close out [[FEAT-0005-First-Public-Release]] with a change note and its independent review.

## Notes


Handoff (2026-12-10): 1.0.0 is public and installed on Edwin's Supernote, and [[TST-0006-Install-Published-Release-On-Device]] is done. Still open here: the InkHub submission. At Edwin's "Can you fill in the information needed?", the form was filled over adb: title "Perspective Guides", a plain-text description (what it does, how to use it, features, the GitHub link), Plugins / Drawing, MIT License. Next: Edwin checks the title, picks PerspectiveGuides.snplg from MyStyle under Package, (done: Package and the six thumbnails are attached, Open Source is ticked and its link field holds https://github.com/edankert/supernote-perspective-guides, typed at Edwin's request) the six pictures copied to Document/PerspectiveGuides-InkHub on the device (1-two-point-box … 6-fish-eye-one-cross, from docs/images; layers-panel left out), and taps Upload (publishing under Edwin's account is Edwin's action); the optional r/Supernote_dev post and awesome-supernote pull request (each only on Edwin's go); and the FEAT-0005 close-out with a change note and an independent review. The device checks deferred to 1.0.1 stay open on TST-0003, TST-0004 and TST-0005.

Edwin, 2026-12-10, after the release: "the intention is for it to be available using the supernote plugin directory in inkhub." So InkHub is the main way users get the plugin, and the GitHub release is the fallback until it is listed. The README and the release page no longer spell out install steps.

Edwin, 2026-12-10, on the planner's questions: "project should be public and yes, that sounds like a perfect repo name". So the `docs/` notes are published as they are, and the repository is `supernote-perspective-guides`. The push itself still waits for Edwin's go after the device checks.
- Assumption: the repository name is `supernote-perspective-guides`, the folder's name. Edwin can choose another before the go.
- After the first push the history must not be rewritten again ([[RISK-0007-Rewriting-The-Git-History]]).
- After 1.0.0, `npm run build:plugin` without the option goes on raising the last number (1.0.1, 1.0.2).
