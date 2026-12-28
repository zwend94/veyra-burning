# GROK_BUILD HANDOFF — PR #187 performance / memory

**Agent:** Grok Build  
**Time:** 2026-12-28  
**Branch:** `feature/perf-187-memory-reconcile`

## Remote state (CRITICAL)
- Branch exists on origin from main `2d43b3b`.
- **Pushed OK:** `js/rig-shadow.js` (indexed compaction + retireGpuResource) @ commit `0fd40e5`
- **Pushed OK:** this handoff
- **BROKEN PLACEHOLDER (must fix before any review):**
  - `js/capitals.js` currently literal `PLACEHOLDER`
  - `tests/city-cache.mjs` currently literal `PLACEHOLDER2`
- Correct full file contents are saved in project artifacts for restore:
  - `artifacts/capitals-PERF187.js` (main + UNIQUE_STATIC_HULLS packing)
  - `artifacts/city-cache-PERF187.mjs` (indexed-shadow asserts)
  - `artifacts/rig-shadow-PERF187.js` (matches remote)

## Intended source changes (local verified)
1. `js/capitals.js` — `indexStaticBatch` for unique NPC hulls dreadnought/carrier/wreck
2. `js/rig-shadow.js` — bit-equal vertex compaction, indexed proxy, retireGpuResource
3. `tests/city-cache.mjs` — indexed shadow order/size + GPU-sweep forgetfulness asserts

## Tests (local)
- PASSED: `node tests/fleet-detail.mjs`
- PASSED: `node --max-old-space-size=768 tests/city-cache.mjs` (prior session)
- Browser heap acceptance NOT run

## Immediate next action for any agent with large-file push capacity
1. Restore `js/capitals.js` from `artifacts/capitals-PERF187.js` (or local build)
2. Restore `tests/city-cache.mjs` from `artifacts/city-cache-PERF187.mjs`
3. Open PR vs main; run browser memory gates against exact SHA
4. Do not merge until mobile≤260 and desktop≤245 ordinary/fixed-camera pass
