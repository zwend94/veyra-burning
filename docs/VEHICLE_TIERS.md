# Vehicle tiers — independent milestone

## Vehicle fidelity and advertised-specification acceptance ledger

Owner scope: audit every existing controllable vehicle, reconcile actual gameplay and visible specifications, and distinguish existing design commitments from delivered functionality. Original tier, price, save IDs and model indexes stay unchanged. The ledger is a **source/native audit**, not a claim that every hull has passed ordinary desktop, mobile, gamepad, physical-device or matched-image acceptance. [Capital ships](CAPITAL_SHIPS.md) remains authoritative for the unbuilt expansions; [fleet/orbit](FLEET_ORBIT.md) for the integration contract. All work is staged for owner and Dot review, not merged or deployed.

### Coverage and classification

Actual registries loaded from the current source, including each planetary ground registration, produce **37 unique player-accessible registered types**: 17 of 23 `VEH` entries (ten ownable campaign space hulls, one temporary prologue Finch, two borrowable city craft and four purchasable city garage tiers), five additional legacy garage types, seven planet-local ground registrations, five closed-course race choices, and three of fifteen capital designs. Four tier garage entries are already in `VEH` and are counted once. Six remaining `VEH` types are NPC-only in ordinary acquisition; twelve capital designs are registry-only. Total audit inventory = 55 entries. Models that are distinct registry types can still share geometry; five ground variants do.

Story/cinematic scenery GLBs, taxis/monorail or other scripted transport, NPC escorts/freighters and dockable public orbital facilities are not additional player-controllable or ownable models: [asset utilization](ASSET_UTILIZATION.md) and [capital separation](CAPITAL_SHIPS.md#audit-and-continuity) preserve their independent roles. No traffic, spacecraft or capital sale is inferred from a model existing in the asset library. Race craft are selectable only inside the isolated track; not persistent campaign ownership.

### Spacecraft and local aircraft

Live sources: [VEH and carSpec](../js/ships.js), [tier registry](../js/vehicle-tiers.js), [purchase and fitting logic](../js/fleet.js), [garage](../js/garage.js), [ordinary vehicle modes](../js/player.js). All numerical columns below are stock abstract game values, not real-world specifications. Speed is nominal m/s, then environment, altitude and applicable workshop/equipment effects are applied by the existing flight controller. Hull/shield are stock defensive values. Hold is actual cargo capacity at stock for owned flight hulls (not a new grant for unowned temporary craft); RPG hold bonuses and fitted pods are additional. Mount entries are the count declared in the existing game registry, **not proof of separately rendered or independently functioning assemblies**. Output is the game's existing stock UI rate, not an independently verified gameplay result. Prices are original base prices; eligible vendor/facility modifiers may change offers. Natively built geometry triangles include the glow mesh, not world scenery or engine effects. They are complexity evidence, not a rendered fidelity verdict.

| Type | Tier and normal access | Nominal max / boost | Boost tank (s) | Pickup / turn | Hull / shield | Hold | Fictional mounts / UI output / payload | Native triangles |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Kestrel | legacy · Starter; owned campaign hull | 95 / 230 | 6.5 | 2.2 / 1.6 | 120 / 100 | 12 | 2 / 105 / 8 | 2,792 |
| Stiletto | legacy · Public yard, 9,000 cr | 115 / 270 | 6.5 | 2.8 / 1.9 | 80 / 70 | 12 | 2 / 105 / 4 | 2,792 |
| Mule | legacy · Public yard, 14,000 cr; separate correction | 75 / 170 | 6.5 | 1.3 / 1 | 260 / 160 | 18 | 4 / 210 / 14 | 4,976 |
| Heron | legacy · Public yard, 11,500 cr | 105 / 245 | 6.5 | 2.4 / 1.45 | 150 / 110 | 16 | 2 / 105 / 6 | 1,844 |
| Skycar | legacy · Borrowable parked city craft; not a garage model | 70 / 120 | 6.5 | 2.2 / 1.6 | 60 / 20 | — | 0 / 0 / 0 | 1,500 |
| Wasp | legacy · Borrowable parked city craft; not a garage model | 60 / 110 | 6.5 | 3 / 2.2 | 40 / 10 | — | 0 / 0 / 0 | 2,224 |
| Finch | legacy · Temporary opening craft; not retained | 100 / 200 | 6.5 | 2.6 / 1.8 | 60 / 40 | — | 2 / 105 / 2 | 1,140 |
| Vanguard | II · Listed professional orbital/surface yards · 22,000 cr | 105 / 255 | 6.5 | 2.45 / 1.5 | 165 / 135 | 13 | 2 / 105 / 10 | 988 |
| Atlas | II · Listed professional orbital/surface yards · 26,000 cr | 73 / 165 | 6 | 1.25 / 0.9 | 285 / 170 | 30 | 0 / 0 / 0 | 1,328 |
| Phantom | II · Listed professional orbital/surface yards · 18,000 cr | 127 / 295 | 3.6 | 3.1 / 2 | 73 / 55 | 12 | 0 / 0 / 0 | 1,168 |
| Meridian | II · Zenith garage #5; city only | 80 / 145 | 6.5 | 2.4 / 1.55 | 86 / 32 | — | 0 / 0 / 0 | 704 |
| Viper | II · Zenith garage #6; city only | 78 / 155 | 6.5 | 3.4 / 2.35 | 47 / 15 | — | 0 / 0 / 0 | 692 |
| Sovereign | III · Selected elite yards · 68,000 cr | 97 / 235 | 6.5 | 1.92 / 1.16 | 240 / 195 | 14 | 1 / 105 / 12 | 1,528 |
| Leviathan | III · Selected elite yards · 72,000 cr | 63 / 145 | 8 | 0.92 / 0.68 | 410 / 220 | 40 | 0 / 0 / 0 | 1,372 |
| Spectre | III · Selected elite yards · 47,000 cr | 145 / 330 | 2.7 | 3.8 / 2.4 | 63 / 38 | 12 | 0 / 0 / 0 | 936 |
| Regent | III · Zenith garage #7; city only | 70 / 130 | 6.5 | 1.7 / 1.15 | 118 / 52 | — | 0 / 0 / 0 | 728 |
| Tempest | III · Zenith garage #8; city only | 91 / 185 | 6.5 | 3.7 / 2 | 42 / 18 | — | 0 / 0 / 0 | 724 |

Normal ten campaign space hulls temporarily store their unflown craft; existing ownership, customization, fitting, docking and save models remain. Starter Kestrel and six tier hulls have the same defined ID as the native builder. Finch is a historical temporary loan with its own prologue flight, descent and grounded instance, not a for-sale Kestrel substitute. Skycar/Wasp are originally parked at the Legation motor court; the nine garage records retain their separate fixed numeric indices. Small aircraft have camera/cockpit pilot controls, not walkable cabin floors, crew/passenger transportation or separately managed passenger capacity. The Skycar's advertised two-seater styling must not be confused with a second controllable or transportable passenger. Heron's courier description is supported by actual hold and flight data. The Mule's four mount entries and previous lower-level fictional output are source evidence only; its four distinct visible assemblies, actual per-assembly gameplay and balanced total are lead-owned work, not claimed complete here.

Six `VEH` entries not available through ordinary player acquisition: Lancet (1,960 native triangles), Halberd (2,584 native triangles), Scrapper (2,820 native triangles), Freighter (4,060 native triangles), Barge (5,476 native triangles), Shuttle (1,756 native triangles). Their NPC fleet roles and scenario use remain; no new purchase or capabilities added.

### Garage, including the legacy city traffic models

All nine model indices are saved and use the real garage acquisition, credit debit, bay cap, call, repaint, sell and recovery paths. They're city-bound atmospheric flight, not interplanetary hulls. Five legacy traffic cars additionally support the existing ordinary borrow/keep gameplay; four appended professional/elite indices use their own tier geometry. Prices below are `carBuyPrice` and `salePrice` from the shared garage, not space-yard quotes. Stock cargo/passenger service and walkable interiors do not exist for the garage, so no such capacities are advertised by the corrected roster UI.

| Saved model | Name | Buy / sell (cr) | Nominal max / boost | Boost tank (s) | Pickup / turn | Hull / shield | Native triangles |
|---:|---|---:|---:|---:|---:|---:|---:|
| 0 | Sedan | 810 / 160 | 70 / 120 | 6.5 | 2.2 / 1.6 | 60 / 20 | 216 |
| 1 | Van | 790 / 140 | 60 / 100 | 6.5 | 2.2 / 1.6 | 80 / 20 | 216 |
| 2 | Bus | 870 / 220 | 45 / 75 | 6.5 | 2.2 / 1.6 | 140 / 20 | 240 |
| 3 | Truck | 850 / 200 | 50 / 80 | 6.5 | 2.2 / 1.6 | 120 / 20 | 200 |
| 4 | Coupe | 970 / 320 | 85 / 145 | 6.5 | 2.2 / 1.6 | 50 / 20 | 236 |
| 5 | Meridian | 15,500 / 6,975 | 80 / 145 | 6.5 | 2.4 / 1.55 | 86 / 32 | 704 |
| 6 | Viper | 12,500 / 5,625 | 78 / 155 | 6.5 | 3.4 / 2.35 | 47 / 15 | 692 |
| 7 | Regent | 56,000 / 25,200 | 70 / 130 | 6.5 | 1.7 / 1.15 | 118 / 52 | 728 |
| 8 | Tempest | 34,500 / 15,525 | 91 / 185 | 6.5 | 3.7 / 2 | 42 / 18 | 724 |

### Home-world surface ground vehicles

Loaded the actual seven registered `groundFor` definitions. Shared native movement, terrain support, bounded recovery and existing optional Format-2 ownership and parking records apply. Ground-only: no independent orbital travel, passenger or walkable cabin system, or separately usable vehicle cargo capacity. The native controller defaults legacy hull to 60 and shield to zero; it applies the actual max/boost/turn but uses shared acceleration damping (see discrepancy below).

| Zone / registered ID | Type and acquisition | Nominal max / boost | Boost duration / turn | Actual hull / wheels | Native triangles |
|---|---|---:|---:|---:|---:|
| city/apron-runabout | Apron runabout · Claim at city bay, no debit | 18 / 24 | 4.5 / 2.35 | 60 / 6 | 1,876 |
| kharuun/rover | Dustrunner · Juno quest grant, no debit | 30 / 46 | 4.5 / 2.35 | 60 / 6 | 1,876 |
| kharuun/nomad | Nomad · Ashwater dealer, 18,000 cr | 38 / 53 | 4 / 2.12 | 110 / 4 | 1,024 |
| kharuun/titan | Titan · Ashwater dealer, 61,000 cr | 27 / 39 | 6 / 1.5 | 240 / 6 | 1,404 |
| elyndra/tide-runner | Tiderunner · Open Charter grant | 20 / 32 | 4.5 / 2.35 | 60 / 6 | 1,876 |
| chandra/civic-carriage | Civic Carriage · Civic campaign step 1 grant | 30 / 46 | 4.5 / 2.35 | 60 / 6 | 1,876 |
| habes/rover | Glassmere Runabout · Glassmere transport office, 650 cr | 30 / 46 | 4.5 / 2.35 | 60 / 6 | 1,876 |

Five six-wheel types share the same position-geometry hash `6b537719cd33`; distinct paint/handling and acquisition alone do not meet the approved bespoke visual requirement. Nomad and Titan have separate authored geometry. Existing [tier fixture](../tests/vehicle-tiers.mjs) covers actual purchase/drive/park/restore of Nomad and Titan; other home-world routes retain existing native fixtures. Draw count/heap, complete ordinary current-main and physical-device acceptance remain separate.

### Race circuit choices

Five [Ressa Venn race registry](../js/pod-race.js) models are playable free charter rentals (clean finish prize 180 cr once) for the isolated canyon circuit, not purchases, usable flight hulls or campaign inventory. Capacity/tank and handling are the actual abstract timed-race parameters. There is no cargo or passenger service, no walkable interior, and no independently usable campaign damage model.

| Choice | Max / boost | Accel / turn | Boost tank duration | Access |
|---|---:|---:|---:|---|
| Cinder Kite | 48 / 65 | 2.4 / 5 | 2.6 | Circuit selection; Balanced handling and acceleration |
| Reedwind | 44 / 59 | 3.2 / 7.1 | 2.3 | Circuit selection; Agile, gentle on canyon turns |
| Salt Vesper | 53 / 72 | 1.8 / 3.9 | 2.8 | Circuit selection; Fastest on long stretches; deliberate steering |
| Copper Finch | 46 / 62 | 2.7 / 5.8 | 4.2 | Circuit selection; Long boost capacity for sustained pace |
| Indigo Relay | 49 / 66 | 2.1 / 5.5 | 3.2 | Circuit selection; Stable endurance racer |

### Capital vessels (ownership vs planned specifications)

The [capital registry](../js/capital-catalog.js) has 15 design specifications with their maker, intended handling, berths, interior and base price. [Runtime availability](../js/capital-state.js) lists three actual deployable hulls. Native `buildCapital` generated all three owned hulls at the authored length. Three geometrical dock pads are present per builder, but an active private berth preserves the one actually controlled small craft; a visual pad or the advertised design berth count is not functional storage/crew/passenger capacity. Ship handling/upkeep/roles below remain design commitments, not functioning manual controls or debits. Existing prior five-world passage evidence is recorded in [capital acceptance](CAPITAL_SHIPS.md#hosted-actual-acceptance-and-current-main-reconciliation).

| Design name | Class | Price (cr) | Design length / berths / upkeep | Runtime ownership | Native geometry |
|---|---|---:|---|---|---|
| Sentinel | corvette | 150,000 | 210 / 1 / 380 | Available at public capital yards, walkable private orbital berth/bridge and hangar | 30,652 tris / 3 pads |
| Wayfarer | corvette | 175,000 | 245 / 2 / 450 | Available at public capital yards, walkable private orbital berth/bridge and hangar | 32,812 tris / 3 pads |
| Bastion | corvette | 195,000 | 230 / 1 / 320 | Available at public capital yards, walkable private orbital berth/bridge and hangar | 33,172 tris / 3 pads |
| Resolute | frigate | 350,000 | 345 / 2 / 760 | Registry only · unlisted/unbuyable | Deferred |
| Pathfinder | frigate | 395,000 | 390 / 3 / 950 | Registry only · unlisted/unbuyable | Deferred |
| Aegis | frigate | 420,000 | 370 / 2 / 870 | Registry only · unlisted/unbuyable | Deferred |
| Horizon | cruiser | 750,000 | 610 / 4 / 1,550 | Registry only · unlisted/unbuyable | Deferred |
| Ascendant | cruiser | 825,000 | 660 / 4 / 1,900 | Registry only · unlisted/unbuyable | Deferred |
| Imperium | cruiser | 875,000 | 625 / 3 / 1,650 | Registry only · unlisted/unbuyable | Deferred |
| Sanctuary | carrier | 1,500,000 | 940 / 8 / 3,100 | Registry only · unlisted/unbuyable | Deferred |
| Ark | carrier | 1,650,000 | 1030 / 10 / 3,550 | Registry only · unlisted/unbuyable | Deferred |
| Citadel | carrier | 1,850,000 | 990 / 12 / 4,300 | Registry only · unlisted/unbuyable | Deferred |
| Colossus | dreadnought | 3,000,000 | 1520 / 8 / 7,200 | Registry only · unlisted/unbuyable | Deferred |
| Dominion | dreadnought | 3,450,000 | 1600 / 10 / 9,400 | Registry only · unlisted/unbuyable | Deferred |
| Eternity | dreadnought | 3,900,000 | 1740 / 12 / 10,800 | Registry only · unlisted/unbuyable | Deferred |

No new price, availability, flight handling, crew, cargo, passenger or upkeep rule is introduced by this audit. The three corvettes work via bridge-command passage, not hands-on capital flight. The 12 larger ships are **preserved commitments**, not advertised as delivered. The separately preserved Resolute native prototype/corvette locker work on coordinator branches is not available on main merely because its source exists.

### Discrepancies and ownership

| Observed source discrepancy | Disposition / smallest remaining change |
|---|---|
| Hangar cargo ratings ignored the live RPG bonus (actual `rpg.holdSize()` includes it). | Corrected hangar comparisons to add the existing live hold bonus without modifying active hold, fitting, price, state or saves. Native fixture checks active and hypothetical stored ship; actual boost-duration rating is now visible. |
| Garage offered cars without their actual stock stats; owned ground records lacked meaningful capability/stat display; capital role/room names implied future services. | Added nominal true stock max/boost, boost duration, hull/shield and local access to all nine Zenith cards plus owned garage/ground. Capital cards retain all role/design wording and explicitly state working berth/hangar/bridge and deferred manual flight/crew/passenger/cargo/upkeep. Native fixture verifies purchase, all nine quotes, owned ground card and exactly the runtime-available capital offer set. |
| `missions.js:cassiusShop()` legacy ordinary dialogue enumerates all priced `VEH` and grants `G.owned` directly; ignores `space` and `shipOffer` sale venue/access. | Confirmed reachable from Cassius's “See vehicles” option. Corrective shared mission work must be reconciled by lead with active #270/#274: route to authoritative yard/garage UI or use existing checked buyHull and facility rules, retain ownership/save compatibility and prevent silently charging/rejecting previous valid saves. No shared mission change in this slice. |
| Ground specification has per-model `accel`, but `ground.js:driveGround` uses common damping 3.2; Titan's specifically advertised slower acceleration and Nomad's different pickup are not independently implemented. | Preserve declared acceleration/description. Lead to decide a calibrated terrain-controller change with ordinary input, handling/collision and unchanged resource tests; not quietly flatten/remove commitment. Surface UI accordingly does not display an unimplemented per-model pickup. |
| Several garage/rover descriptions imply seating/comfort, but no passenger transport exists; capital registry lists planned roles, upkeep and berths beyond current gameplay. | Mark seating as model styling, retain designs. Do not invent passengers, inventory capacity or ownership. Actual usable cockpit/berth and transfer paths remain tested separately. |
| Many vehicles have no genuine native graphics-tier differentiation; five ground variants share geometry and the legacy cars are 200–240 triangles compared with Kestrel's 2,792. | Worker B owns visual native tier work and root owns Mule; geometry counts are not sufficient evidence of improved fidelity. Require matched render, placement/bounds, floor/contact, lifecycle, desktop/mobile and unchanged budgets before acceptance. |
| Remaining fictional equipment presentation/abstract output mismatch, including Mule visible assemblies. | Lead owns the separate fictional gameplay/model reconciliation. Do not infer visible assemblies from registry counts or treat native/UI numerical output as actual ordinary gameplay verification. No abstract balance change from catalogue worker. |
| Race selection previously showed only a description and nominal top speed. | Added actual existing boost speed, tank duration, turn and pickup values for all five choices; no race data/state/logic changed. Browser fixture asserts each selection against the real runtime registry and keeps original ordinary race checks. |

### Separate visual worker checkpoint (not incorporated or released)

Worker B [#290](https://github.com/zwend94/veyra-burning/pull/290), initial tier source `edb1632`; subsequent native geometry fixture and legacy source checkpoint `641c9be7`. Direct native hull-builder tests reported 30 independently authored, finite Low/Medium/High tier geometries, two batches per hull, distinct position hashes and Low/High envelope deltas ≤0.15 m, within original 15,000 triangle ceiling. Kestrel reference remains 2,792. Visual/native comparison is source evidence from Worker B; the live quality selector/cache hook, actual rendered comparison at matched desktop/mobile settings, whole-scene resource budgets and ordinary gameplay remain unverified. New legacy source helper is not a shipped upgrade; root integrates shared call path separately. No paid generation: worker reported read-only fal catalogue inspection returned paid $0.20–$1.40 options, Magnific no established zero-cost 3D capability, so native authored geometry and existing licensed/original pipeline were retained.

| Tier model | Old native triangles | Proposed Low | Proposed Medium | Proposed High |
|---|---:|---:|---:|---:|
| Vanguard | 988 | 1,260 | 1,500 | 1,800 |
| Atlas | 1,328 | 2,328 | 2,796 | 3,264 |
| Phantom | 1,168 | 1,512 | 1,656 | 2,024 |
| Meridian | 704 | 1,072 | 1,216 | 1,336 |
| Viper | 692 | 1,016 | 1,112 | 1,232 |
| Sovereign | 1,528 | 1,860 | 2,100 | 2,352 |
| Leviathan | 1,372 | 2,436 | 2,880 | 3,348 |
| Spectre | 936 | 1,220 | 1,388 | 1,712 |
| Regent | 728 | 1,144 | 1,264 | 1,384 |
| Tempest | 724 | 1,048 | 1,192 | 1,336 |

### Verification and integration notes

- Exact source registry scan loaded all 23 VEH, all nine garage indices, all seven production ground definitions, all five racer decisions, and all 15 capital commitments. Native geometry triangle baseline is measured on actual unmodified builders; five same-hash ground variants confirmed. This does not measure full renderer draw calls or heap. Ownable capitals built at expected lengths (210/245/230), each four native hull meshes and three geometry pads; this does not prove separately functional pads/crew.
- Initial catalogue checkpoint `036736a0` hosted [52445988018](https://github.com/zwend94/veyra-burning/actions/runs/52445988018) failed planning on introduced trailing whitespace in this ledger; no Integration/browser jobs ran, Acceptance cascaded. Whitespace repaired in this follow-on, no skipped/failed test is counted as a pass.
- Targeted extended existing `tests/hangar.mjs` DOM fixture passed all 42 assertions with the actual changed hangar source and current main JS dependencies loaded from Git blobs on this worktree. Existing assertions retained; no new suite registration necessary, no test/budget weakening. Native tests exercise authoritative UI cards and ordinary fixture transactions, not screenshots or physical devices. Separate unchanged `tests/vehicle-state.mjs` passed shared roster/ownership/parking/recovery. Unchanged native `tests/pod-race.mjs` passed all five full two-lap, 16-gate races at zero contacts, one-time 180 credit award and Format-2 recovery. New displayed-racer browser assertions syntax-checked but not executed locally. Browser acceptance and complete audit of all new visual models remain pending. Do not merge/deploy without owner's authorization and proper acceptance.
- Native UI architecture intentionally retained; no layout or external asset creation involved. Plugin-first: GitHub connector read exact main, active source comparisons and remote scoped branch; local read-only actual registry, tests and immutable Git objects as supporting evidence. No Figma redesign or asset generation was required for this factual card/ledger scope. No paid service ran.
- Zenith coverage: existing native shipyard and Horizon Motor Gallery are the actual shared purchase UI; nine garage cards and three corvette offers verified in targeted fake-DOM fixture without normal gameplay saves. Home-world only ground ownership uses its actual garage roster and local purchase/claim/recovery; race-only and capital physical facilities remain native exceptions.
- Ownership: catalogue/UI only (`js/hangar.js`, `tests/hangar.mjs`, `js/pod-race-ui.js`, `tests/pod-race-browser.cjs`, this ledger); root controls Mule, shared integration and merge/deploy. No edits to `ships.js`, `fleet.js`, `ground.js`, `missions.js`, race data/scene/physics, geometry, hangar preview, player controller or saves in this slice. Active Duet/Codex source comparisons show no overlap with hangar/catalogue ledger. Preserve original `#270/#274` shared mission/save and `#276` capital locker source.

Owner-approved expansion from core 15 (13 VEH definitions plus Dustrunner/apron runabout) toward 27. The five existing generic traffic-car garage models are separate legacy entries, not counted twice. Start main `e2c1df799c7d4b526ec20dc8da13eec689ebdcf7`. Existing hulls, prices, old garage indices and Format-2 saves unchanged. Civilian 1–12k, professional 12–30k, elite 30–75k for new catalogue selection; historical price exceptions (e.g. Mule, old garage) deliberately retained.

## Checkpoint 1 — implemented Tier II

| Type | Credits | Distinct purpose |
|---|---:|---|
| Vanguard | 22,000 | Armored escort; protection vs racer agility |
| Atlas | 26,000 | 30-unit stock cargo, slow turns, unarmed |
| Phantom | 18,000 | Quick competition racer, thin hull, short boost, unarmed |
| Meridian | 15,500 | Enclosed city commuter, city garage only |
| Viper | 12,500 | Narrow agile single-rider city bike, exposed protection |
| Nomad | 18,000 | Four-wheel survey rover, Kharuun yard, faster on tracks |

Registry inventory audited by actual manifest: 107 registered assets, eight space/vehicle GLBs (cinematic/capital Measured Horizon, relay courier, cargo tug, relief shuttle, monorail, terrace runabout, monitoring skiff). Monorail exhibit is not a controllable aircraft; other registry assets have specific deployed scenery/cinematic/transport roles and do not supply suitable player flight sockets, custom hull paint and control geometry. Reuse existing original procedural Kit/hull/nozzle and ground wheel pipeline; no paid models or copied IP, no new core systems. All Tier II flight hulls use the existing build cache and shared fitting, space hulls sale via listed existing shipyards, city air vehicles stable appended garage indices, rover purchased/boarded/recalled with existing per-planet records and validated Ashwater bays. Zenith shipyard provides shared spacecraft offers; city-only and Kharuun rover ownership remain native exceptions with shared ledger visible in garage.

Verification: `node tests/vehicle-tiers.mjs` passed distinct geometry (988/1328/1168/704/692 triangles), actual purchase and duplicate denial, Format-2 fleet/garage roundtrip, actual Nomad purchase/board/drive/park/dispose/reload and registry map. Existing fleet, hangar, Zenith and rover checks passed during implementation; exact final focused regressions to repeat after Tier III. No actual desktop/mobile flight, new-hull travel, physical-device or complete budget acceptance yet; keep draft. Tier III next (Sovereign, Leviathan, Spectre, Regent, Tempest, Titan). No capital ownership scope, no merge/deploy.

## Checkpoint 2 — Tier III implementation

| Type | Credits | Purpose |
|---|---:|---|
| Sovereign | 68,000 | Broad four-engine long-range escort, more protection and less agility |
| Leviathan | 72,000 | Three-engine modular cargo barge with slow acceleration |
| Spectre | 47,000 | Long, ring-engine sprint racer, low hull and short boost |
| Regent | 56,000 | Long enclosed touring skycar, slow steering and reinforced hull |
| Tempest | 34,500 | Twin-pod sprint bike, reduced turn response and protection |
| Titan | 61,000 | Six-wheel heavy expedition rover, wide turns and durable hull |

All twelve catalogue entries now have distinct original procedural geometry and real production registrations, prices, ownership and native sales paths. Tier III flight triangles: 1528/1372/936/728/724. Actual Titan delivery bay was moved to a collision-validated position (28, 0.92, -34); both rovers are purchased, boarded, driven, parked, unloaded and restored in the real terrain/ground fixtures. Focused tests passed: vehicle-tiers, fleet, hangar, rover, saves. Desktop/mobile/gamepad ordinary input, exact-candidate visual and transition acceptance remain unverified; do not merge without applicable gates. No new engine, no capital ships, no paid tooling.


### Combined native vehicle fidelity checkpoint (draft, 2026-12-28)

Actual combined source preserves Worker A catalogue/ground pickup and Worker B authored original arts: 32 accessible model types (Mule, ten tier aircraft/aircars, four other legacy spacecraft/aircars, five legacy garage cars, seven local/tier rovers and five race pods) now have 96 real native quality variants. Kestrel remains the exact 2,792-triangle art reference; temporary Finch and the three playable corvettes remain further visual-audit scope. Aircraft quality changes on ordinary gameplay resume swap only the two existing model buffers, retaining instance, pose, flames, player/rig parentage, livery, current hull/shield, ammunition and collision. Ground and race quality select actual mounted factory geometry, no live ground rebuild claim. Legacy instanced NPC traffic unchanged. The original four Mule fictional emitter records and all tier/price/collision stats are unchanged. All 11 focused combined native checks pass (vehicle tiers/flight and ground fidelity, five pod appearance/playable race loops, hangar, fleet, rover, surface transport/play, saves), CI planner and 14 internal links pass. Hosted browser, matched rendered views, physical GPU/device and actual browser-heap acceptance pending. Separate Stim bug #292 only; no deployment/merge authorization.

**22:21 update:** temporary player Finch gains original 1,492/1,660/1,780 triangle quality variants (original 1,140; two batches). Aircraft and all seven registered ground vehicles now apply quality changes in place on the next normal gameplay frame; ground callback replaces only owned chassis geometry, disposes superseded buffers exactly once, keeps wheel identities, parking, collision and state. Race models select quality at modal construction. Native exact lifecycle tests pass; hosted matched visual evidence remains pending. 33 improved accessible models so far; three corvettes remain separately scoped.

**22:23 full native art union:** all 36 non-reference accessible vehicle models now have 108 original quality variants (the 37th is unchanged Kestrel reference); 12 registry-only capital commitments are not falsely claimed playable. Owned corvettes retain original structure, pad/collision/footprint and four packed-color batches, High adds 456/408/504 triangles to Sentinel/Wayfarer/Bastion (maximum ~3.031 MB native arrays each). Exact native-capital and five-world dock/ownership tests pass. Actual factory quality selected on mount for corvettes, no live-mounted coroutine rebuild claim. Matched before/Low/Medium/High model-only software-WebGL fixture reads original exact Git source and candidate production factories with common framing and lighting, two profiles; screenshot upload limited to the named vehicle files. Browser result pending, not a claim of ordinary gameplay or physical hardware.

**22:25 Cassius acquisition correction:** Glass Market NPC now uses actual shipyard eligibility and atomic buyHull rather than debiting and appending every priced VEH. Public Mule remains purchasable; specialist hulls at unlisted Glass and city-only garage craft are shown unavailable with reasons and a city-garage access option. Legacy erroneously owned records are preserved; no silent migration, balance or price change. Direct native actual NPC dialogue and public purchase pass; repeated/invalid acquisitions do not mutate state. Added browser regression to existing tier route; unrun rendered acceptance pending.

### PT031 — native Dustrunner desert shelter
The actual Juno quest-granted Kharuun Dustrunner retains its repairable water-drum/cargo bed, open side access and original ground contract. A pitched sandcloth shade replaces the two old top rails, raised over the seated driver's head within the original antenna envelope. Medium/High retain the original rib count but use the shaped hood dust-cartridge rather than a flat grille. Pure authored native geometry; every Low/Medium/High native factory remains 1,984/2,056/2,180 triangles, eight draws and 93,312/101,088/114,480 geometry bytes; other six ground model geometry hashes and all wheel anchors unchanged. Existing registered factory, live quality swaps and disposal remain authoritative. This is one meaningful desert vehicle art slice, not new vehicle registration or complete PT031 expansion.

Matched exact-source model-only WebGL [review run 52642626921](https://github.com/zwend94/veyra-burning/actions/runs/52642626921), job 162907934832 and artifact 18196006696: baseline 5a932823e614a3895c998c9586c57651a5a81d01 versus candidate f096d94e2227c57dbcb2654e1c44413521beca49. Identical registered production factory, camera, framing and lighting; desktop and phone comparisons both passed without errors. Inspected captures visibly show the new shade and shaped hood details: 6,514/134,400 changed pixels (4.85%); baseline/High both 2,182 triangles and nine draws including floor, Low/Medium 1,986/2,058 and nine draws. Software-rendered model comparison only, not ordinary gameplay or physical-device performance. Diagnostic branch must not merge.

### PT031 — native Nomad desert survey tray
The actual purchasable Kharuun Tier II Nomad scout now has a lowered open sample tray, raised taper-sided weather guards and a more angular hood, retaining its original cabin, wheel anchors, antenna envelope and native controls. Its original Low/Medium/High geometry counts remain 1,216/1,360/1,480 triangles, six draws each, with 66,528/82,080/95,040 geometry bytes. Exact outer envelope, seat/collision contract and six other registered model hashes remain unchanged. Native registered-model, vehicle tier actual purchase/board/drive/park, rover lifecycle, and saves tests passed. This is a second local desert art slice, not a new vehicle or full PT031 closure.

Exact matched model-only software WebGL [review run 52644001419](https://github.com/zwend94/veyra-burning/actions/runs/52644001419), job 162912549138, artifact 18195673550, baseline 9a280a63872539c0898861130a747ce54f763828 versus corrected candidate 899e7998fd8d8c21e75c832d3802d6f9c4d8f949. Both desktop and phone profiles passed, same registered factory/camera/framing/light, zero errors, 4,769/134,400 changed pixels (3.55%). Inspected captures verify the distinct raised tray side walls and seated sample covers (the first visual checkpoint exposed a cover-height mismatch, corrected and regression-tested before this final render). Baseline and High both 1,482 triangles/seven draws including floor; Low/Medium 1,218/1,362 triangles and seven draws. Software model-only evidence, not ordinary gameplay or physical-device FPS; diagnostic branch must not merge.

### PT031 — native Titan sealed expedition module
The actual purchasable Kharuun Tier III Titan receives a sealed, tapered dust-shedding equipment module with a fitted cap and raised tapered side service lockers above its existing six wheel fenders. This is a cosmetic expedition identity refinement; no new inventory access, vehicle, price, stat or gameplay authority. Low/Medium/High remain exactly 1,788/1,980/2,160 triangles, eight draws and 85,104/105,840/125,280 geometry bytes. Tier-specific outer bounds, seat/collision contract, axles, other six registered ground geometry hashes and live swap/disposal are unchanged. Native registered-model, actual Titan purchase/board/drive/park, rover and saves tests passed. PT031 remains partial broader vehicle scope.

Exact matched software WebGL model-only [review run 52646157749](https://github.com/zwend94/veyra-burning/actions/runs/52646157749), job 162919857087, artifact 18196997119; baseline 0b186acd19dddaa497da6d1cc8cf196c2e2cbc58 and candidate 80c2307416a612d7763db23e1da25c1cef6446cf. Same registered factory, camera framing and lighting; desktop and phone profiles passed, zero errors. Inspected side-visible captures show the newly exposed service locker panels and tightened module shoulder/cap; 3,156/134,400 changed pixels (2.35%). Baseline and High both 2,162 triangles/nine draws including floor; Low/Medium 1,790/1,982 and nine draws. Modest geometric local refinement, not ordinary browser gameplay or physical-device performance; diagnostic branch must not merge.
