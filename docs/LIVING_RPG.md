# The Living RPG

The assignment on branch `feature/living-rpg`, and the design that carries it out. Current progress and the next step are in `HANDOFF.md`, "Work in progress: Living RPG". This file holds the requirements and the design decisions.

## The assignment

Given by the owner on 2026-12-26.

**Objective.** Make Veyra Burning a cohesive, narrative-driven open-world RPG in which identity, allegiances, relationships, abilities, decisions and accomplishments materially change what happens. Depth, narrative quality, meaningful progression, agency and replayability come before new geography or feature count. New Vegas, Cyberpunk 2077, Mass Effect, Red Dead Redemption 2, Skyrim, Outlaws and No Man's Sky are design references only, never sources of names, characters or art.

**Milestones, in order, each a complete slice before the next:**

1. Narrative and technical foundations: five compact specs (factions; narrative state and consequences; identity and progression; relationships; lore discovery and revelation order).
2. Factions: Dominion, Kindling, Sump Syndicate, Free Traders. Ideology, divisions, representatives, territory, membership requirements, ranks, reputation thresholds, exclusive missions, equipment and services, gathering places, friendly to hostile reactions, defection. Reputation is separate from membership; staying neutral or independent stays viable; not good against evil; gameplay differs tangibly.
3. Progression: blade specialist, Hush adept, gunhand, pilot, hybrids; unlocks tied to XP, points, gear, crafting and faction rewards; new opportunities, not only damage; higher-level job boards meaningfully different; no universal enemy scaling; campaign difficulty preserved; mobile-friendly feedback on level, points, requirements, specialisation, standing and membership.
4. One complete faction storyline: 3 to 5 connected missions, natural introduction, several approaches, meaningful decisions, at least two persistently different resolutions, faction rewards, NPCs that remember. No generic fetch quests.
5. Relationship foundations among Tamsin Ruddock, Deke, Moth, Sprat and Vane, with at least one complete prototype. Physical followers only if the architecture supports them, otherwise deferred in writing. Romance only between adults and only where established by design.
6. Further depth only if resources allow: headquarters and safehouse use, identity, opening and replayability, other faction arcs.
7. Integration and verification.

**Also required.** Reactive NPCs, merchants, access, encounters and rumours by standing, membership, rank and district. Equipment tiers that serve playstyles, no new currencies, no duplicate rewards or money loops. Lore found through play under the revelation matrix in `docs/lore/STORY.md`. The universe bible is proposed canon and is not approved: label what is used, make reversible assumptions, flag consequential creative choices for the owner. Backward-compatible saves with explicit defaults, tested against older and new saves. No new dependencies, build step or rewrites. Deterministic tests for thresholds, ranks, competing allegiances, defection, merchant restrictions, level gates, equipment requirements, branching, relationship changes, save restoration, checkpoints and duplicate rewards; browser tests by input for the player-facing paths. Independent review after each substantial slice and before completion. A known baseline before changes; no check weakened and no baseline altered to hide a regression.

**Excluded.** New planets or regions, renderer or engine changes, graphics overhaul, multiplayer, monetisation, major combat rewrites, unrelated roadmap or stabilisation work, deployment.

**Delivery.** Coherent checkpoints committed and pushed to the branch throughout; a draft pull request reporting implemented work, gameplay, narrative and persistence changes, test results, limits, browser checks still needed, deferred work, review findings and the recommended next milestone. Keep Planned, Implemented, Integrated, Tested, Unverified and Deferred distinct. **Do not merge into `main` and do not deploy without the owner's approval.**

**Stop and ask the owner only when** a consequential creative decision cannot be deferred, an architectural choice needs escalation, existing saves or production are at risk, resources cannot finish the current slice, or blocked verification makes further work materially riskier. If resources run short, keep in this order: stability, faction foundations, progression, one storyline, verification and documents. Persistence and testing are not sacrificed.
