# Current handoff — 2026-12-27 19:27 CST
## 7:35 PM CST checkpoint — late owner corrections
- Opening #145 exact before/after desktop and phone screenshot comparison [52201943156](https://github.com/zwend94/veyra-burning/actions/runs/52201943156) **4/4 successful**; artifacts 18013215705, 18011723536, 18012561932, 18011964350. Tested model mounting, deck and Skip→flight, no page errors. Required source PR workflow 52201903546 was still running; no deployed claim.
- #146 exact corrected Chromium style check [52202460723](https://github.com/zwend94/veyra-burning/actions/runs/52202460723) passed at 390×844, 320×568, 844×390, 568×320; landing label 59px instead of 90px, full title/distance readable, enemy/desktop/foot styles unchanged. Required 52202174340 remains pending. #147 stacked closing deterministic pass, rendered evidence pending.
- Zenith source [#149](https://github.com/zwend94/veyra-burning/pull/149) `f7837bdba3d0377434a1bcb919b2a6b5d770d496`: batched exterior/dock ribs, panoramic details, atrium floor/ceiling inlay and signage, five material identities, eleven existing retail GLB copies in three draws and a single lease. Local `node tests/zenith.mjs` passed: 7 draws unchanged, 7,198→10,682 triangles (<12,000), 359 unchanged collision boxes, five decks and eight lifts, 99/99 actual lease releases; existing 26 civilians retained. [Exact before/after and strict budget](https://github.com/zwend94/veyra-burning/actions/runs/52203075907) running. Not merged/deployed. Remaining richer animated civilian behaviors, full real-device gameplay, greater visual fidelity and screenshot review.
- Owner requested a separate bounded opening sprint beginning at 7:40 CST, source PR immediately then 10 min implementation + 5 verification/integration/deployment; consolidate #145/#146/#147 and applicable Act I, temporary ground stillblade/Hush loss and intended rediscovery, old saves/skip/retry. Preserve #149 separate; no unverified merge. Sync Site after every verified release; existing eight-hour sync retained and CI event instructions updated.


**Current authoritative snapshot:** [Duet takeover and exact source/check evidence](docs/DUET_TAKEOVER_2026-12-27.md). Main and last verified deployed source `00b9246470ed4a3e31f71f1a9377ba758eee20cc`. Older snapshots below are retained historical evidence, not current status. [Technical assessment](docs/ARCHITECTURAL_ASSESSMENT_2026-12-27.md).

---

# Current release and development handoff

## Current release and active work (2026-12-27)

Snapshot at 22:22 UTC / 16:22 CST. Main `586a4cfa3680c26de3afdaebe13371c846f849da` (#113). Last verified Vercel READY production `57ea0f49fce08025960f2270c478bc1410d9b3cf`, deployment `dpl_3JYVGJDGzZtK3k5JrxzbjUvd5HAW`; production lags main. The private [development Site](https://veyra-burning-development.glowingnylon128.chatgpt.site) separately confirmed exact main at 20:55 UTC, all four critical assets HTTP 200; owner reports smooth manual play. See [QA](QA_REPORT.md) for what was and was not actually tested.

**Release blocker:** combined source candidate with #108/#111/#114/#115 passed earlier 59/59 deterministic and both 69-scene strict resource tests; latest natural real-time checks on the software GPU failed. See [QA](QA_REPORT.md#current-release-blockers). Vercel quota also blocks deployment. No review-only tree is eligible for merge. Preserve the checkpoint and do not repeat unchanged failed tests.

| Change / PR | Current disposition |
|---|---|
| #95, #96, #94, #91, #78 | Integrated: save/transition/graphics guard, audits and Chandra expansion, overnight local continuity, four-district Dominion Quarter and transport. |
| #98–104, #105, #106, #107, #109, #110, #113, #117 | Integrated: Sentry SDK, compact HUD, storefront correction, orbital identities, asset batches, Kharuun six regions / Acts IV–V, onboarding, five-deck Zenith hub / 18 exhibits, docs and exact release stamps; #113 fixture/canonical name. Not all are deployed; see release checkpoints. |
| #108 permanent CI/CD | Draft, fast-forwarded actual source `b5d27168d95f607b7fddc31aa297ed2a66400913`; hosted validation 52171922320 static and Tier 1 59/59, Tier 2 28/33 FAILED (phone heap, desktop budget timeout, Zenith timeout, phone/desktop live). Main branch protection disabled; rule management requires repository admin auth. Not eligible. |
| #111 asset utilization | Open `2ef5b61`, adds 15 more Zenith exhibits and native Dominion/Kharuun fittings. Exact combined evidence in QA; not main. |
| #114 planetary parity | Draft `d5242b6`, regional/visual/gameplay expansion; offworld notice leak fixed on branch; full parity and natural acceptance not established. |
| #115 performance | Draft `ce69945`; exact rendered-comparison shader patch transferred from review-only #123, earlier exact final live gate failed; no latest natural live pass. |
| #122 flagship immersion | Draft `732fd01`; Astra Glassway supper + native lightweight mobile storefront, Chandra court-access choice, Elyndra 18 charter reactions. Glassway/Chandra input and final desktop facade detachment plus #114 compatibility verified. Owner-directed [compact metropolitan masterplan](https://github.com/zwend94/veyra-burning/blob/732fd01c01dc2c1a88ef3ce03793e5d1b14cde6c/docs/METROPOLITAN_MASTERPLAN.md) and read-only seeded survey committed separately; no relocation yet. Shared legacy anchor and 17 skyline reservations preserve exact old geometry. Anchorage–Glass 334m proposed road (83% shorter, 12.5% grade, swept corridor clear); no parcel relocation. Three Habes heritage discoveries pass desktop/touch; Silverfall styling and Kharuun persisted records later focused checkpoints. |
| #123 renderer diagnosis | Review-only `54c551e`; tested shader optimization is transferable separately, never merge the stacked evidence branch. |
| #124 Kharuun descent/HUD | Owner-observed open-world landing bypass and duplicate indicators; Both corrections verified desktop/phone on source; #124 ready at `9f533e9` (fixture-only final correction), 59/59 scoped rehearsal and full desktop, phone and phone-wide prologue plus phone descent passed (52175108149/52175752348). Earlier fixture failure preserved. No fix on main claimed. |
| #126 mobile HUD layout | Ready `4c6030f`, all six viewport orientations and applicable modes passed with objective/telemetry/credit/banner/feed separation; physical FPS separate. |
| #97/#112/#118/#119/#120/#121 | Review-only evidence, never directly merge. #97 superseded; preserve unique evidence. |

**Combined review-only tree:** `c1a375c0fdbeec21d0f6464e2c285c719b195bb5` (tree `9bf08d6`), strict 69/69 phone + 69/69 desktop, 242.2 MB each, no page errors. Latest geometry-preserving anchor candidate `5d84fe5b103b41ed6c70b273039c09604bc05db3` (tree `7df788ab`) is running the complete original Tier 3 suite on the review branch ([52178130744](https://github.com/zwend94/veyra-burning/actions/runs/52178130744)). Never merge the review ref. Original #108 standalone failed gates and prior software live failures remain evidence; no production or physical GPU acceptance claimed.

## Next steps

1. Reconcile actual latest main, source PR heads and their acceptance. Release independently eligible changes promptly (#125, #124, #126 first as directed); unrelated combined release gates still apply to affected work. Do not combine review-only branches into main.
2. Resolve genuine gameplay/performance failures, test exact candidate with hardware-backed Chromium where possible. Keep existing thresholds, Format-2 saves and user controls. Owner observed smooth gameplay on main; not evidence of exact unmerged PRs.
3. Verify Sentry Production activation only after a successful eligible deployment. Preview rejection due provider quota alone is not an authorized release veto; actual failed mandatory checks are. No paid services or quota bypass.
4. Continue flagship immersion from #122 and independent gameplay fixes; match existing five-world canon, shared registry, asset hub and roadmap. No premature Convergence.
5. Finish Kharuun milestone 8 and first-hour milestone 9 natural/device acceptance; five-world parity and commercial readiness remain open, regardless of counts.

Current design/technical pointers: [roadmap](ROADMAP.md), [index](docs/DOCUMENTATION_INDEX.md), [asset ledger](docs/ASSET_UTILIZATION.md), [release and rollback history](docs/RELEASE_CHECKPOINTS.md), [browser procedure](docs/BROWSER_VERIFICATION.md), [Sentry](docs/SENTRY_RUNTIME.md). Full former dated handoffs and unique evidence are retained in [historical handoff](docs/archive/HANDOFF_2026-12-27_pre-consolidation.md); do not resume obsolete branches or apply old release instructions.

**#111 release acceptance:** current-main tree 501bd56 (runtime evidence 3704634) passed asset/metro/Zenith deterministic and all five hosted acceptance jobs, including strict 69-scene budgets on both device viewports. Eligible source only; review-only branch must never merge. Creative owner may continue additional utilization on separate source PR.

**External asset intake:** independent feature/external-asset-library: pinned selective fetch/import conversion workflow, registry and two individually creator-license-verified KayKit models in isolated workbench. See [External asset library](docs/EXTERNAL_ASSET_LIBRARY.md) for exact commands, provenance, placement candidates and acceptance. 107 previous manifest records unchanged; no native production placement yet.

**Latest release coordination (00:05 UTC Dec 28):** main `ef98fcf` includes #135 (selective CC0 intake; actual corrected desktop/phone run 52189677621) and #134 (accessibility and destination search; runs 52187261284/52187770827). #108 integrated source pending exact hosted CI; only main automatic Vercel deployment, wildcard deny for every other branch, project preview-disable request accepted; Sentry stamping unchanged. Production alias remains independently unverified at this checkpoint; do not confuse main with deployment. See QA and CI/CD guide. The owner has scheduled wrap-up at 7:15 PM CST and the architectural assessment afterward.
