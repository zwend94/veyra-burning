# Veyra Burning: engine contract

**Implementation checkpoint:** registered planetary surfaces/orbits, Format-2 concurrent-session protection, cancellation-safe transitions, and proximity-scoped model leases are current through #95/#94/#91/#78. Preserve existing optional scoped state; cancel superseded transitions without relocating a player or clearing another transition, and release old compositor/model resources including late acquisitions. Refer to [handoff](HANDOFF.md) and [QA](QA_REPORT.md) for release and verification status. Zenith five-deck coverage registry is implemented in `js/zenith-hub.js` through #105; see the permanent hub contract below.


Technical architecture (data shapes, axes, services) and the originality rules. Written before the code: where they differ, the code wins. [Engine guide](docs/ENGINE_GUIDE.md) describes the running architecture, `docs/VISUAL_STANDARDS.md` the look. Modules added since (economy, quests, interiors, deep levels, safehouses, fleet and more) are described in the [engine guide](docs/ENGINE_GUIDE.md), not here.

Browser game, Three.js r170 ES modules, no app bundler; Vercel may stamp the small public Sentry config at build time (no runtime build step). `import { THREE, G, Kit, C, mats, sign, V3, rng, ... } from './core.js'` (READ js/core.js first).
**100% original universe.** Hero: a human named Carnivorous. Planet-city: Veyra, with more than the five original districts: `DISTRICTS` in `js/districts.js` has twelve, and the Silt, the Undercroft, the deep levels and the interiors are built outside it. Villains: the Dominion (charcoal + violet light). Rebels: the Kindling (worn cream/rust + amber light).
NEVER use Star Wars (or any other franchise) names, silhouettes, props, sounds or phrases: no X-shaped or ball-with-panels fighters, no wedge/dagger capital ships, no lightsaber lookalikes (see below), no white-armoured helmets, no robe-and-hood costume copies, no "Force", "Jedi", "stormtrooper", "Death Star", "TIE", "droid" (say "automaton"), "blaster" is ok, no "hyperspace"/"lightspeed" (say "skip drive"), no opening-crawl. **One owner exception (28 December 2026):** the words "Jedi" and "Sith" may be used for the two optional travellers at the Convergence table (`TABLE.visitors` in `js/convergence-script.js`). They are original people; no franchise character, place, plot, power, prop, costume or sound comes with them, and everything else on this line still applies.
**Mystic fantasy (original, working names, see ROADMAP.md).** The power is the Hush; its lost order is the Listeners; Dominion adept-hunters are Silencers; the two paths are Calm and Fury. The hero's weapon is the **stillblade**: a flat ribbon of light strung taut between a grip and a floating keystone. It must read as a bright arc or ribbon, never a glowing cylinder or rod rising from a hilt; no hum-and-crackle imitation (its sound is a struck-glass ring over a low drone); it may deflect bolts. Kindling-side blades are amber or pale teal, Silencer blades violet.
Three.js and the Saira fonts are vendored (`js/vendor/`, `css/fonts/`). Free, licensed asset files are allowed under `assets/`, by the rules in `assets/CREDITS.md`; procedural generation remains the choice where it does the job. No build step: one needs a concrete, measured need and the user's agreement (`ROADMAP.md`). No emoji. Deterministic content uses rng(seed). Don't minify; compact readable code, few comments. No unasked extras, no console logging. Only touch the files you own (when agents run; see `AGENT_WORKFLOW.md`, "Ownership").

## Units and axes
Metres, Y up. SHIPS/VEHICLES/CAPITALS face **-Z**, origin at centre. PEOPLE face **+Z**, origin at feet, 1.8 m tall. rotation.y=yaw.
Box collider = plain object `{x0,y0,z0,x1,y1,z1}` (world coords, x0<x1 ...). Steps up to 0.5 m are climbed automatically; no ramps, use steps or plateaus.
Glow: Kit option `{glow:1..4}` is emissive and blooms. Use sparingly and purposefully: windows, strips, engines, screens.
Performance: one Kit -> one lit + one glow mesh. Merge aggressively.

## js/ships.js  (vehicles)
`export const VEH = { type: {name, r, max, boost, accel, turn, hull, shield, guns:[[x,y,z],...], engines:[[x,y,z,radius],...], cam, space:bool, price, desc, missiles, seatY} }`
- r = collision radius(m); max/boost m/s; accel per s (1-4); turn rad/s (0.7-2.2); cam = chase distance; missiles = max count.
- Player-flyable: kestrel (hero starfighter, 95/230, starts owned, price 0), stiletto (light, fast racer-interceptor, price 9000), mule (armoured hauler gunship, price 14000), skycar (city car, space:false, 70/120), wasp (hoverbike with a visible saddle, space:false, 60/110; rider visible).
- AI: lancet (Dominion interceptor), halberd (Dominion gunship), finch (Kindling wingman), scrapper (pirate), freighter (civil, ~45 m), barge (civil ~70 m), shuttle (civil ~18 m).
`export function buildShip(type, opt)` -> THREE.Group (fresh Group each call, geometry cached & shared; opt.paint 0-4 = alternate schemes for player ships). Under 6k triangles for fighters. No gear legs lower than y=-r*0.55; ships parked rest with origin `VEH[type].rest` metres above ground (provide `rest`).
Also player-flyable: heron (courier, price 11500, `hold: 4`). Optional VEH fields: `twin` (bolts per trigger pull, mule 2), `hold` (extra cargo units). `buildShip` also takes `opt.colors` ([primary, secondary, accent] hex) and `opt.pattern` (index into `PATTERNS` in fleet.js) for player ships.
`export function trafficGeos()` -> array of 5 `{lit:BufferGeometry, glow:BufferGeometry}` distinct flying-car types facing -Z, each <=250 tris, lit body mostly near-white (instance colour multiplies it), glow = headlights front, tail lights rear, a little underglow.
`export function cockpit()` -> Group, first-person dashboard/struts, camera at origin looking -Z, everything within 0.35..1.6 m, leaving the central 70% clear.

## js/capitals.js  (large space objects)
`export function buildCapital(type)` for 'dreadnought','frigate','carrier','station','relay','wreck' ->
`{ fore:Group, aft:Group, boxes:[local colliders], subs:[{kind:'turret'|'gen'|'core'|'dish', name, p:[x,y,z], r, hull}], dock: null | {mouth:[x,y,z], pads:[[x,y,z]...], floorY, nodes:[[x,z],...], spots:{name:[x,y,z,yaw]}, out:[0,0,1], bounds:{x0,y0,z0,x1,y1,z1}}, length, r }`
Origin at centre; hulls axis-aligned; fore+aft together form the ship (they drift apart when it blows up). Use mats.hull for lit mesh. subs' visuals are part of the kit (housing), engine renders glow/health itself.
- `station` also has slow decorations: put anything rotating in `spin:Group` (rotates about local Y).
- Walkable interiors: a dock module slung BELOW the hull with nothing else intersecting it. Local layout: bay x±45, z -35..35, clear height 26, open at +Z (mouth, at z=+35 plane); corridor from back wall z -35..-75, x±4, height 6; room z -75..-115, x±22, height 14. Walls/floors/ceilings 2-3 m thick, all boxes both visible and in `boxes`. Doorways 6 wide 5 high. Crates, consoles, light strips, wall ribs; keep the lane from pads to corridor clear. Player pads near [0,floorY,10],[-24,..,5],[24,..,5]. `mouth` is centre of the opening. spots for dreadnought: reactor (room centre, big glowing core on a plinth, leave 3 m walkway around), guard1..guard10; carrier: varro, deke, quartermaster, brief; station: hob, trader, bar, contact.
`export function asteroidGeos()` -> 3 lumpy BufferGeometry radius ~1 with vertex colors. `export function buildSatellite()`-> not needed (relay is a capital).

## js/districts.js  (walkable platforms in the city)
`export const DISTRICTS = [{id,name,cx,cz,y,blurb}]` - platform centre world = ((cx+.5)*320, y, (cz+.5)*320).
`export function buildDistrict(def)` -> `{ group:THREE.Group (already positioned at platform centre), boxes:[WORLD colliders], pads:[{x,y,z}] (world, y=surface), nodes:[[x,y,z],...] (world, walk graph points), npcs:[{id,x,y,z,yaw,role}] (world), spots:{name:{x,y,z}}, lamps:[[x,y,z,color],...] (<=14), parked:[{type:'skycar'|'wasp',x,y,z,yaw}], folk:number }`

## js/people.js  (rigs)
`export function makePerson(look)` -> THREE.Group with `userData.j` = {hips,torso,head,armL,armR,foreL,foreR,legL,legR,shinL,shinR,gun} pivots. look = {species:'human'|'horned'|'crested'|'finned'|'automaton', skin, hair, hairStyle, coat, coat2, trousers, armor:0|1|2, pack:bool, gun:bool, hero:bool, trooper:bool, robe:bool, height}
`export function animatePerson(g, s, dt)` s={speed (m/s), air:bool, aim:0..1, pitch, talk:bool, sit:bool, dead:0..1, ride:bool} smooth procedural walk/run/idle/aim/jump/talk; stores own state in userData.
`export function crowdParts()` -> {torso, robe, head:{human,horned,crested,finned,automaton}, arm, leg} BufferGeometries for InstancedMesh with vertex colors; torso/arm/leg near-white so instance colour tints; arm/leg pivot at y=0 hanging down (arm 0.62 long, leg 0.85 long); torso origin at hips (hips are 0.87 above feet), head origin at neck base (0.62 above hips).
`export const LOOKS = {npcId: look}` for all named characters and `hero`, `trooper`, `officer`, `rebel`, `thug`.

## js/audio.js
`export const audio = { init() (call from user gesture; safe repeatedly), setVolume(0..1), sfx(name, {vol,pitch,pan}), engine(on, throttle0to1, kind 'ship'|'car'|'bike'), ambience('city'|'space'|'interior'|'off'), music('calm'|'combat'|'title'|'off') }` All methods are safe no-ops before init.
sfx: blaster, laser, domlaser, missile, explode, bigexplode, hit, shield, hurt, step, jump, land, pack, ui, uiopen, buy, deny, lock, skip, dock, radio, heat, win, ring, empty, dice, pickup.

## js/lines.js  (pure data)
`export const NAMES={human:[...],horned:[...],crested:[...],finned:[...],automaton:[...]}`, `JOBS=[...]`, `LINES={any:[],human:[],horned:[],crested:[],finned:[],automaton:[],halden:[],glass:[],court:[],canopy:[],sump:[],dock:[],joined:[],won:[],scared:[],heat:[]}`, `RUMOURS=[...]`, `RADIO={ally:[],dominion:[],pirate:[],traffic:[],kill:[],hurt:[]}`.

## js/ui.js + index.html + css/style.css
`export const ui = { init(), hud(state) (called every frame), choose({name, sub, text, opts:[{t, note, f, off}], onClose, wide}) , close(), isOpen(), toast(text, kind), radio(who, text), banner(title, sub), prompt(text|null), damage(dirRadians|null), title({canContinue,onNew,onContinue}), pause({onResume,onSettings...}), settings(), credits(), dead({text,onOk}), fade(on:bool,seconds)->Promise, map({places,onWaypoint,onTravel,...}) }`

## Engine services (provided by js/engine modules, on G.api; for missions.js)
G.api.spawnShips(type, faction, n, posVec3, {spread, target, name, level}) -> [ent]; ent={pos:Vector3, alive, hull, shield, faction:'dominion'|'kindling'|'pirate'|'civil', name, kind:'ship'|'sub'|'troop', type}
G.api.spawnTroops(look:'trooper'|'officer'|'thug'|'rebel', faction, [{x,y,z}...], {alert:true}) -> [ent]
G.api.removeEnts(list); G.api.ringSet([Vector3...]) -> {next:index, done:bool, remove()} ; G.api.addHeat(n); G.api.clearHeat(); G.api.place(id) ; G.api.npcPos(id)->Vector3|null ; G.api.interact({zone,pos,label,r,f}) -> handle with remove(); G.api.capital(id) -> {id, subs:[ent], pos, alive, shielded, setShield(bool), destroy()} ; G.api.playerPos()->Vector3 (vehicle or foot); G.api.onFoot(); G.api.save(); G.api.setShip(type); G.api.radio(who,text); G.api.unlockCapital(id)
City ids (original five): halden, glass, court, canopy, sump. Also in `DISTRICTS`: anchorage, hollow, foundry, pier, collegium, ward, keelside; `journal.js` lists every place, including silt, deeps, sumpward, cross and stillwater. Space ids: cinder (Cinder Dock station), patience (Kindling carrier Long Patience), meridian (Dominion dreadnought Iron Meridian), vigil & censure (Dominion frigates), relay1..3, belt (Karrow Belt asteroids), sorrow (wreck Old Sorrow).

Kharuun: use registered `ascend(planet)` and `descend(planet)` through normal travel (zone ids `city`, `space`, `kharuun`; place id `ashwater`). `toSpace()` resolves the active surface.

## Items, merchants and trade
One registry, one pathway: nothing else changes credits or possessions when something changes hands.

- **Item** (`rpg.js def(id)`): `{id, name, desc, kind, sub, rarity 0..4, value, stack, req, tags}`; kinds are `gear` (slot, fx), `use` (fx), `part`, `material` and `trade` (ride in the ship's hold), `valuable`, `quest` (never sold or dropped), `module` (`mod`), `cosmetic` (`look`). New content is data in `js/catalog.js`; `fx` keys must be ones `stat(key, base)` reads.
- **Merchant** (`merchants.js registerMerchant`): `{id, who, name, spec, place, zone, faction, rep:[faction, n], mul .95..1.4, buys:[kinds or tags], purse, stock:[[itemId, qty, {rep|flag|freed}?]], goods, services, shop, hidden, stall}`. `goods: true` also trades the commodities of `economy.js`. An id starting `s_` has a street stall from `storefronts.js`.
- **Pathway** (`commerce.js`): `listing(mid)`, `buy(mid, key, n)`, `offers(mid)`, `sell(mid, ref, n)`, `buybacks(mid)`, `buyback(mid, i)`, `transfer(from, to, ref, n)` between `pack`, `stash` and `locker`, `discard`, `split`, `earn`, `spend`, `grant(reward, onceKey)`. Writes return `{ok, why?}` and are all or nothing; none saves, the caller does. Stock renews every `RESTOCK` seconds of play. Listing and offer rows expose read-only `max` (feasible quantity under current stock, carrying space, funds and purse; zero when blocked). Transactions revalidate at purchase/sale; commodity prices remain dynamic.
- **Saved** as optional fields of format 2: `flags.merch`, `flags.locker`, `flags.looks`, `flags.granted`, and `flags.ext` (what an older build would otherwise drop).
- A future world adds items, merchants (`registerMerchant`), goods and markets (`economy.js registerGood`, `registerMarket`).


## Planetary registration

Main uses `registerPlanet(planet)` in `js/universe.js`. Each entry has a unique surface `zone`, an `id` and `name`, and an `orbit` zone. `center` and `entryRadius` define the physical descent boundary. `top` defines the launch altitude. `point`, `skipRadius`, optional `heading`, and `body` supply the map and skip-drive data. A map point can differ from the physical centre.

- `surfaceFor(zone)` resolves a surface. `destinationsFrom(orbit)` lists the destinations registered for that orbit. `descentTarget(orbit, pos)` resolves a physical boundary in that orbit.
- `arrive` and `depart` receive `{ v, e, changeZone, banner }`. Content sets the ship position and orientation, switches zone through `changeZone`, and supplies its arrival banner. Shared code completes the transition and reparents the vehicle.
- Optional `celestial: { position, radius, air, dusk, glow, paint }` puts the planet in other orbits' skies; an orbit zone's coordinates are the system coordinates `position` uses. See [the shared sky](docs/FLEET_ORBIT.md#shared-sky).
- Optional hooks include `load`, `unload`, `regions`, `campaign`, `relight` and `fence`. A surface can expose `terrain(x, z)` for static hangar placement before active collision is mounted. Kharuun uses them for the local scene, settlements and campaign. The optional `launchClamp` preserves Veyra’s pre-ascent altitude.
- `registerOrbit({ zone, name, ...hooks })` registers an orbital environment. `init` builds persistent content at boot. `load` and `unload` acquire and release zone resources on crossings. `refresh` also runs on same-zone respawns. `update`, `ambient` and `chart` supply local updates, traffic and map data. Chart destinations may supply an `arrival` position for the skip drive, such as a terminal approach. The existing Veyra orbit keeps its `space` key and re-arms capital vessels through `refresh`.
- `localCampaignFor(zone)` resolves the local campaign, if any. Its update and presentation hooks take over from the main campaign while the zone is active. Existing campaign state remains under its original format 2 keys.
- `zoneRoot(zone)` provides a scene group. `addProvider` and `setFloor` return cleanup callbacks for zone-scoped collision and terrain. Kharuun tears both registrations down with its surface scene. Kharuun now has a registered orbit; further local worlds register independent callbacks. The shared vehicle ownership foundation is described below.

## Universe modularity (owner, 2026-12-26)
A standing rule for all future work (`docs/ROADMAP_AMENDMENT_2026-12-26.md`, section 7; the milestone that applies it is in `ROADMAP.md`, "Extensible universe architecture").

- Shared gameplay systems stay separate from planet content. Five planets (Veyra, Kharuun, Elyndra, Chandra and Habes) are the starting scope, not a limit, under the [five-world amendment](docs/ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md): adding a planet, moon or station should mostly mean new content modules, configuration, registrations and assets, not edits across shared systems.
- The shared code is to support, step by step: planet and destination registration, regions and settlements, orbital environments, interplanetary travel, independent campaigns and cross-campaign dependencies, local and interplanetary factions, NPCs, species and companions, vehicles and ships, commerce and regional economies, missions, encounters and activities, planet-specific assets and environment, persistent player and world state.
- Prefer registries, factories, shared services, configurable data and explicit interfaces (as `registerMerchant`, `registerGood`, `registerMarket` and `setFloor` already are) over copied implementations or new `if (zone === 'kharuun')` style branches. Do not add a new hardcoded planet branch to a shared system where a registration would do.
- New planet-specific saved state goes under its own key (`G.flags.kharuun` is the pattern), optional, so format 2 saves without it still load.
- No speculative engine rewrite or general framework: each architectural change must answer a demonstrated project need, keep old saves, the campaign, phone and desktop play and the budgets.

### Five-world integration rules (owner-approved scope, consequence schema proposed)

- Preserve format-2 old saves, existing Veyra `veyraCampaign`, `ug`, `arc.valech`, Kharuun flags and shared roster/commerce/relationship keys. New records are optional, planet-scoped, independently validated and bounded. Never infer a completed campaign from an absent or invalid saved record, and never use the Zenith sandbox as campaign state. No new save version or duplicate RPG/vehicle engine is approved.
- Independent campaigns cannot require another planet’s main story, Hush progression, affiliation or owned property. Each registered destination offers a normal public route, safe local recovery, neutral basic services, and proper scope of map/collision/asset lifecycle. Check unique stable identifiers, entry radii/anchor approaches and cross-zone save/return.
- Local factions should keep local scopes until actual membership registration needs justify shared extension; four global factions, rank contracts and mutual exclusions are preserved. Local government approval is not personal membership. Do not silently apply Veyra political effects to offworld civilians.
- [Convergence consequence matrix](docs/GALACTIC_CAMPAIGNS.md#cross-campaign-consequence-matrix) is a design-only contract. Future pure read-only local adapters validate committed facts and permission; crossworld summaries do not mutate the source flags, expose protected knowledge, duplicate inventory/ownership, or revoke normal travel. Proposed optional `flags.convergence` is not a currently implemented schema. Implementation and release still gated by roadmap and owner scope.

### Permanent Zenith gameplay integration hub

Zenith remains one registered civil facility, `space/zenith`, with five named local deck districts and the existing Spindle transit. `js/zenith-hub.js` owns local points, adjacent lift pairs, geometry, desk actions and the coverage registry. Each row has a stable mechanic ID, source file(s), district, live/fixture/external status, prerequisites and verification reference. The Grand Concourse provides reusable desk slots and the index for future systems.

Every production gameplay PR must review this registry and either connect the mechanic using its existing shared API, exercise it with isolated explicit state where that API supports it, or document the native location/canon/reward reason it cannot safely run at Zenith. A fixture must never change live flags, save, money, XP, companion state or mission completion. Local station lift routes use real adjacent registered endpoints and guard against stale/off-level callbacks; all levels recover through the existing station spawn and Format-2 state, not a second orbital facility. No speculative engine or new save version.

### Registered ground vehicle foundation (partial)

`js/ground.js` registers models by surface zone and type: `registerGround(zone, id, {spec, build, support, continuous?, maxRise?, maxDrop?, animate?})`. A spec includes the current Dustrunner's radius, footprint, rest height, camera/seat, throttle, boost and turn numbers, and explicitly has `space: false`. A model builder returns its group (and optional inner/wheel references). Support returns a finite terrain height or no support at `(x, z, ceiling)`. Bounded surfaces must specify full body height and finite rise/drop limits; the controller samples the centre and footprint and refuses unsupported motion. Continuous Kharuun terrain keeps its existing separate basin fence and wheel motion. The shared factory `makeGround(id, zone, pos, yaw)` uses the registered model, zone root and parked collision provider. Generic boarding routes it to `drive`, not `fly`; ship fitting excludes it.

The format 2 `flags.kharuun.rover` ownership remains readable. `js/vehicle-state.js` uses optional `flags[planetId].ground[vehicleId] = {type, park?: {pos:[x,y,z], yaw}}`; valid parked coordinates and ownership are cleaned independently and the legacy Dustrunner migrates idempotently. `makeOwnedGround` binds one live instance to its owner record; voluntary dismount records a safe pose, validated again on restore, and `recallOwnedGround` recovers it only at a clear local bay. The shared roster reads existing `owned` ships, garage aircars and planetary ground records without duplicating ship/aircar state. The actual road/map/transit connections, dealership expansion, approved corridor geometry and hardware budgets remain gated; this is not road or prototype acceptance.

### Registered orbital facility and fleet offer foundation (partial)

`planetTransit(from, planet, direction)` resolves registered routes only; `findPlace(places, id, zone)` prefers the active zone and otherwise accepts a unique destination. Orbit content may provide `capitals()`, `landmarks()` and `dockPolicy(place,state)`; `js/orbit-facilities.js` supplies scoped lookup, model-derived docks/chart data and radar presentation. `js/access.js` supplies a pure optional faction/story policy. A hull may add `sale: {facilities: ["zone/place"], access: {faction,minRank,minStanding,minStory}}`; `shipOffer` and `buyHull` in `js/fleet.js` share eligibility and existing fitting/ownership data. Ungated public facilities and hulls stay available. See [FLEET_ORBIT.md](docs/FLEET_ORBIT.md) for the partial specification and gated next slice.

Format 2 adds optional `lastZone` beside the existing `last` place ID for recovery. Normal arrival, planetary recovery and spawn update both. `savedPlace` resolves an explicitly scoped place strictly; legacy unique IDs still work and missing/ambiguous recovery destinations fall back to Halden rather than another world’s matching ID. Invalid optional scopes are dropped by the save parser.

### Unmounted road construction foundation

`js/road.js` supplies `roadPlan(points,{halfWidth,maxStep,maxGrade,miterLimit})`, indexed deck mesh buffers and single-owner render batches, `roadCells` broadphase, exact `makeRoadSupport(plan)` height queries capped by an optional ceiling, and nonmutating `portalPieces` jamb/lintel boxes. `js/footings-road-plan.js` is the surveyed proposal only; it mounts no geometry and must not be treated as owner approval. Registered vehicle model builders may return an idempotent `dispose()` owning only their private model resources; removal invokes it once and never disposes shared mesh/material caches. Aircraft recovery leaves content-managed ground vehicles intact.

## Urban densification (owner, 2026-12-27)

Phase I additions are planet-specific Veyra data using existing city/transport/world interfaces. Shared geometry is the authority for rendered decks, walk/drive support, collision, map paths and access. Separate seeded detail streams; reuse streamed render batches, compact materials and bounded disposable resources; no change to unrelated collision or seeded layout. District relocation is allowed only with explicit dependency audit (mission spots, pads, NPCs, route graph, spawn/recovery and old-format save coordinates); stable identifiers and format 2 are retained. Existing facilities and sight lines are protected. Preserve altitude/class identities and original IP. Active requirements: [Urban Densification](docs/URBAN_DENSIFICATION.md).

### Zenith station extension

A registered dock place may supply a facility-specific `flightPath(vehicle, place, departing)` returning world-space vector waypoints. Absent the hook, the shared dock/launch controller is unchanged. Zenith uses it to clear the existing Spindle canopies without moving its registered mouth or pads. Station shops use the shared merchant registry; optional `recipes` entries name existing crafting IDs and require the craft service. Sandbox fixture flags are passed explicitly to data/rule adapters; never swap the live campaign state, save slot, economy or progression to run a test. See [Zenith activity and acceptance](docs/ZENITH_EXCHANGE.md).

### Optional landing restrictions

A registered surface may define `landable(x,z,height)`; returning false denies voluntary aircraft landing through the shared controller. Other worlds retain prior behavior. This permits ocean worlds to distinguish an actual dry landing surface from underlying seabed collision.

A shared orbital operation can opt into `peaceful: true`: arrival near the authored recovery site advances its secure stage without creating interceptors. Its slow-flight recovery and docked, reward-once turn-in still use the normal scoped ledger. Omitted or false preserves the existing encounter behavior.

## Optional mission cinematic presentation

G.api.cinematic.register/play/seen/cancel accepts bounded, declarative namespaced local-zone cues. See [cinematic contract](docs/CAMPAIGN_CINEMATICS.md). Presentation can never be a chapter/quest/ending gate or reward path; commit gameplay checkpoints before the optional offer. Freeze current simulation and use a separate bounded live camera or unchanged viewpoint; no alternate worlds, assets or render target. The optional flags.cinematicSeen Format-2 array is bounded and sanitized independently, never mission state. Historical playable prologue remains distinct.
