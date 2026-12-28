# Recovery roadmap

> **Update 2026-12-28, after the audit:** the owner approved recovering Hookman, Fractured Routes and First Watch (optional parts) and closing #207 and #193. Both PRs are closed, branches kept. The three recoveries are on PR #248; see `HANDOFF.md`. The text below is the audit as written before that.

Work from the latest main, one group per branch. **Copy the named files; do not merge the old branches**, except #187. Their stale bases conflict in shared files. Order puts live defects first, then the most finished gameplay. Complexity: S under a session, M about one, L several.

| Order | Work | Source | Complexity | Blocked by |
|---|---|---|---|---|
| 1 | Halden phone draws (#187) | `8e7ac49` | M | nothing |
| 2 | Deeps phone draws; phone Court test | `f759720` for the test | S to M | nothing |
| 3 | Contested districts | `dfad1f0` | M | nothing |
| 4 | The Muster and The Writ | `aad368b` | M to L | 1 preferred |
| 5 | Hookman | `bf72b29` | M | owner: finish or drop |
| 6 | Fractured Routes, unique parts | `9b771d6` | M | owner decision |
| 7 | First Watch scenes | `079aa21` | L | owner canon decision |
| 8 | Street visuals | `f63e42e` | M | 1 and 2, screenshot review |
| 9 | Surface detail (#207) | `998cea5` | M | owner decision; not recommended |

## 1. Halden phone draws

- **Files:** `js/capitals.js`, `js/crowd.js`, `js/rig-shadow.js`, `js/main.js`; tests `city-cache.mjs`, `fleet-detail.mjs`, `halden-crowd-crossing.cjs`; `tests/suite.cjs`, `tools/ci-plan.cjs`.
- **How:** merge main into the #187 branch. Only `QA_REPORT.md` and `tools/ci-plan.cjs` conflict; keep both sides.
- **Risks:** its own heap gates (phone 272.8 of 260 MB, desktop 256.5 of 245 MB) last failed at `bd313ce` and need a rerun. Do not raise them.
- **Accept when:** the two node tests, `halden-crowd-crossing.cjs` desktop and phone, and `budget.cjs phone` at Halden pass; desktop budget is no worse; shadows are compared by eye.
- **People:** lead Opus. `performance-auditor` to measure, `visual-critic` for shadows.
- **Then:** the owner can retire `feature/perf-187-memory-reconcile`.

## 2. Remaining phone failures on main

- **Deeps:** 213 draws, limit 210. The opt-in profiler in `tests/budget.cjs` on `audit/ci-focused-corrections` (`d54a7d2`) shows which objects cost draws.
- **Court test:** take the avatar-direction steering from `tests/halden-sanctuary.cjs`, then find out why the map button stays hidden at the end. That may be a real interface defect.
- **Accept when:** `budget.cjs phone` and `halden-sanctuary.cjs phone` pass with unchanged limits.
- **People:** lead Sonnet; `performance-auditor`.

## 3. Contested districts

- **Files:** `js/territory.js` (replaces the stub), new `js/territory-lines.js`, the `losePost` part of `js/liberation.js`, `tests/territory.mjs`, `tests/territory.cjs`. Leave the branch's `companions.js`, `signatures.js`, `combat.js`, `orbit-battles.js` and `missions.js`: main has newer ones and already calls the module.
- **Depends on:** `liberation.js`, `factionlife.js`, the hooks at `js/missions.js:700`.
- **Risks:** untested reload or death during a defence; `flags.turf` holds a table, so check `TABLES` in `js/saves.js`.
- **Accept when:** both territory tests, `liberation.cjs` and `saves.cjs` pass; reload and death during a defence are covered; tests are registered in `tests/suite.cjs`; Zenith coverage is assessed.
- **People:** lead Opus or Sonnet; `gameplay-engineer`, then `qa-engineer`.

## 4. The Muster and The Writ

- **Files:** new `js/open-muster.js`, the import and merge lines in `js/open-road.js`, `tests/open-muster.mjs`, `tests/open-muster.cjs`.
- **Defect 1, proven:** `js/open-muster.js:285` restarts the whole battle when a subsystem is missing from `G.ents`, but `js/combat.js:404` removes destroyed ones. Counting only living subsystems as missing cleared both failures in a trial. A player who shoots a gun mount would likely hit this too (reproduced in node, not in play).
- **Defect 2, open:** in the boarding, the "Draw" choice never appears and Captain Orrin cannot be beaten. Cause unknown; it may be the test or the game.
- **Risks:** one visit is on Kharuun, rebuilt since: check the place is reachable.
- **Accept when:** both muster tests and both open-road tests pass; all three endings and a reload are played; phone budget holds with the fight on screen.
- **People:** lead Opus; `gameplay-engineer`, `qa-engineer`.

## 5. Hookman

- **Files:** `js/foes.js`, hooks in `js/combat.js`, look in `js/people.js`, loot in `js/rpg.js`, `tests/foes.cjs`.
- **Missing:** a call to `mix()` where squads spawn. The two other planned enemies were never written.
- **Accept when:** `foes.cjs`, `combat`-related and companion tests pass, and a normal encounter spawns one.
- **People:** `gameplay-engineer`, Sonnet.

## 6. Fractured Routes

- **Owner question:** are permanent Listener schools and four-world terms wanted now? The branch calls itself Galactic Convergence, which `docs/ROADMAP_REQUIREMENTS.md` defers.
- **If yes, take only:** the schools, terms and Passage tab from `js/fractured-routes.js`, `js/passage-counter.js`, `js/shop.js`. Rebuild them on the `courtStudy` state from #244; drop the second Empty Launch opening. `js/halden-sanctuary.js` conflicts.
- **Accept when:** an adapted `fractured-routes.mjs`, `halden-sanctuary.mjs`, `saves.cjs` and a new browser test pass, with no duplicate reward or witness scene.
- **People:** lead Opus; `architecture-reviewer` for state.

## 7. First Watch

- **Owner question:** does Lift Nine belong beside the current Act 1? No recorded decision dropped it.
- **Risks:** it inserts steps into Act 1, and saves store step numbers. It is 492 commits behind and conflicts in 7 source and style files. Its two images are marked "check plan terms before commercial release".
- **If yes:** re-port the freight-slip trail as optional content first. Skip its facade batching, which main already covers.
- **Accept when:** old saves resume at the right step; `veyra-campaign.mjs`, `campaign` and `saves.cjs` pass.
- **People:** lead Opus; `architecture-reviewer`.

## 8. Street visuals

- **Files:** only commit `f63e42e` in `js/districts.js` and `js/looks.js`. Leave out `tests/zz-*.cjs`.
- **Risks:** added meshes spend a draw budget main already exceeds; a Court kiosk becomes a solid post.
- **Accept when:** layout, `gfx`, `district-looks` and both budgets pass, and before/after pictures are approved.
- **People:** `graphics-engineer`, `visual-critic`.

## 9. Surface detail (#207)

Adds shader cost to all shared materials for no gain its author could see. Close it, or ask for one clear before/after win first.

## Owner housekeeping, no action taken

- #193 is an old release record (98 added lines of documents); close or refresh it.
- Decide whether `js/compact-boulevard.js` and `js/glassway-neighborhood.js` should stay now that the game does not load them; tests still use both.

## Status after PR #248

Integrated: Hookman; Listener schools and passage terms; the optional Lift Nine trail. Closed: #207, #193 (branches kept). Still open: #187 and the phone draw budget, contested districts, Muster, and First Watch's mandatory Act I rewrite (owner decision). `encounters.cjs` fails intermittently on main itself.
