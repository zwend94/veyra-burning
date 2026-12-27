# Sequential release checkpoints (PRs #57 and #58)

## Current verified production checkpoint (2026-12-27 CST)

Latest confirmed READY (rechecked during release work; main now 586a4cf, provider quota blocks a new deploy): main `57ea0f49fce08025960f2270c478bc1410d9b3cf`, deployment `dpl_3JYVGJDGzZtK3k5JrxzbjUvd5HAW`. This includes downstream #98–101, #102/#106 asset registry, #105/#109 Zenith, #103 Kharuun and #104 onboarding. Exact earlier READY rollback `5f74ea394ab89056e58e001a03d3e07bc324d66c`, deployment `dpl_2BDbXqgL6gUjRp2bKjqSVd38b6Sy`. Natural rendered/browser/physical acceptance explicitly remains outstanding. The original audit-start checkpoint below is historical.

At reconciliation start the Vercel production alias was READY at `85293893d037008bab2ed2e92a9cf0f1f872c544`, deployment `dpl_G5abYaCBBTfnz8fCfukaCuCgsXym` (#78). Previous known READY core rollback is `8fb89f636b9e46f0dc37f7526dac07bbab9995b9`, deployment `dpl_99YomWw3n4uyFUt8UCdmctSayV1S`. The owner waived unavailable browser/hardware gates for the scoped release, not evidence; see [QA](../QA_REPORT.md). The older sequence, rollback references and environment constraints below are preserved as historical records, not active branch instructions.


Recorded 2026-12-27 UTC. The owner authorized both releases in sequence **only after mandatory acceptance**, not an unconditional merge. No production change was made. The two branches are still open drafts.

## Pre-release rollback checkpoint

- Production domain: https://veyra-burning.vercel.app
- Current main and production Git SHA: `1acd733f474858470203d29ebbc219af46ed24dd` (PR #56).
- Vercel project: `prj_VFCXR37ft7Pby5Gi3eMAcZbhunhx` (team `zmw4`), production deployment `dpl_59YsM5GCwxixzcVvLF9fnjxFFHf3`, READY, production domain assigned.
- PR #57 tested code checkpoint: `0267ce893906c4fbf9ca3f22730d0d5e985db23c`. Preview deployment `dpl_6qSMrE8NgV4BQYkhqBWeZdrS7zBf`; 29/29 deterministic jobs passed. Preview startup smoke reached title and settings, not full gameplay.
- PR #58 checkpoint: `553b860be55f3ebfdfbf62542d0e9c5ec55f5b7f` (code checkpoint `515612f847ee36e02b7c0c54ef067fb248dfa75e`); preview deployment `dpl_BojNKkrC56LwaJpRRNrRKJRiVMiW`, READY. 33/33 deterministic jobs passed on the code checkpoint; real preview started, displayed map routes and took taxi to Anchorage. A complete browser drive has not passed.
- Vercel checks are green; no GitHub Actions gameplay workflow results for these heads. Neither is release-ready.

## Save compatibility and rollback rehearsal

All three revisions use the same localStorage keys (three slots, format 2). PR #57 adds optional scoped destinations, accepted reward and repaired campaign/state fields, and preserves the legacy Dustrunner flag while normalizing ground ownership; PR #58 adds optional Veyra ground/parking records. No storage format bump or server migration. A Vercel rollback switches deployed code, **not browser save data**. Earlier code might ignore new destination, vehicle/parking and reward fields or rewrite them on save. Do not promise downgrade preservation based on the version number alone. Before promotion export copies of representative old format-2 saves and all occupied test slots, keep untouched originals privately, and rehearse importing/loading, migrating, saving and reading a copied save in the preceding release. Include Kharuun Act 1/2, rover and runabout parking, local/orbital recovery, rewards and unrelated slot preservation. Never clear or overwrite real player saves during acceptance. If downgrade loses new progress, restore the pre-release export on the rolled-back build; retain the post-release export for recovery on the corrected build.

## Acceptance and release order

1. On #57, use the [handoff](archive/HANDOFF_2026-12-27_pre-consolidation.md#connected-world-browser-and-budget-gate) and [QA report](../QA_REPORT.md). Run the hardware-backed Kindling Sump continuation and full Kindling, Kharuun Acts 1 and 2, factions, travel, orbit, hangar, save, default live controls and remaining browser checks. Run phone and desktop budgets, unchanged comparison revision `806c4a0` using the documented test-only launcher, and the comprehensive regression suite without changing baselines. Actual GPU, numeric heap per scene, no page errors, every unchanged limit and requirement must pass. Complete real phone/gamepad acceptance. Only fix reproduced release blockers.
2. Only after gate 1 passes, merge #57 alone into main and verify domain points to the resulting production commit/READY deployment. Smoke ordinary new/continue, controls, saving, travel and campaign flow. Record **that** deployment ID and Git SHA as the second rollback checkpoint. Do not proceed with #58 if #57 is unstable.
3. Retarget #58 to main, reconcile any #57 changes into its branch and verify the diff contains only Connected World scope. Run its documented apron/surface keyboard+touch jobs, map, saves, flight, garage, hijack and footings, hardware phone/desktop budgets, and final integrated Tier 3 suite. Verify five continuous through-road routes both ways and Pier pedestrian spur, vehicle claim/drive/boost/reverse/park/recall/reload, collisions, guardrails, landing pad and existing missions. Only then merge #58 and confirm the matching production deployment and core gameplay.
4. If serious regression is observed in production, select the preceding recorded production deployment (not a preview) in Vercel's Instant Rollback or use `vercel rollback <deployment-id>` for this same project. For #57 the target is `dpl_59YsM5GCwxixzcVvLF9fnjxFFHf3`; for #58 the target is the verified #57 production ID recorded after step 2. Verify production aliases, READY state and Git SHA. Stop further releases, preserve saves, reproduce and fix; reconcile main with a normal reviewed revert/fix, never reset/force-push main. A rollback can suspend automatic domain assignment; confirm it before a corrected release and do not promote a preview. Re-run the affected acceptance before any re-release.

Current blocker: Dot environment lacks an operational local hardware-backed Chromium and has no GPU; preview access works but remote gameplay was too slow to complete the mandatory tests. Do not reinstall Chromium here, weaken budgets, replace browser tests with Node results, or merge before acceptance. The [Connected World handoff](https://github.com/zwend94/veyra-burning/blob/553b860be55f3ebfdfbf62542d0e9c5ec55f5b7f/HANDOFF.md) has specific commands for the second release. No cinematic prologue work.

## Second release checkpoint (2026-12-27 UTC)

- Owner merged PR #57. Main and live production SHA: `c95b92d985f67827438650146d46c32591b91945`.
- **Rollback target for PR #58:** `dpl_EbGpJiNjvbuRkbZ8Ry59MxNNSEG8` in the same Vercel project/team. Verified READY, target production, production aliases assigned, HTTP 200 game HTML. This does not establish a full gameplay/hardware pass for #57.
- Reconciled #58 onto main, preserving the original 29 intended changed paths and all original game/test contents; 33/33 deterministic checks passed (40.222 s). Copied save parser/write round-trip across main and #58 passed, but full gameplay save downgrade is outstanding.
- #58 remains unmerged. Complete all browser/hardware acceptance in HANDOFF and then record the exact new production SHA/deployment. On a serious #58 regression, revert production traffic to the verified #57 deployment above; do not alter save data automatically. Preserve backups, investigate, and reconcile main through a normal reviewed change.

## Phase I base (2026-12-27 UTC)

Owner merged #58. Main `df426cfebf7a052853bc0861356a6e475211ffd6` and current production `dpl_5wsALZ79Eh7RhgD9nkKLVF49rx5A` verified READY/production aliases. This is the pre-Phase-I rollback reference; not proof of full acceptance. Existing #57 rollback retained. Phase I is separately branched; no merge/deploy authorized.

## Latest pre-Phase-I production checkpoint (2026-12-27 UTC)

Owner merged design-only PR #62; current main and production are `f148f45e54dda8f2bae8f1a1bb445163ea1e28d3`, Vercel READY production deployment `dpl_7vxMFEjJtGQWKBZ99Dfp1jYpWkw7`. No game or test source changed from #58. This supersedes df426cf as the latest production rollback reference for a future #59 release. #59 reconciled to this main, no merge/deploy authorized.

## Current production rollback reference after #64 and #61

Owner merged asset library #64 (105053e) and fleet/orbit #61 (`47215c49fb203c485930f9938ed028a736401171`). Current Vercel production deployment `dpl_BJwPGsuc2HXT4r3BHwPzpYk3gS6m` READY with public alias. Reconcile #59 onto this commit; rollback only with future owner authorization if a release is actually performed. Production availability does not prove hardware gameplay acceptance.

## Latest independently observed production checkpoint

[Audit production and release status](INDEPENDENT_AUDIT_FINDINGS.md#open-work-and-production)
