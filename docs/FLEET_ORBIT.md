# Fleet and orbital foundations (Milestone 8)

Status: first playable slice implemented on the independent fleet branch from `df426cf`; deterministic verification passed, desktop and real mobile input/budgets pending. Master step 6 follows the owner’s revised sequence (recorded on PR #59); parallel implementation does not clear earlier release gates. The Living RPG specification calls this internal Milestone 8. Keep the existing worlds, art and format 2 saves.

## What to play

- From Veyra orbit, choose **Kharuun** in the map and skip. The same ship arrives outside Kharuun’s atmospheric boundary in a separate orbit, with its own dust ring, tender, traffic and sites. Continue toward the planet to descend through the old Ashwater approach. From Kharuun orbit the chart also offers **Veyra**.
- Dock at **Dry Measure**. Step past the hangar doors toward the dispatch counter in the aft room. The port and Water Manifest dispatch are open to independent pilots. Fly to **Spent Water Canister**, clear the two interceptors and slow to 48 m/s or less within the recovery beacon. Use Act, return to the tender and turn it in for 850 cr, XP, Traders standing and the **Survey cradle** utility fitting. Fit it from the ordinary hangar; it adds four hold units and 18% lock range. Completing the dispatch also enables the local Heron rebate. Use **Talc Seam** and **Last Gauge** for independent ore and exploration rewards.
- On Long Patience, Kindling members can take **Loose Ledger** from its dispatch counter. The carrier and a wing pilot help clear the interceptors. Recover the canister and return for 1,150 cr, XP and Kindling standing. Eligible rank-2 members with standing 20 get the local Mule rebate; independent pilots retain the normal public offer and the accessible Outer Karrow Seam mining site.
- Chart position and destination heading use the existing skip drive and input controls. Docking, disembarking, repair access, paint, swapping ships and persistence use existing hangar/fleet systems.

## Reuse audit

| Existing system | Shared extension | Remaining local/content work |
|---|---|---|
| `fleet.js`, `hangar.js` | One owned-hull roster, fittings, paint and shipyard purchase. Optional sale venue and faction/story policy; public ships remain independent. | Local Kindling and Trader rebates on existing hulls; earned Survey cradle fitting. No new hull IDs. |
| `garage.js`, `khrover.js` | Reuse the shared `vehicle-state.js` roster and planetary ground ownership, not a second inventory. | Ground dealership catalogue and approved connected route still gated. |
| `space.js`, `capitals.js`, docking | Existing registered orbit builds its facilities; shared `makeDockPlace` and `chartFacility` transform model-provided local dock data. Orbital assets are resolved through orbit-scoped providers. | Original Dry Measure tender uses the shared model-derived hangar interior and persistent dock. Veyra story and stations remain unchanged. |
| `orbittraffic.js`, `main.js`, `player.js` | Orbit registration owns load/unload/refresh, ambient update, presentation, chart and dock policy; shared transition validates registered source/destination. | Distinct Kharuun space, lazy activity meshes and bay approach; real hardware/browser measurements pending. |

## Interfaces

- `registerOrbit` may provide `capitals()`, `landmarks()` and `dockPolicy(place, state)`. Asset IDs resolve within the active orbit first, or across other orbits only if unique. `makeDockPlace(zone,id,model,definition,options)` and `chartFacility` use the authored model, not duplicate geometry. Content supplies facility access and presentation choices. Existing Veyra story restrictions are its own policy.
- A hull with `sale: {facilities: ['zone/place'], access: {faction, minRank, minStanding, minStory}}` can be listed at selected facilities. Fields are optional; public offers use existing prices. `shipOffer` and `buyHull` share the same checks, existing ownership and fitting records; a denied or repeated purchase does not charge credits.
- `planetTransit(from, planet, direction)` resolves only a registered surface and its connected orbit; shared crossing retains vessel identity and does not permit unrelated destinations. Format 2 remains unchanged in version; optional `lastZone` scopes the saved recovery destination, with legacy globally unique `last` IDs still readable. A missing scoped facility cannot redirect recovery into a different orbit.
- Future local state belongs to its planet/orbit content, never an unscoped new global flag. Do not duplicate ship ownership when a faction or planet offers a ship.

## Acceptance and remaining scope

- Run `node tests/suite.cjs --tier=1 node-fleet node-hangar node-orbit node-saves node-universe node-kharuun-state node-mapdata --json`. The new expansion test checks real tender geometry, distinct descent/skip routes, scope-aware restore, gated/public areas, repeat recovery and payout, cargo limits and ship fitting. It is **not** a rendered playthrough.
- On a hardware browser run `VB_HARDWARE=1 node tests/suite.cjs --tier=2 planet-travel kharuun kharuun2 orbitrespawn orbital hangar saves primary-fire budget-phone budget-desktop --json` (no acceptance baseline updates). Verify normal input on phone and desktop for all paths above: both directions across orbits, three-pad dock approach and interior walk, battle, recovery, mining/survey, credit/module redemption once after reload, hangar purchase/switch/paint/fit and saved scoped place recovery. Repeat respawn and two round trips without duplicate wing, dock or prompts. Browser budgets now sample Dry Measure and Kharuun orbital approach under unchanged ceilings.
- More capital variants, hostile boarding interiors, player-owned capital ships, and a wider faction/region catalogue remain follow-on work. No release or dependent acceptance is claimed. Keep ordinary Playwright browser tests honest and preserve existing format 2 records.

## Integration notes for parallel PRs

`space` is still Veyra orbit. `surfaceFor('kharuun').orbit` returns the authored Kharuun orbit, distinct from `space`. Chart ID/name and normal travel path are unchanged, but the ship enters the destination orbit when the skip finishes and then descends by proximity. `destinationsFrom` stays local; `chartedPlanetsFrom` adds registered skip offers using `orbitJump`. `skipTo`'s optional sixth argument is a registered surface, never a raw target zone. Cinematic/campaign PRs should preserve these registration calls and use the registered orbit rather than hardcoded shared space. No changes to Act I, player controls, city geometry, or other worktrees. Save merge: preserve `cleanOrbitalOps` alongside independent optional flag cleaning.
