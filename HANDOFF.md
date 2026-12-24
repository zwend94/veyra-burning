# Handoff, 2026-12-24

## Done and live (main, https://veyra-burning.vercel.app)
- RPG phases 1-2 base: stillblade, push/pull/leap, eight learned Hush powers, levels, skills, character screen, save slots.
- Loot, vendors, crafting, alignment and faction standing.
- Smoother people, the Anchorage and the Hollow, cloud decks, offline play, distant-detail hiding.
- At the push: all eight chapters and the graphics, weapons, enemies, flight, opening, economy and powers tests passed.

## Done, on feature/rpg-roadmap only (not live)
- Take any traffic vehicle, with a wanted response (7 related tests passed; full suite not run).
- Test fixes: save export/import and Hush quest 1 now pass.
- tests/pilot.js: fly out from under a platform before climbing. NOT verified (meant to fix Hush quest 2).

## Unfinished, saved as patches in wip/ (apply one at a time: git apply --3way wip/NAME.patch)
| Patch | State | Left to do |
|---|---|---|
| districts | Orrery Collegium, Quiet Ward, Keelside. gfx passed, screenshots viewed, Ward walk passed | Confirm the people in the Collegium and Keelside can be talked to; full suite |
| encounters | 8 new street encounters. Its test (53 checks) and cantina passed | Weighting, proximity trigger and hot-step guard untested; review dialogue |
| finds | Listener echoes and lost crates. Syntax only | tests/finds.cjs fails: the walk never reaches the targets |
| npc | Townsfolk take damage, named characters only flinch. Syntax only | Entirely untested in play; no tests/npc.cjs; crush and arc ignore civilians; stray shots in missions may raise heat |

## Not started (design only)
- **Ground level:** 'silt' district at chunk -2,2, y=-850; js/silt.js (geometry), js/siltlife.js (events, people), small hooks in main.js and combat.js, a codex entry in journal.js.
- **Closer orbit (js/space.js CAPS):** cinder 400,300,-1400; patience -3000,500,-2400; meridian 3200,800,-4000; vigil 5200,500,-2800; belt -4000,400,1600. Shrink den radii in main.js and fighter AI range 5200 to 2600; check mission coordinates.
- **Upper atmosphere:** new js/aloft.js with platforms, traffic and events.

## Also still to do
- Phases 1-2 leftovers: throw, baton guard, flanking troopers, skill and alignment checks in dialogue, map filters, phone budgets.
- Phase 4 rest: interiors, safehouses, liberation, activities, bikes and garages, deep levels.
- Phase 5 rest: fleet battles, boarding, ship building, wingmen.
- Never checked: sound, a real phone or gamepad, real graphics card frame rate.

## Cheapest next steps, in order
1. Run the full suite on the feature branch, then push to main (ships hijacking).
2. encounters patch.
3. districts patch.
4. npc patch (needs a test first), then finds.
5. Closer orbit (positions already chosen).
Ground level and upper atmosphere are the two big ones.
