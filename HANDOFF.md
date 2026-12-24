# Handoff, 2026-12-24

## Done and live (main, https://veyra-burning.vercel.app)
- RPG phases 1-2 base: stillblade, push/pull/leap, eight learned Hush powers, levels, skills, character screen, save slots.
- Loot, vendors, crafting, alignment and faction standing.
- Smoother people, the Anchorage and the Hollow, cloud decks, offline play, distant-detail hiding.
- Take any traffic vehicle, with a wanted response (hijack + 6 related tests passed).
- Eight new street encounters (encounters test, 53 checks, and cantina passed).
- Three districts: Orrery Collegium, Quiet Ward, Keelside (gfx budget passed, opening and cantina passed, Ward walk passed).
- Test fixes: save export/import and Hush quest 1 now pass.

## Known failing
- Hush quest 2: the pilot reaches "Bring the keepsakes to Tollo" but ends in fly mode under the Sump grate. The escape-from-under-platform tweak in tests/pilot.js did not fix it. Cause (game vs test) not yet pinned down.
- District NPC dialogue not confirmed in play: talking to Dean Oriel (Collegium) and Brisk/Ames (Keelside) is untested.

## Unfinished, saved as patches in wip/ (apply one at a time: git apply --3way wip/NAME.patch)
| Patch | State | Left to do |
|---|---|---|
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

## Roadmap priority (Veyra first: phase 4 world, phase 5 orbit — not side features)
1. **Closer orbit (phase 5):** capitals/relays/wreck/belt are currently 9k-15k out; bring them in so orbit isn't empty. NOT a one-line edit — js/space.js CAPS/BELT plus the den radii, removal thresholds (d>14500) and radar/marker/travel ranges in js/main.js are all tuned to the far distances. Needs a flight.cjs + space-suite playtest pass before main.
2. **Ground level / deep levels (phase 4):** 'silt' at chunk -2,2, y=-850. WIP branch veyra-wip/ground exists (may be stale).
3. **Upper atmosphere (phase 5 climb):** js/aloft.js. WIP branch veyra-wip/sky exists (may be stale).
4. Then: more interiors, safehouses, liberation posts (phase 4 bulk).

Side features NOT on the critical path (deprioritised per user): finds (listener echoes/crates), npc damage patch.
