# Expanded universe architecture and release specification

Veyra Burning is a permanent base game with independently versioned expansions, campaigns and optional regional packs. The owner's galactic expansion directive supersedes earlier limits on design scope, story ordering for future releases and the restriction on preparing additional worlds. The five existing worlds, authored content, saves, canon approvals, original-IP rules, performance budgets and production gates remain binding. The current release retains its existing routing including The Convergence until a separately verified cutover. Dot coordinates release decisions.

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

## Manifest and release contract

`js/galactic-expansions.js` validates stable IDs, precise versions, inclusive-minimum/exclusive-upper compatibility, required and optional pack dependencies, shared system versions, assets and licensed resources, owned planets/campaigns/characters, release flags, chronology, save schema/migration identifiers, independent test IDs, budgets and named integration hooks. Named integration hooks remain metadata. `migrateExpansionState` applies a contiguous sequence of registered migration functions to an isolated copy. Missing adapters or unsupported versions leave the saved source recoverable. Individual packs must supply and verify their adapters. Metadata states are concept, planned, registered, in development, integrated, verified, release candidate, released and disabled.

Registration is authoring metadata. Discovery requires a released manifest, an enabled pack flag, compatible engine and shared systems, and admitted asset/resource dependencies. Access additionally requires explicit entitlement and accessible required dependencies. Named dependencies must use compatible versions. Missing optional packs are allowed. An incompatible installed optional interface fails validation when both packs are requested and otherwise eligible. Release policy is supplied by application configuration. Saves may carry progress and cannot grant entitlement. At deployment, exclude unreleased content payloads and catalogues from public game builds or serve behind authorized distribution. Client-side hiding is a gameplay gate and cannot provide file confidentiality on a static host.

Current modules are import-on-demand foundations. The browser entry point has no expansion import, registration callback or background simulation. The tested lease adapter shares one load per world, enforces resident world counts per pack, aborts abandoned requests and disposes only resources owned by the released lease. Its caller must complete the active scene transition before disposing owned resources, use the existing `universe.js` and world lifecycle, and let the shared asset library own model caches. Loaders must return explicit disposers and be split by pack. Asset-byte ceilings require measurement at integration. `js/galactic-events.js` handles discrete events for accessible packs and present regions, with per-tick and per-pack limits, a deterministic order and an optional completion ledger. No existing game loop calls it.

## Campaigns, characters and chronology

The [established cast](lore/CHARACTERS.md), [Founding Reckoning](lore/HISTORY.md) and [Hush Bible](HUSH_BIBLE.md) govern inherited content. Relative dates used by the catalogue require ratification against those anchors. Record historical events with explicit established, disputed, provisional or possible status. Years are signed integers relative to a single documented epoch for each registry. Avoid dating unidentified builders or resolving protected Hush mysteries.

`js/galactic-narrative.js` validates era windows, cast lifetimes, availability, mentorship, kinship, personal relationships, institutional membership, succession, campaign prerequisites, optional state imports, typed conditional branches and reachable endings. It keeps saved state under optional `flags.galacticContinuity` within existing Format 2. Campaigns use authored defaults when an optional predecessor is absent, inaccessible or incomplete. Existing base flags, relationships, quest progress, ownership and rewards remain the authority for what the player actually did. Adapt their committed values through scoped read-only interfaces. `js/companions.js`, native relationships, factions and the existing mission controller remain the gameplay systems. The new layer supplies continuity and quest metadata. Player-facing party UI, influence responses, campaign replay UI and cross-pack migrations need their own integration and QA.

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
