# Branch audit — 2026-12-29

Patch-level audit of every remote branch against main `c3c6f8e`, using merge-base diffs, reverse-apply checks and the GitHub PR list (squash merges break ancestry, so ancestry alone was not used). No branch was deleted or closed. Software only; nothing here is runtime evidence.

| Class | Branches |
|---|---|
| Squash-merged PR whose tip matches the PR head (safe to retire on owner approval) | 154 |
| Patch already present in main (reverse-applies) | 30 |
| No change over their base | 86 |
| Closed, unmerged PR or no PR, touching only tests, docs or diagnostics | 113 |
| Closed, unmerged PR or no PR, touching `js/` or `assets/` (needs owner triage) | 101 |
| Merged PR with later commits (review before retiring) | included in the source row |

Open or recently active, do not touch: `feature/stillblade-customization` (#375, equipment architecture worker), `codex/habes-e-living-orbit` (#362, superseded by the Habes E reconciliation PR once merged).

## Unintegrated source candidates (not in main, no merged PR)

- `audit/asset-111-current-main`
- `audit/capital-corvettes-correction`
- `audit/capital-focused-current`
- `audit/capital-heap-acceptance`
- `audit/ci-focused-corrections`
- `audit/connected-worlds-capture-heap`
- `audit/corvette-locker-actual-input`
- `audit/deadline-combined-release`
- `audit/deadline-gameplay-checkpoint`
- `audit/habes-heritage-evidence`
- `audit/halden-buffer-attribution`
- `audit/halden-crossing-focus`
- `audit/halden-heap-candidate`
- `audit/halden-hull-current`
- `audit/halden-shadow-correction`
- `audit/kharuun-descent-hud-browser`
- `audit/listening-court-render-ordinary`
- `audit/listening-court-story-actual`
- `audit/mobile-notification-lane-browser`
- `audit/native-finish-chandra-223`
- `audit/player-intelligence-pilot`
- `audit/recovered-territory`
- `audit/render-bottleneck-diagnosis`
- `audit/scoped-gameplay-release`
- `audit/verified-memory-subset`
- `claude/keen-darwin-4yxgvg`
- `claude/perf-187-recovery`
- `claude/vigilant-bohr-kosb31`
- `claude/wip-foes`
- `claude/wip-muster`
- `claude/wip-street-visuals`
- `claude/wip-territory`
- `codex/habes-e-living-orbit`
- `codex/veyra-first-watch`
- `diagnostic/habes-earned-touch-20261229`
- `diagnostic/native-quality-heap-attribution`
- `feature/additional-corvettes`
- `feature/asset-quality-proven-core`
- `feature/asset-quality-proven-gate-crown`
- `feature/chandra-civic-arcade-quality`
- `feature/cinder-bearing-promise`
- `feature/cinematic-immersion`
- `feature/cinematic-immersion-coordinator`
- `feature/cinematic-release-rehearsal-20261228`
- `feature/convergence-integration`
- `feature/corvette-lockers`
- `feature/corvette-private-rest`
- `feature/elyndra-second-tally`
- `feature/fractured-routes`
- `feature/graphics-pipeline-enhancement`
- `feature/habes-pilots-first-petition`
- `feature/kharuun-highwater-forum-art`
- `feature/kharuun-shared-carry`
- `feature/native-market-merchant-quality`
- `feature/native-player-avatar-quality`
- `feature/native-rig-buffer-memory`
- `feature/perf-187-memory-reconcile`
- `feature/recover-contested-districts`
- `feature/recover-opening-muster`
- `feature/resolute-frigate`
- `feature/roadmap-coordinator-followup`
- `feature/roadmap-final-repair-20261228`
- `feature/roadmap-followup-candidate-20261228`
- `feature/roadmap-graphics-followup`
- `feature/roadmap-regression-rehearsal-20261228`
- `feature/roadmap-systems-followup`
- `feature/roadmap-world-followup`
- `feature/spacecraft-component-assemblies`
- `feature/stillblade-customization`
- `feature/unified-roadmap-candidate-20261228`
- `feature/universal-shop-crossworld-checkpoint`
- `feature/universal-shop-market-checkpoint`
- `feature/universal-vehicle-integration-checkpoint`
- `feature/witness-terminal-quality`
- `fix/274-contextual-tip-and-showroom-checkpoint`
- `fix/compact-city-navigation-and-runabout`
- `fix/crowd-displayed-recipient`
- `fix/economy-canonical-awakening`
- `fix/economy-reward-boundaries`
- `fix/gear-eligibility-comparison`
- `fix/halden-crowd-crossing`
- `fix/hall-keeper-shadow-batching`
- `fix/listening-court-phone-ordinary`
- `fix/ordinary-route-steering`
- `fix/vehicle-capital-quality-acceptance-checkpoint`
- `fix/writ-allocation-route-fixtures`
- `fix/writ-completion-cleanup`
- `fix/writ-native-deck-access`
- `integration/final-stabilization`
- `integration/release-65-68-67-66-69`
- `integration/review-110-111`
- `integration/sole-release-candidate`
- `review/ashwater-native-board-source`
- `review/cinder-quality-aggregate-evidence`
- `review/elyndra-reef-village-native`
- `review/kharuun-green-market-detail`
- `review/kharuun-highwater-forum-art`
- `review/native-quality-visual-evidence`
- `review/ordinary-route-phase-diagnostics`
- `review/render-fixture-evidence`
- `review/veyra-zenith-quality-evidence`

## Diagnostic, test or docs only (not in main)

113 branches, names recoverable with `git for-each-ref refs/remotes/origin`; these are audit/qa/review/diagnostic evidence branches and can be retired on owner approval after their evidence is copied into QA_REPORT.md or declared obsolete.

Method caveat: a branch counted as unintegrated may still be superseded by differently written work in main; each needs a feature-level check before reviving.
