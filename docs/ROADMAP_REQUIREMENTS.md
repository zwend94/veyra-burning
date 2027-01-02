**2026-12-29 owner supersession.** [Galactic expansion foundations and release specification](GALACTIC_EXPANSIONS.md) governs future world scope, modular releases, expansion research and conversion of existing storylines. Any earlier language below that restricts preparation to five worlds, forbids assessment or fixes future ordering is historical. The existing release still follows its implemented campaign routing and mandatory acceptance gates.

**Current owner directive (January 1):** Liberation of Veyra opens the major campaign sequence; The Convergence follows as separate later content. Default Open World retains released-content access for new/existing saves. Optional progression sequencing does not activate mandatory locks. The older implementation/design snapshots below retain historical facts, not current order or gates. See [owner supersession](OWNER_SUPERSESSION_2027-01-01.md).

> Detailed requirements, historical amendments and acceptance criteria retained from main `586a4cf`. The [master roadmap](../ROADMAP.md) is the current sequence/status; newer explicit owner decisions supersede old status, not requirements.

# Veyra Burning: from action game to open-world space-fantasy RPG

The one development roadmap. What is built and what fails today is in `HANDOFF.md`; test evidence is in `QA_REPORT.md`; releases are in `CHANGELOG.md`. The starting-point survey and the superseded modernization plan are in `docs/archive/`. The owner's consolidated master roadmap amendment of 2026-12-26 is kept as submitted in `docs/ROADMAP_AMENDMENT_2026-12-26.md`, and the owner's Connected World and Ground Transportation amendment of the same day in `docs/ROADMAP_AMENDMENT_2026-12-26_CONNECTED_WORLD.md`; this file reconciles them with everything approved before them. The [revised master sequence and metropolitan priority](ROADMAP_AMENDMENT_2026-12-27_MASTER.md) supersede their ordering, not their remaining requirements.

## Goal

The owner’s later direction favors original sweeping galactic space opera, layered ancient mysteries and character-led institutional conflict across five civilizations. Location-specific earlier game references inform presentation/mechanics only; preserve original IP and all established canon and release constraints.

Keep everything the game has today and grow it into a full open-world RPG in the spirit of Grand Theft Auto, Red Dead Redemption 2 and No Man's Sky, with a space-fantasy flavour: Carnivorous becomes a blade-and-powers adept of a lost mystic order. The aim is not a larger game but one worth returning to: preserve what works and do not rebuild a working system without a demonstrated gameplay or technical benefit.

## Decisions already made

| Question | Answer |
|---|---|
| Weapon | An original energy blade that deflects bolts. Done: `CONTRACT.md` now says "no lightsaber lookalikes". |
| World size | Five initial developed planets: Veyra, Kharuun, Elyndra, Chandra and Habes (new names provisional), each independent with its own orbit and campaign; the sixth overarching campaign is The Convergence. Owner-approved [five-world amendment](ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md) supersedes the earlier three-world scope. Five is not a limit: shared registries support future worlds, stations and campaigns ([CONTRACT.md](../CONTRACT.md#universe-modularity-owner-2026-12-26)). |
| Technology | Must run on phones and deploy on Vercel. There is no build step: one may be added only for a concrete need shown by measurement (for example bundling for phone load time), and the user decides. Licensed asset files are allowed (`assets/CREDITS.md`). |
| Order of work | Preserve existing systems and acceptance while the owner-authorized three new planetary workstreams and galactic design run independently; a phase counts as done when it is played, not when written. |

## Status

See the current [master roadmap](../ROADMAP.md) and [handoff](../HANDOFF.md). The dates and branch-specific checkpoints in this reference preserve decisions and acceptance requirements, not current release state.

## The original fantasy (working names, all open to change)

- **The Hush:** the quiet underneath a planet of forty billion voices. Adepts hear it and move things with it.
- **The Listeners:** the order that kept it, erased by the Dominion a generation ago. Their halls lie in the deep levels.
- **The stillblade:** a flat ribbon of light strung taut between a grip and a floating keystone. It reads as a bright arc, not a glowing rod, and can be flicked out like a whip. Its sound is a struck-glass ring with a low drone, synthesised in `audio.js`.
- **Silencers:** Dominion adept-hunters who carry violet blades. They are the late-game enemy and the answer to a maximum wanted level.
- **Calm and Fury:** the two ways to use the Hush. Choices and methods move the hero along it, and it changes powers, dialogue and the ending.

Guard rails for the rewritten contract: no Star Wars names, phrases, ship or helmet silhouettes, robe-and-hood costume copies, sound imitations, cylindrical glowing-rod blades or opening crawl. Guns stay; the blade is a fourth option on foot.

## Approach

Build a small playable slice of the new fantasy first, prove it is fun, then widen. Every round follows the repository's habit: run the suite, fix the worst thing, rerun, accept the baseline, commit. Work happens on a branch cut from `main`; pushing to `main` deploys to the public site, so it happens only on the user's word (`CLAUDE.md`, "Working rules").

New systems go in new modules so the existing ones stay readable. Story and job code keeps reaching the engine only through `G.api`.

## Phases

### Phase 0: Foundations

- **Contract and docs:** rewrite the originality section of `CONTRACT.md`; record the new modules and `G.api` additions; update `CLAUDE.md`.
- **Local Three.js:** serve Three.js r170 and the fonts from the repository instead of a CDN. This removes the load failure, lets the tests run without a network and makes offline play possible.
- **Test environment:** install Playwright, run the full suite, record the real baseline, and look at the screenshots.
- **Save format 2:** version number, migration from the current save, three slots, autosave at checkpoints inside a chapter, export and import as a file.
- **Build step:** none so far. Revisit only with measurements (the likely case is bundling for phone load time).
- **Budgets:** set phone and desktop limits for draw calls, triangles and memory in the suite, alongside the existing 25% triangle rule.

### Phase 1: The adept slice

- **Stillblade:** light and heavy attacks, a three-hit chain, lunge to a locked target, block, timed deflect that returns bolts to the shooter, a blade trail and impact sparks.
- **Melee animation:** extend the procedural rig in `people.js` with swing, guard, stagger and finisher poses.
- **Focus:** a new meter, filled by deflects, hits and time, spent on powers.
- **First powers:** push, pull, throw (crates, wreckage, troopers), and a long leap that replaces holding jump for the boost pack once learned.
- **Enemies that answer it:** troopers that keep distance and flank, a baton-carrying melee guard, bulwarks whose shield can be pulled away.
- **Controls:** keyboard, gamepad and touch layouts for blade and powers. Touch gets a power wheel; phones are a first-class target.
- **One quest to try it in:** "What the Noise Hides", placed after chapter 2. Carnivorous falls into the deep levels, finds a Listener hall and the blade. The eight existing chapters keep their steps and order.
- **Tests:** `tests/blade.cjs` and `tests/hushpowers.cjs`, driven by input events, plus pilot support for melee.

Stop here and play it. If the blade and powers are not fun, fix that before any breadth.

### Phase 2: Role-playing core

- **Experience and levels** from fights, jobs, discoveries and flying.
- **Four skill trees:** Blade, Hush, Gunhand, Pilot. The six current upgrade tracks move into gear so nothing bought is lost.
- **More powers, unlocked by tree and by alignment:** slow time, mind sway (talk past guards, turn an enemy), shield bubble, sense (see through walls, find secrets); Calm line (heal, pacify, lift allies), Fury line (crush, chain arc, rage).
- **Gear and inventory:** blade keystones and grips with real differences, gun mods, coats, ship modules; rarity tiers; a stash.
- **Crafting:** scrap, salvage and mined ore become parts at Odessa, Quill and Grist.
- **Alignment and factions:** separate standing with the Kindling, the Dominion, the Sump syndicate and the free traders. Prices, access, ambushes and street reactions follow it.
- **Dialogue with consequences:** skill and alignment checks, and outcomes the journal remembers.
- **Journal:** quest log, codex of people and places, statistics, map filters.

### Phase 3: Story

- **Act I (existing, kept):** chapters 1-8, with short Hush moments threaded in as optional lines, not new steps.
- **Act II, "After the Fire":** the Dominion sends Silencers. Find three Listener halls, a surviving teacher, and build a second keystone. Each hall is a traversal-and-puzzle space built on powers.
- **Act III, "The Quiet War":** free the districts one by one, choose who governs Veyra afterwards, confront the Silencer captain. Three endings from alignment and faction standing.
- **Recurring political character (owner-approved canon; bounded Act I–III implementation on PR #63):** [Edrin Valech](lore/VALECH.md), a nonhuman commander of the prologue flagship, present indirectly in Act I, in direct contact with Carnivorous in Act II and central to the public count in Act III. Preserve the three governance endings; keep later campaign appearances optional, gated by their own milestones.
- **Companions:** Tamsin, Deke, Moth and one new Listener character, each with a three-part personal quest and a follow-and-fight mode.
- **Side stories:** ten multi-step stranger stories in the Red Dead manner, found in the street, not on a board.

**Milestone 7 implementation checkpoint (2026-12-27):** [Veyra campaign handoff](VEYRA_CAMPAIGN.md). Acts II–III, their three collectives/mandates, four personal quests, Edrin Valech’s optional Act I receipt and Act II/III allocation choices, and City Beneath chapters 2–12 are implemented and merged in #63, pending full ordinary-input browser/hardware acceptance. Act I and its existing saved checkpoint remain unchanged. This authorized parallel implementation does not reprioritize the revised master sequence or accept milestones 4–6. Remaining ambient companion behavior and underground repeatables are tracked in the campaign documents.

### Phase 4: A denser Veyra

- **Districts:** grow from 5 to about 12, including a spaceport, a foundry, a university quarter, a pleasure pier, a Dominion prison and a slum built on a crashed liner.
- **The deep levels:** a continuous walkable underworld below the districts, with the Listener halls and syndicate dens.
- **Interiors:** cantinas, shops, apartments and a garrison that can be entered, not just counters on the street.
- **Take any vehicle:** hijack traffic cars and bikes, with a wanted response; garages to keep them.
- **Living crowd:** daily routines, work and home, reactions to the blade and to alignment, witnesses who report crimes.
- **Safehouses:** buy and furnish; stash, wardrobe, trophy wall, fast travel.
- **Liberation:** each district has Dominion posts (checkpoint, comms mast, barracks). Clearing them changes patrols, shops, banners and music there.
- **Activities:** blade duelling ring, ring races with ghost times, bounty hunting, dice plus a card game, arena waves, courier time trials, street musicians.
- **Things to find:** Listener echoes (short memories that raise focus), rooftop climbs, graffiti, lost cargo, scan log of species and ships.
- **Wanted level 5:** a Silencer joins the hunt.
- **Random encounters:** grow from 3 types to about 25, weighted by district, time, weather and standing.

### Phase 5: Orbit

- **Fleet battles** with both sides' capital ships firing, and boarding actions fought with the blade.
- **Mining and salvage** as free activities, not only jobs; a pirate haven in the Karrow Belt; the wreck Old Sorrow as a walkable dungeon.
- **Ship building:** module slots (guns, shields, engines, utility), more hulls, paint and decals.
- **Wingmen:** hire or bring companions; simple orders.
- **Hush in the cockpit:** a brief slow-time and a sense that marks threats.

### Phase 6: Graphics

The look is defined in `docs/ART_BIBLE.md` (direction approved 24 December 2026). How a change is judged is in `docs/VISUAL_STANDARDS.md`.

**Approach.** Improve the existing renderer and the code-built world, adding licensed textures or models only where they clearly beat code. Considered and not chosen: an asset-led rebuild (large downloads, new loaders, memory the phone budget does not have) and a renderer replacement (risks every system for little visible gain without new content).

**Pipeline, in priority order.** Each step lists what it improves at once.

| # | Step | Main content | Reaches |
|---|---|---|---|
| 1 | Shared light and atmosphere | Per-place key, fill and fog; baked light pools; grade; less washed-out noon haze | Every scene |
| 2 | Shared materials and shaders | The material families of the art bible in the two shared materials; grime, seams, puddle mask; one small atlas if it earns it | City, districts, ships, interiors |
| 3 | Ground and underground detail | Replace ball trees; break up flat decks and blank walls; shopfront depth, pipes, cables, stock | 12 districts, deep places |
| 4 | Elevated districts and skyline | Tower crowns and silhouette variety, landmarks, spaceport hardware | Skyline from everywhere |
| 5 | Atmospheric flight and cloud | Climb through the decks, crossing continuity, traffic | Every flight |
| 6 | Space and orbit | Planet night lights, nebula regions, belt and wreck depth, station traffic | Orbit |
| 7 | People and craft | Silhouettes, faces, hands, nav lights, damage states | Everywhere |
| 8 | Animation and movement | Weight, idles, anticipation, banking | Everywhere |
| 9 | Combat effects and cinematics | Impacts by material, Hush distortion, shields, explosions | Fights |
| 10 | Interface and final polish | HUD quieting, in-world screens | Everywhere |

HUD quieting starts from PR #56’s merged collapsible objectives. Mobile notification coordination, adaptive modes and viewport and gameplay verification remain open.

**Budget gate.** Compare changed scenes with the recorded evidence in [QA_REPORT.md](../QA_REPORT.md). The established ceilings and outstanding desktop heap issue still apply.

**Prototype follow-up.** The art direction and Halden kit are integrated, along with pieces of the flight and orbit prototypes. Refer to [CHANGELOG.md](../CHANGELOG.md) for the merge record. Remaining work includes the high cloud deck, noon skyline, asteroid and station depth, and combat readability on phones. Use the scenes below to verify changes. Reuse integrated prototype work before extending the kit to other districts.

| | Where | Pipeline steps | Fixed scenes (`gfx.cjs`) | Gameplay checks |
|---|---|---|---|---|
| A | Halden Terrace, ground level | 1, 2, 3 | halden-noon, -dusk, -night, -rain; sump as a control | opening, cantina, shop, npc |
| B | The Anchorage and the climb above it | 4, 5 | anchorage-dusk, skyline-noon, -dusk, sunset, rain-flight | aloft, moves, map |
| C | Cinder Dock and Iron Meridian approaches, with a fight | 6, part of 9 | orbit, meridian, hangar | flight |

Each prototype: capture the baseline first; make one coherent batch; capture desktop and phone stills and frames during movement (a small capture script is part of A); run `quality.cjs`, `budget.cjs`, `gfx.cjs` and the checks above; record costs; one `visual-critic` review; list the five largest remaining deficiencies; one correction pass. A further round needs a stated reason and the owner's budget. The lead owns shared rendering modules; no agents for mechanical work.

**Acceptance, all three.**

Measured:
- `quality.cjs` passes at all three settings with no page errors.
- `budget.cjs` shows no new failure; no scene's draw calls, triangles, geometries, textures or heap rises more than 10% over the baseline recorded at the start of the milestone, and none crosses a limit.
- The named gameplay checks pass as they did at the start. Collision boxes, walk nodes, layout streams, mission steps and save data are unchanged (checked by diff and by the tests).
- Each target scene's `det` (edge detail) does not fall and `dark` stays under 0.05 unless the scene is underground; `hot` stays under 0.01.

Seen, in before and after pairs at desktop and phone size:
- Three materials can be told apart in the foreground without reading colour alone.
- Every bright area has a visible source.
- No art-bible "Prohibited" item remains in the target scenes.
- The route and any enemy are readable on the phone frame.
- Movement frames show no popping, shimmer or z-fighting that was not there before.
- The owner approves the pairs. Frame rate on a real device stays unclaimed until measured on one.

Extra for A: no faceted-ball foliage, no featureless deck area over about 100 square metres. For B: the climb to 5200 m has no abrupt colour or density step between captured frames; the Anchorage reads as a spaceport with the HUD hidden. For C: a friendly, an enemy and their fire can be told apart in one phone frame during a fight.

**What the baseline screenshots showed** (headless, 960x540, 24 December): faceted-ball trees in Halden; large uniform decks (Glass Market, Anchorage, Foundry); blank slab walls in Sovereign Court; towers sharing one window grid; flat, dim underground surfaces (Keelside deck); a washed-out noon skyline; a regular net of lights on the planet from orbit.

**Reuse.** `feature/visual-fidelity` is already on `main` (pull requests 17 and 20); `tests/visual.cjs` and `js/gpu.js` come from it.

**Still wanted from the earlier Phase 6 list:** cascaded sun shadows or a cheaper equivalent on desktop, more local lights by a baked or clustered approach, ships that break apart, destructible props and cover, lit interiors, better skin and metal shading, a readable hero coat and blade.

### Phase 7: Sound and music

- **Blade and powers:** ignite, hum that follows swing speed, clash, deflect, push and pull.
- **Adaptive score:** layers that follow exploration, stealth, combat and duels; a theme per district; a motif for the Hush.
- **Voices:** synthesised per-species babble for conversations, and combat barks.
- **In-vehicle radio:** a few generated stations with news that reflects what the player did.
- **Footsteps and ambience** per surface and district.

### Phase 8: Feel, onboarding and access

- **First ten minutes:** a guided opening that teaches by doing, with hints that stop once a skill is shown.
- **Impact:** hit-stop, finishers, slow-motion on a last kill, controller rumble and phone haptics.
- **Options:** three difficulty levels, key and button rebinding, field of view, subtitles size, colour-blind markers, reduced motion (partly present), hold-versus-toggle.
- **Phone play:** revised touch layout for the larger move set, auto-aim assist, text sizes, install to home screen and offline play (a web app manifest and a service worker; both work on Vercel).
- **Photo mode,** with free camera, time of day and filters.

### Major first-time player experience overhaul

Step 9 follows completion of Kharuun. Distinct from the cinematic prologue/tutorial at step 5; preserve the existing opening choices and test them in context. The goal is for an unfamiliar player to launch the game and understand how to play without outside instructions. The existing Dead Weight opening, contextual tips, early Court-form choice and open-city transition are the starting point. See the handoff for remaining acceptance.

- **Clear title-screen entry,** then an **immediate narrative hook:** a reason to care about somebody in the first minutes, and early NPC conversations.
- **Intuitive controls:** the first actions work without reading a controls list, on keyboard and mouse, gamepad and touch.
- **Contextual tutorials:** each mechanic taught when it first matters, by doing it; hints stop once it is shown. No disconnected tutorial mechanics, no walls of menus or exposition.
- **Clear objectives and navigation:** always one visible next thing to do, and a way to it.
- **Meaningful early rewards:** something earned early that changes what the player can do.
- **The strongest mechanics met naturally:** combat, flight, exploration, progression and factions reached through play; early sight of the game's most distinctive places; an easy step into open-world freedom.
- **Judged by people:** validated by real unfamiliar players on a phone and on a desktop, not by bots alone. The owner arranges those players; automated tests only guard what they found.

### Phase 9: Reasons to come back

- **Daily and weekly contracts,** generated from the date so everyone gets the same ones.
- **Achievements and statistics.**
- **Legendary bounties and duels** that appear after the story.
- **New Game Plus** carrying skills and gear into a harder run with the other alignment.
- **Local best times** for races and trials.

## Engineering tracks

Cross-cutting work from the archived modernization plan (`docs/archive/OPEN_WORLD_MODERNIZATION_PLAN.md`) that no phase above already holds. Proposed, not scheduled; each needs measurement before work starts, and none may break old saves.

- **Architecture:** `main.js` still assembles boot, zones, saving, the map, the HUD feed, `G.api` and the frame loop. Separate these into services only gradually and only where coupling causes a measured problem; give the shared `G` state explicit ownership; load districts asynchronously; free resources when a zone or place unloads; report errors; move gameplay numbers into configuration; add continuous integration for the Node checks and the suite.
- **Performance:** targets are 60 frames per second preferred and a stable 30 as the floor, zero critical runtime errors and no known reproducible save corruption, on an iPhone 13, a Pixel 7, current desktop browsers and tablets. These are targets, not results: nothing has been measured on a real device (`QA_REPORT.md`). The gate today is `tests/budget.cjs`.
- **Seamless traversal:** foot, ship, take-off, city traffic, climb, orbit, docking or landing and back on foot should read as one journey. Loading boundaries may stay where needed but sit behind cinematic transitions. Improve the existing crossing incrementally.
- **Living world:** an encounter director with bounded simulation budgets, cooldowns and cleanup, drawing on schedules, merchants, faction relations and district events so that each event offers a decision. Partly present in `encounters.js`, `crowd.js` and `economy.js`.
- **Accessibility:** control sensitivity, camera settings, interface scaling and touch assistance, in addition to the options in Phase 8.
- **Progression loop:** explore, discover, complete activities, earn, upgrade, unlock, explore further; avoid grinding and artificial barriers.
- **Commercial plan** and **visual standards** have their own documents: `docs/COMMERCIAL_STRATEGY.md`, `docs/VISUAL_STANDARDS.md`.

## Cloud sync: what it would need (not planned, no backend exists)

- **Identity:** a sign-in, or a private recovery code for players who do not want an account.
- **Storage:** one record per player and slot, holding the same format 2 text that export writes (tens of kilobytes at most), plus a revision number.
- **Conflicts:** upload only over the revision last downloaded. When both sides have moved on, show both with chapter, credits and date and let the player choose. Never merge.
- **Offline first:** the browser copy stays the one that is played; sync runs after a save and when the page opens, and a failure never blocks play.
- **Safety:** the server checks size, format and owner, limits how often it is called, and keeps a few earlier revisions. Saves are editable by players, so nothing competitive may trust them.
- **Privacy:** a privacy notice, deletion on request and a data export.
- **Cost and hosting:** a function and a database beside the Vercel site; both are new running costs.

## Master development sequence

This table preserves the owner-approved dependency sequence, with a parallel-development exception for milestone 10 and narrative design for milestone 12 per the [five-world amendment](ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md). Historical amendments are preserved, and individual phase numbers or Living RPG milestones retain their original meaning. Parallel implementation is not acceptance or merge authorization.

| # | Work | Requirements |
|---|---|---|
| 1 | Complete Living RPG integration and verification | [Living RPG](LIVING_RPG.md) |
| 2 | Complete extensible universe architecture | [Extensible universe architecture](#extensible-universe-architecture) |
| 3 | Complete Connected World and ground transportation | [Connected World and ground transportation](#connected-world-and-ground-transportation) |
| 4 | Veyra Urban Densification and Vertical Metropolis — Phase I | [Phase I](#veyra-vertical-metropolis-deferred) and [Urban Densification](URBAN_DENSIFICATION.md) |
| 5 | Cinematic prologue and integrated gameplay tutorial | [Cinematic prologue](#cinematic-prologue-and-integrated-tutorial) |
| 6 | Complete reusable fleet, vehicle and orbital systems | [Living RPG, Milestone 8](LIVING_RPG.md#milestone-8-faction-fleet-vehicles-and-orbital-expansion), [fleet/orbit foundation](FLEET_ORBIT.md), [shared celestial rendering](#step-6-acceptance-shared-celestial-rendering); Phase 5 |
| 7 | Complete Veyra’s campaign and underground storyline | Phase 3 and [Underground campaign](UNDERGROUND_CAMPAIGN.md) |
| 8 | Complete Kharuun’s regions, orbit and independent campaign | [Kharuun](KHARUUN.md) |
| 9 | Complete first-time player experience refinement | [First-time player experience](#major-first-time-player-experience-overhaul) and Phase 8 |
| 10A | Develop Elyndra, all six regions, orbit and independent campaign | [Elyndra brief](GALACTIC_CAMPAIGNS.md#campaign-3-elyndra--the-cost-of-attention); owner-authorized parallel work; [playable checkpoint](ELYNDRA.md) |
| 10B | Develop Chandra, civic capital/regions, orbit and independent campaign | [Chandra brief](GALACTIC_CAMPAIGNS.md#campaign-4-chandra--a-signature-is-not-a-vote); owner-authorized parallel work |
| 10C | Develop Habes, royal capital/regions, orbit and independent campaign | [Habes brief](GALACTIC_CAMPAIGNS.md#campaign-5-habes--a-crown-is-held-in-trust); owner-authorized parallel work |
| 11 | Complete remaining core gameplay systems, including advanced metropolitan features | Remaining work in Phases 4, 6, 7, 8 and 9; [metropolis](#veyra-vertical-metropolis-deferred) |
| 12 | Develop The Convergence, linking five independent campaigns | [Design and consequences](GALACTIC_CAMPAIGNS.md#campaign-6--the-convergence-design-only); implemented; later-campaign adaptation subject to normal acceptance |
| 13 | Complete commercial polish, performance, accessibility and release verification | Engineering tracks and [Commercial strategy](COMMERCIAL_STRATEGY.md) |

### Five-world parallel implementation and release track

All five worlds have registered playable local slices and distinct orbital destinations; twenty directed chart routes pass deterministic integration. The Veyra campaign (Acts I–III), Kharuun Acts I–V after #103, Elyndra Open Charter, Chandra civic campaign and Habes charter campaign have local defined outcomes. The current merged Chandra expansion and overnight improvements add optional earned content and shared navigation, relations and commerce. Dominion Quarter adds four connected districts, transport and landmark models with safe visual fallbacks. See [HANDOFF.md](archive/HANDOFF_2026-12-28_pre-integration.md#current-release-and-active-work-2026-12-27) for the exact release and active assignments.

- Next priority: verify and deepen the now-implemented milestone 8 Kharuun six-region Acts IV–V and milestone 9 contextual first-hour checkpoints through natural inputs and appropriate hardware; preserve progression, rewards, persistence and travel. Wider regional/orbital activities and unfamiliar-player evidence remain gates. This is a historical checkpoint, not the current campaign sequence or implementation prohibition.
- Maintain the existing five-world slices, expand local activities within approved cultural and narrative scope, and preserve non-member access. Zenith's implemented five-level hub (#105) is a reusable integration venue for compatible existing mechanics; do not move planet-exclusive stories/progression there or build unfinished systems early. Support asset batches through the existing registry and budgets.
- Integrate via the existing registries, optional Format-2 state, and lifecycle contracts. Preserve the owner-approved release policy: deterministic and scoped checks are mandatory, browser/device unavailability can defer those checks without pretending they passed; no known critical/high regression may ship.
- Historical design-only restriction: the later shipped Convergence and current owner directive supersede the original local-completion/implementation gate. Commercial readiness still requires accessibility, source/license review, physical device/budget and comprehensive gameplay evidence.

### Step 6 acceptance: shared celestial rendering

Owner requirement (2026-12-27). Step 6 is not complete until the universe looks continuous across planetary orbits:

- Every registered planet is visually identifiable from every other planet's orbit, by atmosphere colour, surface features and night-side lights where the world has them. The five-world registry already provides all twenty directed routes and remote bodies; rendered visual distinction remains unverified on the current integrated tree.
- Positions, relative sizes, lighting and navigation markers come from one shared registry and agree with each other; one star and one starfield serve every orbit.
- A skip between worlds reads as continuous travel.
- A new planet joins by registration, with no new rendering code.
- Flight, docking, atmospheric transitions, missions and saves keep working; repeated travel creates no duplicate objects or leaks; performance budgets are unchanged; desktop and phone pictures from the running game are recorded.

The design is in [the shared sky](FLEET_ORBIT.md#shared-sky); what has and has not been verified is in [QA_REPORT.md](../QA_REPORT.md).

**Five-PR release checkpoint (2026-12-27):** combined #65, #68, #67, #66 and #69 passed 41/41 deterministic jobs. Asset fidelity phase 2 (31 registered models), Glassway Terrace (second Phase I neighborhood), Forgotten Reach (step 8 Act III slice), and mobile UX refinement are implemented in the authorized release sequence. Browser and physical-hardware acceptance are outstanding, waived solely as release gates for these PRs. This does not mark Phase I, all of Kharuun, or other roadmap milestones complete. Cinematic Phase II is separate and excluded. See [QA](archive/QA_REPORT_2026-12-27_pre-consolidation.md#five-pr-release-integration-2026-12-27).

**Integrated verification checkpoint:** main `fd85fee` and its READY production deployment include the merged milestone 1–7 implementation slices. The latest complete combined deterministic run passes; actual browser, hardware and some full campaign acceptance remain open. No milestone is marked fully accepted by this evidence. See [remaining acceptance and unresolved visual report](INTEGRATED_RELEASE_VERIFICATION.md), with earlier branch results retained in QA_REPORT.md.

**Galactic narrative/cinematic campaign checkpoint:** [master scene audit and 69 earned optional cues](GALACTIC_NARRATIVE_CINEMATICS.md) implement the present Veyra and Kharuun narrative scenes over independent #87 director infrastructure, with local choices, two optional earned interplanetary comparisons, no mandatory cutscenes or Convergence implementation. Combined deterministic 49/49 on branch stack; actual browser/device framing and full new-planet integration pending. Future Kharuun Acts IV–V and new planet briefs preserve every local campaign's independence and the Hush mystery.

**Cinematic Phase II checkpoint (step 5):** upgraded render-only Veyra reveal and Kharuun arrival, actual registered flagship/bridge/cast/evidence assets and their original fallback, preserving the original eased playable prologue. See [prologue staging and acceptance](PROLOGUE_HANDOFF.md). Deterministic verification does not establish browser/hardware visual acceptance.

**Campaign cinema foundation (cross-milestone):** reusable native cue presentation, optional player-controlled captions/camera, checkpoint-safe format 2 seen history independent of progression. Narrative cue content and acceptance remain separate. [Contract and handoff](CAMPAIGN_CINEMATICS.md).

Throughout every step: defect fixes, performance protection, save compatibility, small modularity improvements, and incremental urban, graphical and navigation improvements (decision 4 below). The order never postpones a critical stability fix or a foundational dependency. Within a step, testing what is built comes before new breadth (`HANDOFF.md`).

Technical phase dependencies still apply: Phase 2 rests on Phase 1, and Phases 3 to 5 on Phase 2. Phases 6 to 8 (graphics, sound, feel) may continue in small slices alongside, as the amendment allows small navigation, usability, environmental and visual improvements at any time; their large remaining parts are step 11, except Phase I urban densification at step 4 and the prologue/tutorial at step 5.

## Risks

- **Phones.** More districts, effects and enemies press on memory and draw calls. Budgets in the suite, plus the existing automatic quality drop, are the control.
- **Test bots.** `tests/pilot.js` plays every chapter. New mechanics must not change how chapters 1-8 play, and the pilot must learn melee before melee is required anywhere.
- **Layout stability.** Detail must keep using its own random streams, or every building and prop moves.
- **Old saves.** Migration must be tested with a real current save.
- **Scope.** This is a very large plan. The phase order is chosen so the game is better and shippable after each phase, and work can stop at any boundary.
- **Originality.** Every new name, silhouette and sound is checked against the contract's guard rails before it is committed.

## Open questions for later

- Final names for the Hush, the Listeners, the stillblade and the Silencers.
- Whether the hero stays Carnivorous only, or the player can change appearance.
- Whether a build step is worth adding, decided by phone load measurements.
- How the Apache 2.0 licence and any commercial plan fit together (`docs/COMMERCIAL_STRATEGY.md`).

## Universe scope (owner, 2026-12-26)

Replaces "Phase 10: Two more worlds", and the original three-planet scope is expanded by the owner’s [five-world amendment](ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md). Veyra Burning is an extensible, narrative-driven, open-world space-fantasy RPG universe. Five independent, fully developed planets, each with orbit, identity, regional activities and real links to the shared RPG systems, are the initial scope, not an architectural limit. The owner authorizes parallel development of Elyndra, Chandra and Habes, narrative integration now under the historical amendment; subsequent implementation and the current owner order supersede its former Convergence gate. Original IP and established lore, architecture and release protections stand.

**Veyra** (civilization, political power, inequality, industry, urban conflict). Keeps Act I (the eight chapters), Act II "After the Fire", Act III "The Quiet War", the underground campaign, the faction campaigns, companion and relationship stories, and every existing district, interior, settlement and orbital place. Acts II and III stay on Veyra. Its orbit is to be completed with distinct faction facilities, commercial stations, shipyards, civilian traffic, salvage, explorable interiors and space activities.

**Kharuun** (desert, frontier settlements, scarcity, survival, commerce, exploration, local politics, independence). Keeps its multi-act campaign, characters, built regions and the planned six-region expansion (`docs/KHARUUN.md`). Ground play grows through distinct settlements and cultures, ground vehicles, local and interplanetary trade, independent factions, environmental hazards, ancient discoveries and optional stories, and regional progression. Its orbit gets resource transport, commercial facilities, prospecting, salvage, independent operators, faction activity and exploration. Its campaign must stand as a complete story, not an extension of Veyra's.

**Elyndra** (provisional name). A lush, mountainous ocean world: forests, mountains, oceans, islands, coasts, rivers and waterfalls, floating or elevated settlements, its own wildlife, ancient ruins, science and exploration, and conflict between preservation and exploitation. Provisional regions: Crownwater (floating or coastal capital), Verdant Reach (forest and wildlife), Shattered Coast (coastal settlements, salvage), Skyroot Highlands (mountain communities, elevated traversal), Silent Basin (ruins), Drowned Archive (submerged structures). Its own multi-act campaign (themes: discovery, lost history, scientific responsibility, preservation, the cost of ancient knowledge), characters, factions, economy and progression, and an orbit of exploration vessels, research stations, expeditions, ancient structures and trade. The Hush's established mysteries are kept; Elyndra must not explain its full nature. Names and regions are reconciled with the universe bible before any design (`docs/lore/CANON.md`, "Planets and campaigns").

**Chandra** (provisional name). An original prosperous republican world of civic institutions, diplomacy, rolling hills/lakes, universities and public/exclusive residential spaces. Votive Capital, Assembly of Tables, public gardens, commercial and records routes, diplomatic stations including Parallax and civilian passage. Independent multi-act campaign about procurement accountability, competing public interests, diplomatic legitimacy and reforms. Preserve meaningful non-affiliated participation, local access, property and commerce. [Campaign brief](GALACTIC_CAMPAIGNS.md#campaign-4-chandra--a-signature-is-not-a-vote).

**Habes** (provisional name). An original wealthy aristocratic monarchy, Kept Crown and rival Aulren/Tessivar households, Glassmere capital with palace/gardens, estates, mountain and coastal retreats, cultural institutions, orbital hospitality and civilian ceremonial fleets. Marrowlight Exchange is a public terminal; independent player can participate in court proceedings without allegiance. Multi-act succession, trade and oversight choices with lasting local effects. [Campaign brief](GALACTIC_CAMPAIGNS.md#campaign-5-habes--a-crown-is-held-in-trust).

**The Convergence** (historical proposed design, preserved for context). The existing overarching campaign is separate later content; the old five-campaign implementation gate is superseded. A five-act coalition-facing arc of fractured routes, separate tables, verified common receipt, negotiated terms and post-ratification departure. Multiple political outcomes, continued public access and local sovereignty, no obligatory allegiance or Hush revelation. The bounded read-only cross-campaign consequence matrix is documented in [Galactic campaigns](GALACTIC_CAMPAIGNS.md#cross-campaign-consequence-matrix); actual adapters are future design, not implemented.

### Extensible universe architecture

Step 2 follows Living RPG verification and precedes Connected World. [CONTRACT.md](../CONTRACT.md#universe-modularity-owner-2026-12-26) defines the modularity rule. Reuse the planetary registration already on the consolidated branch. The remaining interfaces and verification are tracked in [HANDOFF.md](../HANDOFF.md). The consolidated branch now has deterministic checks of both Kharuun acts, local save recovery and orbit/campaign registry isolation; shared scoped destination lookup and format-2 recovery, registered transit and orbital facility/offer interfaces are likewise implemented and deterministically checked; normal-input browser acceptance remains required.

1. Audit the world, zone, travel, mission, faction and persistence code.
2. List the hardcoded assumptions that block more planets (for example the `city`/`space`/`kharuun` zone set, `missions.js` returning early on Kharuun, Kharuun state in `G.flags.kharuun`).
3. Generalize only the interfaces that need it, a step at a time.
4. Check Veyra and Kharuun against the shared interfaces.
5. Set reusable patterns for registering orbital environments and campaigns.
6. Namespace planet-specific saved state, keeping save format 2 loadable.
7. Make planet assets and environment resources load and release cleanly.
8. Demonstrate the shared interfaces with Veyra and Kharuun. Elyndra, Chandra and Habes inherit them in the owner-authorized parallel milestone 10 lanes; preserve distinct local modules.

No speculative engine rewrite and no general framework: every change answers a demonstrated project need.

### Connected world and ground transportation

The owner (2026-12-26) split stabilization from Connected World and reprioritized the latter: connect existing surface districts first, then consider expanding the Footings and underground. PR #58 is merged and deployed; independent Phase I work is authorized while inherited acceptance is pending; approval, collision and performance gates remain for release. The original [Connected World amendment](ROADMAP_AMENDMENT_2026-12-26_CONNECTED_WORLD.md) is preserved. Goal: Veyra stops being a set of districts reachable only by air. Selected districts are joined by roads, bridges, walkways and later transit; only after substantial surface connectivity, the Footings may grow sideways into a ground-level quarter with its own roads; and ground-only vehicles share one planet-independent architecture that Kharuun, Elyndra and later planets register into.

**What the placement means.** Ground vehicles get the first shared vehicle registry, ownership records and dealerships, and Milestone 8 (step 6) extends them to ships and faction fleets instead of building its own. Milestone 8's audit of `garage.js` and `khrover.js` is done here once and reused there. This step provides the transportation foundation for Phase I urban densification (step 4); advanced metropolitan systems remain step 11. Decision 4 below still allows small navigation improvements at any time; this milestone is the large version.

**Dependencies.**

| Kind | On | Why |
|---|---|---|
| Release gate | Step 1 browser pass (`docs/BROWSER_VERIFICATION.md`) and an applicable full-suite baseline | Acceptance needs browser play and a baseline to compare against; the integrated browser pass and an applicable suite baseline remain open |
| Hard | Step 2, extensible universe architecture | Ground vehicles, roads and their saved state are registered per planet (`CONTRACT.md`, "Universe modularity"), not added as Veyra or Kharuun branches |
| Release gate | A budget baseline the owner accepts | The comparison failed the phone heap ceiling and desktop did not finish; a targeted city descriptor cache fix has Node evidence (QA_REPORT.md). Hardware-backed phone and desktop budget passes and applicable comparison baseline are still required |
| Feeds | Step 4 (metropolis Phase I), step 6 (Milestone 8), step 7 (Veyra), step 8 (Kharuun) | Milestone 8 reuses the registry and ownership; Act III's district liberation can use ground routes; Kharuun's ground play reuses the Dustrunner's move onto the shared factory |

**Starting facts from a first read of the code (2026-12-26, read only; the milestone's own audit, item 1 below, replaces them).**

- *Geography.* Districts are separate hand-built platforms on the 320 m city grid, at deck heights from 260 m (Canopy Gardens) down to -899 m (the Footings). Every other grid cell is filled with towers whose collision boxes rise from the city floor (`FLOOR`, -900) to their tops (`chunk` in `js/city.js`). A road or bridge at deck height crosses tower bodies, so it needs a corridor kept clear of towers. To keep the layout rule (`CLAUDE.md`, "Detail that must not move things"), a corridor must skip a tower's boxes while still drawing its random numbers, so that nothing outside the corridor moves; the skyline along each corridor changes. `dset` already clears whole cells (the Silt, the Undercroft) without moving the rest.
- *Candidate links,* straight-line distance and height difference between deck centres; real routes are longer. Surface: Halden Terrace to Glass Market (1.9 km, +60 m), Glass Market to the Anchorage (1.7 km, -30 m), Glass Market to Orrery Collegium (1.9 km, +60 m), Halden to the Collegium (1.6 km, +120 m), the Anchorage to the Collegium (1.0 km, +90 m), Lantern Pier to the Quiet Ward (1.6 km, level), Glass Market to Lantern Pier (1.6 km, +90 m). Steeper, better served by lifts or a funicular than a road: Canopy Gardens to the Collegium (+140 m over 1.3 km). Underground: the Sump to Keelside (1.2 km, +120 m), Ember Foundry to Keelside (1.9 km, -120 m). Floor level: the Footings to the Undercroft (0.7 km, +51 m) and to the Silt (0.9 km, +49 m), both already joined to it by lifts; the deep levels' long drain (y -848) runs along the cz 3/4 chunk line beside it. Kept off any road: the Hollow (a hidden Listener hall) and anything the lore needs to stay hard to reach. Which links fit the story and the factions is decided in the audit with `docs/lore/`, not by distance.
- *The Footings today* (`js/footings.js`): one walled district in the Sump's cell at y -899. It blocks ship calls and sky-taxis (`floor`, `noTaxi`), five lifts reach it, and while the player is inside its walls no other place is drawn, to hold the phone draw budget. Growing it sideways means building and releasing it in streamed segments instead of one walled block, and carving its roads between, or in place of, the tower bases of the neighbouring cells.
- *The Dustrunner* (`js/khrover.js`, `driveRover` in `js/player.js`): already a ground vehicle in the sense the amendment wants. It follows the ground through `groundAt` (box providers on Veyra, the `setFloor` height function on Kharuun), collides through `pushOut`, has no vertical control and so cannot fly, uses its own `drive` mode, and reads the touch throttle slider. It also snaps straight to the highest surface under it, with no falling: right on Kharuun's continuous ground, wrong at a Veyra deck edge over a drop of hundreds of metres, which needs a fall or an edge barrier. Its spec and model are pure content. What ties it to Kharuun: `makeRover` fixes the zone and scene root and the one `ROVER` spec, and ownership is a single flag (`G.flags.kharuun.rover`), with no record of where it was left. Reuse looks like: one ground-vehicle spec shape and a `makeGround(spec, zone, pos, yaw)` factory, a registry of ground models per planet, the Dustrunner as the first entry, and `drive` mode kept.
- *Veyra's cars all fly.* Hijacked traffic cars use the skycar flight spec (`carSpec` in `js/ships.js`) in `fly` mode, and the garage (`js/garage.js`, `G.flags.garage`) keeps them as `{ m, c }`. They stay aircraft. Ground vehicles are a separate class beside them, not a change to them. The 1500 traffic cars are instanced on air lanes and are not in the collision providers; ground traffic would be a second instanced set on road paths, tested against vehicles the same way (`carAt`).
- *Map.* `js/mapdata.js` already has layers (including the Footings), and routes that use only connections the game has (walk paths, lifts, stairs, pads), plus Kharuun's roads. Roads and transit lines would be one more connection kind there, so the map's rule of never drawing a route through walls still holds.
- *Saves.* Format 2, optional fields only. Owned ground vehicles fit beside the garage's cars as optional entries with a kind (garage tables are listed in `TABLES` in `js/saves.js`); per-planet road and vehicle state goes under each planet's own key.
- *Budgets.* Phone: 210 draw calls, and `street:stillwater` was last at 205. Desktop heap already fails on `main` (`QA_REPORT.md`, "Art bible baseline"). "Within established budgets" can only be shown once that failure is fixed or the owner sets the baseline to compare against.

**PR #57 checkpoint:** the Dustrunner now uses the registered shared ground factory/controller and deterministic tests cover an isolated bounded ramp, edge, walls and parked vehicles. Kharuun now has format-2 ground ownership/parking, a parked map row, recovery at the yard and a shared roster backed by existing ship/aircar records. This is a partial foundation within the existing technical dependency, not corridor/prototype acceptance; existing browser, approved openings, broader vehicle ownership and performance gates still apply.

**Sequence.** Each item starts only when the one before it meets its exit. "Played" means driven by input events in a browser (`CLAUDE.md`, "Testing"), with screenshots at desktop and phone size in `tests/shots/` and results in `QA_REPORT.md`.

| # | Item | Exit, with evidence |
|---|---|---|
| 1 | Audit geography, collision, navigation, streaming and every vehicle path (`city.js`, `districts.js`, `footings.js`, `silt.js`, `deeps.js`, `deeplevels.js`, `world.js`, `player.js`, `ships.js`, `garage.js`, `khrover.js`, `kharuun.js`, `khland.js`, `mapdata.js`, `saves.js`) | A short findings list in `docs/GROUND_TRANSPORT.md`; the first links chosen with `docs/lore/`; the owner approves which districts connect and the skyline change along each corridor |
| 2 | Ground transportation contract | `docs/GROUND_TRANSPORT.md` and an interface entry in `CONTRACT.md`: vehicle spec, `makeGround` factory and per-planet registry; how a vehicle is held to the ground and refused flight (falls and edge barriers included); road, tunnel and transit data per planet; map connection kind; ownership and save records (format 2, optional fields); keyboard, gamepad and touch controls |
| 3 | Prototype: one personal ground vehicle and one representative route on an existing surface district; reuse the Footings survey later | The Dustrunner runs through the shared factory on Kharuun with `tests/kharuun.cjs` and `kharuun2.cjs` passing as before; the speeder exists on Veyra; Node checks of spec and registry pass |
| 4 | Verify the prototype | A new browser test (`tests/ground.cjs`) plays boarding, driving the route, collision with walls and parked vehicles, an edge it must not fly off, exiting, touch controls (`touch` option) and save and reload; `footings.cjs`, `map.cjs`, `garage.cjs`, `hijack.cjs`, `flight.cjs`, `budget.cjs phone` and `desktop` pass as at the start; the owner plays it |
| 5 | Connect the chosen existing surface districts by road, bridge, pedestrian walkway and lift | Each link driven or walked end to end in `ground.cjs`; maps and outside-corridor geometry verified |
| 6 | After substantial surface connectivity, revisit Footings/underground expansion only where useful | Preserve the earlier survey, existing lifts and budget/approval gates; defer new neighbourhoods and tunnels |
| 7 | Commerce, customisation, NPC ground traffic, ground jobs | Dealership stock through `commerce.js` and `merchants.js` only (`commerce.mjs`, `shop.cjs` pass); ground traffic instanced, inside budgets; at least one ground job played through `missions.js` |
| 8 | Public transportation, once the network is stable | Ride a line end to end by input; the sky-taxi still works (`map.cjs`) |

Vehicle kinds named by the owner: personal hover speeders, civilian cruisers, cargo haulers and exploration rovers. Every name and silhouette follows `CONTRACT.md`'s originality rules and `docs/ART_BIBLE.md`.

**Acceptance for the milestone** (the owner's criteria, with how each is shown).

- Players travel between the selected districts without aircraft: each link is driven end to end by input in `ground.cjs`, desktop and phone.
- Ground vehicles never become aircraft: the test drives off deck edges, up ramps and into lift shafts, and the vehicle never rises above its surface by more than its hover height nor enters `fly` mode.
- Existing flight and the campaign still work: the full suite against the baseline taken at the milestone's start, with no new failure, flaky job or regression (`node tests/suite.cjs --tier=3`).
- Routes appear correctly on the map: `tests/mapdata.mjs` and `map.cjs` check each road and line, and the map draws no route through walls.
- Desktop and phone stay within budgets: `budget.cjs phone` and `desktop` show no new failure and no scene more than 10% over the start baseline (the rule Phase 6 uses).
- Saves: a format 2 save from before the milestone loads (`saves.mjs`, `saves.cjs`), and owned ground vehicles survive save and reload.
- Browser gameplay verification with screenshots is required before the milestone, or any item of it, is called done. A session without a browser can write and unit-check code but cannot finish an item.

**Prototype progress (PR #58).** Existing Anchorage apron now has a 185 m marked local lane, a claimable runabout, bounded ground support, map routing, parking/recall and optional format-2 ownership. Node controller/collision tests pass; All six approved surface connections are now mounted on PR #58, with five driveable through-road paths and a pedestrian Pier spur to preserve its landing pad. Deterministic bidirectional driving and walking through every link pass; actual preview smoke (new game, surface route map and taxi arrival) passes, but full browser traversal and hardware budget acceptance remain outstanding. A combined Anchorage–Collegium–Halden drive with one runabout and restored Halden parking also passes. PR #58 is live after owner merge, not fully accepted. Phase I may proceed independently but outstanding earlier release-critical verification remains mandatory before releasing; the separately authorized [prologue workstream](PROLOGUE_HANDOFF.md) follows Phase I in the release sequence.

**Surface network priority.** Connect Halden Terrace, Glass Market, Anchorage, Orrery Collegium, Lantern Pier, Quiet Ward and Canopy Gardens with a minimal connected network; choose links based on measured clearance and reasonable grades. Use lifts or pedestrian connections where roads are impractical. The [six-link surface proposal](SURFACE_NETWORK.md) covers all seven districts with no tower collisions and ten local railing openings; owner approved and all links are now mounted. Continue independently on clear existing-deck segments while blocked. Do not expand the underground environment first.

**Corridor and baseline status.** The owner approved Footings–Undercroft for detailed alignment. The [measured candidate](GROUND_TRANSPORT.md#detailed-alignment) uses the existing lifts and a perimeter turnaround. The exact portal cuts, turnaround, drain span, candidate supports and reusable unmounted mesh/surface components pass deterministic clearance checks; approval of the two openings and applicable budget baseline remain tracked in the handoff. Full suite and browser acceptance remain required.

### Fleet, vehicle and orbital expansion

**Independent Zenith Exchange checkpoint:** owner-approved permanent orbital destination and safe RPG development bench at the existing Spindle. Two levels, registered dock, paired city/orbit cabin, five real merchant counters, existing hangar and Undertow, new original board/dice games, disposable arcade lane simulator and isolated explicit-state inventory/fleet/access/XP/race fixtures implemented in [Zenith Exchange](ZENITH_EXCHANGE.md). This is a bounded foundation; the comprehensive facility, additional mini-games, full RPG adapters, physical browser verification and launch remain unfinished.

**Permanent Zenith gameplay integration hub (owner-authorized):** five connected districts within the existing station—The Undercurrent, The Meridian, The Exchange, The Crown and The Grand Concourse. Every gameplay PR assesses whether its mechanic is compatible with live station access, an isolated fixture, or a planet-exclusive exception; use the shared source-backed registry and modular Grand Concourse instead of a duplicate engine. Preserve the original dependency table and all source-world canon. See [Zenith integration hub](ZENITH_EXCHANGE.md#permanent-gameplay-integration-hub) for scope, test status and exceptions.

**Independent visual supply checkpoint (based on merged #77):** the [Zenith and metropolitan modular kit](MODULAR_ZENITH_METROPOLIS_ASSETS.md) adds eleven original compact GLBs and three walkable asset showroom demonstrations. These are reusable visual modules; city and station gameplay adoption, full milestone acceptance and physical-device budgets remain open. Existing station and city workers retain collision, navigation, commerce and progression ownership.

**Zenith Crown of Commerce continuation (owner-approved):** existing Spindle exterior six-canopy row physically joins the actual station entrance by a covered collision-tested concourse, with eleven total staffed real merchants, preserved commodity information, original shipyard crown and atrium, furnished rooms, shared GLB dressing (optional #79 preferred modules with #70 fallback), purchasable Crown Suite and city-aircar dealership, arcade flight/slalom/reflex activities and stronger isolated relationship/faction/companion state fixtures. [Station activity matrix](ZENITH_EXCHANGE.md) distinguishes implemented activity from outstanding full-world simulators, companion interaction, extensive suites/decor and hardware/visual acceptance. Unmerged; not independently verified in a browser.

**Independent master step 8 checkpoint:** From main `fd85fee`, Forgotten Reach and Act 3 are implemented on `feature/kharuun-regional-expansion`: the Wind Ledger settlement, road and landing site, three ruin observations, a licensed survey and three local custody choices, optional three-lamp field survey, map, merchant and optional Format-2 continuity. Acts 1–2 and the separate orbit remain intact. Ordinary-control desktop/mobile acceptance and hardware budgets remain outstanding; see [Kharuun](KHARUUN.md). Do not mark the other regions or Acts 4–5 complete.

**Independent master step 6 checkpoint:** owner merged #61 at `47215c4`: distinct Kharuun orbit, Dry Measure tender, Red Lintel boarding, public and faction dispatches, local mining/survey, hangar progression and scoped format-2 saves are implemented and deployed. Browser, hardware, broader capital/fleet content and release gates remain; see [Fleet and orbit](FLEET_ORBIT.md). Owner also merged the centralized [asset library](ASSET_LIBRARY_HANDOFF.md) (#64) as a shared visual foundation.

Step 6 follows Phase I urban densification and the cinematic prologue, reusing the architecture and Connected World milestones. Build across Veyra and Kharuun so Elyndra and later planets can inherit the same systems. Civilian and faction ships and ground vehicles that differ in purpose and handling, acquisition and ownership, equipment and upgrades, cargo, exploration and combat ability, faction access, progression requirements and economic use; faction fleets follow the faction's identity and the Art Bible. Orbits gain suitable mixes of commercial stations, faction headquarters and facilities, mobile headquarters, shipyards and hangars, research facilities, resource operations, salvage and derelicts, traffic, docking and explorable interiors, boarding and space missions, tied to membership, reputation, specialisation, equipment, commerce, exploration and story. Independent players keep viable alternatives to faction-only progression. One representative end-to-end prototype comes before the catalogue grows. Detailed requirements: `docs/LIVING_RPG.md`, Milestone 8. The ground vehicles named here, civilian and faction, build on step 3's ground-vehicle registry, ownership records and dealerships, which this step extends to ships, so that no second vehicle system is made ("Connected world and ground transportation", above).

### Galactic Combined-Arms Warfare

Milestone 6B requires one original end-to-end operation in existing planetary and orbital environments. The same battle persists while a player commands the capital ship, walks to its hangar, launches a fighter, fights in orbit, descends and lands, fights as infantry, operates armor, captures objectives and returns to orbit and the fleet.

- Register compatible planets, factions and campaigns through the shared universe. Keep Format-2 saves, existing mission IDs and civilian state consistent through battle, departure and Continue.
- Simulate opposing fleets, squadrons and ground formations with morale, territory, logistics, reinforcements, retreat and settlement of victory or defeat. Support at least 30 capital ships, 50 escorts or corvettes, 300 fighters and bombers, 1,000 infantry and 100 ground combat vehicles per faction as strategic counts. Bound the live representation with aggregation, simulation LOD, spatial partitioning, instancing, pooling and effect limits.
- Support fleet formations, weapons, shields and subsystem damage, boarding, fighter launch and recovery, ground squads, armor, heavy walkers, gunships, transport, defensive positions and terrain-aware deployment. Reuse the existing combat, Hush, equipment and vehicle systems.
- Offer tactical maps, target priorities, fleet and ground squad orders, objective ownership, battlefield status and tactical pause where compatible. Carriers affect reinforcements, installations affect orbital defenses, and landing zones affect ground deployment. Settle rewards, reputation and political consequences through campaign APIs.
- Verify normal player input across the full loop, reloads, cross-theater effects, scalability and the current visual and performance gates. A native strategic fixture establishes the data contract only.

Operation definitions use a stable surface-scoped ID and reference an existing surface and orbit. Their optional `flags.militaryOperations` table stores formation strength, morale, objective owners, turn and outcome. Save validation preserves every registered operation in the slot and up to 128 dormant records for unavailable packages. Registration capacity is independent of the dormant-record limit. Registering a definition leaves campaign access and scene state to the native operation entry point. The strategic step applies a batch of authoritative events for the active theater, advances other theaters in aggregate and returns a replacement record. Carrier losses close reinforcement routes, held landing zones permit ground deliveries, and held installations add orbital defense. An operation that declares an air corridor also requires air cover for ground reinforcements. Terminal results stop advancement. The native caller owns event deduplication, turn cadence and save checkpoints.

Hold the Waterline uses the existing Kharuun orbit, player capital berth and Condenser Mast. The launch dispatch is available after the surface water account closes. Its first projection uses existing ship and infantry actors, and limits each encounter to five projected combatants while the strategic ledger retains larger forces. Its capture is local to this operation. Returning to the shipboard dispatch after securing the picket, Mast and landing approach opens a convoy receipt. The player chooses how the delivery is attested. The selected term, victory and one-time progression award persist in the normal save.

The 2005 Battlefront II store description emphasizes how player actions shape a wider battle. Apply that by giving local objective interaction a measurable strategic effect. [Battlefront II (2005)](https://store.steampowered.com/app/6060/)

Elite Squadron connects ground and space movement, and published reception identified weak influence of space combat on results. Preserve player craft and shared battle state across the atmosphere, and require consequences in both directions. [Elite Squadron gameplay and reception](https://en.wikipedia.org/wiki/Star_Wars_Battlefront:_Elite_Squadron)

Empire at War advertises separate land and space combat under a galactic campaign. Use strategic aggregates behind focused local engagements, with objective control and logistics connecting them. For fictional fleet scale, stage a readable local clash around a threatened convoy, with distant forces affecting reinforcement routes. [Empire at War](https://store.steampowered.com/app/32470/)

### Veyra vertical metropolis (deferred)

The heading is retained as a stable link; the revised owner decision supersedes the deferral of core urban reconstruction. **Step 4, Phase I:** make a continuous, vertically layered metropolis with shorter natural travel where technically feasible. Reuse the road network to build real inhabited streets, sidewalks, intersections, side streets, plazas, buildings, shopfronts and reachable elevations, not decorated bridges. Begin Orrery Collegium–Anchorage, accept one representative playable neighborhood before widening. Existing campaign coordinates, navigation, collision, flight, lore and save compatibility are protected; relocation is authorized only when those dependencies are mapped and tested. Use streaming, instancing, LOD, the urban kit and measured budgets. [Phase I design and acceptance](URBAN_DENSIFICATION.md).

**Historical progress (PR #59):** preliminary Exchange neighborhood is mounted on the surveyed existing Orrery–Anchorage link (widened boulevard, sidewalk/plaza, six solid street blocks, market shop and guarded upper promenade, map/route support). Node controls, collision, save-related route checks and resource lifecycle pass; actual browser comparative screenshots and hardware budgets still pending. Preserve existing district anchors; expand only after acceptance. Parallel development of steps 5–7 was later owner-authorized in independent branches, which does not change the intended release sequence or mandatory gates.

**Authorized continuation:** Exchange #59 is merged at `708e71c`; software-rendered desktop and touch traversal passed on its verified head. The owner separately authorized one next representative site. Glassway Terrace on the existing Anchorage–Glass route is implemented on `feature/urban-neighborhood-phase1-next`: six street blocks, actual widened boulevard/plaza, merchant, parking, map routing, upper walk-only terrace and reused façade asset. Deterministic controller, all inherited surface routes and map/commerce/save regressions pass. Independent browser and hardware acceptance remain open; this is not Phase I completion or authority to release or expand further. [Details and commands](URBAN_DENSIFICATION.md#second-playable-checkpoint-glassway-terrace-anchorageglass-market).


**Step 11:** advanced metropolitan interiors, sophisticated NPC routines, deep economics, expanded activities, later transit and wider enhancements remain here. All previously approved district identities, links between upper districts, underground and Footings, and original art direction remain requirements. Incremental improvements are permitted throughout.

**Metropolis Phase II (owner direction, 2026-12-27):** the Dominion Quarter, Sovereign Court grown into four touching districts with layered transport, is implemented on `feature/metropolis-phase-2`, not merged. Next after it: a ground link to the older surface network, then neighbouring cells. [Scope and limits](METROPOLIS.md).

### Cinematic prologue and integrated tutorial

Step 5 follows an accepted Phase I checkpoint in release order; the owner subsequently authorized independent parallel development. Owner direction: begin aboard Commander Edrin Valech’s original flagship, the Measured Horizon, using the [authoritative character bible](lore/VALECH.md) merged in PR #62; transition seamlessly into the playable orbital sequence above Veyra and ground adventure on Kharuun, concluding with a restrained suggestion of the commander’s knowledge. Integrate contextual flight, movement and combat tutorials into ordinary gameplay, not a detached menu tutorial. Keep original IP, existing campaign continuity, save-format compatibility, and the established Hush revelation boundaries. Preserve the existing eight chapters and Kharuun's independent campaign; reconcile the opening's time/context with the canon before implementation. Broader onboarding refinement and unfamiliar-player study stay at step 9. Parallel development is authorized only on its separate PR; preserve release and acceptance gates.

## Decisions on the amendment's contradictions (owner, 2026-12-26)

Found while reconciling the amendment and settled by the owner the same day.

1. **Act II's third Listener hall moves to Veyra.** The three required halls of Act II are all on Veyra; where the third stands is chosen when Act II is designed (step 7). Kharuun's Forgotten Reach stays as an optional cross-campaign connection that neither campaign requires (`docs/lore/STORY.md` §2 and §5).
2. **"The Convergence" is reserved for the overarching campaign (originally fourth, now sixth under the five-world amendment).** The underground campaign's Act III is renamed **"The Gathering"**, subject to lore consistency (`docs/UNDERGROUND_CAMPAIGN.md`; no clash found in `docs/lore/` on 2026-12-26).
3. **Elyndra's region names stay provisional.** Echoes of existing lore are reconciled in the [five-world campaign brief](GALACTIC_CAMPAIGNS.md#campaign-3-elyndra--the-cost-of-attention). Noted for then: "Drowned Archive" against the Drowning, "Silent Basin" against the Dominion's vocabulary of quiet, "Verdant Reach" against Kharuun's Forgotten Reach and Verdant Wells.
4. **Incremental urban, graphical and navigation improvements are allowed throughout development;** the later owner amendment brings core metropolitan reconstruction Phase I forward to step 4; advanced metropolitan features stay at step 11. Before recovering anything from the historical graphics branches (pull requests 30, 31 and 33, `feature/art-*`), verify what of it is already integrated on `main`.
5. **The master development sequence supersedes the old planetary expansion restrictions** (the former Phase 10 gate). Critical technical dependencies still hold: the architecture milestone (step 2) comes before new planetary content builds on it, and save compatibility, budgets and the campaign are protected throughout.

### Kharuun orbital content checkpoint (development branch)

Owner-authorized step 8 follow-up: Copper Ledger Station adds a second public dock, commercial access and independent contract, three discovery sites, campaign-linked water witness, bounded civilian traffic; uses merged #73 for the distant Veyra visual. Existing Dry Measure/Red Lintel and shared orbital/vehicle/save format remain unchanged. Merged as #74; browser/hardware acceptance remained outstanding. Subsequent isolated development adds Sundial Works, a fourth dock with working supply services, two mapped independent survey sites with a persistent civilian contract, optional Act III transit record and reused library assets. See [orbit content](FLEET_ORBIT.md#kharuun-orbital-expansion-sundial-works). This is an implemented follow-up, not a new release or proof of complete orbital parity. Independent browser and hardware acceptance remain open.

### Independent Habes regional checkpoint (owner-authorized fourth/fifth-planet expansion)

See [Habes](HABES.md): independent charter monarchy slice registered with five regional landing places, connected public roads, open royal palace avenue, actual commerce, residence/ground ownership, Marrowlight civilian orbital station and ceremonial yacht, and a three-act independent political campaign with three persisted outcomes. Owner authorized parallel development, not completion of a full planet or the subsequent Convergence. Expanded royal ship/interior/lifestyle content and browser/device gates remain open.

**Habes second independent checkpoint:** completed a furnished council and four distinctive regional rooms, optional three-evidence public mediation and independent liaison appointment, repeatable dated two-house courier with rollback protection, two additional shared residences, resort commerce/free-play garden table, and a furnished ceremonial yacht's public manifest task. The original campaign and endings remain separate; live companion followers, extensive royal interiors/city expansion and full browser/hardware acceptance remain future work.

## Audit and release gates

[Independent audit findings](INDEPENDENT_AUDIT_FINDINGS.md)

**Step 8 checkpoint — remaining Kharuun campaign:** three remaining local regions now have road/landing registrations, authored settlement geometry, independent vendors and new receipt/witness interactions; Acts IV–V have persistent remedy and stewardship conclusions and a Sundial acknowledgement. Six region registrations and all three paired paths tested deterministically. Existing Acts I–III, custody, independent travel and Hush boundaries preserved. Physical/browser acceptance and richer regional side activity/orbital parity remain outstanding; the master milestone order is unchanged.

## Historical status at consolidation base

The paragraph below is the original dated status from main 586a4cf, retained as evidence; it is not current status.


Current status follows [HANDOFF.md](archive/HANDOFF_2026-12-28_pre-integration.md#current-release-and-active-work-2026-12-27), not the older branch snapshots. The core release, Dominion Quarter, downstream fixes, five-deck Zenith, both asset batches, Kharuun Acts IV–V and onboarding improvement are merged as documented in [HANDOFF.md](../HANDOFF.md), with main/production verified at the #104 checkpoint before this documentation update. Combined 59/59 deterministic evidence is in [QA_REPORT.md](../QA_REPORT.md); browser and hardware acceptance remain outstanding, not passed and explicitly deferred for the approved release. Milestones 8 and 9 now have substantial implemented checkpoints, not complete commercial or unfamiliar-player acceptance. The Zenith hub and asset pipeline remain parallel support tracks, not new master milestones. Native use of the new 14 registered models and broader planetary activity remain active gaps; The then-design-only Convergence is historical status; subsequent implementation and current narrative order are tracked in ROADMAP and CONVERGENCE.
