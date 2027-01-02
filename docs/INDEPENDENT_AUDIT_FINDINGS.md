# Independent integration audit findings

**Disposition:** #95 and its incremental audit documentation #96 have merged; #94 and #91 subsequently merged against the tested #97 reference. #78's former suite/transport/landmark integration conflicts were resolved and its corrected combined candidate passed. Historical observations below are retained. Current deployment, merged #98 SDK with pending Production activation and acceptance: [handoff](../HANDOFF.md), [QA](../QA_REPORT.md), [release checkpoints](RELEASE_CHECKPOINTS.md).


The audit started from main `488d555`. Of PRs #57–94, 35 had merged and #78, #91 and #94 remained drafts. The corrective implementation is in [PR #95](https://github.com/zwend94/veyra-burning/pull/95). This documentation follows that branch so the findings can be reviewed alongside the corresponding repairs.

## Defect register

| Severity | Observed behavior | Correction and evidence |
| --- | --- | --- |
| P0 | A stale play session could overwrite a different Format-2 revision, including a same-millisecond save or a restored backup. | Compare the slot revision before writing. Preserve the stored revision and keep export available for the stale session. Save fixtures cover imports, backups and concurrent-session conflicts. |
| P1 | Canceling an atmospheric fade could leave the crossing locked. Opening the chart immediately after reaching Kharuun orbit could hide the Veyra return jump. | Settle replaced fades and publish the updated craft position before the chart reads it. Chromium verified interruption, retry and the round trip. |
| P2 | Long Patience gained four additional escorts on repeat approaches. | Cull the tracked persistent patrol at range. Chromium observed 4, 0, 4, 0 and 4 escorts on repeat approaches and departures. |
| P2 | Graphics quality changes left old postprocessing resources allocated. | Dispose obsolete passes. Chromium observed bloom and output disposal through Medium, High and Low. |
| P2 | Kharuun and the older orbital zones requested all placed GLBs on entry. | Load by camera proximity and release distant or late leases. The software-rendered Ashwater scene mounted 27 nearby placements and removed its model group on departure. |
| P3 | Browser fixtures confused key hints, permanent terminals and dialogue pagination with gameplay failures. | Assert the Elyndra action label separately, track transient Chandra interactions by identity, and advance the Habes dialogue before selecting its witness option. |

## Verification and coverage

- **Deterministic** — 53/53 in 143.568 seconds, with existing baselines. Coverage included all five planetary registrations and 20 directed orbital routes, campaigns and endings, fleet and dispatch state, district traversal and collision fixtures, saves, commerce, RPG systems and asset lifetime.
- **Browser** — The desktop prologue passed through escort retry, descent, relay defense, debrief and Continue. Additional checks covered Chandra descent and recovery, Habes touch audience after keyboard-piloted avenue walking, four mobile flight layouts, and primary fire with a simulated controller. Fixture placement and real dialogue input saved one completed ending each for Chandra, Habes and Elyndra.
- **Cinematics and canon** — All 69 authored cues had populated dialogue and an eligible saved outcome. The check excluded invitations during the historical prologue. Full rendered playback of each authored cue remains open.
- **Limitations** — The desktop Habes and stock Elyndra runs remained incomplete. Physical phone and controller checks, GPU and heap budgets, and full Tier 3 acceptance remain open. See the [QA record](archive/QA_REPORT_2026-12-27_pre-consolidation.md#independent-corrective-integration-audit-2026-12-27).

## Open work and production

Test merges with #91 and #94 were clean. #78 retained its existing suite registration conflict and still owns Dominion Quarter transport and landmark placement. The supplied asset registry and GLBs need no regeneration for the audit repairs. Kharuun Acts IV–V remain planned. The Convergence remains design-only under its existing gates.

Production returned HTTP 200 on Vercel deployment `dpl_B9uw2sY6rPcjFJAV1cguzeEXWbrh` at `939ac7d`. The audit found no GitHub Actions runs and no matching Sentry errors. Client error coverage was insufficient to infer crash-free operation. Production approval remains open pending release acceptance.
