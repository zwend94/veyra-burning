# Veyra Urban Densification and Vertical Metropolis — Phase I

Owner-approved master step 4 (2026-12-27). Start with Orrery Collegium–Anchorage, not citywide expansion. [Owner amendment](ROADMAP_AMENDMENT_2026-12-27_MASTER.md), [surface network](SURFACE_NETWORK.md), [art bible](ART_BIBLE.md), [visual standards](VISUAL_STANDARDS.md).

The representative neighborhood must have usable boulevards and sidewalks, intersecting side streets, plaza, buildings with readable street frontage, shops, an accessible second elevation, and continuous ground and pedestrian movement. Flight remains possible; do not obstruct landing pads, mission access or existing traffic paths. Original civic-to-industrial identity follows the existing altitude gradient. Keep district anchors and IDs unless direct survey demonstrates a justified relocation and its dependencies can be verified. Do not expand merely by adding decorative objects to bridges.

Use existing road, ground support and collision/math layers, planet-local ownership, streamed city and compact meshes; share render and collision data. Measure real corridor clearances and retain existing budget ceilings; preserve seeded towers outside the authorized footprint. No speculative new engine or persistence format.

Acceptance: compare street-level and aerial captures before/after, desktop/mobile and all qualities. Walk and drive both directions through the neighborhood and its intersections/side streets, reach the second level, dismount/park/reload/recall, navigate from map, fly over and land at both existing districts, access missions/merchants, test collisions/edges, preserve existing campaign and save data. Run inherited hardware budget and regression gates without baseline weakening. Only expand to other districts after this representative neighborhood is accepted; cinematic prologue waits. Advanced interiors/NPC routines/economy/activities are milestone 11.

## First playable checkpoint: Exchange neighborhood

Implemented on Phase I PR #59, not merged/accepted. Independent geometry survey used actual seeded city boxes (143 in the relevant eight cells): the straight Collegium–Anchorage link runs x1600→2240, z960, y120→30 (14.0625% grade). The surveyed 80×180 m bounding footprint x1880–1960/z870–1050 clears all existing tower boxes; retain both district anchors, all existing pads, spots, NPCs, and approach turns. No tower removal or district relocation is justified for this representative block. The widened deck tapers from the original 12 m boulevard across 16 m to its maximum 180 m width for the central 48 m, then back again, with the original slope and perimeter rail continuity. All other five links retain their original geometry.

Six constructed street buildings have solid facades, setbacks, shopfront bays, roof fittings and dark sub-deck structural cores. Their highest solid surfaces remain below y98, leaving the crossing air lanes at y105/127 above the block. Two sheltered market counters, real Exchange Provisions merchant through the existing commerce registry, sidewalks, cross street and plaza occupy the actual widened support surface. The sloping, guarded 44 m pedestrian promenade rises 4 m above its starting height to an accessible elevated overlook; the low under-ramp footprint is explicitly excluded from vehicle support and parking. Map geometry shows the actual block and building footprints, cross street, promenade, named destinations, shop and parked vehicle; local routing uses bounded support/collision-aware search. No new save schema or new vehicles; the existing runabout enters, parks and returns normally.

Render: reuse one streamed road mesh, variable-width strip triangles, exact support/collision, two compact local meshes for lit/glow building components; release on leaving range/zone. Node fixture saw 26 solid boxes, 1,548 neighborhood triangles in two meshes, road mesh peak 9,334 triangles at phone range/13,250 desktop, and about 6.77 MB retained deck-collider allocation (forced GC). These are **not** renderer budget, screenshot or live gameplay acceptance. Independent QA exposed downward pavement normals, pedestrian under-ramp vehicle collision/parking, obstacle/parking map routes and browser fixture streaming/interaction issues; corrected with deterministic regressions and explicit named browser checkpoint limits. See QA_REPORT.md.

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
