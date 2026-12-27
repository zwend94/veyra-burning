# Cast & Models and Connected Worlds exhibitions

The canonical district is **Halden Terrace**: `js/districts.js` uses this name, while the legacy mini-course calls it Halden Village. No new district or replacement name is introduced.

## First playable checkpoint
- The existing Cast & Models workbench remains one library. The manifest is the authority: all registered GLBs are indexed by semantic category/subtype, with current asset provenance and utilization annotations, including newly registered entries not yet documented. The selected model alone is leased; rotate by drag, zoom by touch buttons or wheel, and cycle through matching models. Existing curated rooms remain walkthroughs, not source-based tabs.
- The first gallery uses the existing northwest Halden park around (112, 0, 112). Eight compact walk-around exhibits occupy surveyed clear positions between original planted areas. Two additional displays stand beside the existing Concord Road approach at (96, 0, 48) and (96, 0, 64). These do not change the road, park, missions, NPCs, transport, save place IDs or geometry in other districts.
- All exhibits open the same category viewer via existing interaction handles. Hush material remains gated in the living world; the title workbench is a development/catalogue view. The original gallery route and main menu are preserved.
- Shared `placeAssets` leases are displayed at exhibit scale, released outside radius and suspended on city exit. One low-cost architectural kit, not an additional geometry engine.
- The actual master metropolitan redesign and wider interdistrict exhibition network remain pending; choose additional spaces only after surveying actual production geometry and reconciling the masterplan. This checkpoint is an open-air pavilion, not a claim of all-pathway completion.

## Verification
`node tests/asset-index.mjs` covers all registered GLBs + simulated future entry, categories and metadata. `node tests/public-exhibitions.mjs` checks every authored plot against actual Halden collision and NPC/nav definitions, unchanged road clearance and manifest IDs. Ordinary desktop/mobile approach, browse, rotation/zoom, actual asset rental/eviction and screenshots must pass on an isolated rendered candidate. Do not merge or conflate workbench evidence with final live-world visual acceptance.

The runtime location projection is generated with `node tools/update-asset-utilization.mjs`; keep `docs/ASSET_UTILIZATION.md` authoritative. New manifest entries are still browsable before the projection is regenerated, explicitly labeled as placement not recorded. Test commands: `node tests/public-exhibition-browser.cjs desktop` and `node tests/public-exhibition-browser.cjs phone`. The mobile route pilot uses simulated keyboard movement to approach the site, then native touch for the interaction and viewer; additional continuous native-touch walking and physical hardware acceptance are outstanding.
