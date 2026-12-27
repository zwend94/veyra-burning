# QA — current evidence and release gates

Snapshot 2026-12-27 21:04 UTC. Only observed results count. [Historical QA](docs/archive/QA_REPORT_2026-12-27_pre-consolidation.md) preserves prior reports, failed attempts, commands, exact SHAs and thresholds. [Handoff](HANDOFF.md) describes current branch status; [workflow](AGENT_WORKFLOW.md#testing-tiers) defines tests. Documentation-only changes do not constitute gameplay testing.

## Current evidence

| Scope | Evidence | Disposition |
|---|---|---|
| Previous merged release #102/#106/#105/#109/#103/#104/#107 | Exact tested tree `91667f55e3546d9491ea47fac5fa2d570d89d344`, 59/59 Tier 1, 10 focused tests; Kharuun six regions/Acts IV–V, 107 assets, Zenith 91 lease/release events, twenty directed travel routes, Format-2 state. | Passed that tree, not current unmerged candidate or rendered acceptance. |
| #98–101 corrected combined release | 58/58 clean, exact tree `225746745fd8281c4c7f4414cfcca83b5980a692`; nine focused, three direct Chandra tests. Previous failed/retry run retained in archive. | Integrated. |
| Core #95/#96/#94/#91, then #78 | #97 reference 55/55; #78 candidate 56/56. | Integrated via source PRs, not #97. |
| Combined #108/#111/#114/#115 prior exact runtime | [52167460738](https://github.com/zwend94/veyra-burning/actions/runs/52167460738), tree `03dd7603c8ad8c8d3ef3a56df9019f86bd6f7dd5`: 59/59 Tier 1, 195 syntax modules, four static CI fixtures/Sentry; both 69-scene strict resource budgets, desktop 214.6 MB (<245), phone 227.9 MB (<260), no page errors. | Passed software resource tests, before final emergency governor/fence change; not live or physical pass. |
| Zenith and Footings | [52163203963](https://github.com/zwend94/veyra-burning/actions/runs/52163203963) direct Zenith desktop 80/80, all decks/shops/departure (suite wall timeout not a suite pass); [52165215934](https://github.com/zwend94/veyra-burning/actions/runs/52165215934) stronger actual-input Footings wave/pickup/return completed. | Positive scoped software-browser evidence; mobile natural traversal and hardware remain. |
| #114 planetary visual review | #119 8/8 software; #120 4/4 follow-up Halden/Court offworld leakage fixed in candidate; no persistent black stable frame reproduced. | Actual rendered software evidence; not proof of complete planetary parity or owner's reported corruption eliminated. |
| GPT development Site main | 20:55 UTC exact `586a4cf`, fresh status, 4/4 critical resources HTTP 200. Owner reported smooth gameplay at 20:57 UTC. | Positive owner-reported manual evidence on main, not a measured FPS or candidate test. |
| Sentry development | Exact `fc91fbf` controlled browser event `6963f0a6d021420f8fb2ca434a74fc5a`, [issue](https://zmw-te.sentry.io/issues/VEYRA-BURNING-1), privacy/bounded configuration reviewed. | Dev receipt confirmed; Production activation and deployed release event unverified. |
| Production deployment | Last verified READY `57ea0f49fce08025960f2270c478bc1410d9b3cf`, deployment `dpl_3JYVGJDGzZtK3k5JrxzbjUvd5HAW`. | Main `586a4cf` differs; provider daily quota blocked. |

## Current release blockers

- [52169043154](https://github.com/zwend94/veyra-burning/actions/runs/52169043154) tested exact combined review runtime `3f3fed9` / tree `d4a289199a94ff4d11198e8746be4f9e7b0564ed`. Original live phone **FAIL** 1.3 FPS, movement 0.30 m/1.5 s; desktop **FAIL** 0.6 FPS, movement 0.21 m/1.5 s. Readback/pause/resume failures; zero page errors. This is an actual failed mandatory test, not a waiver due merely to missing infrastructure.
- [52169920479](https://github.com/zwend94/veyra-burning/actions/runs/52169920479) diagnostic on review-only #123: SwiftShader median simulation 0.6/1.3 ms (phone/desktop); warmed complete frame 452/4,229 ms. GPU fence completion dominates, shadows and resolution contribute; no GLB requests in sampled scene, no forced GC, not a full-world profile. See [#123 evidence](https://github.com/zwend94/veyra-burning/pull/123).
- [52170445463](https://github.com/zwend94/veyra-burning/actions/runs/52170445463) exact targeted shader comparison `47105be8`: five views each at phone and desktop matched all 20,520,000 RGB channels; phone timing 5–9% better, desktop inconclusive; zero page errors. No natural live rerun of that diagnostic-only branch. Transfer only verified patch, never directly merge evidence branch.
- Owner manual defects: Kharuun immersive open-world arrival/landing and duplicate two-enemy HUD indicators under scoped investigation. Do not claim resolved until exact branch tested.
- Production quota 402 `api-deployments-free-per-day`, reported Retry-After 86400; do not bypass and do not count a Git merge as deployment. Sentry staged, but actual Production receipt remains blocked until a successful normal deployment.

## Acceptance still required

Use [browser protocol](docs/BROWSER_VERIFICATION.md). Verify exact candidate SHA, ordinary inputs, five worlds/20 routes, docking/descent/land/disembark, Zenith decks and commerce, saves and recovery, progression/cinematic skip, mobile and desktop controls. Run unchanged `VB_HARDWARE=1 node tests/live.cjs phone` and desktop; `VB_HARDWARE=1 node tests/budget.cjs phone` and desktop on verified real GPU; actual iPhone/iPad separate. Tier 3 gates and baseline protections unchanged. Prior owner exception for unavailable browser/hardware does not waive actual failures; evidence must be classified accurately. Preserve actual logs/screenshots with the exact tested tree. See [historical QA](docs/archive/QA_REPORT_2026-12-27_pre-consolidation.md) for every pre-consolidation measurement and failed attempt.
