# Metropolitan fidelity handoff (pull request #452)

For the next agent or person. Written 2026-12-30 02:52 UTC. You should be able to continue from this file, the branch and the working files in [`wip/metropolitan-fidelity-2026-12-30/`](../../wip/metropolitan-fidelity-2026-12-30/README.md) without any chat history. Statements are marked where they were not verified.

## 2027-01-01 functional continuation

Independent candidate `feat/market-rise-tariff-dispatch` implements the first item formerly listed under “Ideas not started”: one real service at Market Rise. The Tariff House forecourt now offers its own transient courier-dispatch office and the established mission/save lifecycle. It does not make the parked haulers drivable, touch Halden transport/crowd work, add a merchant, or add persistent geometry. The portal metadata is reusable by other settlements; the current slice activates only Tariff House.

Native, ordinary desktop and landscape-touch routes passed, as did unchanged phone and desktop city budgets. Exact commands and limits are in [QA](../../QA_REPORT.md#market-rise-tariff-freight--focused-candidate-2027-01-01). Hardware and the full natural courier journey remain separate.

## 1. State at a glance

| Item | Value |
|---|---|
| Branch / PR | `feature/veyra-metropolitan-fidelity`, draft #452 |
| Main it contains | `59bd33c` (includes the lifecycle architecture #466 and gameplay depth #468) |
| Combined candidate | #471 (another session) = this branch + Forge detail #469 + main. At its head `ffa22d2` all runtime files match this branch except one reworded comment in `js/metropolitan-fabric.js` |
| Superseded by others | #424 by #466, #425 by #468, #451 by #469 |
| Known conflict | #455 (characters) conflicts with `js/asset-library.js` and `tests/suite.cjs`; it conflicts with main in the same files. `HANDOFF.md` and `QA_REPORT.md` can conflict with any open branch: keep both entries |
| Merge / deploy | **Not authorised here.** The owner asked for a draft and said not to merge, deploy or activate expansion worlds |
| Save format, IDs, missions, pads | Unchanged |

## 2. What the owner asked for

Make Veyra's existing districts a dense, connected, believable sci-fi capital, with changes a player can see. Finish one slice before expanding, cover arrival to exploration to a destination, use approved assets first, do not rewrite shared systems, do not weaken budgets, and do not call software rendering hardware acceptance. Later instructions: where work overlaps, main and other pull requests win; reuse their visuals.

Chosen slice: Anchorage (port, deck y 30) to the Glass Market (deck y 60), because it is the arrival point, joins two districts, and was the emptiest stretch.

## 3. What was built

World axes: +x east, +z south, y up, metres. City cells are 320 m. Anchorage is centred at (-1120, 30, -1120), the Glass Market at (-1120, 60, -1440).

| Piece | Where | Notes |
|---|---|---|
| Understory | Under Anchorage, Glass Market, Collegium and the four Dominion Quarter districts, down to y -900 | Lit blocks, ledges, lower dwellings, awnings. Boxes carry `noland: true` so a ledge never counts as arriving at the district above |
| Market Rise | Road legs (-1145,30,-1225) → (-1145,30,-1252) → (-1008,45,-1252) → (-1008,52,-1308) → (-1095,60,-1308) → (-1095,60,-1335) | Centre line, carriageway and grades are the surveyed originals. Adds a 3 m pavement on the upper street and outside of the turn, eight houses, lanterns, gates, planted banks |
| Tariff House | x -1240..-1158, z -1317..-1246 | Landmark with a balance on its face. Forecourt closes the drop at the port's edge |
| Underrise arcade | x -1086..-1036, front z -1240.5, y 30 | 15 shop bays facing the port |
| Arrivals Walk | centre x -1114.5, z -1188..-1024 | Roofed walk in four bays, open where the port's crowd crosses |
| Gate square | around (-1145, 30, -1222) | Cab rank, shelter, trees, lamps set in the deck |

No new shop can be entered and the parked craft do not drive. No door is drawn where there is no room.

## 4. Code map

- **`js/metropolitan-plan.js`** is pure data: heights, boxes, signs, trees, crowd nodes and collision. Exports `RISE`, `UNDER`, `ARCADE`, `ARRIVALS`, `RISE_WALKS`, `BALANCE`, `fabricBoxes`, `fabricNear`. Change layout here. Pavement heights are measured on the real deck with `roadHeight`, not computed by hand.
  - `put()` adds a drawn piece (`solid: true` also collides); `walls` collides without drawing; `props` places a library model; `show()` adds the plain stand-in for the **last pushed prop**, so call it straight after `props.push`.
- **`js/metropolitan-fabric.js`** draws and streams. `updateFabric(eye, quality)` and `releaseFabric()` are called by `js/surface-network.js`.
  - City blocks are rows pushed once into `standing` (`js/city.js`) and drawn by the skyline's own instanced meshes: no extra draw calls.
  - Street: two merged halves plus a sign atlas, built within 520 m (330 m on Low). A vertex with colour alpha 0 is a lamp (`painted()` patches the lit shader).
  - `askModels()` loads ten models within 310 m on Medium and above, merges them by material name into three meshes, holds only the leases whose materials are drawn, and gives the rest back. High uses the `-medium` files for the whole set on purpose. A failed model keeps its own stand-in and is asked for again up to three times, 20 s apart.
  - `joinCrowds()` adds walk nodes to the two districts once. `paceCrowds()` sets `pl.full`.
- **`js/city.js`**: `standing` and `cityDrawn()` exports, and the placement loop turned into a local `place()`.
- **`js/crowd.js`**: one condition, `!pl.full?.has(i)`, in the recycle filter.
- **`js/connected-worlds-plan.js`**: `RISE_PAVEMENT`, `boulevardFronted`; **`js/surface-network.js`**: hooks, and open rails where houses front the road.

## 5. Decisions, and why

1. **Pavement grows along each row's own line.** Widening it any other way moved centre-line heights and broke `tests/surface-play.mjs`.
2. **City blocks joined the skyline's instances.** As separate meshes they pushed Halden to 227 of 225 draws on desktop, and Halden and the Glass Market over 210 on phone.
3. **Seven, then ten, models merged into three draws** for the same reason.
4. **The port's railing in front of the arcade stays.** `tests/surface-play.mjs` fixes the number of approved rail openings at 19; a new one needs the owner's approval.
5. **Berth numbers were left off the signs.** The game numbers pads in a different order from the ticks painted on the deck.
6. **Civilians from the asset kit were not placed.** Figures belong to the character work.
7. **`js/asset-utilization.json` is main's copy here.** The Markdown ledger `docs/ASSET_UTILIZATION.md` is right. Regenerate with `node tools/update-asset-utilization.mjs` after the Forge work lands; #471 reports doing so.

## 6. Evidence

All rendering was software WebGL in headless Chromium on a local copy. **No phone, tablet, real graphics card, frame rate, or full natural playthrough.** The owner's private game page was not used.

- **Node tests**, passed on `59bd33c` merged with this branch: metropolitan-fabric, metro, surface-play, surface-network, surface-overlaps, connected-worlds, civilian-depth, asset-library, asset-places, asset-index, deeds, territory, zone-session, world-lifecycle, mapdata, road. City-cache and concord-rows passed one merge earlier, on `a4aa178`.
- **GitHub checks** passed on `713206c`. Look up later commits.
- **Desktop budget**, full pass on #471's `ffa22d2`: no row over its limit. Draws, limit 225: Halden 218, Glass Market 201, Anchorage 202, Lantern Pier 223, Collegium 145, Legation 201.
- **Phone budget**, full pass on this branch + #469 at main `a4aa178`: no row over. Draws, limit 210: Halden 200, Glass Market 198, Anchorage 184, Lantern Pier 199. Main at `a4aa178` also had no row over.
- **Still running when this was written:** desktop on main `59bd33c`, then phone on `ffa22d2` and on main. Results go in the pull request description.
- **Leaving and returning**, `tests/veyra-reentry.cjs` at main `a4aa178`: desktop passed (street and models go and come back, quality switches both ways, a craft 3 m each way clears the street, no page errors). The phone run on `713206c`'s code survived three returns; its low-flight line failed because of a bug in the test (it counted an empty array), since fixed. The fixed phone run is pending.
- **Reviews:** two, each by a subagent, not by a person. Findings that affect play were fixed.
- **Pictures:** `docs/asset-fidelity/metropolitan/`, matched cameras from `tests/veyra-gfx.cjs`. "Before" is main `975fbba`.

## 7. Open problems and limits

- **Memory on High.** Going between orbit and the city several times makes the software browser run out of memory: on the second return with this work, the third on main `41386da` (before #466). Counting the first arrival, that is the third and fourth visit. Cause not found, and not retested since #466. Start with `scripts/probes/zz-cycle.cjs`.
- **Crowd limit is soft.** `paceCrowds` only stops people being *placed* on the rise once 26 of a district are there. 59 to 64 were seen at once. A hard cap was not built.
- **Safety edge.** The planted corners at both ends of the lower pavement are deliberate and asserted. The Glass Market landing pad's own side is open, as before.
- **Not checked by the second review:** mission and encounter scripts crossing the new solids, and the Zenith lift spot chosen at run time. The first review checked mission places against the earlier solids only.
- **Forge shelter detail.** #469 adds `transit-stop-medium`; `detailOf()` uses it on High without a code change.

## 8. How to run it

```sh
node tests/metropolitan-fabric.mjs                 # about 5 s, no browser
export VB_CHROMIUM_EXECUTABLE=/path/to/chromium    # any Chromium; Playwright must be on NODE_PATH
VB_Q=1 node tests/veyra-gfx.cjs mytag 0 "^rise-"   # pictures into tests/shots/, filter by view name
node tests/veyra-reentry.cjs            # desktop; add "phone" for Low
node tests/budget.cjs desktop           # then phone
```

Run one browser at a time and nothing heavy beside it. A page can pass 6 GB, and a second one gets killed: "Target crashed" here meant out of memory each time it was traced.

## 9. Next steps, in order

1. Read the pull request description for the budget results that were pending, and rerun any that are missing.
2. Let #471 or #452 carry the work, not both. Keep `js/metropolitan-*.js` whole when resolving conflicts.
3. Play it on a real phone and desktop: land at the Anchorage, walk to the market, drive back, fly low along the street, go to orbit and return.
4. Get the owner's word before any merge or deploy.
5. Remaining ideas: the Tether gap (PT010), the Glass Market's own street level, a hard crowd cap, and making an arcade shop a real merchant. Tariff House now has a real freight-dispatch service.
