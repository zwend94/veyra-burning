# Ground transportation and the first Footings connection

Runabout bay selection uses the closest actual counter within its authored activation area, including elevation. This preserves Legation, Anchorage and both Drain Road claim/recall points when compact-city activation radii overlap.

For the current connected surface release, #58 and #78 are merged; #78 adds the 2,485 m Concord Road and four-district Dominion Quarter transit. The Footings survey below remains a separate deferred route design, not an implemented corridor. See [Metropolis](METROPOLIS.md) and [QA](../QA_REPORT.md).


This survey supports step 3 of the [master development sequence](../ROADMAP.md#master-development-sequence). The shared factory/controller now has a deterministic foundation merged via PR #57; the surveyed Footings corridor and browser acceptance remain outstanding. The existing Dustrunner and Footings lifts are the starting systems.

The first playable slice would connect the Footings to an entrance at the Undercroft perimeter. Keep the two existing lifts as pedestrian shortcuts. Put the road's turnaround and parking outside the pump tunnels so vehicles stay clear of their footpaths and the narrow culvert to Culvert Cross. A direct route to the Silt is the second candidate. Both connections fit existing travel on the Floor. The Hollow stays off the network.

| Candidate | Centre distance and climb | Procedural tower collision sample |
|---|---:|---|
| Footings to Undercroft | 716 m, +51 m | Four cells sampled, zero overlapping city boxes |
| Footings to Silt | 905 m, +49 m | Seven cells sampled, two overlapping city boxes in cell `(-3, 3)` |

The sample uses `city.js`'s seeded `chunk().boxes`, with a 6 m horizontal half-width and 4 m headroom checked at 1 m intervals on a line between deck centres. A second sample of built district boxes crosses 16 Footings and 12 Undercroft boxes on the first line, and 16 Footings and nine Silt boxes on the second. Both lines start inside the districts, so survey the wall openings, supports and deck clearance by the actual portals before fixing the alignment. The sample favours the Undercroft and gives a reason to try a bend around obstacles before proposing changes to tower bases. Compare the seeded layout outside any approved corridor.

## Detailed alignment

The owner approved Footings–Undercroft for detailed alignment. The proposed road runs east through the gap between the two tower bases, turns north west of the Culvert Cross hall, and ends beside the west wall of the culvert at world elevation −848 m. Keep both lifts and use the culvert as the pedestrian approach to the existing Undercroft entry.

| Point | World x, y, z (m) |
|---|---|
| Footings approach | −1055, −899, 1441 |
| East apron | −955, −899, 1441 |
| Tower passage west | −806, −888, 1439 |
| Tower passage east | −706, −878, 1438 |
| Northbound bend | −654, −866, 1354 |
| Drain crossing north | −654, −857, 1263 |
| Turnaround approach | −564, −850, 1218 |
| Turnaround | −520, −848, 1204 |

World-box sampling at 1 m intervals gives about 686 m of road and a maximum segment grade of 12.2%. A 6 m broad-phase half-width and 4 m headroom intersect only the Footings east wall across four city cells. The turnaround sample from x −534 to −508 at z 1204 is clear at 12 m half-width and 4 m headroom. The vertical support sample intersects the existing Sumpward drain slab near z 1277–1285. Span that crossing without a support between z 1275 and 1287, which includes 2 m of clearance on either side of the sampled slab. Recheck footing locations against the tunnel roof and walls. The separate pedestrian approach at z 1204 intersects only the culvert’s west wall in the sample.

The proposed openings are Footings east wall x −981.5 to −978.5 at z 1434–1448, and culvert west wall x −489 to −488 at z 1202–1206. Retain the lintels, keep the road outside the tunnel, and preserve the current seeded tower layout. Recheck swept clearance around curves, supports and pedestrian portals during the design-to-build transition. The survey confirms sampled box clearance. Prototype play, rendering budgets and input acceptance remain open.

## Construction-ready survey and reusable components (proposal, PR #57)

The prior centreline is unchanged. `js/footings-road-plan.js` records the proposed openings, span, turnaround and support plan without mounting any geometry. `js/road.js` builds a mitered, sampled strip, indexed upward-facing mesh, exact triangle height queries with local cell lookup, conservative clearance envelope, nonduplicating render batches and nonmutating portal jamb/lintel pieces. `node tests/road.mjs` compares the *actual* existing Footings, Undercroft, Silt, deep-level, district and seeded tower collision boxes. The test cuts copies of two precise walls only; it does not alter either actual district.

| Check | Deterministic result |
|---|---|
| Road | 685.61 m; steepest segment 12.15%; four city cells; 12 m width, 4 m swept headroom. Only the east Footings wall blocks the existing alignment. |
| Footings east opening | x −981.5 to −978.5, z 1434 to 1448; floor −899, lintel underside −894 (14 m wide, 5 m clear). All swept road boxes clear after virtual cut. Reuse existing slab inside the Footings up to x −979 (mark the approach, do not overlap a second deck). |
| Turnaround / culvert entry | Clear 26 × 24 m turnaround, centred at (−521, −848, 1204). Pedestrian-only approach to the west wall, x −489 to −488, z 1202 to 1206; lintel underside −843 (4 m wide, 5 m clear). The copied wall cut leaves zero swept walkway intersections. |
| Walk connections | Clear links to existing walk nodes at (−1059, −899, 1445) and (−486, −848, 1260). Existing supported culvert path to (−486, −848, 1167) is clear; do not widen it for vehicles. |
| Drain crossing | Actual Sumpward slab spans z 1277–1285, underside −850. Road passes *under* it; centreline clearance 8.38 m, conservative swept minimum 7.99 m. Reserve z 1275–1287 from piers. Proposed 2 m square pier centres at (−654, 1290) and (−654, 1272) bracket an 18 m span; all 29 candidate pier volumes along the route clear existing boxes. No drain alteration needed. |
| Deck prototype data | 1,380 shared row vertices and 1,378 upward-facing deck triangles before batching; four contiguous render batches with exact seams and no duplicated triangles. Guardrails, piers and materials not yet mounted or measured. |

**Consolidated approval recommendation.** Approve these two portal openings (retaining both lintels), the existing-slab join, pedestrian-only culvert and 18 m unsupported drain span. Keep the surveyed alignment and both lifts; no tower removal, culvert widening or new second corridor. The static clearance survey is resolved, but visual wall trim and portal sightlines, driving/walking continuity, collision edge behaviour and final performance cannot be accepted without a playable browser pass. Do not approve a higher heap/draw ceiling; approve the applicable start baseline only after the required comparison and updated phone/desktop measurements. New road geometry remains gated by Living RPG/registry browser acceptance and the baseline.

The future mounting step must use shared surface math and the existing world collision/ground support interface: prevent a vehicle or walker from snapping onto the elevated road from below, support smooth grades without broad diagonal boxes extending the drivable surface, and keep fall rescue outside the corridor. Build deck, guardrails, piers, colliders, walk nodes and map route from one proposal; stream four batches (or smaller measured pieces) with explicit disposal. Make portal visual trims follow the cut while consuming the existing seeded decoration draws; no unrelated geometry changes.

## Shared factory checkpoint (PR #57)

The existing Dustrunner is the first model registered through `js/ground.js`; model and wheel animation stay in `khrover.js`. The new registry, generic boarding, parked collision, supported footprint and bounded surface clearance have Node checks, including a disposable second-surface ramp. No new road, opening, speeder, traffic or production geometry was added. Legacy `flags.kharuun.rover` remains readable; optional planetary ground ownership now records voluntary parking, restores one rover and supports recall at the existing Ashwater yard. The recovery point moved one metre within the yard to clear actual collision boxes. The [interface](../CONTRACT.md#registered-ground-vehicle-foundation-partial) leaves new vehicle content, actual road/map/transit connections and release budgets gated. See [QA_REPORT.md](../QA_REPORT.md) for the evidence and required browser checks.

## Deferred Footings playable slice (surface prototype shipped first)

- Open one approved Footings wall segment and build a continuous ramped link to a perimeter turnaround. Build road surface, guardrails and collision boxes together, using the same per-cell lookup as other city geometry. Walking at floor level needs an explicit route surface recognized by the fall rescue, which currently exempts only places marked `floor`. Confirm the route preserves fall rescue on both sides of its boundaries.
- Derive map waypoints from the same road geometry and connect them to existing walk nodes at both ends. Route guidance should follow bends and identify the change between the Footings and underground map levels. Keep the existing lift and stair handles.
- After planetary registration is in place, extract the Dustrunner's `drive` controller and parked-vehicle collision into a shared ground factory. Planet entries supply their model, spec, terrain support and spawn point. Keep the Dustrunner's wheel animation with its model. Use the Dustrunner’s wall-clearance check for dismounting. The new speeder must stop at an unsupported edge and remain in `drive` mode on ramps. Check support and clearance at the footprint before moving and verify collision and exit headroom next to barriers and parked vehicles.
- Reuse the Dustrunner's keyboard, gamepad and touch inputs. Keep existing ownership readable from `flags.kharuun.rover`. Store any new ownership and parking data in optional planet-specific fields in format 2.
- Load and release route chunks around the player. Batch the deck and barriers, and measure both portal sightlines because the Footings currently hides other districts behind its wall. The prior phone budget reference was 205 of 210 draws at Stillwater. Desktop heap acceptance is open. Include both budgets and the route midpoint in the prototype check.

Implementation is authorized in roadmap order. The link selection is approved. The specific portal openings and applicable budget baseline require sign-off before construction. Reuse this survey after Living RPG verification and universe architecture rather than resurveying the same candidates.

The surface prototype and six-link network shipped via #58. The approval restrictions above concern the unbuilt Footings–Undercroft alignment, not the owner-authorized surface Phase I.
