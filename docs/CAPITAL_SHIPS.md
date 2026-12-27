# Capital ships — authoritative expansion
Owner-approved 2026-12-27, start main `e2c1df7`. This is a parallel expansion of master step 6, not a change to release order. Source data: [capital catalogue](../js/capital-catalog.js). Design profiles, makers, and deck arrangements are provisional original commercial variants; no new faction allegiances, political claims or Hush revelations.

## Audit and continuity
- Existing NPC craft are independent: Iron Meridian, Vigil, Censure, Long Patience, Cinder Dock, Old Sorrow, Dry Measure, Red Lintel and other registered orbital destinations remain as authored. Preserve their missions and docking access. The Measured Horizon is Valech's story ship, not an owner-available duplicate.
- `capitals.js` contains authored procedural exterior and dock geometry, including real walkable hangars, corridors and rooms; `space.js` and registered planetary orbits create their geometry and collision providers. `orbit-facilities.js` derives translated places and chart approaches. Reuse these; do not attach capital hulls to small-ship `VEH` surface-pad physics.
- `fleet.js`/hangar and `vehicle-state.js` are the existing small-craft purchase/ownership/fitting path. Capital vessels act as persistent orbital facilities with separately validated optional Format-2 records; they must not replace or remove the player's small ship. Commerce uses fictional credits, with atomic debit and duplicate purchase rejection.
- The asset registry includes the original `measured-horizon-capital` GLB for story use; it must not be relabeled as fifteen ownable designs. Existing procedural builders, approved cockpit/console/prop assets and bounded registry leases are the foundation. New geometry must be original, useful in gameplay, and comply with existing asset budgets. No paid generation.
- Prior master step 6 commitments include wider civilian/faction capital catalogue, mobile headquarters, resource sites, public and gated facilities, boarding/interiors, faction mission continuity, capital encounters, exploration, fleet/commerce/progression and independent access. These remain requirements; existing NPC content is not counted as new ownership.
- Zenith coverage: the capital purchase/ownership interface belongs at a public shipyard, including Zenith where feasible. The physical capital interior is a native orbital exception, never a second duplicate or a campaign-save-writing sandbox.

## Catalogue (design registry, not completed ships)
| Class | Models | Starting price |
|---|---|---:|
| Corvette | Sentinel, Wayfarer, Bastion | 150,000 cr |
| Frigate | Resolute, Pathfinder, Aegis | 350,000 cr |
| Cruiser | Horizon, Ascendant, Imperium | 750,000 cr |
| Carrier | Sanctuary, Ark, Citadel | 1,500,000 cr |
| Dreadnought | Colossus, Dominion, Eternity | 3,000,000 cr |

Each entry has a distinct intended silhouette, fictional handling profile, capacity, operating cost, maker, role and deck plan. The registry does not imply a real-time handling implementation, rendered model or playable interior. Only verified runtime entries may be sold.

## Delivery sequence and acceptance
1. A — Catalogue, continuity, asset audit/spec.
2. B — Shared purchase and optional state, validated docking/recovery; exactly one loaded capital facility at once. Separate active small-craft identity, condition, fittings and cargo; preserve normal interplanetary routes, continue and respawn.
3. C — Sentinel, Wayfarer, Bastion playable exteriors and usable rooms/hangar as the first vertical slice; only then expand catalogue sales. Ensure legal approaches and pedestrian routes. Test ordinary inputs, not just fixtures.
4. D–F — Frigates/cruisers, then carrier hangar management, then dreadnought endgame progression. Class-specific visual interiors and practical trade-offs; never merely recolor. Operating costs remain fictional and transparent; no offline penalties.
5. G — Crew recruitment and assignments, bridge/nav, personal quarters/customization, cargo, repairs, crew quarters, persistent relocation and recovery across all five registered orbits, faction/civilian fleet commitments and existing missions. Reuse shared records, chart and transition state; no duplicate engine.
6. H — Actual desktop/mobile/gamepad input, exterior/interior/hangar screenshots, save migration, resource lifecycle and unchanged thresholds (including physical hardware where required). Keep Vercel preview/quota status distinct from acceptance.

## Ledger
- Phase A: source registry and spec checkpoint, 15 designs.
- Phase B / first Phase C slice: Sentinel only. Cinder Dock and Zenith shipyard offer the 150,000 cr purchase and retain the ordinary active small craft, fittings, cargo and wear. Purchase mounts one private corvette at a reserved Veyra orbital approach; normal chart, dock computer, pad, walking, bridge and hangar interactions use the existing world. Format-2 optional capitalFleet records restore the berth before saved-place lookup; leaving Veyra orbit unmounts geometry/handles, returning remounts. No upkeep debits or capital propulsion yet; a fixed berth is not mobile headquarters.
- Source test `node tests/capital-fleet.mjs` passed purchase-once, unavailable/insufficient-credit rejection, actual generated geometry, walkable axial deck/clear approach, chart/dock authorization, exact scoped save round trip (including malformed active ID recovery), repeated mount and disposal. Geometry: 5 meshes and 3,310,544 unique attribute-buffer bytes, not measured whole-game heap or GPU acceptance. The existing shared position/normal buffer optimization from main `8e023bc` is preserved. Focused Tier 1 command `node tests/suite.cjs --tier=1 node-capital-fleet node-fleet node-hangar node-orbit node-saves node-universe --json` passed 9/9 on checkpoint `7582549`, tree `d386cdd`. Browser attempt `node tests/capital-fleet.cjs` stopped before page startup: Playwright's Chromium distribution and installed Chrome were unavailable, and /usr/bin/chromium references a missing executable. The GPT Site serves main, not this isolated draft. Full Tier 1 source suite `node tests/suite.cjs --tier=1 node --json` passed 60/60 (68.4 s) after malformed-state recovery, failed-mount transaction rollback and bridge-terminal geometry integration. A no-prefix syntax-only invocation also passed, but was not the full suite. The included manual fixture is not a registered Tier 2 gate until independently run; execute desktop and `node tests/capital-fleet.cjs phone` on an isolated candidate with supported Chromium. No rendered screenshots, natural-input result, physical-device budget or full class acceptance claimed.
- Remaining: natural input purchase/board/depart/reload evidence; Wayfarer and Bastion; all 12 larger designs; active vessel transfer and capital travel, alternate orbital locations, repairs and warehousing, operating costs, crew/interior expansion and every outstanding Phase D–H condition. Do not sell incomplete models.
