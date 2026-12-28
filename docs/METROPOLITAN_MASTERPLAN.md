# Veyra consolidated metropolis — owner direction, 2026-12-27

Status: **approved direction; proposed surveyed layout, not mounted geometry**. Owner requires the principal surface districts to form a dense continuous city with the elevated Dominion Quarter as geographic and visual center, and the Footings as an extended connected lower city. This supersedes any earlier assumption that the isolated district platforms and long bridges are the final form, not the earlier requirements for gameplay, existing canon, budgets, save compatibility or approved transport. Work within flagship immersion (#122), metropolitan roadmap and the existing renderer. No geometry relocation in this checkpoint.

## Baseline and geography

Sources: [district definitions](../js/districts.js), [Dominion plan](../js/metro-plan.js), [surveyed surface roads](../js/surface-road-plan.js), [metropolis](METROPOLIS.md), [surface network](SURFACE_NETWORK.md), [Footings](../js/footings.js), [ground transport](GROUND_TRANSPORT.md), [Art Bible](ART_BIBLE.md). Axes x east, z south, y up; one cell is 320 m and its world center is ((cx+.5)×320, (cz+.5)×320). The current four-cell Dominion block spans x −1920..−1280, z −1600..−960, civic street y180, Tally Walk y166, upper walks y194, tram y202, ministry deck y242. Sovereign Court is **already part of the quarter**, not a second palace or relocated duplicate. Preserve the existing Court, Concord, Tacet and Legation anchors and courthouse campaign geometry as the fixed center.

The six existing principal districts currently occupy a 5,120 × 2,880 m bounding cell envelope. Their surveyed surface network uses six proposals totaling 9,622 m plus approximately 2,485 m Concord Road; long routes are not coherent neighborhoods. Proposed cell envelope for the same six centers is 1,280 × 960 m (~92% area reduction) while retaining internal district scale. Distances below are horizontal center distances, not measured route lengths or grades.

| District / stable ID | Current cell; y | Proposed cell; y unchanged initially | Role |
|---|---|---|---|
| Halden Terrace / halden | (0,0); 0 | (−7,−5); 0 | West working/residential arrival, hangars and food, dense lower streets |
| Glass Market / glass | (5,−3); 60 | (−4,−5); 60 | East trading boulevard, shaded pedestrian market |
| Sovereign Court / court | (−6,−5); 180 | **unchanged**, part of central quarter | Dominion garrison/campaign, elevated public frontage |
| Orrery Collegium / collegium | (4,3); 120 | (−5,−6); 120 | North academic terrace facing ministries, library/plazas |
| The Anchorage / anchorage | (7,2); 30 | (−4,−4); 30 | East/southeast civilian port, apron, cargo and Spindle connections |
| Ember Foundry / foundry | (−8,0); −240 | (−7,−4); −240 | Southwest industrial service layer, visibly below the civic deck |
| Canopy Gardens / canopy | (3,7); 260 | (−6,−6); 260 | North upper gardens, daylight terraces and distinct elite identity |
| Lantern Pier / pier | (10,−4); 150 | (−5,−3); 150 | South evening entertainment, public promenade and original pier access |
| Quiet Ward / ward | (7,−8); 150 | (−7,−6); 150 | Northwest restricted district; preserve gates, mission conditions, public bypass |
| Keelside / keelside | (−7,6); −360 | (−7,−3); −360 | South lower residential/industrial wing, grounded liner landmark |
| The Sump / sump | (−4,4); −480 | (−7,−5); −480 | Beneath Halden; preserve pillar, vertical hierarchy and Sump missions |
| The Hollow / hollow | (0,−7); −620 | (−6,−4); −620 | Protected deeper layer beneath Tacet; preserve Listener lore and gates |

North up, each named cell is a 320 m planning parcel (not an approved collider):

```
z\x      -7            -6             -5              -4
 -6   Quiet Ward    Canopy Gardens   Orrery        civic apron
 -5   Halden        COURT            CONCORD       Glass Market
 -4   Foundry       TACET            LEGATION      Anchorage
 -3   Keelside      lower link       Lantern Pier   port logistics
```

Sump and Hollow stack below existing proposed parcels; Foundry and Keelside are lower terraces physically integrated via supporting masses, not floating open decks. Canopy retains y260, but the central quarter must visually dominate via an original civic silhouette, connected terraces and the highest central landmark group (survey an indicative crown envelope above the current garden roofline ~y332 and the measured surrounding roofs up to y455; test a y480–520 visual crown or curated civic sightlines **only** after flight/collision/LOD survey; not yet an approved building or altered air route). Preserve the distinct restrained charcoal/violet central authority, civilian warm brick/teal commercial signage and darker lower layers. No copied architecture.

| Principal relation | Old center distance | Proposed |
|---|---:|---:|
| Halden–Court | 2,499 m | 320 m |
| Halden–Orrery | 1,600 m | 716 m |
| Anchorage–Glass | 1,723 m | 320 m |
| Orrery–Anchorage | 1,012 m | 716 m |
| Foundry–Court | 1,723 m | 453 m |

## Continuous urban fabric and vertical layers

- Treat parcel gaps as **occupied urban fabric**: subdivided 30–80 m blocks, plaza fronts and continuous deck/structural podiums, storefront bays at walking height, sidewalks, connected cross streets and pedestrian courtyards. Target ≤80 m of uncovered edge separation before infill, not kilometer-long uninhabited bridges. Existing city tower streaming must reserve only surveyed new footprints; distant old skyline remains procedural.
- Keep existing approved levels and actual player vehicle physics. Put local streets and ground parking on each compatible grade; join Halden 0, Anchorage 30, Glass 60, Orrery 120 and Court 180 by measured terraced/layered boulevards and internal switchbacks. Prefer ≤8% ordinary ground grades, never exceed existing accepted route/vehicle limits; do not attempt a 180 m rise over one 40 m seam. Existing lifts and Concord tram handle pedestrian altitude changes. If a vehicle cannot climb a grade, build accepted service ramps through inhabited blocks or document an explicit park/recall plus lift transfer; do not silently remove existing drivable links or invent a new vehicle engine. Survey air corridors above/through, preserve clearance/landing pads/traffic and Spindle surface-orbit route.
- Rebuild the existing Orrery–Anchorage Exchange and Anchorage–Glass Glassway Terrace in the compact new link corridors using their existing shared road/geometry modules. Keep all shops, route IDs and the Glassway supper choice; the previous geometry is a source/acceptance reference, not discarded content. The Concord Road must be re-surveyed from Halden to the fixed quarter, not left at obsolete world coordinates. No unused voids between functional areas.
- Keep the four upper-air places (Tether Spire, Driftmarket, Skein Rig, Earshot Post at y2050–4750), distinct orbit and Zenith unchanged until a separate survey. They are legitimate atmospheric satellites, not principal new street parcels. Preserve navigation, missions and traffic.
- Audit remaining underground locations: Footings (y−899, below Sump), Silt (−850), Undercroft (−848), Sumpward Reach, Culvert Cross, Stillwater (deep drain −848), sealed interiors (y6000 virtual room roots linked via doors). Relocation of their surface home must not move the independent room root or sever a lift, stair, mission door, public shop, Hush gate, hall, drain or checkpoint. Maintain legacy site IDs. Proposed lower city: a connected bounded Footings grid beneath western/central/eastern metropolis, extending inhabited maintenance streets and service passages towards the surveyed Silt/deep-tile network. Keep original Footings pillar/dens/cages, water/recovery rules and underground quest topology; first extend from a surveyed wall opening, then link to the deep network only after existing drain, portal, grade and collision prerequisites. A single translation of the contiguous Silt/deep block is a candidate, not approved geometry; calculate actual lift endpoint deltas after surface plan. No open traversal through unsurveyed walls or floor rescue.
- Use existing registered GLBs, surveyed wall fitting, skyline instancing, near-only detail and bounded asset leases. Respect #111 placements and #114 independent planetary changes; no mass-loading or new graphics engine. Reuse the procedural low-quality fallback; model surfaces cannot become inaccessible colliders.

## Implementation gates and migration

1. **Plan first (this commit).** Preserve exact Court anchor, audit all 12 main districts + three adjoining Dominion districts, 4 aloft sites, underground/room homes, current road IDs, public/locked routes and missions. Capture same-camera old aerial and street views and exact current performance baseline before relocating geometry. Compare only exact source/candidate; current software-rendering failure is not visual acceptance.
2. **Survey and centralize anchors.** Inventory hardcoded coordinates in district/metro plans, road/rail networks, ground transit, urban-neighborhood and Glassway, map/lift/stair, garage/vehicle spawn/park, city streamed collision/tower clearing, orbital arrival/landing, NPC, campaign/quest spots and underground modules. Freeze district/region IDs, order, RNG seeds, relationship/merchant IDs and per-district local transforms. Convert dependent authored pieces to local-anchor math, with **old positions initially unchanged**, then test before moving anything. Use existing map and transport APIs. No broad speculative rewrite.
3. **Representative relocation and infill.** One independently complete neighboring pair around fixed Dominion first; candidate cells above are subject to footprint, support-pillar, vertical clearance, air route, route grade and no-collision survey. Re-survey gates/roads in same commit. Keep seeded skyline outside new footprint; remove only verified obstructions. Verify actual two-direction walking/runabout, parking/recall, lift/tram, shop and mission access, flight/docking/landing, original IDs and prior saves. Stop if any route, performance or lore gate fails. Extend compact ring only after that pair passes.
4. **Lower city and skyline.** One connected Footings extension at a time, supporting columns and aligned public lifts, service streets and underground environmental storytelling; no unsupported Footings-to-deeps corridor shortcut. Maintain floor rescue and underground progression. Add civic skyline/urban facade assets within authoritative collision and performance caps, with near/distant fallback. Do not remove or relocate canon landmarks before equivalent routes.
5. **Save and release verification.** Format 2 remains unchanged; last place/zone recovery uses stable IDs, checkpoint objectives use same named spots, local transformed parking validated against new supports. Migrate recognized old ground parked world poses once via bounded old-region/new-anchor map (optional layout revision only if needed); otherwise recover safely through existing garage/apron without losing ownership or charging again. Never guess unrelated/offplanet coordinates, duplicate rewards, clear old progression or alter historical flags. Test all old three-slot exports/backup/recovery/concurrent sessions and reloading within/after relocation, all 20 planetary routes. Use actual ordinary walking, driving, transit, flight, NPC and mission interactions, desktop and phone. Preserve existing scene draw/triangle/geometry/texture, heap and true live acceptance thresholds, exact old/new aerial and street captures, physical device sweep where available. Document unperformed checks as such.

This is not an instruction to restart or merge unverified work. The release deadline remains 19:30 CST today; preserve recoverable existing release and flagship checkpoints and do not risk current main by attempting an unsurveyed mass coordinate relocation. Actual geometry changes and their evidence must be separate commits. The planning table is explicitly reversible until representative survey acceptance.

## Read-only seeded-cell survey (checkpoint after plan)

Run `node tools/metro-consolidation-survey.mjs` on the existing tree. This reads the real seeded base descriptor/collider generator, not renderer or gameplay; verifies all 12 original IDs and fixed Court, computes actual horizontal metric reduction, and reports potential conflicts with a nominal 240×240 m parcel and y−4..+120 envelope. It does **not** authorize deleting a tower.

Nine unique proposed parcels currently contain intersecting solid descriptors: Halden 19, Glass 20, Canopy 1, Anchorage 14, Foundry 4, Pier 3, Orrery 10, Ward 12, Keelside 4. Stacked Sump has six intersections in Halden's same proposed cell; Hollow below Tacet and fixed Court have no seeded-tower descriptors but their existing structures/lifts must still be surveyed. Nearby retained high roofs include (−6,−7) y455, (−7,−7) y446, (−8,−3) y444. Thus the centerpiece must be tested from approach cameras against real nearby skyline, not merely the garden floor height. Seeded tower reservation for newly occupied cells and existing local supports require separate measured geometry work.

The actual current road proposal lengths sum to 9,622 m, excluding the 2,485 m Concord extension. Principal envelope and center distance measurements in the plan match code. Tool syntax and execution pass; no runtime file changed, no geometry, grade, traversal or visual acceptance inferred. Next executable step: inventory and preserve coordinate dependencies, then construct only an independently surveyed adjacent infill or anchor adapter after current release acceptance.

### First anchor-preserving implementation checkpoint

The existing Glassway Terrace is now authored relative to its published (1920, 48, 0) anchor in `js/glassway-layout.js`. The roadway and navigation, collision boxes, facade placement, hatch, two supper lamps, parking, merchant map registration and all map paths consume that anchor or the existing surveyed road endpoints. The existing merchant's distinct legacy marker altitude is retained (no navigation behavior change). The surveyed north/south segment is still explicitly keyed to its existing ±640 m limits; a proposed shorter compact segment, rotation, Exchange neighborhood, district anchor registry, transport portals/parked poses and Footings migration remain separate work. **No geometry has moved.**

`node tests/metro-anchor-equivalence.mjs` compared the original 22ab763 source with the refactor: exact matching SHA-256 of all collision boxes, navigation/map metadata, merchant spot, ramp, road points and half-widths, five player paths and 5,661 sampled support/ramp/near positions; byte-identical mesh attributes for all four unstarted/ready/docks/market appearances. The existing focused surface/network/map/save suite passed; no baseline was overwritten. This proves the old layout is preserved, not that compact parcels have been cleared or a relocated city accepted. Proceed only with a separately surveyed and verified neighboring pair; rendered before/after views and actual old-save migration still gate relocation.

### Second implementation checkpoint — preserve the skyline; survey vertical links

The procedural city previously reserved whole cells directly from live `DISTRICTS` coordinates. Moving a district would therefore silently remove all new-cell seeded towers and regenerate old-cell towers. The runtime now reads 17 explicit **legacy** reservations in `js/city-reservations.js` (12 district anchors, Silt/Deeps and three Dominion cells). All 17 remain excluded exactly as before. Newly proposed parcels remain unreserved and untouched until individual collision/flight/footprint approval. Existing city cache, geometry/collision/facade/ad/hologram descriptor hashes, mobile rebuild and unloading pass unchanged; the reconciled #115 static-buffer, adaptation, title stream and GPU-fence checks also pass. No old reservation is released and no new one added.

The survey now quantifies the nominal 240 m parcel seam (not a surveyed vehicle path) against the existing road generator's 15% maximum grade:

| Proposed link | Nominal rise / edge gap | Minimum horizontal run |
|---|---:|---:|
| Halden–Court | 180 / 80 m | 1,200 m |
| Halden–Collegium | 120 / 408 m | 800 m |
| Anchorage–Glass | 30 / 80 m | 200 m |
| Collegium–Anchorage | 90 / 408 m | 600 m |
| Foundry–Court | 420 / 113 m | 2,800 m |
| Glass–Concord | 120 / 80 m | 800 m |
| Collegium–Concord | 60 / 80 m | 400 m |
| Anchorage–Legation | 150 / 80 m | 1,000 m |

All eight direct seams exceed the accepted grade. Start with the **Anchorage–Glass** close-height pair: a grade-controlled inhabited boulevard extending at least 200 m into the two parcels, plus level pedestrian frontage and existing parking. Larger altitude differences require switchbacks inside inhabited blocks, lift/tram interchange, and verified ground routes; a straight steep bridge is not an accepted replacement. Before relocating a district, reserve or precisely clear only surveyed footprints, preserve its existing low/high landing approaches, and test the old-save/parking/mission transforms. The actual Court top is y261, Dominion plan envelope y307, and surrounding retained seeded rooftops reach y455. A visually dominant civic crown/sightline requires a separate confirmed flight corridor/LOD survey; **no crown or relocated geometry has been built**.

### First candidate compact boulevard, not mounted

`node tools/metro-first-link-survey.mjs` now tests an actual proposed Anchorage–Glass connection against the original authored district boxes, translated with the existing approved road rail openings. It uses the real shared road strip generator, all fixed Dominion solid descriptors and actual seeded cells. Candidate endpoints `(-1145,30,-1225)` and `(-1095,60,-1335)` use the original gate-local offsets. A 334 m inhabited switchback boulevard is **83.1% shorter** than the original 1,980 m alignment, with maximum grade 12.5% below the existing 15% cap. Swept 4.2 m headroom hits zero translated authored solids, zero fixed Dominion solids, zero seeded road-corridor solids; nearest landing-pad centre 25 m. Existing supported deck, curb, support-pillar and complete parcel clearance remain separate from this above-road swept test.

The two *parcel* envelopes still contain 14/20 seeded obstructions respectively, unlike the clear narrow road corridor. Do not clear whole proposed cells or move district anchors from this result alone. Glassway's original 200 m straight local footprint does not fit the switchback unchanged; its preserved shop/terrace/mission must be independently fit as an inhabited adjoining pedestrian plaza (including its orientation, grade and walk connection), and all other original districts' links must be reconciled. Ground records use existing `vehicle-state.js` cleaned parking poses, `ground.js` validates and recalls invalid saved parking: translate only a recognized old local pose through an approved schema-compatible mapping, preserve ownership and safe fallback, never move offworld parks. The original corridor, geometry, save state and flight are untouched. Next gate: individual new parcel reservation, authored/seeded support and flight survey, and Glassway plaza fit; then an actual isolated relocation with old/new save, road, walk, drive, landing and comparative screenshots.
