# Expanded universe architecture and release specification

Veyra Burning is a permanent base game with independently versioned expansions, campaigns and optional regional packs. The owner's galactic expansion directive supersedes earlier limits on design scope, story ordering for future releases and the restriction on preparing additional worlds. The five existing worlds, authored content, saves, canon approvals, original-IP rules, performance budgets and production gates remain binding. Current released content and saved IDs remain preserved while the [owner's opening/access directive](OWNER_SUPERSESSION_2027-01-01.md) is implemented in verified increments. The Convergence is a separate later campaign; default Open World does not remove dormant-pack entitlement, dependency, resource or release gates. Dot coordinates release decisions.

## Galactic regional registry

The [Galactic worldbook](lore/GALACTIC.md) remains the authority for existing institutions, geography and relationships. This regional registry defines a provisional capacity plan. The starter five worlds keep their existing names and zone IDs in `BASE_WORLD_ZONES`. Their expanded-region assignments require canon reconciliation. `BASE_GALACTIC_NODES` keeps the starter routes in a provisional authoring hierarchy without adding or moving native zones. The ledger totals 50 target worlds and is a planning framework that can accommodate further entities. Region labels are planning classifications. Ship-facing names and visual identities follow the [Art Bible](ART_BIBLE.md) and original lore.

| Region | Target | Content focus |
| --- | ---: | --- |
| Deep Core | 3 | Early mapped infrastructure, long-lived industrial trusts, enclosed habitats |
| Core Worlds | 8 | Dense institutions, passenger interchanges, civic records and urban services |
| Colonies | 4 | Settlement supply, repair yards, shared industrial infrastructure |
| Inner Rim | 5 | Commercial routes, manufacturing and civic markets |
| Mid Rim | 6 | Independent civil institutions and diverse local commerce |
| Outer Rim | 8 | Frontier settlements, exploration and local support |
| Wild Space | 4 | Incomplete charts, transient facilities and scientific expeditions |
| Unknown Regions | 5 | Unfamiliar environments, survey work and local permission |
| Ascendancy | 4 | Separate civic calendars, original political and cultural identities |
| Extragalactic territory | 3 | Distinct cosmologies, exchange protocols and long-distance travel |

Metadata follows galaxy → region → sector → system → planet or moon → orbit → surface region → settlement → location. Orbit can also host locations such as stations. Geographic ancestry and individual expansion entitlement both gate access. Region profiles declare politics, culture, economic development, population, technology, environment, transit, institutions, laws, equipment, discovery, campaigns, NPC activities and research. Profiles provide configurable authoring context and local adapters supply policy.

## Fifty worlds

**All proposals. No name or placement here is canon.** They are kept apart from the [worldbook](lore/GALACTIC.md) until the owner approves them. The five shipped worlds are not in this list, and their region is still undecided.

Each world is built from one rule that changes how a person lives there and how a player moves there. If the rule could be removed and the world would still work, it is a repainted copy and should be cut. Environment, culture, history, settlements, orbit, people, exploration, campaigns and mechanics for each are in `planetaryRequirements` in the [catalogue data](data/galactic-campaign-catalogue.json).

| Region | Working name | The rule | Why go back |
| --- | --- | --- | --- |
| Deep Core | Anvil Deep | Weight changes with the hour: twice a day the whole world doubles its pull | Doors open at one weight and not the other |
| Deep Core | Hearthward | There is no outdoors: one continuous building around a sun-warmed core | A new wing is always being opened, and something is always behind it |
| Deep Core | Slow Lantern | Light lags: you see everything a minute late | The only place to see what somebody did after they left |
| Core Worlds | Saltglass Shelf | The sea leaves for nine days in a generation | Each low tide shows a street the last one did not |
| Core Worlds | Tolling Gap | Sound carries for a day: nothing said aloud is private | Come back a day later and hear what they said about you |
| Core Worlds | Verrin Stair | One street, eleven kilometres tall, and no other | The people you met are a little higher each time |
| Core Worlds | Commonlock | The world is a harbour: no land, only moorings round a dead machine | Which quay is friendly depends on what you did |
| Core Worlds | Pale Orchard | Everything grows on a schedule of seven years, and this is the seventh | The orchard in the other six years, when it is empty and strange |
| Core Worlds | Candlemark | Night lasts a year. Every light is owned by someone | The year turns, and the same streets in daylight are embarrassing |
| Core Worlds | Threnody Falls | A waterfall so loud that nobody has spoken near it for centuries | Each hall can be won differently, and holds the result |
| Core Worlds | Gild | Nothing here is old. By law, everything is rebuilt every nine years | Next visit it is a different city, and your friend's bar has moved |
| Colonies | Aldritch | It is always freezing and the warm places move | The chain of holds you built is still running, or is not |
| Colonies | Brindle Shoal | One bridge in, and a second town under the first | The town has moved. The choir has not improved |
| Colonies | Tamsel Yards | A world of broken ships where nothing is thrown away | New wrecks arrive, including one you may recognise |
| Colonies | Fairweather | The weather is voted on, once, for everyone | The climate is whatever you left it |
| Inner Rim | Briarhame | Bridges burn every season and the road moves | Every crossing you held is still standing |
| Inner Rim | Farren Sound | Islands linked only by ferries, and the ferries gossip | Safe harbour: the place the player goes to be nobody |
| Inner Rim | Glassbarrow | The ground is transparent and somebody lives beneath it | If the glass was opened, the two towns are learning to be rude to each other |
| Inner Rim | Cadence | The planet has a heartbeat: a tremor every ninety seconds, forever | The beat has slowed since last time. Nobody mentions it |
| Inner Rim | Marrow Channel | Two shores twenty years apart in everything but distance | The bridge, if there is one, is yours |
| Mid Rim | Dovetail | A city that exists for one season in ten years | Be there when it gathers again |
| Mid Rim | Ilmere | The canals rise and streets change floors | Who lives in which house is your doing |
| Mid Rim | Skerrit | The first port Sceld took. Nobody lives there and it is perfectly kept | People may be living in it again |
| Mid Rim | Hale Moor | A village shaped exactly like a ship | What they say at dinner has changed |
| Mid Rim | Moorlight | A coast of small lamps, most of them out | The coast is as bright as you made it |
| Mid Rim | Quarrel | Two moons, two tides, two governments who take turns by the hour | The hour you favour becomes the hour you are welcome |
| Outer Rim | Ravenn Reach | Distances are lied about, by agreement | The towns you opened now write back |
| Outer Rim | Broken Moor | It swallows roads, and gives them back elsewhere | Things lost on the first trip surface |
| Outer Rim | Lack's Table | One estate the size of a county; every guest owes something | The house remembers your debts, and your manners |
| Outer Rim | Glass Expanse North | Mirrors of blown sand; at one hour the whole desert flashes | Turn the mirror back and the desert has a road |
| Outer Rim | Ironmould | The rust is alive, slow, and eats what stands still | Whatever you left parked is now a flower bed |
| Outer Rim | Yevane | A coast that is gone; a people with no harbour | Somewhere has their street names on it now |
| Outer Rim | Longwick | One plant covers the world and is all one plant | The forest has leaned toward where you talked |
| Outer Rim | Sparrowfall | Gravity is light enough to fly with cloth wings, for eleven days a year | Wing season |
| Wild Space | Hollow Tide | A planet-sized cave with a sea inside | New shafts open as the roof falls |
| Wild Space | Bright Nothing | There is no ground, and people live there | What you dropped is still falling, and can be caught |
| Wild Space | Bargemoor | Herds the size of hills cross it and the map must move | The calf has grown |
| Wild Space | Wrack | Everything lost in the lanes washes up here in the end | New ships come ashore as the galaxy changes |
| Unknown Regions | Undermist | Nobody here is ever alone, and nobody opens their post | Someone you know may have stayed |
| Unknown Regions | The Laid Table | Each house keeps its own time and has met you before | You are older there. They have kept your chair |
| Unknown Regions | Dabren | Terraces that flood in sequence like a slow clock | The pupils have begun to walk like themselves |
| Unknown Regions | Olt Fen | People who are certain they are the last | They know now. Some prefer it |
| Unknown Regions | Mute Reef | Radio does not work, nor do engines, for a day's walk around it | Learn to arrive with nothing running |
| Ascendancy | High Loom | Your coat is patched by whoever will answer for you, and anyone can read it | Who has mended you since, and who has unpicked you |
| Ascendancy | Berryl Anchorage | A town that mends everything, forever, and is about to fall | Ruin, or a town with new mending |
| Ascendancy | The Waiting Fields | Where the rescued wait | Empty, or a city that chose itself |
| Ascendancy | Fourth Gate | A sky with four roads, three on the map | The farms, and a tower with a name on it |
| Extragalactic territory | Sedge Current | Anything that moves is weather | Some of them have learned to wait for us |
| Extragalactic territory | The Tidied Place | Our wreckage, sorted by kind, for reasons not ours | Something new has been added to the chairs |
| Extragalactic territory | Slack Water | The place where both sides can stop | The answer to what you asked last time has arrived |

**Before any world is built** it needs: owner approval of its name and region; an arrival worth watching; three places that play differently; two groups who disagree and are both partly right; one thing to find that no marker points to; something that looks different on the second visit; and a written answer to what it reuses. A world's population, routes and prices follow the existing living-world systems.

## Manifest and release contract

`js/galactic-expansions.js` validates stable IDs, precise versions, inclusive-minimum/exclusive-upper compatibility, required and optional pack dependencies, shared system versions, assets and licensed resources, owned planets/campaigns/characters, release flags, chronology, save schema/migration identifiers, independent test IDs, budgets and named integration hooks. Named integration hooks remain metadata. `migrateExpansionState` applies a contiguous sequence of registered migration functions to an isolated copy. Missing, throwing or non-serializable migration adapters and unsupported versions leave the saved source recoverable. Manifests are copied into deeply frozen JSON data and cannot claim any of the starter five planet IDs. Individual packs must supply and verify their adapters. `createExpansionStateStore` provides an optional Format-2 `flags.galacticPacks` envelope for pack-owned versioned records. Read-time migration is noncommitting; a pack-scoped synchronous transaction may write only its own compatible record, or initialize an absent record with an explicit seed. Disabled, unknown, damaged and newer records remain opaque and unchanged, including unknown metadata. A caller commits returned flags through the existing save transaction; no entitlement, autosave, boot import or world activation is introduced. The dormant test fixture exercises independent installation, rollback, migration failure, and real legacy Format-2 serialization. Metadata states are concept, planned, registered, in development, integrated, verified, release candidate, released and disabled.

Registration is authoring metadata. Discovery requires a released manifest, an enabled pack flag, compatible engine and shared systems, and admitted asset/resource dependencies. Discovery also requires all transitive required dependencies to be release-eligible. Access additionally requires explicit entitlement and accessible required dependencies. Pack-owned campaign and character IDs must explicitly name their declared owner; dropping the owner cannot make dormant content visible in the base game. Named dependencies must use compatible versions. Missing optional packs are allowed. An incompatible installed optional interface fails validation when both packs are requested and otherwise eligible. Release policy is supplied by application configuration. Saves may carry progress and cannot grant entitlement. At deployment, exclude unreleased content payloads and catalogues from public game builds or serve behind authorized distribution. Client-side hiding is a gameplay gate and cannot provide file confidentiality on a static host.

Current modules are import-on-demand foundations. The browser entry point has no expansion import, registration callback or background simulation. The tested lease adapter shares one load per world, enforces resident world counts per pack, aborts abandoned requests and disposes only resources owned by the released lease. Its caller must complete the active scene transition before disposing owned resources, use the existing `universe.js` and world lifecycle, and let the shared asset library own model caches. Loaders must return explicit disposers, measured nonnegative integer `assetBytes`, and be split by pack. Admission enforces the aggregate loaded asset-byte ceiling per pack, charging shared world leases once and rejecting/discarding an unmeasured or over-budget resource. The check occurs after loading: it does not guarantee a transient peak limit, so authorized runtime integration must also instrument loader estimates, shared-cache attribution and real memory ceilings. `js/galactic-events.js` handles discrete events for accessible packs and present regions, with per-tick and per-pack limits, a deterministic order and an optional completion ledger. No existing game loop calls it.

## Campaigns, characters and chronology

The [literary reference matrix](GALACTIC_REFERENCE_MATRIX.md) owns the master expansion and campaign catalogue and prospective cast. Catalogue entries name public source influences and propose separate original playable content. The [established cast](lore/CHARACTERS.md), [Founding Reckoning](lore/HISTORY.md) and [Hush Bible](HUSH_BIBLE.md) govern inherited content. Relative dates used by the catalogue require ratification against those anchors. Record historical events with explicit established, disputed, provisional or possible status. Years are signed integers relative to a single documented epoch for each registry. Avoid dating unidentified builders or resolving protected Hush mysteries.

`js/galactic-narrative.js` validates era windows, cast lifetimes, availability, mentorship, kinship, personal relationships, institutional membership, succession, campaign prerequisites, optional state imports, typed conditional branches and reachable endings. It keeps saved state under optional `flags.galacticContinuity` within existing Format 2. Campaigns use authored defaults when an optional predecessor is absent, inaccessible or incomplete. Mandatory campaign region references are validated against the registered geography, including dormant ancestry: base regions are allowed, while every foreign owning pack must be an explicit transitive required dependency. Unknown or optional-only region dependencies fail authoring validation instead of silently hiding a released campaign. Starting a campaign never replaces an existing unrecognized saved record; it must be recovered or migrated explicitly. Existing base flags, relationships, quest progress, ownership and rewards remain the authority for what the player actually did. Adapt their committed values through scoped read-only interfaces. `js/companions.js`, native relationships, factions and the existing mission controller remain the gameplay systems. The new layer supplies continuity and quest metadata. Player-facing party UI, influence responses, campaign replay UI and cross-pack migrations need their own integration and QA.

The [mission conversion and reusable-content ledger](MISSION_CONVERSION_LEDGER.md) holds explicit dispositions for existing mission IDs. Preserve those IDs and authored material during conversion. Refit context, motivations, causal chronology and consequences and retain compatible controllers and assets. Ship conversions only after natural-input evidence, old/new save comparison and reward idempotence checks. Keep additional crews, stories and world history dormant until a specific pack passes release acceptance.

## Skip-drive specification

`js/galactic-travel.js` is deterministic fictional corridor logic. Each leg names arrival orbit, distance in game chart units, toll, optional chart knowledge and pack owner. The hull supplies drive classification, range, fictional energy rate and speed. The planner prefers least simulated minutes then credits with a stable ID tie-break. Energy and credits are validated before departure. Journey records capture hull, route, last verified origin and remaining simulated minutes. Each begin result contains an explicit debit for the caller's atomic departure transaction. Recovery rechecks access, discovery, hull and route, resumes at the verified remaining time or returns to a known permitted anchor. Authorized runtime wiring must use existing orbit arrival, fade/transition, seat and recovery semantics. Fictional contracts for civilian passengers, trade and interruptions can call the same leg API when an expansion introduces them.

## Activation sequence and planetary factory

1. Reconcile the concept with canon and the preservation ledger. Register stable pack, world and campaign IDs and reserve native zone keys. Add public arrival/orbit, surface ecology and sites, residents, cultural institutions, commerce, quests, housing, companions and Hush disclosures only as the local design supports.
2. Author a complete vertical slice with its own save adapters, required/optional dependencies, resource limits and test IDs. Keep mechanics on shared economy, progression, event, traffic and scene lifecycle interfaces. Register abstract off-world events only when their regions are active, at bounded transition or clock checkpoints. Existing ambient routines and economy event ownership are documented in [Living Galaxy](LIVING_GALAXY.md) and [Living Civilizations](LIVING_CIVILIZATIONS.md).
3. Use the [native asset pipeline](ASSET_INTEGRATION.md), provenance, quality tiers, collision and the permanent [Zenith exhibition](ZENITH_EXCHANGE.md). A metadata-only foundation needs no live Zenith scene. A future fixture may load a released-equivalent test pack in isolated state. No sandbox state writes into a normal save.
4. Verify deterministic contracts, compatibility and independent enable/disable for each pack. Verify natural inputs and performance on the existing desktop/mobile gates, including disposal and repeated return trips. Supply rollback behavior and precise save provenance. Test older builds, new builds and missing optional expansions.
5. Dot and the owner review exact source and applicable gates. Distribution, release status and authorized activation are distinct actions. A pack can release independently when its explicit dependencies are satisfied. Keep rollback builds readable and preserve inactive progress.

## Build-versus-reuse decision

The native manifest, mission, event, relationship, asset and save primitives are the baseline. The isolated API provides only missing release, metadata and continuity gates. Source inventory and [external resource comparisons](GALACTIC_EXTERNAL_RESOURCES.md) precede any replacement or dependency proposal. Resource adoption requires pinned license and source evidence, offline prototype where possible, measured comparison, dependency and browser-budget review and separate approval. The established game remains on native authoring and loading as the research advances.
