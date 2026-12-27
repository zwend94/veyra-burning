# Six Minutes Fast

Optional Glassway Terrace encounter on Veyra. The [Glass Market clock](lore/VEYRA.md) runs six minutes fast. Two shifts arrive for the last tray of buns.

On foot, follow **Six Minutes Fast** on the map to the striped hatch beside Glassway provisions. Answer the bell, cross the boulevard and climb the east terrace from its south end. The single lamp calls the Anchorage shift. The double lamp calls the porters. Both can be inspected before accepting. The first call commits the tray. Return to the cook to see what the crew left.

[Glassway](../js/glassway-neighborhood.js) owns the map point, streaming and shared geometry. [The encounter](../js/glassway-supper.js) reads one optional format-2 flag, `glasswaySupper`. Only `ready`, `docks` and `market` are recognized. Other values behave as unstarted. The encounter uses the existing interaction, radio and save APIs. It grants no inventory, money or progression. The location-specific choice falls under Zenith’s existing [external exploration and dialogue coverage](../js/zenith-hub.js). It requires the physical kitchen and terrace.

[Surface play](../tests/surface-play.mjs) exercises both calls with real movement, save storage logic and geometry, using stand-ins for the handle registry and radio. [Glassway walk](../tests/glassway-walk.cjs) stages the crossroads, then uses keyboard input for shopping, the hatch, the porters and the return. Rendered readability, phone controls and hardware performance remain unverified. This is a local interaction with authored radio replies and physical props. It does not add a simulated crowd.

## Checkpoint verification (2026-12-27)

Base: `586a4cfa3680c26de3afdaebe13371c846f849da`. Two independent deterministic runs passed: focused surface/save suite (3/3), followed by `VB_JOBS=1 node tests/suite.cjs --tier=1 node-surface-play node-surface-network node-mapdata node-saves --json` (5/5 in 19.975s; exit 0). Actual surface fixture: 2 meshes, 2,072 initial triangles (previously 2,460; unchanged <2,500 limit), 23 original collision boxes, 279 drive frames. Both choice states, saved and restored lights, stale actions, path clearance, migration and cleanup exercised.

The local Playwright Chromium executable and system Chromium payload are absent, so the extended browser fixture is syntax-checked only. Run it on the reconciled release candidate using ordinary input, capture the initial/selected-lamp/hatch views, verify phone touch and unchanged full-scene budgets before declaring acceptance. This is the initial bounded experience, not completion of the broader creative milestone. The feature branch is isolated from pending release work; no main merge or production activation is authorized.
