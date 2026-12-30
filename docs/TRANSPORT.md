# Universal interactive transport

One contract (`js/transport.js`), one catalog (`js/transport-catalog.js`) and one runtime (`js/transport-runtime.js`) make every transport model in the asset library either drivable or explicitly not. Movement, boarding, exit, parking and save records are the existing `ground.js`, `player.js` and `vehicle-state.js`; nothing is saved beyond `G.flags[planet].ground[id]` records (Format 2 unchanged). Audit: `node tests/transport.mjs`. Playtest: `node tests/transport.cjs`.

## Contract

A catalog row names a model, its class, tier (1 common, 2 professional, 3 elite, as in [VEHICLE_TIERS](VEHICLE_TIERS.md)), real size, facing, zones, access policy and parking. Class templates give speed, handling, hull, hold, seats, price and economic purpose; tier scales them. Access modes: `borrow` (free, returns to its stand when left), `rent` (flat hire for 15 minutes of play, then returns), `purchase` (claims a ground record; parks and persists; sells at 45%), `commandeer` (free, raises heat where the engine has heat), `restricted` and `story` (never driven; "Inspect" explains why). A row that cannot run yet carries `live:false` and a reason; its prompt says it is out of service. To add a vehicle: one catalog row and a placement row. To add a world: place rows and call `mountTransport({zone, rows, support})` once, as the four planet runtimes do.

## Promotion lifecycle

Placed models stay instanced static rows (`asset-places.js`, distance-streamed, shared leases). Entry is only through the access menu: promoted vehicles are `gated` so the generic "Take the" foot prompt in `player.js` skips them. Within 46 m of the player a registered row is promoted to a live ground entity (`makeGround`) and the static row stands down through its `when()` hook; at most four are live. Unowned vehicles are returned (entity removed, lease released, row restored) when far (110 m), when a borrowed or taken vehicle is left, or when a hire ends. Owned vehicles are rebuilt on zone entry at their saved parking and are never demoted. Leaving the zone releases everything.

## Visual standards (Art Bible section 9 and shared palette)

Promoted vehicles carry two warm head lamps (`#ffd79a`, lit by `env.night`) and two civil-tech tail or engine glows (`#59d8ff`, brighter with throttle), as emissive spheres with no scene lights, so heading reads at night and the mobile budget is untouched. Violet (Dominion) and red (damage and obstruction) are never used. Hover craft bob and bank through `ground.js`; closed cabs hide the rider so no figure shows through the roof. Checked by `tests/transport.cjs` (colours, lamp state, rider) and the `transport-night-taxi` capture. **Not yet met:** the Kenney paint is toy-saturated and not recoloured to each world's palette (Habes ivory, jade, brass, indigo; Kharuun ochre and plate; Elyndra pale stone and green; Chandra ceramic), operator stripes are the model's own, and the lamp look was only checked in a daylight frame. Recolour per world is the first art task; do it in the intake step so tiers stay in step.

## Status

| Class | Models | State |
|---|---|---|
| Ground and hover (utility, cargo, car, racer, hoverbike, landspeeder, hover-hauler) | 20 placed on Elyndra, Chandra, Habes, Kharuun (`ashwater-sand-hauler` excepted) | **Playable**: promotion, boarding, driving, hire, borrow, buy, sell, take, parking, persistence |
| Landed craft, barges, shuttles, civilian spacecraft, capital vessel, monorail, fixed city props | 15 (two Kharuun craft hireable and flyable) | **Explicit refusal** or out-of-service prompt; no silent inert model |
| Native hulls, garage cars, tier ground, capital ships (33 types) | audited only | Already interactive through `fleet.js`, `garage.js`, `hangar.js`, `ground.js`, capital system |

## Needs research (R-items)

- **R1 Veyra city traffic: done for lane cars.** `js/transport-city.js` lends one instanced lane car (`metro.js` `nearestRoadCar`) to a drivable runabout when the player on foot stands within 7 m; the lane slot is held until the copy is handed back (hire end, far, or unused beyond 24 m). Tested by `tests/transport-city.cjs`. **R1b open:** the Tariff House haulers, crew bus and cab rank are baked into `metropolitan-plan.js` with fixed colliders; they show "Inspect" refusals. Promoting them needs the prop builder to expose a hide hook and collider removal.
- **R2 Place-frame placements.** `ashwater-sand-hauler` is positioned in the Ashwater settlement frame; promotion needs that transform.
- **R3 Landed craft flying: done for the two Kharuun hire craft.** A catalog row with `system.ship` and `rent` or `borrow` access is promoted through `makeVehicle(..., custom)` (new optional argument in `player.js`): the model wears an existing civil hull's handling (`freighter` for the ore lighter, `shuttle` for the court skiff), resized by `flyerSpec` (radius, rest, engines, camera); hull and shield are the donor hull's. Tested by `tests/transport-fly.cjs` (promotion, hire, boarding in fly mode, flight, land, exit, hand-back). **Open:** `chandra-civic-courier`, `ashwater-supply-skiff` and the Habes barge stay explicit refusals by policy (ticketed, crewed or regency craft); enabling them is an owner access decision, not engineering. Purchase and persistence of flyers would reuse `fleet.js` owned hulls with a model override and is not built. Landing on pads and docking are the existing flight code, tested only on open ground.
- **R4 NPC traffic promotion.** `kh-green-traffic.js`, `elyndra-air-traffic.js` and `orbittraffic.js` spawn passive `VEH` ships through `spawnShips`; nearby ones should be offered as hire or commandeer targets. Needs the entity-to-ownership handoff and a heat rule per faction.
- **R5 Public transit.** `monorail-car` and `crew-bus` need scheduled stops, a boarding-as-passenger mode (no steering) and fares through `commerce.spend`. Seats and doors are not modelled.
- **Commandeer consequences** outside Veyra's city: heat exists only there; other planets need an owner-set rule (fine, reputation, or none).
- **Wheel and hover animation, recolour to world palettes, sound, headlights**: art and audio passes using the existing Kenney and Quaternius pipeline; physical-device performance for four live vehicles per zone.
