---
type: "[[task]]"
id: TASK-0039
title: "Set up Node on GitHub so CI can run npm test"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["CI run 48614880273, 2026-12-10, on the first push: \"TST-0001 unrunnable npm test — command not found\""]
parent: "[[FEAT-0005-First-Public-Release]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[TASK-0036-Publish-On-GitHub]]", "[[TST-0001-Geometry-Unit-Tests]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Set up Node on GitHub so CI can run npm test

The first push to GitHub failed CI. The validate-docs job runs every test note's command, and [[TST-0001-Geometry-Unit-Tests]] runs `npm test`. The runner had no `node_modules`, so the command could not run and the job failed. The workflow, copied from the project-os template, sets up Java and Python projects but not Node ones.

## Definition of Done
- [x] `.github/workflows/validate-docs.yml` sets up Node 20 and runs `npm ci` when the repository has a `package-lock.json`, next to the Python step.
- [x] CI on `main` is green: `python3 tools/scripts/ci-status.py --wait` says so. Run 48615107073 on a5af289, 2026-12-10: validate-docs success.

## Notes
- This is a gap in the project-os template, so other Node repos copied from it will hit it too. The fix belongs upstream in `edankert/project-os` as well; that is a follow-up for Edwin, not done here.
