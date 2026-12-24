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
| Safehouses, garages, Silencer | Proposed |
| Connected journey | Proposed |
| Silt district | Proposed |

## Known problems
- A save slot that cannot be read (damaged, or from a newer format) is listed as empty, and New game picks the first empty slot, so it can be overwritten (`js/main.js`, `readSlot`, `slotList`, `begin`).
- A failed save write is silent, and closing the page does not save.
- The suite runs a failed job a second time and counts a pass on the retry as a pass, with a note.
- `fleet.mjs`, `hangar.mjs` and `items.mjs` are not part of the suite.

## Next, in the order agreed with the user
Stop and report after each one.
1. Confirm earlier fixes; missions 4-8, opening, encounters, economy and gfx against liberation.
2. Full suite; play the merged systems through input, with new tests for the sky platforms, orbit, hangar and pack.
3. Saves: the problems above, then persistence of everything.
4. Phase 4a: safehouses, garages, a Silencer at wanted level 5.
5. One connected journey from city to orbit and back, with a test that plays it.
6. The Silt district, only once 1-5 pass.

Then phases 4b, 4c and 5, release to `main` (ask first), phase 3 story and phases 6-9. Phase 10 waits.

## Design for later
- **Silt:** district at chunk -2,2, y=-850; `js/silt.js`, `js/siltlife.js`, small hooks in `main.js` and `combat.js`, a codex entry in `journal.js`. The city's floor (`FLOOR` in `js/city.js`) is at -900, so only 50 m lie beneath the deck: check supports, flight clearance and falls first.

## How the user wants the work run
- No agents unless asked. One feature at a time, committed and pushed as it lands.
- At most three browsers at once. Test on a snapshot. Never weaken a check to make it pass.
