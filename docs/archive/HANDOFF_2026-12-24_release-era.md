> **Archived 2026-12-24.** The hand-off as it stood at `486b5f8`, before the documents were reconciled. It names branches that no longer exist (`feature/living-city`, `wip/`, `wt/silt`) and briefs that were carried out: Dead Weight, the Undercroft, trade and the five side quests (live), and the deep levels and interiors (live, pull request 12). Several of its lines contradict each other and the code; `HANDOFF.md` has the corrected state. Kept for the requirements and the Undercroft hook list.

# Handoff, 2026-12-24

Current effort: **The Living City**, on `feature/living-city`, created from `06b9e5a` (the tip of `claude/eager-hamilton-3pfbg4`). It goes into `feature/rpg-roadmap` by pull request. Nothing goes to `main` without asking the user: `main` is the live site.

## Latest: deep levels and interiors, live on 2026-12-24 15:06 UTC (read this first)

Merged to `main` by pull request 12 (`a326684`) on the user's word. Nothing in it has run in a browser: the session that built it had no Chromium.

**What went live**
- **Deep levels** (`js/deeplevels.js`, `js/deeplife.js`): three `under` places on the cz 3/4 chunk line at y -848 (Sumpward Reach, Culvert Cross, Stillwater), reached through a culvert from a new gap in the Undercroft's south wall (`js/deeps.js`) and by lifts from the Sump, Keelside and Halden. Two syndicate dens (Brass Hand, Gutter Choir) with bosses, fences, Undertow and dice; eleven named folk; jobs `deepdebt` and `deepflood`; the Listener hall, gated on `G.flags.hush` (push door, pull counterweight, push stone, leap; jetpack off inside). State in `G.flags.deepl`.
- **Interiors** (`js/interiors.js`, `js/interiorlife.js`): eleven sealed rooms at y 6000 over their districts: cantinas The Slack Hawser, Seven Kettles and The Drip; shops Grist's Back Shed and Cobb's Spares; an apartment behind each safehouse door; the five-room Ward Garrison House, which takes the Ward barracks post through the new `liberation.js takePost`. While indoors the city's top-level objects are hidden; `indoorLight` and `indoorPost` in `main.js` remove sun, fog and weather.

**Checked:** syntax check; `node tests/deeplevels.mjs` and `node tests/interiors.mjs` pass; `items.mjs` and `hangar.mjs` still pass. `fleet.mjs` already failed on `main` before this (it looks for `upgrade()` in `main.js`, which has moved).

**Not checked:** `tests/deeplevels.cjs` and `tests/interiors.cjs` are written and listed in `tests/suite.cjs`, never run. Unknown: where interior doors land on real facades (a district with no good wall gets none), draw calls with the deep places in view, whether the pilot makes the hall leap, garrison difficulty, HUD shows "The Undercroft" in the culvert.

**The private claude.ai copy is behind `main`.** It is still at pull request 6 (version 1798080170-fec0). 46 served files differ from `main` and nothing needs removing. The update was stopped by the user before those files were read and published; it is still to do if wanted.

**Next, from the user's last choices:** the five failing tests below (silt first), then the unrun jobs, then phases 4b/4c leftovers (crowd routines and witnesses, duels, more encounters), 5, 3, 6-9.

## Released to main on 2026-12-24 with known failures

The user asked for it to go live without finishing the tests. It supersedes "Next release" below.

**Done and on `main`**
- Dead Weight replaces the opening rings (`js/deadweight.js`, `js/hints.js`); older saves load without a remap.
- The Undercroft, by a stair from the Silt (`js/deeps.js`, `js/deepslife.js`); no pad, taxi or map row.
- Trade: six markets, price events on the radio, last seen prices, customs and raiders (`js/economy.js`, `js/trade.js`).
- Five side quests: heist, rescue, investigation, escort, rivalry (`js/quests.js`).

**Test run (partial, stopped by the user)**
- Passed: syntax, quality, opening, m1, map, saves, economy, deadweight. `node tests/econ.mjs` passed; `items.mjs` and `saves.mjs` printed no failures.
- FAILED, cause not investigated: `silt` (an existing test, so possibly a regression), `deeps`, `trade`, `quest-heist`, `quest-rescue`.
- Not run: quest-investigation, quest-escort, quest-rivalry, touch-* (opening by touch), missions 2-8, gfx, budgets, and every other suite job.

**To do**
1. Investigate the five failures, `silt` first. Decide game or test fault before changing either.
2. Run the jobs above that were not run, then the full suite (at most 3 browsers); compare with the baseline, do not weaken checks.
3. Play all five quests and the touch opening at phone and tablet sizes; take screenshots (none were shown).
4. Economy: the agent raised drift per unit from today's 0.06 down to 0.025 and added a sales squeeze; check it feels right in play.
5. Add the new modules and tests to CLAUDE.md. Update the private claude.ai artifact if wanted (a push does not).

## Where things are
- **Live** (`main`, https://veyra-burning.vercel.app): everything up to `a326684` (pull request 12, deep levels and interiors). Before that, up to `c916b84`, merged by pull request 9. That code never had a full suite run. It includes dialogue checks, finds, map filters, baton guard, flanking, hangar, items, sky platforms and orbit traffic.
- **On this branch, not live:** throwing (`js/loose.js`), liberation (`js/liberation.js`), budgets (`tests/budget.cjs`).

## Status
Implemented: code exists. Integrated: wired into the game. Tested: its test passed on the code named in `QA_REPORT.md`.

| Feature | Status |
|---|---|
| Stillblade, Hush powers, throwing | Integrated, tested |
| Baton guard, flanking troopers | Integrated, tested |
| Dialogue checks, talking to Oriel, Brisk and Ames | Integrated, tested |
| Finds, map filters | Integrated, tested |
| Liberation: three posts in each of eleven districts | Integrated, tested alone; effect on missions and draw calls untested |
| Phone and desktop budgets | Integrated, tested before liberation |
| Missions 1-8, opening, flight, quality settings | Integrated, tested before the merge of `main` only |
| Saves, character screen, economy, encounters, hijacking, townsfolk damage | Integrated, tested before the merge only |
| Hush quests 1 and 2 | Integrated, tested before the merge only |
| Sky platforms and their five jobs | Integrated, untested in a browser |
| Orbital traffic, closer orbit, the Spindle | Integrated, untested in a browser |
| Items, fleet, hangar, paint, modules | Integrated, logic tested in Node only |
| Save protection: damaged slots, backups, saving on leaving, full storage | Integrated, untested |
| Safehouses (`js/safehouse.js`): five rooms, shared stash, wardrobe, bed, trophies, travel | Integrated, untested |
| Garage (`js/garage.js`, page in `js/hangar.js`): keep, call, respray, sell hijacked cars | Integrated, untested |
| Silencer (`js/silencer.js`): violet blade, wanted level 5 only | Integrated, untested |
| Touch flight: Speed slider, Flip button, aiming with the Fire thumb | Integrated, untested |
| Connected journey (`js/journey.js`): "A Light for the Long Way", from Odessa to orbit and back | Integrated, untested |
| The Silt (`js/silt.js`, `js/siltlife.js`): dredging works, three folk, three linked jobs, a lift to the Sump | Integrated, untested |
| Deep levels (`js/deeplevels.js`, `js/deeplife.js`): three linked places, two syndicate dens, a Listener hall, lifts to three districts, two jobs | Integrated, untested (Node check passed) |
| Interiors (`js/interiors.js`, `js/interiorlife.js`): three cantinas, two shops, five apartments, the Ward garrison | Integrated, untested (Node check passed) |
| Undertow, a card game (`js/cards.js`); six time trials with ghosts (`js/trials.js`) | Integrated, untested |

## Known problems
- `node tests/fleet.mjs` fails on main before these changes: it looks for `upgrade()` in main.js, which has moved.
- Deep levels: the culvert still reads as the Undercroft for the HUD place name. Interiors: doors are placed on real facades by code and have never been looked at; a district with no good wall gets no door.
- The live site still has the save bug fixed here: an unreadable slot looks empty there, and a new game can replace it.
- The suite runs a failed job a second time and counts a pass on the retry as a pass, with a note.
- Reloading the page clears the wanted level, because heat is not saved.

## Next, in the order agreed with the user
**The user wants testing done last: build the roadmap first.** Write a test with each feature, do not run it, and mark the feature untested. Do not stop between sections: commit, push, post two lines, go on.
1. Saves: built, untested.
2. Phase 4a, the connected journey and the Silt: built, untested.
3. Touch flight controls, asked for by the user on 2026-12-24: "no way to control the throttle on an iPad or iPhone". Built, untested.
4. The rest of phases 4b and 4c (**next**: deep levels, interiors, crowd routines and witnesses, duels, more encounters), then 5, then 3, then 6-9 of `ROADMAP.md`. Phase 10 waits.
5. All testing: tests for code that is already live first (`hush-2 talk finds enemies blade cantina`), then missions 4-8, opening, encounters, economy, gfx and budget against liberation, then new browser tests for the sky platforms, orbit, hangar and pack, then the full suite, screenshots and fixes.
6. Release to `main` (ask first).

## Design for later
- **To look at in the test pass:** safehouse doors against facades and signs; Silt nodes, pads and headroom under traffic; time trial routes against towers and platforms, and their medal times; the buoy at (1000, -600, 400) against the orbit lanes; how hard the Silencer is; the slider beside the stick on real phone sizes.

## How the user wants the work run
- Sub-agents only for self-contained new modules: up to two Sonnet or two Haiku at once, three at most, each with its own files and worktree. Shared files (`main`, `combat`, `missions`, `districts`, `journal`) are edited only by the lead session.
- While building, run only the syntax check.
- Testing comes last. Then: at most three browsers at once, on a snapshot, and never weaken a check to make it pass.

## The Undercroft (next session)

Parked in `wip/undercroft/` (not deployed, not imported): `deeps.js`, `deepslife.js`, `deeps.cjs`. Untested. To build: move the two modules to `js/` and the test to `tests/`, then:
- A mostly enclosed place at chunk (-2,3), south of the Silt, floor y=-848 (it cannot sit under the Silt: the on-foot rescue starts below -860). It has no pads (`under: true, home: 'silt'`).
- `main.js`: import, push `buildDeeps()` after `buildSilt()`, add `'deeps'` to the spot list, call `updateDeeps`; `spawnAt` must use the home place's pad (else loading a save made there crashes); skip `under` places on the map and in flight markers.
- `player.js sendHome`: same home-pad fallback. `city.js` `dset`: `{ cx: -2, cz: 3 }`. `missions.js`: merge `createDeeps` like `createSilt`; no street events at `under` places. `finds.js`, `loose.js`: skip `under`.
- Travel: a stair handle at Silt local (-56,20), world (-536,-850,820), paired with `deeps.spots.lift`.
- Doubts: lamps may look dim by day; a ship can land on the flat roof.


## Next release (asked for on 2026-12-24, after the live release d312f8d)

Fix missions 1 and 7 first (both failed in the suite after d312f8d; they passed at the last baseline). Then, on `feature/living-city`, extending existing systems:
1. **"Dead Weight"** replaces the rings step of the opening (keep Odessa before it and the Canopy landing after): a steering-dead freighter drifts toward Halden's towers; match speed and hold alongside while its pilot talks (throttle); shoot off three jammed clamps (aiming); lose a Dominion patrol through traffic (boost, roll); guide it clear; land at the Canopy. About 3 minutes, forgiving, with checkpoints; prompts for keyboard, gamepad and touch (Speed slider). Old saves, including ones made during the rings step, must load at a sensible point. Update `opening.cjs` and the pilot. Leave Jinx's time trials alone.
2. **The Undercroft**: from `wip/undercroft/` (also `wt/silt` 2f5f840), every hook listed above; no pad, so fix `spawnAt` and `sendHome` first; enter by a stair from the Silt, no sky-taxi; no street events, echoes or crates inside it; lamps lit by day.
3. **Economy**: prices by district, supply, reputation and events, recovering over time; trade routes with customs, pirates, contraband; shortages, strikes, blockades announced by radio and NPCs; last seen price per district; a Node test that simulates the best route and caps its profit.
4. **Side quests**: one polished heist, rescue, investigation, escort and rivalry, each with named characters, a real choice and a lasting effect; at least two in the Undercroft, at least two tied to the economy; no fetch quests, no rings.

Rules: agents only Sonnet or Haiku, up to 2 at once and 3 in total, self-contained new modules in their own worktrees; only the lead edits shared files. Syntax check only while building; commit, push and post two lines per part. Done means: full suite passes (3 browsers at most, no weakened checks); opening and all five quests played through real input; opening also by touch at phone and tablet size; budgets and three graphics settings pass; older saves load, including one from the rings step; screenshots and honest results shown; **ask before pushing to main**.
