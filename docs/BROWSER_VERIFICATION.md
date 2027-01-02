# Browser verification

**Current procedure:** Prefer the [private GPT development site](https://veyra-burning-development.glowingnylon128.chatgpt.site) for hosted browser gameplay; it resolves latest main on a new launch, so confirm the served SHA before attributing a test. Unmerged features require isolated exact-branch testing. Earlier sign-in handoffs reset, but the Site status endpoint verified exact main 586a4cf at 20:55 UTC with four critical resources HTTP 200; owner then reported smooth gameplay. This is owner manual main evidence, not exact candidate or device-suite acceptance. Local Chromium wrapper has no target binary; hosted software browser is available but the unchanged candidate live test failed. Do not repeat failed installs or the same login attempt. One reasonable recovery, then available deterministic and static evidence; record rendered/device limitations without treating them as passes. See [HANDOFF](../HANDOFF.md#current-release-and-active-work-2026-12-27) for the owner-approved release exception. Preserve test save exports and never write a real player's slots.


## Authoritative risk-based testing and release policy

**Owner policy:** required GitHub Acceptance is static/deterministic; hosted software-rendered browser CI is optional on explicit manual release or targeted browser dispatch and does not block the merge check. Its actual failures remain evidence to inspect; unrun software checks are not passes. Existing gameplay/resource thresholds and actual desktop/mobile verification remain applicable.


Owner-approved permanent policy: select tests by actual changed behavior and dependencies, not by the size of the request. This governs routine development, PR integration, periodic checkpoints and releases; narrower commands elsewhere are examples of how to exercise a feature, not blanket requirements. [QA_REPORT.md](../QA_REPORT.md) owns evidence; [HANDOFF.md](../HANDOFF.md) owns the active branch and next action.

| Change and risk | Required scope |
|---|---|
| Documentation only (not asset licence metadata) | Review diff, local links/references and canon/dependency consistency; no gameplay replay. |
| Data, dialogue, item catalogue, merchant and economy values | Focused syntax and deterministic data/contract, progression/reward or persistence tests appropriate to the affected records. Skip browser only when the exact diff proves a data-only edit. Automated selection recognizes existing reviewed literal-record shapes with unchanged executable structure; edited generators, pricing/registration logic, insertions/deletions or unclear differences select affected runtime checks. Escalate if presentation, runtime behavior, or cross-system logic changes. |
| Visuals, layouts and assets | Focused rendered verification of the affected scenes and qualities, relevant asset/geometry/strict resource budgets and lifecycle. Capture only useful evidence; mobile is mandatory when shared rendering, responsiveness, or mobile presentation is affected. |
| Gameplay mechanics, input, or UI | Focused deterministic and ordinary-input browser checks for affected mechanics, associated persistence and recovery; desktop and mobile wherever input, shared engine/UI/rendering, or touch behavior changes. |
| Major architecture, save schema/protection, campaign progression, planetary transition or cross-system integration | Broader deterministic and browser regression covering dependency/integration boundaries; include both input/device profiles as applicable. Unknown/ambiguous scope escalates conservatively. |
| Verification policy/orchestration only | Check the policy diff, representative path selection, actual registered test resolution, workflow syntax, relevant static/fixture regressions and unchanged test/baseline protections; no unrelated gameplay audit. |
| Major release or periodic consolidated checkpoint | Complete deterministic Tier 1; use optional separate hosted Tier 3 or real-device evidence as appropriate. Record actual physical hardware acceptance separately. |

Use existing registered Tier 1/2 jobs and direct fixtures that are not yet registered. Residence storage changes select `node-residence-stash` and `residence-stash-` along with safehouse and save/RPG checks; orbital discoveries select `node-orbital-expansion` and `orbital-discovery-depth-` in the travel group. The existing verified residence and orbital-discovery fixtures are registered in the full suite, unchanged. Inspect the actual source scope; filenames are a conservative hint, never authority to skip a required dependency. `tools/ci-plan.cjs BASE HEAD` returns machine-readable risk, Node prefixes and browser prefixes for the exact integration tree; the plan fixtures validate all names against the actual suite registry.

### Evidence reuse and escalation

Reuse prior valid evidence when the tested relevant code, dependencies, fixtures, configuration and integration boundaries are unchanged. Record the prior exact commit/tree, affected files and evidence pointer, and why each boundary is unchanged; do not reuse a green result across an affected boundary, outdated baseline, or actual failed/flaky check. Run targeted changed-system regressions, then broader tests only when risk warrants. For a genuine unresolved failure, preserve its reproduction, classification and exact verdict; independent QA or visual review is selective for risk, conflicting evidence or difficult acceptance, not required for routine work. A full campaign replay, screenshot collection or second independent agent is not a routine test gate. Retain every existing test assertion, resource ceiling, save protection, baseline and failure classification; no test suppression or threshold weakening. Missing/unavailable, flaky/retry, timed-out and failed results are never clean passes.

### Checkpoints and release

During active development, check main for a new consolidated regression every 30 minutes and at major releases, not on every small PR. The GitHub validation workflow schedules a nightly 05:17 UTC deterministic checkpoint and compares exact runtime/test tree paths against prior completed scheduled/explicit release evidence. Unchanged revisions skip; known queued/running PR validation or a superseded scheduled snapshot defers without becoming a baseline. Failed unchanged evidence is not a pass, and history-query failure blocks the expensive scheduled run rather than guessing. Scheduled and explicit release runs share a non-overlap group; ordinary PR runs cancel only superseded work for that PR. The coordinator may also explicitly dispatch a release run on a candidate when its risk requires it; avoid duplicating valid exact-tree evidence. Idle schedule skip is not a test pass. Use the static/deterministic Acceptance verdict in [CI/CD](CI_CD.md#acceptance-check-testing-architecture). Hosted software browser jobs are optional on explicit manual dispatch; their failure evidence remains independent. Preserve main-only Vercel production and the bounded, coordinator-selected pre-production allowlist. Ordinary PR tests do not deploy previews. Existing assertions and ceilings remain unchanged; absolute software FPS remains diagnostic, not an independent hardware performance gate. Plan roughly 80% implementation, 10% focused QA, 10% planning/integration/documentation; these are planning targets, not hard time or acceptance limits.

## 0. Start

- Resume the active branch and PR named in the handoff, using immutable merged checkpoints for inherited tests. Use hardware-backed Chromium for live performance and when software rendering prevents a verdict.
- Start at the affected outstanding checks named in the handoff. Reuse valid exact-scope evidence rather than returning to old acceptance work unrelated to the change.
- Build checks around actual input and name fixture shortcuts. Keep the test verdict tied to the commit tested.

## 1. Setup

- Node 22. Install Playwright into the repository without adding a package file: `npm i --no-save playwright` at the repository root (`node_modules/` is ignored; `tests/suite.cjs` puts `node_modules` on `NODE_PATH`), then `npx playwright install chromium`. `tests/lib.cjs` defaults to SwiftShader and falls back to an installed Chrome. A hardware-backed check needs a launch configuration that uses the GPU, with the same gameplay assertions.
- Where Playwright's own browser download is blocked, [tools/setup](../tools/setup/README.md) installs a packaged Chromium 158 and sets `VB_CHROMIUM_EXECUTABLE`.
- If browser setup is new or uncertain, use a short smoke job such as `node tests/cantina.cjs`.
- Rules while testing: at most three browsers at once (four ran out of memory); a test run on its own serves the working tree, so **do not edit `js/` while any browser test is running**; never weaken a check, never `--accept` a baseline from a run that was not clean.

For a focused capture on an accelerated Chromium host, run `VB_HARDWARE=1 node tests/budget.cjs phone --habes-evidence` from a clean checkout. Use `VB_CHROMIUM_EXECUTABLE=/path/to/chromium` to select an installed binary. A software diagnostic uses the same command without `VB_HARDWARE=1`.

The command prints the path to the JSON report and stores the five screenshots beside it. It uses the existing budget views of the Glassmere palace, Silverfall retreat, Marrowlight hangar, Habes orbit and surface. The iOS phone budget profile uses Low at 844×390 with DPR 1. A Chromium run exercises that viewport and its ceilings. Physical acceptance requires the iOS browser and device. The report keeps CDP heap and backing storage separate from the descriptor estimates for geometry, textures, shadows and post-processing. These are fixed-view samples with unforced GC and a stopped game loop. The full budget suite and ordinary-input device acceptance apply separately.

## 2. How to read a failure

Sort every failure into one of these before calling anything a defect:

| Kind | Sign | What to do |
|---|---|---|
| Real defect | Fails the same way on rerun; the log shows wrong game state | Reproduce, then fix on the branch, with a test |
| Timeout | The runner reports `timeout` or the job's own limit | Rerun alone; compare its time with `tests/baseline.json` |
| Software rendering | `live-desktop`, `live-phone`, frame-rate or picture checks; SwiftShader runs under 2 frames a second here | Record as an environment limit, not a pass |
| Intermittent/random fight | Combat job failed once (the pilot can die, dice) | Rerun once to diagnose; a retry pass is FLAKY and remains non-passing |
| Known before this branch | Already recorded for the comparison revision in QA_REPORT.md | Compare, do not attribute to the branch |

## 3. Open integration and release checks

1. Run the outstanding Living RPG fixtures through input. Use `node tests/factions.cjs`, `node tests/kindling.cjs` and `node tests/saves.cjs` for isolated diagnosis. A save run that passes migration or RPG persistence and then stops is a partial result. Keep the remaining checks in sections 4 and 5 open until exercised.
2. Verify gameplay across planetary travel with `tests/kharuun.cjs` and `tests/kharuun2.cjs`. `tests/planet-travel.cjs` is a registration and lifecycle smoke test with a boundary positioning shortcut. Use it when changing travel registration. Check mission recovery with targeted jobs that exercise the changed paths, such as `tests/jobsave.cjs`, rivalry, heist and orbit retry.
3. For milestone acceptance, run the targeted desktop and touch fixtures and relevant regressions. Record screenshots wherever required by the milestone. Reuse existing evidence from unchanged code. At major release or periodic checkpoints, use the full Tier 3 suite and the unchanged baseline rules below; routine milestones use the risk table.
4. Hardware-backed checks include `tests/live.cjs` and `tests/budget.cjs` at desktop and phone sizes. For the live harness, the desktop negative controls are `VB_LIVE_FAULT=noloop`, `noinput`, `norender` and `pageerror`. Each must exit 1. Consult the prior desktop heap and Stillwater draw evidence in [QA_REPORT.md](../QA_REPORT.md).

## 4. Outstanding Living RPG browser coverage

Reuse the coverage in `tests/jobplay.mjs` and `tests/jobflight.mjs`. This checklist covers remaining browser play. Some logic regressions, including Vantry’s chase and duel recovery, already have deterministic coverage.

| What | How to reach it | What to check |
|---|---|---|
| The seven contracts not yet played | Join a faction at its representative (Tamsin, Inspector Hale, Moth, Ngozi; joining needs the standings in `docs/LIVING_RPG.md` §1), then "Faction work"; rank 2 offers the second contract | Each finishes by input and pays once; service rises; the guard contracts (`fac_dominion2`, `fac_traders2`) fail if the ward ship dies; promotion at the right service and standing |
| Hazard and elite work | Level 6 and 12 (set in the test as a named shortcut); the board lists locked tiers with their level | `hz_strike` (space) and both elite jobs play to the end; locked tiers show the level they need |
| Kindling approaches | `fac_kin1` clerk: Talk (needs Sway, Traders 10 or a Hush specialist), Pay, force; `fac_kin3` runner: Varro, Tamsin, Turn (needs Sway, a Gunhand specialist or Tamsin's trust) | Each option appears only when its need is met, plays through and changes Tamsin's view as `js/kindling.js` says |
| The command and accord endings | `fac_kin4` finale at Tamsin; the accord needs Tamsin as a friend and rank 3 or Traders 15 | Ending recorded in `flags.arc.kin.end`; greetings, crowd lines and prices change; reload keeps it |
| Prices | A Kindling and a Dominion merchant before and after joining, after each ending, at hostile standing | Refusal, surcharge and restricted stock as `docs/LIVING_RPG.md` §1 says; no buy-and-sell profit loop |
| Crowd lines, rumours, codex | "Heard anything?" at representatives; the journal's faction pages | Lines match membership and ending; codex pages open on meeting and on signing, and reveal only public knowledge (`docs/lore/STORY.md`, revelation matrix) |
| After the Meridian has fallen | Finish the campaign (or set `G.flags.won` as a named shortcut), then play the arc | Lines that change with `G.flags.won` read correctly |
| Defection (owner's decision) | Take a Kindling storyline job or a contract, then leave the faction at its representative | The job ends unpaid with the "no longer with" line; after rejoining (standing 30) the same storyline step is offered and plays |
| Ambush sponsor (owner's decision) | Be hostile to the Traders or the Kindling, wait on foot in a street district | The crew's warning names the faction; killing the crew lowers that faction's standing, not the Syndicate's |
| Gear after leaving (owner's decision) | Wear a faction-issued piece, leave | The piece stays worn with its numbers; the rank perk and member stock are gone |
| Rivalry recovery | Leave the city during Vantry’s chase or duel and return | The objective stays active, Vantry returns, and the job pays only after completion |
| The heist guards and the multi-spot marker (fixed 2026-12-26) | The heist's loud way, leave the city at the guards and come back; a mining or salvage job | The guards are there again; the marker moves to the next rock or box each time |
| Leaving mid-fight (the 2026-12-26 fix) | Take a "Foot bounty" (`thugs`), start the fight, fly to orbit, come back; then a "Space bounty" (`scrappers`) with a skip-drive trip to Kharuun and back | The job does not finish or pay on leaving; the targets are there again on return; beating them finishes and pays once |

## 5. Touch

Use `open({ w, h, touch: true, tap: true })` from `tests/lib.cjs` and `tests/touchbot.js` (see `tests/opentouch.cjs` for sizes): phone 390 x 844 and 844 x 390, tablet 820 x 1180.

- The character screen's Factions tab (`.char [data-k="tab-factions"]`): opens by tap, scrolls, every rank requirement and the specialisation and level unlocks are readable and not clipped.
- Choice dialogues with four options (the `fac_kin4` finale with the accord open; the `fac_kin1` clerk with all three approaches): every button reachable by tap, none covered by the touch controls, the "Not yet" and "Give me a moment" exits work.
- Joining, reporting in, leaving and amends dialogues at each representative.

## 6. Not for an automated session

- A real phone and a real gamepad: the owner's devices.
- The first-time player experience is judged by real unfamiliar players (`ROADMAP.md`), which the owner arranges.

## 7. When done

Workers record the exact tested revision, scope, actual results, evidence links, unverified paths and next action in the active PR. The integration lead reconciles [QA_REPORT.md](../QA_REPORT.md) and [HANDOFF.md](../HANDOFF.md) under [Documentation synchronization](../AGENTS.md#documentation-synchronization), at integration where practical or in the next controlled documentation-only checkpoint. Routine status reconciliation is not an independent release blocker; applicable checks, actual defect review, owner authorization and evidence requirements are unchanged.

## 8. Major first-time player experience overhaul

The earlier opening and objective tracker are already integrated in part. Reuse `tests/onboarding.cjs`, `tests/opening-choice.cjs`, `tests/objective-tracker.cjs`, `tests/opentouch.cjs` and existing flight and opening regressions. The acceptance milestone is step 9 of the [master sequence](../ROADMAP.md#master-development-sequence).

- Play the complete opening, both Court-form choices and Continue. Verify the walk, look, talk and board tips, their saved dismissals, the Settings toggle, and keyboard, controller and touch wording.
- Check the objective tracker and notifications with real browser input, including restore and focus, pointer lock, touch gestures, and small phone portrait and landscape layouts. Include the existing objective transitions and such scenarios as escort and Marsh.
- Capture desktop and phone evidence where visuals are under review. Record performance and play outcomes at the relevant milestone and release gates.
- The owner arranges unfamiliar desktop and phone players. Observe whether they can start, find objectives, learn the controls and reach open-city play.

## 9. Urban Densification Phase I and later cinematic prologue

Phase I: verify the representative corridor by ordinary walk, drive and flight inputs, sidewalks, side streets, crossings, accessible shopfronts, alternate elevation, edges/collision, existing district mission and pad accesses, map guidance, parking and format-2 Continue. When validating this visual milestone, capture representative before/after street and aerial frames on affected qualities, desktop and phone; pass existing budget ceilings and applicable integration tests. See [Phase I](URBAN_DENSIFICATION.md). No expansion or milestone 5 before acceptance.

Prologue (step 5, historical acceptance checklist): when separately in scope, test the complete opening sequence with contextual flight, movement and combat input, both control schemes, skip/retry, checkpoint reload and handoff to existing campaign, without revealing future story facts. Step 9 remains independent unfamiliar-player refinement.

## Latest independent browser evidence

[Audit coverage and outstanding checks](INDEPENDENT_AUDIT_FINDINGS.md)

For hosted testing, follow the [tool-specific environment and main synchronization protocol](archive/QA_REPORT_2026-12-27_pre-consolidation.md#hosted-development-test-protocol).

## Owner acceptance policy (updated 2026-12-28, 23:17 CST)

| Evidence | Release disposition |
|---|---|
| Deterministic, mission/persistence/navigation, input, actual frame/clock/render progression, crash/uncaught errors and strict memory/resource budgets | **Mandatory deterministic and actual defect review**; no ceiling or baseline changes. Hosted software browser jobs produce advisory evidence, not a mandatory merge status. Confirmed genuine functional or resource regressions remain blockers; unavailable or slow software evidence is not a pass and must be reported. |
| Original `tests/live.cjs` raw wall-clock/windowed FPS and frame-time under confirmed SwiftShader | **Diagnostic**, original tests and all failed results retained. Run intentionally, not on every unrelated PR. Never relabel a defect or hardware failure as a software limitation. |
| Accelerated desktop/mobile natural gameplay, responsive camera/input, travel, combat, station use, sustained stability/performance | Separate actual acceptance on the relevant exact build. Owner reports smooth physical play of the production build; this is positive manual evidence of that build only. An unverified candidate must not be called hardware-accepted; provide a playable exact preview when required. |

Owner restored advisory-only hosted software-browser CI at 23:17 CST on 2026-12-28. Required CI is the selected deterministic Tier 1 suite (full `node tests/suite.cjs --tier=1 node- --json` for consolidated release). On explicit manual dispatch only, a separate advisory job runs selected Tier 2 browser fixtures or `node tests/suite.cjs --tier=3 --software-release --software-browser-only --json` on comprehensive checks. These two jobs together retain the original coverage without repeating deterministic work. It excludes only the unchanged original absolute-rate diagnostic jobs and adds real-rAF functional tests that hold genuine desktop/touch input across sufficient **actual simulation time**, check movement and readable changing frames, pause/resume, context and errors. No synthetic frame advance and a finite dead-loop deadline. Default Tier 3 and explicit `node tests/suite.cjs --tier=2 live-desktop live-phone --json` retain original diagnostics; use the default Tier 3/real-device process for accelerated acceptance. The software-release flag cannot accept baselines. GitHub required check remains Acceptance, now evaluating deterministic/static validation only; Hosted software browser evidence (advisory) and the original optional Software rendering diagnostics have independent honest statuses. No automatic FPS pass or hardware claim.
