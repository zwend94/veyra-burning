# Current handoff — 2026-12-28 (unified roadmap checkpoint)

**Main:** the tip of `main` on GitHub is the current state; `git log origin/main -1` shows it. This file does not record a SHA, because a commit cannot name its own hash and any SHA written here would be behind the moment it merged. Later merges: #263 documentation rule (773e3ec), #265 Chandra surface handle cleanup (659d60e), #264 Habes orbital palette (bb78a30), #266 Convergence acceptance record (ec8b4a0), #267 authored dialogue (23ffc9a). Earlier merges, in order: #256 Planets tab map browsing (`f59c17f`), #258 verification rules (`9caee91`), #260 quest dialogue (`4fbb6c8`), #261 documentation consolidation and synchronization rule (`f8f8c32`). Before those: #259 (`5339152`), #257 (`92d63b7`), #254 The Convergence (`5943ffb`), #252 (`bf82afb`).

**Production:** Vercel READY and production alias confirmed on the #267 merge revision; ChatGPT development Site v51 republished with that exact verified fallback (four proxy tests and build pass). This establishes deployed revision, not gameplay acceptance. Latest push workflow [52394883984](https://github.com/zwend94/veyra-burning/actions/runs/52394883984): integration validation passed, Acceptance failed; Convergence desktop flaky (first attempt Kharuun objective did not complete within test time; retry pass), Iron Meridian docking desktop timeout, other selected onboarding/prologue and Convergence phone checks passed. No assertion or limit changed. Local browser executable is unavailable; supported Playwright download was blocked. Hosted CI is the verification route.

**Unified program:** isolated coordinator branch `feature/unified-roadmap-integration-20261228`; Systems A owns RPG/economy, territory recovery and scoped saves; Graphics B owns real asset-tier variants and visual streaming; World C owns Elyndra's local follow-up story. Lead owns integration, QA and regression evidence. Roadmap remains in original order; its table is the sole milestone matrix. No new deployment or integration claim until the applicable checks pass. Full remote inventory: 334 branches at kickoff. Reviewed 17 recently changed branch tips since the previous forensic audit; later dialogue/Convergence/selector differences are newer main work, not permission for wholesale old-branch merges. Territory (`dfad1f0`) still a stub despite #252's title, and Muster/Writ (`aad368b`) is absent; recover narrowly using the forensic ledger. Never merge `feature/perf-187-memory-reconcile` (placeholder capital source).

**Combined recovery checkpoint (17:10 CST):** `feature/unified-roadmap-candidate-20261228` preserves coordinator #274 plus exact #269 `99f14296` (quest false-positive assertion), #268 `6f02015e` (Second Tally), #272 `8309cff5` (First Petition), #270 `fbc69352` (contested districts), #271 `1cc87535` (three actual native quality families). Integration tree `0a5f8030327ca9eb4731089601248e903c269a72` passed 15/15 selected deterministic tests, CI planner and 24 doc references. This branch is a recovery/integration rehearsal, **not release-ready and not a PR**; preserve individual PRs and their hosted evidence. Reconcile later worker updates before final integration. #269 exact ordinary-input proof passed (52404470687): earned recap remains visible, initial offer absent, correct after-dialogue and unchanged state. #271 rendered native quality tiers showed real geometry changes; initial desktop heap ceiling failed on both baseline and candidate, and dockhand is largely occluded in comparison; keep graphics in draft pending isolated measurements/clear view. Phone candidate passed original ceilings. See QA. No worker source merged or deployed since session start. Follow-on #275 `ca6a7522` adds a playable Watershed Reflection Circuit at the actual Chandra stones (same nine draws, +104 triangles); merged into the recovery candidate locally and checked with native movement, save and asset-lifecycle tests; ordinary hosted tests pending. #270 exact targeted hosted four-case audit passed, including desktop and portrait phone, lifecycle and existing liberation/saves. Standard Acceptance remains pending.

**Sentry:** authorized read of Veyra's production project, last 24h: three historical unresolved issue groups, latest 06:35 UTC. Uncaught readability trace is from the older #185 build; no current reproduction. Do not treat historical telemetry as current failure or resolve without evidence.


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
- **Capital fleet:** The three #156 corvettes are playable; 12 larger designs remain commitments ([Capital ships](docs/CAPITAL_SHIPS.md)).
- **Physical-device acceptance, visual parity and Sentry production receipt** remain open per the [roadmap](ROADMAP.md) milestone 13.

## Next five priorities

1. **Confirm post-merge state:** check CI for `9caee91`, `f59c17f` and `4fbb6c8`, and production READY status and SHA for current main.
2. **Convergence acceptance:** schedule a human playtest and a physical phone run.
3. **Clear known baselines:** fix or formally document `quests.cjs`, `deeps.cjs`, `encounters.cjs`. No weakened assertions and no baseline accepted from failure.
4. **Milestone 11 gameplay integration:** remaining capital fleet designs (12 of 15), each with Zenith coverage and an isolated fixture rather than live saves.
5. **Milestone 13 release readiness:** physical-device performance, required CI check enforcement, and Sentry production receipt, separately from software-rendered evidence.

## Where things are

- Roadmap and milestone status: [ROADMAP.md](ROADMAP.md). Evidence: [QA_REPORT.md](QA_REPORT.md).
- Older handoffs and release history: [archive](docs/archive/). The previous live handoff is [HANDOFF_2026-12-28_pre-integration.md](docs/archive/HANDOFF_2026-12-28_pre-integration.md).
