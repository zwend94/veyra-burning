# Living Galaxy overhaul: handoff

Owner directive, 28 December 2026: make the game feel like one living galaxy. This file is the only status record for that work; it does not repeat other documents. Only Dot merges.

**Branch** `claude/vigilant-bohr-kosb31`, cut from main `eaf475e`.

## Contract between the parts

- `js/combat-events.js`: what the hero just did in a fight (`on`, `emit`), and factors on the hero's own damage (`addDamageMod`). Emitters are in `melee.js`, `combat.js`, `powers.js` and `player.js`, and are silent during the prologue.
- `main.js` calls `updateSignatures(dt)` and `updateCompanions(dt)`; `missions.js` builds `createCompanions` (`crew_*` jobs) and `createOrbitBattles` (`sky_*` jobs). Everything else lives in the modules.
- New saved state is optional and under `G.flags`: `crew`, `sky`, `road`, `turf`.

## Ownership while the work is in progress

| Part | Files |
|---|---|
| District identities | `js/looks.js`, `js/urban.js`, `js/districts.js`, `js/city.js` (`localAir`) |
| Build signatures | `js/signatures.js`, `js/rpg.js`, `js/rpgui.js`, `js/invui.js` (one line), a block at the end of `css/style.css` |
| Field companions | `js/companions.js`, `js/companion-lines.js`, the escort branch of `js/combat.js` |
| Orbital battles | `js/orbit-battles.js`, `js/orbit-battle-lines.js` |
| Opening arc after the prologue | `js/open-road.js` |
| Contested districts | `js/territory.js`, `js/liberation.js` |

Left alone because others hold them: the prologue and Malek (#192), the Valech model (#188), crowd and shadow (#187), the bar conversation (#184), Elyndra (#189), Chandra (#191), Kharuun.

## Decisions

- "Galactic Convergence" in the directive is described as the *introductory* campaign, with the opening duel. `docs/GALACTIC_CAMPAIGNS.md` reserves The Convergence for the sixth, final campaign and gates it. The work here is on the opening Veyra arc; the final campaign is untouched.
- The directive's four to six agents replaces the usual limit of three for this work.

## Zenith coverage

Techniques and named gear are live on the station's character and gear screens. Companions, orbital battles and Water Under Seal are listed as native exceptions with reasons in `js/zenith-hub.js`. Nothing writes to a normal save from the sandbox.

## Watch when merging

- #197 rebuilds part of Kharuun: Water Under Seal ends 5 m west and 4 m south of `SITES.well`.
- #187, #188, #191, #192 and #199 also change `js/main.js`; the change here is two lines (`missions.away()`) and the two update calls.

## Status

| Part | State |
|---|---|
| Build signatures | merged; node and browser tests pass |
| Water Under Seal (`road_seals`) | merged; node test and full browser playthrough with reload pass |
| Field companions | merged; node and browser tests pass |
| Orbital battles | merged; node and browser tests pass |
| District identities | merged; layout unchanged, at most +4 draws and +6% triangles; Court and Foundry still dark at dusk |
| Contested districts, new ground enemies | in progress in agent worktrees |

Next: integrate contested districts, new ground enemies, street-level visuals and the opening arc's second chapter from their worktrees; then an independent review and the broad checks.
