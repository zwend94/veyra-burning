# Handoff, 2026-12-28 (for a reader with no memory of this session)

## Goal and state
- Repo `zwend94/veyra-burning`. Branch `claude/gracious-maxwell-692hj4`, **draft PR #252** (https://github.com/zwend94/veyra-burning/pull/252), based on main `6c0c4f98e08243f8b51c17beb8aa62b371ea9bfe`.
- PR #248 (Hookman, Listener schools and passage terms, optional Lift Nine trail, the branch audit) is **merged as `6c0c4f98`** and Vercel reported success; production serves those files. CI on that merge was still running when it merged, and `Acceptance` was expected to reject (see "Unresolved").
- #252 is the follow-on: remaining recovery roadmap (`wip/forensic-audit-2026-12-28/RECOVERY_ROADMAP.md`). Do not merge it or mark it ready until the owner says so.

## Done in #252
| Commit | What |
|---|---|
| `eddaab2` | #187 Halden crowd draw reduction, applied to main by diff (`js/capitals.js`, `crowd.js`, `rig-shadow.js`, `main.js`, tests, `tests/suite.cjs`, `tools/ci-plan.cjs`). The diff is exactly `git show eddaab2` (source: `fix/halden-crowd-crossing` `8e7ac49`). Conflicts in `QA_REPORT.md` and `tools/ci-plan.cjs` kept both sides. |
| `5c5b4ff` | Opt-in profile in `tests/budget.cjs`: `VB_BUDGET_PROFILE=<place> node tests/budget.cjs phone` prints which objects the draws at that view belong to. Normal runs unchanged. |
| `e29fe96` | `js/deeps.js`: while the camera is inside the Undercroft (y below -820), the districts above are hidden and restored on leaving, as `js/deeplevels.js` already does. |
Phone budget (`node tests/budget.cjs phone`, software rendering): `street:halden` 233 to **206**, `street:deeps` 213 to **170**, whole run **exit 0**. Limits unchanged. Evidence: `logs/budget-phone.txt`.

## Not done or unresolved
- **`tests/halden-sanctuary.cjs phone` fails** (exit 1) with the `f759720` version of the test (committed here). 52 assertions pass; it then times out tapping `[data-act="map"]` in the sky-taxi helper after the UI Continue reload. A temporary `DIAG` line (still in the test, committed as a diagnostic, **not part of a final test; remove it**) showed the button is `display:block` but its parent touch container `DIV` has `display:none` while `body.touch` is set, no menu is open and mode is foot. Next: find what hides that container after Continue (search `js/ui.js` for `buildTouch` and the touch container's display toggling); it may be a real interface defect, not a test bug. Evidence: `logs/halden-sanctuary-phone.txt`.
- **`tests/deeps.cjs` has one failure**: "nothing to use inside but the stair and the two Footings lifts: no echoes or crates". It fails identically with the Undercroft change stashed, so it is not from this change. Not investigated. `logs/deeps.txt`.
- **`tests/encounters.cjs` fails intermittently on clean main itself** (`toll/clear` and `dice/call out`: the scripted hero's stray shots hurt crowd bystanders and alignment goes negative). Clean main failed 4 of 8 runs, including 2 of 2 serial runs. Not fixed; the test is unchanged. `logs/encounters-runs.txt`.
- Main's new `Acceptance` check rejects any selected failing test, so these preexisting failures can still reject a PR.
- Roadmap items **not started**: contested districts (`dfad1f0`), the Muster and The Writ (`aad368b`), street visuals (`f63e42e`). First Watch's mandatory Act I rewrite needs an owner decision. Surface detail (#207) and #193 are closed. **Never merge `feature/perf-187-memory-reconcile`**: its `js/capitals.js` is the literal word PLACEHOLDER.

## Verification evidence (software rendering only; no physical device)
- Run, exit 0: `node tests/budget.cjs phone` (after all three changes); `node tests/halden-crowd-crossing.cjs phone` (after the #187 diff, before the Undercroft change; not rerun after); `node tests/city-cache.mjs`; `node tests/fleet-detail.mjs`; `node tests/ci-plan.cjs`; module syntax check over `js/*.js`.
- Run, failing: `halden-sanctuary.cjs phone`, `deeps.cjs` (both above).
- **Not run**: `halden-crowd-crossing.cjs desktop`, `budget.cjs desktop`, the #187 heap gates (phone 272.8 of 260 MB and desktop 256.5 of 245 MB last failed at `bd313ce`; phone budget heap read 242.2 MB here but the gates themselves were not rerun), `deeplevels.cjs` or other Undercroft/Deeps browser tests beyond `deeps.cjs`, any visual check of shadows or the Undercroft, the broad CI browser set. GitHub Actions results for #252 were not read.

## Rules for the next agent
- Read `CLAUDE.md` and `AGENTS.md`. Never raise a limit or weaken a test. Format-2 saves, optional fields only.
- Syntax: `for f in js/*.js; do node --check --input-type=module < "$f" || echo FAIL $f; done` (never `node --check file`). Register new tests in `tests/suite.cjs`.
- Push only to the assigned branch, and use `git push -u origin claude/gracious-maxwell-692hj4` (a plain `git push` did not reach it after the branch was reset from main). Check with `git ls-remote origin claude/gracious-maxwell-692hj4`.
- Copy files from old branches; do not merge them.

## Next actions, in order
1. `git fetch origin && git merge origin/main` into the branch; resolve only real conflicts.
2. Fix the touch container after Continue (see above), remove the `DIAG` line, run `node tests/halden-sanctuary.cjs phone`; keep the `f759720` steering changes.
3. Investigate `deeps.cjs` and `encounters.cjs`; decide with the owner whether to fix the encounters test's bystander hits.
4. Run `node tests/budget.cjs desktop`, `halden-crowd-crossing.cjs desktop` and the heap gates; compare shadows by eye.
5. Then contested districts: copy `js/territory.js`, new `js/territory-lines.js`, the `losePost` part of `js/liberation.js`, `tests/territory.mjs`, `tests/territory.cjs` (details in the roadmap, section 3); check `TABLES` in `js/saves.js` for `flags.turf`.
