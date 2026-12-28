# GROK_BUILD HANDOFF — PR #187 performance / memory

**Agent:** Grok Build  
**Time:** 2026-12-28  
**Branch:** `feature/perf-187-memory-reconcile`

## Source changes on branch
1. `js/capitals.js` — indexStaticBatch for unique NPC hulls dreadnought/carrier/wreck
2. `js/rig-shadow.js` — bit-equal vertex compaction, indexed dynamic proxy, retireGpuResource
3. `tests/city-cache.mjs` — indexed-shadow asserts + GPU-sweep forgetfulness
4. `docs/handoffs/GROK_BUILD_HANDOFF.md` — this file

## Tests (local)
- PASSED: node tests/fleet-detail.mjs
- PASSED: node --max-old-space-size=768 tests/city-cache.mjs
- Browser heap acceptance NOT YET RUN

## Next
1. Open PR vs current main
2. Run browser memory acceptance (mobile ≤260 MB, desktop ≤245 MB)
3. Do not merge until gates pass
