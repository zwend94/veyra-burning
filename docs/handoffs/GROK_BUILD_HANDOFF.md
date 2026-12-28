# GROK_BUILD HANDOFF — PR #187 performance / memory

**Agent:** Grok Build  
**Time:** 2026-12-28  
**Assignment:** Resolve #187 integration, port outstanding memory improvements, eliminate memory acceptance failures.

## Branch / SHA
- Branch: `feature/perf-187-memory-reconcile` (from `origin/main` @ `2d43b3be37adf5728ada5187991dcf3d72098dc8`)
- Pushed via GitHub connector after local auth was unavailable.

## Completed source changes
1. `js/capitals.js` — `indexStaticBatch` for unique NPC hulls `dreadnought`, `carrier`, `wreck`; preserve repeated-class `shareHullArrays`.
2. `js/rig-shadow.js` — full port from #187: bit-equal vertex compaction, indexed dynamic proxy, `retireGpuResource` on clear.
3. `tests/city-cache.mjs` — indexed-shadow expansion equality, compact storage assertion, GPU-sweep forgetfulness after retire.
4. `docs/handoffs/GROK_BUILD_HANDOFF.md` — this file.

## Tests
- PASSED (local): `node tests/fleet-detail.mjs`
- PASSED (local): `node --max-old-space-size=768 tests/city-cache.mjs` (prior session)
- NOT RUN this session: browser heap acceptance (mobile ≤260 MB, desktop ≤245 MB ordinary/fixed-camera)

## Next
1. Confirm remote branch SHA and open/update PR vs current main (replace stale #187 head).
2. Run browser memory acceptance against exact pushed SHA.
3. If over budget: measure inactive orbital capital retention on surface routes; implement deferred dispose only with measured savings.
4. Do not merge until memory gates pass; do not raise thresholds or force GC.

## Not ported from stale #187
- Stale QA_REPORT / suite / ci-plan deltas
- prepareHaldenShadows main-loop wiring (main already syncs deep-city rig shadows)
- Old city-cache district reservation assertions (would regress Connected Worlds)
