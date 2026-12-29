# Living Galaxy overhaul: handoff

Historical workstream evidence follows. Current source implements `js/convergence.js` and `js/companions.js`. The 2026-12-29 owner directive adds a dormant [shared expansion and regional event contract](GALACTIC_EXPANSIONS.md#activation-sequence-and-planetary-factory). Future event work reuses local routines, commerce and scene lifecycles.

Owner directive, 28 December 2026: make the game feel like one living galaxy. This file is the only status record for that work; it does not repeat other documents. Only Dot merges.

**Branch** `claude/vigilant-bohr-kosb31`, cut from main `eaf475e`.

## Contract between the parts

- `js/combat-events.js`: what the hero just did in a fight (`on`, `emit`), and factors on the hero's own damage (`addDamageMod`). Emitters are in `melee.js`, `combat.js`, `powers.js` and `player.js`, and are silent during the prologue.
- `main.js` calls `updateSignatures(dt)` and `updateCompanions(dt)`; `missions.js` builds `createCompanions` (`crew_*` jobs) and `createOrbitBattles` (`sky_*` jobs). Everything else lives in the modules.
- New saved state is optional and under `G.flags`: `crew`, `sky`, `road`, `turf`.

## Decisions

- "Galactic Convergence" in the directive is described as the *introductory* campaign, with the opening duel. `docs/GALACTIC_CAMPAIGNS.md` reserves The Convergence for the sixth, final campaign and gates it. The work here is on the opening Veyra arc; the final campaign is untouched.
- The directive's four to six agents replaces the usual limit of three for this work.

## Zenith coverage

Techniques and named gear are live on the station's character and gear screens. Companions, orbital battles and Water Under Seal are listed as native exceptions with reasons in `js/zenith-hub.js`. Nothing writes to a normal save from the sandbox.

## Contested-district recovery (active implementation)

A narrowly recovered production module, not a new campaign: liberated Veyra districts can choose one arrangement through an existing local keeper/Tamsin; the existing play/job schedule may issue one warning, with time and grace, and a failed/ignored warning loses only one post. Reclaiming that post does not repeat credits, XP, counters or liberation rewards. The Court and completed war remain excluded. The original dialogue/choice wording and native game systems are retained. Format-2 uses the optional validated `turf` table; no old-save schema migration. A saved defence can resume only its extant warning, and the officer's consequence commits on actual completion rather than the earlier dialogue callback. Zenith coverage: native Veyra district politics/territory are a reasoned location-specific exception; no second sandbox reward/economy path at Zenith. Shared commerce reads the local market arrangement only while the district is free.

Verification: recovered node tests retain all original assertions and add deferred officer-choice/reload, stale-defence, invalid table and no-repeat reward checks; actual fixture, ordinary-input acceptance and broader integration evidence remain pending. Source PR owned by release coordinator; no direct merge/deploy.

## Handoff, 28 December 2026

Work stopped here because the session ran out of credits. No agent is still working, so any file is free to take. This branch is draft PR #196. It is **not ready for production**: two checks fail (below) and the full suite has not run. Nothing from it was pushed to main.

### Done and playable on this branch

| Part | Files | Evidence |
|---|---|---|
| Water Under Seal (`road_seals`): Ngozi, Glass Market, once joined and story 2 or later | `js/open-road.js`, `missions.away()` in `js/missions.js` and `js/main.js` | Browser run on the forged-papers route with save and reload. The force and fee routes have logic tests only |
| Build techniques and six named pieces | `js/signatures.js`, `js/rpg.js`, `js/rpgui.js`, `js/invui.js` | Browser run on desktop and phone sizes before merging; node test after |
| Companions: Tamsin, Deke, Keeper Ilse | `js/companions.js`, `js/companion-lines.js`, `js/combat.js` | Browser and node tests. Ilse's errand has not been played through |
| Orbital battles: convoy, picket, tow | `js/orbit-battles.js`, `js/orbit-battle-lines.js` | Browser and node tests |
| District looks | `js/looks.js`, `js/urban.js`, `js/districts.js`, `localAir` in `js/city.js` | Layout identical; at most +4 draws and +6% triangles in `gfx`. Court and Foundry are dark at dusk |

At the original #196 checkpoint `js/territory.js` was a wired stub. The dedicated recovery branch `feature/recover-contested-districts` ports the authored `dfad1f0` source and narrowly integrates its Format-2, commerce and no-duplicate reward guards; it is not yet released. See the recovery status below.

### Unfinished work, one branch each

No PRs are open for these. Each merges into this branch without text conflicts, checked one at a time.

| Branch | Base | Latest | Files |
|---|---|---|---|
| `claude/wip-territory` | `e36faf9` | `dfad1f0` | `js/territory.js`, `js/territory-lines.js`, `js/liberation.js`, `tests/territory.{mjs,cjs}` |
| `claude/wip-muster` | `d759533` | `aad368b` | `js/open-muster.js`, `js/open-road.js`, `tests/open-muster.{mjs,cjs}` |
| `claude/wip-street-visuals` | `85aa0aa` | `f63e42e` | `js/districts.js`, `js/looks.js`, `tests/zz-street.cjs`, `tests/zz-dump.cjs` |
| `claude/wip-foes` | `db931fa` | `bf72b29` | `js/foes.js`, `js/combat.js`, `js/people.js`, `js/rpg.js`, `tests/foes.cjs` |

These were reported by the agents that wrote them; the lead has not reviewed the code.

- **Territory**, closest to done. Works: district arrangements, warning, two-wave defence, officer choice, losing one post and retaking it. `territory.mjs` passed on the last code. `territory.cjs` passed before the last edits; the rerun was stopped. Unverified: the fix that keeps defence spots clear of landing pads. Untested: `liberation.cjs`, reload mid-defence, death.
- **Muster**, the opening arc's second chapter (`road_muster`, `road_bridge`). Both jobs are written. `open-muster.mjs` and `open-road.mjs` passed. `open-muster.cjs` failed at Hadda because the test matched the wrong handle; the fix was not rerun. Never run in the game: Hadda, the meeting, the battle, boarding, ending, reload, low quality.
- **Street visuals**. Brighter Court, Foundry, Ward, Keelside and Canopy. Court went past its target (.24 to .32 against .18 to .25). Nobody has looked at the after pictures, and layout, `gfx`, `quality`, `budget` and `district-looks` were not run. Orbital battle effects and foliage were not started. Delete the two `zz-` capture scripts before merging.
- **Foes**, least done. One enemy, the hookman, works in a fixture but `mix()` is never called, so no player meets it. Its check for dragging a companion failed (moved 0.4 m); the fix is unverified. The sapper and standard-bearer are not written, nor is `foes.mjs`.

### Tests that actually finished

| Command | Result |
|---|---|
| `node tests/open-road.cjs` | pass, before the merge of main (#195) |
| `node tests/companions.cjs`, `node tests/orbit-battles.cjs` | pass, before the merge of main |
| `node tests/{open-road,companions,signatures,orbit-battles,district-looks,local-work,zenith,surface-play,civilian-depth}.mjs` | pass, after the merge of main |
| `node tests/suite.cjs --tier=1 node-` | three failures at the time: `surface-play` and `civilian-depth` (fixed by #195) and `local-work` (test fixed here). Each passes alone; the whole tier was not rerun |
| `node tests/budget.cjs phone` | **FAIL**: `street:halden` 213 draws, limit 210. The other 83 lines pass |
| `node tests/saves.cjs` | **FAIL**, then stopped: a format 1 save saved at `glass` came back with `last` = `halden`; 23 later lines passed before it was stopped |

Main was merged while those last two were running, so they may have loaded a mix of both versions. Neither failure has been diagnosed or compared with main. Do not raise the limit or change the expected value to make them pass.

Never run on the merged branch: `moves`, `npc`, `weapons`, `enemies`, `quality`, `kharuun`, `journey`, the campaign runs, `signatures.cjs`, the full suite. Also untested: physical phones, gamepad, balance by a person playing. No independent review has been done.

### Merge warnings

Checked against every open PR. No PR builds the same features, so nobody was asked to stop.

- **#199** (contains #188 and #192) conflicts in `js/player.js` and `CHANGELOG.md`. In `P.hit`, keep #192's prologue health floor and Malek's scripted win, and also this branch's `hurt` event, which must stay silent in the prologue.
- **#197** rebuilds part of Kharuun. There is no text conflict, but Water Under Seal ends 5 m west and 4 m south of `SITES.well`: check the spot is reachable and clear. Muster also visits Hadda there.
- **`js/main.js`** is also changed by #187, #188 and #199. Keep both `updateSignatures`/`updateCompanions` calls before `missions.update`, and both `missions.away()` lines.
- **#200** also edits `js/districts.js`. It merges cleanly, but look at the districts and rerun the budget with both in.
- **#184** conflicts in `tests/suite.cjs`: keep both lists. **#187** conflicts in `QA_REPORT.md`, **#193** in `CHANGELOG.md`.

### Rules to keep

- Saves stay Format 2; new state is optional and a damaged value reads as fresh.
- Do not merge to main or deploy. Only Dot merges.
- Never weaken a check or replace a baseline to get a pass. No force-push.
- Original names and designs only; do not explain the origin of the Hush. The Convergence finale stays gated.

### Next steps, in order

1. Run `node tests/saves.cjs` and `node tests/budget.cjs phone` on this branch and on main `93c4b4f`. Fix whatever this branch caused.
2. Run the suites listed as never run on the merged branch.
3. Finish and merge `claude/wip-territory`: rerun `territory.cjs`, then `liberation.cjs`. Add its tests to `tests/suite.cjs`.
4. Finish `claude/wip-muster`: rerun `open-muster.cjs`, play the battle and boarding, then merge.
5. Look at the pictures from `claude/wip-street-visuals`, bring Court back into range, run the visual checks, then merge.
6. Finish or drop `claude/wip-foes`.
7. Reconcile with #199 and #197 once they land, get an independent review, run the full suite, and hand #196 to Dot.

### Muster and Writ source recovery (independent draft)
Recovered the exact authored `aad368b` chapter source, without replacing existing Water Under Seal, Convergence, or Act I progression. `road_muster` and `road_bridge` remain optional after Water Under Seal and joined/story 2, with the original fixed checkpoint indexes and three earned consequences. Reuse current Act I chapter labels where applicable. The historical source lacked a reliable scoped berth recovery and kept its model mounted even outside Veyra; the recovered Writ now uses existing native capital geometry/collision/chart and releases its model on orbit exit, preserves a physically occupied/departing deck on outcome changes, and registers before saved-berth recovery. Lane/tow anchors verified against actual current native orbital geometry. A returned vessel remains a valid saved recovery berth until the player naturally departs. Optional nested Format-2 record validation and spent-job guard prevent stale repeat payouts. The peaceful-choice alignment is saved atomically with the earned checkpoint; allocation discounts are scoped to Veyra merchant records, never similarly named offworld places. The Hadda quest uses the canonical open Warden plaza (`SITES.warden`, dependency #274) with a temporary higher-priority specific quest prompt; it is removed after the answer and never replaces the established native NPC.

Original controlled lifecycle fixture explicitly uses fixture position/damage/health; it is not an ordinary combat playthrough. The registered native desktop/portrait-phone fixture uses bounded legitimate starting checkpoints, actual route walking, interaction, chart/docking/disembarkation, ordinary Continue and the authored noncombat ending. Exact deterministic history/ending/resume and native berth checks passed locally; hosted actual-input evidence pending. This is a native optional quest, not an added Zenith attraction or campaign gate, and not a complete Living Galaxy/roadmap milestone.
