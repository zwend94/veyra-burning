# Forensic audit summary, 2026-12-28

> **Update 2026-12-28, after the audit:** the owner approved recovering Hookman, Fractured Routes and First Watch (optional parts) and closing #207 and #193. Both PRs are closed, branches kept. The three recoveries are on PR #248; see `HANDOFF.md`. The text below is the audit as written before that.

Snapshot 17:20 UTC, main `2d43b3b`. Audit only: no game source, tests, workflows or other branches were changed.

## Result

Of 316 remote branches, **10 hold work that main does not have**: 7 outstanding and 3 broken or incomplete. The largest gaps have no pull request at all.

**Two things to know first**

1. **Never merge `feature/perf-187-memory-reconcile`.** At its head `js/capitals.js` is the single word `PLACEHOLDER` (11 bytes; main has 69,486). Git reports no conflict, so nothing would stop the merge, and the game would not load. Its handoff says the packing work is present. It is not, in any of its 7 commits. The city-cache test, once also a placeholder, is now real, but it passes even with the broken file.
2. **Main fails its own phone draw budget.** `node tests/budget.cjs phone`: `street:halden` 230 to 233 draws and `street:deeps` 213, limit 210. PR #187 brings Halden to 206, which passes. Deeps is unchanged and needs separate work.

## Counts

| Branch classification | Count |
|---|---|
| FULLY_INTEGRATED | 168 |
| DIAGNOSTIC_ONLY | 118 |
| SUPERSEDED | 11 |
| SOURCE_EQUIVALENT | 7 |
| OUTSTANDING_IMPLEMENTATION | 7 |
| BROKEN_OR_INCOMPLETE | 3 |
| DOCUMENTATION_ONLY | 2 |
| PARTIALLY_INTEGRATED, UNRESOLVED | 0 |
| **Total** | **316** |

Confidence: 300 high, 16 medium. Pull requests: 247 (3 open, 199 merged, 45 closed unmerged). A further 29 pull request heads whose branches are gone were checked too: 25 integrated or equivalent, 4 superseded (#25, #31, #32, #35), nothing to recover.

## Outstanding work

| Group | Branch | State | Pull request |
|---|---|---|---|
| Halden shadow draws and hull packing | `fix/halden-crowd-crossing` `8e7ac49` | Complete source. Merged with main, its node tests pass and Halden meets the phone draw limit | #187 open |
| Contested districts | `claude/wip-territory` `dfad1f0` | Main ships an empty, wired stub (`js/territory.js`). The full version passes its node and browser tests on current main | none |
| The Muster and The Writ (end of the opening arc) | `claude/wip-muster` `aad368b` | Written and wired, but cannot be finished in the browser test. First cause proven, second open | none |
| Hookman enemy | `claude/wip-foes` `bf72b29` | Incomplete: works in its test, but nothing spawns it | none |
| Phone Court test fix | `fix/listening-court-phone-ordinary` `f759720` | Incomplete: fixes 2 failures that main has, then hits the same map-button timeout | none |
| Fractured Routes | `feature/fractured-routes` `9b771d6` | Its opening is superseded by #244. The two Listener schools, port terms on four worlds and the shop Passage tab are unique. Needs an owner decision | none |
| First Watch (Lift Nine) | `codex/veyra-first-watch` `079aa21` | A different Act 1 storyline, tested on its old base. Needs an owner canon decision | none |
| Street visuals | `claude/wip-street-visuals` `f63e42e` | Unreviewed art. Adds meshes and one solid object | none |
| Surface detail and lighting profiles | `feature/graphics-pipeline-enhancement` `998cea5` | Only the Veyra profile is wired. The author's own comparison found no visible gain | #207 open |
| Broken #187 replacement | `feature/perf-187-memory-reconcile` `eb1cd36` | Do not merge. Use #187 | none |

## Named candidates with nothing to recover

`feature/listening-court-story-continuation` (#244), `feature/connected-world` (#58), `feature/living-rpg` (#47), `codex/consolidated-development` (#57), `codex/veyra-takeover` (#52), `codex/testing-efficiency` (#54), `feature/galactic-mission-narrative` (#90), `feature/zenith-exchange-commercial-interiors` (#82), `feature/zenith-gameplay-hub` (#105), `fix/performance-retention-verified` (#127). Every file they changed is in main's history in exactly that form or was deleted there later. `docs/grok-build-handoff-2026-12-28` is documentation only, and stale.

## Functional areas

"On main" means the source is present and loaded. It does not mean every path was played.

| Area | On main | Recoverable elsewhere |
|---|---|---|
| Core gameplay | Yes | None found |
| Combat and traversal | Builds, companions, orbital battles | Hookman |
| Campaigns and narrative | Five worlds, prologue, Act 1, opening arc to its seals choice | Muster and Writ; First Watch; part of Fractured Routes |
| RPG progression | Yes | Listener schools |
| NPC simulation | Yes | None found |
| Relationships and factions | Taking Dominion posts | Holding, defending and losing them (territory) |
| Connected environments | Compact city (#200 onward) | None. `compact-boulevard.js` and `glassway-neighborhood.js` are no longer loaded; the second was replaced by `compact-glassway.js` |
| Planetary content | All five worlds load; no asset file missing | None. Highwater Forum art (#213) is already on main |
| Orbital and fleet | Yes | Hull packing in #187 |
| Graphics and assets | Yes | #207; street visuals |
| Commerce and inventory | Yes | Shop Passage tab |
| Persistence | Format 2; `saves.cjs` passes | None |
| Mobile usability | Yes | Phone Court test fix |
| Performance | Fails the phone draw budget at two places | #187 fixes one |
| Testing and release | CI, Sentry and production smoke wired | Optional: draw and heap profilers for `tests/budget.cjs` in `audit/ci-focused-corrections`; `tests/halden-fixed-budget.cjs` in `audit/halden-hull-current` |

**Deployed:** `js/main.js`, `js/capitals.js`, `js/territory.js` and `sw.js` on production are byte-identical to main `2d43b3b`; the Vercel status on that commit is success. Four files were compared, not the whole site.

## Tests run for this audit

Local headless Chromium with software rendering. One run each unless stated.

| Commit or tree | Test | Result |
|---|---|---|
| main `2d43b3b` | `budget.cjs phone`, 2 runs | FAIL: Halden 233 then 230, Deeps 213 both times |
| main + #187 | `budget.cjs phone` | FAIL on Deeps 213 only; Halden 206 |
| main + #187 | `city-cache.mjs`, `fleet-detail.mjs` | pass |
| main | `saves.cjs` | pass (failed before #196 merged) |
| main | `halden-sanctuary.cjs phone` | FAIL: 2 assertions, then timeout tapping the map button |
| main + `f759720` test file | `halden-sanctuary.cjs phone` | FAIL: same timeout only |
| main + territory files | `territory.mjs`, `territory.cjs` | pass |
| main + muster files | `open-muster.mjs`, `open-road.mjs` | pass |
| `aad368b` (2 runs), main + muster files (1 run) | `open-muster.cjs` | FAIL at breaking the Writ's drive, every time |
| main + muster files + one-line trial fix | `open-muster.cjs` | gets past that, then FAIL at the boarding confrontation |
| `bf72b29` | `foes.cjs` | pass |
| main + Fractured Routes files | `fractured-routes.mjs` | pass |
| `079aa21` | `veyra-campaign.mjs`, `halden-batches.mjs` | pass |
| `eb1cd36` | `fleet-detail.mjs` | FAIL: `PLACEHOLDER` is not defined |

GitHub validation at the current heads of #187 and #207 was cancelled, not passed.

## Method and review

`tools/audit_engine.py` compared each branch with main by ancestry, patch, exact file and added line, against **every version main has ever had**, not only its tip. That settled 172 branches. The other 144 were read by three workers and the lead. An independent reviewer then challenged every outstanding finding plus a seeded sample of 17 mechanical results: none refuted, three refined. The lead corrected six first-pass worker verdicts (`findings/LEAD.json`).

Two further checks: only 3,025 of 65,829 source lines added by merged pull requests are gone from main. The larger losses were traced for the city and Glassway changes and were deliberate rewrites. No diagnostic or superseded branch holds product source beyond #187, its earlier drafts and a comment-only diff.

## Limits

- "Integrated" means the content reached main. It does not certify that a feature works.
- The 113 workflow-heavy diagnostic branches were mostly judged by script and file contents; about 34 were read closely. They were not in the reviewer's sample.
- The full suite, physical devices, hosted browsers and desktop budgets were not run. Several tests ran at the same time, so timings mean nothing; draw counts were steady to within 3.
- #187's heap limits were last reported failing at `bd313ce`, not at its head, and were not retested with its own fixture.
- Superseded verdicts for #25, #31, #32 and #35 rest on source comparison only.
- Canon conflicts for First Watch and Fractured Routes were searched for, not exhaustively reviewed.
