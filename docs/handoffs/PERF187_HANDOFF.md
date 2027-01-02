# PERF187 handoff (2026-12-28) — canonical candidate is #252

**Decision (owner, 2026-12-28): #252 (`claude/gracious-maxwell-692hj4`) is the sole integration candidate.** #251 (`claude/perf-187-recovery`, head `94122f0`) was verified identical to #252 for `js/capitals.js`, `rig-shadow.js`, `crowd.js`, `main.js`, `tests/city-cache.mjs`, `tests/fleet-detail.mjs`, `tests/halden-crowd-crossing.cjs`, `tests/suite.cjs`, `tools/ci-plan.cjs`; its only unique work is this handoff and its QA entry, ported here. #252 adds `js/deeps.js` culling and the opt-in `VB_BUDGET_PROFILE`. See also `wip/handoff-2026-12-28/HANDOFF_TO_GPT.md`.

**Mobile blocker progress:** phone budget `street:halden` 233 to 206 and `street:deeps` 213 to 170, exit 0 (software rendering, from #252's log). `halden-sanctuary.cjs phone` timeout cause: the harness stubs `requestAnimationFrame` (`tests/lib.cjs:23`), so after the Continue reload no frame runs `ui.hud`, `body[data-mode]` stays `title` and `#touch` is `display:none`; the test now steps once before tapping the map and removes the DIAG line. After that it passed 2 of 3 runs; the failing run failed `optional public route introduction leaves existing campaign and powers unchanged` (credits/XP changed), so treat it as intermittent, not clean.

## Goal and limits
Recover the outstanding #187 performance work (Halden shadow draws, fleet hull memory) onto current main. Limits: no merge without passing CI Acceptance, no deploy, no change to repository protection, no paid charges, no change to unrelated gameplay, no weakened assertion or threshold.

## Refs (verified from remote 2026-12-28)
| Ref | SHA / state |
|---|---|
| main | `6c0c4f9` (#248 merged); earlier `8ffea85` (#250), `71a3028` (#249) |
| #187 `fix/halden-crowd-crossing` | `8e7ac49`, open, merge base `4e5ad845e` (behind main) |
| `feature/perf-187-memory-reconcile` | `eb1cd36`, do NOT merge |
| #251 `claude/perf-187-recovery` | candidate from #187 + main; see git log for head |
| #252 `claude/gracious-maxwell-692hj4` | other session's draft, branched from `8ffea85`, 5 commits; do not push to it |

## Recovery findings
- Replacement branch `js/capitals.js` is the literal text `PLACEHOLDER` (959 lines removed). Confirmed from the remote blob. Never merge it. Its other files add nothing main lacks (the only legitimate delta, the `LEGACY_DISTRICTS` test adaptation, is already on main).
- Legitimate source taken from #187: `js/capitals.js` (967 lines, no placeholder), `js/rig-shadow.js`, `js/crowd.js`, `js/main.js`, tests.
- Conflicts resolved in `tools/ci-plan.cjs` (kept main, added crossing routes) and `QA_REPORT.md` (kept both).

## Changes in #251
- `js/rig-shadow.js`: batch nearby Halden rig shadows, indexed named shadows, retire owned GPU buffers. Cuts shadow draw calls and heap.
- `js/capitals.js`: index static hull rows for the three unique hulls (dreadnought, carrier, wreck) via `indexStaticBatch`; repeated hull types stay shared/unindexed.
- `js/crowd.js`, `js/main.js`: crossing spacing; `prepareHaldenShadows()` once per rendered scene.
- `tests/city-cache.mjs`, `tests/fleet-detail.mjs`: new asserts for indexed shadows and packing. `tests/halden-crowd-crossing.cjs` plus `tests/suite.cjs` and `tools/ci-plan.cjs` registrations.
- #252 additionally has `js/deeps.js` (hide city districts when below y=-820) and an opt-in `VB_BUDGET_PROFILE` in `tests/budget.cjs` (relaxes nothing). Not in #251.

## Performance (software-rendered SwiftShader, not physical device)
| Scenario | Draws | Heap MB | Limit MB | Kind / source |
|---|---|---|---|---|
| Ordinary mobile | 170 | 272.8 | 260 | historical candidate (QA_REPORT, run 52221093851) |
| Ordinary desktop | 188 | 227.9 | 245 | historical (52220465094) |
| Fixed Halden mobile | 186 | 227.9 | 260 | historical |
| Fixed Halden desktop | 204 | 256.5 | 245 | historical |
| All four, current candidate | not measured | not measured | | run 52358394085 still running when written |

## Tests (2026-12-28, local)
Pass: every `js/*.js` module syntax check, `tests/city-cache.mjs`, `tests/fleet-detail.mjs`, `tests/ci-plan.cjs`, `tests/ci-verdict.cjs` (run before the final main merge; the intentional "usage" stack in verdict output is an expected rejected-injection check). Not run locally: browser budgets and crossing tests (need Actions).

## CI state
- #251 at `d6c6d17`: run 52358394085, Plan and Integration validation success; the four browser shards were still in progress; Acceptance not yet issued.
- #252: runs 52360762818 in progress; two earlier runs cancelled (superseded), not a pass.

## Blockers / risks
- #251 and #252 overlap; one must be canonical (owner decision pending).
- Heap thresholds for ordinary mobile and fixed Halden desktop were over the limit in the historical numbers; no current measurement yet.

## Next executable action
1. `gh api repos/zwend94/veyra-burning/actions/runs/52358394085/jobs --jq '.jobs[]|[.name[:30],.conclusion]|@tsv'`
2. Download `acceptance-verdict-*` (`gh run download 52358394085`) and read budget maxima.
3. Merge only if Acceptance is ACCEPTED and all four heaps are under limit; otherwise keep draft.

## CI system (#249/#250)
`tools/ci-plan.cjs` routes changed files to shards (max 4); each runs Tier 2 browser jobs; `Acceptance` (`tools/ci-verdict.cjs`) downloads artifacts and emits per-test PASS/FAIL/SKIPPED/TIMEOUT/CANCELLED/NOT_APPLICABLE plus `acceptance-verdict-N.json`. Re-run all jobs, not partial. Branch protection should require `Acceptance`.
