# Market Rise Tariff freight handoff

Branch: `feat/market-rise-tariff-dispatch`

PR: [#684](https://github.com/zwend94/veyra-burning/pull/684)
State: implementation complete; local acceptance green; no merge or deployment

## Purpose

Make the existing Tariff House forecourt in Anchorage an actual freight-dispatch destination. This is the first non-Halden settlement reuse of the existing transient courier portal:

- ordinary entrance/exit at the Tariff House forecourt;
- one named Talin Rusk dispatcher;
- the existing `missions.offerCourier` quote and confirmation flow;
- existing courier pickup/delivery/payout, seed and save authority;
- no permanent shop, permanent room, new asset, new save field or new economy table.

This advances the connected-metro and local-civilization roadmap without touching Halden, vehicle, crowd or capital ownership work.

## Integrator ownership

Owned by this PR only:

- `js/metropolitan-plan.js`
- `js/shop-portal.js`
- `tests/shop-portal.mjs`
- `tests/market-rise-dispatch.cjs`
- `tests/suite.cjs`
- `tools/ci-plan.cjs`
- the canonical handoff/status entries added by this package

Do not move or recreate:

- Halden/ODessa crowd or workshop work;
- Halden vehicle berths or transport promotion;
- Elyndra pad variants;
- prologue/Wayfarer/capital practice branches;
- `feature/perf-187-memory-reconcile`;
- any review-only, audit or diagnostic branch.

Before integrating, the release coordinator should inspect open PR ownership for `metropolitan-plan.js`, `shop-portal.js`, `tests/suite.cjs` and `tools/ci-plan.cjs`. The existing file ownership and exact diff are the source of truth.

## Implementation map

`js/metropolitan-plan.js` defines `METROPOLITAN_PORTALS`, including stable portal ID, place, keeper, exterior and interior-facing coordinates. `js/shop-portal.js` unions that registration with native Halden portals and routes `dispatch` sites through `initPellFreight`-style existing courier authority.

The room remains transient:

- it is built only on entry;
- it closes on exit;
- it owns no permanent shop or merchant ID;
- stale callbacks are guarded by live place/room/completion state;
- exiting restores the previous Anchorage `G.last`/`G.lastZone` recovery context;
- no new repeated reward, inventory payload or save table is introduced.

## Verification completed

Passing local commands:

```sh
node tests/shop-portal.mjs
node tests/metropolitan-fabric.mjs
node tests/suite.cjs --tier=1 node-shop-portal --json
node tests/market-rise-dispatch.cjs desktop
node tests/market-rise-dispatch.cjs phone
node tests/budget.cjs phone
node tests/budget.cjs desktop
node tests/ci-plan.cjs
node tools/check-doc-links.cjs main HEAD
git diff --check main..HEAD
```

Evidence summary:

- native portal and settlement lifecycle;
- ordinary desktop and landscape-touch entry, quote, exit and Continue;
- no page errors;
- touch stick used, no blocked input;
- phone Anchorage: 167 draws / 961k triangles / 189.8 MiB;
- desktop Anchorage: 193 draws / 1,367k triangles / 242.2 MiB;
- no resource ceiling or test assertion changed.

## Remaining acceptance

Not claimed:

- physical phone/tablet hardware;
- hardware-accelerated GPU/feature timing;
- full natural courier pickup/delivery playthrough on the public map;
- hosted exact-head CI;
- production or deployment readiness.

The package is ready to enter PR review. It should not be merged until the exact candidate passes applicable CI and ordinary-input/browser evidence required by the repository's risk policy.

## Next executable action

At exact PR head:

1. run `node tools/ci-plan.cjs main HEAD`;
2. run the selected deterministic and browser jobs, especially `node-shop-portal`, `shop-portal-*`, `market-rise-dispatch-*`, `budget-*` and metropolitan city regressions;
3. inspect the PR diff for shared `shop-portal.js`, `suite.cjs` and `ci-plan.cjs` conflicts;
4. preserve the software/device distinction in `QA_REPORT.md`;
5. do not merge or deploy.
