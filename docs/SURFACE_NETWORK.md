# Existing surface district network (PR #58)

Status: surveyed proposal, not mounted. Owner redirected Connected World on 2026-12-26 to connect existing districts before underground expansion. The six links form a minimal connected tree across the seven requested districts. Survey the actual seeded geometry and existing district boxes; do not remove towers. The original Footings amendment and alignment remain preserved in [GROUND_TRANSPORT.md](GROUND_TRANSPORT.md).

## Recommended network and approval package

| Link | Length | Maximum grade | Gate |
|---|---:|---:|---|
| Halden Terrace → Orrery Collegium | 1,901 m | 7.50% | 2 railing opening(s) |
| Orrery Collegium → Anchorage | 870 m | 14.06% | 2 railing opening(s) |
| Orrery Collegium → Canopy Gardens | 1,311 m | 14.58% | 2 railing opening(s) |
| Anchorage → Glass Market | 1,980 m | 1.88% | 2 railing opening(s) |
| Glass Market → Lantern Pier | 1,634 m | 7.03% | 1 railing opening(s) |
| Lantern Pier → Quiet Ward | 1,926 m | 0.00% | 1 railing opening(s) |

All links have a proposed 12 m width and 4 m swept headroom. A 1 m section clearance pass also covers 0.5 m deck thickness. No overlap with any streamed tower/bridge or non-endpoint district box. The deck joins reuse existing floor at each end rather than overlap it. The shared 55 m Pier approach must be built once, with a branching junction outside its deck. Six nominal lengths total 9.62 km (9.57 km excluding that shared straight approach). Grades of 14–15% require real vehicle checks before release; if they are not comfortable use slower local transport or a lift connection instead of raising a grade limit.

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

**Owner decision:** approve these ten railing openings and the six surveyed grid-gap links as a single package. Recommended first construction: Collegium–Anchorage (870 m, shortest), then Halden–Collegium to extend the reachable network. Finish Pier/Glass/Ward and Canopy after a playable bridge passes clearance and hardware budgets. Add rails along bridge sides, use the shared road terrain/controller and safe pedestrian paths, and keep the existing flight and taxi pathways. Do not mount unapproved corridor geometry. Decisions on the old Footings portals are deferred.

## Independent playable prototype

Anchorage has a marked existing 185 m service lane and claimable ground-only runabout on the actual deck. No rail cuts or new suspended structure. Includes map endpoints, parking/recall, shared format-2 ground ownership and disposal when away. The deterministic actual-deck fixture passes; browser and hardware acceptance remain open (see HANDOFF).

## Verification

node tests/surface-network.mjs reconstructs the existing district geometry and seeded tower boxes, finds the six clearance candidates, compares against the frozen proposal, and tests all ten precise copied railing cuts and 1 m swept envelopes including deck thickness. Zero tower collisions, no remaining road-headroom collision, no non-endpoint deck overlap; no geometry in the game changed. Static verification is not driving, collision contact with a finished bridge, visual fidelity, or budget acceptance.
