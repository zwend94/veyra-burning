# Consolidated master roadmap amendment (owner, 2026-12-26)

The owner's text as submitted, kept unchanged as the record. How it is reconciled with earlier commitments is in `ROADMAP.md` ("Master development sequence", "Universe scope", "Contradictions for the owner"); the architecture rule is in `CONTRACT.md` ("Universe modularity"). This is a planning and architectural direction. It authorizes documentation and planning only; it does not authorize implementing the features it describes.

---

VEYRA BURNING — CONSOLIDATED MASTER ROADMAP AMENDMENT

1. Objective

Incorporate the following owner-approved development direction into the permanent project roadmap, architecture requirements, Universe Bible and relevant agent instructions.

Reconcile these requirements with existing commitments rather than replacing or discarding previously approved content.

This is a planning and architectural direction amendment, not authorization to immediately implement every feature described below.

Continue from the current Living RPG branch and synchronized continuity record. Follow AGENTS.md, CLAUDE.md, CONTRACT.md and AGENT_WORKFLOW.md.

2. Permanent creative direction

Veyra Burning is an extensible, narrative-driven, open-world space-fantasy RPG universe.

The initial vision consists of three fully developed planets, each with its own orbital environment, distinct identity, independent campaign, regional activities and meaningful connections to shared RPG systems.

Three planets are the initial development scope, not a permanent architectural limitation.

The universe must remain expandable through additional planets, moons, space stations, settlements, factions, campaigns, vehicles, characters and activities.

Preserve original intellectual property, established lore and approved art direction.

3. Planet One — Veyra

Preserve Veyra's existing campaign structure and planned narrative locations:

* Act I: Existing eight-chapter campaign.
* Act II: After the Fire.
* Act III: The Quiet War.
* Underground campaign and associated storylines.
* Independent faction campaigns.
* Companion and relationship narratives.
* Existing districts, interiors, settlements and orbital locations.

Do not relocate Acts II or III to other planets.

Veyra represents civilization, political power, social inequality, industrial development and urban conflict.

Complete its orbital environment with distinct faction facilities, commercial stations, shipyards, civilian traffic, salvage opportunities, explorable interiors and meaningful space-based activities.

The eventual metropolitan overhaul is described separately below.

4. Planet Two — Kharuun

Preserve and complete Kharuun's existing independent multi-act campaign, characters, established regions and planned regional expansion.

Kharuun should remain fundamentally different from Veyra.

Its identity centers on desert landscapes, frontier settlements, resource scarcity, survival, commerce, exploration, local politics and independence.

Develop its ground-based gameplay through:

* Distinct settlements and regional cultures.
* Ground vehicles and exploration.
* Local and interplanetary trade.
* Independent factions and political relationships.
* Environmental hazards.
* Ancient discoveries and optional storylines.
* Meaningful regional progression.

Complete Kharuun's orbital environment with resource transport, commercial facilities, prospecting, salvage, independent operators, faction activity and exploration opportunities.

Its campaign must function as a complete narrative experience rather than an extension of Veyra's campaign.

5. Planet Three — Elyndra

Elyndra is the provisional name for the third planet.

Develop it as a lush, mountainous ocean world that provides a substantial environmental, cultural and gameplay contrast to Veyra and Kharuun.

Its defining characteristics should include:

* Extensive forests and mountainous terrain.
* Oceans, islands and coastal settlements.
* Waterfalls, rivers and dramatic natural landscapes.
* Floating or elevated settlements.
* Distinct wildlife and ecosystems.
* Ancient ruins and archaeological discoveries.
* Scientific and exploratory activities.
* Conflicts between preservation, exploitation and competing interests.

Potential regional concepts include:

* Crownwater: A floating or coastal capital.
* Verdant Reach: Dense forests and wildlife.
* Shattered Coast: Coastal settlements and salvage.
* Skyroot Highlands: Mountain communities and elevated traversal.
* Silent Basin: Ancient ruins and mysterious discoveries.
* Drowned Archive: Submerged archaeological structures.

These names and regional concepts are provisional and should be reconciled with the Universe Bible before implementation.

Elyndra must receive its own independent multi-act campaign, local characters, factions, economy, progression opportunities and orbital environment.

Potential campaign themes include discovery, lost history, scientific responsibility, preservation and the consequences of uncovering ancient knowledge.

Preserve established mysteries surrounding the Hush. Do not prematurely explain its complete nature.

Elyndra's orbit should emphasize exploration vessels, research stations, scientific expeditions, ancient structures, commercial activity and discovery.

6. Fourth campaign — The Convergence

After the three planetary campaigns are substantially complete, develop a fourth overarching campaign that interconnects their narratives.

The Convergence is a provisional campaign title.

This campaign must draw upon persistent outcomes from the preceding planetary campaigns, including:

* Political and governmental outcomes.
* Faction membership, rank and standing.
* Alliances and betrayals.
* Character relationships.
* Economic decisions.
* Scientific and archaeological discoveries.
* Player specialization and progression.
* Acquired vehicles, spacecraft and equipment.
* Major narrative decisions.

Potential narrative phases include fractured worlds, unlikely alliances, gathering forces, convergence and the emergence of a new political order.

The campaign must support meaningful alternative resolutions rather than forcing every player toward an identical outcome.

Maintain an interconnected, playable universe after campaign completion.

The Convergence must not permanently close the universe to future planets, campaigns or expansions.

Create a cross-campaign consequence matrix before implementing this campaign.

7. Permanent modular architecture requirement

All future development must preserve and progressively improve the modularity of the game.

Separate reusable gameplay systems from planet-specific content.

The shared architecture should support:

* Planet and destination registration.
* Planetary regions and settlements.
* Orbital environments.
* Interplanetary travel.
* Independent campaign registration.
* Cross-campaign narrative dependencies.
* Local and interplanetary factions.
* NPCs, species and companions.
* Vehicles and spacecraft.
* Commerce and regional economies.
* Missions, encounters and activities.
* Planet-specific assets and environmental behavior.
* Persistent player and world state.

Prefer reusable registries, factories, shared services, configurable content and explicit interfaces over duplicated implementations or hardcoded planet-specific branches.

Planet-specific content should remain independently maintainable.

Adding another planet should primarily require new content modules, configuration, registrations and assets rather than extensive changes to shared gameplay systems.

Preserve backward-compatible saves, existing campaign functionality, desktop and mobile compatibility, performance budgets and original content.

Dedicated extensible universe architecture milestone

After completing the first-time player experience and before major fleet and orbital expansion:

1. Audit existing world, zone, travel, mission, faction and persistence architecture.
2. Identify hardcoded assumptions that restrict additional planets.
3. Incrementally generalize the necessary interfaces.
4. Validate Veyra and Kharuun against the shared architecture.
5. Establish reusable orbital environment and campaign registration patterns.
6. Introduce appropriate namespacing for planet-specific persistent state.
7. Ensure assets and environmental resources can be loaded and released appropriately.
8. Use Elyndra as the first substantial demonstration of the expanded architecture.

Do not undertake a speculative engine rewrite or unnecessary general-purpose framework development.

Every architectural change must solve a demonstrated project requirement.

8. Fleet, vehicle and orbital expansion

After the extensible universe architecture milestone, expand the existing fleet and orbital systems across Veyra and Kharuun.

Develop reusable systems that Elyndra and future planets can inherit.

Include distinct civilian and faction-associated spacecraft and ground vehicles with meaningful differences in:

* Purpose and handling.
* Acquisition and ownership.
* Equipment and upgrades.
* Cargo capacity.
* Exploration capabilities.
* Combat capabilities.
* Faction access.
* Progression requirements.
* Economic utility.

Faction fleets must reflect established faction identities and the approved Art Bible.

Expand orbital environments with appropriate combinations of:

* Commercial stations.
* Faction headquarters and facilities.
* Mobile headquarters.
* Shipyards and hangars.
* Research facilities.
* Resource operations.
* Salvage and derelicts.
* Civilian and faction traffic.
* Docking and explorable interiors.
* Boarding opportunities.
* Space-based missions and activities.

Connect these systems to faction membership, reputation, RPG specialization, equipment, commerce, exploration and narrative progression.

Independent players must retain viable alternatives to faction-exclusive progression.

Complete a representative end-to-end prototype before expanding the content catalog.

9. First-time player experience

The first-time player experience remains the immediate major development priority after Living RPG integration and verification.

A completely unfamiliar player must be able to receive only the production URL, launch the game and understand how to play without external instructions.

Prioritize:

* Clear title-screen entry.
* An immediate narrative hook.
* Intuitive controls.
* Contextual tutorials.
* Clear objectives and navigation.
* Early NPC interactions.
* Meaningful early rewards.
* Natural introduction to combat, flight, exploration and progression.
* Early exposure to the game's distinctive environments.
* Accessible transition into open-world freedom.
* Keyboard, mouse, gamepad and touch compatibility.

Avoid overwhelming new players with menus, exposition or disconnected tutorial mechanics.

Validate this experience through actual unfamiliar-player testing, not solely automated browser tests.

10. Eventual Veyra vertical metropolis overhaul

Veyra's long-term urban design should evolve beyond isolated skyscrapers and disconnected platforms.

Its intended identity is a densely interconnected, multilayered metropolis, drawing inspiration from the urban scale and verticality of Coruscant and the street-level detail and atmosphere of Cyberpunk 2077, while maintaining entirely original intellectual property.

The eventual overhaul should introduce:

* Interconnected megastructures.
* Inhabited building levels.
* Elevated streets and walkable bridges.
* Integrated transit systems.
* Vertical neighborhoods.
* Distinct residential, industrial, commercial and governmental areas.
* Functional interiors.
* Greater environmental storytelling.
* More coherent aerial traffic.
* Monumental landmarks.
* Stronger visual and functional district identities.
* Meaningful connections between upper districts, street levels, underground areas and the Footings.

Urban design must communicate how people live, work, travel and interact within Veyra.

Preserve existing campaign locations, faction identities, established lore and approved art direction.

Use representative prototypes, reusable urban components, appropriate instancing, streaming, level-of-detail strategies and performance verification.

Defer this broad metropolitan reconstruction until the planetary campaigns and overarching campaign are substantially complete.

Small navigation, usability, environmental and visual improvements may continue in the meantime.

11. Revised master development sequence

Reconcile the existing roadmap with the following owner-approved priority order:

1. Complete Living RPG implementation, integration and verification.
2. Overhaul the first-time player experience.
3. Establish extensible universe architecture.
4. Expand reusable fleet, vehicle and orbital systems across Veyra and Kharuun.
5. Complete Veyra's existing campaign, underground narratives and associated character development.
6. Complete Kharuun's planned regions, orbital content and independent campaign.
7. Develop Elyndra, its orbital environment and independent campaign.
8. Complete remaining core roadmap gameplay systems.
9. Develop The Convergence overarching campaign.
10. Undertake the broader Veyra vertical metropolis overhaul.
11. Complete commercial polish, performance optimization, accessibility, release verification and player validation.

Continuous defect correction, performance protection, save compatibility and incremental modularity improvements apply throughout every phase.

Do not interpret this sequence as requiring the postponement of critical stability fixes or foundational dependencies.

12. Permanent development standards

Maintain the following requirements throughout development:

* Original intellectual property and consistent lore.
* Compliance with the Universe Bible, approved Art Bible and Visual Standards.
* Modular, reusable architecture.
* Backward-compatible persistence.
* Desktop, mobile and gamepad usability.
* Evidence-based performance optimization.
* Meaningful player agency and replayability.
* Independent quality assurance.
* Honest reporting of implemented, integrated, tested and unverified functionality.
* Cross-provider development continuity.
* Coherent Git checkpoints and synchronized artifact documentation.
* Efficient model and subagent usage.

Prioritize player experience and verified functionality over code volume, speculative architecture or excessive documentation.

13. Immediate execution instructions

This amendment authorizes documentation and planning updates only.

Update ROADMAP.md, CONTRACT.md, relevant Universe Bible documents, permanent agent instructions and the Living RPG order-of-work documentation where necessary.

Preserve existing approved commitments and identify any genuine contradictions requiring owner input.

Do not begin planetary expansion, fleet expansion, the metropolis overhaul or an engine rewrite during the current Living RPG verification assignment.

Commit and push the consolidated amendment to the current feature branch, reconcile the synchronized artifact and continue outstanding Living RPG QA.

Report the files updated, the commit SHA, any unresolved contradictions and the next actionable development milestone.

Do not merge or deploy without explicit owner approval.
