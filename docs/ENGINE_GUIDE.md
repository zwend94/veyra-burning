# Engine guide — selective reference

The lead rules are in [CLAUDE.md](../CLAUDE.md), interface shapes in [CONTRACT.md](../CONTRACT.md). Read only the section relevant to your task. Details below are from the established guide; actual source is authoritative if any example is outdated.

## Commands

Select commands by the [authoritative risk-based policy](BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy); this is a command reference, not a required full replay for routine changes.

```bash
# Serve (modules do not load from file://), then open http://localhost:8000
python3 -m http.server 8000

# Syntax check every module; prints nothing when clean
for f in js/*.js; do node --check --input-type=module < "$f" || echo "FAIL $f"; done

# Select affected checks on a snapshot, compared with tests/baseline.json
node tools/ci-plan.cjs BASE HEAD                # exact-tree risk/Node/browser plan
node tests/suite.cjs --tier=1 node-rover --json  # syntax and selected Node jobs
node tests/suite.cjs --tier=2 primary-fire      # selected browser jobs
node tests/suite.cjs --tier=3                   # comprehensive/major release, compare with baseline
node tests/infra.cjs            # the suite's own machinery against hung, killed, flaky and malformed fixtures; no browser; add --e2e for the real suite on a copy

# Playtests (need `playwright` with Chromium; each takes up to about a minute, prints ok/FAIL, exits 1 on failure)
node tests/cantina.cjs          # one test: mission 1's fight
node tests/opening.cjs          # talk to Odessa, board, fly the rings, land at the Canopy
node tests/flight.cjs           # handling numbers, then a 4v1 dogfight
node tests/campaign.cjs 6       # play a whole mission (1-8) through input only; per-objective times and deaths
node tests/gfx.cjs sunset       # fixed scenes by name: screenshots plus brightness, contrast, draw calls
node tests/enemies.cjs          # shield trooper, marksman and gun drone behaviour
node tests/weapons.cjs          # keys 1-3 and Q, and what each gun fires
node tests/shop.cjs             # buy, wear, sell, stow, reload and compare two districts, by input; `touch` for a phone screen
node tests/quality.cjs          # all three graphics settings draw without shader errors
node tests/moves.cjs            # dash, barrel roll, close-flying boost, hiding from patrols
node tests/nolock.cjs           # mouse look when pointer lock is refused
node tests/onboarding.cjs      # walk, look, talk, board, Continue and Settings; also phone and phone-wide
node tests/opening-choice.cjs torn    # Marsh through Continue from the landing checkpoint; also signed
node tests/orbitrespawn.cjs    # capital subsystems through repeated orbital respawn, checkpoint fixture
node tests/live.cjs desktop     # the game on its own frame loop in real time: loop, clock, input, pictures, pause; also phone; VB_LIVE_FAULT=noloop|noinput|norender|pageerror must fail
node tests/story.cjs 0 3        # chapters 0-2 by shortcut; also 3 5, 5 7, 6 9 (run segments in parallel)
node tests/hush.cjs 1           # a Hush quest (1 or 2) through input
node tests/budget.cjs phone     # draw calls, triangles, GPU objects and heap against ceilings; also desktop
node tools/heap-probe.cjs         # memory at Sevenbridge, raw and after a forced collection; --buffers lists dropped arrays by source
# Also: deadweight, deeps, trade, duel, photo, opentouch (touch opening by size), quests <heist|rescue|investigation|escort|rivalry>
# One per system: blade, hushpowers, loose, liberation, checks, talk, finds, economy, encounters, hijack, npc, map, saves, character
# Registered travel boundaries and lifecycle: node tests/planet-travel.cjs
# Without a browser: node tests/{fleet,hangar,items,catalog,commerce,saves,econ,contracts,cards,deeplevels,interiors,liftmarks,factions,relations,orbital,mapdata,onboarding,rover}.mjs
# Job logic without a browser (page and engine stubbed, not playtests): node tests/jobflight.mjs (fights are not won by leaving), node tests/jobplay.mjs (faction, tier and arc jobs, every approach and ending)
# QA_REPORT.md records test results and verification gaps.
```

Do not use `node --check js/foo.js`: with no package.json it exits 0 even on broken modules.

There is no linter. The tests drive the real game through `window.VB`, the debug handle set at the end of `js/main.js` (`G`, `P`, `step(dt)`, `draw()`, `missions`, `spawnAt(placeId)`, `enter(vehicle)`, `ui`, ...). `tests/lib.cjs` serves the project itself and stops the live frame loop (`open({ live: true })` keeps it, for `tests/live.cjs`), and fails any process whose page raised an uncaught error; `tests/bot.js` is an in-page player that acts only through DOM input events. Screenshots go to `tests/shots/`. `tests/pilot.js` builds on it to walk, travel, fly, dock and fight its way through missions. Three browsers at once is safe; four ran out of memory. The suite (`tests/runner.cjs`) bounds every job, reruns a failed job once to show whether it is intermittent and reports a pass on the retry as FLAKY, which fails the suite; time, death and stuck regressions fail too. Every attempt's log is in `tests/shots/logs/`. The suite tests a snapshot, but a test run on its own serves the working tree, so do not edit `js/` while one is running. Fights are random; rerun a combat failure once to diagnose, but a retry pass remains FLAKY/non-passing.

Traps when writing more of these, each of which has produced a wrong conclusion before:

- To judge gameplay, drive it with input events only (`story.cjs` does not). Teleporting and calling `ent.hit(9999)` completed the whole story while mission 1's troopers never attacked.
- With the pointer locked, `page.mouse.move` yields movement that cancels to zero. Dispatch `MouseEvent('mousemove', { movementX, movementY })` on `window` instead.
- A long synchronous loop inside one `evaluate` never lets promises settle, so pointer lock, `ui.fade` and the city/space crossing do not finish. Yield with `setTimeout` between steps.
- `waitForFunction` polls on `requestAnimationFrame` by default, which the harness disables. Pass `polling`.
- `VB.G.frozen = true` also turns input off.
- A dialogue pages its text before showing options: click `button.next` until `button.opt` appears. Menus and dialogues ignore input for their first 180 ms.
- `campaign.cjs` numbers missions 1-8 as players see them; `G.story` and `story.cjs` count from 0.
- A rendering change that looks right at quality 2 can be broken at 1 (it once drew a black screen, hidden by MSAA). Run `quality.cjs`.

## Architecture

**Layers.** `core.js` is the kernel: the global state object `G`, maths, the seeded `rng`, the `Kit` mesh builder and shared materials. Content modules (`ships`, `capitals`, `districts`, `people`, `lines`, `audio`) build things and know nothing about the running game. Engine modules (`world`, `city`, `space`, `weather`, `post`, `fx`, `combat`, `crowd`, `input`, `player`) run it. `missions.js` reaches the engine only through `G.api`, which `main.js` assembles along with boot, zones, saving, the map, the HUD feed and the frame loop. Keep new story or job code behind `G.api` rather than importing engine modules (`journey.js`, `trials.js`, `deadweight.js` and `silencer.js` already import `world.js`, `fx.js` or `city.js`; do not copy that).

**State.** `G.zone` is a registered surface or orbit ID (Veyra uses `city` and `space`); `G.mode` is `title`, `foot`, `fly`, `drive` (Kharuun's ground vehicle) or `auto` (scripted docking or landing). `P` in `player.js` (also `G.player`) is the player. An open dialog keeps the world running with input zeroed and the player invulnerable (`G.safe`); pause and map stop `step` altogether (`G.frozen`).

**Zones and planetary travel.** Registered surfaces and orbits have separate coordinates and roots in `world.js`. Veyra, Kharuun, Elyndra, Chandra and Habes register via their content modules and `universe.js`; main assembles lifecycle and transitions. The flight controller reads the registered altitude and descent bounds. The orbital chart uses the registered skip destination and optional arrival heading. `main.js` runs the transition callbacks, clears departing entities, switches root visibility and calls surface lifecycle hooks. The city still streams in 320 m chunks and its hand-built districts sit on that grid. A zone can defer its code with `registerZoneRuntime`, and orbital hulls exist only while their orbit needs them. Reach a zone through `VB.spawnAt` or the zone session, which waits for that code; a test that calls `load()` itself must first `await prepareZone(zone)`. The [architecture handoff](HANDOFF_ASSET_ARCHITECTURE.md#contracts) lists the contracts. The [interface contract](../CONTRACT.md#planetary-registration) describes the registration. Remaining work is in [HANDOFF.md](../HANDOFF.md).

**Shared sky.** `celestial.js` (pure; `node tests/celestial.mjs`) reads each planet's `celestial` entry and `celestial-view.js` draws the other worlds in every orbit; `STAR` is the one sun there. Add a world by registration (`docs/FLEET_ORBIT.md`, "Shared sky").

**Collision.** Everything solid is an axis-aligned box returned by a per-zone provider registered with `addProvider`; `solid`, `raycast`, `groundAt`, `moveBody` and `pushOut` all query those. `solid()` returns one of six pooled arrays that later calls reuse: read it at once, never keep it. A mesh without a box is walk-through. Traffic is instanced and is not in the providers: ships test it through `carAt` in `city.js`.

**Ambient motion.** `ambient-motion.js` draws the rows in `ambient-sites.js`, one mesh per site, animated in the vertex shader and dropped beyond the site's range. Mount with `mountAmbient(site, {parent})`; the caller owns disposal and registers any returned `boxes` with its collision provider. A `lazy` site (no collision) builds its geometry only when a camera first comes within range.

**City civilian and passenger services.** `civilian-routines.js` owns local pedestrian agendas; `halden-work.js` adds fixed crowd stations and their shared instanced props. `vehicle-berths.js` owns Halden's timed taxi/freight presentation, clear curb interaction points and the taxi's selected-destination passenger state. The Concord Line ride state stays in `metro.js`. Passenger movement uses the existing `ui.choose`, `commerce.spend`, `placeAtPoint`, recovery fields and save APIs; it does not promote NPC traffic or create a second vehicle framework.

**Dock interiors.** `orbit-interiors.js` furnishes the shared hull room per station ([fleet and orbit](FLEET_ORBIT.md#station-interiors)). Three things to know before adding to any dock: there are only three live point lights, so an extra lamp can take one from somewhere the player already is; a solid box 0.55 m high or less is stepped over, so test solidity against something taller; and the tender hull has a bench between the centre lane and its left side bay.

**Capital ships and fleets.** Six modules, each with one job: `capital-frame.js` (deck coordinates to world and back), `capital-viewport.js` (live windows), `capital-battle.js` (vessels and guns), `capital-wings.js` (fighters), `fleet-tactics.js` (formations, orders, AI commanders) and `capital-command.js` (saved rules and prices, no engine imports). Only `fleet-command.js` joins them; `fleet-panel.js`, `fleet-orders.js` and `fleet-yard.js` are its screens. The live fleet is `G.armada`; `G.fleet` is the garage save field. Code that needs a true position aboard a moving ship must use `deck.world(f)` or `deck.toWorld(v)`. Orbits and actions are data in `fleet-theatres.js`. [Rules](CAPITAL_SHIPS.md#fleet-command).

**Entities.** `G.ents` mixes `ship`, `troop` and `sub` (capital ship parts) entries, all with `hit(dmg, owner)`. `hostile(a, b)` in `combat.js` decides who fights. The Dominion attacks the player only if the entity is `angry`, `G.heat > 0`, or in space once `G.joined`. Mission troops are made angry by `bag().troops`; `bag().ships` does not do this, so Dominion ships spawned by a mission in the city stay passive until provoked. `clearHeat()` clears patrol aggression and leaves mission troops at their scripted hostility.

**Ground enemies.** `spawnTroops(look, ...)` in `combat.js` takes one look or a list that it cycles through. `bulwark` (front shield, uses the `dir` passed to `hit`), `marksman` (aimed shot after a sight line) and `wisp` (flying drone with its own `wispAI`) behave differently from ordinary troopers.

**Guns on foot.** `WEAPONS` in `player.js`; all three share `P.energy` as heat. Q is `missile` in flight and weapon swap on foot.

**Detail that must not move things.** Facade detail in `city.js` and street life in `districts.js` draw from their own `rng` streams. Keep it that way: an extra call to the layout's stream moves every later building or prop.

**Missions.** A story chapter or job is a list of steps made by the factories in `missions.js` (`talk`, `goTo`, `board`, `kill`, `interact`, `escape`, `loseHeat`, `stages`). Each step owns a `bag()` that removes whatever it spawned when it ends. On failure or death the story rewinds to the nearest earlier step with `cp: true`, as do board jobs on death (not street one-offs, the pit or warrants); a running job is saved as `job` (kind, seed, checkpoint and optional independent bonus eligibility) and the calling's checkpoint as `hstep`; `hot: true` suppresses random world events. Saves (format 2, three slots) hold the chapter and its last checkpoint step: `snapshot` in `js/main.js` says what goes in, `js/saves.js` reads, checks, backs up and restores. Stay on format 2 and add optional fields only, since builds in use refuse other numbers. A page reload in a test saves first. `G.api.spot(name)` searches a fixed list of places in `main.js` (not glass, canopy, collegium, ward or keelside): add a new place there if a mission needs its spots.

**Jobs.** One runs at a time: `{ title, reward, desc, steps(), bonus?, win?, keep?, begin?, drop? }`, to which `makeJob` adds `kind`, `seed` and `at`. Job modules are `createX(helpers)` factories returning `jobs`, `deeds` and usually `npc`, which `missions.js` merges. Restarting a step runs its `end()` and `start()` but not `steps()`: `s.d` is reset, while variables closed over in `steps()` survive a death and are lost on reload. `sub`, `onTalk` and a `marker` passed to `step()` receive the step.

**Rewards.** Chapters (`finishStory`), jobs (`endJob`) and calling chapters (`hush`) pay credits, add XP, `bump` journal statistics and call `lootJob(kind)`; alignment and standing come from `JOB_DEEDS[kind]` or `CHAPTER_STANDING`. A kind with no `JOBLOOT` or `JOBFINDS` row in `rpg.js` leaves no materials or pack item. Contracts count the journal statistics, so new activity counts toward them only if it `bump`s them.

**What a save holds.** `snapshot` in `js/main.js` writes it. `begin` copies the `FIELDS` list back into `G` and applies `step`, `job`, `hstep`, `heat` and `t`; `rpgx` (role-playing and journal) goes through `rpgui.js`. `G.flags` is saved whole, so new persistent state belongs there; a flag holding a table is listed in `TABLES` in `js/saves.js`, and `upgrade` there cleans optional fields.

**District looks.** `looks.js` holds per-district art settings and `urban.js` the shared parts that read them; `district-facades.js` and `district-works.js` build near-only architecture, `wall-fittings.js` copies free building parts onto it, and `city.js` streams it (`docs/URBAN_KIT.md`). Visual only: no colliders, nodes or layout random numbers.

**Smaller modules.** `activities.js` joins `arena.js` (the breakers' pit, `G.flags.arena`) and `bounties.js` (warrants, `G.flags.bounty`). `cards.js` is the card game, `trials.js` the time trials, `safehouse.js` the bought rooms and stash (`G.flags.homes`), `garage.js` kept cars (`G.flags.garage`), `silencer.js` the adept-hunter that `combat.js` sends at wanted level 5, and `gpu.js` frees GPU memory of off-screen meshes for `weather.js`. It tells what is uploaded by the renderer's own `dispose` listener (`_listeners` in three.js r170), so check `node-gpu-sweep` when upgrading three.js.

**Damage to the player.** Everything goes through `P.hit(dmg, own, dir)`. Shots pass the shooter as `own` and miss while `P.dodge > 0` (barrel roll, dash); crashes pass `null`, so dodging does not stop them.

**Walk graph.** District and dock `nodes` are linked where straight lines are clear (`linkNodes`, then `prunePaths`). Crowds wander on it, and troopers without line of sight path over it.

**Input.** `input.js` merges keyboard, mouse, gamepad and touch into actions. `down(action)` is held state; `hit(action)` consumes a press, so a second caller in the same frame sees nothing. Pointer lock can be refused in an embedded page, so mouse look must keep working without it.

**Heat.** Patrols hunt by sight (`heatTick` in `combat.js`). `G.hidden` is set after 2.5 s unseen; hunters then search `G.hunt`, the last seen position, no new waves spawn, and heat fades. Rain shortens their sight.

**Blade, powers and role-playing.** `melee.js` (stillblade) and `powers.js` (the Hush) are locked behind `G.flags.blade` and `G.flags.hush`. `rpg.js` holds experience, skills, gear, alignment, standing and crafting as logic only; `rpgui.js` draws the character screen; `journal.js` holds the codex, statistics and achievements. Read every number a skill or item can change through `stat(key, base)`. A new district needs a codex entry and a place in `DISTRICTS` in `journal.js`, or visiting it gives no experience.

**Things in the districts.** `finds.js` (echoes, lost crates), `loose.js` (crates and wreckage the Hush lifts and throws) and `liberation.js` (Dominion posts) each place their items with their own `rng` beside reachable walk nodes. Posts appear once `G.joined`, are solid, and are kept as bits in `G.flags.posts[place]`; guards are not placed while `missions.hot()`. `checks.js` holds dialogue checks. Encounters are in `encounters.js`.

**Upper air and orbit traffic.** `aloft.js` builds the four sky platforms (city zone, up to 4750 m), `aloftjobs.js` their people and jobs. `orbittraffic.js` draws lanes, the docking queue and the Spindle.

**Fleet and hangar.** `fleet.js` (pure logic) holds `G.fleet` (per owned ship: preset, pattern, colours, a module per slot) and `G.mods` (modules bought). `spec(VEH[type], fitting)` gives an owned vehicle its `D`, so flight code reads guns (`D.gun`), boost time, regen, lock, patch and hold from it; `rpg.js setHoldBonus` follows the active ship. `hangar.js` draws the hangar (terminal beside each place's first pad, or via Odessa and Cassius): switch ships, paint, fit, buy hulls. `inventory.js` holds the pack (48 slots) and items, `invui.js` its screen. Node checks without a browser: `node tests/fleet.mjs`, `node tests/hangar.mjs`, `node tests/items.mjs` (pack and items), `node tests/saves.mjs`.

**Screens.** `sheet.js` is the shell for full-screen pages (hangar, safehouse, cards): `openSheet({ title, tabs, show, onClose })`, buttons with a `data-k` key, keyboard, gamepad and touch navigation.

**Minimap and map.** `radar()` in `js/main.js` fills `S.radar` every third frame and `drawRadar` in `ui.js` draws it: `blips` are `{x, y, kind}` already turned to the view; `rects` are `[minX, minZ, w, d, tier]` in the same units on world axes, turned by the heading when drawn. Footprints are collision boxes near the player (at most 220, tier by height), so anything without a box does not show. The map screen (M) is `js/mapui.js`, opened by `ui.map()` with what `openMap` in `js/main.js` assembles; its data comes from `js/mapdata.js` (pure, `node tests/mapdata.mjs`): height layers (`LAYERS`: upper air, elevated, street, underground, the Footings; one each in orbit and on Kharuun; a room at y 6000 is shown at its street door), each place's decks, buildings and pads from its boxes (`placeGeo`, once per place), the streamed city's towers from `chunk()` (`towers`, a few chunks a call), lifts and stairs from handles that carry `peer` (the other end's front) and `kind` (`connections`), places joined on foot (`walkJoins`), routes over walk graphs and lifts (`plan`), the view maths and label placement, and Kharuun's shaded ground from `khland.js`. It draws only when something changes. A new lift or stair handle needs `peer` and `kind` or the map will not show it. `tests/map.cjs` depends on `.map .places li` (one `<b>` name, an `<em>` distance), `.chart` with `data-marks`, `data-layer`, `data-zoom` and `data-you`, and `aria-pressed` on the filter and level buttons.

**NPC markers.** [npc-map.js](../js/npc-map.js) projects the active zone’s named registry, mounted dialogue handles, settlement keepers and discovered merchant locations. The NPCs filter doubles as the copper person legend. Locate NPCs and destination search can select contacts whose pins overlap at the current zoom. Remote planet charts only have static geography. The main map takes a fresh snapshot when opened. The normal minimap samples the same sources four times per second and shows up to eight contacts within the on-foot range and four metres vertically. Chapter objectives keep their independent markers. Owned capital ships use their existing deck plan and service icons.

A local character can provide `mapNpc: { name, role, location }` on its existing interaction handle. The resolver reads that handle’s current position and zone and the same lifecycle that removes the interaction. An explicit `mapNpc.zone` is for handles that disable input solely to limit rendered crowds. Use it only when the character still exists and has a live position while streamed out. For older authored handles the Talk to or Speak to prompt identifies the contact. Use `mapNpc: false` for an interaction that uses such a prompt without a person. Avoid a district centre fallback when a merchant has no physical keeper location.

**Commerce.** `commerce.js` is the only way credits and possessions change hands; data shapes are in `CONTRACT.md`. `merchants.js` is the registry, `shop.js` the one merchant screen (opened from dialogue through `G.api.shop(merchantId, tab)` or from a stall), `storefronts.js` the street stalls (placed with its own `rng`), `catalog.js` item data. Never add a second shop list or a direct `G.credits -=` for goods. Checks: `node tests/commerce.mjs`, `catalog.mjs`, `items.mjs`; `node tests/shop.cjs` (add `touch`) plays the whole loop.

**Kept side work.** A job with `keep: true` (only `journey.js` so far) is saved in `G.flags.trip`, rewinds to its last `cp` step on death or failure instead of ending, and resumes in `missions.start`. Jobs the board must not offer are named in `offBoard` in `missions.js`.

**The Footings** (`footings.js`, `footlife.js`): the ground level, a walled district at y -899 in the Sump's cell (already cleared of towers), round the foot of the Sump's central pillar, built with the Silt's `builder`. `pl.floor` lifts the -860 fall rescue there and blocks ship calls and taxis; the map shows it on its own level, under the Sump. Five lifts (`initFootLifts`): one from the Sump, two from the Silt, two from the Undercroft. Inside the walls other places are not drawn, to hold the phone draw budget. Walk-through: `node tests/footings.cjs`.

**The Silt** (`silt.js`, `siltlife.js`) is built outside `DISTRICTS`; its city block is cleared by an extra entry in `dset` in `city.js`. Putting it in `DISTRICTS` would shift the skyline around it.

**Touch flight.** `inp.thr` is the slider (0 to 1, null when untouched). `v.hand` is set once the player has chosen a throttle; until then steering eases to cruise.

**Offline.** `sw.js` is network first, except vendored files, which are cache first: raise `VERSION` in it when those change. It is not registered on 127.0.0.1, where the tests serve the game.

**Opening, trade and side quests.** `deadweight.js` is the opening flight (with `hints.js`, control prompts in the player's input style); `coach.js` the tips for a new player on foot (pure; `G.flags.tips`; `main.js tips` feeds it, `coachDid` marks what was done); `economy.js` (pure logic) and `trade.js` are the six markets; `quests.js` holds the five side quests; `contracts.js` the daily and weekly contracts (drawn from the UTC date); `photo.js` photo mode. `crowd.js` also holds routines, witnesses and who is out of doors.

**Deep levels** (`deeplevels.js`, `deeplife.js`): three `under` places along the long drain south of the Undercroft at y -848 (Sumpward Reach, Culvert Cross, Stillwater), joined to the Undercroft by a culvert through a gap in its south wall, with lifts to the Sump, Keelside and Halden. The Halden freight lift stands outside beside Odessa's repair bay; its map endpoint and return arrival use that same position. Two syndicate dens (the Brass Hand, the Gutter Choir), the Listener hall gated on `G.flags.hush` (push, pull and leap puzzle; jetpack off inside), jobs `deepdebt` and `deepflood`. State in `G.flags.deepl`.

**Interiors** (`interiors.js`, `interiorlife.js`): eleven sealed rooms at y 6000 over their districts (three cantinas, two shops, an apartment behind each safehouse door, the Ward garrison), `under` places entered by street doors. While indoors the city's top-level objects are hidden; `indoorLight` (end of `relight`) and `indoorPost` (around `cine.aim` options) remove sun, fog and weather. Clearing the garrison calls `liberation.js takePost('ward', 2)`.

**Kharuun.** `khland.js` supplies terrain, collision height and the playable boundary. `khscene.js` owns scene resources, `khrover.js` describes the Dustrunner, and `khstory.js`, `khact2.js`, `khact3.js` and `khact45.js` own the local acts. `kharuun.js` registers routing, chart, regions and the orbit through the planet package (`planet-package.js`); `kharuun-runtime.js` mounts the scene, acts, rover and collision on first descent; save-facing records are in `kharuun-carry-catalog.js`, `kharuun-green-catalog.js` and `kharuun-catalog.js`; surface leases are declared in `kharuun-asset-catalog.js`. The registered local campaign suspends Veyra mission updates for the active zone. Local progress remains under `G.flags.kharuun`. See [Kharuun’s design](KHARUUN.md) for content and [browser verification](BROWSER_VERIFICATION.md) for applicable checks.

The Undercroft (`deeps.js`, `deepslife.js`) is an `under` place with no pad (`home: 'silt'`), reached by a stair from the Silt; `padAt` in `main.js` falls back to the home place's pad. `finds.js`, `loose.js` and `missions.js` each check `under` to keep street events, finds and loose objects out of such places (deep levels and interiors are `under` places too).

**Improving the game.** Iterate with the jobs that cover the changed gameplay. Follow the risk-based policy; reserve comprehensive tier for consolidated checkpoints and major release verification. When a mission fails, find out whether the pilot or the game is at fault before changing the game; most first failures were the pilot's.

**Rendering.** At Low, Veyra's capital hulls are released while the player is in the city and rebuilt behind the climb's fade, and mounted hulls hold their normals in 8 bits at every tier (`packHeldNormals`; `buildCapital` output is unchanged). `roomLight()` in `js/sky-light.js` gives the rooms in a world's `ROOFED` list warm lamp light that eases in at the door. Passes run scene, `post.js` (contact shading, wet reflections, haze, sun shafts, grade; reads scene depth), bloom, output. The composer starts each frame with a dedicated scene target and a color-only post target. Scene depth and MSAA belong to the scene target. Fullscreen bloom targets carry color only. `weather.js` drives `env.rain` and `env.wet`; set `env.force` to fix the weather. Clock: `env.t` 0 noon, .25 dusk, .5 midnight, .75 dawn. Every tier renders the scene with 4x MSAA. Quality 0 ends in the `post.js` pass, which also tone maps and encodes; it has no bloom, contact shading, shafts or reflections. When frames stay slow, quality 0 first drops that pass and draws straight to the canvas, then lowers resolution; higher tiers lower resolution and then shader detail. The selected world and asset preset are kept. `env.plain` is true while no pass runs, and worlds then add the light it would have lifted. The resolution governor uses sustained pressure and a longer recovery window. Standard materials take ambient light and reflections from `js/sky-light.js`: a zenith, horizon, ground and sun glow evaluated in the shader from values all materials share. `scene.environment` is only the switch that turns three.js's environment code on; it is never sampled. Per-instance values used in shader hashes must be `flat varying` (see `vS` in `city.js`); interpolated ones show up as static on the windows.

`VB.graphicsResources()` reports estimated bytes for visible geometry and textures, shadow targets and post targets. It separately reports renderer counts, frame submissions and the browser's unforced JS heap sample if available. Estimates exclude driver overhead, compression, default framebuffer storage and invisible cached resources. They are not hardware residency. The browser's heap sample is one coarse figure cached for minutes, so it can read the same in every scene; `node tests/render-lifecycle.cjs [phone]` reports the collected heap including typed arrays. `await VB.sampleGraphicsFrame()` reports named pass CPU submissions and elapsed GPU query samples if supported. Run an additional `await VB.sampleGraphicsFrame({ shadowsOnly: true })` to isolate the shadow pass without nested queries. Invalid, disjoint and timed-out GPU results remain unavailable. Use a warmed, fixed camera and summarize repeated samples when comparing revisions. Developers can compare subsystems independently with `VB.configureGraphics({ pixelRatio, shadowSize, localLights, shaderTier, finish })`. Omitted controls use the selected preset. Call it with no arguments to restore the preset. These overrides are session-local.

### Campaign steps (`js/campaign-kit.js`)

`createCampaignKit(H, { fits, settle, chosen, firm })` makes step objects for `missions.js`: travel, meetings, conversations, flights, escorts, fights, holds, duels, races, stillness and recorded decisions. The Convergence and every book of [The Long Lane](GALACTIC_SAGA.md#how-a-book-is-written) use it. Each step carries `verb` and `foot`, which `tests/saga.cjs` reads to play it. Add a new kind of step here, not in a book.

### Signs and fittings

A single `THREE.DoubleSide` plane shows its lettering **mirrored** from behind. Use `signAtlas()` in `sign-atlas.js`: by default two front faces (the back may carry its own text, and arrows are turned round), or `{flip:true}` for one quad that mirrors its texture lookup on back faces. Check every new sign from both sides.

Before placing anything beside or behind a licensed model, measure the model in the running game (raycast or instance bounds). Zenith's booth model reaches forward of its bay's back wall and hid the first set of merchant displays completely; the picture, not the passing tests, showed it.

### Workshop service (`js/workshop.js`)

Shared, import-free customization rules: `defineCatalog(id, rows, {free})`, `normalize(catalog, savedTable)`, `fits(def, {slot, tags})`, `quote` (pure), `purchase` (validates everything, then charges and grants once), `grant` (idempotent reward), `select`. Equipment ownership stays in the inventory; an option's ownership is a `{owned, selected}` table in `G.flags` (list it in `TABLES` in `saves.js`). Stillblade hues are the first consumer (`HUES` in `rpg.js`).

To add a category (armor dye, firearm finish, vehicle livery), do only this: (1) put the catalog rows with the content module, each `{id, name, fits:{slot,tags}, req:{level,flag}, cost:{credits,mats}, ...visual data}`; stable ids, never renumbered; (2) in `rpg.js` or the owning module build `defineCatalog` once and keep the table at `G.flags.<name>`, repaired by `normalize` on every read, as `bladeState` does; (3) sell it through a recipe with `gives.<kind>` and route `craft` through `purchase` (see `tone_*`), grant rewards with `grant`; (4) show owned options with `select` in the Gear tab and read the selection in the renderer (armor: `equipment-appearance.js`; vehicle: the ship builder), never inside the service; (5) add the second-category pattern from `tests/workshop.mjs` for the new catalog. Do not add per-category logic to `workshop.js`.

## Publishing

**Pushing to `main` requests the only production deployment**; deliberate staging/preview branches follow the [bounded deployment policy](CI_CD.md#bounded-vercel-pro-preview-policy-owner-27-dec-2050-cst). Production: https://veyra-burning.vercel.app (static, no build). Run the applicable policy checks and verify the READY alias and Git SHA independently; quotas can leave production behind main. `.vercelignore` keeps the tests and Markdown files off it.

The game is also a private claude.ai artifact, https://claude.ai/artifact/FUZ7USHDabDBttMYi6GhWH, which a push does not update. When an artifact update is explicitly authorized, use that artifact and send only `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `css/`, `js/` and `assets/`, including any new module.
