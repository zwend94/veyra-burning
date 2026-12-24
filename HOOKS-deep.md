# Hooks for the deep levels (`js/deeplevels.js`, `js/deeplife.js`)

Untested in a browser. `node tests/deeplevels.mjs` passes (it cuts the Undercroft gap itself, as hook 1 would). `tests/deeplevels.cjs` is written, not run.

## 1. `js/deeps.js`: the gap in the Undercroft's south wall (the culvert starts behind it)
- Line 66: `B.room(-45, 45, -53, 51, {}, IRON);` becomes `B.room(-45, 45, -53, 51, { s: [-8, -4] }, IRON);`
- Line 69: `B.room(-10, 10, 31, 50, { n: [-3, 3] }, BRICK);` becomes `B.room(-10, 10, 31, 50, { n: [-3, 3], s: [-8, -4] }, BRICK);`

Both open world x -488..-484 at z 1170..1172, behind the lift car's left post. Nothing else in the lift hall stands there.

## 2. `js/main.js`
- After line 21 (`import { buildDeeps, updateDeeps } ...`): `import { buildDeepLevels, updateDeepLevels, initDeepLevels } from './deeplevels.js';`
- Line 78: after `G.places.push(buildDeeps());` add `G.places.push(...buildDeepLevels());`. They go after the Undercroft. They are `under`, so finds and loose things skip them, and the seeds of other places do not move.
- Line 105, in the `spot(name)` list, after `'deeps'` (optional): `'sumpward', 'cross', 'stillwater'`
- Line 267: after `updateDeeps(cam.position, dt);` add `updateDeepLevels(cam.position, dt);`
- Line 298: after `initLift();` add `initDeepLevels();`. It needs every place built and linked, and it puts the lift tops at least 5 m from the handles that are already there.

## 3. `js/missions.js`
- After line 9: `import { createDeepLife } from './deeplife.js';`
- After line 536 (the `createDeeps` line):
  `const deeplife = createDeepLife({ step, kill, worth, posOf, toast, converse, choose, sway, stands, shop: { gear: w => gearOpt(w), supply: w => supplyOpt(w) } }); Object.assign(JOBS, deeplife.jobs); Object.assign(JOB_DEEDS, deeplife.deeds); Object.assign(NPC, deeplife.npc); Object.assign(PNAME, deeplife.names);`
  The `shop` wrappers run only when someone talks to a fence, after `gearOpt` and `supplyOpt` exist. Without `shop`, the fences offer only "Sell from your pack".
- Line 551 `offBoard`: add `|| deeplife.locked(k)`. It is always false: both jobs repeat and the board may offer them.
- Line 714 `default:`: `... || deeps.services(id, fee, work) || deeplife.services(id, fee, work) || [];`

## 4. `js/journal.js`
- Line 80 `DISTRICTS`: add `'sumpward', 'cross', 'stillwater'`. Codex entries for all three are registered from `deeplevels.js`.

## 5. Docs and the suite
- CLAUDE.md: add the two modules, `node tests/deeplevels.mjs`, and `tests/deeplevels.cjs` to the written-not-run list. HANDOFF.md: deep levels "Integrated, untested".
- `tests/suite.cjs`: add a `deeplevels` job if wanted.

## What the lead must know
- **Places.** There are three, one per 312 m tile along the street on the cz 3/4 chunk line, floor y -848:
  - `sumpward` (Sumpward Reach), centre (-798, 1300), home `sump`
  - `cross` (Culvert Cross), centre (-486, 1300), home `silt`
  - `stillwater`, centre (-174, 1300), home `halden`

  They have no pads, no map rows and no taxi. `placeAt` takes the first match, so the culvert (z 1172 to 1275) still counts as the Undercroft. Every box sits between y -858 and -832. Outside chunk (-2,3), every box is within 40 m of a chunk line, and none is in a district chunk. The Node test checks this against the streamed towers and against any tower a seed could place.
- **Ways in.** The culvert from the Undercroft. Three lift pairs: Sump and Keelside from Sumpward, Halden from Stillwater. The tops are picked from each district's reachable nodes, 8 to 45 m from its spawn. The lifts are held while heat is 1 or more, like the Silt lift. The Silt stair is untouched.
- **The Listener hall** (east end of Stillwater) is gated on `G.flags.hush`. `powers.js` is not changed: the hall reads the rising edges of `P.pushCd` and `P.pullCd`. A pull that hits nothing costs 25 focus there.
  - The path: push the door; pull the counterweight from up to 50 m away, which raises the bridge over a 20 m chasm; push a stone along its groove three times to lift a grate; leap a 13.5 m gap; take the echo.
  - The jetpack is switched off inside the hall (`P.pack = 0`), so the gaps need the Hush. A jump with a dash reaches about 11.7 m, and a leap about 16.
  - The pits are 8 m deep (floor -856), with steps up on the near side.
  - The echo pushes `echo_still` into `G.flags.finds`, so finds.js counts it as one more focus point. It also unlocks the codex entries `stillhall` and `still_echo`.
  - State lives in `G.flags.deepl`: door, bridge, sz, stone, echo, flood, debtor, debts, drained.
- **Folk.** Eleven named people: Tarrow, Tibbet, Knuckle and Sorrel at the Brass Hand; Saffi, Brine, Gast and Wren at the Gutter Choir; Pellam, Yarrow and Hessel. Each is about 100 m or more from the next group, so at most about five rigs are within the 160 m that keeps them drawn.
- **Registered by Object.assign:** VENDOR, SUPPLIES, WARES (rpg.js), Undertow PERSONAS for tarrow and saffi (cards.js), LOOKS, LINES and CODEX.
- **Jobs.**
  - `deepdebt`, from Tarrow: a random debtor in one of the three tiles, shown as a rig while a job runs. Three choices: ask (a fight half the time), pay it yourself (Calm), or lean on them (Fury, always a fight, 30% bonus). The fight is three troops, two thugs and a baton, from spawnTroops through `bag().troops`.
  - `deepflood`, from Yarrow: crank three pumps in a clued order while the water mesh drops, then a 50% chance of three drain rats.
  - The dens' tables: Undertow with Tarrow (skill 2) and Saffi (skill 1), and Saffi's dice game "bones", where the house keeps ties.
- **Risky or unchecked.**
  - Draw calls with three tile groups visible at once, and the phone budget.
  - Whether the pilot can make the leap in `deeplevels.cjs`.
  - Lamp levels in the long drain, and whether the lift tops sit well in the Sump, Keelside and Halden.
  - The debtor rig is a bare `makePerson`, not in `G.npcs`.
