# Development handoff

Resume [draft PR #57](https://github.com/zwend94/veyra-burning/pull/57) on `codex/consolidated-development`. It was cut from `origin/main` at `1acd733`. The gameplay, fixture and QA checkpoint is `42220d5`. Fetch the branch and check its current head before editing. Use this branch for the remaining integration work. Read [AGENTS.md](AGENTS.md) and use the [session-continuity and testing rules](AGENT_WORKFLOW.md#session-continuity).

## Current status

| Work | State |
|---|---|
| Living RPG | Factions, progression, the Kindling arc and Tamsin relationship prototype are integrated on `main` through PR #47. PR #57 adds optional format 2 persistence for independent job bonus eligibility. Deterministic coverage passed. Full browser integration and acceptance remain open. |
| Extensible universe architecture | Partially integrated in PR #57. Veyra and Kharuun register destinations, boundaries and transitions. Kharuun supplies settlements and local lifecycle callbacks. A browser smoke fixture passed. Shared campaign dispatch, orbital environment registration and vehicle/fleet interfaces remain outstanding. |
| Connected World | Surveyed. The Dustrunner and Footings lifts are available in the existing game. The shared ground factory, playable road network and ground ownership and save integration are outstanding. Corridor alignment and the budget baseline remain open. |
| Reusable fleet and orbit | The existing fleet fittings, hangars, orbit, docks and traffic provide starting systems. Shared ground and spacecraft ownership, modular orbits and the end-to-end fleet prototype are outstanding. |
| Veyra | Act I and underground chapter 1 are implemented. Veyra Acts II and III and the rest of the underground campaign remain outstanding. |
| Kharuun | Ashwater, Verdant Wells and Acts 1–2 are implemented. Four regions, Acts 3–5 and a dedicated orbital environment remain outstanding. |
| First-time player experience | Contextual tips and early-story improvements shipped in PRs #50 and #52. PR #56 adds a partial objective tracker. The major overhaul and acceptance with unfamiliar players remain outstanding at step 7. |

[ROADMAP.md](ROADMAP.md#master-development-sequence) owns priority and dependencies. [QA_REPORT.md](QA_REPORT.md#consolidated-development-pr-57) owns test verdicts and limits. [CHANGELOG.md](CHANGELOG.md) owns release history. [CONTRACT.md](CONTRACT.md) owns shared interfaces. Project design specs own the remaining feature requirements.

## Resume here

1. **Continue Living RPG browser verification at Dead Drops.** Use hardware-backed Chromium and run `node tests/factions.cjs` in isolation. The existing fixtures already reached the standing gate, signed up at Tamsin and took the contract. Continue at `tests/factions.cjs`’s drop collection, pick up all three drops through input, check one payout and one service increment, then finish the reload assertions. Both prior attempts timed out in collection. [Browser verification](docs/BROWSER_VERIFICATION.md) lists the remaining Kindling, save, touch and cross-planet acceptance paths. Reuse the passing Node results and registration smoke fixture unless a relevant change warrants rerunning them.
2. **Finish architecture after the Living RPG gate.** Start with campaign dispatch in `js/missions.js`, `js/main.js` and `js/universe.js`. Move the Kharuun pause behavior behind the registration while preserving mission recovery and `G.flags.kharuun`. Continue with orbital environment registration around `js/space.js`, `js/orbittraffic.js` and `js/world.js`. Keep format 2 readable. Use `tests/mapdata.mjs`, `tests/orbital.mjs`, `tests/planet-travel.cjs`, `tests/kharuun.cjs` and `tests/kharuun2.cjs` as applicable.
3. **Ground and fleet follow in roadmap order.** Reuse the [Footings corridor survey](docs/GROUND_TRANSPORT.md). Extract the Dustrunner’s factory and parked collision from `js/player.js` and `js/khrover.js`. Confirm corridor alignment and the budget reference before accepting the prototype. Fleet work extends that ownership interface through `js/fleet.js` and `js/hangar.js`.

## Open verification and historical records

The full release tier, hardware-backed live and budget verification, and real phone and gamepad testing remain open. The previous desktop heap overage and browser timeouts are in [QA_REPORT.md](QA_REPORT.md). Use the compact runner summary before opening detailed logs. Push coherent checkpoints to PR #57. A merge or deployment requires explicit owner authorization.

[Earlier handoffs](docs/archive/HANDOFF_before_consolidation.md) and the [release-era handoff](docs/archive/HANDOFF_2026-12-24_release-era.md) preserve prior branch snapshots, decisions and investigations.
