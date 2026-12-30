# Existing surface district network (PR #58)

#58 is merged. #78 extends the existing ground network with the Concord Road connection to Halden and connected walkable Dominion districts; this does not convert the original Footings proposal into an implemented corridor. See [Metropolis](METROPOLIS.md).


Status: owner-approved and mounted and deployed via merged PR #58; deterministic traversal verified; browser/hardware release acceptance remains open. Owner redirected Connected World on 2026-12-26 to connect existing districts before underground expansion. The six links form a minimal connected tree across the seven requested districts. Survey the actual seeded geometry and existing district boxes; do not remove towers. The original Footings amendment and alignment remain preserved in [GROUND_TRANSPORT.md](GROUND_TRANSPORT.md).

## Recommended network and approval package

| Link | Length | Maximum grade | Gate |
|---|---:|---:|---|
| Halden Terrace → Orrery Collegium | 1,901 m | 7.50% | 2 railing opening(s) |
| Orrery Collegium → Anchorage | 870 m | 14.06% | 2 railing opening(s) |
| Orrery Collegium → Canopy Gardens | 1,311 m | 14.58% | 2 railing opening(s) |
| Anchorage → Glass Market | 1,980 m | 1.88% | 2 railing opening(s) |
| Glass Market → Lantern Pier | 1,634 m | 7.03% | 1 railing opening(s) |
| Lantern Pier → Quiet Ward | 1,926 m | 0.00% | 1 railing opening(s) |

All links have a proposed 12 m width and 4 m swept headroom. A 1 m section clearance pass also covers 0.5 m deck thickness. No overlap with any streamed tower/bridge or non-endpoint district box. The deck joins reuse existing floor at each end rather than overlap it. The original shared Pier approach crossed a live landing pad; the mounted network instead joins Glass–Ward at the gridline and uses a narrow pedestrian spur beside the pad. This preserves flight, requires no extra railing cut and retains the six logical connections. Six nominal lengths total 9.62 km (9.57 km excluding that shared straight approach). Grades of 14–15% require real vehicle checks before release; if they are not comfortable use slower local transport or a lift connection instead of raising a grade limit.

### Ten local railing cuts

Preserve all rail outside each 14 m opening, all local props/pads/NPCs, and all existing lifts. The exact boxes and centreline waypoints live in js/surface-road-plan.js. These are low railings, not building walls.

| Place | Cut location | Opening extent |
|---|---|---|
| Halden Terrace | z 279.80, y 0 | x 178–192 |
| Orrery Collegium | x 1320.20, y 120 | z 1009–1023 |
| Orrery Collegium | x 1559.80, y 120 | z 1009–1023 |
| Anchorage | x 2280.30, y 30 | z 889–903 |
| Orrery Collegium | x 1320.20, y 120 | z 1217–1231 |
| Canopy Gardens | z 2280.20, y 260 | x 1088–1102 |
| Anchorage | z 680.30, y 30 | x 2368–2382 |
| Glass Market | z -680.20, y 60 | x 1778–1792 |
| Glass Market | x 1879.80, y 60 | z -883–-869 |
| Quiet Ward | x 2519.80, y 150 | z -2303–-2289 |

**Owner decision (2026-12-26 17:44 Central): approved all six links and ten local railing openings. Recommended first construction: Collegium–Anchorage (870 m, shortest), then Halden–Collegium to extend the reachable network. Finish Pier/Glass/Ward and Canopy after a playable bridge passes clearance and hardware budgets. Add rails along bridge sides, use the shared road terrain/controller and safe pedestrian paths, and keep the existing flight and taxi pathways. Do not expand beyond this approved network. Decisions on the old Footings portals are deferred.

## Independent playable prototype

Anchorage has a marked existing 185 m service lane and claimable ground-only runabout on the actual deck. No rail cuts or new suspended structure. Includes map endpoints, parking/recall, shared format-2 ground ownership and disposal when away. The deterministic actual-deck fixture passes; browser and hardware acceptance remain open (see HANDOFF).

## Verification

node tests/surface-network.mjs reconstructs the existing district geometry and seeded tower boxes, finds the six clearance candidates, compares against the frozen proposal, and tests all ten precise copied railing cuts and 1 m swept envelopes including deck thickness. Zero tower collisions, no remaining road-headroom collision, no non-endpoint deck overlap; no geometry in the game changed. Additional `node tests/surface-play.mjs` builds all ten scoped rails and actual deck colliders. All five through-road paths traversed both directions with the real ground controller (the Glass–Ward through-road serves two logical links); all five walked end-to-end; the Pier junction and 2 m pedestrian spur walked clear of the landing ring. Existing Collegium, Anchorage and Glass street portals connect via a pad-aware grid path. Exact ray, sphere, underside and slope contact tests pass in `node tests/bridge.mjs`. Browser, visual fidelity and hardware budget acceptance remain outstanding.

The step 3 approved alignment is the historical road baseline. The 2026-12-27 owner amendment authorizes Phase I neighborhood development and justified relocation with survey, stable mission/navigation/save and collision verification; Footings proposals remain unapproved. See [Phase I](URBAN_DENSIFICATION.md).

Compact layout, Anchorage to Glass Market: the boulevard deck widens by a 3 m pavement on the south side of the upper street and the outside of the turn, and its rail is left open where houses front it. The centre line, grades and district openings are unchanged. See [Market Rise](URBAN_DENSIFICATION.md#third-playable-checkpoint-market-rise-and-the-understory-anchorage-to-glass-market-compact-layout).
