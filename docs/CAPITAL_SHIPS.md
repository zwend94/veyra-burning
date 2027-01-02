# Capital ships — authoritative expansion
Owner-approved 2026-12-27, start main `e2c1df7`. This is a parallel expansion of master step 6, not a change to release order. Source data: [capital catalogue](../js/capital-catalog.js). Design profiles, makers, and deck arrangements are provisional original commercial variants; no new faction allegiances, political claims or Hush revelations.

## Alignment with the 50-world roadmap (owner, 2026-12-30)
The owner requires capital ships, and all later orbital and capital-fleet work, to be modelled on the newest version of the expanded 50-world roadmap. That is currently [the expansion specification](GALACTIC_EXPANSIONS.md) with `planetaryRequirements` in the [catalogue data](data/galactic-campaign-catalogue.json); check for a newer version before each fleet change. All fifty worlds and their region labels are still proposals: fleet work fits their contracts, activates none of them and shows none of their names in play.

| Roadmap contract | Fleet implementation |
| --- | --- |
| Ten planning regions | [capital-roadmap.js](../js/capital-roadmap.js) gives every hull the regions its role serves; every region has at least two hulls. Authoring metadata only |
| Skip-drive hull profile (class, range, energy, speed) | `capitalSkipHulls()` supplies all sixteen to `createSkipDrive`; no runtime corridor calls it yet |
| A pack brings its own orbital defence and battles | `registerDefence` and `registerFleetAction` in [fleet-theatres.js](../js/fleet-theatres.js); nothing is authored for a proposed world |
| A pack adds its own orbit | `registerCapitalOrbit(zone, {name, anchor, yards})` in [capital-state.js](../js/capital-state.js), before the save is restored. A berth saved in an unregistered orbit returns home |
| Shared traffic, economy and scene lifecycle | Berths, ship services and stores use the existing registries; a new world adds data, not a second fleet system |

`node tests/capital-roadmap.mjs` holds these.

## Helm and navigation
Every hull has a helm station: the planned hulls on their bridge, the three corvettes and the Resolute on the clear axis forward. Use it (or the navigation console) to take the conn. You see out of the bridge, from outside or from overhead, and a panel shows speed, throttle, heading and course.

| Input | Desktop | Touch | Pad |
| --- | --- | --- | --- |
| Throttle (holds where you leave it; a little astern) | W / S | stick up / down | left stick |
| Turn about the hull's middle | A / D | stick left / right | left stick |
| Boost | Shift | Boost button is hidden at the helm | pad boost |
| All stop | Space | panel button | jump |
| Navigation: set a course, or jump to another orbit | M | panel button | map |
| Leave the wheel, ship keeps going | E | panel button | use |
| View: bridge, outside, overhead | V | panel button | panel button |

A course flies the ship to the home anchorage or an open facility of the orbit, slowing and steering round hulls and world approaches and naming what it keeps clear of; any throttle or turn input takes back manual control. A jump from the helm goes to another of the five orbits and returns you to the conn. The ship stays on one flight level within 20 km of its berth anchor; craft parked on registered hangar pads ride along. The optional `capitalFleet.mooring` pair, with heading and throttle in `capitalCommand.helm`, keeps her place through Continue. Speed and response follow the hull's skip-drive profile and length. The conn and jumps are refused only during the urgent part of an assignment, with the reason shown. `node tests/capital-helm.mjs` covers all sixteen hulls.

**What was wrong (fixed 2026-12-31).** The helm appeared dead for three reasons: any tracked job made the take-over fail silently; there was no steering, instrument or motion cue; and the four older hulls had no station. Every refusal now says why, and `capital-fleet.cjs` drives the helm with real keys and touch.

## The ship really moves
There is one orbit and one simulation. [capital-frame.js](../js/capital-frame.js) keeps the deck's collision where the berth was built (collision here is axis-aligned) and draws, shoots at and flies round the hull at its true place and heading; `deck.world(f)` is the only conversion. [capital-viewport.js](../js/capital-viewport.js) opens the bridge glass and every fitted room window on that same scene through the stencil buffer: no second camera and no picture of space.

- **Views at the helm** (V, or the panel button): bridge, outside, overhead. All three read the same pose.
- **Leaving the wheel** puts you on your feet on the bridge and changes nothing else: place, heading, way, damage, targets and any fight carry on. In a fight the watch follows the flagship's standing order; otherwise she keeps her course.
- **Launching and landing under way.** The parked craft rides with the deck. You launch beside the moving hull with her speed, and dock with her where she is.
- **Loss.** A beaten flagship is towed home broken, never deleted; whoever was out in a fighter is left flying with somewhere to go. Escorts that are destroyed are gone for good.

### Three-dimensional helm

The wheel's **Controls** button cycles **Steer**, **Pitch & roll** and **Thrusters**. On a keyboard, use **X** to switch and **WASD** to drive the displayed mode. The arrow keys can pitch and roll in any mode. Steer retains yaw and the signed throttle lever, Thrusters translates on the local vertical and lateral axes, and All stop lets the ship brake. On touch, tap Controls and use the left stick. Drag to look around the bridge or exterior.

In a spaceworthy fighter, use **Z** on desktop or **More → Vector** on touch for precision maneuvering. The side controls translate instead of rolling. The mobile throttle brakes at the center and reverses below it. Switching back restores cruise controls.

The flight level is measured from the orbit's anchorage. A saved helm carries its orientation and level with its existing berth record. Deck-relative position and angular motion are accounted for when a fighter launches or returns.

## Fleet command
Rules and prices are in [capital-command.js](../js/capital-command.js); they are the only copy.

| Tier | Class | Combat / auxiliary allocation (each, with hangar extension) | Module places | Escorts of tier I / II / III / IV / V |
| --- | --- | --- | --- | --- |
| I | Corvette | 1 (1) | 2 | 0 / 0 / 0 / 0 / 0 |
| II | Frigate | 2 (3) | 3 | 1 / 0 / 0 / 0 / 0 |
| III | Cruiser | 3 (5) | 4 | 3 / 3 / 0 / 0 / 0 |
| IV | Battlecruiser (saved as `carrier`) | 6 (9) | 6 | 4 / 4 / 2 / 0 / 0 |
| V | Dreadnought | 12 (18) | 8 | 6 / 6 / 4 / 2 / 0 |
| VI | Strategic Supercarrier | Unlimited | 10 | Unlimited at each lower tier |

Each combat and auxiliary allocation is independent. Interceptor, superiority, bomber and escort fighters occupy combat places; reconnaissance and eligible freighters occupy auxiliary places. A purchased extension raises both allocations by the existing extension amount. Existing Format-2 wing references, ownership, fittings and damage remain unchanged.

Tier VI Sovereign defines unlimited combat/auxiliary allocations and Tier I–V commission places; the strategic carrier acquires new escorts into stored assignments, retain unlimited ownership and transport its local stored descendants. The existing per-quality resident hull/wing limits still apply; held branches never enter the resident queue. The `sovereign-carrier` candidate has a nominal 2,760 m shell, a 12,000,000-credit price and a preceding dreadnought prerequisite; pricing remains subject to gameplay balance. Registration is gated by exact native and actual browser acceptance. The sixth-rank battle profile remains within the unchanged maximum 24 persistent damage records. The local canonical owned-hull boarding/return offer comes from the cleaned command graph: aboard the flagship or a linked lower canonical hull, select Board by shuttle in Squadron. The current parked personal craft travels to the new berth with its existing damage and ordnance; if commissioned, its matching destination cradle is required. The same active helm and normal ownership ledger are reused. Held fleet branches remain stored without active scene models; use roster pages to browse all paid identities. The larger 2,760 m Sovereign reserves its full axial length plus a 300 m approach margin; the original classes retain their 1,800 m approach reserve. Numeric commission copies retain their existing fleet-only identities and cannot yet be walked personally; the fully owned canonical lower ships can be boarded and commanded.

Each commander has its own tier limits. The flagship does not consume an escort place. An eligible frigate can lead its own corvette while it escorts a cruiser.

The Squadron page lists deployed, berthed and assigned capital ships. Open an owned ship and select a higher-tier commander in the same orbit to assign it without a purchase. Transfers and decommissioning leave the ship, modules and fighter wing in the roster. When the player deploys a different flagship, that ship brings its own formation. Escorts purchased before assigning a permanent commander retain their existing shared squadron behavior. The Format-2 command record keeps the assignments by each ship's existing identity. Hold/Deploy escort preserves that assignment and every subordinate; Hold/Deploy assigned squadron changes local direct assignments together. Held subordinate branches retain their own damage, fittings and wing but do not stream into the active orbit. On Tiers I–V, held ships (including numeric purchased escorts) stay at their explicitly persisted old orbit when the flagship leaves, and must be in the same orbit to re-deploy. These are quiet-orbit Squadron actions, not combat-time recall.

- **Yard.** The hangar sheet's Squadron page sells escorts (40% of the hull price), fourteen modules, six craft roles, repairs and stores at any capital yard; stationing, naming and moving fighters works anywhere. A jump uses stores by the rank of every ship that sails. A strategic carrier may hold large formations before transport to keep them out of the active orbital queue.
- **Battle.** [capital-battle.js](../js/capital-battle.js) flies every hull, yours, an escort or an enemy, by one set of rules on the native battle stations: four shield faces, broadside batteries with arcs, ranges and reload, turrets, point defence, and engines, sensors, shield emitters and hangar that can be shot off and matter when they are.
- **Fighters.** [capital-wings.js](../js/capital-wings.js) launches, fights, damages, recovers and loses each named craft; enemy carriers use the same module.
- **Orders.** Six formations, ten fleet orders, eight fighter orders and six aim points ([fleet-tactics.js](../js/fleet-tactics.js), [fleet-orders.js](../js/fleet-orders.js)). A menu open at the helm holds the battle: that is the tactical pause. Enemy commanders scout, concentrate fire, flank, commit reserves late and withdraw.
- **Boarding.** A disabled ship within reach can be boarded by cutters (a resolved action, not an on-foot fight), then kept as an escort if there is a place, or stripped. Wrecks can be salvaged.

| In a fight | Desktop | Touch |
| --- | --- | --- |
| Broadside | Click or Ctrl | panel button |
| Next target | R | panel button |
| Aim at a system | Q | panel button |
| Launch or recall fighters | G | panel button |
| Board or salvage, when offered | B | panel button |
| Fleet menu (also on foot aboard and in a fighter) | 9 | Fleet |

**Limits kept.** Up to 7, 11 or 16 hulls are simulated at Low, Medium and High; ships beyond that wait in reserve and come in as places open. Escorts are shells of the authored hulls without their decks ([fleet-models.js](../js/fleet-models.js)).

**Saves.** Optional `flags.capitalCommand` (modules, fighters, damage, escorts, stores, wins, helm). An older save loads unchanged. A battle in progress is not saved: Continue returns you aboard with the damage and losses it had cost. Dying does not end a battle; leaving its orbit loses it.

**Not in this version.** On-foot boarding fights, fleets of other players, repairs away from a yard. A pad fires, targets and aims through its usual flight buttons, but that is untested here and it opens the Fleet menu from Navigation (its map button at the helm).

**Rules learnt.**

| Symptom | Cause | What catches it now |
| --- | --- | --- |
| New Game failed to save | The live fleet was put on `G.fleet`, which is the garage's save field | It is `G.armada`; `fleet-battle.cjs` saves for real |
| A repaired ship was broken again | Re-reading the ledger first wrote the old damage back | Callers `keep()`, change the ledger, then `reread()`; `fleet-command.mjs` |
| Shields and sensors shown out at peace | Status was read from battle stations that did not exist yet | `status()` reads the ledger; `capital-battle.mjs` |
| Triangle budget broken with a full fleet | Not the fleet: the Karrow Belt, 7 km off, took 900,000 of 1,460,000 | [belt-lod.js](../js/belt-lod.js); `fleet-load.cjs` |
| After dying in a fight no ship could shoot or be hit, and timed actions won themselves | A respawn sweeps every entity from the orbit, ships' systems included | `fleet.sweep()` runs first and the guns are manned again; `fleet-loss.mjs`, `fleet-death.cjs` |
| A destroyed flagship was whole again after a quick Continue | Her loss was written only when the tugs arrived, 4.5 s later | Written at once; `fleet-loss.mjs` |
| Leaving an orbit in mid-fight cost nothing, and another save could inherit the damage | Clearing the sky did not settle the action, and wrote to whichever save was open | Leaving counts as a loss; ships write only to the save they came from; `fleet-loss.mjs` |
| Fighters took over a minute to come home to a moving ship | Returning craft flew at cruising speed | They return at full speed; `fleet-battle.cjs` waits for them |
| The Stolen Guest Ship could not be won: your own fleet sank the liner | Shots at her engines wore down the hull, and crews fired on the hull once a system was gone | Crews never aim at a prize's hull and their hits tell mostly on her systems; `fleet-actions.mjs` |
| Painted stars in a screenshot of the bridge glass | Rooms are dressed one a drawn frame and the test had drawn none | `fleet-battle.cjs` draws first and counts live panes |

Checks: `capital-command`, `capital-frame`, `capital-helm`, `capital-battle`, `fleet-command`, `fleet-war`, `fleet-loss`, `fleet-actions` (`.mjs`); `capital-underway`, `fleet-yard`, `fleet-battle`, `fleet-load` (`.cjs`, desktop and phone) and `fleet-death.cjs`.

## Finding your way aboard
Aboard your own ship the radar dial becomes a heading-up deck minimap. The deck plan (key 0, the Deck button, or a click on the dial) shows every room, passage, station, lift and exit, your position and heading, and marks a destination that also appears in the world. Both are built from the mounted berth by [capital-minimap.js](../js/capital-minimap.js), so a new room or station appears without separate data. `node tests/capital-minimap.mjs` covers the existing plans.

## Interior fit-out
[capital-interior.js](../js/capital-interior.js) dresses every room and passage from the same deck plan: themed wall bays (screens, windows, lockers, racks, shelves, pipes, plants and more, never the same twice running), pilasters, ceiling shoulders and trusses, galleries in the tall halls, deck markings and doorway signs. The room kind picks the modules and colour, the hull palette tints them, and a passage takes the look of the room it leads to. Approved `command-console`, `station-twin`, `station-helm`, `command-chair`, `holo-table` and `deck-lamp` models replace the box furniture, instanced per room. Sections are built as the player nears them (36 m at Low, 62 m above) and hidden beyond that, so distance beyond a doorway shows plain walls. The hangar bay is unchanged. Before and after at both sizes: [desktop](evidence/capital-interiors/desktop-before-after.jpg), [phone](evidence/capital-interiors/phone-before-after.jpg), taken with `tools/capture-capital-interiors.cjs`.

**Rules learnt.** `releaseMesh` disposes every geometry under `cap.group`, including ones leased models share: the fit-out removes itself first. A prop with collision must clear every walking node and station; `node tests/capital-interior.mjs` checks each one.

## The fifteen playable hulls
All fifteen original catalogue designs plus the new Sovereign strategic carrier candidate have native walkable factories; the existing public shipyard offer enforces their class progression. The three corvettes and the Resolute keep their earlier hull and dock geometry, byte for byte; the fit-out is layered over it. The other eleven are one silhouette and one deck plan each in [capital-hulls.js](../js/capital-hulls.js), furnished by [capital-deck.js](../js/capital-deck.js) behind the shared walkable hangar, with a bridge, quarters and the civilian services of their plan. These hulls reduce distant exterior surface detail with draw ranges on the existing batches. Low switches earlier than the higher settings. Dock geometry, collision, windows, running lights and engine glow remain in the full-distance draw range.

| Feature | Implementation |
| --- | --- |
| Purchase order | Cruiser needs a frigate, carrier a cruiser, dreadnought a carrier (`CAPITAL_REQUIRES` in [capital-state.js](../js/capital-state.js)) |
| Rooms and services | [capital-services.js](../js/capital-services.js): crew hire and posts, warehouse, stores, workshop, medbay, livery and upkeep |
| Saves | Optional fields under Format-2 `capitalFleet`; older saves load unchanged |
| Zenith coverage | Reasoned native exception: purchase uses the public shipyard interface; the walkable interiors are orbital places and are not duplicated in a sandbox |

`node tests/capital-hulls.mjs` checks class length, buffer bounds, clear approach, a walk to every service, and that nothing the exterior draws reaches into a room. `node tests/capital-large.cjs desktop|phone` drives one cruiser through purchase, boarding, storage, the helm, a passage, Continue and departure with ordinary input.

## Mounted battle stations

The native combat module can attach a bounded complement of shield emitters, engine targets, turrets and a core to a battle hull in a registered orbit. Core damage is blocked until the emitters are down. Engines and turrets track their own health. Turrets use the native projectile path and accept target priority and hold-fire orders. The battle owner supplies stable station IDs, a saved health record and a damage callback, calls `sync()` for hull movement and disposes the battery on theater exit. Battle stations do not own facility docking, rendering the hull or the Meridian campaign.

## Audit and continuity
- Existing NPC craft are independent: Iron Meridian, Vigil, Censure, Long Patience, Cinder Dock, Old Sorrow, Dry Measure, Red Lintel and other registered orbital destinations remain as authored. Preserve their missions and docking access. The Measured Horizon is Valech's story ship, not an owner-available duplicate.
- `capitals.js` contains authored procedural exterior and dock geometry, including real walkable hangars, corridors and rooms; `space.js` and registered planetary orbits create their geometry and collision providers. `orbit-facilities.js` derives translated places and chart approaches. Reuse these; do not attach capital hulls to small-ship `VEH` surface-pad physics.
- `fleet.js`/hangar and `vehicle-state.js` are the existing small-craft purchase/ownership/fitting path. Capital vessels act as persistent orbital facilities with separately validated optional Format-2 records; they must not replace or remove the player's small ship. Commerce uses fictional credits, with atomic debit and duplicate purchase rejection.
- The asset registry includes the original `measured-horizon-capital` GLB for story use; it must not be relabeled as fifteen ownable designs. Existing procedural builders, approved cockpit/console/prop assets and bounded registry leases are the foundation. New geometry must be original, useful in gameplay, and comply with existing asset budgets. No paid generation.
- Prior master step 6 commitments include wider civilian/faction capital catalogue, mobile headquarters, resource sites, public and gated facilities, boarding/interiors, faction mission continuity, capital encounters, exploration, fleet/commerce/progression and independent access. These remain requirements; existing NPC content is not counted as new ownership.
- Zenith coverage: the capital purchase/ownership interface belongs at a public shipyard, including Zenith where feasible. The physical capital interior is a native orbital exception, never a second duplicate or a campaign-save-writing sandbox.

## Catalogue

Tier I offensive expansion (#660): ten original attack corvettes, two per developed world. Fixed prices: Needlewatch/Wardstone retain existing published values; Dustneedle 228,000, Stone Lantern 257,000, Tideveil 233,000, Reefwarden 264,000, Amethyst Watch 238,000, Commonwater Shield 269,000, Gilded Current 242,000, Jade Accord 279,000. Each pair has distinct native regional silhouettes and mobile/line profiles, the existing 1 combat/1 auxiliary allocations, physical captain chair/crew/service/locker and normal purchase/saves. See QA for staged Cinder verification and exact visual evidence; no higher-tier activation claimed here.

Tier II–V offensive expansion (#662): forty additional original regional capital ships, two per tier per existing world, author-defined stable IDs, native fitout/service/helm and distinct role profiles; current normal shipyard/ownership/locker/warehouse/route facilities apply without a second state authority. Combined catalogue has 50 offensive hulls (66 total) after exact release; native all forty/four qualities and eight sampled actual desktop/touch including correct docking/persistence pass. Representative five visual sets independently reviewed; remaining individual exterior/unique interior quality and device performance not claimed.
| Class | Models | Starting price |
|---|---|---:|
| Corvette | Sentinel, Wayfarer, Bastion | 150,000 cr |
| Frigate | Resolute, Pathfinder, Aegis | 350,000 cr |
| Cruiser | Horizon, Ascendant, Imperium | 750,000 cr |
| Carrier | Sanctuary, Ark, Citadel | 1,500,000 cr |
| Dreadnought | Colossus, Dominion, Eternity | 3,000,000 cr |

Each entry has a distinct silhouette, fictional handling profile, capacity, operating cost, maker, role and deck plan. Only hulls with a runtime may be sold (`CAPITAL_AVAILABLE`); the sixteen-hull candidate includes a native factory for each. The ledger below records how the earlier slices got there.

## Delivery sequence and acceptance
1. A — Catalogue, continuity, asset audit/spec.
2. B — Shared purchase and optional state, validated docking/recovery; exactly one loaded capital facility at once. Separate active small-craft identity, condition, fittings and cargo; preserve normal interplanetary routes, continue and respawn.
3. C — Sentinel, Wayfarer, Bastion playable exteriors and usable rooms/hangar as the first vertical slice; only then expand catalogue sales. Ensure legal approaches and pedestrian routes. Test ordinary inputs, not just fixtures.
4. D–F — Frigates/cruisers, then carrier hangar management, then dreadnought endgame progression. Class-specific visual interiors and practical trade-offs; never merely recolor. Operating costs remain fictional and transparent; no offline penalties.
5. G — Crew recruitment and assignments, bridge/nav, personal quarters/customization, cargo, repairs, crew quarters, persistent relocation and recovery across all five registered orbits, faction/civilian fleet commitments and existing missions. Reuse shared records, chart and transition state; no duplicate engine.
6. H — Actual desktop/mobile/gamepad input, exterior/interior/hangar screenshots, save migration, resource lifecycle and unchanged thresholds (including physical hardware where required). Keep Vercel preview/quota status distinct from acceptance.

### Private bunk recovery guard

The existing owned-corvette bunk remains free and restores health, focus and pulse charges before saving. It now requires the actual active mounted private hull and its original bunk, living foot presence, no pending transition/opening/skip, no active job, fight or wanted heat, and at least six seconds since damage. The request belongs to the exact mount, player, save slot and point captured before the lazy import and revalidated on fade completion. Remote, full-health, stale, canceled or duplicate requests cannot refill or save; a stale slot cannot change the replacement slot's fade. No new berth, costs, inventory, clock, health schema or movement rights. [Native verification and ordinary evidence status](../QA_REPORT.md#private-bunk-session-safety).

## Ledger
- Phase A: source registry and spec checkpoint, 15 designs.
- Phase B / first Phase C slice: Sentinel only. Cinder Dock and Zenith shipyard offer the 150,000 cr purchase and retain the ordinary active small craft, fittings, cargo and wear. Purchase mounts one private corvette at a reserved Veyra orbital approach; normal chart, dock computer, pad, walking, bridge and hangar interactions use the existing world. Format-2 optional capitalFleet records restore the berth before saved-place lookup; leaving Veyra orbit unmounts geometry/handles, returning remounts. No upkeep debits or capital propulsion yet; a fixed berth is not mobile headquarters.
- Source test `node tests/capital-fleet.mjs` passed purchase-once, unavailable/insufficient-credit rejection, actual generated geometry, walkable axial deck/clear approach, chart/dock authorization, exact scoped save round trip (including malformed active ID recovery), repeated mount and disposal. Geometry: 5 meshes and 3,310,544 unique attribute-buffer bytes, not measured whole-game heap or GPU acceptance. The existing shared position/normal buffer optimization from main `8e023bc` is preserved. Focused Tier 1 command `node tests/suite.cjs --tier=1 node-capital-fleet node-fleet node-hangar node-orbit node-saves node-universe --json` passed 9/9 on checkpoint `7582549`, tree `d386cdd`. Browser attempt `node tests/capital-fleet.cjs` stopped before page startup: Playwright's Chromium distribution and installed Chrome were unavailable, and /usr/bin/chromium references a missing executable. The GPT Site serves main, not this isolated draft. Full Tier 1 source suite `node tests/suite.cjs --tier=1 node --json` passed 60/60 (68.4 s) after malformed-state recovery, failed-mount transaction rollback and bridge-terminal geometry integration. A no-prefix syntax-only invocation also passed, but was not the full suite. The included manual fixture is not a registered Tier 2 gate until independently run; execute desktop and `node tests/capital-fleet.cjs phone` on an isolated candidate with supported Chromium. No rendered screenshots, natural-input result, physical-device budget or full class acceptance claimed.
- Remaining: natural input purchase/board/depart/reload evidence; Wayfarer and Bastion; all 12 larger designs; active vessel transfer and capital travel, alternate orbital locations, repairs and warehousing, operating costs, crew/interior expansion and every outstanding Phase D–H condition. Do not sell incomplete models.

### Verified first vertical slice (Sentinel, only)
Exact source `1d46606701ee24031d8aa21ed124499359f96cb6` hosted [52185416261](https://github.com/zwend94/veyra-burning/actions/runs/52185416261): desktop and phone-sized ordinary Act/pointer inputs purchase at Cinder Dock, orbital chart/skip approach, physical docking, connected bridge walkthrough, Continue preserving private berth and exactly one small craft, departure and zone disposal; zero page errors (phone walking via keyboard pilot, not physical touch movement). Actual [desktop screenshot artifact](https://github.com/zwend94/veyra-burning/actions/runs/52185416261/artifacts/18005438498) and [phone artifact](https://github.com/zwend94/veyra-burning/actions/runs/52185416261/artifacts/18005393529). The first playable foundation is not the complete 15-model commitment. Current-main reconciliation preserves verified runtime and adds strict default-quality native capital scene resource checks using the existing global ceilings, no full-class/hardware claims.

### Current-main strict resource acceptance
Exact source `683cbb553519c201e5af2abd9207d71ebdf4588d`, [hosted 52194728220](https://github.com/zwend94/veyra-burning/actions/runs/52194728220): both default-quality device profiles passed the full Sentinel purchase/board/depart/save walkthrough and unchanged native exterior/hangar/bridge ceilings. Phone: 33/75/69 draws, 1058/1111/1090k triangles, 29/53/53 geometries, 9 textures, 227.9 MB heap; desktop 48/90/84 draws, 1058/1111/1090k triangles, 30/54/54 geometries, 24 textures, 214.6 MB heap. Actual phone taps work; prior longer walking uses keyboard pilot. Added native joystick acceptance at the next test-only checkpoint; no hardware proof, no 15-model completion or capital propulsion claimed.

### Relocation checkpoint (Veyra ↔ Kharuun)
Implemented the Sentinel bridge navigation console using ordinary Act/choice and shared zone/fade lifecycle. It requires the owner aboard with their parked small spacecraft and no hot mission, carries the same craft identity and condition (no purchase, repair or reward), mounts only one authored private berth in Veyra or Kharuun, and registers Kharuun collision, chart and docking through existing APIs. Optional Format-2 location is a strict two-orbit enum; older saves retain Veyra. This is a bridge-command passage, not manual capital flight controls; additional hulls and three other orbits remain pending. Focused deterministic fixture validates real generated Kharuun pad/collision, berth persistence, return, and disposal; extended existing desktop/phone strict fixture exercises navigation, same craft and damage and Continue after travel. Hosted acceptance is pending.

### Additional corvette source checkpoint
Sentinel, Wayfarer (twin raised passenger habitats and observation lounge) and Bastion (industrial ribbed frame, tanks and service workshop) use distinct original exterior geometry and tailored walkable rooms rather than palette swaps. Existing built-in procedural asset pipeline, not story GLB duplication. Commission and deploy through Veyra or Kharuun public shipyards; each owned corvette retains its stored orbit, one hull mounts at a time, and choosing a local stored hull costs no additional purchase. A remote stored hull must be reached via ordinary small-craft travel; no remote teleport or duplicate berth. The larger twelve designs remain unavailable. Source tests verify distinct geometry, continuous deck/console collision, local activation, duplicate-safe ledger and disposal, 5 meshes / 3.54 MB Wayfarer and 3.58 MB Bastion attribute buffers (not whole-device memory). Registered desktop/phone fixtures cover purchasing and switching, chart/dock, bridge, Continue and unchanged resource ceilings; hosted rendering acceptance pending.

### Five-world passage source extension
The same one-mounted-berth registry now covers all five established orbits. Public shipyards at Open Water Observatory, Chart Assembly, Parallax and Marrowlight also support local corvette commissioning/deployment. Each destination has a reserved off-lane berth anchor referenced to that world's established center; no other orbital content or engine changes. All 20 directed zone relocations passed deterministic generated-pad, chart, scoped ledger and one-mounted-provider checks; browser fixture adds real bridge-choice voyages to the three additional planets and back to Kharuun at existing strict ceilings. Browser/hardware acceptance remains separate. This is actual inter-orbit bridge-command passage, not hands-on propulsion or fleet combat.
Production-registration cross-check: `node tests/capital-worlds.mjs` passed, initializing actual Veyra orbital capital scenery and all four other production orbital registrations/public docks before relocation. It verifies every authored private approach lies beyond real planetary entry boundaries and existing facility clearance, chart/dock/provider registration, physical floor, actual public-yard IDs and exactly one mounted berth. This supplements the 20 directed deterministic state/collision contract checks rather than substituting for rendered input.
Reconciliation on current main `a428bf5`: retained every source capital improvement from draft #156 and #159 and preserved the already integrated Zenith, Act I, golf, regional and residence changes. Only test-suite and CI-plan registration needed semantic reconciliation; actual capital-fleet and production five-world berth registration tests, CI selector, and main syntax passed. Hosted focus is the four existing capital browser fixtures (desktop/phone fleet and additional corvettes), with unchanged resource checks and screenshot artifacts; no unrelated browser reruns required.

Focused hosted run [52211944487](https://github.com/zwend94/veyra-burning/actions/runs/52211944487) phone: Sentinel full Kharuun-return fixture passed; Wayfarer and Bastion purchases, one-hull deployment, real Kharuun chart/docking/walkable interiors, Continue and Elyndra passage passed, unchanged resource limits (227.9 MB heap). The first Chandra passage actually failed: its native civic model loader treated a private owned hull as an authored station fixture and called `fixtures.map`. Corrected the native fixture selection and added previous-berth/player/original-craft rollback on a destination lifecycle exception. Actual production Chandra load/unload deterministic regression passes with the dynamic hull; the affected corvette browser fixture now explicitly tests failed-destination rollback and retry. Prior failure is retained; focused corrected browser evidence pending.

### Hosted actual acceptance and current-main reconciliation
- [52211944487](https://github.com/zwend94/veyra-burning/actions/runs/52211944487): Sentinel native keyboard/phone purchase, chart approach, docking, physical bridge traversal, Veyra/Kharuun passage, Continue and departure passed both profiles, no page errors. Desktop max 90 draws/1111k triangles/54 geometries/25 textures/214.6 MB heap; phone max 75 draws/1111k triangles/53 geometries/10 textures/227.9 MB. [Desktop artifact](https://github.com/zwend94/veyra-burning/actions/runs/52211944487/artifacts/18016718174), [phone artifact](https://github.com/zwend94/veyra-burning/actions/runs/52211944487/artifacts/18016187974). Preserve the additional-corvette failure described above; it is not a pass.
- [52212773511](https://github.com/zwend94/veyra-burning/actions/runs/52212773511) exact corrected runtime tree `95c62d1305d040b59ffd2e72fd76710a0d85db4d`: both additional-corvette native input, Kharuun commerce/deployment, ordinary chart/docking/interiors, Continue, all five bridge destinations and controlled Chandra failure rollback/normal retry passed, zero page errors and no retries. Desktop max 85 draws/110k triangles/47 geometries/25 textures/227.9 MB; phone max 63 draws/97k triangles/39 geometries/10 textures/242.2 MB. [Desktop artifact](https://github.com/zwend94/veyra-burning/actions/runs/52212773511/artifacts/18017356068), [phone artifact](https://github.com/zwend94/veyra-burning/actions/runs/52212773511/artifacts/18017132189). Hosted software GPU, actual rendered views and ordinary UI/touch input; not physical-device FPS.
- Reconciled live main `c3a1762` including updated Habes native terrain, ceremonial fleet, orbital mist and release policy. All six capital/shared runtime files (`capital-state.js`, `capital-facility.js`, `capitals.js`, `chandra-orbit.js`, `hangar.js`, `main.js`) and both rendered browser fixtures are byte-identical to the corrected tested source. Actual initialized five-world registration test now loads both Chandra and new Habes orbital native lifecycles with a mounted owned capital, verifies collision-free aft approach and dock floor, unload cleanup, real public yards and reserve clearance. Native Habes focused progression, commerce, residence, save, docking/disposal also passed; no overlap found. Existing risk-based evidence applies to unchanged runtime; no redundant broad browser run. Remaining twelve class hulls, crew and manual propulsion remain planned and unavailable for sale.

### Private corvette personal storage
The three existing ownable corvettes now have a separate personal locker accessible via Character and pack only while alive and on foot aboard the actual active, locally mounted owned berth. Sentinel has 32 line slots, Wayfarer 48, Bastion 40. A stack is one storage line (up to 9,999); the small-craft hold remains the authority for freight. Transfer uses the current commerce transaction/rollback and inventory UI; equipped gear, quest items and freight cannot be stowed. Each owned hull retains its own locker across local deployment, orbital relocation and Format-2 saves; no remote locker or duplicate hull authority. Ordinary legacy saves remain unchanged. This is an incremental mobile-home feature, not crew quarters, manual capital flight, freight expansion, or twelve new hulls. Zenith keeps its existing inventory interaction; this private-hull-only storage is a deliberate native-location exception. Existing shared inventory layout was reused (Figma connector authentication unavailable, no new visual assets or paid generation needed).

Focused checks cover physical access, independent owned-hull state, capacity, rejected transaction rollback, item UID hygiene, legacy/damaged format, and persistence. Real desktop/portrait-phone public-berth departure, docking, inventory interaction, local deployment and Continue fixture registered; hosted evidence pending at this source checkpoint.


### Resolute authored support frigate — recovered candidate (not released)

Recover original source `107a0320` (combined rehearsal `277f7506`) as a distinct 345 m civilian stepped-keel frigate, with two actual landing pads, separate hangar office, continuous extended passage, furnished forward bridge and reachable existing private bunk-rest handle. The current optional Format-2 ownership/64-slot private locker, public shipyard purchase at the existing 350,000 cr price, one active private berth and ordinary small craft authority are reused. Externally authored original hull geometry is 27,988 tris, four meshes, 2,518,920 attribute-buffer bytes; no new capital combat, live propulsion, off-world access shortcut, unlicensed model or paid asset. All three existing corvettes remain byte-identical at each of four current quality settings (12 independently measured exact geometry/dock hashes on 448de5f9). Recovered geometry is constant across settings; no separate new Resolute asset LOD claim.

Native candidate checks `tests/capital-resolute.mjs`, existing capital fleet/locker/fleet detail/worlds/hangar pass. The obsolete historical fixture's interaction stub omitted positions for current orbital-activity handles; corrected test-only handle contract and retained exact source guards. The owner may commission the fourth capital after ordinary acceptance; the other eleven catalogue hulls remain registry-only. UI locker tier terminology is coordinated with the independent gear workstream; actual ordinary desktop/landscape phone purchase, walking, true private storage, rest, bridge passage, departure/return, save/Continue and unchanged strict whole-scene resource checks are pending. No merge/deployment/physical-device claim.

### Owned aircraft in capital hangars

Use Hangar → Squadron to commission an owned fighter to a specific capital hull. Transferring the fighter preserves its ownership, equipment and hull wear. A fighter on a sortie still occupies a berth. An aircraft assigned to the active flagship can be brought to its physical flight deck and boarded normally. Use Fleet → Fighter orders to launch or recall an individual AI pilot. Decommission a recovered fighter to return it to ordinary hangar storage.

### Manual weapons

At the helm, left click or **1** fires emerald primary bolts. **R** or **Tab** cycles targets. **Q** selects missiles, ion beam or proton torpedoes, and right click fires the selected secondary. **2** fires the broadside. Touch offers the same commands in the Battle panel. A lock takes a moment and guided projectiles can miss. An ion hit strips shields and interrupts exposed systems. Proton torpedoes need a fitted broadside mount. A volley uses 2 fleet stores for missiles, 3 for ion or 5 for a torpedo. Use Fleet for subsystem priorities and standing orders.

### Universal captain's station

Every owned capital bridge has a forward-facing captain's chair and command console. Use the chair's **Take the helm** prompt. **V** or the View button cycles bridge, external and overhead views; the same live target lock, installed-weapon controls, fighter orders and fleet menu stay active. **E** or Leave the wheel returns the actual captain to the approach behind the chair without teleporting the ship or resetting fleet orders. The physical console shares the bridge palette and class scale. The cyan boresight and amber selected-target indicator describe the ship's actual firing basis, not a new camera-owned weapon. Fittings and tier limits still apply.


## Private live bridge displays

The captain's physical command desk and crew stations mirror live helm, shield, system, gunnery, fighter and contact readouts through the shared one-atlas display system. They are informational only, and never hide or replace existing combat controls, target indicators or essential HUD. The active berth's full world transform resolves the camera; walking and bridge perspectives alone qualify for private deck pages. Chase or tactical exterior view releases the atlas. Exact current-P0 native complete catalog, local camera/parent isolation and all-view desktop/landscape/portrait touch combat passed; final sequential integration and physical hardware remain open.


Exact combined #645/#649 current-P0 bridge witness `6e9faea9f42f9219aed22a1d0a2d158e8c8fdf77`, tree `e8df2775ed57d1d728ebcd8de69cf852474290b7`: [hosted run 53089354075](https://github.com/zwend94/veyra-burning/actions/runs/53089354075), desktop [164397041368](https://github.com/zwend94/veyra-burning/actions/runs/53089354075/job/164397041368), real landscape touch [164397041424](https://github.com/zwend94/veyra-burning/actions/runs/53089354075/job/164397041424), real portrait touch [164397041389](https://github.com/zwend94/veyra-burning/actions/runs/53089354075/job/164397041389). All three passed native actual registered 18 hull display plans and seats, 15 original interior fixtures returning 111 leases, transformed camera/parent isolation, public atlas and CI plan. Actual Horizon bridge displayed one atlas on its real ship parent and three visible page classes (helm, systems, wings); outside and overhead each released atlas to zero and removed all deck cells; switching back reacquired current ship displays. All original combat assertions including reticle, target lock, visible essential gauges, ordinary primary/secondary weapons, store use, fighter orders, Fleet menu, preserved state and touch fit/hit-tests remain and passed. No software page errors; no physical-device or hardware performance claim. The final sequential combined source still requires exact current-main acceptance.

## Squadron pilots, briefing and debriefing

`js/squadron.js` derives each commissioned pilot's name and unique callsign from the same ledger ID (valid serial range 1–1,000,000,000). Optional Format-2 `flags.squadron` keeps service records without an arbitrary roster count cap, actual per-linked-action sortie/loss witness and latest completed debrief. A lost craft's pilot leaves the service roster. Existing saves with no witness keep their previous progress; resumed legacy encounters explicitly label unavailable earlier sortie/hull results rather than inventing them.

Fleet command shows the existing action's objective, advice, enemy and friendly line and bounded active squadron summary. The roster pages 12 pilot records at a time across the actual owned capital command kits, including stored vessels; completed debrief is also paged and survives ordinary Continue. These are metadata and presentation, not new spawned fighters, changes in combat figures, new missions or activation of dormant content. Temporary scene-owned narrative actors remain separate.

Not built: a tactical map, loadout changes from the briefing, pilot personalities and relationships, in-flight pilot calls, new mission types or narrative consequences.
