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

## Known failing
- Hush quest 2: the pilot reaches "Bring the keepsakes to Tollo" but ends in fly mode under the Sump grate. The escape-from-under-platform tweak in tests/pilot.js did not fix it. Cause (game vs test) not yet pinned down.
- District NPC dialogue not confirmed in play: talking to Dean Oriel (Collegium) and Brisk/Ames (Keelside) is untested.

- npc follow-ups not checked: crush and arc against civilians; stray shots in missions raising heat.

## Unfinished, saved as patches in wip/ (apply one at a time: git apply --3way wip/NAME.patch)
| Patch | State | Left to do |
|---|---|---|
| finds | Listener echoes and lost crates. Syntax only | tests/finds.cjs fails: the walk never reaches the targets |

## Not started (design only)
- **Ground level:** 'silt' district at chunk -2,2, y=-850; js/silt.js (geometry), js/siltlife.js (events, people), small hooks in main.js and combat.js, a codex entry in journal.js.
- **Closer orbit (js/space.js CAPS):** cinder 400,300,-1400; patience -3000,500,-2400; meridian 3200,800,-4000; vigil 5200,500,-2800; belt -4000,400,1600. Shrink den radii in main.js and fighter AI range 5200 to 2600; check mission coordinates.
- **Upper atmosphere:** built on branch work/aloft, not yet played in a browser. `js/aloft.js` (four sky platforms: Tether Spire 2050 m, Driftmarket 2650 m, Skein Rig 3450 m, Earshot Post 4750 m; lanes of craft to orbit; job canisters via `G.api.pod`) and `js/aloftjobs.js` (Vane, Orlo, Kettle; jobs skyrace, skimmer, earshot, adrift, hunters; two flying-high world events). Checked only by Node: walk graphs, pad clearance, gate placement and every job's steps with mocked `G.api`.

## Also still to do
- Phases 1-2 leftovers: throw, baton guard, flanking troopers, skill and alignment checks in dialogue, map filters, phone budgets.
- Phase 4 rest: interiors, safehouses, liberation, activities, bikes and garages, deep levels.
- Phase 5 rest: fleet battles, boarding, ship building, wingmen.
- Never checked: sound, a real phone or gamepad, real graphics card frame rate.

## Cheapest next steps, in order
1. finds patch.
2. Closer orbit (positions already chosen).
3. Confirm district NPC dialogue; chase down Hush quest 2.
Ground level and upper atmosphere are the two big ones.
