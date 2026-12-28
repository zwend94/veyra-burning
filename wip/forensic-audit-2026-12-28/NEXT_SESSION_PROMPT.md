# Prompt for the next session

> **Update 2026-12-28, after the audit:** the owner approved recovering Hookman, Fractured Routes and First Watch (optional parts) and closing #207 and #193. Both PRs are closed, branches kept. The three recoveries are on PR #248; see `HANDOFF.md`. The text below is the audit as written before that.

```text
Veyra Burning: recover audited work, starting with the phone draw budget.

Read CLAUDE.md, HANDOFF.md, then wip/forensic-audit-2026-12-28/AUDIT_SUMMARY.md and RECOVERY_ROADMAP.md
(branch claude/gracious-maxwell-692hj4, draft PR #248, if not yet on main). Do not repeat the audit.
First run git fetch and compare main with 2d43b3be37adf5728ada5187991dcf3d72098dc8; if it moved, check
whether the files named in the roadmap changed.

Never merge feature/perf-187-memory-reconcile: its js/capitals.js is the word PLACEHOLDER and git shows no conflict.

Task 1: finish PR #187 on its own branch, fix/halden-crowd-crossing.
- Merge main into it. Expect conflicts only in QA_REPORT.md and tools/ci-plan.cjs; keep both sides.
- Run city-cache.mjs, fleet-detail.mjs, halden-crowd-crossing.cjs desktop and phone, and budget.cjs phone and desktop.
- Expected: street:halden about 206 draws (main 230 to 233, limit 210). street:deeps stays at 213 and still fails.
- Rerun its own heap gates. Report failures; never raise a limit.
Task 2: on a new branch from main, bring street:deeps under 210 and fix halden-sanctuary.cjs phone (roadmap item 2).
Task 3: on a new branch from main, port contested districts by copying files, not merging (roadmap item 3).

One draft pull request per task. Commit and push after each verified step. Do not merge to main or deploy without my
approval. Stop and report after each task.

Already decided and done: Fractured Routes, First Watch (optional parts), the hookman, closing #207 and #193. Do not redo them.
```
