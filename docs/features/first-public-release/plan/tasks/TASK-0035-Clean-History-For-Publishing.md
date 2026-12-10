---
type: "[[task]]"
id: TASK-0035
title: "Remove the .cockpit folder from the whole git history and check the tree for private material"
status: backlog
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
parent: "[[FEAT-0005-First-Public-Release]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0036-Publish-On-GitHub]]"]
related: ["[[RISK-0006-Private-Material-In-A-Public-Repo]]","[[RISK-0007-Rewriting-The-Git-History]]"]
tests: []
---

# Remove the .cockpit folder from the whole git history and check the tree for private material

Anyone who clones the public repository can read every file in every commit. The first commit, `82d9991`, holds the `.cockpit/` folder, which Edwin's cockpit app writes: session prompts and local paths. This task removes that folder from every commit on both branches, stops git tracking it, and checks the rest of the tree for private material. Nothing is pushed here.

## Definition of Done
- [ ] `.cockpit/` is in `.gitignore`, and `git ls-files .cockpit` prints nothing. The files stay on disk, so the cockpit app keeps working.
- [ ] `git log --all -- .cockpit` prints nothing: no commit on `main` or `curved-guides` contains the folder.
- [ ] A backup of the history from before the rewrite exists outside the repository, for example `git bundle create <scratch path>/before-rewrite.bundle --all`, and its path is in this note.
- [ ] The tree and the history were searched for private material, and each finding is either fixed or recorded here as harmless: paths under `/Users` or `/private/tmp`, chat transcripts (`*.jsonl`), tokens and keys (`ghp_`, `sk-`, `PRIVATE KEY`, `password`), `.env` files, and `.claude/settings.json`.
- [ ] Notes that cite a scratchpad picture under `/private/tmp/…/scratchpad/` say instead that the picture was a local rendering and was not kept. Found on 2026-12-10 in TASK-0024, TASK-0025, TASK-0026, TASK-0027, TASK-0028 and TST-0004.
- [ ] Notes that cite the old commit ids `82d9991`, `358b2c1` or `4240380` cite the new ids, or say "the first commit" instead.
- [ ] `bash tools/scripts/validate-docs.sh` and `npm test` pass on the rewritten branch.

## Steps
- [ ] Make sure the work in progress is committed, so the working tree is clean apart from `.cockpit/`.
- [ ] Make the backup bundle.
- [ ] `git rm -r --cached .cockpit`, add `.cockpit/` to `.gitignore`, commit.
- [ ] Rewrite both branches. With the built-in tool: `git filter-branch --index-filter 'git rm -r --cached --ignore-unmatch .cockpit' -- main curved-guides`. With `git-filter-repo` (not installed; `brew install git-filter-repo`): `git filter-repo --invert-paths --path .cockpit`. Either is fine for four commits.
- [ ] Remove the backup refs `filter-branch` leaves under `refs/original/`, expire the reflog and run `git gc --prune=now`, so the old objects are gone from this clone too.
- [ ] Run the privacy search and record the results here.
- [ ] Update the notes that cite old commit ids or scratchpad paths.

## Notes
- Already checked on 2026-12-10: `android/app/debug.keystore` is React Native's public debug key and may stay. `ios/.xcode.env` is React Native's standard file. A search of the history for `ghp_`, `sk-`, private keys and passwords found nothing. `.project-os-sync` names the local path of the project-os repository; it is harmless, or can point at `github.com/edankert/project-os` if `tools/scripts/sync-project-os.sh` accepts a URL. The `/Users/…` paths inside `tools/` come from the public project-os repository and stay.
- No remote exists yet, so the rewrite changes nothing anyone else has. Do it before the first push, never after.
- Rewriting `main` and `curved-guides` changes every commit id; see [[RISK-0007-Rewriting-The-Git-History]].
