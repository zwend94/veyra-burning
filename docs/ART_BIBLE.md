# Veyra Burning: art bible

The [independent expansion programme](GALACTIC_EXPANSIONS.md) follows the original visual language established here. Catalogue influences guide thematic design. New worlds and approved asset sources require original silhouettes, materials, signage and local culture with [documented provenance](GALACTIC_EXTERNAL_RESOURCES.md#asset-provenance-and-conversion).

**Status: direction approved by the owner, 24 December 2026.**

What the game should look like and why. How a change is judged and the rules already enforced are in `VISUAL_STANDARDS.md`; the order of the work and the prototype milestones are in `ROADMAP.md`, Phase 6; data shapes and originality rules are in `CONTRACT.md`.

Hex values marked **code** are what `main` uses today (commit `21385ed`). Values marked **new** are proposals.

## 1. Creative identity

**Veyra is a worked city.** Everything has been built, repaired, repainted and built over. It is warm where people live, cold violet where the Dominion holds, and it gets older and darker the further down you go.

Five rules, in order of precedence when they conflict:

1. **Readable first.** The player can tell floor from drop, enemy from bystander and door from wall at a glance, on a phone.
2. **One world, one climb.** From the city floor to orbit is one journey. Colour, haze and density change by degrees.
3. **Use explains shape.** Pipes go somewhere, pads have fuel and markings, stalls have stock. No ornament without a user.
4. **Light tells you who lives here.** Each place has a key light colour and a reason for it. Neon is signage, not garnish.
5. **Ours.** Original silhouettes, names and interfaces only (`CONTRACT.md`).

### References and what to take from them

**Owner direction 2026-12-27:** the overriding thematic lens across the five-world setting is sweeping original space opera: competing civilian and political institutions, layered history and ancient mystery, recurring fallible characters, dramatic orbital silhouettes and lived-in public worlds. The historical reference-grid below records earlier location-specific influences; use them only as secondary visual/mechanical techniques where useful. No identifiable Expanded Universe characters, settings, plot beats, costume/ship designs, dialogue or musical material may be reproduced.

Phase I (step 4) adds continuous vertical neighborhoods: dense usable boulevards, crossings, stepped terraces, retail street edges, and distinct civic/industrial materials. The continuous layered city-scale reference is Coruscant; only principles of density, transit and vertical layering are used. These are references for principles. Nothing recognisable is copied: no characters, vehicles, weapons, buildings, costumes, logos or interface layouts.

| Reference | Governs | Take | Do not take |
|---|---|---|---|
| Cyberpunk 2077 | Streets, undergrounds, interiors, industry, elevated districts, skyline, ground combat, NPC dress | Vertical layering, dense foreground detail, mixed materials, signage as culture, pools of light in dark, clothing that shows trade and class | Its brands, chrome body parts as identity, yellow-on-black interface |
| Star Wars Outlaws (secondary) | Pads, spaceports, sky platforms, traffic, stations, smuggling, civil craft | Lived-in hardware, patched hulls, ground crews, cargo clutter around ships, arrival and departure as events | Any franchise silhouette, prop, costume or sound |
| No Man's Sky | Climb and descent, flight, space, asteroids, capitals, ship customisation, space trade and exploration | Saturated layered sky, huge distant bodies, strong depth, responsive and readable craft, clear landmarks to fly toward | Its ship, creature and terminal designs |

**Influence by altitude** (share of the look, a guide and not a measurement):

| Band | Height, m | Cyberpunk | Outlaws | No Man's Sky |
|---|---|---|---|---|
| Underground | -900 to -430 | 100 | 0 | 0 |
| Ground and mid districts | -430 to 300 | 90 | 10 | 0 |
| Sky platforms | 2050 to 4750 | 50 | 40 | 10 |
| Climb and crossing | 3000 to 5200 | 20 | 30 | 50 |
| Orbit and space | orbit zone | 0 | 25 | 75 |

## 2. Colour

### Shared palette

| Name | Hex | Source | Use |
|---|---|---|---|
| Kindling hull / trim / light | `#b7a58a` `#c4562a` `#ffa53d` | code | Rebels: worn cream, rust, amber |
| Dominion hull / trim / light | `#2b2b35` `#8f8aa0` `#a06bff` | code | Dominion: charcoal, violet |
| Engine | `#59d8ff` | code | Thrust, civil technology |
| Window | `#ffd79a` | code | Occupied rooms |
| Cream, ember, teal | `#e8dcc0` `#e0622d` `#2b6e73` | code | Civil paint, awnings, cloth |
| Steel, rust, dark | `#7d8590` `#8a4a32` `#24262e` | code | Structure |

**Reserved meanings.** Violet `#a06bff` means the Dominion and nothing else in new work. Amber means home, Kindling or a safe interaction. Sick green `#9dff5a` means waste, syndicate and the deep. Red blinking is obstruction lights and damage. Faction colours are not changed without the owner.

**Budget per view (new):** one dominant family, one accent, one signal colour. A sign may break it; a whole street may not.

### Sky and atmosphere (code, `city.js`)

| Sun height | Zenith | Horizon | Low haze | Sunlight |
|---|---|---|---|---|
| Night | `#070b1a` | `#231a30` | `#5a2410` | `#6f86c8` |
| Twilight | `#1c1836` | `#74323a` | `#6b2a12` | `#ff7a48` |
| Golden | `#2f4a68` | `#e08a58` | `#7a3a1c` | `#ffa060` |
| Day | `#3f7f9c` | `#dcc3a0` | `#8a5a38` | `#ffe2b8` |
| High noon | `#3a86a8` | `#cfd2c4` | `#8a6a4c` | `#fff2dc` |

Below the city the fog turns to `#4a2417` and the sun fades out. The warm-horizon, teal-zenith pair is Veyra's signature; keep it.

Elyndra, Habes and Chandra Votive set their own day, dusk and night colours in `createPlanetSky` (`js/planet-sky.js`); Kharuun sets its own in `js/khscene.js`. Fog, fill light and reflections follow those colours.

## 3. Architecture and shape language

| Owner | Shapes | Rules |
|---|---|---|
| Civil Veyra | Stacked boxes with setbacks, awnings, water tanks, ducts, added floors | Three scales on every facade: mass, bay, fitting. No bare wall wider than 12 m at street level |
| Dominion | Tall slabs, repeated fins, hard symmetry, few openings, thin vertical violet slots | Order is the menace; detail is rhythm, not clutter |
| Kindling | Salvaged hulls, lashed panels, tarpaulins, one rust-orange mark | Asymmetric, repaired, portable |
| Wealth (Canopy, Collegium) | Terraces, domes, colonnades, planting, water | Space and calm are the luxury |
| Underground | Piers, pipes, vaults, grates, cages, gantries | Structure is visible; something is always overhead |
| Old Listener | Tall pointed arches, rings, long sight lines, teal channels | Still, symmetrical, unlit except by its own light |
| Sky and orbit | Trusses, tanks, booms, dishes, docking arms | Nothing streamlined unless it flies |

**Silhouette.** Within a district's view no two adjacent towers share both height band and crown. Crowns come from a set (mast, tank, setback, taper, cone, billboard frame). Each district has one landmark readable from 1 km.

## 4. Materials and textures

Today almost everything is one vertex-coloured standard material (roughness 0.58, metalness 0.18) plus a plated hull variant (0.62, 0.22). That is why concrete, cloth, paint and metal look alike.

**Target material families (new):** all driven by per-vertex data or one shared atlas, so draw calls do not grow.

| Family | Roughness | Metalness | Surface cue |
|---|---|---|---|
| Concrete, masonry | 0.9 | 0.0 | Pour lines, streaks, patches |
| Painted metal | 0.55 | 0.2 | Panel seams, chipped edges |
| Bare and worn metal | 0.35 | 0.8 | Brushed direction, rust bloom |
| Glass | 0.1 | 0.0 | Sky tint, lit rooms behind |
| Cloth, tarp, leather | 0.85 | 0.0 | Weave or grain, soft folds |
| Ground and deck | 0.8 | 0.0 | Paving scale, grime at edges, puddle mask |
| Foliage and water | 0.8 / 0.05 | 0.0 | Leaf break-up; moving normals |

**Textures.** Procedural first. Licensed CC0 texture sets are allowed where they clearly beat procedural work, within `assets/CREDITS.md`: tiling, at most 1024 px on desktop and 512 px on phone, packed in atlases, mipmapped. Compressed formats that need a loader or transcoder are a lead decision. Consistent texel scale: a brick or panel is the same size on every building.

**Wear** follows use: grime at the base, streaks below ledges, scuffs on routes, clean where someone cares.

## 5. Lighting and atmosphere

| Setting | Key | Fill | Accent | Haze |
|---|---|---|---|---|
| Day street | Low warm sun, hard shadows | Sky colour from above, warm bounce below | Shop windows | Warm, thickens with distance |
| Night street | Cool moon, weak | Sky glow | Lamps every 12 to 20 m in the district lamp colour, signs | Blue-violet, lit near signs |
| Rain | Flat cool | Raised | Reflections of signs and windows | Dense, short sight |
| Underground | None from above | Very low, tinted by the place | Fixtures with visible sources; shafts at openings | Thick, coloured by the nearest source |
| Interior | One warm practical | Low | Task lamps, screens | None |
| Sky platforms | Clear strong sun | Cool sky | Pad and marker lights | Cloud below, clear above |
| Space | One hard sun | Low nebula colour | Engines, windows, weapons | None; depth from parallax and colour |

Rules:

- Every bright patch on a floor or wall has a visible source.
- A route the player should take is lit more than the way they should not.
- Black is for shadow, never for a whole surface. Nothing walkable sits at pure black at any quality.
- Bloom is for sources only. If a sign's lettering cannot be read, it is too bright.
- Real lights are rationed. Prefer emissive geometry, vertex-baked pools and light sprites; a place may use up to 14 lamp entries (`buildDistrict`).

## 6. Environmental storytelling

Every place answers three questions without text: who works here, what happened lately, who is in charge.

- **Work:** tools, stock and waste that match the trade.
- **Lately:** one disturbance per place (a patched breach, a burnt stall, fresh Dominion posters, a half-unloaded crate).
- **Power:** banners, checkpoints and light colour. Liberation changes all three.
- **People:** washing, bedding, cooking steam, chairs where someone sits, shrines, chalk marks.

Detail clusters at eye level and along routes; rooftops and backs may be simple. Detail draws from its own random stream and adds no collision unless it was planned as cover (`CONTRACT.md`, `CLAUDE.md`).

## 7. Place identities

Names and lore are from `districts.js`, `silt.js`, `deeps.js`, `deeplevels.js`, `footings.js`, `aloft.js`, `interiors.js` and `space.js`. "Deck / trim / light" are **code**.

### Underground

| Place | Identity | Deck / trim / light | Add |
|---|---|---|---|
| The Footings (-899) | The city's floor, round the foot of the Sump's pillar; a walled street | concrete `#4a4640`, rust `#66361f`, sodium `#ffa63a` with `#ff4f8a` signs | The pillar as landmark, drips, a night that never ends |
| The Silt (-850) | Dredging works; what falls in the city ends up here | mud `#3d3024`, rust `#7a4228`, `#ffa63a` with `#9dff5a` | Dredge arms, spoil heaps, sorted salvage |
| The Undercroft | Pump tunnels, discreet business | brick `#54423a`, stone `#66707a`, `#ffa63a` | Pipe runs with valves, water marks, steam |
| Sumpward Reach | Rag stalls, old lift shafts, the Gutter Choir | brick, choir teal `#3fa89a` | Hanging cloth, shaft light from above |
| Culvert Cross | The hub: tea, gossip, a gallery that floods | stone `#8a98a8`, `#ffa63a` | Waterline, warm tea stall against wet stone |
| Stillwater | The Brass Hand's den and a door nobody opens | iron `#4a443c`, brass `#b08a3a`, `#3fd0c8` at the hall | Still reflective water; quiet rises toward the hall |
| The Hollow (-620) | A hall of the Listeners, empty and listening | `#94a4b2` / `#6f7e8e` / `#4fd8d0` | Keep sparse: dust, shafts, one slow light in motion |
| The Sump (-480) | Steam, neon and scrap; syndicate market | `#6c6356` / `#8a5230` / `#7dff5a` | Layered pipes overhead, vent steam, stacked signs |

### Low and ground-level districts

| Place | Identity | Deck / trim / light | Add |
|---|---|---|---|
| Keelside (-360) | A liner that came down and has tenants | `#5c4e44` / `#8a5230` / `#ffa04a` | Curved hull ribs and portholes reading as a ship, homes cut into it |
| Ember Foundry (-240) | Where the city melts itself down | `#766c64` / `#b0802a` / `#ff6a1a` | Molten channels, cranes, heat shimmer, soot gradient |
| Halden Terrace (0) | Home port; warm brick, loud cantinas, honest grease. The benchmark street | `#8a7668` / `#d9a441` / `#ffb45e` | Shopfronts with depth, awnings, cables, cantina spill light |

### Elevated districts

| Place | Identity | Deck / trim / light | Add |
|---|---|---|---|
| The Anchorage (30) | Civil spaceport, long queues, mostly honest cargo | `#6e7078` / `#2f8f8a` / `#ff9a3a` | Fuel lines, ground crew, baggage trains, departure boards |
| Glass Market (60) | Awnings in every colour, everything priced | `#76838e` / `#e85d9a` / `#6ff0e0` | Canopy layers, goods, price lights; the densest crowd |
| Orrery Collegium (120) | Lecture tiers, library, a brass sky that keeps time | `#a9a08e` / `#3f8a7a` / `#ffd98a` | The moving orrery as landmark, stone, quiet lawns |
| Lantern Pier (150) | Evening fair over a long drop | `#8a6248` / `#d9a441` / `#ff5fa8` | Strung lanterns, moving rides, plank wear, loose railing |
| The Quiet Ward (150) | Dominion detention | `#5f5e68` / `#8f8aa0` / `#a06bff` | Searchlights, fencing, numbered doors, no litter at all |
| Sovereign Court (180) | Dominion garrison, violet banners, quiet boots | `#72707f` / `#8f8aa0` / `#a06bff` | Cloth banners, checkpoints, lit slot rhythm so walls are not blank |
| Canopy Gardens (260) | Terraces, clear water, domes for those who can pay | `#c4bcaa` / `#d9a441` / `#ffe6b0` | Real-reading planting and water, glass with interiors |

### Interiors

| Place | Identity | Light |
|---|---|---|
| The Slack Hawser | Dockside hall: rope, salt, beer | `#ffb45e` low amber |
| Seven Kettles | Tea house: low tables, paper screens, steam | `#6ff0e0` over warm lamps |
| The Drip | Dive under a leaking main | `#7dff5a`, wet floor |
| Grist's Back Shed | Good scrap before the yard sees it | `#ffa53d` work lamp |
| Cobb's Spares | A liner sold piece by piece, tagged | `#ffa04a` |
| Boiler Loft / Room over the Bakery / Bonded Locker 9 / Potting Shed / Mirror Garret | Each safehouse shows its joke: heat glow / flour and morning light / crated rope / vine and soil / windows full of other people's signs | District light colour |
| Ward Garrison House | Barracks, armoury, duty office | `#a56bff`, hard and even |

### Upper air (Outlaws layered over Cyberpunk)

| Place | Height | Identity |
|---|---|---|
| Tether Spire | 2050 | Fuel stop and hot drinks; a mast with pads ringed round it |
| Driftmarket | 2650 | Market lashed to an ore barge; tarps and cargo nets in wind |
| Skein Rig | 3450 | Cloud skimmers, hoses, ice on the booms |
| Earshot Post | 4750 | Stripped Dominion listening post, dishes, one violet light still on |

Cloud decks (code): 1650 (heavy, city glow from below), 3000, 4400 (thin streaks). They are the chapter breaks of the climb.

### Orbit and space

| Place | Identity |
|---|---|
| Other worlds in the sky | Every registered planet hangs in the others' orbits, lit by the one star: Veyra cloud-wrapped with lit night side and teal-to-ember rim, Kharuun banded sand with a dusty rim and few lights (`docs/FLEET_ORBIT.md`, "Shared sky") |
| Veyra from above | A lit planet-city: warm street light on the night side, teal-to-ember rim. Lights should read as districts and arteries, not a regular net |
| Cinder Dock | Free station, warm windows, traffic queue; the friendliest shape in the sky |
| Long Patience | Kindling carrier: cream and rust, patched, amber bay |
| Iron Meridian | Dominion dreadnought over the world like a lid; the largest dark shape, violet-lit |
| Vigil, Censure; relays one to three | Smaller Dominion forms of the same family |
| Crown Ledger Yard and orbital panorama | Licensed public maintenance shed, dark civic spine, split industrial frames, tiered gallery hulls, restrained violet seams and warm occupied windows; original forms not wedge ships. Moving civilian transport and watch platforms establish layered depth without adding combat or waypoint clutter. |
| Karrow Belt | Rock with three size bands, dust, mined scars, glints of ore |
| Old Sorrow | Dead liner: broken, dark, a few failing lights, debris that drifts |
| Spindle and far moon | Fixed landmarks for orientation and scale |

Space colour (new): each region gets a nebula tint so position is readable without the map: ember `#57140d` near the Dominion line, teal `#052b33` toward the belt, dust `#47331f` around the wreck.

### Veyra district identities (`js/looks.js`)

Neighbouring districts differ by hue and value at noon, dusk and night. Violet stays the Dominion mark.

| District | Floor and walls | Air | Light |
|---|---|---|---|
| Halden | Warm brick, brown paving | Orange dust | Amber lamps and shopfronts |
| Court | Charcoal dressed stone, polished wet paving | Cold pale violet-grey | Thin violet slots and pools |
| Foundry | Black iron, soot, plate floor | Sulphur-brown smoke | Ember furnace pools |
| Anchorage | Sun-bleached concrete, amber and cream markings | Cool teal-grey harbour haze | Cream and amber |
| Canopy | Cream limestone, verdigris, real greens | Clear and bright | Soft, little needed |
| Collegium | Warm sandstone, green copper, lawns | Soft gold | Gold |
| Glass | Glazed dark teal and plum | Rose by day, aqua-dark by night | Rose and aqua stall pools |
| Sump | Rusted corrugate, moss, standing water | Sick green | Sodium pools |
| Pier | Painted timber, faded coral, mint and cream | Magenta-blue evening | Warm strings and pools |
| Ward | Pale cold concrete | Blue-white floodlight haze | Blue-white; violet only as the mark |
| Keelside | Oxide-red hull plate, patched teal paint | Smoky blue | Warm lamp pools |

## 8. Characters and clothing

- **Silhouette first:** species, trade and faction readable at 25 m on a phone. Change outline (coat length, pack, hat, shoulder) before changing colour.
- **Dress by class:** dockers in layered work cloth and straps; Court in long, clean, dark coats; Canopy in pale loose cloth; underground in patched weatherproofs; spacers in harness and seals.
- **The hero** keeps the rust coat `#a63f27`, cream scarf `#d8c9a6` and pack, and is the warmest figure in any scene.
- **Enemies:** troopers heavy-shouldered charcoal with violet lens line (never white armour); bulwark by its shield; marksman by long weapon and aim light; wisp by its hover glow.
- **Crowd:** vary height, build, species, hat and load so that no two neighbours match.
- **Valech:** visibly cool cobalt/slate-blue skin, warm amber irises, the original three sand-bone crests, understated slate coat and copper clasp. Preserve his original facial anatomy, crested silhouette and restrained civilian command styling; no franchise replica. Film lighting should make the blue readable on phone without recoloring his uniform or crest.

## 9. Ships and vehicles

| Family | Language |
|---|---|
| Player hulls (Kestrel, Stiletto, Mule, Heron) | Distinct plan outline each; readable cockpit; paint, pattern and fitted modules visible |
| Dominion (Lancet, Halberd) | Blades and slabs, charcoal, violet, identical units |
| Kindling (Finch) | Rounded salvage, cream and rust, visible repairs |
| Pirate (Scrapper) | Mismatched parts |
| Civil (freighter, barge, shuttle, skycar, Wasp) | Blunt, practical, operator stripes and lights |

Ships face -Z; fighters stay under 6k triangles; origin and collision radius do not change. For the Mule fidelity draft, the original industrial cargo silhouette, layered service armor, angular cab glazing, separate four stylized module faces, exposed cargo straps and engine/landing visual detail appear at all native quality tiers. Medium/High add bespoke surface depth rather than stronger gameplay statistics. Native verification is not a rendered acceptance claim. No X-wing layouts, ball-and-panel fighters or wedge capital ships. Every craft has a nav light scheme that shows its heading at night. Engine glow scales with throttle; damage shows as sparks, smoke and dark panels.

## 10. Animation and movement

- Weight: a lean into starts and stops, a dip on landing, turns that lead with the head.
- Idles with a job: lean on a rail, smoke a vent's warmth, sort, call out. Crowds never all idle in phase.
- Attacks have anticipation, contact and recovery; an enemy's wind-up is visible for at least 0.3 s before it can hurt.
- Cloth and tails lag the body by a few frames; no full cloth simulation.
- Craft bank into turns, settle on pads with a bounce and vent; capitals move slowly enough to feel their size.
- Reduced-motion settings damp camera shake and sway.

## 11. Combat, VFX, weather

**Order of reading in a fight:** threat direction, then hit confirmation, then spectacle. No effect may hide an enemy for more than 0.2 s.

| Effect | Look |
|---|---|
| Bolts | Short, bright core, faction colour (engine blue or amber friendly, violet Dominion) |
| Stillblade | Flat ribbon arc, amber or pale teal; violet for Silencers. Never a rod |
| The Hush | Pressure and distortion: rings, lifted dust, muted colour. Not lightning |
| Impacts | Material answer: sparks on metal, chips on stone, splash on water |
| Explosions | Flash, fire, smoke, debris in that order; never fills the screen at play distance |
| Shields | Brief ripple at the hit point |

**Weather.** Rain (about a third of the time) wets ground, lengthens reflections, shortens sight and empties open streets. Each place modifies it: Canopy drips from glass, Foundry steams, underground stays dry but leaks, above 1650 m there is none. Wind moves cloth, smoke and cloud in one direction at a time.

**Particle ceilings (new, per frame, checked by counting in the prototype):** phone 800, desktop 2500.

## 12. Camera and composition

- Each arrival (lift, door, landing, crossing) frames the place's landmark.
- Foreground, middle and distance are all occupied in a street view.
- The hero stays clear of the lower HUD and never fills more than a quarter of the screen.
- Follow camera field of view is 62 degrees; speed widens it gently and boost more.
- Flight composes against the horizon until the crossing, then against the nearest large body.

## 13. Interface and HUD — Galactic Noir

**Owner direction, 26 December 2026:** the game interface uses a premium dark galactic cyberpunk identity rather than the old orange and oxblood display skin. Saira and Saira Condensed, two-cut-corner plates, existing icons, input paths and information hierarchy remain the house language. Do not reproduce any franchise glyph, logo, prop or screen arrangement.

| Role | Exact token |
|---|---|
| Primary background | `#080810` |
| Secondary panels | `#151222` |
| Action accent | `#792CE8` |
| Highlight / story selection | `#B66CFF` |
| Hostile / Dominion indicators | `#D92345` |
| Navigation / friendly technology | `#35D9EF` |
| Primary text | `#EDEAF7` |
| Secondary text | `#A5A1B8` |

The UI token source is `css/theme.css`; the equivalent Canvas colours in `js/ui-theme.js` are checked against it by `tests/galactic-noir.mjs`. Use the brighter semantic danger text for red labels; the approved red is for warnings, borders and shapes. Keep warm gold only where it explicitly conveys warning, high rarity or an established faction artefact. Important NPC map and minimap markers use a copper amber (#F0A36B) person silhouette. Objective, route, friendly and hostile shapes and labels remain distinct; never rely on colour alone. Use white text on the purple primary action and dark text on the lighter purple or cyan highlight. Prefer the existing dark plate over the world instead of broad glow; a restrained one-pixel keyline and small accent suffice.

Keep the existing compact mobile peripheral HUD, collapsible objectives and secondary touch controls, subtitle lane and 44 px touch targets. No new centre obstruction is permitted. Preserve reduced-motion, focus, normal and intro controls, and 4.5:1 text contrast on authored opaque/translucent panels. For bright backgrounds, use the dark plate behind small labels and text; verify with actual desktop and mobile captures at all quality levels.

**For cinematic and asset workers:** use the above vocabulary for overlay UI, captions, menu surfaces and newly designed neutral technological displays. The interface is not a blanket material recolour. Existing models, planetary geology, environment lighting, Kindling's cream/rust/amber livery, Dominion's charcoal/violet world livery and established Hush effects keep their canon and gameplay readability. Red hostile *display* accents do not change allegiances or 3D materials. New original screen/prop design can use restrained violet and cyan illumination where it fits its faction, local material identity and the source-light/bloom rules above. Do not replace cinematic gameplay, camera staging or asset geometry to apply the UI theme.

## 14. Graphics tiers

| | Quality 0 (phone default) | Quality 1 | Quality 2 (desktop default) |
|---|---|---|---|
| Passes (code) | One finishing pass (haze, grade), 4x MSAA, no bloom | Post, bloom, 4x MSAA | Plus contact shading and wet reflections |
| Sun shadow (code) | 1024 | 1024 | 2048 |
| City detail (code) | None, radius 8 | Light, radius 10 | Full, radius 12 |
| Materials (new) | Families by vertex data only | Plus normal or grime detail | Plus puddle mask, glass rooms |
| Authored asset geometry where registered | Original base model | Near-field medium relief geometry | Near-field high relief, finer modeled construction and smoothing |
| Lights (new) | Emissive and baked pools | Plus sprites and cones | Plus contact shading, shafts |
| Effects (new) | Half particles, no distortion | Full particles | Plus distortion, heat shimmer |

**Parity rule:** every tier keeps the same composition, palette and gameplay information. A higher tier adds finish and actual authored model fidelity where variants are registered, never an object the player needs. Model envelope, orientation, placement ID, collision and named animation clips remain identical; detail is streamed only at close range and removed on downgrade or departure.

**Low minimum.** Quality 0 is a finished game at reduced cost, not a placeholder. Its permanent, owner-approved fidelity floor and the validation rules for every asset are in [VISUAL_STANDARDS.md](VISUAL_STANDARDS.md#low-minimum-fidelity-permanent).

## 15. Prohibited

Untextured primitives standing in for finished things (faceted-ball trees are the current example); flat single-colour areas over about 100 square metres at play distance; uniform plastic shine; bloom that eats shapes; repeated identical towers side by side; empty decks with no purpose; franchise look-alikes; clutter that hides routes or enemies; a hard visual jump at the city-to-space crossing.

## 16. The crossing

City and space are separate zones joined at 5200 m. The art must hide the seam: the sky darkens and stars appear before it, the same sun direction and planet colours hold on both sides, the last cloud deck gives a shared frame of motion, and orbit opens on Veyra below filling the lower view. Making the two zones one continuous space is an engine change outside this document.

## 17. Five-world visual identity (owner scope 2026-12-27; proposals)

The [five-world amendment](ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md) permits new planet modules in parallel. Keep established Veyra and Kharuun palettes and Galactic Noir UI. The proposed [political worldbook](lore/GALACTIC.md) defines cultural differences; no specific franchise place, species, costume, ship silhouette, insignia, art or sound is to be copied. Distinct local materials/signage and readable public/controlled entrances carry identity without rewriting rendering.

| World | Surface silhouette and materials | Orbital read | Shared asset adaptation |
|---|---|---|---|
| Veyra | Vertical industrial layering, dense inhabited passages, original metro terraces; existing muted industrial palette and signs | Industrial public hubs, shipyards, Zenith Crown | Keep modular storefronts/guardrails/transit/colliders and old skyline; not a new theme |
| Kharuun | Broad ochre basins, patched plate, wind-cut rock and oasis green | Repaired freighters, copper/earth stations, field survey terminals | Reuse cargo/workbench fittings, field structures and stable skiff forms |
| Elyndra | Curved terrace walls, ocean-facing low floating/coastal platforms, forest canopies, weathered pale stone, warm green practical light | Open research ring, civilian observation ships, wind/water instrument motifs | Adapt modular rail/gallery, benches, public desk and canopy, keep the six region identities readable; underwater silhouette and fog bounded |
| Chandra | Garden courtyards, tall but accessible civic hall with visible tables and arcades, pale ceramic, river/rolling hills | Diplomatic passenger terminal, circular public galleries, civilian communications and arrival concourse | Use original civic colonnade, shared counters/benches and clear signage; no Senate/franchise lookalike |
| Habes | Layered garden terraces, axial courtyard behind public entrance, ivory/jade/brass/indigo accents, carefully worn service paths | Marrowlight hospitality and household ceremony, distinguish public terminal vs optional titled guest wing | Use existing curved bar/dining/suite/gate kits with new material accents; original yacht silhouette and decorative crest, never borrowed royal iconography |

Procedural fallback, actual shared GLB IDs, zone-scoped leases, and #77 mobile budgets remain mandatory. Do not pay the new scene cost merely because a world exists in the registry. Distinct planets in every other orbit come through shared celestial registration and its bounded distant representation. Avoid near-identical costumes for everyone or hardcoding species to political groups; use existing rig morphs and nonhuman proposals only after originality and silhouette review. Asset providers own model registry/license files, content workers own collision/traversal. Confirm comparative visuals on physical hardware and actual scene transitions before acceptance.

### Zenith public station — differentiated deck pavilion checkpoint

The station is an original reused shipyard, not a single nightclub: Undercurrent uses copper/amber market awnings and iron posts; Meridian uses purple/magenta stage canopies and restrained electric-blue entertainment light; Exchange uses silver/cyan ceramic workshop cowlings and a clear route between customs, real ships and commercial lounges; Crown uses ivory/jade upper pavilions and planting forms; Grand uses royal-blue public daises, platinum ribs and crimson wayfinding, never faction insignia. Distinct functions should be visible in physical furniture and silhouette, not just tinted walls. Use public space partitioned by real collidable furnished islands with open cross-aisles; retain natural docking and floor-specific routes. Reuse compact registered console/table models only within authored fixture envelopes and the bounded pool. This first implementation is deterministic; photographic before/after visual acceptance is pending. See [Zenith Exchange](ZENITH_EXCHANGE.md).

Zenith's two public wings now use purpose-specific room cross sections as a visual identity standard: open low market stalls, angular stage enclosures, full-height industrial workshop sides, low jade garden walls, and high ceremonial platinum cornices. Maintain material-specific inlays and real room entry/collision; use original Habes/Chandra display miniatures at measured counter scale, never copied franchise art. Reserve the inherited purple club lighting for Meridian's entertainment rather than using it indiscriminately across Crown and Exchange. Actual matched screenshots remain a mandatory visual-review checkpoint.
