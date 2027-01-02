# The Living RPG

The Living RPG requirements and design decisions. The initial implementation landed in PR #47. Current status and continuation are in [HANDOFF.md](../HANDOFF.md).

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

**Excluded** (orbital content is added by Milestone 8 below). New planets or regions, renderer or engine changes, graphics overhaul, multiplayer, monetisation, major combat rewrites, unrelated roadmap or stabilisation work, deployment.

**Delivery.** Coherent checkpoints committed and pushed to the branch throughout; a draft pull request reporting implemented work, gameplay, narrative and persistence changes, test results, limits, browser checks still needed, deferred work, review findings and the recommended next milestone. Keep Planned, Implemented, Integrated, Tested, Unverified and Deferred distinct. **Do not merge into `main` and do not deploy without the owner's approval.**

**Stop and ask the owner only when** a consequential creative decision cannot be deferred, an architectural choice needs escalation, existing saves or production are at risk, resources cannot finish the current slice, or blocked verification makes further work materially riskier. If resources run short, keep in this order: stability, faction foundations, progression, one storyline, verification and documents. Persistence and testing are not sacrificed.

### Order of work

The internal milestones above describe the Living RPG scope. Finish integration and verification at step 1 of the [master development sequence](../ROADMAP.md#master-development-sequence). Universe architecture and Connected World follow. Fleet and orbital expansion is step 6, after Phase I densification and the cinematic prologue. The major first-time player refinement is step 9.

## Milestone 8: faction fleet, vehicles and orbital expansion

Start this expansion at step 6, after Living RPG verification, extensible universe architecture, Connected World, Phase I urban densification and the cinematic prologue. Reuse the shared ground vehicle ownership and dealership interfaces. Deliver and verify one representative end-to-end prototype before expanding the catalogue. Elyndra and later planets inherit the resulting systems.

**Requirements.**
- Civilian and faction spacecraft and ground vehicles with real gameplay purposes (its ground vehicles build on the Connected World milestone's registry, ownership records and dealerships, [roadmap step 3](ROADMAP_REQUIREMENTS.md#connected-world-and-ground-transportation)), different capabilities, ownership terms, upgrade paths and progression. Each faction's vehicles recognisably its own, consistent with its lore, resources, ideology and the approved art direction.
- More orbital content at both Veyra and Kharuun: faction facilities, commercial stations, mobile headquarters, salvage sites, derelicts, civilian traffic, exploration. The two planets' orbits are narratively distinct.
- Access to facilities and vehicles tied to membership, rank, reputation, specialisation, equipment and story decisions. Independent pilots, merchants, explorers and other nonaligned players supported.
- Extend the existing docking, hangar, fleet, commerce, inventory, mission and save systems; no parallel replacements.
- Station interiors and ship boarding where technically feasible, with things to do in them.
- Follow `docs/lore/`, `docs/ART_BIBLE.md`, `docs/VISUAL_STANDARDS.md` and the originality rules. Keep desktop and mobile performance, the campaign and old saves. No merge or deployment without the owner's approval.

**Sequence.**
1. Finish the faction and RPG foundations.
2. Audit what exists: `js/fleet.js`, `hangar.js`, `space.js`, `orbittraffic.js`, `capitals.js`, `garage.js` and `khrover.js` (reuse the Connected World audit for these two and for the ground-vehicle registry, `docs/GROUND_TRANSPORT.md`), docking in `main.js` and `player.js`, `tests/orbital.cjs`, `hangar.cjs`, `budget.cjs`.
3. Write a compact specification (`docs/FLEET_ORBIT.md`).
4. Build one complete faction-linked orbital prototype.
5. Verify acquisition, travel, docking, missions, rewards, progression and save restoration.
6. Then expand to both planets and the other factions, as resources allow.

If resources run out, the specification and the exact next step are left in the repository.

## Design

Status: **planned** unless `HANDOFF.md` says otherwise. Numbers are starting values. Lore labels follow `docs/lore/CANON.md`: the factions and their arcs are **proposed** there and are used here as reversible working assumptions, not approved canon.

### Approaches considered

1. **A layer over what exists (chosen).** Membership, ranks and relationships are new data beside the existing `rpg.js` standing; reactions read it through `merchants.js`, `commerce.js`, `missions.js` and `encounters.js`; the storyline is a normal job module like `underground.js`. Smallest change, and old saves load with everything empty.
2. **A general quest and dialogue graph** that all content moves into. More expressive, but it rewrites shipped campaign code and its saves.
3. **Faction state inside `rpg.js`.** Fewer files, but it grows a shared module and couples membership to character statistics.

### 1. Faction rules

Reputation is `rpg.standing[f]` (-100 to 100, already shipped). Membership is separate, new, and optional.

| | Dominion | Kindling | Sump Syndicate | Free Traders |
|---|---|---|---|---|
| Idea | Order is what gets allocated | Take the lid off, then argue about who governs | Whoever supplies the city may tax it | Trade with anyone, owe no one |
| Divisions (lore) | Meter, Court, Quiet Office | Varro's war, Tamsin Ruddock's city | Brass Hand, Gutter Choir, Lusk brokering | Carraway, Ngozi and the independents |
| Representative | Inspector Hale, the Court | Tamsin, Halden | Moth, the Sump | Ngozi |
| Gathering place | Court | Halden, Long Patience | Moth's Exchange, the Sump | Glass Market |
| To join | standing >= -10 | standing >= 10, chapter 2 done | standing >= 10 | standing >= 10 |

Listeners, Silencers, Brass Hand, Gutter Choir and Ratchets are not joinable.

**Ranks.** Claimed by talking to the representative. Service counts that faction's contracts and arc missions.

| Rank | Dominion | Kindling | Syndicate | Traders | Needs |
|---|---|---|---|---|---|
| 1 | Registered asset | Volunteer | Runner | Stallholder | the joining terms |
| 2 | Licensed contractor | Cell hand | Earner | Factor | standing 25, service 2 |
| 3 | Warranted agent | Cell lead | Keyholder | Shipmaster | standing 45, service 5, level 6 |
| 4 | Liaison | Lamplighter | Table seat | Seat holder | standing 65, service 9, level 12; Kindling also the arc |

**Allegiance.** At most two memberships, and never Dominion with Kindling. Neutral is a full choice: **Free agent** (no memberships) earns 10% more on jobs. Leaving costs 20 standing and resets service; rejoining a faction you left needs standing 30. A member whose standing falls to -15 is expelled. Each rank's reward is paid once ever, across leaving and rejoining.

**Friendly to hostile.** Greetings change at trusted (15), sworn (60), wary (-15) and hostile (-50). At hostile: that faction's non-essential merchants refuse; essential ones (repair, crafting, medical) serve at +25% without restricted stock; its hired help may stop you in the street; its representative offers **amends** (credits, restoring standing to -40). Campaign and job conversations are never blocked.

**Rank perks** (ranks 2 and 3, through `rpg.extraBonus`; only current members): Dominion ship shields, less damage taken. Kindling shield regeneration, one more missile. Syndicate more salvage, one more pulse charge. Traders more hold, lower prices. Rank 2 also gives one piece of faction-issued gear and opens the faction's restricted stock and harder contracts.

**Relationship matrix.** Contract rewards move other standings: Kindling against Dominion (strongly, both ways); Syndicate slightly against Dominion; Traders neutral to all.

**Campaign.** The eight chapters already fight the Dominion and raise Kindling standing. A Dominion asset who carries the war on will be expelled; Hale says so when you sign. After the Meridian falls, the Dominion membership is with the holdover liaison office ("Inspector is a flexible title").

### 2. Narrative state and consequences

State (all optional, so format 2 saves without it load unchanged): `G.flags.fac` (`in`, `service`, `paid`, `out`), `G.flags.rel` (per person: `v`, `seen`), `G.flags.arc` (per arc: choices and `end`). Each is listed in `TABLES` in `js/saves.js`. A choice made inside a running mission is keyed by the job's seed: reload keeps it, a new attempt after abandoning starts clean.

**Kindling arc, "After the Lid".** Opens to Kindling members after chapter 4. Four missions, each with more than one way through.

| Mission | From | Situation | Choice | Lasting effect |
|---|---|---|---|---|
| Quiet Exit | Tamsin | A dock family is about to be added to the subject list | talk past the clerk, pay, or fight | Tamsin's trust, Dominion standing, heat |
| The Commander's Arithmetic | Varro | A hauler carries Keelside's pump parts and Dominion munitions | burn it, or take it | Keelside prices and talk; Varro or Tamsin |
| The Runner | Tamsin | A cell runner has been selling names to Hale | give them to Varro, let Tamsin handle it, or turn them | who trusts you; a later line of help or its loss |
| After the Lid | both | A raid, then: who speaks for the Kindling afterwards | **Council** (Tamsin), **Command** (Varro), or an **Accord** (needs Tamsin's trust and rank 3 or Traders standing 15) | ending reward, prices, greetings, crowd talk, codex |

Lines change if the Meridian has already fallen (`G.flags.won`); the arc can be played before or after.

### 3. Identity and progression

- **Specialisation** from points in a tree: 6 is Specialist, 12 is Master; two trees with 4 or more is a hybrid. Shown as a title on the character screen. Each specialisation opens an approach in the arc and at some dialogue checks, and a modest perk.
- **Level gates.** Joining and rank 2 have none; rank 3 needs level 6, rank 4 level 12. The job board adds **hazard work** at level 6 and **elite work** at 12: mixed enemy types, another objective, more pay and XP, their own material drops. Locked tiers are listed with the level they need. Ordinary jobs and the campaign do not scale.
- **Gear.** Faction-issued pieces (one per faction granted at rank 2, one sold to rank 2 and up). No new currency or rarity.
- **Feedback.** A Factions tab on the character screen: standing, rank, what the next rank needs, specialisation, level unlocks. Toasts on promotion and unlocks. Touch and gamepad navigate it like the other tabs.

### 4. Relationships and companions

`G.flags.rel[person].v` (-100 to 100) is one person's view of the player, not a morality score. Stages: stranger, ally (10), friend (30), confidant (55); estranged (-20 or lower). Every event counts once. Tracked: Tamsin, Deke, Moth; Sprat and Vane record only direct events.

**Prototype: Tamsin, "Three Names".** Opens at friend. She has three people from the berth she came in on: a Court clerk, one who is dead, one on the Meridian's staff roster. Visit each, bring back what you found, decide how much to tell her. It ends with her staying in the city work or stepping back, and it resolves on its own if left too long. Joining the Dominion estranges her; leaving and apologising can repair it. While close, she comments by radio on a few events.

The original noncombat Three Names investigation now distinguishes Nadia's willing message from a visit invitation, the locker keeper's witnessed record from assumptions, and Rusk's staff entry from any conclusion about his motives. Both the live staff-band and Court-file paths give the same established roster details before the report choice. Tamsin asks what is actually known; all/part/none keeps its existing disclosure extent, relationship rewards and historical stayed/stepped conditions. Her initial response and settled greeting distinguish truthful reporting under the existing command outcome from saying the trail went cold. The once-applied completion journal records what the player disclosed without changing rewards, quest IDs, save state or the independent timeout/aftercare. Former Format-2 outcomes remain valid; no fourth person or new Hush fact is introduced.

**Native followers:** Tamsin, Deke and Keeper Ilse have on-foot movement, relationship-gated support and individual errands. Romance remains deferred. Ilse’s Second Bowl choice now distinguishes restorative attention (nearest the player) from preservation (nearest Ilse, within the same player-centred radius). Both choices retain the same focus restoration, cooldown, target count, relationship award and job payout. Revisit her post or companion dialogue to ask about the bowl; the settled answer survives Continue and cannot be replaced or farmed. Native callback/save-normalization evidence is in `tests/companions.mjs`; rendered ordinary-input acceptance remains separate. Zenith native/canon exception: the bowl is tied to Ilse and the Tacet House; no standalone fixture may write campaign or loyalty state to a live save.

### 5. Lore discovery and revelation order

- A faction's codex entry opens on meeting its representative; arc and relationship entries on completion.
- Public knowledge only in faction text. In particular: do not state that the Dominion was a water authority (Oriel's to tell), anything about the Listeners' halls, the drains, the Silencers' origin, the taken, or the Drowning, and never what the Hush is (`docs/lore/STORY.md`, revelation matrix).
- Faction missions must read correctly in any campaign order and must not assume another arc was played.

### Built choices worth checking

- "Three Names" uses proposed names: Nadia Korr (the clerk), Dov Anse (who died), Rusk Oyelaran (on the Meridian's roster). The berth's fourth person is not mentioned.
- Specialisations open approaches in the arc: Hush (talk the clerk round), Pilot (slip the gunships), Gunhand (turn the runner), Blade (a thinner guard on the records door).

### Decisions for the owner

Each is reversible and built as written unless the owner says otherwise.

1. Proposed canon is used: the four factions, Tamsin against Varro, Hale's office, the subject list, Tamsin's three names.
2. Rank names and the two-membership limit are new.
3. The Dominion can be joined during a campaign that fights it, as a double life that further chapters end.
4. The informer is an unnamed cell runner; no named character is added.
5. **Calm and Fury.** The lore calls them tempo; the code scores them as morality. Nothing here changes the mechanic or keys faction content off it. Which should win is open.
6. **Originality.** The Hush ability list sits close to Force powers, and Kharuun's water politics to desert-planet fiction. Neither is extended here.

### Owner's decisions on the first review (2026-12-26)

1. **Ambushes belong to their sponsor.** The hired help a hostile faction sends is marked with that faction (`e.sponsor`, `js/factionlife.js`); killing it costs standing with the sponsor (`js/combat.js` `blood`), never the Syndicate's by default. The crew still looks like hired thugs, as §1 says.
2. **Gear is kept.** Faction gear bought or issued stays owned and keeps its own numbers after leaving or expulsion. Rank perks, rank rewards and member-only stock end with the membership.
3. **Defection ends the faction's work in hand.** Leaving or expulsion drops a running contract or storyline job of that faction, unpaid (`js/missions.js` `update`). A storyline step stays where it was and is offered again on rejoining, so nothing is blocked for good and every ending stays open. The free agent's tenth is paid only to a player who was a free agent from taking the job to finishing it.
4. **Wording follows the revelation matrix.** Player text no longer names the Meter, allocation or a tithe (the water-authority secret, `docs/lore/STORY.md` §9), and the Traders' "floor" is now the market, so it cannot be read as the deep city's Floor. `tests/factions.mjs` scans the faction modules' text for these words.

## Acceptance plan

| What | Check |
|---|---|
| Thresholds, joining, ranks, two-membership limit, Dominion/Kindling exclusion, leaving, expulsion, one-time rewards | `tests/factions.mjs` |
| Merchant refusal, surcharge, restricted stock, faction gear requirements, no duplicate or profit loop | `tests/factions.mjs`, `tests/commerce.mjs`, `tests/catalog.mjs` |
| Specialisation, level gates, job tiers | `tests/factions.mjs`, browser |
| Old saves (no new fields) and new saves round trip; malformed tables | `tests/saves.mjs` |
| Relationship values, one-time events, estrangement and repair | `tests/relations.mjs` |
| Joining, promotion, merchant change, hazard board, character screen, by input, desktop and touch | `tests/factions.cjs` |
| The arc start to end on two different endings, a death at a checkpoint, save and reload mid-mission, no reward twice | `tests/kindling.cjs` |
| Three Names by input | `tests/kindling.cjs` or its own job |
| Nothing else broke | full suite compared with the `main` run; budgets |

**Equipment comparison and prerequisites.** Character Gear respects the selected physical ship bay; unfiltered Gear and Inventory show both explicitly labelled comparisons. Moving an already fitted module leaves its previous bay empty. Unmet existing progression requirements are visible before attempting equipment; a denied request does not apply stats or save. Legitimate equip and unequip still use the established equipment and save APIs. See [QA](../QA_REPORT.md#gear-eligibility-and-physical-ship-bay-comparison--recovery) for acceptance status.
