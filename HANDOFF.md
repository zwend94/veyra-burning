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
| Safehouses, garages, Silencer | Proposed |
| Connected journey | Proposed |
| Silt district | Proposed |

## Known problems
- The live site still has the save bug fixed here: an unreadable slot looks empty there, and a new game can replace it.
- The suite runs a failed job a second time and counts a pass on the retry as a pass, with a note.
- Reloading the page clears the wanted level, because heat is not saved.

## Next, in the order agreed with the user
**The user wants testing done last: build the roadmap first.** Write a test with each feature, do not run it, and mark the feature untested. Stop and report after each section.
1. Saves: built, untested.
2. Phase 4a: safehouses, garages, a Silencer at wanted level 5. **Next.**
3. One connected journey from city to orbit and back, with a test that plays it.
4. The Silt district.
5. The rest of phases 4b and 4c, then 5, then 3, then 6-9 of `ROADMAP.md`. Phase 10 waits.
6. All testing: tests for code that is already live first (`hush-2 talk finds enemies blade cantina`), then missions 4-8, opening, encounters, economy, gfx and budget against liberation, then new browser tests for the sky platforms, orbit, hangar and pack, then the full suite, screenshots and fixes.
7. Release to `main` (ask first).

## Design for later
- **Silt:** district at chunk -2,2, y=-850; `js/silt.js`, `js/siltlife.js`, small hooks in `main.js` and `combat.js`, a codex entry in `journal.js`. The city's floor (`FLOOR` in `js/city.js`) is at -900, so only 50 m lie beneath the deck: check supports, flight clearance and falls first.

## How the user wants the work run
- No agents unless asked. One feature at a time, committed and pushed as it lands.
- Testing comes last. Then: at most three browsers at once, on a snapshot, and never weaken a check to make it pass.
