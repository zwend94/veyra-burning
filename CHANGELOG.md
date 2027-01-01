## Unreleased: Halden living civilization

- Halden now has working repair, freight and security staff, animated stall keepers, bounded ambient machinery/cloth and scheduled street/freight traffic.
- Local transit posts connect Halden destinations to the Concord network, while the east arrival berth runs a passenger cab and freight visits. Taxi and transit fares use existing credits; street vehicle access uses the existing transport promotion and the sales line still delivers to the garage.
- The Concord Line now lets a passenger choose a destination and alights automatically on arrival. Existing road vehicles, saves, collision, campaign state and controls are unchanged.

## Unreleased: moving banners and machinery

- Flags, a working pump and a roof cowl at Ashwater, and hanging cloth, flags and roof gear on Halden's arrival gate.

## Unreleased: working hands at Halden

- A mechanic, porter and warden work around Odessa's bay, street-stall keepers restock and turn to serve, and asking the mechanic about hull damage opens Odessa's services.

## Unreleased: Halden speeder service

- Halden's east pad has a taxi and freight service and a speeder yard that sells into your garage.

## Unreleased: Zenith five-level exterior

- Original authored sphere with five identifiable belts and pilot-facing signs; closed keel and protected low approach, unchanged interior decks and docking destinations. Corrected native and actual software desktop/touch evidence is linked in the [Zenith exterior QA](docs/asset-fidelity/zenith-exterior/hosted-qa.md); exact combined software desktop/touch passed; required CI and final release reconciliation pending.

## Unreleased: the Spires of Dominion
- Two towers on Legation Terraces can be entered: ten floors with lifts, a skybridge, windows over the city and a roof you can land on.
- Envoy Quellan offers a covert operation there: get in, get past the watch, cross to the intelligence tower, take the schedule and fly out. Guards can be avoided, put down quietly from behind, talked round or fought.
- Afterwards both towers stay open and Quellan has more work in them.
- The crown on the Vigil tower is replaced by the landing pad. Controls are unchanged; older saves load as before.

## Unreleased: Glass Expanse entrance
- The salvage shelter at Glass Expanse has two lit floor studs on the approach, either side of its visitor entrance. They are flush and walkable; collision and the aisle are unchanged.

# Changelog

## Unreleased: private capital bridge information screens (#649)
- Captain consoles mirror actual helm, ship systems, shield, gunnery, fighter and contact state. Original HUD remains authoritative and visible; private atlas follows the current physically mounted deck and releases on exterior views.

## Unreleased: live public information screens (#645)
- Existing landing-pad terminals, kiosks, consoles and dock walls provide real ship, market, stock, mission, notice and route information through bounded on-demand display leases.
- A public board near landing places opens the existing missions list; ordinary desktop and touch interaction verified in the isolated candidate.

## Unreleased: finished ground, walls and market goods
- The five Concord Road neighbourhoods, the Dominion Quarter, the Footings, the drains and the sealed halls have real paving, brick, stone and damp in place of flat colour. Concord Road's shops have their names over the door and its trees have leaves.
- The Silt's dredging works can be seen again by anyone standing in it: the wheel, the sorting belts, the vats, the lift and the walks. They were hidden whenever you were at ground level there.
- Kharuun's outer towns and the Forgotten Reach have block walls with footings, copings and buttresses, and ribbed sheet roofs.
- Market stalls on the Driftmarket carry trays of produce, jars and bolts of cloth, Sevenbridge's kiosks are open for trade, and packing cases everywhere have boards, bands and labels.
- The paper screens at Seven Kettles and the hull plates at Cobb's Spares are no longer blank panels.

## Unreleased: living ground on every world
- Trees, palms, bushes, flowers and ground plants on Kharuun, Chandra, Habes, Corrowmere and Elyndra are grown from the shared plant kit, with leaves and petals, in each world's own kinds. The balls, cones and blades that stood in for them are gone ([before and after](docs/asset-fidelity/planting/habes-corrowmere.jpg)).
- Grass, moss and low flowers now cover open ground round you and keep off roads, floors and buildings. They are never in the way.
- Ashvale House has real flower beds, Corrowmere has three vineyards in leaf and heather on its moors, and Elyndra's settlements stand among palms and reef plants.
- Nothing you walk on, fly through, land on or bump into has moved.

## Unreleased: cockpits that work
- Every cockpit has live glass: speed, thrust, boost, heading, pitch, altitude or vacuum, hull, shield, guns, missiles, the hold on haulers and couriers, and a scope of who is near. One line above it says what matters most now: who is on you, the dock in reach, your target and lock, or where you are going.
- Fighters, racers, haulers, couriers and light craft each arrange the glass their own way, and each shipyard letters it in its own colour.
- On a phone, View under More sits you in the cockpit. The panels the dash repeats step aside there.
- Phone screens show less: throttle is on the speed slider only, and full boost, cold guns, a full pack and the medkit count beside its own button are no longer shown twice.

## Unreleased: Solid belt rocks and target cycling, 2026-12-31

- The eleven planned capital hulls (Pathfinder through Eternity) no longer read as bare boxes: every structural block now carries a framed cap and corner posts, and Imperium's four industrial blocks are bridged by catwalks and conduit runs instead of floating over open gaps ([before and after](docs/asset-fidelity/capital-hull-panels/before-after.jpg), software Chromium). Purely cosmetic and bounded: no new collision, room clearance and byte budget unchanged (`node tests/capital-hulls.mjs`).
- Ark's stacked cargo containers now sit under a crane gantry track instead of floating loose; Aegis's three cross-decks and Colossus's engineering rings are tied together by a spine/struts instead of standing apart.
- Resolute's stepped-keel slabs each carry a raised deck-plate cap, the same bounded cosmetic treatment, verified against its own pinned budget (`node tests/capital-resolute.mjs`; [before and after](docs/asset-fidelity/capital-hull-panels/resolute-before-after.jpg)).
- Ascendant's three garden domes are now linked by a walkway spine instead of standing apart along the hull; Dominion's terraced side pods are strutted to the one before; Horizon's engine pods are tied to their side spar. Sanctuary (open truss), Citadel (already chamfered) and Eternity (open garden frame) were left as designed.
- Freighters and shuttles in the orbit lanes are solid: ships and weapon fire no longer pass through them. The docking queue at Cinder Dock and hulls still growing out of a port stay passable.
- Dominion patrol pairs on their fixed loops are now solid too, the same way lane traffic already was. Verified directly: sampling a patrol's own path for its collision boxes finds none without the fix and a box where the fighter actually is with it.
- The eleven planned capital hulls carry running lights at the bow now: red to port, green to starboard, the way a real hull would. Purely cosmetic, one glowing box each side, verified by a close screenshot of the nose on both a single-prow hull and a twin-prow one (`node tests/capital-hulls.mjs` unaffected in shape).
- Belt rocks have pitted, grainy ground with relief and faint mineral veins in place of flat grey facets, at the same draw calls ([before and after](docs/asset-fidelity/belt-rocks/before-after.jpg), software Chromium). Fully faded noise octaves skip calculation without changing any pixel in the matched near/far Low views.
- The target button now walks through every contact in reach. It used to swap between the two best, so a third fighter or another subsystem could not be picked without re-aiming. It starts over after three seconds or when you look elsewhere.
- Ships and weapon fire in the Karrow Belt now stop at the rock that is drawn. Each rock had one collision cube at 0.62 of its size, so a ship could sink well inside a large one.
- Belt mining marks are moved clear of rock, so a mark cannot be buried out of reach.

## Unreleased: The Long Lane
- A new saga opens after the Convergence. Its books are offered by people in the city, listed in the journal, and can be played in any order their own story allows. Nothing else is locked by them.
- The main line so far: *Lantern Section* (Odessa), *The Kindest Fleet* (Envoy Quellan), *An Unlicensed Lesson* (Oriel), *A Different Medium* (Odessa), *The Kept Company* (Purser Ames) and *The Lamp Line* (Odessa), *Houses Outside the Clock* (Brannik) and *What a Place Inherits* (Ngozi).
- Five old books on Corrin Rael's shelf, each played where it happened: *The Council of Empty Rooms*, *Shift of Borrowed Names*, *The Last Lamps*, *The Long Road Has Two Sides* and *The Last Named Seat*.
- The Convergence is rewritten as the saga's opening. Its steps, answers and rewards are unchanged.
- What you decide is remembered by later books. Old saves keep working.

## Unreleased: capital ships at war
- Your capital ship now really moves through the orbit. The bridge glass and room windows show what is outside, and you can steer from the bridge, from outside or from overhead (V).
- Leave the wheel at any time: she keeps her course, or keeps fighting, while you walk the decks, launch in your own ship, and land back aboard.
- Capital battles: four shield sides, broadsides, turrets, point defence, and engines, guns, sensors and hangar that can be shot off. Fighters are bought, named, launched, damaged, brought home or lost.
- Own a squadron. The size of your flagship decides how many corvettes, frigates, cruisers and battlecruisers sail with her. Buy, fit and repair on the hangar's new Squadron page; give orders with 9, or Fleet on touch.
- Every orbit is defended, and eight fleet actions are on offer, from breaking the Dominion cordon over Veyra to bringing liners down the lantern road at Habes.
- Disabled ships can be boarded and kept; wrecks can be stripped. A beaten flagship is towed home for repair. Lost escorts stay lost.
- Jumping a capital ship between worlds now uses fleet stores, bought at a yard.
- The Karrow Belt draws a quarter of its triangles from more than 3 km away.
- Older saves load unchanged.

## Unreleased: distinct orbital station interiors
- Seventeen orbital stations no longer share one look: each has its name over the hangar, its own banners, corridor colours, end wall, ceiling and furnishings that match what it does.
- The new furnishings are solid. Saves, controls, shops, docking and your own capital ships are unchanged.

## Unreleased: skies, light and a finished Low setting
- Elyndra, Habes and Chandra have real skies: sun, drifting cloud, and stars at night. Chandra shows its ring. Night on Elyndra is now night.
- Buildings, ships and people take their fill light and reflections from the sky overhead instead of one fixed orange glow.
- Low now has the same haze and colour as High, with smooth edges. A slow device drops that finish by itself before it loses resolution.
- Brick, paving and hull-panel joints no longer break into dashes, corner shading is no longer speckled, and buildings on Elyndra and Chandra cast shadows. Veyra's night side is dark from orbit.
- Low uses less memory: in Veyra's city it lets go of the capital ships overhead and rebuilds them behind the fade on the way up.
- Saves, controls, collision and missions are unchanged.

## Unreleased: Ship fittings
- The hangar's module catalogue now contains 77 fitting definitions: 68 purchasable, one earned and eight stock, across guns, engines, hull plating, shields, reactors, sensors, skip drives and utility.
- Each part has a rarity and a building yard; some need a pilot level, and some mount only on certain hulls.
- Every fitting changes how the ship actually flies or fights. Existing ships, modules and saves are unchanged.
- Your ships now show panel plating, wear and varied surface gloss, and their engines burn with a layered, flickering plume.
- The cockpit view differs by hull class: starfighter, racer, hauler and courier each have their own canopy and instruments.
- Fitted guns, ram prows and plating, shield emitters and sensor dishes now appear on the ship, in the hangar preview and in flight.
- Each hull names the yard that built it. Engine flames differ by yard and by fitted engine, and your ship shows blinking navigation lights in flight.

## Unreleased: Ashwater comes to life
- Four shops, a rest house and a water crew office open on Ashwater's existing doors and stall, and Juno Karsh sells parts from the yard.
- Residents walk the main street. A daily upkeep round and a salvage run to the Broken Back pay credits; keeping the town in order lowers its prices slightly.
- Saves stay compatible; campaign steps are unchanged.

## Unreleased: your capital ship
- Take the helm now works on all fifteen hulls: throttle, turn, plot a course or jump to another orbit, stop and hold position. A refusal says why.
- Aboard, the radar becomes a deck minimap; key 0 or the Deck button opens a deck plan where you can mark where to go.
- Every room and passage has been refitted. Purchases, saves, cargo, lockers and docked craft are unchanged.

## Unreleased: Kharuun landforms and scrub
- Kharuun’s canyon spires, salt-crust crystal outcrops and dry scrub have more detailed shapes. Positions, collision and saves are unchanged.

## Unreleased: Zenith Station deck interiors
- Each of the five decks now has its own ceiling, walls, floor and hanging landmark: a freight hall, a neon arcade, a silver market, an ivory salon and a star-ceilinged observation hall.
- Every merchant booth shows what it sells, and all ten public rooms are furnished.
- New room names, deck directories and more light. Signs no longer read backwards from behind.
- New furniture is solid. Saves, controls, shops and lifts are unchanged.

## Unreleased: Emberstrand Harbour finishing pass
- Closed the gaps under the roofs, lit the ceilings, and furnished the rooms more fully.
- The ferry now has its own pier and boat at the east end of the harbour.
- The causeway entrance and the shore under the quay look finished.

## Unreleased: Odessa's workshop
- Her repair bay on Halden Terrace is now a full working shop: a skimmer on the lift, an engine stand and hoist, benches, tools, machines and lamps.
- Five things to use inside: her bench, the parts stores, a ship projector, the tolling stones and a barge painting.
- Existing saves, controls, missions and services are unchanged.

## Unreleased: Emberstrand Harbour on Elyndra
- A new harbour town on Elyndra's volcanic shore, east of Cinder Steps: walk the causeway, land, or take a public ferry.
- A public hall, a research station, a chandlery, a tea house and a loft you can buy, with residents who move through the day.
- New daily work: carry sealed cargo to other quays, survey the vents, care for young reef, and walk the beacons.
- Existing saves, controls and campaigns are unchanged.

## Unreleased: playtest funding hotfix
- New games start with zero credits; existing saves keep their balance.
- Odessa's dialogue menu offers "Claim 1,000,000 credits" once per save. The claim sets a save flag and the option is hidden afterwards.
- Arrival Provisions at Zenith Station has a "Playtest funding" tab with "Reset funding eligibility", which clears the flag so the claim can be made again.
- `FUNDING_HOTFIX` in `js/playtest-funding.js` switches both options off. Set it to `false` before release. Saves, controls and other menus are unchanged.

## Unreleased: drivable transport
- The vans, trucks, taxi, racer and hover speeders standing on Elyndra, Chandra, Habes and Kharuun can now be used: walk up and board. Depending on the vehicle you borrow it, hire it for fifteen minutes, buy it (it stays parked where you leave it and comes back after you travel), or take it. Landed craft, barges and story vehicles tell you why they are not for use. Saves are unchanged. In Veyra's metro quarter you can hire a lane car you stand beside, and on Kharuun the ore lighter and court skiff can be hired and flown.

## Unreleased: parked vehicles and speeders in four worlds
- Vans, a flatbed, a box truck, a tractor, a refuse truck, a taxi, a circuit racer and eight hover speeders now stand at public places on Elyndra, Chandra, Habes and Kharuun. They are scenery with collision; nothing about driving, garages, saves or controls changes.

## Unreleased: surface materials
- The Ashwater dwelling shows dressed masonry, dining booths show leather and brushed metal, and the Cinder Dock freighter shows riveted service plate. Shapes, saves and controls are unchanged.

## Unreleased: natural habitats on Kharuun, Chandra and Habes
- Kharuun's Redscar scree, Chandra's west orchard and Habes's Glassmere avenue gardens grow new trees, shrubs, plants, stones and ground cover in each world's own colours. Hoodoos, slate spires and the rest stand where the old lumps were.
- Large new rock formations are solid; everything else is as walk-through as the old scenery. Roads, buildings and terrain are unchanged; saves and controls are unchanged.

## Unreleased: tidier hair and cuffs on the named figures
- Lord Malek, the hero, Odessa, Mara Tesk, Commander Varro, Brannik, Sable and Tamsin no longer show bare scalp between locks or stray spikes of hair and beard, and wide sleeves have an inner cuff at the wrist.
- Every graphics setting has the change. Animation, saves and controls are unchanged.

## Unreleased: equipment finally looks like what it is
- Headwear, visors, coats, armor, boots, backpacks, gloves and worn accessories each have their own distinct look now, shared between what you wear, the Gear-tab preview and the item's own icon.
- Item ids, stats, slots, saves and purchases are unchanged.

## Unreleased: architecture for ten Veyra districts
- Up close, the Quiet Ward, the Anchorage, Ember Foundry, Keelside and Lantern Pier have buildings that suit them: a prison with leaning buttresses and a crowned watch tower, arched hangars and a folded concourse canopy, saw-tooth roofs and crucible galleries, lifeboats and patched shanties on the wreck, and carnival crowns on the booths.
- Up close, the towers and halls of Glass Market, Sovereign Court, Canopy Gardens, the Sump and the Collegium now have their own architecture: bay windows and rooftop glasshouses, stepped buttresses and pinnacles, arcades with hanging gardens, pipes and hung sheds, pilasters and pediments.
- Air conditioners, roller shutters, ducts, pipes, power cabinets and caged lamps now hang on the walls of the Sump, Glass Market, Keelside, Ember Foundry, the Anchorage and the Quiet Ward. They are converted from free CC0 models and stay in place when the graphics setting changes.
- The detail appears as you come near and is freed when you leave. Low graphics gets a lighter version.
- Streets, doors, collision, saves and controls are unchanged.

## Unreleased: Habes craft visible again
- The court barge, court carriage, tea pavilion and petition table on Habes had stopped appearing; they show again.

## Unreleased: furnishings for public places
- A lantern, pail and basket at Crownwater; a table with chairs, a planter and a folding stool at the Votive Forum; a round table with a tea service and a brass vase at Silverfall Retreat; a cask, copper pot and hand truck around Kharuun's districts. All are converted from free CC0 models.

## Unreleased: craft for the Kharuun districts
- An ore lighter and assay bench at Irongrave, a skimmer on the Glass Expanse, a wash station at Redscar, a survey crawler and tent at the Forgotten Reach, a civic skiff at Highwater Court and a seed library at Aureate Terrace. All are solid scenery.

## Unreleased: Odessa and the Halden street move with more life
- Odessa now rests her weight, puts a hand on her hip, checks her work, greets you and gestures while talking.
- People near you in Halden look about, work, wave and talk with their hands.
- Controls, combat, saves and collision are unchanged.

## Unreleased: craft, buildings and fittings on Elyndra, Chandra and Habes
- Each world gains a ship, a vehicle, a building and a fitting of its own: a tide skiff, survey cart, laboratory and specimen bench at Crownwater; a courier, pod runner, reading kiosk and archive desk at the Votive Forum; a court barge, carriage, tea pavilion and petition table around Glassmere.
- All are solid. The reading kiosk and tea pavilion are open and can be walked into.

## Unreleased: settlement craft and closer fixtures
- Ashwater has a parked courier west of the landing pad, a six-wheeled settlement truck and a water crews' cabin; the Footings gain a field repair station beside the Ratchet shack. All are solid and gain detail up close at Medium and High graphics.
- At Medium and High, bars, civic and shop counters and the Dominion legation residence gain real detail when you come near.
- Low graphics, saves and controls are unchanged.

## Unreleased: Varro, Mara Tesk and clothes for each world
- Commander Varro and Mara Tesk are sculpted figures with moving faces.
- People on Kharuun, Elyndra, Chandra and Habes dress for their own world: dust mantles and sun hats, oilskins and rain hoods, pleated gowns and tabards, flounced skirts and tall hats.
- Hands, hair and coats in every crowd are tidier, and long coats stay closed at a run.

## Unreleased: people in the street
- Everyone in the streets now has a real face, hands and layered clothes: long coats, robes, aprons, capes, scarves, hoods, packs, caps, and several hairstyles and beards. Horned, crested, finned and lantern-headed people have their own features.
- People differ in build as well as in colour, and those in working trades dress for them.
- Tamsin, Brannik and Sable are sculpted figures with moving faces.
- Detail follows distance and your graphics setting. Where people stand, what they say, saves and controls are unchanged.

## Unreleased: working clutter in the Footings
- A repair bench by the Ratchet shack, stores beside the trade stalls and a seat by the golf table: tool chest, generator, rack, welding cart, trolley, drum, crates, fuel cans, stool, field radio, sofa and armchair.
- They are solid, stand off the walking routes and gain detail up close at Medium and High graphics.
- Models from [Poly Haven](https://polyhaven.com) (CC0), adapted for this game.

## Unreleased: closer detail on stations, shops and working craft
- At Medium and High graphics, ten existing models gain real detail when you come near: the cargo tug, docking arm, station hub, habitat ring, hangar bay, Elyndra survey skiff, transit shelter, corner shop, dining booth and cargo crate.
- The backs of the corner store, transit shelter, dining booth and crate are finished, stations and craft have stronger outlines, and surfaces that flickered at distance no longer do.
- The model library can now grow past 256 entries: further catalogues are fetched only when something in them is shown.
- In the Dominion Quarter, detail appears only where the district's existing triangle allowance has room. Its corner shops mostly keep their original look for now.
- Low graphics, saves, collision and controls are unchanged.

## Unreleased: sculpted characters
- Lord Malek, the player and Odessa are now sculpted, skinned figures with real faces and hands instead of stacked simple shapes. They blink, look around, speak and change expression.
- Four quality levels stream in as you get close. The earlier figure shows until the model arrives, or if it cannot load.
- Wardrobe outfits still recolour the player. Controls, combat, collision and saves are unchanged.

## Unreleased: Halden frontage kit (assets only)
- Six new street-front bays with stocked interiors, three furnished room sets, four Kharuun street fronts, three civilian hover craft and four civilians, each with three detail levels, are in the model library. No place in the game uses them yet.

## Unreleased: Market Rise and the city beneath the districts
- The road from the Anchorage up to the Glass Market is now a street: houses and shop fronts, a pavement, lanterns, gates, planted banks, a customs house with a great balance on its face, and people walking it.
- Under the street, facing the port, fifteen open trades fill what was a blank wall; haulers and a crew bus wait at the scales.
- Seven districts now stand on lit city blocks with a lower city built on their ledges, instead of on thin columns.
- Roads, landing pads, missions, places and saves are unchanged.
- The landing field has a roofed Arrivals Walk down its middle, with seats, trees and signs, and a square before the street's gate.

## The Convergence (merged 2026-12-28)

- A new first campaign after the tutorial: five acts and eight chapters across Veyra, Kharuun, Elyndra, Chandra and Habes, with eleven recorded decisions and five endings.
- It leads a new player's objectives but locks nothing: Veyra chapter 2, every planet's own campaign, jobs and exploration stay open, and a chapter can be set aside and resumed. Older saves are unchanged.
- Saves stay Format 2; the campaign is one optional record.
- Its conversations are rewritten: most pages now offer two or three replies that take different positions and get different answers, and people remember what you decided on other worlds. Two optional travellers, a Jedi and a Sith, sit in at Zenith. On phones, replies sit side by side.

## Unreleased: Corrowmere, a second island on Habes
- Cross the Long Mole from Tessivar to the pilots' isle: a four-terrace harbour town, an estate with a hedge maze, hot baths, a vineyard, a mountain lamp station and a ruined quay.
- The Dark Lamp: a story about who pays for the lights, with three endings. Two side stories, a timed lamp round, a daily blend, a ferry, five hidden finds, three shops and a residence.
- Threadneedle Light: a third station above Habes with a survey and a timed nine-gate flight.

## Unreleased: Sevenbridge, a canal city on Chandra
- Take the Common Avenue south from Votive, or land on the station pad: four banks, seven bridges, tiled streets, a tram hall, a theatre, a tileworks, a lantern market, gardens, and a glowing wood in the hills.
- The Borrowed Chair: a ward tied over its kilns lends you the ninth vote. Bargain with four pairs of councillors out of a finite purse and carry one of three motions.
- Four undelivered letters, a mystery on the hill, the timed Seven Bridge Walk, a nightly turn in the prompter's box, four hidden finds, four shops, a canal flat and a civic tram.
- Kite Harbour: a third station above Chandra with a survey and a regatta against three skippers whose boats really fly the course.

## Unreleased: Habes orbital palette
- Habes from orbit is a champagne-gold and opalescent jade world with a golden halo and petrol night side, replacing the purple planet; surface geography, collision, missions and saves are unchanged.

## Unreleased: Chandra surface-handle lifecycle
- Work sites on a world (including the Chandra petition stand) are released when the player leaves that world and rebuilt on arrival, so their handles no longer persist into other zones. Saves and work progress are unchanged.

## Unreleased: lighter streets
- Halden and the Undercroft draw fewer objects on phones; the phone resource budget passes with limits unchanged.

## Unreleased: hooks, schools and a missing manifest

- Street gangs can field a hookman from level 4: a tether thrown from a distance, answered by blocking, shooting, pushing, dashing or walking in.
- After the Court's public filing, four worlds set passage terms at their own shop counters, and Keeper Neret files them.
- Two Listener schools at the Court, a permanent choice once the Hush has woken and the three chimes are heard.
- Lift Nine: an optional trail from a Halden fountain through the Zenith directory to Sallow at Cinder Dock.
- Saves stay Format 2; new state is optional and no chapter step moved.

## Unreleased: a living galaxy

- Water Under Seal, the first job that leaves Veyra: three ways to free a shipment, a night to hide it, the flight to Kharuun and a last choice that changes prices and what people say.
- Build techniques: Cadence, Red Line, Afterring and Exchange, and six named legendary pieces that change how a fight is played.
- Tamsin, Deke and Keeper Ilse can walk with you, fight, take orders and talk about where they are. Deke also flies on your wing.
- Three battles over Veyra to join or ignore, with results that last.
- Every district has its own floor, walls, air and light, and Keelside's covered deck can be seen.
- Saves stay Format 2; new state is optional.

## Unreleased: a new flagship captain

- Commander Valech is a skinned character aboard the Measured Horizon: detailed face and eyes, articulated hands, a tailored slate coat with copper command clasp and rank bars, his three crests, cobalt/slate-blue skin and amber eyes. He breathes, blinks, turns toward whoever he addresses and holds out his hand with the dispatch.
- Portrait lighting, self-shadowing on desktop and a closer camera for his shots. The earlier figure stands in if the model cannot load. No save format change.

## Unreleased: the opening landing hands you the stillblade and the Hush

- On touchdown on Kharuun (and on Continue or retry there) the borrowed stillblade is drawn and active. In this opening only, Swap switches between it and the gun.
- Push and Pull are on the touch screen without opening More, a short on-screen lesson names Swap, Push and Pull, and a Pull with no one in reach still shows an answer. Nothing carries into the campaign; no save format change.

## Unreleased: exterior fittings for capital ships and Zenith Station

- Iron Meridian, the two picket frigates, Long Patience, the private Sentinel corvette and Zenith Station gain 3D exterior fittings (command towers, masts, dishes, armour bays, radiators, drive cowls, domes, spire, wings and keel). Built only near the camera; no collision, combat or save change. [Details](docs/FLEET_DETAIL.md).

## Unreleased: metropolis kit in the Dominion Quarter

- Tram platform pavilions, sidewalk amenity islands, civic arcades and corner shelters, with their own 18,000-triangle model allowance. No save format change.

## 2026-12-27 — independent fixes integrated (production pending)

- #125 (`e88e89c`): authoritative documentation and preserved historical evidence.
- #124 (`7d4e8ea`): player-controlled Kharuun tutorial descent/landing, reliable unique enemy HUD indicators.
- #126 (`e2c1df7`): compact mobile notification/feed, credits and objective/telemetry separation.
- Actual scoped checks passed. Vercel quota still blocks production; see [current QA](QA_REPORT.md).

## 2026-12-27: later integrated release-stamp and fixture corrections

- #110 exact Sentry release/environment config and #117 activation evidence documentation; production activation staged, not verified deployed. #113 Marsh opening-choice fixture/canonical display name is latest observed main `586a4cf`. Verified READY production remains `57ea0f4`; do not conflate merges and deployment.
- #108/#111/#114/#115/#122 remain unmerged; review-only branches are evidence, not production changes. Current exact status: [handoff](HANDOFF.md), [QA](QA_REPORT.md).

## 2026-12-27: downstream stabilization, production assets and milestone 8/9 implementation

- #98 optional privacy-bounded Sentry monitoring (shipped disabled); #99 routine mobile notifications compact; #100 Zenith's eleven inward-facing shop bays and walkable pad routes; #101 five distinctive orbital visual identities. Combined corrected runtime 58/58, no browser/device acceptance claimed.
- #102 and incremental #106 add fourteen original optimized GLBs for surveyed Dominion/Zenith fittings, frontier/civic props, civilian animation and research craft (107 manifest records; native placement pending where not yet consumed).
- #105 five real Zenith decks with existing systems coverage and #109 eighteen bounded local cultural/transport scale exhibits; modular reuse, physical fixture paths, 91 lease/release events tested.
- #103 six Kharuun settlements and Acts IV–V with persistent outcomes; #104 contextual first-hour onboarding, retained opening/first-choice progression and rewards. Independent local campaigns preserved.
- #107 documentation reconciliation; final combined 59/59 deterministic plus ten focused jobs; explicit owner-deferred environment-only browser and hardware gates remain unperformed. No Convergence implementation or third-generation scope expansion.

## 2026-12-27: core stabilization, immersion and Dominion Quarter (#95, #96, #94, #91, #78)

- #95 `c55c71d`: concurrent-session save protection, cancel-safe transitions, graphics disposal and bounded asset streaming. #96 `97d6d06`: incremental independent audit documentation.
- #94 `947326d`: Chandra civic reconstruction, academy, campaign choices and Commonwater/Parallax orbit. #91 `8fb89f6`: twelve-cycle immersive narrative, optional decisions, flight navigation, relationship roster and commerce improvements.
- #78 `8529389`: four contiguous Dominion Quarter districts, Concord Road to Halden, lifts, tram and landmark visual placements. Three safe procedural visual fallbacks retained; unapproved Tacet history remains outside canon.
- See [QA_REPORT.md](QA_REPORT.md) for exact integrated test evidence; rendered/device checks remain explicitly outstanding. Production and rollback evidence: [release checkpoints](docs/RELEASE_CHECKPOINTS.md).

## 2026-12-27: taller flight Speed slider, Roll and Flip on the right (#93)

- On phones in flight, the Speed slider is taller (128px upright, 150px sideways) and Roll and Flip sit on the right in a row above Land.
- 53/53 deterministic Tier 1 jobs passed; layout computed from CSS values. Browser layout test and a physical phone not run.

## 2026-12-27: "Cast and models" on the title screen (#92)

- A title-screen button opens the asset workbench on the cast, with "Back to the game" or Escape to return. The game's frame loop pauses while it is open, and the longer menu does not clip the game name on short phones.
- Checked with software WebGL at desktop and phone sizes; full browser suite and a physical phone not run.

## 2026-12-27: metropolitan landmark kit and in-world asset dressing (#89, #88)

- 19 original government, Listener, transport and street landmark GLBs with reproducible source, 93 total asset entries and six workbench sets. Assets not yet placed in external Dominion Quarter.
- Existing library assets placed near-only across Ashwater, Forgotten Reach, wilds and Veyra/Kharuun orbital waystations with collision, fallbacks and lease teardown; touch workbench tabs swipe.
- Combined 53/53 deterministic, unchanged asset budgets and manifest regeneration; physical/browser acceptance pending. #78 remains WIP.

## 2026-12-27: galactic narrative and earned cinematic scenes (#90)

- 69 original optional chapter, companion, faction, Hush and orbital recollections unlocked by actual earned campaign state. Two Veyra/Kharuun comparison callbacks connect prior choices without gating independent campaigns or resolving open mysteries. Original master narrative, cue placement and cinematic direction.
- Combined five-world deterministic 52/52; browser/device acceptance remains outstanding. No Convergence implementation.

## 2026-12-27: Habes and reusable campaign cinematics (#85, #87)

- Added five Habes regions, royal court and three-act charter campaign, regional interiors, mediation, independent liaison, dated courier, luxury properties and ceremonial yacht/diplomatic station.
- Five registered worlds, 20 directed chart routes and independent Format-2 local campaign state regression. Reusable optional campaign cinematics provide local camera, accessible subtitles, skip/reduced-motion and checkpoint-safe restoration without changing prologue or rewards.
- Combined deterministic 50/50, unchanged baseline; actual browser/device acceptance pending. Production build remains rate-limited.

## 2026-12-27: Elyndra planetary checkpoint (#84)

- Six physically built archipelago regions, four-act charter, three outcomes, six distinct field studies, peaceful orbital recovery, two research docks, transport, commerce, residence, optional field companion and original regional wildlife/architecture. Combined deterministic 47/47; browser/device verification and wider polish pending. Vercel production rate-limited.

## 2026-12-27: five-world roadmap and Chandra checkpoint (#83, #86)

- Owner-approved five-world roadmap, original galactic canon and Convergence design only. Chandra adds Votive Capital, Lakecrest and Orchard Rise, diplomatic orbit, independent nine-stage political campaign, commerce and travel. 46/46 deterministic passed; browser/hardware pending; public deployment rate-limited.

## 2026-12-27: modular models, cinematic Phase II, Kharuun orbit and Zenith expansion (#79–#82)

- Eleven original modular GLBs for Zenith and the metropolis, 74 registry entries, bounded actual loader and three walkable model demonstrations (#79).
- Measured Horizon opening and closing cinematics, animated Valech bridge staging and flagship arrival; existing tutorial progression and difficulty preserved (#80).
- Sundial Works, commercial dock and the persistent Three Witnesses exploration route (#81).
- Zenith Crown of Commerce: connected six-stall market, eleven staffed merchants, two-level atrium, real commerce, property/aircar services, arcade and isolated sandbox (#82).
- Combined integration 45/45 deterministic checks passed, no baseline changes. Browser/device and GPU acceptance remain outstanding; production status must be verified independently because Vercel reported a build-rate-limit cooldown. [QA evidence](docs/archive/QA_REPORT_2026-12-27_pre-consolidation.md#four-pr-release-integration-2026-12-27).

## 2026-12-27: interface, orbit, Zenith and asset merges (#70, #72-#77)

- Shared sky: Veyra and Kharuun visible from each other's orbit (#73).
- Galactic Noir interface identity (#72).
- Copper Ledger Station and new Kharuun orbit routes (#74).
- Zenith Exchange orbital station and isolated RPG sandbox foundation (#75).
- Asset roadmap: flagship, cast, city, Kharuun, orbital and tavern model kits (#70).
- Mobile flight control layout and waypoint clearance (#76).
- Asset loader: phone memory budget and four loads at a time (#77).
- Recorded after the merges, with no new test run. Checks for each change are on its pull request.

## 2026-12-27: easier Uncounted Run tutorial

- One introductory fighter and two ground-stage opponents (one ground raider, one airborne drone), with slower movements, gentler encounters and a learning window.
- Mission checkpoints, relay, cutscenes, reward and save format retained. Later campaign difficulty unchanged.

## 2026-12-27: five-PR release checkpoint (#65, #68, #67, #66, #69)

- Integrated verification and Format-2 combined recovery tests (#65).
- 20 additional reusable 3D library models and modular command bridge workbench; 31 registered models total (#68).
- Glassway Terrace: second connected urban neighborhood, market, plaza, parking and upper walkway (#67).
- Kharuun Forgotten Reach region and Act III, road, Wind Ledger settlement and regional survey (#66).
- Single Begin story option, compact mobile HUD and subtitles, contextual touch controls and remappable desktop aim (#69).
- Combined deterministic 41/41 and focused follow-up tests passed; no baseline updates. Owner waived combined browser/physical-hardware release gates only for this deployment. [QA](docs/archive/QA_REPORT_2026-12-27_pre-consolidation.md#five-pr-release-integration-2026-12-27). No Phase II cinematic changes.

Newest first. "Live" means on `main`.

## Unreleased on feature/urban-densification

- Owner-approved 13-step sequence prioritizes Phase I densification, then the cinematic prologue; no prologue implementation on this branch.
- Mounted Exchange neighborhood prototype: widened boulevard and crossing, six solid street blocks, an actual provisions merchant, guarded elevated promenade, map footprint and local navigation. Deterministic checks passed; actual authenticated preview confirmed route map/taxi/waypoint and initial movement. Fixed overlook west-end approach; hardware, complete browser traversal and comparative neighborhood screenshots still pending.

## 2026-12-26, live: fleet/orbital expansion, shared asset library and Valech canon

- #62 owner-merged authoritative character design `f148f45` (no gameplay changes).
- #64 owner-merged `105053e`: centralized original GLBs, verified CC0 textures, manifest/licensing and isolated showcase. Hardware/visual browser acceptance outstanding.
- #61 owner-merged `47215c4`: distinct Kharuun orbit, Dry Measure/Red Lintel, public and faction orbital dispatches, salvage/mining/survey, hangar progression. Vercel deployment `dpl_BJwPGsuc2HXT4r3BHwPzpYk3gS6m` READY. 34/34 branch deterministic verification, 12/12 focused tests; production cloud browser reached boot only. No hardware or full gameplay pass claimed.

## 2026-12-26, live: Connected World (PR #58)

- Split Connected World into a dependent release milestone after stabilized PR #57; surface-district connectivity takes priority over Footings/underground expansion. The existing Anchorage apron now has a marked 185 m road and a claimable runabout with map navigation, parking and recall. Node verification passed; the six-link surface network is mounted including ten approved railing openings and a Pier pedestrian bypass, with bidirectional deterministic driving and walking. Normal browser and hardware acceptance remain open.

- Reconciled with main at `c95b92d`; all 33 integrated Tier 1 jobs passed and save parser compatibility was rehearsed. Browser/hardware release gates remain outstanding. Owner merged PR #58 at `df426cf`; production deployment `dpl_5wsALZ79Eh7RhgD9nkKLVF49rx5A` READY.

## 2026-12-26, live: consolidated development milestones (PR #57)

- Preserve independent contract bonus eligibility across faction changes and format 2 save reloads.
- Register Veyra and Kharuun travel destinations, atmospheric transitions and surface lifecycle callbacks. Add travel smoke coverage and update test fixtures.
- Reconcile the active documentation and move superseded handoffs and local-model instructions to the archive. See [QA_REPORT.md](docs/archive/QA_REPORT_2026-12-27_pre-consolidation.md#consolidated-development-pr-57) for verification.

- Preserve Kharuun Acts 1–2 campaign state and payouts, format-2 scoped recovery destinations, independent orbit registration and public/faction-aware fleet offer foundations.
- Share ground vehicle factory, ownership, parking and recall; preserve restored rovers during aircraft recovery and dispose their private model resources.
- Bound city descriptor caches, retain facade detail only when rendered nearby, and release city caches on departure; deterministic seed and collision parity preserved.
- Add unmounted road strip, mesh batch and portal-cut tools and verify the surveyed Footings–Undercroft proposal. No new road geometry or portal openings.
- Final stabilization: all 29 deterministic jobs passed; browser/gameplay and hardware budgets pending. Feature work moves to `feature/connected-world`; Owner merged PR #57 at `c95b92d`; Vercel deployment `dpl_EbGpJiNjvbuRkbZ8Ry59MxNNSEG8` is READY. Outstanding browser and hardware verification is recorded, not represented as passed.

## Merged since PR #46

- PR #47 integrated the Living RPG factions, progression, Kindling storyline and relationship prototype.
- PR #48 integrated geographic map layers, route guidance and touch map controls.
- PRs #50 and #52 added contextual opening tips, the early Court-form choice and open-city transition, and fixed orbital retry and onboarding defects.
- PR #53 added Left Ctrl as an alternative primary-fire input.
- PRs #54 and #55 added explicit testing tiers and persisted compact suite summaries.
- PR #56 merged the initial collapsible objective tracker. The adaptive HUD and major first-time player acceptance remain open.

## 2026-12-25, live: no lift waypoint at the start of a new game (pull request 46)

A new game no longer shows a lift waypoint in Halden Terrace. Lift doors are marked only in districts below street level (`js/liftmarks.js`): the Sump, Keelside, the Silt, the Undercroft, the Footings and the deep levels mark the same doors as before; Halden's freight lift top to Stillwater is no longer marked. Mission waypoints and the lifts are unchanged. New checks: `tests/liftmarks.mjs` (passed) and `tests/liftmarks.cjs` (browser, not run). Released at the user's word without a full suite run or a browser run.

## 2026-12-25, live: trustworthy test suite (pull request 45)

Tests and documents only; the game is unchanged. `tests/suite.cjs` now runs through `tests/runner.cjs`: every job has a hard lifetime (SIGTERM, then SIGKILL, including a browser in its own process group); a hung, killed, unstartable, incomplete or invalid job fails; a pass on retry is FLAKY and fails; time, death and stuck regressions fail; `--accept` saves the baseline atomically and only after a clean run. New: `tests/infra.cjs` (Node checks of the runner, in the suite as `node-infra`), `tests/live.cjs` and `tests/liveness.cjs` (real-time checks of the game's own frame loop, `live-desktop` and `live-phone`). `tests/lib.cjs` fails any process whose page raised an uncaught error; `budget.cjs` reports a missing heap as unavailable. Released at the user's word without a full suite run: no browser in that session, so the browser checks are untested (`QA_REPORT.md`, "QA infrastructure repair").

## 2026-12-25, live: unified visual integration

Brought the three unmerged graphics branches onto `main` (`orbital-visuals` and `visual-fidelity` were already live): the art bible and its direction (`docs/ART_BIBLE.md`, approved), the Halden Terrace urban kit (`js/urban.js`, `js/looks.js`: reusable facades, shopfronts, signs, light pools, used by Halden only so far), and the flight/orbit visuals (city-pattern far ground, skyline crown glow, haze band, nebula, procedural planet, tone-mapped sky). A `visual-critic` review of before/after screenshots across every environment (city, underground, upper air, orbit, Kharuun) found one regression it introduced: a magenta crown-glow colour off the game's palette, fixed to the Dominion violet already used at night. Its other two findings were checked against the screenshots and were not caused by this merge (a pre-existing crowd model, and a pre-existing space prop present in both before and after).

Verified on the merged code: syntax check, `quality.cjs` (all three settings, no shader errors), `budget.cjs` (no new failure beyond the desktop heap overage already on `main`: 272.8 MB vs the 245 MB limit, up from 256.5 MB before this merge, by the same margin already recorded for the Halden prototype), `flight.cjs`, `opening.cjs`, `kharuun.cjs`, `commerce.mjs`, `catalog.mjs`, `shop.cjs` — all pass. **The full suite was started but not run to completion before this release, at the user's explicit word, overriding the usual rule to run it first.** Partial results before it was stopped (28 of the suite's jobs): all passed except `gfx-2` (`rain-flight` draw calls at their limit, a pre-existing intermittent failure already recorded in QA_REPORT.md). Not run: the rest of the suite, a real phone or gamepad, independent QA.

## 2026-12-25, branch `claude/underground-wildlife-17981742937978` (subsequently integrated): underworld atmosphere and wild animals

- Sound: a fourth ambient bed, `underworld` (low pump hum, seeping water, slow pipe-creak), chosen in `arrive()` and `spawnAt()` for any `under` or `floor` place; four new effects (`drip`, `skitter`, `growl`, `bite`) in `js/audio.js`.
- Wild animals (`js/wildlife.js`, original species), only in the Footings, the Undercroft's deep levels (Sumpward Reach, Culvert Cross, Stillwater) and the Deeps: lamp-moths (harmless, scatter from the player), gutter-skitters (bolt when approached), and drain-hounds (`kind: 'beast'` in `G.ents`: rest, watch, warn, charge, bite for 9, break off; 55 hull, 14 xp). Made fresh on each visit; nothing new is saved.
- A Creatures page in the Codex (`creatures` in `CATEGORIES`, entries unlock when seen) and a closing banner for chapter 1 naming who holds the page.
- Shared code touched: one branch in `combat.js` (`beast` entries call their own `update`), one call in the frame loop, one category in `journal.js`. No change to rendering, lighting or post-processing.
- Test: `tests/wildlife.cjs`, added to `tests/suite.cjs`.

## 2026-12-25, live: the Underground campaign, chapter 1 "Names on the Wall"

The opening chapter of "The City Beneath" (`docs/UNDERGROUND_CAMPAIGN.md`, a 12-mission design; only this chapter is built). A job in the Sump underworld, offered by Vessa Crome in the Silt (`js/underground.js`, merged through `missions.js`, no new framework):

- Three leads from Tallant Voss (Silt), Dessa Quill (Footings) and Lusk (Undercroft), taken in any order across the lift network.
- The Ratchet yard in the Footings, with two ways in: spend two bottles of dock stout (bought at Mabry's stall) to bribe the guards and free Dannet Rove, or go in loud.
- A decision at Vessa: give the Registry page to the Kindling, sell it to the Syndicate, or keep it on the Floor. The choice moves standing and alignment and is kept in `G.flags.ug` plus a scalar flag; keeping it on the Floor adds the Choir sheet to Vessa's stock.
- Resumable: leads, the freed prisoner and the holder persist, so a death or a reload mid-chapter keeps progress. Saves stay on format 2 (`'ug'` added to `TABLES`).
- New test `tests/underground.cjs` (in the suite) plays the chapter through input events only, including a real death and respawn, a save and a reload.

Not built: chapters 2-12. The "Go in loud" fight and the Kindling and Syndicate decisions are not exercised by the test (`HANDOFF.md`).

## 2026-12-25, live: the dark-buoy errand can be finished (pull request 38)

- "A Light for the Long Way" never delivered its conversations with Vane or Odessa, so it could not be completed. It can now.
- The rivalry quest told you to set down at the Glass Market, then put its last meeting at the Canopy. The meeting is now at the market.
- On landscape phones the opening's lesson panel covered the top of the Speed slider. It no longer does.
- Several playtests that had fallen behind the game were brought up to date. The full suite passed 82 of 87 jobs on this code (`QA_REPORT.md`).

## 2026-12-25, live: Verdant Wells and Act 2, "The Price of Water"

A second region of Kharuun and the second act of its campaign (design in `docs/KHARUUN.md`). A road runs 1.5 km east from Ashwater into a green terraced valley: Verdant Wells, with round limewashed houses, a windpump over the square, a flume down from the spring, date palms and crop rows (instanced), and its own landing pad. Steward Ondrea Vael, the sluice-keeper Pike Hollin and the trader Sera Quillon (a new merchant) live there. Once Ashwater's cistern fills, Hadda sends the player east; the errand ends at the north weir with a choice, fight the Cinder Line or strike a bucket-a-day bargain, paid differently, and Hadda hears the terms. The playable ground is now a stadium round the Ashwater to Wells line. Also fixed: Ashwater's people were never added to the scene, so their talk prompts showed with nobody standing there. Tests: `tests/kharuun2.cjs` (in the suite); results in `QA_REPORT.md`.

## 2026-12-25, live: flying to Kharuun works again

The fix for the climb to orbit exposed a second fault: a ship arriving at Kharuun appeared above its ceiling and bounced straight back to orbit. It now arrives below it. Checked by flying in from orbit and climbing out of both planets.

## 2026-12-24, live: ships can leave Veyra again

The Kharuun release broke the climb to orbit: no space-capable ship crossed from the city to space by climbing, which blocks the campaign. Fixed, and checked by climbing out of Veyra and out of Kharuun.

Also fixed: on Kharuun the map listed Veyra's places and sold sky-taxis to them. It now shows Ashwater, the three landmarks and the mission objective. Calling your ship on Kharuun sent it to the city; it now comes to you. The cistern fills when "The Dry Line" is done. Closing the meter's question no longer loses it for good, and the troopers who answer a cut meter now fight. The driving screen no longer shows a wrong speed percentage, a Land button or a gun bar.

## 2026-12-24, live: Kharuun, a second planet (prototype, pull request 37)

A second planet prototype: Ashwater, a frontier spaceport, and the desert around it, reached from Veyra through the existing skip-drive/orbit mechanic. One settlement, one procedural desert region, three named NPCs, one merchant, one ground vehicle (the Dustrunner, a new `drive` player mode), one introductory mission. See [Kharuun’s design](docs/KHARUUN.md) and [QA evidence](QA_REPORT.md). Released at the user's word without a passing full suite run; what was run is in `QA_REPORT.md`.

Fixed after release: a ship can land in Ashwater (its people's prompts no longer replace Land), the planet shows from orbit, the map has an edge, and dying in the scavenger fight no longer counts as winning it.

## 2026-12-24, live: two of the deep-levels test's own faults fixed

- `tests/deeplevels.cjs` tried to sell a medkit from an empty pack, and walked back from the Listener hall by the generic pathfinder, which does not know the raised bridge deck and got the pilot stuck against it. No game code changed; all 15 checks now pass.

## 2026-12-24, live: Ring Run mini game at `/mini/`

Published at the user's word without testing. The main game's files are unchanged.
- Three courses: Halden Terrace on foot ("Halden Village" in the menu), a city flight and an orbit flight, with best times kept under their own key. It runs its own copy of the engine in `mini/js/`, including the unmerged Halden, flight and orbit visuals, and keeps the game's saves and settings in memory only.
- Not verified: no course has been flown or walked to the finish, and the on-foot Halden course has not been run at all. In one partial run the city course loaded, flew and counted rings.

## 2026-12-24, live (branch `fix/release-readiness`): drain draw budget and tests that play as a player would

Released at the user's word without a full suite run; what was run is in `QA_REPORT.md`.
- Stillwater on a phone drew 295 calls against a limit of 210; it now draws 205. Named characters below -250 m show within 70 m (was 160), the deep places within 420 m (was 900), and other districts are not drawn while the camera is inside a deep level, as in the Footings.
- Tests: the pilot can fight carefully (back off, dash, medkit), and the deep-level, interior and quest tests no longer refill health, page dialogue as a player would, and travel by taxi to a giver in another district. The suite gives the long jobs the same time allowance as the quests.
- Known: `deeplevels` (the leap across the last gap) and `interiors` (the garrison fight) fail on this code; both also fail without the draw change. Not diagnosed.

## 2026-12-24, live (pull request 28): commerce and inventory

Released at the user's word without a full suite run on this code; what was run is in `QA_REPORT.md`.
- 38 merchants on one merchant screen, street stalls for eleven, shops as a map filter.
- A larger item catalog with rarities, new gear slots and timed food and drink; an inventory with search, sorting, comparisons, quick slots and a ship locker. The pause menu reaches it, so touch screens can.
- Keepsakes from chapters and longer jobs; freeing a district opens new stock.
- The map shows distances again and offers taxis only where they apply.
- Saves stay on format 2.

## 2026-12-24, live: the grain run and "Beaten to it" no longer crash

Released without a full suite run; what was checked is in `QA_REPORT.md`.
- Both quests stopped the game once their barge or chase step came up. A saved run that was stuck this way now loads and continues.

## 2026-12-24, live (18:42 UTC, pull request 24): side work kept

Merged without a full suite run; what was run is in `QA_REPORT.md`.
- A running board job, side quest or calling chapter is saved and resumes after a reload from its last checkpoint.
- Going down rewinds a board job or side quest to that checkpoint instead of ending it. Street events, the breakers' pit and bounty warrants still end.
- Saves stay on format 2 with two optional fields (`job`, `hstep`).
- Known: the grain run and "Beaten to it" throw once their barge or chase step is up (a fault older than this release), and because the job is now saved, a reload does not clear it. The fix is in pull request 22, not merged.

## 2026-12-24, live (18:40 UTC, pull request 23): minimap and map screen

Merged without a full suite run. The pull request reports the syntax check, screenshots and `tests/map.cjs` passing on an earlier base.
- Minimap: a round dial with building and structure footprints that turn with you, a radar sweep, a north marker, a range label and rim arrows for targets off the dial.
- Map screen: new background and grid, pill labels, marker glow, a north compass and a scale bar.

## 2026-12-24, live: the Footings

Released at the user's request without a full suite run; what was run is in `QA_REPORT.md`.
- A ground level: the Footings, a walled district on the city floor directly under the Sump, with a square, streets and people about.
- Five lifts down and back: one from the Sump, two from the Silt, two from the Undercroft.
- Three named characters, a vendor, two jobs ("Lights out", "The pump head") and a Ratchet gang.
- The map draws the Footings just south of the Sump with a dashed link. No ship calls or taxis down there.
- Saves stay on format 2.

## 2026-12-24, live: operation verification

Released at the user's request before a full suite run on this code; what was run is in `QA_REPORT.md`.
- Street encounters and muggings come up only where somebody can stand. Before, 35 of 120 sampled places at the Court, the Sump and Halden were inside walls or past an edge.
- The wanted level survives a reload, as a search that can be escaped. It is dropped in orbit, after dying and at a checkpoint that restarts a fight. Saves stay on format 2 with one optional field.
- The errand "A Light for the Long Way" names the item the shop sells: a hull patch kit.
- Tests: `silt`, `trade`, `character`, `loose`, `encounters`, `npc`, `silencer`, `safehouse`, `garage`, `duel`, `hangar`, `aloft` repaired; weak checks in `deeps`, `quests`, `deeplevels` and `interiors` made stricter; new `tests/tour.cjs` for screenshots.
- Four agents may run at once.

## Earlier documentation and tooling checkpoint

- Licensed asset files allowed under `assets/` (none added yet); the asset researcher can download them; three agents may run at once. No game code changed.
- Documentation reconciled: one hierarchy, superseded plans moved to `docs/archive/`, commercial and visual documents split out, obsolete branch references removed. No game code changed.
- Agent workflow for development sessions: nine agent definitions in `.claude/agents/`, delegation limits, `AGENT_WORKFLOW.md`. No game code changed.

## 2026-12-24, live (15:51 UTC, pull request 15): stabilization

Released without a full suite run.
- Choosing to fight the trade raiders no longer crashes; test repairs for `trade`, `deeps`, `quest-heist`, `quest-rescue`, `fleet.mjs`. `silt` still fails on its name-tag job (see `QA_REPORT.md`).

## 2026-12-24, live (15:06 UTC, pull request 12): deep levels and interiors

- Deep levels: Sumpward Reach, Culvert Cross and Stillwater along the long drain south of the Undercroft; two syndicate dens (the Brass Hand, the Gutter Choir); a Listener hall that needs the Hush; lifts to the Sump, Keelside and Halden; jobs `deepdebt` and `deepflood`.
- Interiors: three cantinas, two shops, an apartment behind each safehouse door and the Ward garrison, whose clearing takes the Ward post.
- Browser tests for both were written and never run (see `QA_REPORT.md`).

## 2026-12-24, live: Dead Weight, the Undercroft, trade and side quests

Released with known test failures; see `HANDOFF.md`. This release also carried the Living City work below.
- New opening flight, "Dead Weight", in place of the rings.
- The Undercroft, reached by a stair from the Silt.
- Six markets with price events, a price board, customs and raiders.
- Five side quests: a heist, a rescue, an investigation, an escort and a rivalry.

### The Living City (built untested, shipped in the release above)

- Touch flight: a Speed slider sets the throttle and it stays there; before, steering forced it to cruise and only Boost changed speed. Boost returns to the set speed. New Flip button, the Fire thumb also aims, a released stick centres at once, and Roll and Target no longer overlap on a sideways phone.
- Safehouses in five districts, with a shared stash, wardrobe, bed, trophy wall and travel between rooms.
- Garage: give a hijacked car new plates and keep it, call it, respray it or sell it.
- Silencers: hunters with violet blades who come at wanted level 5.
- "A Light for the Long Way": an errand from Halden to the Tether Spire, orbit and home. It is saved step by step, and its buoy stays lit.
- The Silt: a dredging works on the city floor, with three folk, three linked jobs and a lift to the Sump.
- Undertow, a bluffing card game with four locals. Six time trials at Jinx, against a ghost of your best run.
- Crowd routines, witnesses and fencing duels; daily and weekly contracts; photo mode (from the commit messages).
- Throwing: pull lifts a crate or a lump of wreckage, push throws it.
- Liberation: a checkpoint, comms mast and barracks in each of eleven districts. A freed district has no patrols, cheaper shops, Kindling fighters and amber flags.
- Tests: `loose`, `liberation`, and `budget` with phone and desktop ceilings.
- Saves: a slot that cannot be read is shown as damaged, or as made by a newer version, instead of empty, and a new game asks before replacing it. Each slot keeps a backup from the last time it was opened; Load game can restore it. Unreadable data is set aside, not deleted. Leaving or hiding the page saves, unless another tab has played the slot since. A save the browser refuses to store says so; export still works then. Save data of the wrong shape inside flags, upgrades or cargo is dropped. The format is still 2: older saves load, and older builds can read new saves.

## 2026-12-24, live
- Closer orbit with traffic lanes, a docking queue and the Spindle; four sky platforms with five jobs.
- Pack of stackable items; hangar with several ships, paint and modules; the Heron.
- Listener echoes and lost crates; map filters; dialogue checks.
- Baton guard; troopers that flank and give ground to the blade.
- Orrery Collegium, the Quiet Ward, Keelside; eight street encounters; hijacking; townsfolk who can be hurt.
- Stillblade, Hush powers and quest line; levels, skills, gear, alignment, standing, crafting, journal.
- Three save slots with checkpoints, export and import; offline play; Three.js and fonts served locally.
- The Anchorage, the Hollow, Ember Foundry, Lantern Pier; cloud decks; district music.

## 2026-12-23, live
- Shield trooper, marksman and gun drone; scattergun and longbolt.
- City detail, bigger explosions; barrel roll, dash and close-flying boost; touch steering fixes.

## Pending corrective integration

[Audit findings and verification](docs/INDEPENDENT_AUDIT_FINDINGS.md)
