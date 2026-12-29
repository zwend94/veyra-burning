# Base-game implementation handoff (Sonnet lead, 2026-12-29)

Canonical for Dot and Codex. Machine-readable register: [status JSON](BASE_GAME_IMPLEMENTATION_STATUS.json). Continuation prompts: [Codex prompts](BASE_GAME_CODEX_PROMPTS.md). Timeline: [progress log](BASE_GAME_CLOSEOUT_PROGRESS.md). Roadmap truth stays in [ROADMAP.md](../ROADMAP.md); test evidence in [QA_REPORT.md](../QA_REPORT.md).

## State
- Main was `eacdb93` for the whole program (no merges happened). All work is on draft PR [#372](https://github.com/zwend94/veyra-burning/pull/372), branch `claude/laughing-mendel-0x3yfn`, based on that main. Nothing merged or deployed.
- Open worker PRs, not touched here: #360 (Habes D), #362 (Habes E), #361/#370 (graphics), #366, #369, #371. Their file lists do not overlap this branch's source files (checked via the PR file lists).

## What the branch contains (source evidence only: Node and local software-rendered Chromium; no hosted CI, no physical device)
1. **Interiors test drift fix** (test-only): `tests/interiors.cjs` counts non-campaign rooms. Merge candidate.
2. **Daily standing orbital run**: after an orbit's manifest contract is settled its desk offers one repeat run per UTC day at 40% reward (`js/orbital-activities.js` `startRun`/`turnInRun`, `js/orbital-ledger.js` `beginRun`/`cleanOrbitalRuns`, `js/saves.js`, optional `G.flags.orbitalRuns`). Node-verified (`tests/veyra-orbital-expansion.mjs`, mutation-checked); browser play of a run not verified.
3. **Owned corvette crew bunk** (`js/capital-rest.js`, `briefCapitalBunk` spot in `js/capitals.js`, handle in `js/capital-facility.js`): heals and saves. Verified by `tests/capital-fleet.mjs`, `capital-fleet.cjs` (ordinary-input walk, prompt, rest) and `capital-corvettes.cjs`. Strongest merge candidate after hosted CI.

## What was checked and found fine (do not redo)
Quests heist/rescue/investigation/escort/rivalry, `deeplevels`, and shipboard "Repair and rearm" at repair-service merchants all work on main. The HANDOFF "giver offers it again" baseline failure no longer reproduces.

## Known failures (preserved, not weakened)
- `tests/interiors.cjs` garrison fight: the no-refill pilot bot dies in the first squad; the test header says "Written, not yet run". Not shown to be a game defect.
- `tests/veyra-orbital-browser.cjs` times out on `.sheeted h2` on untouched main and on this branch (local environment).

## Not done / leads (unverified Haiku source scan; verify before building)
Companion gear interface, property upkeep or income, interactive civilian vessels and taxi/ferry transport, richer NPC schedules, three Halden specialty shutters (blocked on a design decision). See the register and prompts.

## Shared files
`QA_REPORT.md`, `ROADMAP.md`, `HANDOFF.md` carry short entries from this branch; expect trivial textual merge conflicts with the worker PRs that edit them. `tests/suite.cjs` was not edited (both new tests extend already-registered suites).
