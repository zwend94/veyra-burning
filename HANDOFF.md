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

## Done on `claude/eager-hamilton-3pfbg4`, not on `main`
Built on `feature/rpg-roadmap` (pull request 7: closer orbit, finds, map filters, baton guard, flanking) with `main` merged in (pull request 6: hangar, fleet, items, sky platforms, orbit traffic).
- Dialogue checks (`js/checks.js`): skill, alignment, standing and level options, shown greyed out until met.
- Throwing (`js/loose.js`): pull lifts a crate or wreckage, push throws it.
- Phone and desktop budgets (`tests/budget.cjs`): ceilings about 20% above what was measured.
- Phase 4a, 1 of 4, liberating districts (`js/liberation.js`): three posts in each of eleven districts; a freed district has no patrols, cheaper shops, Kindling fighters, amber flags.

## Test state
- Passed on the current code: loose, liberation, blade. Passed just before liberation: hushpowers, talk.
- Passed earlier in the session: checks, finds, gfx (three parts), budget (both passes), enemies, cantina, map, the three Node checks.
- **The full suite has not been run since `main` was merged in.** Missions, flight, quality and story jobs are untested.

## Not checked
- Liberation: the new music, banners and flags by eye; its draw-call cost in `budget.cjs`; whether posts get in the way of missions.
- Map filters: the Objectives filter with a second objective, and the Enemies filter in orbit.
- Crush and arc against civilians; stray shots in missions raising heat.
- Sound, a real phone or gamepad, frame rate on a real graphics card.

## Next, in the order agreed with the user
1. Phase 4a: safehouses, garages (build on the hangar), a Silencer at wanted level 5.
2. Full suite, fixes, then stop with a summary and an estimate for Phase 4b.
3. Phase 4b: ground level, deep levels, interiors, upper atmosphere.
4. Phase 4c, phase 5, then release to `main` (ask the user first). Phase 3 story and phases 6-9 after. Phase 10 waits.

## Designs for later
- **Ground level:** 'silt' district at chunk -2,2, y=-850; `js/silt.js`, `js/siltlife.js`, small hooks in `main.js` and `combat.js`, a codex entry in `journal.js`.

## How the user wants the work run
- One feature at a time, committed as it lands. Agents only for self-contained jobs (Sonnet for modules, Haiku for tests and simple content), pinged every 45 seconds, with a report to the user every 5 minutes. Keep token use low.
- Give every browser test one shared lock when agents run; three browsers at once is the limit.
