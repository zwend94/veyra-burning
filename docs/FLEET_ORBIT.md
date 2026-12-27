# Fleet and orbital foundations (Milestone 8)

Status: partial foundation merged via PR #57, deployed but not fully browser-accepted. This is not a playable new faction fleet, a new orbital environment, or browser acceptance. Follow the [master sequence](../ROADMAP.md#master-development-sequence), [ground survey](GROUND_TRANSPORT.md) and [Milestone 8](LIVING_RPG.md#milestone-8-faction-fleet-vehicles-and-orbital-expansion). Keep the existing worlds, art and format 2 saves.

## Reuse audit

| Existing system | Shared extension | Remaining local/content work |
|---|---|---|
| `fleet.js`, `hangar.js` | One owned-hull roster, fittings, paint and shipyard purchase. Optional sale venue and faction/story policy; public ships remain independent. | No new hulls or faction-specific offers registered yet. |
| `garage.js`, `khrover.js` | Reuse the shared `vehicle-state.js` roster and planetary ground ownership, not a second inventory. | Ground dealership catalogue and approved connected route still gated. |
| `space.js`, `capitals.js`, docking | Existing registered orbit builds its facilities; shared `makeDockPlace` and `chartFacility` transform model-provided local dock data. Orbital assets are resolved through orbit-scoped providers. | Existing Veyra-specific facility construction, story state and traffic remain content. Kharuun still shares the existing orbit; no dedicated scene added. |
| `orbittraffic.js`, `main.js`, `player.js` | Orbit registration owns load/unload/refresh, ambient update, presentation, chart and dock policy; shared transition validates registered source/destination. | Distinct civilian orbital content and its resource lifecycle need a playable slice with actual browser measurements. |

## Interfaces

- `registerOrbit` may provide `capitals()`, `landmarks()` and `dockPolicy(place, state)`. Asset IDs resolve within the active orbit first, or across other orbits only if unique. `makeDockPlace(zone,id,model,definition,options)` and `chartFacility` use the authored model, not duplicate geometry. Content supplies facility access and presentation choices. Existing Veyra story restrictions are its own policy.
- A hull with `sale: {facilities: ['zone/place'], access: {faction, minRank, minStanding, minStory}}` can be listed at selected facilities. Fields are optional; public offers use existing prices. `shipOffer` and `buyHull` share the same checks, existing ownership and fitting records; a denied or repeated purchase does not charge credits.
- `planetTransit(from, planet, direction)` resolves only a registered surface and its connected orbit; shared crossing retains vessel identity and does not permit unrelated destinations. Format 2 remains unchanged in version; optional `lastZone` scopes the saved recovery destination, with legacy globally unique `last` IDs still readable. A missing scoped facility cannot redirect recovery into a different orbit.
- Future local state belongs to its planet/orbit content, never an unscoped new global flag. Do not duplicate ship ownership when a faction or planet offers a ship.

## Next gated slice

At step 6, after accepted Phase I and cinematic prologue, once Living RPG and architecture browser acceptance, the applicable full suite baseline, budget gate and Connected World requirements are met, choose one existing public/Kindling facility for a representative faction-linked offer using existing assets first. Verify eligibility/denial and independent access, ownership, fittings, travel, docking, existing local activities and rewards, progression, reload/return and repeated purchase denial. The new facility/hull catalogue and additional orbital scenes follow only after that slice passes. Do not open a new corridor or add production geometry from this document.

Current deterministic coverage: `node tests/orbit-facilities.mjs`, `node tests/fleet.mjs`, `node tests/universe.mjs`, save and ground lifecycle tests. They exercise real station dock geometry, disposable distinct registrations, scoped IDs, access decisions and exact single-charge purchase, not browser flight or a new playable faction prototype.

Browser-capable checkout: run `node tests/planet-travel.cjs`, `node tests/orbitrespawn.cjs`, `node tests/orbital.cjs`, `node tests/hangar.cjs`, `node tests/saves.cjs` and `node tests/primary-fire.cjs`; also verify the remaining [handoff acceptance paths](../HANDOFF.md#open-verification-and-historical-records). Check the live hardware budgets without changing ceilings or accepting a failed baseline. No merge or production deployment.
