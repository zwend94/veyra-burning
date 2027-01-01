# The Zenith Exchange — Crown of Commerce

## Implemented five-level hub

Merged #105 after #100 implements five connected levels: The Undercurrent, The Meridian, The Exchange, The Crown and The Grand Concourse. `js/zenith-hub.js` owns HUB_COVERAGE, adjacent lifts and desk fixtures. #109 adds 18 bounded exhibits; #111 proposes 15 more and native fits, still separate. The future coverage contract maps compatible mechanics to shared services with safe fixture/external exceptions; retain Spindle/property/save identity and unchanged mobile budgets. Actual rendered/device acceptance remains separate.


**Status:** #75 foundation was merged at ec84548. The commercial-interiors expansion (#82) merged as part of the four-PR release; its Spindle market row, local merchants, games, services and sandbox are playable slices. #100 is a separate inward-facing eleven-storefront correction in release reconciliation; do not confuse it with the deployed #82 layout or verified rendered acceptance. The owner designated Zenith a premier canonical destination and permanent reusable RPG test hub. Preserve original IP; thematic inspiration is adaptive reuse of a former orbital shipyard, not a reproduction of any licensed station, vessel or character.

## The sphere outside — 2026-12-31

From orbit Zenith is now one great sphere, 208 m across, cut by lit trenches into the same five levels that are walked inside. The landing bay comes out of its front as a prow; the tether's transit ring enters it on the other side; the covered walk to the price boards passes through its flank. `js/zenith-exterior.js` composes it (`ZENITH_LEVELS`), `js/megastructure.js` has the building blocks.

| Level | Where on the sphere | How a pilot knows it |
|---|---|---|
| 1 Undercurrent | The whole underside | Ribbed copper hull, cargo cradles and tanks, sparse amber slits, the keel with its landing lamps |
| 2 Meridian | A drum set back under a lip | Violet, blue and rose light fins of uneven height |
| 3 Exchange | The docking ring on the equator | Silver ring, cyan double line, berths with lit mouths and lead-in lamps, the landing bay's prow |
| 4 Crown | Three setbacks above the ring | Ivory and jade, paired arched windows, planted terraces |
| 5 Grand Concourse | A two-storey glass belt under the dome | Platinum mullions over a blue lit gallery; the dome above carries the crown spire |

**Nothing moved inside.** The shell stands outside every deck, pad, lift, shop, walk, fixture, price board and mission point; the station's own mesh, its 646 boxes and its counts are unchanged, and the tests pin them. The shell adds 283 boxes of its own, so ships meet what they see. Its faces look outward and it is not drawn from the decks or the bay, so the panoramic windows keep their view.

**Flight.** The bay mouth, pads and the climb over the price boards are as before. From behind or beside the station the autopilot used to run straight through it at 65 m; it now goes over the spire. `tests/zenith-exterior.mjs` flies every 15 degrees at three heights.

**Signs.** Inside, every shop sign faces the aisle its customers walk (#100). Outside there are only boards a pilot needs: the five level boards over the approach, the berth and clearance board, the arrivals lintel and the price boards, which face arriving ships and the walk in front of them. The test refuses an outside board that does not face the approach. There is no advertising on the hull.

**Fittings.** The crown spire and the keel (`fleet-detail-data.js`) now finish the sphere's poles, and masts, dishes and radiators stand on the prow. The domes, wings and roof plates that the sphere would have swallowed are gone.

**Cost.** Hull and lamps 17,300 triangles in two draws, glass one; plating, windows, gardens and boards 9,800 more near by, and sooner dropped on Low. `js/belt-lod.js` now picks per rock: only belt rocks close for their size are drawn whole. The same approach view went from 1,468,000 to about 800,000 triangles, so the sphere costs orbit nothing.

**For the megastructure.** `createShell()` places walls, floors, proud plates, blocks, lamps, panes and arches by azimuth, radius and height, and ends in three batches plus a near pair whatever the size. A later section is another table of belts on the same helper.

## Deck interiors — 2026-12-31

`js/zenith-interiors.js` owns what makes each deck its own place. Only the walked deck is resident (`createZenithInteriorDressing`, mounted beside the forecourt dressing in `main.js`); one layout per deck feeds both the meshes and `zenithInteriorBoxes()`, so a solid fitting is always where it is drawn.

| Deck | Ceiling and landmark | Walls and floor |
|---|---|---|
| Undercurrent | Copper trusses, pipe runs, caged lamps, a container slung from a gantry | Freight racks and shuttered loading doors; keep-clear outline under the load |
| Meridian | Three hung neon rings and a globe over coffer beams and angled light bars | Screen walls with play cabinets; tiled dance floor |
| Exchange | — (the station's existing concourse) | A display inside every one of the eleven merchant booths, matching what it sells |
| Crown | Coffered ivory ceiling, lanterns, a tiered chandelier | Planted beds between the window piers, framed pieces above; floor lozenges |
| Grand Concourse | Platinum vaulted ribs, a star ceiling, a hung orrery | Lit pilasters and banners; a compass rose at the lift end |

All ten public rooms are furnished for their purpose (stock, screens, seating, planting or cases) with the centre aisle, keeper position and interaction point left clear. Each room carries its name over the entrance; each deck has a two-sided hanging directory and a lift board. No service, merchant, reward or save field was added. Zenith coverage: this is the hub itself.

The dark decks carry two extra fill lamps each. A fill lamp is stored with its deck's floor height and counts only while that deck is walked, so it never takes one of the three lit slots from the concourse.

Signs come from `js/sign-atlas.js`. The permanent station atlas mirrors its lookup on back faces, and signs that carry an arrow are drawn twice with the arrow turned round, so no board reads backwards from either side.

The booth displays sit just in front of the rear panel of the licensed `zenith-retail-counter` model (|x| 40.8), on its own shelf heights (1.12 and 1.94 m). The model's footprint is about 2.7 × 8.3 × 3.7 m; anything placed on the bay's back wall is hidden behind it.

Matched pictures: `node tools/buildings/capture-zenith.cjs OUT [quality] [ids|all] [phone]`. Evidence: [QA](../QA_REPORT.md#zenith-deck-interiors--2026-12-31).

## Navigation and architecture

- Fly to Veyra orbit normally, chart Zenith, dock and disembark. The existing registered +Z bay, two pads, original Spindle tether and Anchorage cabin are unchanged. Cabin requires the existing first-orbit unlock, no active job/pursuit/prologue, transfers the active hull as freight, and does not advance missions or grant rewards.
- After landing on either original pad, walk through the hangar doorway into the continuous lower interior concourse. All eleven existing merchants occupy inward-facing sidewall bays with their entrances, signs, keeper orientations, shop interaction points and map locations aligned. No lift, jumping or exterior detour is needed to browse any store. The original six external canopy decks are retained strictly as independent commodity price boards, not retail stores; their flight interactions and safe launch approach remain unchanged, and indoor price-board read handles are available beside the six market shops. The upper gallery remains leisure, residence and sandbox space.
- The two-storey central atrium, framed upper floor opening, stepped violet crown, service towers, panoramic original glazing, covered cyan concourse, differentiated dining/entertainment rooms and shop labels give the tether terminal and former yard a shared visual identity. The Gallery lift stays bidirectional. Map/visitor directory show actual station amenities; the physical route uses the same geometry for floors and collision. Facility-specific launch/dock spline climbs above the original canopy row; all other facilities retain their original path.
- Normal zone membership remains `zenith`/ `space` with unchanged Format 2. Old versions may recover to Halden and disregard new property IDs; export before downgrading. Optional records use `flags.zenithSim`, independent from street time trials; older readers preserve normal save format.

## Station activity matrix

| Amenity | Playable implementation in this checkpoint | Remaining refinement |
|---|---|---|
| Six relocated market shops | Pantry, Clinic, Fabrication, Chandlery, Motor Gallery, Collectibles; shared inventory, unique stock, buy/sell, real recipe and repair/hangar screens, individual commodity information boards | Additional shop variety and individualized dialogue |
| Interior retail/industry | Existing five counters, real crafting recipes at fabrication/outfitter/salvage, equipment, food, clothing, materials, customization/paint, shared registered shipyard, actual new aircar purchases and city-garage ownership UI | Dedicated surface runabout dealer and deeper manufacturing; new aircar purchases deliver to shared city garage with actual capacity/payment checks |
| Leisure | Existing Undertow, Circuit Garden and Twin Dials; normal one-time fictional-credit grants; original real-time perspective arcade flight and slalom with keyboard/held touch control and best records; holographic reflex drill with timed target panels, persistent bests, rewards once | Physical full-size live-world flight/racing/combat arena; independent AI racing; additional game variants |
| Luxury residence | 70 cr recovery berth plus purchasable Crown Suite (6,200 cr) through the common property/stash/wardrobe/trophies interface, regular Format-2 ownership, rest; cross-zone residential shortcuts deliberately unavailable | Additional rentable/purchasable suites, custom decoration and interior storage representation |
| Social | Actual instanced keepers at all eleven shops open their registered commerce, ordinary NPC crowd graph spans the lower promenade, upper rooms and optional outdoor board row, existing dialogue interactions, visitor directory and steward's game table | Detailed authored faction representatives, personal conversations, live companion activities |
| Developer bench | Disposable isolated inventory, price/capacity, XP thresholds, relationship ledger, faction entry checks, validated companion choices/ending eligibility, ship and aircar purchase/fitting, Undertow practice, original games, isolated arcade scores and trial records | Explicit-state full production dialogue/quest/companion entity, crafting and world-simulation adapters |
| Transport | Existing sky elevator transfer, dock, launch, hangar, lifts, walkable interior concourse and optional original price-board decks | Physically animated cabin journey; alternate public transit routes |

The arcade courses are playable rendered perspective simulations in the existing sheet (no extra WebGL context), not full in-world vehicles. Steer with A/D, flight pitch W/S, throttle R/F, or held touch buttons. Six of eight gates qualify; missed gates add time. Reflex drill uses numbered or tapped panels; eight of ten qualify. All games use fictional credits only; no real money, and the new arcade activities require no wager. Records are committed only after a qualifying run improves the player's local score. Practice and sandbox records are isolated from normal campaign records.

## Asset and performance contract

`js/zenith-commercial.js` owns the physical geometry/merchant definitions and nearest-four GLB dressing controller. All eleven interior retail bays reuse the merged original `zenith-retail-counter` module, rotated toward the aisle. Other merged modules dress upper gallery/rest/entertainment and existing external information promenade; durable collision, counters, frames and signs remain even if a model fails to load. Four model leases/12 model draws remain bounded, late promises release on exit, one sign atlas and no new rendering context. No new asset binaries or altered performance thresholds.

The corrected isolated static shell contains 6 mesh draws, 4,716 triangles and 248 authored collision boxes, including the concourse, canopy, rooms and crown but excluding the original orbital field, market frames/cargo/price boards, player, crowd and leased dressing. This is a local deterministic geometry measurement, not renderer or phone acceptance.

## Permanent gameplay integration hub

Independent `feature/zenith-gameplay-hub`, initially stacked on #100's interior storefront correction. This expands the existing civil station, not the orbital registry or save format. The owner's master development order is unchanged. All eleven vendors stay on the continuous arrival floor.

| District | Real connected floor | Shared live access |
|---|---:|---|
| The Undercurrent | −24 m | Independent development fixture, character status, skills, gear and inventory |
| The Meridian | −12 m | Global contracts and earned claim UI, factions/relationships, journal/codex, galactic map |
| The Exchange | 0 m | Both landing pads, Spindle sky elevator, eleven original interior merchants, tools, crafting, repair, fleet and garage showroom |
| The Crown | +12 m | Existing original games/arcades, Undertow, berth, Crown Suite and safehouse systems |
| The Grand Concourse | +60 m | Panoramic glass, reusable desk fixtures, navigation, integration index and visitor directory |

The rear physical elevator spine pairs adjacent deck doors (eight directed transitions). Ordinary walk paths, guarded local lifts, floor-labelled HUD, and waypoint lift routing use the same coordinate data. The original Gallery lift remains available between Exchange and Crown. All floors preserve the station's original registration, spawn and recovery. The lower expansion is enclosed below the station; the top gallery sits over the former shipyard crown, never crossing the +Z docking mouth. Existing near-only asset leasing dresses new council/maintenance desks with reusable consoles and keeps the four-model/12-draw cap.

### Coverage and future PR contract

`HUB_COVERAGE` in `js/zenith-hub.js` is the machine-readable source-backed registry, displayed from the Grand Concourse. Each mechanic has source, district, status, prerequisite and verification reference. “Live” means an existing production entry point; it does not mean every prerequisite is waived or every screen newly created. “Fixture” means explicitly disposable practice, not real campaign advancement. “External” records location-/canon-sensitive systems and their native acceptance tests. The registry includes shared flight/ground travel, commerce/crafting/gear/progression, factions/relationships, missions and narrative, property, games, asset lifecycle, environmental simulation and local encounters. Do not substitute a duplicate simulation for an external system.

All future gameplay PRs must assess this registry: either connect an existing API into an appropriate district, add a safe explicit-state fixture, or document a reason the feature must remain where it is implemented. The Grand Concourse is the expansion point for compatible future systems. Never generate artificial rewards, copy the player's live saved state into the fixture, or expose locked Hush/campaign decisions. Production quest, source-world diplomacy, faction joining, regional jobs, physical ground driving, mining, orbital encounters, native discovery/cinematics and local terrain traversal remain with their original registered places. The public contracts screen collects only genuinely completed shared contract progress, never a station-specific bypass.

### Acceptance at this checkpoint

Deterministic tests construct the actual station meshes and collision, drive ordinary `moveBody` walks between both lift doors and every one of 13 new desks; all 20 ordered distinct floor pairs route via adjacent doors, stale/off-level/flight/frozen callbacks refused, five district visitor supports and top glazing collision checked. Every registry source file exists; original commerce, saved property, fixtures and docking path tests remain. Hardware browser fixture extended to actual lift input, contract/skills/index screens and all eleven stores; `tests/budget.cjs` now samples the three added decks with real GLB checks and unchanged budget ceilings. No browser or hardware acceptance is implied.

## Sandbox boundary

The sandbox allocates fresh in-memory data on each opening and disposes it on close/reset. It has no campaign snapshot reference, disk handle, import/export or canonical payout authority. Normal production APIs that close over globals cannot be invoked by temporarily replacing the live game; use explicit state adapters instead. `relations.nudge` can take fixture flags, `joinBlockFor` takes an explicit player state, and companion choices use the real campaign state validator without running live jobs/entities. The development bench's membership and companion data exercises are not actual campaign actions. Practice races, simulator bests and reward callbacks never reach campaign save state. The normal game can still autosave its own unmodified campaign while a fixture is open.

## Verification

Foundation at 8db5359 had 43/43 deterministic checks. Final combined efb7078 suite: **45/45 passed** in 62.731s. This branch extends `node tests/zenith.mjs` to construct actual station/Spindle geometry, sample the real flight spline, walk the real collision controller on the original row and concourse both ways, verify each shop location and registered stock, actual craft/property/reward/save behaviour, asset loading and late disposal, arcade gameplay rules and sandbox isolation.

Run:
- `node tests/suite.cjs --tier=1 node- --json` and targeted `node tests/zenith.mjs`.
- Hardware browser: `VB_HARDWARE=1 node tests/zenith-commercial.cjs` and `VB_HARDWARE=1 node tests/zenith-commercial.cjs touch` (initial Zenith fixture, real input walks/shop/lift/cabin, screenshots in `tests/shots/zenith-commercial-*.png`; complete actual touch steering separately).
- `VB_HARDWARE=1 node tests/budget.cjs phone` and `VB_HARDWARE=1 node tests/budget.cjs desktop` with unchanged ceilings; explicit hangar, upper gallery and both end stalls include loaded real GLBs. Compare every scene to accepted reference without rewriting baseline.
- Manual authenticated exact-head browser/device: start normally, unlock orbit, attempt docking from several headings, launch and visually verify canopy clearance, return via normal controls. Walk both directions through the complete open concourse, all six deck sides and gallery lifts, inspect floor guards and atrium opening, test map/wayfinding, buy/sell/craft/reload, purchase an aircar at the Motor Gallery, return to Anchorage to call it via normal garage controls, claim/persist suite ownership and stash, fly and race both arcade courses and target drill with actual desktop and touch events. Close and reopen the bench; compare canonical save and export before/after. Capture matching aerial and street-level views, portrait and landscape. Repeatedly visit each sector and both orbits; no missing asset errors, draw/heap growth or save contamination. Physical device FPS/controls and rendered visual quality are not inferred from deterministic tests.

### Five-world design boundary

The merged Zenith Crown (#82) remains a **Veyran public commercial destination**, not the only way to move between worlds or the galaxy’s capital. The future proposed [Convergence](GALACTIC_CAMPAIGNS.md#campaign-6--the-convergence-design-only) may convene a public meeting at Zenith or another registered ordinary terminal; no new hall, global-state write or quest hook is authorized now. Existing standalone commerce, residence and arcade activities must continue independently. Explicit sandbox state and rewards never count as local campaign or conference evidence.


## Express deck access and return to the actual parked ship

Source branch stacked on #150. A compact illuminated directory sits beside the
rear lift bank on every registered deck. Ordinary interaction opens the
destination selection: any of the other four decks, or the public Exchange
hangar. The hangar exits at a clear passenger walkway, not inside a craft.
The parked ship is never summoned, copied, repaired, switched, repositioned
or charged for the ride; the pilot walks to the real craft and uses the
existing Board interaction and normal departure spline. Adjacent lift doors
and the original Gallery/Spindle lifts remain unchanged. Invalid or stale
callbacks, wrong zone/deck, dead/flying/frozen player, active transition and
occupied destinations are rejected. Save format unmodified.

Focused deterministic test: `node tests/zenith.mjs` (actual five deck floor
support, routes, all allowed destinations and invalid-state guards, 7 shell
draws / 10,802 triangles and unchanged model lease limits). Browser acceptance:
`node tests/zenith-express.cjs desktop` and `node tests/zenith-express.cjs phone`.
The browser test uses ordinary destination selection, native mobile stick
motion, actual parked ship identity/damage/credits and real boarding/departure.
Bounded route fixtures and hardware limits remain explicitly separate.

## Comprehensive overhaul — checkpoint 1 (feature/zenith-comprehensive-overhaul)

Owner-directed independent continuation of the released five-level station and express return to its real parked ship. Base `f825514`. Both old banks, all pads, Spindle and save IDs remain. A new paired-door express bank at local x15/z10 on **each** floor is immediately visible just inside the public entrance on Exchange. Choose any of the other four named decks or the existing hangar walkway; the ship is never teleported, healed, cloned or changed. Front and rear guards share the same ordinary player-state and occupancy checks. Directory, signs and current-floor map expose both banks and the new attractions.

The five decks retain the established original altitudes and now have distinct authored architecture and activities, not cloned/recoloured booths. Undercurrent's copper awning market includes three central destinations (commodity board, real provisions, real fabricator); Meridian has angular purple/magenta/electric blue arcade stage canopies (Circuit Garden, Skyway slalom, Twin Dials); Exchange has sculpted silver/cyan workshop pods (ship fitting/paint, vehicle ownership, flight trainer); Crown has jade/ivory pavilion and planting forms (real Jade Salon, strategy salon, collections); Grand has royal-blue dais and platinum ribs/red wayfinding (contracts, navigation, reflex arcade). Six or more total entries per floor including prior native stores/desks/leisure/suite. Fifteen new central physical walk-up points, three per deck. New merchants use common stock/commerce/recipe and discovery interfaces, three existing civilians become keepers, no added population or fabricated rewards. Prior game/campaign and protected Hush entries are unchanged. Central electronics reuse actual existing GLBs through the four-slot dressing pool. No paid or new external assets.

Arrival's ten furnished, cross-aisle market/lounge islands now have collidable overhead canopies and counters. Nominal canopy area is 1,764 m² of a 56×86m central frontage (36.6% visual overhead subdivision); this is **not** a measured 35–45% reduction in physical floor plate. Existing customer walks and docking clearance remain intact. Wing and upper interiors are not comprehensively rebuilt yet. Native bespoke architectural identities, lighting and furnished attractions need comparative screenshot review before claiming visual quality. All floors still require wider authored interior NPC missions/activities and immersive occupation beyond this checkpoint; Hush narrative/progression remains at its protected native location rather than a shortcut.

Observed focused deterministic evidence in QA_REPORT.md. Browser acceptance:

```sh
node tests/zenith-express.cjs desktop front
node tests/zenith-express.cjs phone front
node tests/zenith-express.cjs desktop
node tests/zenith-express.cjs phone
node tests/zenith-commercial.cjs
node tests/zenith-commercial.cjs touch
node tests/zenith-visual.cjs desktop
node tests/zenith-visual.cjs phone
# Compare fixed view before at f825514 (copy updated screenshot fixture only):
git worktree add --detach ../zenith-before f825514
cp tests/zenith-visual.cjs ../zenith-before/tests/
(cd ../zenith-before && VB_ZENITH_BASELINE=1 node tests/zenith-visual.cjs desktop && VB_ZENITH_BASELINE=1 node tests/zenith-visual.cjs phone)
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
```

Inspect 5 decks at matching front and rear views in both sizes, walk and use the fifteen new counters from both banks, browse/buy/sell/craft at the three new shops, verify each game opens correct initial tab and retains shared best/reward state, select the hangar from every floor and physically board/depart same ship. Check actual mobile landscape/portrait controls, signage, collisions, old paths, all native shops and save/continue. No local Chromium executable provided; no install retry. Do not infer rendered/device acceptance or full station completion from deterministic pass.

### Checkpoint 2 — physically entered public rooms and station guides

The Copper Market provisions, Meridian arcade, Exchange vehicle showroom, Crown garden salon and Grand atlas now sit **inside** five separate real open-entry rooms with solid side/rear walls and different roof profiles. Ordinary walk-in circulation and exits pass the actual collision controller. The arrival flank vacancy is further furnished as ten 11.5×6.8m open lounge parcels (bench, backrest, central table and layered roof), adding 782 m² of programmed space: 41.8% of two former 12×78m flank bands. This is a defined **programmed-space** ratio, not a reduction of the full 92×176m structural plate. Old circulation, building bounds and dock are preserved. Crown/Exchange get their own deck lamps alongside the other three. Five existing visitor NPCs now serve as distinctive local guides near the entrance banks (three actual waypoint choices per floor); no additional population, credit reward, unlock or new save state. Grand's archivist only mentions earned Hush knowledge after the existing flag; no revelation or ability bypass.

Verification adds `node tests/zenith-pavilions.cjs desktop` and `node tests/zenith-pavilions.cjs phone` (front bank circuit, shared merchant purchase, native activity tab and screenshots). The phone fixture taps native sheet/action controls and uses the existing pilot for locomotion; the separate front-express phone test exercises real touch motion. Full actual-device control and before/after screenshots remain pending. Hosted checkpoint 1 validation 52230246920 passed 97/98 deterministic jobs including Zenith; inherited merged-base Elyndra merchant identity test failed (not a Zenith assertion), so browser steps did not run. Local exact source commerce passed; coordinator owns integration of unrelated Elyndra correction. Do not treat this as release acceptance.

Pending beyond these two slices: more genuinely explorable wing/upper interiors, depth of native activities and repeatable authored conversations, independent visual critique, exact mobile/desktop screenshots and budgets. No full station-completion claim.

### Checkpoint 3 — both public wings and interactive collections

Ten true rooms, two per floor, now occupy both wings. Their collision and form are intentionally differentiated: low copper vendor stalls, waist-height arcade stages with angular roofs and vertical electric-blue/magenta lights, enclosed metal workshop partitions, low jade garden/ivory salon walls and taller Grand ceremonial cornices/platinum roofs. Distinct long service stripe, arcade diamond, silver guidance strip, jade inlay and royal-blue runner replace repeated floor bands. Crown's inherited violet lounge panels are ivory/jade/warm-white; Exchange's inherited purple retail is silver/cyan. Reuse the actual registered Habes and Chandra model miniatures on appropriately sized display counters, actual arcade/game consoles, cargo and technical electronics. The established asset pool now selects only the active floor, rather than spending its four leases on the deck below/above; all fifteen new fixture models are actually parsed and size-checked. No new binaries or dependencies. All 33 existing public exhibit plinths now open interactive registered provenance and scale sheets. Listener-themed displays never reveal a mystery or award Hush abilities; they conditionally refer to already-earned personal journal information. Braxton's mini-golf remains in its native Footings location rather than duplicating its rewards. Cross-deck waypoints point to the nearer actual front/rear express bank.

Actual final deterministic gate: 7 static draws / 11,994 triangles (<12,000 unchanged) / 474 boxes, 129/129 real model leases released; both wings and old paths tested. New pavilion browser fixture also visits a Listener exhibit, checks live metadata and no Hush/credit changes. Browser and all-floor device visual acceptance still require a real browser. No further static geometry can be added without optimizing/reallocating the existing budget. The next graphics checkpoint should inspect matched loaded scene captures, then improve visible deficits rather than indiscriminately expanding geometry.

### Checkpoint 4 — foreground occupation after static composition review

Matched offline static-geometry captures showed the new room forms differentiated the wings, but long forecourts remained visually sparse (especially Undercurrent, Meridian and Grand). In response, three central attractions moved forward while still preserving all former desk paths. Near the entrance every deck now has a bespoke, physically collidable furniture pair: stacked crates on warm freight stalls, angular arcade booth/seat and cabinet, sculpted silver technology desks, planted ivory/jade basins with faceted botanical models, and tall platinum/royal-blue grand observation furniture. Actual measured source colliders are within clear former voids, no landing or merchant path obstructed. Dynamic forecourt details use one compact active-deck mesh (264 / 168 / 192 / 216 / 216 triangles respectively), independent from the actual GLB four-slot pool, with synchronous disposal on every deck change/exit and zone lifecycle cleanup. Static geometry cap remains 11,994 triangles; actual overall renderer budgets, including this one new active draw, are mandatory and not inferred. A real matched browser view checks the current forecourt deck exists, captures the same camera on both versions, and preserves all game input and performance gates.

The six additional focused CI entries (front express, pavilion route and visual review on desktop/phone) are registered in the existing suite/selector. Existing jobs/thresholds retained. The static offline before/after comparison was an internal composition diagnostic only: no imported GLBs, signs, actual real-time engine lighting or browser output. It helped identify the additional foreground improvements; the browser audit is the acceptance evidence.

Station-local map directions now use the same bounded support and collider-aware path finder as streets. Same-deck destinations display clear walk legs; cross-deck targets choose an actually reachable front or rear express bank and route from its destination landing on the target deck. No world travel/teleport inferred. Actual Node tests check plotted legs for all 15 central attractions both on their floor and from another floor. Existing cross-floor waypoint and native orbital chart behavior remain separate.

### Checkpoint 5 — actual rendered review and central landmarks

Hosted Chromium capture-only audit #224, run [52232754373](https://github.com/zwend94/veyra-burning/actions/runs/52232754373), succeeded on exact `9f51804` vs `f825514` at desktop and emulated-phone viewports (artifact 18023609297). Both logged normal arrival movement, stationary floor, retained eleven instanced retail models, one active forecourt on each floor and zero page errors. This is actual **software-rendered** matched visual evidence, not a physical-device frame rate or comprehensive gameplay verdict. Independent inspection saw significantly more occupied Exchange plus distinct Crown lighting/materials, but oversized old desk signs cropped the view and lower/Grand central floors still read sparse.

In response, proportional desk/exhibit signs replace oversized placards; five additional functional sculptural central landmarks (Copper Scale native market board, Meridian native Undertow, civil shipyard actual fleet interface and courier model, jade Crown concierge setting waypoint to real suite, Grand Atlas native map) occupy surveyed near-center gaps while preserving a clear aisle. Curated landmark props reuse existing four-slot lease pool. New local navigation prefilters actual registered station-floor support and solid boxes per route (no global collision enumeration for every point), with same/cross-floor legs to every attraction and landmark. Reconciled local static geometry 7 draws / 11,980 triangles; active-floor dressing 324/216/240/264/276 triangles within the previously tested 350-triangle bound. Actual new 5 landmark walks, support, model bounds and existing route/collider scans pass. No new credits, story, property or ability logic. Repeat only new changed-surface after views and new landmark controls; baseline already captured. `node tests/zenith-pavilions.cjs desktop landmarks` / `phone landmarks` exercises the new actual interactions. Real hardware and full commercial-quality judgement remain pending.

## Coverage assessment — recovered content (2026-12-28)

- Lift Nine trail: live. The visitor directory is its middle stop (`lift-nine-manifest` coverage row).
- Hookman: reasoned exception. The Exchange has no hostile ground fights; `tests/foes.cjs` is the isolated fixture.
- Passage terms and Listener schools: native exception. The terms belong to port counters on their own worlds and the vow to the Listening Court; a sandbox copy would have to write progression.

## Coverage assessment — fleet command (2026-12-31)

- Escort, module and fighter purchase: live. Zenith is a capital yard, so its hangar sheet carries the same Squadron page and writes the ordinary ledger through the normal shop route.
- Battles, orders and boarding: reasoned native exception. They need an orbit, a walkable moving hull and lasting losses; a sandbox copy would either write progression or be a second fleet engine. `tests/fleet-battle.cjs` is the isolated fixture.


### Corrected near-under approach acceptance

On #643's reviewed head, low arrivals retreat at their current altitude before climbing; the visible closed keel has solid collision. Native near approaches and actual desktop/touch rear and near-underside docking/departure passed on the reviewed head. [Exact software evidence and limitations](asset-fidelity/zenith-exterior/hosted-qa.md). Exact combined software desktop/touch passed with the P0 presentation lifecycle on `27589f25`; required CI and final sequenced release reconciliation remain pending.
