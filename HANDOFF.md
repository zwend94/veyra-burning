# Handoff, 2026-12-24

## Done and live (main, https://veyra-burning.vercel.app)
- RPG phases 1-2 base: stillblade, push/pull/leap, eight learned Hush powers, levels, skills, character screen, save slots.
- Loot, vendors, crafting, alignment and faction standing.
- Smoother people, the Anchorage and the Hollow, cloud decks, offline play, distant-detail hiding.
- Take any traffic vehicle, with a wanted response (hijack + 6 related tests passed).
- Eight new street encounters (encounters test, 53 checks, and cantina passed).
- Three districts: Orrery Collegium, Quiet Ward, Keelside (gfx budget passed, opening and cantina passed, Ward walk passed).
- Townsfolk take damage and can be killed; named characters only flinch (npc, weapons, enemies, blade, powers, cantina, opening tests passed).
- Test fixes: save export/import and Hush quest 1 now pass.

## Done on `feature/rpg-roadmap` (pull request 7), not on `main` yet
- Closer orbit: Cinder Dock, the Long Patience, the Iron Meridian, the Vigil and the Karrow Belt moved in; patrol zones and fighter range (2600) shrunk to match. The Censure, the relays and Old Sorrow keep their old places.
- Finds (`js/finds.js`): Listener echoes raise max focus, lost crates pay credits. Placed only on path nodes reachable from the arrival point, hidden beyond 220 m.
- Map filters: Places, Objectives, Enemies; remembered in the settings.
- Baton guard (`baton` in `combat.js`): no gun, 0.5 s wind-up, can be blocked, deflected (staggers it) or dashed. In heat waves only, not in missions.
- Flanking: with three or more troops on the player, one or two swing wide; gunners back away from a drawn blade.
- Talking to Dean Oriel, Auntie Brisk and Purser Ames works; `tests/talk.cjs` covers it.
- Hush quest 2 passes. The pilot was at fault: it read "Bring the keepsakes" as a ring race and flew into the Sump platform.

## Test state
Pull request 7 was merged without running the tests, at the user's request. **The user wants all testing left to the very end**, before the release to `main`. If something breaks before then, look at the untested items below first.
- Suite on commit 49ce38e (before map filters, baton guard and flanking), stopped before the end at the user's request: 31 of the 33 jobs that finished passed, all eight missions included.
- `gfx` failed there on one number: rain-flight 103 draw calls, limit 100. Finds are now hidden at a distance, which should help; not measured again.
- `finds` failed there on a wrong check in the test, now fixed. The rerun was stopped partway, with no failures up to that point.
- `map` passed after the merge.
- **Not tested after merging: the baton guard and flanking.** `tests/enemies.cjs` has checks for both. When testing starts, run `node tests/suite.cjs enemies blade cantina finds gfx m1 m7` first, then the full suite.
- Some gfx scenes (the newer districts, the Anchorage, the Hollow) have no baseline; add them with `--accept` once everything passes.

## Not checked
- Map filters: the Objectives filter with a second objective, and the Enemies filter in orbit.
- Crush and arc against civilians; stray shots in missions raising heat.
- Sound, a real phone or gamepad, frame rate on a real graphics card.

## Next, in the order agreed with the user
1. Rest of phases 1-2: skill and alignment checks in dialogue, phone budgets, confirm that throw is complete.
2. Phase 4a: liberating districts, safehouses, garages, a Silencer at wanted level 5.
3. Phase 4b: ground level, deep levels, interiors, upper atmosphere.
4. Phase 4c: crowd routines and witnesses, duels, races, card game, more encounters.
5. Phase 5: fleet battles, boarding, ship modules, wingmen, a walkable Old Sorrow.
6. All the testing above, fixes, then release to `main` (ask the user first).
7. Phase 3 story, then phases 6-9. Phase 10 waits.

## Designs for later
- **Ground level:** 'silt' district at chunk -2,2, y=-850; `js/silt.js` (geometry), `js/siltlife.js` (events, people), small hooks in `main.js` and `combat.js`, a codex entry in `journal.js`.
- **Upper atmosphere:** new `js/aloft.js` with platforms, traffic and events.

## How the user wants the work run
- One feature at a time, committed as it lands. Agents only for self-contained jobs (Sonnet for modules, Haiku for tests and simple content), pinged every 45 seconds, with a report to the user every 5 minutes. Keep token use low.
- Give every browser test one shared lock when agents run; three browsers at once is the limit.
