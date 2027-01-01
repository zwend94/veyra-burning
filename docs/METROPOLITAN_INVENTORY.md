# Metropolitan environment inventory

Read-only register of Veyra's metropolitan environment: what a player can use, what only looks used, and what is missing. It records evidence and recommends priorities. It changes no runtime code, asset, save or layout, and it makes no architectural decision. It supersedes nothing; [METROPOLITAN_MASTERPLAN.md](METROPOLITAN_MASTERPLAN.md) remains the authority for the proposed layout, and [handoffs/METROPOLITAN_FIDELITY_HANDOFF.md](handoffs/METROPOLITAN_FIDELITY_HANDOFF.md) for Market Rise state.

## Method and evidence

- Sources read on `main`: `js/districts.js` (district builder), `js/looks.js` (per-district kit), `js/shop-portal.js` (Halden and Concord Rows shop rooms), `js/merchants.js`, `js/metro-plan.js` and `js/metro.js` (Dominion, Concord Line, lifts, counters), `js/metropolitan-plan.js` and `js/metropolitan-fabric.js` (Market Rise), `js/transport-city.js`, `js/apron-transit.js`, `js/metro-landmarks.js`, `js/compact-frontage.js`, `js/urban-neighborhood.js`, `assets/manifest.json`.
- Browserless checks run read-only on this tree: `node tests/shop-portal.mjs`, `tests/metropolitan-fabric.mjs`, `tests/district-looks.mjs`, `tests/metro.mjs`, `tests/city-cache.mjs`. All exited 0. `metro.mjs` reported 13 landmarks registered, 3 fitted and mounted, 17 vendor leases and 2,485 m of road.
- No browser session, physical device or frame-rate measurement was performed. Visible results below come from code and node output, not from play.
- Coverage limits are listed in [Unresolved coverage](#unresolved-coverage).

## Classification

| Class | Meaning |
|---|---|
| functional | Can be reached and used in ordinary play, with its effect applied (trade, travel, save, collision). |
| partial | Some use works; a named part is absent, unbound or only on some quality tiers. |
| decorative | Visible only. Has no interaction, or its interaction is text or a refusal. |
| inaccessible | Closed by design or by an unbound entrance. |
| repetitive | Functional or visible, but the same pattern is reused without variation. |
| missing | Planned or surveyed in docs, but not built or not mounted. |

Priorities: **P0** blocks or misleads the opening route; **P1** blocks a campaign or transport route beyond the opening; **P2** visible quality or depth gap; **P3** deferred.

Workstreams follow [DEVELOPMENT_COORDINATION.md](DEVELOPMENT_COORDINATION.md): **Duet** (creative and gameplay), **Dot** (integration, release and QA), and **asset pipeline** (owned under Duet's asset placement work).

## Opening campaign route

The opening route is Halden Terrace ground level: opening, cantina, shop and NPC checks, per [ROADMAP_REQUIREMENTS.md](ROADMAP_REQUIREMENTS.md) row A. Its shop entrances are in the register below.

## Register

Entity IDs are inventory identifiers assigned by this document; they are not game IDs. "Source" is the file and the line where the entity is defined or wired.

### Halden Terrace (opening route)

| Entity ID | District | Source | Class | Existing functionality | Missing functionality | Reusable implementation | Priority | Workstream |
|---|---|---|---|---|---|---|---|---|
| MET-H01 | Halden | `js/shop-portal.js:11`, `:34–70` | functional | Grease & Gasket: enterable room, counter dialogue, browse wares. The only shop with a fixed stock list. | Exterior shutter stays solid; the room is a generic kit look. | `openCommerceInterior`, `portalShopId` | P2 (regression guard) | Duet; QA Dot |
| MET-H02 | Halden | `js/shop-portal.js:13–27` (profiles), `:38–66` | functional, repetitive | Ten shops beyond Grease & Gasket, each with stock, buy lists and greetings; each opens a room. | Interiors reuse four look presets only: `cobb`, `brisk`, `pim`, `marsh`. Rooms differ by sign and stock, not by layout. | Same portal path | P2 | Duet |
| MET-H03 | Halden | `js/shop-portal.js:72–103` | functional | Night Bunks: 45 credit rest, saves via existing snapshot; blocked during crossings, prologue and heat. | None found for the stated rule. | Existing `G.api.save` and `heal` | P2 | Duet |
| MET-H04 | Halden | `js/shop-portal.js:104–122` | partial | Pell Freight opens a dispatch room (`dispatch:true`). | Dispatch content and trade were not audited in this pass. | `openCommerceInterior` | P1 (verify) | Duet |
| MET-H05 | Halden | `js/shop-portal.js:28` (`SERVICE_SHUTTERS`), `:38` (skip), `js/looks.js:4–22` (signs) | decorative, inaccessible | Three signs on the street: KEYS CUT, STEAM WASH, PAWN & LOAN. The code deliberately creates no handle for them. | Every one is a visible promise with nothing behind it. The file says services are "explicitly unactivated". | None; a wired service needs a design decision | **P0** | Duet decision; Dot review |
| MET-H06 | Halden | `js/districts.js:316–323` (`nativePortals`), `:91` (`kit`) | functional (shell) | The seeded build has 48 door sites, each with a collision shutter and entry point. Fifteen sign types are instantiated: 45 portals have handlers for retail, bunks or freight; KEYS CUT and STEAM WASH account for the other three shutter-only sites. | PAWN & LOAN is present in the sign pool but is not instantiated by this seed. Exterior shutters are solid; enterable rooms are virtual/portal interiors. | `nativePortals` | P2 | Duet |
| MET-H07 | Halden | `js/shop-portal.js:123–167` (`rowKiosks`), `js/concord-rows.js:224` | functional | Ten native kiosks in Concord Rows. Test `tests/shop-portal.mjs` confirms separate receipts. | Kiosk interiors reuse the same four looks. | `initRowKiosks` | P2 | Duet |
| MET-H08 | Halden | `js/districts.js:395–418`; `tests/cantina.cjs`; `tests/npc.cjs` | functional | The Broken Compass is a solid, furnished cantina with a counter, booths, dice area, Saltwind nook and four NPCs: Brannik, Tamsin, Fennimore and Ressa. The browser check plays Mission 1 through Brannik and Tamsin into a winnable fight; the NPC check attacks nearby named and ordinary people. | No browser rerun was performed in this audit. The named NPCs are invulnerable, and ordinary townsfolk are damageable. | `districts.js` `PLACE.a`, named-NPC and crowd systems | P2 (regression guard) | Duet; QA Dot |
| MET-H09 | The Hollow | `js/looks.js` (no `hollow` entry); `docs/HANDOFF.md:283` | missing | Place exists; drawn by default rules. | No urban look or kit; the handoff records this as uncovered. | `js/looks.js` template | P3 | Duet |

### Sovereign Court and the other principal districts

`js/looks.js` gives a district the urban kit only when it has an entry. An entry with `kit: {}` switches off facade, shop, roof and blade detail. Eight districts have `kit: {}`.

| Entity ID | District | Source | Class | Existing functionality | Missing functionality | Reusable implementation | Priority | Workstream |
|---|---|---|---|---|---|---|---|---|
| MET-D01 | Sovereign Court | `js/looks.js:24–30`; `js/districts.js:313` (banner) | decorative | Banners on the street front; fixed palette. | No shop entrances; no storefront kit. | `js/metro-plan.js` Dominion counters (MET-M03) | P2 | Duet |
| MET-D02 | Canopy Gardens | `js/looks.js:31–38` | decorative | Palette and air only. | No entrances, no merchants, no kit. | Halden kit template | P3 | Duet |
| MET-D03 | The Anchorage | `js/looks.js:55–62`; `js/merchants.js:66`; `js/urban-neighborhood.js:72` | partial | Exchange Provisions is a registered stall with a bound point; `tests/surface-play.mjs:279` checks it. | No shop-front entrances in the district kit. | `urban-neighborhood.js` | P2 | Duet |
| MET-D04 | Glass Market | `js/looks.js:47–54` (blade only); `js/connected-worlds-plan.js:92`; `js/compact-frontage.js:13,108` | partial | Glassway Provisions is a live counter with a test (`tests/metropolitan-fabric.mjs`: "Glassway existing provisions"). | No other entrances; the district has no native shop kit. | `compact-frontage.js` | P2 | Duet |
| MET-D05 | Ember Foundry, Lantern Pier, Orrery Collegium, Quiet Ward, Keelside | `js/looks.js:63, 71, 79, 87, 94` (`kit: {}`) | decorative | Palette, air and surface only. | No entrances, merchants or kit. | Halden template | P3 | Duet |
| MET-D06 | The Sump | `js/looks.js:39–46` (blade 0.3) | partial | Blade decoration only. | No shops in the district; Long Drain Road shop is separate (`js/drain-road.js:100`). | n/a | P3 | Duet |

### Market Rise and the Anchorage–Glass corridor

| Entity ID | District | Source | Class | Existing functionality | Missing functionality | Reusable implementation | Priority | Workstream |
|---|---|---|---|---|---|---|---|---|
| MET-R01 | Anchorage | `js/metropolitan-plan.js:172–173`, `:96` (`shopfront`) | decorative | Underrise arcade: 15 shop bays, walkable; the rail stays. | No merchant, handle or interior behind any bay; only the plain stand-in and library `market-arcade` models. | `market-arcade` GLB; `merchants.js` | **P1** | Duet; asset pipeline |
| MET-R02 | Anchorage–Glass | `js/metropolitan-plan.js:305` (`RISE`), `js/metropolitan-fabric.js:37` (`standIn`) | partial | Pavement, houses, lamps and crowd nodes are placed; street walkable per node tests. Plain stand-in until models load. | Houses have no entrances ("No new shop can be entered"). Parked craft do not drive. | `metropolitan-fabric.js` | P1 | Duet |
| MET-R03 | Market Rise | `js/metropolitan-plan.js:189–197` (`trees`, `planter`); `js/metropolitan-fabric.js:60` | partial, primitive | Trees and planters as boxes and cylinders; `street-tree` GLB loads on Medium and above within 310 m. | Primitive fallback on Low and beyond 310 m. | `assets/environments/street-tree.glb` | P2 | asset pipeline |
| MET-R04 | Anchorage | `js/transport-city.js:12–13` (`CITY_PROPS`) | decorative | Freight haulers, crew bus and two civic skycabs at fixed spots; each gives an explicit "Inspect" refusal. | Not drivable; the cab rank has no ride. | `mountTransport` | P2 | Duet |
| MET-R05 | Anchorage | `js/transport-city.js:15–24`; `js/metro.js:445` (`nearestRoadCar`) | partial | On foot beside a lane car, the player may take a drivable copy. | Needs a lane car nearby; not a stop or a route. | `transport-runtime.js` | P2 | Duet |
| MET-R06 | Anchorage | `js/apron-transit.js:26–60`, `:58` (`initApronTransit`) | functional | Claim or recall the apron runabout; ground ownership saved. Bay markings only on Anchorage. | Single bay; not part of a network. | `apron-transit.js` | P2 | Duet |
| MET-R07 | Anchorage–Glass | `docs/METROPOLITAN_MASTERPLAN.md` (Anchorage–Glass, 1,980 m original); candidate 334 m, not mounted | missing | Original Market Rise alignment is live: `js/metropolitan-plan.js:78–80`. | Compact switchback not mounted; needs parcel survey. | `tools/metro-first-link-survey.mjs` | **P1** | Duet; Dot review |

### Dominion Quarter, Concord Line and public buildings

| Entity ID | District | Source | Class | Existing functionality | Missing functionality | Reusable implementation | Priority | Workstream |
|---|---|---|---|---|---|---|---|---|
| MET-M01 | Dominion | `js/metro-plan.js:84–89` (`STATIONS`), `:106` (`TRAM_LOOP`), `js/metro.js:511–517` | functional | Concord Line: four stations, boarding and alighting; `tests/metro.mjs` reports tram period 139.2 s and 663 ride frames. | None found for the loop. | `metro-plan.js` | P2 | Duet |
| MET-M02 | Dominion | `js/metro-plan.js:90–105` (`ROOFS`, `LIFTS`), `js/metro.js:506–510` | functional | Five public lifts, four tram platform lifts and two roof lifts, each in both directions; each fades and places the player. | None found for the listed set. | `lift()` in `metro.js` | P2 | Duet |
| MET-M03 | Dominion | `js/metro-plan.js:502–508` (`COUNTERS`), `js/metro.js:528`, `js/merchants.js:70–74` | functional | Five central counters, each registered and bound to `G.api.shop`. | Not exercised in this pass. | `merchants.js` | P2 | Duet |
| MET-M04 | Dominion | `js/metro.js:520–527` (lecterns, bowl, rings) | partial | Interact, read or listen; text only. | No effect beyond dialogue. | `lines()` in `metro.js` | P3 | Duet |
| MET-M05 | Dominion | `js/metro-plan.js:847` (`SEALS`); `js/metro.js` (`sealed`, "the door is sealed") | inaccessible (by design) | Sealed until the Hush gate opens. | Do not unseal without the Hush revelation rules in [HUSH_BIBLE.md](HUSH_BIBLE.md). | n/a | n/a | Duet (canon) |
| MET-M06 | Dominion | `js/metro-landmarks.js:4–20` | partial | 13 registered, 3 fitted and mounted (`tests/metro.mjs`). | 10 slots show the plain fallback until leases mount. | `landmarkModel`, `fitTransform` | P2 | asset pipeline |
| MET-M07 | Dominion | `js/metro-plan.js:256`, `:273`; `js/metro.js:107` (`buildPlaceholders`), `:381` (`carPlaceholder`) | placeholder | Primitive stand-ins, swapped when a library model is in the manifest. | Visible primitive geometry until assets load. | `metro-plan.js` slot pattern | P2 | asset pipeline |
| MET-M08 | Between districts | `docs/METROPOLITAN_MASTERPLAN.md` (surveyed roads 9,622 m; Concord Road 2,485 m); `tests/metro.mjs` road 2,485 m | partial, disconnected | Dominion is reachable by tram and lift; other districts are reached by long surveyed roads. | Long routes are not coherent neighbourhoods. Vertical seams exceed the 15% grade cap. | `surface-road-plan.js` | **P1** | Duet; Dot |
| MET-M09 | Pavement | `assets/props/transit-stop.glb`, `-medium.glb`, `-high.glb`; `js/metro.js` LOD detail | decorative, disconnected | Shelters with bench and route board, present in near detail. | Not linked to any stop or ride handler; the only stops with rides are the four tram platforms (MET-M01). | `metro-transit-platform` GLB | P2 | asset pipeline; Duet |
| MET-M10 | Dominion | `js/metro.js:378–415` (`road`, `loadCar`) | functional (visible traffic) | Instanced lane cars; 9,709 m of traffic in `tests/metro.mjs`. | Not a route; cars are adopted only by MET-R05. | `metro.js` | P3 | Duet |

### Environment

| Entity ID | District | Source | Class | Existing functionality | Missing functionality | Reusable implementation | Priority | Workstream |
|---|---|---|---|---|---|---|---|---|
| MET-E01 | All districts | `js/districts.js:177–186` (`tree`) | primitive vegetation | Cylinder trunk with three leaf masses; the fallback whenever a district has no urban kit. | Not a species or a silhouette; repeats across districts. | `street-tree` GLB (`assets/manifest.json`) | P2 | asset pipeline |
| MET-E02 | Footings | `js/footings.js:1–20`, `:114–136`, `:220–242` | functional, inaccessible (some businesses) | Street district under the Sump with four streets, five two-way lift endpoints, NPCs, stalls, Braxton's kiosk, dining seating and Ratchet yard. Sump–Footings, Silt and Undercroft links are live; the east wall opens to Long Drain Road. | Ground-floor tenements are solid shuttered shells. Four open stalls have no merchant. The Ratchet shack is solid outside with one drawn door. The Sump supply lift closes during the Floor ending while Silt/Undercroft remain available. | `footings.js`, `initFootLifts`, `drain-road.js` | P2 | Duet |
| MET-E03 | Zenith | `js/zenith-pavilions.js:3–38`, `:42–123`; `js/main.js:898–941` | functional, partial | Five decks have 15 pavilion interactions wired to existing interfaces (shops, games, fitting, garage, map, journal and contracts), 10 genuinely open-entry rooms and 11 retail bays. Three public pavilion shops and six interior market shops are registered. Front/rear express lifts select decks or hangar; Spindle links Anchorage. | Eleven retail bays are not all merchants: only six market shops are registered. Room decoration is shared across categories, and some walls/fixtures are still purpose-specific primitive geometry. No browser/device run in this pass. | `ZENITH_PAVILIONS`, `ZENITH_ALL_SHOPS`, `main.js` pavilion actions | P2 | Duet; asset pipeline |

## Cross-cutting findings

- **Placeholder geometry.** Primitive stand-ins remain on the Dominion stations and street (MET-M07), Market Rise (MET-R02, R03) and ten landmark slots (MET-M06). Each is replaced only when a lease mounts, so Low quality keeps them.
- **Primitive vegetation.** Every district uses `tree()` when it has no urban kit (MET-E01). Market Rise uses `street-tree.glb` only on Medium and above (MET-R03).
- **Meaningless signage.** Three Halden signs promise services that do not exist (MET-H05). The Market Rise arcade bays carry shop fronts without merchants (MET-R01).
- **Repeated interiors.** Halden and Concord Rows reuse four look presets across all shop rooms (MET-H02, MET-H07).
- **Inaccessible businesses.** Three Halden signs (MET-H05). Anchorage and Glass shopfronts have no entrances outside their single registered counter (MET-D03, MET-D04).
- **Disconnected transport.** Shelters are not linked to rides (MET-M09). Parked vehicles in the city are props, not vehicles (MET-R04). Inter-district travel is by surveyed roads that are not yet coherent (MET-M08).

## Priority order for the opening route

1. **P0.** MET-H05: decide whether the three signs get a service or a plain sign. This is a design decision for Duet; this document does not make it.
2. **P1.** MET-H04 verify the Pell Freight dispatch, then MET-R01 and MET-R07, which sit on the arrival route.

## Unresolved coverage

- No browser run or device test. Halden doors were counted by a seeded builder probe; cantina/NPC functionality is from source and existing browser-test intent, not a rerun.
- Silt, Undercroft and Deeps beyond the Footings connection points remain outside this pass.
- Zenith was audited from pavilions, interior geometry and action wiring, not a browser/device run.
- The draft register in [#678](https://github.com/zwend94/veyra-burning/pull/678) is not on `main`; only its existence was used as a reference.
- No GitHub issue named "Terra" or for the integrator exists in this repository at the time of writing. The coordination register that names the integrator is [DEVELOPMENT_COORDINATION.md](DEVELOPMENT_COORDINATION.md).
