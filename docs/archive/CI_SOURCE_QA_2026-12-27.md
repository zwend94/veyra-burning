# Historical permanent CI source evidence

Preserved exactly from the independent #108 source checkpoint `b5d27168d95f607b7fddc31aa297ed2a66400913`, with relative links adapted to this archive. These are historical results, not current main or a release waiver. See [current QA](../../QA_REPORT.md).

### Permanent CI/CD workstream

Independent CI workflow and static orchestration checks, no game changes.
See [CI/CD](../CI_CD.md) for synthetic-merge validation, selection, manual Tier 3,
Vercel byte smoke and rollback. GitHub Actions run 52136087426 passed static
checks, deterministic checks and software Chromium installation, then failed
8/29 browser checks. The browser gate remains red; see QA_REPORT for the exact
failures. Corrected the touch harness's missing Pause mapping; browser rerun
required. Branch-protection enforcement remains outstanding.

The permanent CI source also preserves #117 Sentry configuration and mandates
its standalone release/privacy fixture. Review-only #118 corrected the mobile
notification fixture, passed all six touch viewports, and has three focused
browser groups running; see exact QA evidence. Do not merge the review-only PR.

#118 narrow follow-up passed all 4 opening/prologue checks; #113 canonical label
and fixture correction merged separately at 586a4cf. Permanent CI source
preserves independent touch/prologue and notification fixture corrections and
all unresolved budget, Zenith desktop and live software-loop status. Do not
activate the required merge gate before the production-relevant failures are
resolved and a real successful validation is recorded.

Final coordinator handoff: source CI retains verified #118 fixture repairs,
mandatory Sentry configuration, and #120 SHA-pinned diagnostic evidence.
Strict heap, desktop budget, live loop and desktop Zenith acceptance remain red.
Parallel work frozen; preserve #114/#115 independently, close diagnostic PRs
only when evidence is durably retained. Root owns next verification and release.

### Permanent CI/CD checkpoint (pre-integration)

Local Node 24: CI path-selection fixture, static production-smoke positive /
negative / HTTP-error fixtures, and static ES module graph (183 parsed reachable
modules) passed. Both workflow YAML files parsed. With checkout main
`85293893d037008bab2ed2e92a9cf0f1f872c544`, live Vercel alias returned matching
SHA-256 bytes for index.html, js/main.js, assets/manifest.json and sw.js.
Hosted Actions run 52136087426 passed static setup, deterministic Tier 1
**56/56** in 89.311s, and Chromium installation on original CI candidate tree `02c2fd5c86d97874bbde6d17990411413da654cc`.
Browser Tier 2 completed **21/29**, eight repeated failures (no runner timeouts,
no baseline update; 32m38s; artifact 17988607014). Phone heap 326.2 MB
(limit 260), desktop 347.1–368.1 MB (limit 245); Stillwater exceeded draw ceilings
(227/210 phone, 245/225 desktop). The Chromium memory reading was constant across
scenes; diagnose precise memory accounting separately, without relaxing ceilings.
Live desktop/phone SwiftShader loops failed throughput and frame/real-input checks.
Opening-choice-torn failed to reach/interact with Marsh, then timed out on the
dialogue; metro received a correct lift prompt but did not move after E. These
remain unclassified, not waived. Prologue-phone and prologue-phone-wide completed
the main tutorial but failed final skip: touchbot drops Escape/KeyP rather than
dispatching the existing touch Menu; both keys now map to that button with a
passing DOM-fixture regression. Full browser retest not executed for this fix.
Main advanced to c0f8e825c81b59a38740a8f251100480ac460494; this exact candidate
must be validated separately. See [CI/CD](../CI_CD.md) for activation follow-up.

#### Follow-up hosted evidence

Review-only #112, run 52140790174: 60/60 Tier 1 (including Sentry configuration),
18/33 Tier 2, no baseline update. Repeated budget phone heap failure, desktop
budget and Zenith commerce timeouts, live software frame-loop failures,
opening-choice-torn failure, two touch-prologue skip failures, six mobile HUD
notification fixture failures and one flaky desktop onboarding Talk hint.
Metro passed (previous lift failure did not reproduce). The new mobile fixture
had mistaken the preceding legitimate mission-assigned banner for the routine
arrival; it now isolates the routine event and checks that routine radio/arrival
cannot replace an active important announcement, without weakening visibility
assertions.

Review-only #118, run 52147704430, exact candidate tree
`4d5b2b549930d61d927711284a33c7e9e2784d6f`, based on #117 main
`742894818f87bdb4978cd5361f2d61f67038a15d`: 59/59 hosted Tier 1 + local
standalone `node tests/sentry-config.cjs` passed on that exact tree, and all six
mobile notification browser viewport tests passed with unchanged baseline.
The missing Tier 1 Sentry registration is explicitly covered by a mandatory
standalone invocation in permanent validation; its host fixture requires
repository-root Vercel/tools files and never sends live telemetry. Other focused
browser group verdicts pending; neither diagnostic tree is a merge candidate.

#118 completion: focused software-browser results mobile notifications 6/6,
onboarding 3/3, showroom, metro and Zenith touch passed. Opening torn/signed
both walked to within 2 m of visible Marsh but fixture compared canonical
`Talk to Marsh` against rendered lowercase `E Talk to marsh`, and never pressed
E. #113 follow-up corrects the comparison and preserves mission/reward checks.
The two touch prologue tests again reached the final optional skip but did not
open Pause. Source fixture stops RAF; the next test now steps the early flight
HUD and uses a real Playwright touch on Menu, checking that Pause actually opens
before clicking Skip. These two corrections require focused browser retest.
Budget phone improved to observed 256.5–272.8 MB but still failed (260 limit;
Stillwater 227/210 draw count); desktop timeout and both live loop failures
remain unresolved. Zenith desktop reached several functioning merchants but
timed out at 170 s both times, not an assertion failure; touch completed its
full five-deck route and all merchant/return checks. Separate diagnostic tests
must distinguish software runner timing from runtime defects, without changing
limits. No release acceptance inferred from partial passes.

#118 narrow follow-up (run 52151430619, exact tree
`b8570942831641476a541ea9eda7e5530de3efcf`): four targeted browser jobs **4/4**
passed in 242.291s, torn/signed Marsh choice and phone/phone-wide complete
prologue. No baseline update, zero failures. #113 label/fixture correction was
merged separately as main `586a4cfa3680c26de3afdaebe13371c846f849da`; permanent
CI retains only verified prologue/mobile harness changes, not the source change.
Sentry fixture and static integrity also passed on every follow-up runner.
Budget diagnostic artifact 17993076778: phone 289.9 MB/260, Stillwater 227/210
draws, 304k triangles; dispatch breakdown identifies four rig shadow passes
(player, knuckle, sorrel, hessel) totaling 55 calls and matching color calls.
Budget remediation remains separate; no change to budget limit.
Zenith independent bounded timing diagnostic exited 124 at 300s after reaching
the Grand Concourse lift; previous checks showed real shop interactions,
five-deck lifts, skills, the isolated bench, flight simulator, and canonical
state unchanged. No assertion failure logged prior to timeout; timeout is still
a non-pass. This diagnosis does not replace the original 170s strict gate or
apply a timeout relaxation. Live throughput remains red. Diagnostics do not
authorize merging the review-only tree or enabling the mandatory branch gate.

#### Final release-coordinator handoff — 2026-12-27

#118 exact rig-shadow tree `94c79338f88ddfd3fb7b9e1fb5b52aa873d84fa9`,
run 52153478229 measured Stillwater **227 → 192 draws** (210 unchanged
ceiling), 310k triangles, 167 geometries, 24 textures, other phone renderer
metrics within ceiling. Phone failed strict heap 272.8 MB/260; desktop 170s timeout.
Exact rover/deep-retention and passive-sampling follow-up
`a9afdb3c17099e343f04d0e54bb43f556f221aaf`, head d54a7d2, run 52156856322,
artifact 17994318443: strict phone budget remains **FAIL** because
`performance.memory.usedJSHeapSize` returned the same 272.8 MB across all
69 scenes. Stillwater 192 draws. Separate CDP `Runtime.getHeapUsage` sampled
passively after each original metric (no forced GC) reported JS used
49.44–128.18 MiB, total 113.77–173.96 MiB, embedder 9.05–30.84 MiB and
backing storage 204.85–244.08 MiB. Habes orbit 128.18 MiB used fell naturally
to 49.82 MiB on Habes surface; final Spindle 71.90 MiB. These distinct API
measurements are diagnostic, not an acceptance substitute. Do not manufacture
a passing result by switching metrics or thresholds. #115 owns retention and
render optimization; desktop/physical hardware and live-loop gates remain red.

Review-only #120, hosted run 52157218549: baseline SHA
`68a2a3ffc5b656aaab8efb8567a5383cb388979a` tree
`9c5d8cb196e6de5e3ec078412b3a4c6fcaea91ff`, fixed SHA
`3ab57576e1f87483d2136b22e67667e165212f20` tree
`ee845b7448064c6088746743905473eb8b3fe831`. Both SHA-pinned software-render
diagnostic jobs succeeded. Crownwater raw stale-camera distance 5,497.93 m,
stable 3.59 m; both stable captures show intended floor/camera rendering.
Baseline reproduced two Halden notices offworld; corrected sample showed zero
offworld notices and preserved both Halden notices in their intended location.
Elyndra orbital approach, Habes skip/descent/landing controlled fixtures passed.
Fixed candidate also passed Habes desktop/touch and Elyndra desktop/phone
**4/4** in 89.607s, no baseline update. Artifacts 17995092803/17995051544.
This supports #114 scoped rendering/notice work, not artistic parity, actual
live player corruption or physical performance acceptance. Never merge either
diagnostic PR #118 or #120. Preserve independently owned #114/#115 source.

Freeze parallel development here; one release coordinator owns further
reconciliation. Main observed 586a4cfa3680c26de3afdaebe13371c846f849da.
Permanent #108 fixture/workflow changes exclude #113's already merged source
paths. Local four CI fixtures, static 191-module checker, changed test syntax
and unchanged baseline checks passed. No mandatory branch checks activated,
no CI gate green claim, no production deploy.
