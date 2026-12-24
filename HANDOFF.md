# Handoff, 2026-12-24

Current effort: **The Living City**, on `feature/living-city`, created from `06b9e5a` (the tip of `claude/eager-hamilton-3pfbg4`). It goes into `feature/rpg-roadmap` by pull request. Nothing goes to `main` without asking the user: `main` is the live site.

## Where things are
- **Live** (`main`, https://veyra-burning.vercel.app): everything up to `c916b84`, merged by pull request 9. That code never had a full suite run. It includes dialogue checks, finds, map filters, baton guard, flanking, hangar, items, sky platforms and orbit traffic.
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
| Undertow, a card game (`js/cards.js`); six time trials with ghosts (`js/trials.js`) | Integrated, untested |

## Known problems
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

