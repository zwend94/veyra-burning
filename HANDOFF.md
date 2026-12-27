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

## Independent Act I overhaul (source draft checkpoint A)

The remote branch inventory showed no separate Astra Act I/Hush/Malek ref. Flagship immersion source `732fd01` remains independently owned by release coordination. This branch begins from main `8e023bc` and adds nine real learned Hush disciplines to the existing progression/controls (20 usable action techniques plus passive Deep Breath). [Hush Bible implementation index](docs/HUSH_BIBLE.md) documents boundaries, skill costs, Zenith exception and next playable checkpoints. Focused Tier 1: 5/5; browser cases prepared, not yet run. Remain isolated; preserve existing mission IDs and save format, do not merge/deploy.

Checkpoint B: six mechanically and visually distinct stillblade form frames in the shared gear/merchant/crafting/save systems, five palette choices and bounded mastery. Original no-frame standard kept. Source tests 8/8; model fixture 7/7; exact checkpoint-A hosted browser passed 12 original cases then stopped at pre-existing skills screen state fixture; [QA](QA_REPORT.md) preserves failure and requested rerun. Existing shared UI/people/player/saves edits stay isolated in the draft; reconcile with active capital, HUD and living civilization branches before integration. Next: actual input verification and Lord Malek/Dominion/Act I training and campaign continuity.

Checkpoint C: fresh-game route integrates Awakening actual Hush input at the existing Canopy bowl, First Blade through the existing Tollo calling, and a persistent mentor lesson on the Long Patience. Existing step numbers, old save route and rewards retained. Exact B hosted six-form desktop, touch and legacy blade jobs passed (artifact in QA); Hush old fixture failures preserved, newly isolated. Focused Tier 1 7/7, route 5/5. Next: hosted opening and Hush input fixes; original Malek/Dominion narrative, remaining five revised chapters and cinematic encounter integration.
