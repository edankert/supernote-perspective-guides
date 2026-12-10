---
type: "[[risk]]"
id: RISK-0007
title: "Rewriting the git history may lose work or leave notes citing commits that no longer exist"
status: open
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
likelihood: low
impact: medium
mitigation: ["[[TASK-0035-Clean-History-For-Publishing]]"]
related: ["[[FEAT-0005-First-Public-Release]]", "[[RISK-0006-Private-Material-In-A-Public-Repo]]"]
---

# Rewriting the git history may lose work or leave notes citing commits that no longer exist

## Description
Removing `.cockpit/` from every commit gives every commit on `main` and `curved-guides` a new id. Three things can go wrong. Uncommitted work can be lost if the rewrite runs on a dirty tree. Eight notes cite the old ids `82d9991`, `358b2c1` and `4240380`, and those would point at nothing. A rewrite after the first push would break every clone made from the public repository.

## Mitigation
- Commit everything first, and make a `git bundle` of the old history outside the repository before rewriting ([[TASK-0035-Clean-History-For-Publishing]]).
- Rewrite only before the first push. No remote exists on 2026-12-10.
- Update the notes that cite old ids in the same task.

## Triggers
- `git status` shows changes other than `.cockpit/` when the rewrite is about to run.
- A note cites a commit id that `git cat-file -e <id>` cannot find.
- Anyone proposes rewriting history after the repository is public.
