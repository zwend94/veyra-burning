> **Archived 2026-12-24. Superseded; kept whole so no requirement is lost.** Written as a proposal on 2026-12-23 from a review of `README.md`, `index.html` and the first 220 lines of `js/main.js` only. Where each part went:
>
> | Section | Now |
> |---|---|
> | 1-2 Vision, principles | `ROADMAP.md` (goal), `CLAUDE.md` (working rules) |
> | 3-4 Foundation, Phase Zero audit | Superseded. The game is far past an audit-first start; `CLAUDE.md`, `HANDOFF.md` and `QA_REPORT.md` play that role. The five audit files were not created. |
> | 5, 7-11, 14 Architecture, world, traversal, gameplay, simulation, RPG, performance | `ROADMAP.md`, "Engineering tracks" (the parts not already in a phase) |
> | 6 Graphics, art bible | `docs/VISUAL_STANDARDS.md`; rendering work stays in `ROADMAP.md` Phase 6 |
> | 12-13 Monetization, analytics | `docs/COMMERCIAL_STRATEGY.md` |
> | 15 Testing | `CLAUDE.md` (commands, traps), `QA_REPORT.md` |
> | 16 Agent delegation | Not adopted. `CLAUDE.md` keeps the stricter rule the user set for this repository. |
> | 17 Workflow | `CLAUDE.md`, "Working rules" |
> | 19 Document list | Replaced by the hierarchy in `README.md` |
> | 20 Immediate priorities | Not adopted: `HANDOFF.md` holds the real order |
>
> The file name in section 19 has no space; the original file had one.

VEYRA BURNING

Open World Modernization & Commercial Development Plan

Version: 1.0
Date: December 23, 2026
Status: Proposed development roadmap
Repository: https://github.com/zwend94/veyra-burning
Production: https://veyra-burning.vercel.app

⸻

1. Product Vision

Transform Veyra Burning into a premium-quality, original open-world science-fiction action RPG featuring:

* A living, explorable planetary metropolis.
* First-person and third-person ground gameplay.
* Atmospheric and orbital spacecraft gameplay.
* Meaningful character progression.
* Persistent factions and world events.
* Cinematic graphics and environmental storytelling.
* Engaging combat and exploration.
* Sustainable commercial monetization.
* Desktop and mobile compatibility.

The defining feature shall be the relationship between ground exploration, spacecraft ownership, atmospheric flight and orbital exploration.

Preserve existing functionality wherever practical. Do not rebuild functioning systems without a demonstrated technical or gameplay benefit.

2. Development Principles

* Quality over quantity.
* Gameplay depth over geographical size.
* Measured performance over speculative optimization.
* Original intellectual property over unauthorized franchise assets.
* Incremental modernization over unnecessary rewrites.
* Player enjoyment before monetization.
* Verified functionality before deployment.

3. Existing Technical Foundation

The preliminary repository review identified:

* Three.js and WebGL 2 rendering.
* JavaScript ES modules.
* City chunk streaming.
* Ground and spacecraft gameplay.
* Separate city and orbital environments.
* Character progression and abilities.
* Fleet management.
* Inventory and equipment.
* NPC populations.
* Dynamic weather.
* Cinematic post-processing.
* Dynamic lighting and shadows.
* Three save slots.
* Save import and export.
* Keyboard, mouse, gamepad and touchscreen support.
* Vercel deployment.

These systems represent the foundation for further development.

The initial review covered README.md, index.html and the first 220 lines of js/main.js. Complete repository inspection and runtime validation remain outstanding.

4. Phase Zero: Comprehensive Audit

Before implementing major changes:

1. Inventory every source module.
2. Map dependencies between gameplay systems.
3. Identify duplicated or obsolete functionality.
4. Review all models, textures, animations and audio assets.
5. Establish asset licensing and provenance.
6. Launch the game locally.
7. Test the production deployment.
8. Capture baseline screenshots and gameplay recordings.
9. Record frame times, draw calls, triangle counts and memory indicators.
10. Identify broken, incomplete or inaccessible gameplay.
11. Establish automated regression tests.
12. Document the existing player experience.

Required deliverables:

* REPOSITORY_AUDIT.md
* PERFORMANCE_BASELINE.md
* GAMEPLAY_AUDIT.md
* ASSET_INVENTORY.md
* ARCHITECTURE.md

Do not begin major modernization until the baseline is documented.

5. Phase One: Architecture Modernization

Reduce excessive coupling between gameplay systems.

Gradually separate responsibilities currently concentrated in main.js into dedicated services:

* Rendering service.
* World streaming service.
* Entity management service.
* Input service.
* Audio service.
* Persistence service.
* Mission service.
* Encounter director.
* World transition service.
* User interface service.

Review the shared G state object and establish explicit ownership of mutable state.

Additional priorities:

* Asynchronous district loading.
* Improved resource disposal.
* Save validation and recovery.
* Error reporting.
* Configurable gameplay parameters.
* Deterministic testing.
* Backward compatibility with existing saves.
* Automated continuous integration.

Avoid introducing unnecessary dependencies or replacing the rendering engine without evidence that migration is justified.

6. Phase Two: Graphics Modernization

Create ART_BIBLE.md before beginning visual production.

Define:

* Color palettes.
* Lighting direction.
* Material standards.
* Architectural styles.
* Character silhouettes.
* Environmental storytelling.
* Animation standards.
* Atmospheric effects.
* Interface typography.
* Visual effects.
* District-specific artistic identities.

Rendering improvements

Investigate and implement appropriate improvements to:

* Physically based materials.
* Texture quality.
* Environmental reflections.
* Ambient occlusion.
* Atmospheric scattering.
* Volumetric-style fog.
* Dynamic shadows.
* Emissive materials.
* Weather effects.
* Particle systems.
* Color grading.
* Level-of-detail transitions.
* Temporal stability.

All improvements must be evaluated against performance budgets.

Visual iteration protocol

After each visual pass:

1. Launch the game.
2. Capture desktop and mobile screenshots.
3. Capture frames during movement.
4. Compare against approved visual references.
5. Assign an independent reviewer to identify the five largest visual deficiencies.
6. Implement corrections.
7. Measure performance changes.
8. Repeat for up to eight review cycles.

Do not claim visual improvements without supporting screenshots.

7. Phase Three: Open World Development

Develop the world as a layered, interconnected planetary metropolis.

World layers

Lower city

* Industrial environments.
* Underground infrastructure.
* Abandoned districts.
* Black markets.
* Hidden exploration opportunities.

Surface city

* Residential districts.
* Commercial centers.
* Entertainment venues.
* Government facilities.
* Public transportation.
* Faction-controlled neighborhoods.

Upper city

* Luxury districts.
* Elevated platforms.
* Corporate headquarters.
* Advanced transportation infrastructure.

Atmosphere

* Civilian traffic.
* Floating settlements.
* Atmospheric stations.
* Exploration opportunities.
* Dynamic flight encounters.

Orbit

* Space stations.
* Capital ships.
* Commercial vessels.
* Asteroid environments.
* Dockable facilities.
* Independent orbital activities.

World streaming

Implement or improve:

* Spatial partitioning.
* Asynchronous loading.
* Geometry instancing.
* Distance-based simulation.
* Level-of-detail management.
* Resource pooling.
* Background asset preparation.
* Persistent world-state tracking.

The world should feel expansive without requiring every location to be rendered or simulated simultaneously.

8. Phase Four: Seamless Traversal

The target experience allows players to:

1. Explore a city district on foot.
2. Enter a spacecraft.
3. Transition into cockpit or third-person view.
4. Take off.
5. Navigate urban traffic.
6. Ascend through the atmosphere.
7. Enter orbit.
8. Approach a destination.
9. Dock or land.
10. Exit the spacecraft and resume ground gameplay.

Improve the existing city-to-orbit transition incrementally.

Loading boundaries may remain where technically necessary, but should be integrated into convincing cinematic transitions.

9. Phase Five: Gameplay and Combat

Improve existing gameplay before introducing additional modes.

Ground gameplay

* Responsive movement.
* Camera collision handling.
* Improved animations.
* Traversal abilities.
* Melee combat.
* Ranged combat.
* Environmental interactions.
* Enemy behavior.
* Meaningful encounter variety.
* Clear damage and ability feedback.

Spacecraft gameplay

* Distinct ship handling characteristics.
* Cockpit readability.
* Atmospheric flight.
* Orbital flight.
* Ship customization.
* Docking and landing.
* Flight challenges.
* Exploration.
* Fictional combat encounters.

Accessibility

Provide configurable:

* Control sensitivity.
* Camera settings.
* Reduced-motion options.
* Input mappings.
* Interface scaling.
* Difficulty settings.
* Touchscreen assistance.

10. Phase Six: Living World Simulation

Create an encounter director capable of generating context-sensitive activities.

Potential systems include:

* Civilian schedules.
* Merchant activity.
* Faction relationships.
* Dynamic transportation.
* Environmental incidents.
* Procedural contracts.
* Reputation changes.
* Exploration discoveries.
* Persistent consequences.
* District-specific events.

World events should create meaningful player decisions rather than merely populate the map.

Use bounded simulation budgets, cooldowns and cleanup mechanisms.

11. Phase Seven: RPG and Progression

Develop a coherent progression loop:

Explore → Discover → Complete activities → Earn rewards → Upgrade → Unlock opportunities → Explore further.

Progression systems should include:

* Character abilities.
* Equipment customization.
* Ship ownership.
* Ship upgrades.
* Fleet expansion.
* Faction reputation.
* Collectibles.
* Narrative choices.
* Exploration milestones.
* Optional specialization paths.

Avoid excessive grinding and artificial progression barriers.

12. Commercial Monetization Strategy

The commercial model should generate sustainable revenue while preserving player trust and gameplay quality.

Recommended business model

Free introductory access with optional premium purchases and substantial paid expansions.

Revenue streams

Product	Proposed price
Cosmetic accessories	$0.99–$2.99
Character appearance packs	$2.99–$7.99
Spacecraft cosmetic packs	$4.99–$9.99
Themed cosmetic collections	$9.99–$19.99
Narrative expansions	$9.99–$24.99
Premium game edition	$19.99–$39.99
Optional supporter edition	$29.99–$49.99

Prices are initial hypotheses requiring market research and player validation.

Cosmetic marketplace

Potential products:

* Ship paint schemes.
* Cockpit decorations.
* Character outfits.
* Armor appearances.
* Engine trail effects.
* Hangar decorations.
* Personal quarters customization.
* Interface themes.
* Cosmetic companion designs.

Purchases must clearly disclose their contents and price.

Expansion content

Premium expansions may introduce:

* Additional districts.
* New orbital destinations.
* Extended narrative campaigns.
* Additional spacecraft designs.
* New exploration environments.
* New characters and factions.
* Substantial optional gameplay experiences.

Expansions must provide meaningful content rather than artificially restricting existing functionality.

Commercial safeguards

Do not implement:

* Pay-to-win advantages.
* Predatory randomized purchases.
* Hidden pricing.
* Artificially frustrating gameplay designed to force purchases.
* Manipulative purchase pressure.
* Monetization targeted at vulnerable players.
* Unauthorized purchases by minors.

Provide transparent pricing, purchase confirmations and appropriate spending controls.

13. Analytics and Commercial Validation

Implement privacy-conscious product analytics.

Measure:

* Daily active users.
* Monthly active users.
* Session duration.
* Day-one retention.
* Day-seven retention.
* Day-thirty retention.
* Tutorial completion.
* Mission completion.
* Feature engagement.
* Voluntary purchase conversion.
* Revenue per active user.
* Customer satisfaction.
* Refund rates.
* Performance-related abandonment.

Segment results by gameplay preferences, platform, device capability and voluntarily provided feedback.

Do not optimize monetization around psychological vulnerability or sensitive personal characteristics.

Use controlled experiments to evaluate improvements to player satisfaction, usability and perceived product value.

14. Performance Engineering

Target devices:

* iPhone 13.
* Google Pixel 7.
* Modern desktop browsers.
* Modern tablets.

Performance targets

Metric	Target
Preferred frame rate	60 FPS
Preferred frame budget	16.7 ms
Fallback frame rate	Stable 30 FPS
Fallback frame budget	33.3 ms
Critical runtime errors	Zero
Save corruption	Zero known reproducible cases

These are engineering targets, not verified current results.

Implement:

* Adaptive rendering resolution.
* Quality presets.
* Geometry instancing.
* Texture compression.
* Object pooling.
* Visibility culling.
* Resource lifecycle management.
* Simulation budgets.
* Mobile-specific post-processing.

Measure real-device performance wherever possible.

15. Testing and Quality Assurance

Establish automated testing using Playwright or equivalent tooling.

Required regression coverage:

* Game initialization.
* New game creation.
* Save loading.
* Character movement.
* Camera controls.
* NPC interaction.
* Mission progression.
* Spacecraft entry and exit.
* Flight.
* Landing.
* Docking.
* City-to-orbit transitions.
* Inventory.
* Character progression.
* Death and respawn.
* Save export and import.
* Mobile controls.
* Browser compatibility.

Use screenshots, console logs, performance reports and test results as evidence.

Never report a test as passed unless it was actually executed successfully.

16. AI Agent Delegation

Where supported, assign specialized agents to:

* Repository auditing.
* Architecture design.
* Graphics engineering.
* Asset discovery and licensing.
* Gameplay development.
* World generation.
* User interface development.
* Performance engineering.
* Automated testing.
* Independent visual criticism.
* Commercial analytics.

Each agent must receive:

* A defined objective.
* Relevant source files.
* Explicit constraints.
* Acceptance criteria.
* Required evidence.
* Integration requirements.

The coordinating agent must verify outputs before accepting or integrating changes.

17. GitHub Development Workflow

For every implementation milestone:

1. Create a dedicated development branch.
2. Document the proposed changes.
3. Implement the smallest functional component.
4. Execute relevant tests.
5. Capture supporting evidence.
6. Conduct independent review.
7. Correct identified deficiencies.
8. Commit the verified changes.
9. Create a pull request.
10. Deploy a preview build.
11. Merge only after acceptance criteria are satisfied.
12. Publish approved changes.

Never overwrite functioning systems without preserving rollback capability.

18. Acceptance Criteria

Development area	Required evidence
Architecture	Documented responsibilities and passing regression tests
Graphics	Before-and-after screenshots and independent critique
Gameplay	Repeatable functional playtests
Open world	Reliable streaming and bounded resource usage
Performance	Measured frame times and rendering statistics
Persistence	Verified save compatibility and recovery
Monetization	Transparent pricing and player-value validation
Deployment	Successful preview, tests and rollback instructions

19. Required Repository Documentation

Maintain the following documents:

* OPEN_WORLD_MODERNIZATION_PLAN.md
* AGENTS.md
* ART_BIBLE.md
* ARCHITECTURE.md
* REPOSITORY_AUDIT.md
* GAMEPLAY_AUDIT.md
* PERFORMANCE_BASELINE.md
* ASSET_INVENTORY.md
* QA_STANDARDS.md
* MONETIZATION_STRATEGY.md
* PROGRESS.md
* CHANGELOG.md

PROGRESS.md must distinguish completed, in-progress, blocked and unstarted work.

20. Immediate Implementation Priorities

Execute in the following order:

1. Complete the repository audit.
2. Establish runtime and visual baselines.
3. Identify the strongest existing district.
4. Select one district and adjacent flight corridor as the initial vertical slice.
5. Create the art bible.
6. Resolve critical technical deficiencies.
7. Modernize the vertical slice.
8. Improve traversal and gameplay responsiveness.
9. Validate performance.
10. Expand successful systems across the world.
11. Validate player engagement.
12. Introduce monetization only after the core experience demonstrates sufficient value.

21. Final Product Objective

Veyra Burning should become a distinctive science-fiction universe with compelling exploration, polished gameplay, persistent progression and sustainable commercial potential.

The objective is not simply to create a larger game.

The objective is to create a game worth returning to.

22. Source References

* https://github.com/zwend94/veyra-burning/blob/main/README.md
* https://github.com/zwend94/veyra-burning/blob/main/index.html
* https://github.com/zwend94/veyra-burning/blob/main/js/main.js
* https://veyra-burning.vercel.app

All unverified technical assumptions, commercial projections and performance targets must be validated during implementation.
