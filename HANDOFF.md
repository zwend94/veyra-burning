# Current handoff — 2026-12-28 (final integration pass)

**Independent visual/city release scope:** current live #283 (ed09c952, exact 69/69 selected Acceptance) is the base. The Kharuun dwelling, native dockhand quality geometry and character-buffer memory fixes are isolated from #274 cinematic/Writ/economy changes and #285 Duet core/scene rendering. Original canonical Cinder ship/actors retained; blocked freighter and nave source not included. Compact city runabout/canopy and ordinary native route fixtures retained as a relevant asset/city dependency. Prior exact combined #274 browser shard 2 (52427701355) passed both device native quality, fleet detail desktop and surface-Collegium, whereas economy still failed and other shards are active. New scope requires its own exact Acceptance. No merge/deployment yet.

**Scoped planetary release candidate:** preserve the Second Tally (Elyndra, source #268) and First Petition (Habes, source #272) independently of the broader #274 integration. Prior exact source and combined #274 ordinary desktop/phone quest checks passed; this isolated current-main candidate retains all original tests and requires its own Acceptance. No other campaign, rendering, fleet or shared-system change, no unverified release.

**Main:** the tip of `main` on GitHub is the current state; `git log origin/main -1` shows it. This file does not record a SHA, because a commit cannot name its own hash and any SHA written here would be behind the moment it merged. Recent merges, in order: #256 Planets tab map browsing (`f59c17f`), #258 verification rules (`9caee91`), #260 quest dialogue (`4fbb6c8`), #261 documentation consolidation and synchronization rule (`f8f8c32`). Before those: #259 (`5339152`), #257 (`92d63b7`), #254 The Convergence (`5943ffb`), #252 (`bf82afb`).

**Production:** not verified for `f59c17f`. Main merges request a Vercel production deployment; confirm READY status, alias and deployed SHA before any release claim (see [CI/CD](docs/CI_CD.md)). The API returned no check-run records for `f59c17f` during this pass. The owner merged #256, #258 and #260 while their browser shards were still running; their final results are not reviewed here.

## Pull request dispositions

| PR | Disposition |
|---|---|
| #256 Planets tab, cross-planet map browsing | **Merged** by the owner as `f59c17f`. Its browser shards (head `ee38769`) were still running when it merged; final shard results were not reviewed in this pass. Local `map-planets.cjs desktop` passed with no page errors. |
| #259 documentation consolidation | **Merged** as `5339152`. Link checker: 14 documents, 24 references, none missing. |
| #258 verification and integration rules | **Merged** by the owner as `9caee91`, with its Plan check still queued. Conflict with #259 resolved (both sections kept); the autonomous-merge rule reworded to require explicit user approval unless an assignment authorizes named, verified changes. |
| #260 quest dialogue extraction (`js/quests.js` → `js/quest-lines.js`) | **Merged** by the owner as `4fbb6c8`, with its browser shards still running. Pure move of `NPC`, `AFTER`, `OFFER`, `RIVAL`. `tests/quests.cjs` has one failure, "the giver does not offer it again", which reproduces identically on `origin/main` at `92d63b7` (baseline, not introduced). Codex review failed to run (not a findings report). |
| #253 Convergence integration checkpoint | **Closed, superseded by #254.** Its base predates #254 and it would revert main's `first`, `lead`, `setAside` and `cleanConvergence` changes. Its checkpoint doc was not recovered; its open audit items are below. |

## Open verification gaps

- **Convergence (#254):** software-rendered whole-campaign pass only. Physical phone, human pacing and difficulty are unverified.
- **Convergence audit items from #253: closed.** A finished chapter in a save is neither replayed nor paid again, Kharuun's own campaign stays open to a new player, and an older save keeps its campaign: `convergence-recover.cjs`, passed in the hosted `5943ffb` run. No local controller gates on the Convergence.
- **Hosted browser run for `5943ffb`:** 117 of 130 jobs passed, including all five Convergence jobs. Nine failed, and all nine also failed on `bf82afb` before it: `economy`, `chandra-touch`, `chandra-travel`, `shop`, `shop-touch`, `metro`, `connected-worlds-desktop`, `surface-collegium-anchorage`, `urban-walk`. Four were flaky, each only on the heap ceiling; the campaign adds 0.1 to 0.2 MB of heap after collection.
- **Known baseline failures:** `tests/quests.cjs` "giver does not offer it again" (reproduced on main); `tests/deeps.cjs` one preexisting failure, "nothing to use inside but the stair…" (recorded at #252, not re-run on `f59c17f`); `tests/encounters.cjs` flaky on main (recorded at #252). A temporary DIAG line recorded in `tests/halden-sanctuary.cjs` at #252 was not found on main; re-verify before closing that item.
- **Zenith:** each gameplay PR must still assess coverage against the [hub](docs/ZENITH_EXCHANGE.md).
- **Capital fleet:** Sentinel fixed berth is the only playable capital design; 14 others remain commitments ([Capital ships](docs/CAPITAL_SHIPS.md)).
- **Physical-device acceptance, visual parity and Sentry production receipt** remain open per the [roadmap](ROADMAP.md) milestone 13.

## Next five priorities

1. **Confirm post-merge state:** check CI for `9caee91`, `f59c17f` and `4fbb6c8`, and production READY status and SHA for current main.
2. **Convergence acceptance:** schedule a human playtest and a physical phone run.
3. **Clear known baselines:** fix or formally document `quests.cjs`, `deeps.cjs`, `encounters.cjs`. No weakened assertions and no baseline accepted from failure.
4. **Milestone 11 gameplay integration:** remaining capital fleet designs (14 of 15), each with Zenith coverage and an isolated fixture rather than live saves.
5. **Milestone 13 release readiness:** physical-device performance, required CI check enforcement, and Sentry production receipt, separately from software-rendered evidence.

## Where things are

- Roadmap and milestone status: [ROADMAP.md](ROADMAP.md). Evidence: [QA_REPORT.md](QA_REPORT.md).
- Older handoffs and release history: [archive](docs/archive/). The previous live handoff is [HANDOFF_2026-12-28_pre-integration.md](docs/archive/HANDOFF_2026-12-28_pre-integration.md).
