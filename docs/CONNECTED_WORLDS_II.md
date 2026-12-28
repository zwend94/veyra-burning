# Connected Worlds II — physically consolidated Veyra

Owner direction 2026-12-27: replace geographical separation with one coherent, inhabited metropolis, not additional long bridges. Graphics must advance simultaneously: original district identity, professionally composed storefronts/structures, texture/material variation, interiors and contextual activities; use existing GLB caching, proximity leases and collision infrastructure. See [Art Bible](ART_BIBLE.md), [visual standards](VISUAL_STANDARDS.md), [asset handoff](ASSET_LIBRARY_HANDOFF.md) and [utilization](ASSET_UTILIZATION.md).

## Current source checkpoint (not release-ready)

Baseline `93c4b4fd8ee2a66081dec7ba43c3a484e6cd46e2`, branch `feature/connected-worlds-consolidation`. Existing #58 surface transport, #154 Concord Rows and #195 Listening Court correction preserved. #196 owns district appearance/identity, campaign, player and open-road work; coordinate exact shared hunks, do not modify its branch. Other planetary work excluded. Dot remains release coordinator.

The previous [masterplan](METROPOLITAN_MASTERPLAN.md) records all district anchors and preserved center, vertical hierarchy and old world distances. Its first surveyed pair becomes a **real assembled relocation fixture**: same production district builders, full translated original boxes, spots, pads, NPCs, translated scoped rail openings, production road collider and actual movement.

| District | Original cell / center / y | Candidate compact cell / center / y |
|---|---|---|
| Anchorage | (7,2), (2400,800), 30 | (−4,−4), (−1120,−1120), 30 |
| Glass Market | (5,−3), (1760,−800), 60 | (−4,−5), (−1120,−1440), 60 |
| Dominion core | fixed (−6,−5) Court, adjoining three districts | unchanged |

The 334m U-shaped grade-controlled corridor uses the original local gates, 83.1% shorter than the former 1,980m link. Center separation falls from 1,723m to 320m (81.4%). No teleport. Walking at 8m/s actual physics in both directions was 41.9 seconds; original route length predicts ~248 seconds at the same speed (not an observed old-route run). Max slope 12.5%, unchanged allowed 15%. Original spots are translated exactly; unchanged NPC/pad counts, full collider translation with original openings, no authored or fixed Dominion headroom collision. The fixture is not yet registered in live game: independent legacy routes, complete seeded parcel clearance, Glassway/Exchange integration, old saves/apron parking, frontages and render acceptance remain prerequisites.

`node tests/connected-worlds.mjs` passes real translated district builder, support and bidirectional actual walk. Existing runtime remains unchanged except an optional explicit railing parameter used by the isolated fixture. No deployment, no claimed ordinary browser or hardware verification.

## Immediate next checkpoint

Build the frontage as occupied urban fabric within the proven corridor; retain and fit the existing Glassway merchant, terrace and activity, with appropriate original registered GLBs instead of arbitrary primitives. Complete parcel reservation (legacy seeded towers and clearance), connected alternate districts/road gates, local apron/parking and relocation-safe map anchors. Mount real source in isolated branch, test runabout and normal controls, original saves/recovery/commerce, desktop/phone budget and matched street/aerial capture. Only after acceptance expand to Orrery and other principal districts; preserve established fixed Dominion, Concord Rows and protected underground routes. Track exact SHA and evidence per incremental checkpoint.

### Occupied seam checkpoint (reconciled #196)

Reconciled `a65464bbeb25a008bc6d5bd327bcb08cf0198e00`; existing #196 district identities, artist-authored materials, original open-road gameplay and companion changes preserved. The original translated boxes/spot/pad checks, #196 `tests/district-looks.mjs` and 264-module syntax/graph check passed.

- Production road-plan strips now widen **one continuous deck** southwards along the intervening eastbound leg to create an actual 22m pedestrian band. An initial two adjacent decks caused the real controller to catch a side face; one merged strip with straight collinear taper nodes fixes the actual defect. Outer rail, deck and mesh use the same plan; no separator across the street-to-frontage path.
- Five visually distinct occupied port/market street frontages, deep podiums, layered terraces, recessed glazing, lamp columns, planters, and an open furnished provisions room with actual floor/wall/counter colliders. Reuse original registered `storefront-provisions`, `metro-civic-colonnade`, `street-tree` through bounded proximity leases and release callbacks; low-quality procedural materials/geometry survive failed/unloaded GLBs. Native asset rendering pending the isolated capture (not claimed from deterministic evidence).
- Same 334m route walked 41.9s each direction and driven 26.2s each direction with the real production apron runabout controller and its existing speed/grade/footprint limits. Actual pedestrian walk from roadway across the widened band into the furnished shop passes; no unsupported step and no translated-district or fixed Dominion/road clearance violation. Explicit release removes scene groups and collision providers.
- A temporary link back to the still-remote Collegium and Pier can be swept clear but would be ~5 km and ~4.8 km respectively — unacceptable as the final compact city. Do not implement such long new connectors as the solution. Complete neighboring parcel consolidation and preserve existing Exchange/Glassway supper content before activating the live relocation. `tools/compact-route-survey.mjs` records this negative design result, not an accepted route.
- `tests/connected-worlds-render.cjs desktop|phone` captures real renderer composition of the relocated source pair, actual GLBs and fixed Dominion Court. It also captures original game Glassway baseline and distinguishes isolated authored composition from full-game performance. It is not a substitute for the final normal-game rendered, asset-budget, input, save and travel checks.

No production acceptance yet. Format-1/2 migration remains with the dedicated save worker; this branch owns only geographic relocation and recognized Veyra ground parking anchors. Do not infer player position from arbitrary legacy or offworld coordinates.

## Integrated six-parcel checkpoint — 23:00 CST

The feature branch now uses the actual production district and surface-network entry points, not only the authoring fixture. Six original stable-ID districts physically relocate around fixed Dominion quarters, with no duplicated legacy districts:

| District | Original center (x,y,z) | Compact center (x,y,z) |
|---|---|---|
| Anchorage | (2400,30,800) | (−1120,30,−1120) |
| Glass Market | (1760,60,−800) | (−1120,60,−1440) |
| Orrery Collegium | (1440,120,1120) | (−1440,120,−1760) |
| Canopy Gardens | (1120,260,2400) | (−1760,240,−1760) |
| Lantern Pier | (3360,150,−1120) | (−1440,150,−800) |
| Quiet Ward | (2400,150,−2400) | (−2080,150,−1760) |

The 20m Canopy descent is deliberate: the gardens still stand 60m above fixed Sovereign Court, but a compact 941m driveable grade becomes possible without changing vehicle limits. Halden, Foundry, Keelside, Sump, Hollow, the deep network, air platforms and the five inhabited Concord Rows remain at existing anchors while their exact relocation/validation continues. Their legacy positions and acceptance are not silently discarded. Original reservation cells are still protected; six new surveyed authored cells replace conflicting seeded terrain while adjacent seeded skyline remains.

New compact connection lengths: Concord→Collegium 659m (reuses existing Concord/Halden route in graph instead of obsolete Halden→Collegium bridge and restores its two rail barriers), Collegium→Anchorage 950m, Collegium→Canopy 941m, Anchorage→Glass 334m, Glass→Pier/Ward through route and pad-safe walking spur; old 1,980m Anchorage–Glass route replaced. Total nominal six links ~5.95km vs 9.62km (38% less), including two slight longer legs for safe grade transitions, not a claim every individual path is shorter. Halden→existing Concord Road is retained; actual group AABB now concentrated around Dominion rather than scattered east and north. Complete Halden/core and lower city are still separate work.

Actual `node tests/surface-play.mjs` passed all 10 directional ground drives and the 5 ordinary physics walking routes plus Pier pedestrian bypass. Single owned apron runabout from relocated Anchorage bay through Collegium, new connected Skyway and existing Concord Rows to Halden: 6,957 x .05s steps including slow corners; parked pose restores exactly. Original Exchange stalls/upper ramp re-fitted to the narrow compact seam: support, swept collision, drive, route, merchant, ramp ascent/descent, parking refusal on walk-only ramp, disposal passed. Glassway's original seller and Six Minutes Fast retained, new real open shop and raised public terrace: 900 widened support samples, vehicle parking, both persistent supper branches, stale-slot/repeat/remote choice rejection, accurate map route, lights, disposal passed. Initial real shared-junction rail collision, two-deck pedestrian lip, and under-ramp directions discovered and fixed. Existing Format-2 last-place ID unaffected; recognized legacy Veyra apron parking transforms only at exact old parcel elevations, invalid/remote records stay with original recovery logic. No changes to Format-1 engine.

Additional focused pass: connected-worlds, surface-transport, historical surface-network/metro-anchor-equivalence (original baseline/hash unchanged, explicit historical data), city-cache (all untouched baseline hashes preserved, new six exclusions explicit), district-looks (#196), asset-library/index (125 manifest /123 GLB, all hashes and budgets checked), static 265 modules. Actual browser fixtures now follow active coordinates rather than old landmarks. New full-game scene capture `tests/connected-worlds-live.cjs` checks all six registered centers, actual native mounts and far eviction; strict unchanged phone/desktop scene thresholds. Still run actual hosted ordinary desktop and mobile drive/merchant/save, full real city captures and evaluate global memory/budget, actual missions, navigation, flight and hardware where available. Do not merge while these gates are outstanding.

### Visual evidence and new original assets

Review-only [#204 exact composition evidence](https://github.com/zwend94/veyra-burning/actions/runs/52226033686) desktop/phone 2/2: actual source frontage with existing storefront, colonnade/tree GLBs mounted/evicted; inspected street and shop images. Isolated after 92/77 draws versus old full scene 196/178, **not comparable global metrics**. Heap desktop 272.8MB on both earlier fixture views (>245 actual ceiling), phone 242.2MB; no global resource acceptance. Aerial preview lacked neighboring city by design and was not accepted as final presentation. To improve actual fidelity, new original `compact-port-upper` (81,724 B, 4,664 tris, 3 draws) and `compact-market-upper` (72,304 B, 4,104 tris, 3 draws) are registered, credited, reproducible in `tools/build-compact-metropolis-assets.mjs` and mounted through bounded native leases in the full scene. Different layered industrial and ceramic facade materials respect #196/Art Bible. One additional near skin on phone and two on desktop, no added textures. Actual new model rendered verification pending. [Asset utilization](ASSET_UTILIZATION.md); native housing skins assessed for Zenith gallery or explicit native-only reason with station owner.
