# Veyra Urban Densification and Vertical Metropolis — Phase I

Phase I's Exchange (#59) and Glassway Terrace (#67) are merged; Phase II Dominion Quarter (#78) is merged under the owner's scoped release authorization, with browser/device verification still outstanding. The original requirements and dependency order below are kept as design and acceptance evidence, not active merge restrictions superseded by the owner's later authorization. [Metropolis](METROPOLIS.md).


Owner-approved master step 4 (2026-12-27). Start with Orrery Collegium–Anchorage, not citywide expansion. [Owner amendment](ROADMAP_AMENDMENT_2026-12-27_MASTER.md), [surface network](SURFACE_NETWORK.md), [art bible](ART_BIBLE.md), [visual standards](VISUAL_STANDARDS.md).

The representative neighborhood must have usable boulevards and sidewalks, intersecting side streets, plaza, buildings with readable street frontage, shops, an accessible second elevation, and continuous ground and pedestrian movement. Flight remains possible; do not obstruct landing pads, mission access or existing traffic paths. Original civic-to-industrial identity follows the existing altitude gradient. Keep district anchors and IDs unless direct survey demonstrates a justified relocation and its dependencies can be verified. Do not expand merely by adding decorative objects to bridges.

Use existing road, ground support and collision/math layers, planet-local ownership, streamed city and compact meshes; share render and collision data. Measure real corridor clearances and retain existing budget ceilings; preserve seeded towers outside the authorized footprint. No speculative new engine or persistence format.

Acceptance: compare street-level and aerial captures before/after, desktop/mobile and all qualities. Walk and drive both directions through the neighborhood and its intersections/side streets, reach the second level, dismount/park/reload/recall, navigate from map, fly over and land at both existing districts, access missions/merchants, test collisions/edges, preserve existing campaign and save data. Run inherited hardware budget and regression gates without baseline weakening. Only expand to other districts after this representative neighborhood is accepted; cinematic prologue waits. Advanced interiors/NPC routines/economy/activities are milestone 11.

**Phase II, the Dominion Quarter** (four touching districts, first complete metropolitan area) is described in [METROPOLIS.md](METROPOLIS.md).

## First playable checkpoint: Exchange neighborhood

Pedestrian route clearance follows the actual 1.8m avatar height plus a 0.2m margin; vehicle clearance stays 3.4m. The market awning is overhead and no longer prevents a walk back to the crossroads from the shop counter. Solid walls and the protected promenade remain unchanged.

Implemented on Phase I PR #59, not merged/accepted. Independent geometry survey used actual seeded city boxes (143 in the relevant eight cells): the straight Collegium–Anchorage link runs x1600→2240, z960, y120→30 (14.0625% grade). The surveyed 80×180 m bounding footprint x1880–1960/z870–1050 clears all existing tower boxes; retain both district anchors, all existing pads, spots, NPCs, and approach turns. No tower removal or district relocation is justified for this representative block. The widened deck tapers from the original 12 m boulevard across 16 m to its maximum 180 m width for the central 48 m, then back again, with the original slope and perimeter rail continuity. All other five links retain their original geometry.

Six constructed street buildings have solid facades, setbacks, shopfront bays, roof fittings and dark sub-deck structural cores. Their highest solid surfaces remain below y98, leaving the crossing air lanes at y105/127 above the block. Two sheltered market counters, real Exchange Provisions merchant through the existing commerce registry, sidewalks, cross street and plaza occupy the actual widened support surface. The sloping, guarded 44 m pedestrian promenade rises 4 m above its starting height to an accessible elevated overlook; the low under-ramp footprint is explicitly excluded from vehicle support and parking. Map geometry shows the actual block and building footprints, cross street, promenade, named destinations, shop and parked vehicle; local routing uses bounded support/collision-aware search. No new save schema or new vehicles; the existing runabout enters, parks and returns normally.

Render: reuse one streamed road mesh, variable-width strip triangles, exact support/collision, two compact local meshes for lit/glow building components; release on leaving range/zone. Node fixture saw 26 solid boxes, 1,548 neighborhood triangles in two meshes, road mesh peak 9,334 triangles at phone range/13,250 desktop, and about 6.77 MB retained deck-collider allocation (forced GC). These are **not** renderer budget, screenshot or live gameplay acceptance. Independent QA exposed downward pavement normals, pedestrian under-ramp vehicle collision/parking, obstacle/parking map routes and browser fixture streaming/interaction issues; corrected with deterministic regressions and explicit named browser checkpoint limits. See QA_REPORT.md.

## Third playable checkpoint: Market Rise and the understory (Anchorage to Glass Market, compact layout)

Draft pull request #452, source checked in Node and looked at in software WebGL only. The compact boulevard from Anchorage (y 30) to the Glass Market (y 60) keeps its line, width of carriageway and grades. What stands around it is new.

- **The understory.** Seven core districts (Anchorage, Glass Market, Collegium and the four of the Dominion Quarter) now stand on lit city blocks with ledges and built-on lower dwellings, down to y -900, instead of a slab on thin columns. Hue follows the district above; the ledge dwellings are the same salvage everywhere. Nothing rises above a deck, enters an air lane or touches a seeded tower, and a ledge never counts as arriving at the district above it (`noland`).
- **Market Rise.** The upper street and the outside of the turn gain a 3 m pavement and eight houses with lit, set-back shop windows. The Tariff House, with its dial, stands west of the port gate on a forecourt that closes the drop there. Old seam houses get matching windows, cornices and balconies. Gates, lanterns, planted banks, parapet lamps and crossings run the length of the climb. No door is drawn where there is no room to enter.
- **The Underrise arcade.** Fifteen shop bays under the lower street face the port, using `frontage-grocer`, `frontage-teahouse`, `frontage-repair` and `frontage-clothier`; two `freight-hauler` and one `crew-bus` stand at the Tariff House. The bays and vehicles load near the street on medium and above (medium-detail files on high). A plain drawn version stands until they arrive and always on low, and collision is the same in every case.
- **The Arrivals Walk.** A roofed way with seats, trees and hanging signs runs down the middle of the landing field, from the arrival point to a small square before the gate, and lamps set in the deck lead on to the climb. It leaves the marked service lane, all six pads, every named place and every line the port's crowd walks clear. It uses `metro-sidewalk-service`, `transit-stop`, `street-tree` and a rank of two `civic-skycab`.
- **People.** The Anchorage and Glass Market crowds may walk the rise. Head counts are unchanged. Once 26 of one district are on the rise, no more are placed there out of sight; this is a soft limit: people still walk in, and 59 to 64 of both districts were seen at once in 50-second watches.
- **Ownership.** Data and collision are in `js/metropolitan-plan.js`; drawing and streaming in `js/metropolitan-fabric.js`, called by the surface network. The city blocks and their lights are rows in the seeded skyline's own instanced meshes (`standing` in `js/city.js`), so they add no draw calls. Street detail is built within 520 m (330 m on low) in two painted halves, and its library models are merged into three draws within 310 m; all of it is released further out.

Checks: `node tests/metropolitan-fabric.mjs` covers lanes, seeded towers, pads, roads, walking and driving both ways, 1,360 walks that must not end in a fall, crowd nodes, model leases and release. `node tests/veyra-gfx.cjs <tag>` takes the fixed before and after views, and `node tests/veyra-reentry.cjs [phone]` leaves for orbit and returns, changes quality and flies the street. Before and after: [city](asset-fidelity/metropolitan/city-from-the-air.jpg), [port](asset-fidelity/metropolitan/port-and-tariff-house.jpg), [arcade and gate](asset-fidelity/metropolitan/arcade-and-gate.jpg), [Market Rise](asset-fidelity/metropolitan/market-rise.jpg). Hardware frame rate, a natural played journey and touch play remain open.

## Acceptance on hardware-ready checkout

Run inherited gates in HANDOFF.md and these new tests:

```sh
VB_HARDWARE=1 node tests/suite.cjs --tier=2 surface-urban urban-walk --json
VB_HARDWARE=1 node tests/urban-capture.cjs /tmp/urban-after
git worktree add --detach ../veyra-urban-before df426cfebf7a052853bc0861356a6e475211ffd6
cp tests/urban-capture.cjs ../veyra-urban-before/tests/
(cd ../veyra-urban-before && VB_HARDWARE=1 node tests/urban-capture.cjs /tmp/urban-before)
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
VB_HARDWARE=1 node tests/suite.cjs --tier=3 --json
```

Compare street, cross-street and aerial PNGs at each quality; inspect pavement winding, rail joins and canopy clearances. Capture matching street/aerial images and numerical draw/geometry/heap metrics at the new block. Hardware harness rejects software renderers and unavailable heap. Actual input fixture drives into the side street, dismounts, checks map and Continue pose; named post-Continue proximity checkpoint verifies remount only, not a return journey. Manually drive/walk/fly from both districts, navigate to/from a parked runabout and the shop, browse and buy/sell, walk the promenade both ways, land at original pads, verify mission access and compare old saves. Confirm real phone and gamepad controls. Do not approve more neighborhoods or release until this representative one is accepted; advanced interiors and roles remain deferred. The later owner authorized separate parallel prologue, fleet and campaign development, not claiming Phase I accepted or changing release gates.

Production-integration reconciliation: main `f148f45` incorporates PR #62’s authoritative [Valech bible](lore/VALECH.md); no Phase I geometry or acceptance rules changed. Separate visual issue reported without a reproducer (see QA_REPORT.md).

Latest production integration: main `47215c4` includes merged fleet and asset library. Actual cloud preview of prior head verified low-quality start, route map, taxi, waypoint and initial character movement. Real traversal/visual screenshots of the block and device/GPU budgets remain outstanding. The overlook path now uses the open west end with rails intact; deterministic full approach, ascent and return pass. Repeat the updated `urban-walk.cjs` on hardware.

## Second playable checkpoint: Glassway Terrace (Anchorage–Glass Market)

The owner subsequently authorized a second representative neighborhood independently of outstanding hardware verification. The implementation starts from main `fd85fee` (Exchange, prologue, fleet, Veyra campaign and asset library merged). It is not a new release or claim of Phase I completion. No re-survey/relocation of other districts.

- Actual seeded box survey checks all 173 boxes from x-cells 5–6 and z-cells −2–1 against the padded footprint x1871.5–1968.5 / z−100–100 / y15–96. No overlap. The existing Anchorage–Glass centerline (x1920, z640→−640, y36→60, 1.875% grade) is unchanged. At z±100 the original 12m roadway begins its 20m taper toward a 96m-wide developed slab; through centerline and all ten previously approved district rail openings stay unchanged. Buildings and lower structural cores stay inside that envelope, above y15 and below y96, thus clear of air lanes around −53 and 105 even with traffic's vertical jitter. No city seed or population shift, pad change, district relocation, campaign anchor, or existing save-schema change.
- Six inhabited-looking terraced blocks have physical lower cores, upper setbacks, differentiated glazing, storefronts, sidewalks, a plaza/cross street and planters. The real Glassway Provisions counter at x1888/z−11.5 has its own stock using shared commerce. A 40m ramp rises 4m to a guarded 15m pedestrian terrace; its low-underpass footprint is excluded from driving and parking. Accessible approach is through the open south end; map paths avoid ramp rails. Signed map destinations: crossroads, provisions, plaza parking and terrace. Existing apron runabout can drive from Anchorage, park on the west plaza and continue to Glass Market. No new vehicle or save schema.
- Shared asset `exchange-storefront` is used at medium/high within 110m through `acquireAsset`; crossing 155m or selecting Low releases it, including stale in-flight requests. The underlying occupied wall/fallback and commerce do not depend on asset availability. No asset paths, manifest or Duet pipeline files modified. Six original procedural blocks plus a reused façade preserve original IP and district palette.
- Existing two compact neighborhood mesh groups stream near the player and dispose beyond range; the optional façade adds at most 480 triangles/two draws. The road remains one batch. Deterministic measurements and remaining limits are in [QA_REPORT.md](../QA_REPORT.md); this is not a hardware-budget pass.

### Glassway acceptance

From this feature branch (or an independent checkout of its exact head):

```sh
node --expose-gc tests/surface-play.mjs
node tests/suite.cjs --tier=1 node-surface- node-road node-mapdata node-saves node-commerce node-catalog node-asset-library --json
VB_HARDWARE=1 node tests/suite.cjs --tier=2 surface-glassway glassway-walk --json
VB_HARDWARE=1 node tests/glassway-capture.cjs /tmp/glassway-after
git worktree add --detach ../veyra-glassway-before fd85fee
cp tests/glassway-capture.cjs ../veyra-glassway-before/tests/
(cd ../veyra-glassway-before && VB_HARDWARE=1 node tests/glassway-capture.cjs /tmp/glassway-before)
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
VB_HARDWARE=1 node tests/suite.cjs --tier=3 --json
```

For functional testing without a GPU, run the same input/capture commands without `VB_HARDWARE=1`; report visibly as software rendering. Then compare matching boulevard, cross-street and aerial PNGs at each quality. Inspect facade overlay, slope, ramp guardrail joins and collision, overhead air lane, unchanged landing pads and building clearance. On actual devices, walk shop/terrace/return, drive both ways along Anchorage–Glass Market, enter and park at the west plaza, reload/remount/recall, follow map from each district and Exchange, buy/sell, fly overhead and land at original pads, and resume original missions. Capture desktop/mobile/gamepad evidence. The input fixture begins at a named checkpoint and exercises real driving, parking and Continue; the named proximity checkpoint after Continue checks remount, not a full return journey. Keep unchanged GPU/heap thresholds. Do not weaken tests, declare Phase I complete, or widen more corridors without separate authorization.
