# QA report

The authority for verified results. Only results from runs that were seen are marked passed. Rendering here is in software, so nothing in this file says anything about real frame rates.

## Stabilization (2026-12-24, branch `fix/gameplay-stabilization`)

- Seen to pass: `trade`, `deeps`, `quest-heist`, `quest-rescue`, `quality`; Node checks `fleet`, `hangar`, `items`, `saves`, `econ`, `contracts`, `cards`, `deeplevels`, `interiors`.
- `silt`: map, sluice and sifting checks pass. The name-tag job had not passed: the last change to the test (walk through the tally house door) is committed **without a result**.
- Causes: test helpers did not page dialog speech (the harness disables animation frames), matched option text with its number, spent forced random rolls on unrelated code, and let the pilot talk to a passer-by. One game fault: the toll-dodging job passed `steps` as an array, so fighting the raiders threw `def.steps is not a function`.
- Not run: the full suite, independent QA, screenshots and budgets, the other three quests to completion.

## Asset and agent-limit change (2026-12-24, no game code changed)

- `claude plugin validate .claude/agents` passed; `asset-researcher` started as a session agent on Haiku with `Bash`, `Write`, `Edit`, `WebSearch` and `WebFetch`.
- `node tests/suite.cjs syntax` passed with `assets/` in the snapshot. No browser job was run.
- Not run: the researcher as a spawned subagent, any asset download, the concurrency setting.

## Agent configuration check (2026-12-24, no game code changed)

- `claude plugin validate .claude/agents` passed (Claude Code 2.1.358).
- Each of the nine agents was started as a session agent (`claude -p --agent <name>`): all were listed, each ran on its assigned model, and none had the `Agent` tool. The five with `Bash` were given no separate `Grep` or `Glob` tool.
- Syntax check of every module in `js/`: clean.
- Not run: any agent as a spawned subagent, worktree isolation, turn limits, the concurrency and nesting settings, and the test suite or any browser job.

## Documentation reconciliation run (2026-12-24, code `486b5f8`, no browser)

Run for this report, nothing else:
- Syntax check of every module in `js/`: clean.
- Node checks passed: `hangar`, `items`, `saves`, `econ`, `contracts`, `cards`, `deeplevels`, `interiors`.
- **`node tests/fleet.mjs` fails**: it passes its first checks, then stops with `ReferenceError: upgrade is not defined`. It slices `function upgrade(o) {` out of `js/main.js`; the function is now `upgrade(o, ships)` in `js/saves.js:11`. A stale test, not a game fault.
- No browser job was run. The deep levels and interiors pass pull request 12's Node checks only; their browser tests have never run.

## Release of 2026-12-24 (partial run)

Passed: syntax, quality, opening, m1 (177 s, 0 deaths), map, saves, economy, deadweight, econ.mjs. Failed, not investigated: silt, deeps, trade, quest-heist, quest-rescue. Everything else was not run; the user stopped testing to release.

## Living City, step 0: baseline (2026-12-24)

- Code: `06b9e5a`. Chromium 159.0.8154.112 starts in this environment.
- **Run here:** syntax check of all 37 modules: clean. No browser test has been run on this branch yet.
- **Reported by the previous session, not repeated here:**

| Code | Passed |
|---|---|
| Final | loose, liberation, blade |
| Just before liberation | hushpowers, talk |
| Earlier the same session | checks, finds, gfx, budget, enemies, cantina, map, the three Node checks |
| `49ce38e`, before the merge of `main` | 31 of the 33 suite jobs that finished, missions 1-8 included |

## Saves (built 2026-12-24, untested)

Only the syntax check has been run. `tests/saves.mjs` (new) and `tests/saves.cjs` (extended) are written and wait for the test pass. One existing check now reads slot 1 after the page reload instead of before it, because leaving the page saves; it still compares the whole slot.

From reading the code, a save holds: last place, chapter and checkpoint step, pack, gear, skills and powers, credits, ships with paint and modules, standing, alignment, journal, finds, dialogue checks and Dominion posts. It does not hold the wanted level, the running side job or the map waypoint.

**Exact position: not recommended.** The last place visited plus the mission checkpoint always loads somewhere safe. An exact position could load inside a moved prop, in mid-air or in the middle of a fight, and would need its own checks for little gain.

## Built after the saves work (2026-12-24, untested)

Safehouses, garage, Silencer, touch flight, the connected journey, the Silt, cards and time trials. Only the syntax check has been run on the finished code, plus a check that every named import exists. `tests/hangar.mjs`, `tests/items.mjs` and `tests/saves.mjs` were run once by mistake while safehouses were half built; the first two passed and the visible end of the third did, which says nothing about later code.

## Performance limits

Set in `tests/budget.cjs`, about 20% above the worst scene measured before liberation was added:

| | Draw calls | Thousand triangles | Geometries | Textures | Heap, MB |
|---|---|---|---|---|---|
| Phone, worst measured | 168 | 1214 | 457 | 68 | 215 |
| Phone, limit | 210 | 1460 | 550 | 85 | 260 |
| Desktop, worst measured | 185 | 1214 | 444 | 82 | 202 |
| Desktop, limit | 225 | 1460 | 540 | 100 | 245 |

## Gameplay audit

Not started. The merged systems are played in the test pass at the end.

## Not checked

- Sound and music: nobody has listened to them.
- A real phone, a physical gamepad, frame rate on a real graphics card.
- Home-screen install on a phone; iOS needs a PNG icon, which does not exist.
- Liberation: music, banners and flags by eye; draw calls; interference with missions.
- Map filters: Objectives with a second objective; Enemies in orbit.
- Crush and Chain Arc against civilians; stray shots in missions raising heat.
- Flying through the cloud decks, watched in motion.
- Trees and lantern strings close up; the big explosion fills much of the view from close range.
