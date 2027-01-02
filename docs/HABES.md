# Habes — independent charter monarchy

**Release status:** #114 parity work remains separate; no environmental or commercial parity claimed. See [current handoff](../HANDOFF.md) and [QA](../QA_REPORT.md).

PR #85 and #91's Open Invitation/reception reflections are merged; the local charter outcomes and optional content are playable slices, not full device or commercial acceptance. See [QA](../QA_REPORT.md).


**Owner-directed provisional fifth planet, 2026-12-27 UTC.** Habes and its local names are original working proposals. The earlier three-planet sequence is superseded for this independent development branch by the owner’s instruction to develop Chandra and Habes in parallel. This is not a declaration of completion of the full universe milestone. Canon coordination: see [canon index](lore/CANON.md); the Hush, its builders and origins remain unresolved, and the project’s existing characters and history are unchanged.

## Identity

The Kept Crown is hereditary in principle but subject to a written charter. Every resident can petition, including people outside noble houses. The succession register is duplicated in an independent Charter Office. House Aulren tends reservoirs, public gardens and estates; House Tessivar runs passenger services and commerce. Both provide public infrastructure and both can benefit from a badly written rule. The Crown has its own interests; no house or Crown allegiance is mandatory.

The original visual language is gardens, ivory masonry, verdigris roofs, brass, ivory signage and teal/jade light. Colonnades and public petition courts are open at street level. The palace is an open, walkable complex, not the silhouette of any existing media property. Civilian orbital life uses an original winged palace station and a small ceremonial hull derived from the existing shared civilian capital types, never a borrowed design.

## Places and playable interfaces

- **Glassmere:** seat of the Kept Crown; central public avenue from player/ship landing plaza to a roofed audience gallery (with separate Charter Office and public witness positions), reflecting pools, garden residence, Atelier merchant, transport office and a crowd. Public bypass routes connect all secondary plazas without crossing the palace, pools, parking pads or garden furniture.
- **Aulren Terrace:** maintenance ledger, House Aulren envoy, paved landing pad, small open stewardship pavilion.
- **Tessivar Quay:** passenger ledger, House Tessivar envoy, passenger stores, craft/repair, landing pad.
- **Silverfall Retreat:** hill garden, scenic waterfall, receipt for independent review, landing pad.
- **Quiet Isle:** public lodge and a small resort-style pavilion, landing pad. The ocean and remote mountain rim are scenic; island and coastal geography are stylized rather than a swimming or boating simulation.
- **Marrowlight Exchange:** public orbital docking, passenger shop, innocent public transit clock reading and one credit/XP reward; no allegiance required.
- **The Amber Sill:** small original ceremonial yacht with a public dock and gallery (shared lighter hull; not an owned vessel).

The same registry handles all planetary arrival/departure and skip routes, the map shows regions and road lines, local ground rover uses the shared parking, ownership and recall logic. There is no special new flight or commerce engine. All roads use the same sampled collision floor. The residence uses the shared property interface, registered through `registerResidence({id,zone,name,price,blurb})` and opened by a physically authored caller-owned prompt via `visitRegisteredResidence(id,pl,front)`. Non-city homes deliberately omit teleport travel. Inventory stash/wardrobe/trophies remain the existing shared systems. Three proven centralized GLB modules are leased on near approach with authored fallback/collision envelopes; model refusal or late arrival does not remove basic furnishings or collide with traversal paths. Planet-local geometry, handles, actors and leases are unloaded on departure.

## Independent campaign: A Crown Held in Trust

1. **The Unwritten Seat:** accept public witness work from Regent Mirren Ashvale. Read two contradictory copies of the succession register, then return with the evidence.
2. **The Price of Passage:** review the Aulren maintenance account and Tessivar passenger account at their actual physical sites, then present both to the Regent. Separate original observations from political claims.
3. **A Charter for Tomorrow:** Archivist Sena Rell certifies one of three lawful resolutions. Close the account with the Regent for 1800 cr and XP; no house membership or other campaign completion required.
   - `audit`: independent auditors and a public register.
   - `joint`: joint house stewardship with published limits.
   - `crown`: continuity with a time-limited review.
   Persistent ending changes the responses from Regent, registrar and independent petitioner Dara Vos, and modifies their relationship values and shared Free Traders standing. Dara can share independent dispatches for an additional once-only reward. An optional, one-time independent review visits Silverfall and returns its receipt. Orbital clock review is separate.

Format 2 retains its version. New optional `flags.habes` local state is sanitized when first read: `step` 0–7 (completed at 7), `evidence` bit mask 0–15, `choice` audit/joint/crown or null, `review` 0–3, optional shared ground records. Shared `flags.homes.own` ID `habes-glassmere-residence`; `flags.rel` IDs habes-dara, habes-sena, habes-mirren. Shared orbital ledger namespace `habes-orbit`, keys passenger-clock and marrowlight-review; shared one-time reward keys prevent repeated reward. No other planet’s story or consequence is required or overwritten.

## Orbital services and public records

Marrowlight Exchange has its original Passenger Stores and clock witness desk beside the arrival pads. Threadneedle Light has its original supply counter and **A Lamp Adrift** dispatch beside its own pads. Both stores sell consumables and supplies and expose the shared repair and crafting services. Threadneedle’s aft mess, chart table and Pilots’ Thread race remain reachable through the original passage.

Use the chart to select Marrowlight, the Amber Sill, Threadneedle Light, the Passenger Clock and the Fleet in Review observation approach. Independent pilots can read the Passenger Clock for a Marrowlight receipt, read the Amber Sill’s aft gallery manifest and file its diplomatic copy, or recover Threadneedle’s drifting buoy log and turn it in at dispatch. Once both the diplomatic copy and buoy dispatch are settled, reopen Marrowlight’s diplomatic register and choose **File the public passage audit**. This optional comparison saves a journal entry and Codex page once in the existing Format 2 orbital ledger under `habes-public-passage-audit`. It awards no extra payment and requires no court outcome or house affiliation.

Civilian garden shuttles, provisions tenders and lamp couriers serve separate approaches. Traffic uses the existing four-ship ceiling. Completed flights are retired, and orbit refresh or departure clears remaining ships. The Pilots’ Thread next gate takes marker priority while the race is active. The court order becomes visible again when the race ends or is withdrawn.

The four relocated services have collision-checked walks of under 35 m from a parked Kestrel’s standard disembarkation point. `node tests/habes.mjs` covers the walks and returns, purchases, the buoy dispatch, saved audit and civilian cleanup. `node tests/habes-court.mjs` covers the registered court marker, safe approach and journal/save progression. The focused desktop software-browser fixture `node tests/habes-orbit-browser.cjs` seeds the court stage and inbound station pose, then uses normal navigation and station inputs. Physical-device evidence remains open.

### The Lantern Watch and the road at night

From your own capital ship, the fleet menu offers two Habes actions: **The Lantern Road**, a convoy of three liners across the dark side of the road with the Crown's Lantern Watch beside you, and **The Stolen Guest Ship**, a liner to disable and board rather than sink. The watch flies the Crown's own hulls and colours, defends rather than hunts, and never fires on you unless you fire first. Data and rules: [orbital defence and fleet actions](FLEET_ORBIT.md#orbital-defence-and-fleet-actions).

### Open Passage Dispatch

Ask Ellin Varo at the passage board beside the Marrowlight arrival pads. The daily route alternates between a bonded lamp-provisions inventory for Threadneedle Light (210 credits) and a certified passenger roll for the Amber Sill (180 credits). Use the chart to locate Public Transfer Hold, slow to 48 m/s or less, and hail the garden shuttle within 95 m. Its pilot hands over the sealed packet and resumes the scheduled lane. The receiving desk beside the destination’s pads countersigns it. File the signed copy with Ellin for the fee and 45 XP.

An unfinished dispatch survives departure, midnight and save/reload. Returning a signed copy consumes that UTC day’s opportunity. Withdrawing clears the current dispatch and pays nothing. The first completion of each route earns Ellin’s trust and unlocks the bonded-passage Codex entry. The board keeps a count of completed receipts. The shuttle uses Marrowlight’s existing civilian traffic slot, and the three arrival counters use the native capital geometry batch. Court, race and survey objectives retain priority over the dispatch marker. The work is specific to Habes’s quay-seal agreement, so Zenith continues to offer its own independent passenger contracts.

## Acceptance and outstanding scope

`node tests/habes.mjs` exercises the actual generated environment and registered collision, roads, every landing and interaction location, dialogue handle progression, all ending states, optional review, shared residence ownership (including legacy Sump and Zenith), runabout ownership, scoped format-2 save, orbital dock floor/handles, slow observer gate, once-only reward and asset loading/teardown. The static surface scene is 17 mesh draws and 51,234 triangles before characters, vehicles, sky and shared effects.

Device-backed acceptance is still needed. Smoke fixture commands: `VB_HARDWARE=1 node tests/habes-browser.cjs` and `VB_HARDWARE=1 node tests/habes-browser.cjs touch`; both use normal Skip drive and atmospheric descent, then a landing fixture followed by actual input walking and audience dialogue. Run `VB_HARDWARE=1 node tests/budget.cjs phone` and `VB_HARDWARE=1 node tests/budget.cjs desktop` for the existing whole-game ceilings. From a copied save, travel from Veyra orbit through normal map Skip drive to Habes; approach Marrowlight, dock normally and walk to the store and witness desk; depart, read the clock below 48 m/s, return and verify the one-time reward. Descend to Glassmere with ordinary controls, land, walk from the plaza to the regent (go through the public avenue), read both evidence copies, use the road or land at each outer site, complete the compact, choose one resolution and verify saved results. Buy and recall the shared runabout, buy the residence and inspect stash/wardrobe, save and reopen the slot, depart and return, inspect actual model dressing, test opposite branches from copied saves. Repeat on desktop, iPhone/iPad, verify normal flight/touch controls and compare full budget report against unchanged ceilings. Capture screenshots from palace street, coast, orbit approach, hangar and courtyard. No browser or physical GPU pass is asserted here.

This bounded local campaign plus populated capital/secondary landings is a first complete regional slice, not an entire finished planet. Larger bespoke palace interiors, fully explorable unique royal yacht models, more detailed mountain/coastal/island settlements, deep companion missions, dynamic political society and expanded repeatable activities require later implementation. Preserve the original proposal, local save IDs, and all unresolved Hush mysteries.

### Continuing galactic-space-opera design

Original large-scale civic history, a court of competing lawful traditions, political consequences through several generations, a passenger economy and a distinctive ceremonial culture are the direction for later acts. Optional new chapter strands should build on the recorded result rather than forcing the player toward a single faction. The canon worker owns any future cross-planet history or campaign consequences; Habes's customs and names remain proposed pending that reconciliation.

## Second checkpoint — public council, regional services and daily civic life

After the main Crown outcome is saved, **The Two Keys** opens an independent council mediation. The court clerk asks for three physically separate evidence papers inside the Aulren stewardship office, Tessivar passenger office and Silverfall waterfall observatory. The player returns to a furnished public council room and may record a separate claimant ledger, a jointly held service trust or defer the disputed renewal to an open hearing. None changes the original Crown ending, and none requires membership of a house. The resolution is reflected in two house envoys' dialogue and independent relationship values; a once-only 650 credit/XP reward closes the settlement.

Dara moves from the Glassmere petition court to a Quiet Isle appointment after mediation closes. The player may appoint her as their local charter liaison or retain independent routes. This affects relationship standing and future dialogue; it is a narrative companion appointment, not a simulated combat follower or interplanetary crew member. Existing shared relationship state adds `habes-vey` and `habes-neris`.

The public courier office provides a repeatable **Daily Public Dispatch**: collect a signed Aulren docket, then a Tessivar docket, and return both for 160 credits, XP and a consumable. The single bounded UTC-date record rolls over the next day and rejects rollback to earlier days; an unfinished route persists across save/departure on its recorded day.

The royal council, Aulren records office, Tessivar passenger office, Silverfall viewing room and Quiet Isle salon now have their own collidable furniture, signs and visible doorway routes. Silverfall and Tessivar add purchasable residences through the common property registry. Quiet Isle offers a real resort merchant and free-play Circuit Garden-derived table using the existing canonical game rule, with one local first-win reward (60 fictional credits), no stake. Amber Sill's public aft gallery now has actual ceremonial furnishings, an ordinary diplomatic manifest, and a separate once-only 290-credit public-copy return at Marrowlight.

New optional `flags.habes.civic`: `mediation:{stage:0–4,papers:0–7,resolution:'ledger'|'pool'|'defer'|null}`, `liaison:'guide'|'independent'|null`, `dispatch:{day,stage:0–4}`. The original `step`/ending remain authoritative for future galactic convergence. New shared property IDs are `habes-silverfall-suite` and `habes-tessivar-berth`; new shared orbital operations are `amber-sill-manifest` and `amber-sill-copy`. No schema version change.

Additional browser acceptance: enter each of the five furnished rooms through its actual doorway, complete The Two Keys without altering the prior end-state, choose a liaison appointment, buy a secondary residence, complete the daily courier twice only after a real UTC rollover, open and play the free-play table on desktop and touch, and dock the Amber Sill to read its passenger manifest before returning it to Marrowlight. Capture the court, records halls, observatory, lounge and yacht. Physical device and browser evidence remain outstanding.


## Hour 6 — The Open Invitation (overnight draft #91)

After The Two Keys and either of Dara’s liaison paths, Quiet Isle offers an optional reception dilemma. Hear Vey at Aulren and Neris at Tessivar, then recommend a public gallery for residents or separate house audiences with published guest lists. Deferred decisions stay open, the objective points to each envoy and back to Dara, and all three contacts remember the outcome. Each choice affects existing relationship events once; no credits, XP, new geometry, house allegiance or change to the Crown outcome. The bounded optional reception record in `flags.habes.civic` is sanitized on read; Format 2 unchanged. The reception is a political dialogue outcome, not a simulated ceremony. Browser route: after mediation, choose either liaison, accept at Quiet Isle, follow the markers to both envoys, return and choose, leave/return and reload; confirm all three callbacks and unchanged Crown ending. Physical device verification remains outstanding.


### Overnight Hour 10: earned Quiet Isle reflections (draft #91)

After The Open Invitation, Dara offers the matching optional scene, **The empty chair** (public gallery) or **Two invitations** (separate audiences). Each uses the shared cinematic director and existing seen-history gate; no scene changes the Crown, service settlement, reception, credits, XP or relationships. The conversations anticipate the future reception rather than simulate it. Deterministic invitation/skip/reload checks passed; rendered and device acceptance pending in QA_REPORT.md.

### Northern Public Promenade (parity draft #114)

A continuous, public north road directly connects Aulren and Silverfall through their existing regional junctions; the mapped 740 m route is 38% shorter than going through the Glassmere bypass (1194 m). It uses shared road-plan strip geometry, existing terrain and map data, collision floor and runabout controller. The map's named roadside waypoint does not offer teleport. Existing locations, landing pads and campaign/save identifiers stay unchanged. Draft checkpoint `19f7bfd` tested actual shared driving both directions and sampled walk lane clearance, `node tests/habes.mjs` + `node tests/asset-places.mjs` pass. 25 static surface draws, 68,640 triangles, 453 colliders; no rendering/hardware claim. Required browser acceptance is ordinary drive/walk in both directions with map waypoint, turns, arrival clearance and road surface/terrain inspection, plus the existing budget/device commands above.

### Southern Public Promenade (parity draft #114)

The new 634 m Tessivar–Quiet Isle route connects the original two provincial junctions directly without Glassmere (799 m previously, 21% shorter). Same shared route layer, existing map, clear floor and runabout controls. Both northern and southern roads now verified in both directions with actual controller movement, sampled walking clearance, and all existing route/landing/save/campaign assertions. `c090731`: focused Habes and asset-places passed, 25 static draws/68,248 triangles/450 colliders; retain existing hardware/browser test commands and add both direct roads to the rendered walk/drive checklist.

## Visual reconstruction, 2026-12-28 (PR #151)

Graphics first, as the owner asked. Baseline and after pictures come from `node tests/habes-gfx.cjs <tag> [phone] [orbit|surface|name]`: twelve fixed views (five regions, palace interior, descent, approach, station, yacht, fleet).

- **Materials** (`js/habes-look.js`): dressed ashlar on pale stone with brass sheen, noise-shaded lawns and forest, moving deep water with a sky-coloured edge. Shader work on the standard material only.
- **Ground** (`js/habes-terrain.js`): one polar mesh sampled from `height()`, which now continues past the fence. Habes stays an island (PR #150's rule: everything past r 995 is seabed): a narrow ring of forested peaks rises behind the northern fence and falls as sea cliffs, and the south runs down a beach into the sea (`SEA` -22). It replaces #150's square coastal plane, scenic sea and hill blobs; the island test now finds the mesh by name. Tessivar's inner harbour (`BASIN`) and Quiet Isle's lagoon (`LAGOON`) are real hollows in the floor, so collision matches what is drawn.
- **Glassmere** (`js/habes-palace.js`): the royal residence and Crown Spire, side wings kept north of z -60, dome lantern, front attic and pediment; audience hall ceiling, chandeliers, banners, throne and witness benches; lanterns, statues, cypress rows, beds and fountains; villas in the gardens and estates beyond the ring road.
- **Regions** (`js/habes-regions.js`, vocabulary in `js/habes-kit.js`): Aulren manor, glasshouses, fields and orchard; Tessivar harbour, piers, moored craft, terminal, shuttle apron and waterfront houses; Silverfall cliff, high falls, observatory and estates; Quiet Isle beach, cabanas, palms, water villas and resort hotel; countryside planting and road lanterns.
- **Orbit**: Habes's own shader planet (`js/habes-globe.js`), matched on the owner's ask to how the books describe Hapes: large oceans, grasslands and forests, high ranges, ice caps, a few planned cities lit at night, then, by the orbital palette hotfix (`fix/habes-orbital-palette`), recoloured to the approved champagne-gold and opalescent jade world: champagne-gold landmasses (#D9BC80) on deep jade seas (#318C86) with turquoise coastal shallows (#91E1D1), ivory cloud (#FFF4DC), a warm golden limb halo (#FFE4B0) and a dark petrol night side (#082F35) with restrained civic lights, with seven moons; the same field drives the distant disc painter (`paintHabesGiant`) and the sky's atmosphere, dusk and glow tints, and the Lantern Drift nebula (`js/habes-mists.js`) now uses jade rather than violet; geography is unchanged. The Lantern Drift, an ionized nebula with faint discharge filaments, the Fleet in Review (`js/habes-fleet.js`: one Coronet court carrier, four Trellis frigates, two Vesper yachts, instanced, coarse collision), Marrowlight Exchange and the Amber Sill with attached royal architecture in place of the floating slabs and an ivory remap of the shared hull.
- **Budgets**: after merging #150, static surface shell 25 draws and 98,962 triangles (test ceiling 25 and 100,000; roads share the architecture batch and all water is one draw); phone budget run passes (`habes-palace` 107 draws, 201k triangles; `fly:habes-orbit` 31 draws, 75k).
- **Not done yet**: the residence and spire are not enterable; no hardware GPU or real phone check; no independent visual critic.

## A Crown Held in Trust, part two (`js/habes-court.js`)

Opens on its own once the first campaign is closed (`flags.habes.step===7`) and needs no other world. State is the optional format-2 table `flags.habesCourt`, cleaned on every read by `cleanCourt()`; transitions are pure in `courtAct()`.

1. **The Second Register**: read the archive charter (hall lectern) and the Silverfall star almanac; the scraped third line is the harbour pilots.
2. **A Compact of Two Houses**: hear Steward Halric Aulren (Aulren manor) and Lady Corvane Tessivar (Tessivar terminal).
3. **The marriage**: Wenna Aulren or Tarn Tessivar; witness a betrothal, help them refuse, or carry letters.
4. **The Pilots' Claim**: harbour master Odile Varre, then the Ashvale ledger behind the throne; recommend a third seat, a written role, or no change.
5. **The Fleet Without a Master**: select Fleet in Review on the orbital chart, then fly slowly (≤60) within 520 m of the formation center to read the unsigned order. The chart and HUD highlight a clear observation line aft of the fleet during this step. Skip drive arrives outside observation range, and the observation saves automatically once earned.
6. **Publish or seal** the order at the archive lectern.
7. **A Crown Held in Common**: the renewal council gives one of four endings (The Third Seat, The Joined Houses, The Quiet Crown, The Written Balance), adds a line for the first campaign's choice, and pays 2,200 credits and 3 sunfruit once.

Lasting marks after the council: a pilots' chair in the hall, a betrothal banner, a published-order plaque in the forecourt. Five new relationship contacts (habes-halric, habes-corvane, habes-wenna, habes-tarn, habes-odile) and three Codex entries. Test: `node tests/habes-court.mjs` (clearance of every court spot, the full walk with the orbit step, all four endings, single payout, save cleaning).

## The First Petition — consequence after the renewal

After the existing second Crown campaign closes, visit Harbour master Odile Varre at Tessivar Quay. The first practical berth petition follows the actual prior pilots' seat, written role or refusal and the existing marriage/unsigned-order outcomes; it never reassigns those votes or publishes a previously sealed order. Wenna's reservoir account and Tarn's passenger account are heard at their original places in either order. Return to the existing Glassmere renewal council and decide between a public waiting list with declared exceptions, or a time-limited witnessed pilot rota. The player then revisits Odile to witness the enacted register; only then does the single bounded field reward pay. The policy remains visible in all three named contacts' responses and through a distinct earnable Codex entry and existing relationship events. The five original court contacts now register their proper labels/world in the shared relationship panel, including prior earned memories.

The optional validated `flags.habesCourt.petition` record stores the stage, independent accounts, captured Convergence precedent and practical ruling; existing court state, local campaign choice and wider `flags.convergence` remain unchanged. Completed Habes Convergence crest/plain choices enrich Odile's opening; local-only/legacy saves may take the petition without that campaign. No new world, room, NPC, geometry, asset, fleet system or Hush revelation. Zenith native political exception: shared dialogue, journal, grant and relationship systems reused; the petition depends on the actual Habes court and local accounts.

Focused deterministic `node tests/habes-court.mjs` and `node tests/habes.mjs` pass both policy options, actual callbacks, no duplicate payment and save preservation alongside prior court/transport/scene gates. Registered ordinary desktop/phone fixture `habes-first-petition-*` uses explicit existing regional landing/recovery starting points then actual controlled approaches/interactions; full flight replay and physical-device proof are not claimed. Hosted evidence pending.

## Corrowmere, the pilots' isle (PR #287)

A second island, reached from Tessivar's harbour road over the Long Mole, on foot, by runabout, by ferry or by ship. It belongs to the pilot families whose seat the Second Register story recovers, and it builds on that outcome without requiring it.

**Places.** Lanthorn, a harbour town on four terraces (Pilots' Guildhall, infirmary, inn, chandlery, boat shop, school and the purchasable Pilots' Loft, all open and furnished); Ashvale House with its gallery, study, orangery and hedge maze; Emberwell Baths; the Sallow vineyard terraces; Lampfell lamp station; the ruined Struck Quay. Four have landing pads. In orbit, Threadneedle Light is a third dock with a mess, a chart table and a supply counter.

**The Dark Lamp** is the island's main story, eight steps and three endings. The levy pays for five shore lamps and four burn; the fifth levy has quietly kept an infirmary open. `audit` returns the money to the lamps and the beds are charged for, `trust` splits it, `quiet` lights the lamp and leaves the book shut. Each ending relights the fifth lamp, changes posted local prices, five relationships, the treatment fee and later dialogue. **The Last Skiff** decides what an unfinished pilot boat is for; one answer makes the ferry free. **The Drift by heart** is a three-part listening puzzle at the school.

**Reasons to return.** The timed lamp round (longer and better paid once the fifth lamp burns), the day's blend at Sallow, the ferry, the baths, five hidden discoveries, and the Pilots' Thread, a nine-gate timed flight from Threadneedle Light with a three-stop survey of the Drift.

**Structure.** `corrowmere-data.js` is pure (land, roads, limits, story state) and is what terrain, collision, map and tests share. `corrowmere-ground.js`, `-kit.js`, `-look.js` and `-scene.js` draw it; `corrowmere.js` holds the people and work; `habes-drift-station.js` the orbital dock. The isle is one coarse skyline until a visitor is within about 1,080 m, builds one stage per frame on approach, and is released past 1,260 m. There is no new engine: dialogue, commerce, relationships, residences, runabouts, codex, docking and flight rings are the shared ones.

**Saves.** Format 2 is unchanged. Optional `flags.corrowmere` and `flags.habesThread` are cleaned whenever they are read.

**Zenith.** Reasoned exception: these are native island institutions with their own prices and politics. The Zenith Exchange already covers general commerce, lodging and leisure, and gets no duplicate.

**Assets and plugins.** All geometry and materials are original and made in code. The generation plugins named in the plugin-first gate were not available to this session, so nothing was generated, bought or imported.

**Evidence.** `node tests/corrowmere.mjs` walks 1.03 km2 from the mole with the game's own collision, reaches every prompt, lamp and pad, drives a runabout over the mole, through the town and up Lampfell, solves the maze and plays all three endings. `node tests/corrowmere-browser.cjs [touch]` lands, walks, accepts the story by real input, reloads the save, docks at Threadneedle Light and flies the Thread. Views: `node tests/habes-gfx.cjs now "" isle-` and `drift-`. All of this used software rendering; no physical device has been tried. JS heap on the phone profile reached 257 MB in Lanthorn against the shared 260 MB ceiling, so there is little room left until #285 lands.

**Native surface-overlap repair.** After Corrowmere integrated, the unchanged full surface-overlap guard reproduced 31 visible-face pairs / 3,005 m² against its existing 45 m² ceiling on both release candidate and current main. Two real render ownership conflicts were isolated: the main ocean substrate and Corrowmere coarse terrain drew a duplicate deeply submerged sea floor, and Tessivar quay apron overlapped polar terrain. The repair removes only the redundant deeply submerged local triangles and clips the polar terrain exactly to the paved quay footprint, using the canonical floor at added boundary vertices. Existing coarse/detail island silhouettes, sea surface, apron, collision, routes, quests, commerce and saves remain unchanged. Focused unchanged guard now passes with 14 pairs / 39 m²; direct rays verify sole shared seabed at the three original locations in both streamed stages and continuous apron with no gaps outside its boundary. Habes native scene: 25 draws / 99,452 triangles; Corrowmere: 19 draws / approximately 376k triangles. Native Habes and Corrowmere tests pass, including all 75 prompts and all endings. No new software-rendered screenshots or hardware evidence claimed.
