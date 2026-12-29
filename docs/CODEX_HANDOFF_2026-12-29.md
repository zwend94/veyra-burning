# Codex handoff — 2026-12-29 integration and stabilization

Start new work from main at the merge commit of this PR (or later). Everything below was verified locally in software-rendered Chromium plus hosted exact-head CI (Plan, Integration, Acceptance; browser jobs are skipped by the CI plan). No physical-device evidence exists.

## Merged this session
| PR | Main commit | Notes |
|---|---|---|
| #369 Watershed Hamlet waypoint | `633c870` | clean, CI green |
| #372 standing orbital run, corvette bunk | `b3247da` | main merged in; `tests/capital-worlds.mjs` fixed (handle count 2→3, `interact` stub keeps `pos`) |
| #360 Habes D | `8b3da78` | |
| #373 #361 + #370 graphics | `e3a3e6a` | `js/main.js` resolved: #370 `renderProfile`/`createGameComposer` kept, #361 `graphicsLevel` + `updateGlobeQuality` kept; `wip/graphics-p0-evidence` omitted (whitespace check) but intact on #370 head `928693a` |
| #374 docs | `d74b38e` | |
| #366 market keeper shadow batching | `c3c6f8e` | `budget.cjs phone`: Glass 258→210 (passes), Pier 226→215 (still over 210) |
| #376 Habes E (net delta of #362) | `3ee3c98` | #362 closed as superseded |

Closed as superseded, branches kept: #361, #370, #362.

## Open
- **#375 Stillblade customization** (`feature/stillblade-customization`): another worker's equipment architecture. Untouched. Do not duplicate; coordinate with its owner.

## Known failures and gaps (not hidden)
1. `tests/budget.cjs phone` `street:pier` 215 > 210 draws. Ledger (`VB_BUDGET_PROFILE=pier node tests/budget.cjs phone`): 149 colour + 26 shadow draws on unowned scene meshes (city batches). Needs separate city batching work. Do not raise the ceiling.
2. `tests/touchfly.cjs` ("no slider on foot") and `tests/opentouch.cjs` (Speed slider prompt not shown) each fail one check, identically at `633c870`, before the graphics merges. Cause not investigated.
3. Not run: physical-device FPS/heap, sustained repeated-acquisition heap, dedicated flicker/depth-precision capture, browser tiers 2/3 for the combined graphics work.
4. Production: Vercel commit status was success for each merge and the live site serves new files (e.g. `js/habes-passage.js`); the deployed SHA was not confirmed directly.

## Branch audit
[docs/BRANCH_AUDIT_2026-12-29.md](BRANCH_AUDIT_2026-12-29.md): ~484 remote branches classified by patch-level comparison. 101 touch `js/` or `assets/` and are not in main (needs owner triage, may be superseded by differently written work); about 113 are test/doc/diagnostic only. Nothing deleted.

## Recommended order
1. Confirm the production alias serves the latest main SHA.
2. Take hardware measurements for the combined graphics baseline.
3. Pier draw reduction (item 1), then investigate item 2.
4. Owner triage of the 101 source branches.
5. Reconcile #375 when its worker finishes.

## Tips
- Repo needs `git fetch --unshallow` for merge-base work.
- PR merges: use REST (`gh api -X PUT .../merge`); draft to ready via `.../ccr/ready_for_review`.
- A stacked or pre-squash branch (like #362) is best integrated by applying `git diff <merged-base> <head>` onto main with `git apply --3way`.

## Graphics tiers: Low 0, Medium 1, High 2, Ultra 3
- Profiles (`js/render-profile.js`, merged via #373): pixel ratio 1 / 1.25 / 1.75 / 2; sun shadow map 1024 / 1024 / 2048 / 3072; shader tier equals the preset. `G.quality` is clamped by `graphicsLevel` (0-3, default 2).
- Verified locally (software-rendered): `tests/quality.cjs` exercised all four tiers including Ultra (quality 3 brightness and release of the old bloom and output targets, no shader or page errors); `graphics-diagnostics.mjs` passes.
- **Not verified for Ultra:** `tests/budget.cjs` only measures phone at Low (0) and desktop at High (2); no draw, triangle, geometry or heap ceiling has been measured at Ultra, and no hardware run exists. Adaptive resolution only lowers the shader tier at runtime. Ultra's heap and shadow-map (3072) cost on a phone is unmeasured.
- Next: add an Ultra row to the budget measurement (measure first; do not invent a ceiling), then hardware.

## Commit status
Everything produced in this workspace is committed and pushed (PR #377 holds this note). No uncommitted files remained when this section was written.
