# Veyra Burning: from action game to open-world space-fantasy RPG

## Goal

Keep everything the game has today and grow it into a full open-world RPG in the spirit of Grand Theft Auto, Red Dead Redemption 2 and No Man's Sky, with a space-fantasy flavour: Carnivorous becomes a blade-and-powers adept of a lost mystic order.

## Decisions already made

| Question | Answer |
|---|---|
| Star Wars material | Not used. The same fantasy is built as an original: own names, own blade design, own sounds. |
| Weapon | An original energy blade that deflects bolts. `CONTRACT.md` changes from "no light swords" to "no lightsaber lookalikes". |
| World size | Veyra first: one dense planet-city and its orbit, like a GTA map. Two further worlds, each completely different from Veyra, come after Veyra is finished (Phase 10). Build world code so a second and third world can be added without rewriting it. |
| Technology | Must run on phones and deploy on Vercel. A build step or authored assets are allowed where needed. |

## Progress, 2026-12-24

The sections below this one describe the game before the work began. `HANDOFF.md` has the status of each feature.

| Phase | State |
|---|---|
| 0 Foundations | Done: local Three.js and fonts, save format 2, offline play, budgets |
| 1 Adept slice | Built: blade, push, pull, throw, leap, baton guard, flanking |
| 2 Role-playing core | Built; the stash is in the safehouses |
| 3 Story acts II and III | Not started |
| 4a | Built; safehouses, garages and the Silencer untested |
| 4b, 4c | Districts, encounters, hijacking and the upper atmosphere built; the Silt, time trials and card game built, untested; the deep levels, interiors, routines and duels not started |
| 5 Orbit | Closer orbit, traffic and ship modules built; fleet battles, boarding, wingmen and a walkable Old Sorrow not started |
| 6-9 | Not started as phases; pieces exist (cloud decks, district music, achievements) |
| 10 Two more worlds | Waits until Veyra is finished |

## What existed at the start (from reading the code)

- **World:** 5 walkable districts (Halden, Glass Market, Sovereign Court, Canopy Gardens, the Sump) on a streamed endless city; orbit with a station, a carrier, a dreadnought, 2 frigates, 3 relays, a wreck and an asteroid belt; three walkable ship interiors.
- **Play:** on-foot shooting (3 guns sharing heat, dash, boost pack, pulse charge), flight (5 player vehicles, missiles, barrel roll, skip drive), a 0-5 wanted level with line-of-sight hiding, 3 specialist ground enemies.
- **Content:** 8 story chapters ending with the dreadnought's destruction; 11 side-job types; world events (mugging, distress call, skirmish); 22 named characters; shops for 6 upgrade tracks (3 tiers each), 3 ships and paint; trading in 4 goods; diner, dice, medic, bribes.
- **Presentation:** generated music (title, calm, combat), synthesised effects, day/night, rain, a post-processing pass, 3 quality levels with automatic downgrade; keyboard and mouse, gamepad, touch.
- **Tests:** a Playwright suite that plays every chapter through input events and checks pictures and triangle counts against a baseline.

## The biggest gaps

1. **Nothing to do after chapter 8.** The story ends and no new systems open. This is the largest retention problem.
2. **No character growth.** No experience, levels, skills, gear or inventory; upgrades are six linear price ladders.
3. **No melee and no powers.** The requested hero fantasy does not exist yet.
4. **Choices do not matter.** One reputation number, one branch (join now or later), no consequences.
5. **The world is thin between the five districts.** Streamed towers cannot be walked; the deep levels are empty; traffic cannot be hijacked; townsfolk have no routines.
6. **Saving keeps only the chapter number.** A longer game needs mid-chapter saves, slots and versioned migration.
7. **Feel and onboarding:** no difficulty setting, key rebinding, hit-stop, photo mode, achievements or statistics.
8. **Loading depended on a CDN** (fixed in phase 0). With jsDelivr unreachable the game shows its failure screen. No offline play.

## Not verified while planning (historical)

- I could not play the game: the browser in this environment cannot reach jsDelivr, so the page stops at its "could not load" message. Every judgement above comes from the code, not from play.
- The test suite was not run: `playwright` is not installed here.
- `PLAN.md` already listed sound, real-GPU frame rate, a physical gamepad, a phone and side jobs as unchecked. Those are still unchecked; see `QA_REPORT.md`.

Phase 0 fixes the first two so later phases are judged by play, not by reading.

## The original fantasy (working names, all open to change)

- **The Hush:** the quiet underneath a planet of forty billion voices. Adepts hear it and move things with it.
- **The Listeners:** the order that kept it, erased by the Dominion a generation ago. Their halls lie in the deep levels.
- **The stillblade:** a flat ribbon of light strung taut between a grip and a floating keystone. It reads as a bright arc, not a glowing rod, and can be flicked out like a whip. Its sound is a struck-glass ring with a low drone, synthesised in `audio.js`.
- **Silencers:** Dominion adept-hunters who carry violet blades. They are the late-game enemy and the answer to a maximum wanted level.
- **Calm and Fury:** the two ways to use the Hush. Choices and methods move the hero along it, and it changes powers, dialogue and the ending.

Guard rails for the rewritten contract: no Star Wars names, phrases, ship or helmet silhouettes, robe-and-hood costume copies, sound imitations, cylindrical glowing-rod blades or opening crawl. Guns stay; the blade is a fourth option on foot.

## Approach

Build a small playable slice of the new fantasy first, prove it is fun, then widen. Every round follows the repository's existing habit: run the suite, fix the worst thing, rerun, accept the baseline, commit. Work happens on `feature/living-city`, because pushing to `main` deploys to the public site.

New systems go in new modules so the existing ones stay readable: `powers.js`, `melee.js`, `rpg.js` (experience, skills, gear, alignment, factions), `journal.js` (quest log, codex, statistics). Story and job code keeps reaching the engine only through `G.api`.

## Phases

### Phase 0: Foundations

- **Contract and docs:** rewrite the originality section of `CONTRACT.md`; record the new modules and `G.api` additions; update `CLAUDE.md` and `PLAN.md`.
- **Local Three.js:** serve Three.js r170 and the fonts from the repository instead of a CDN. This removes the load failure, lets the tests run without a network and makes offline play possible.
- **Test environment:** install Playwright, run the full suite, record the real baseline, and look at the screenshots.
- **Save format 2:** version number, migration from the current save, three slots, autosave at checkpoints inside a chapter, export and import as a file.
- **Build step:** stay without one unless a later phase shows a concrete need (the likely one is bundling for phone load time). Decide then, with measurements.
- **Budgets:** set phone and desktop limits for draw calls, triangles and memory in the suite, alongside the existing 25% triangle rule.

### Phase 1: The adept slice

- **Stillblade:** light and heavy attacks, a three-hit chain, lunge to a locked target, block, timed deflect that returns bolts to the shooter, a blade trail and impact sparks.
- **Melee animation:** extend the procedural rig in `people.js` with swing, guard, stagger and finisher poses.
- **Focus:** a new meter, filled by deflects, hits and time, spent on powers.
- **First powers:** push, pull, throw (crates, wreckage, troopers), and a long leap that replaces holding jump for the boost pack once learned.
- **Enemies that answer it:** troopers that keep distance and flank, a baton-carrying melee guard, bulwarks whose shield can be pulled away.
- **Controls:** keyboard, gamepad and touch layouts for blade and powers. Touch gets a power wheel; phones are a first-class target.
- **One quest to try it in:** "What the Noise Hides", placed after chapter 2. Carnivorous falls into the deep levels, finds a Listener hall and the blade. The eight existing chapters keep their steps and order.
- **Tests:** `tests/blade.cjs` and `tests/powers.cjs`, driven by input events, plus pilot support for melee.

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
- **Companions:** Tamsin, Deke, Moth and one new Listener character, each with a three-part personal quest and a follow-and-fight mode.
- **Side stories:** ten multi-step stranger stories in the Red Dead manner, found in the street, not on a board.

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

- **People:** smoother bodies and faces, cloth that moves, better hands; the hero's coat and blade always readable.
- **Power effects:** screen-space distortion for push and pull, time-slow grade, blade light cast on nearby surfaces.
- **World:** cloud layers on the climb to orbit, ships that break apart, cover objects, destructible props, more varied street dressing, lit interiors, puddles and neon at night.
- **Lighting:** cascaded sun shadows on desktop, more local lights through a clustered or baked approach, better skin and metal shading.
- **Every change is checked at all three quality levels and against the phone budget.** `quality.cjs` exists for exactly this.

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

### Phase 9: Reasons to come back

- **Daily and weekly contracts,** generated from the date so everyone gets the same ones.
- **Achievements and statistics.**
- **Legendary bounties and duels** that appear after the story.
- **New Game Plus** carrying skills and gear into a harder run with the other alignment.
- **Local best times** for races and trials.

## Cloud sync: what it would need (not planned, no backend exists)

- **Identity:** a sign-in, or a private recovery code for players who do not want an account.
- **Storage:** one record per player and slot, holding the same format 2 text that export writes (tens of kilobytes at most), plus a revision number.
- **Conflicts:** upload only over the revision last downloaded. When both sides have moved on, show both with chapter, credits and date and let the player choose. Never merge.
- **Offline first:** the browser copy stays the one that is played; sync runs after a save and when the page opens, and a failure never blocks play.
- **Safety:** the server checks size, format and owner, limits how often it is called, and keeps a few earlier revisions. Saves are editable by players, so nothing competitive may trust them.
- **Privacy:** a privacy notice, deletion on request and a data export.
- **Cost and hosting:** a function and a database beside the Vercel site; both are new running costs.

## Order and dependencies

Phase 0 comes first. Phase 1 depends on it. Phase 2 depends on Phase 1. Phases 3, 4 and 5 depend on Phase 2 and can interleave. Phases 6, 7 and 8 run alongside from Phase 1 onward, a slice at a time. Phase 9 comes last.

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
- Whether a build step is worth adding, decided by phone load measurements in Phase 0.

### Phase 10: Two more worlds (after Veyra is finished)

Three worlds in total, each completely different in terrain, light, people and play. Not started until Phases 1-9 are playable. Until then the only work allowed here is keeping `world.js`, `districts.js` and the zone code free of assumptions that there is one planet.
