# Ground transportation and the first Footings connection

This survey supports step 3 of the [master development sequence](../ROADMAP.md#master-development-sequence). The shared factory/controller now has a deterministic foundation on PR #57; the playable corridor and browser acceptance remain outstanding. The existing Dustrunner and Footings lifts are the starting systems.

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

## Shared factory checkpoint (PR #57)

The existing Dustrunner is the first model registered through `js/ground.js`; model and wheel animation stay in `khrover.js`. The new registry, generic boarding, parked collision, supported footprint and bounded surface clearance have Node checks, including a disposable second-surface ramp. No new road, opening, speeder, traffic or production geometry was added. Legacy `flags.kharuun.rover` remains readable; optional planetary ground ownership now records voluntary parking, restores one rover and supports recall at the existing Ashwater yard. The recovery point moved one metre within the yard to clear actual collision boxes. The [interface](../CONTRACT.md#registered-ground-vehicle-foundation-partial) leaves new vehicle content, actual road/map/transit connections and release budgets gated. See [QA_REPORT.md](../QA_REPORT.md) for the evidence and required browser checks.

## First playable slice

- Open one approved Footings wall segment and build a continuous ramped link to a perimeter turnaround. Build road surface, guardrails and collision boxes together, using the same per-cell lookup as other city geometry. Walking at floor level needs an explicit route surface recognized by the fall rescue, which currently exempts only places marked `floor`. Confirm the route preserves fall rescue on both sides of its boundaries.
- Derive map waypoints from the same road geometry and connect them to existing walk nodes at both ends. Route guidance should follow bends and identify the change between the Footings and underground map levels. Keep the existing lift and stair handles.
- After planetary registration is in place, extract the Dustrunner's `drive` controller and parked-vehicle collision into a shared ground factory. Planet entries supply their model, spec, terrain support and spawn point. Keep the Dustrunner's wheel animation with its model. Use the Dustrunner’s wall-clearance check for dismounting. The new speeder must stop at an unsupported edge and remain in `drive` mode on ramps. Check support and clearance at the footprint before moving and verify collision and exit headroom next to barriers and parked vehicles.
- Reuse the Dustrunner's keyboard, gamepad and touch inputs. Keep existing ownership readable from `flags.kharuun.rover`. Store any new ownership and parking data in optional planet-specific fields in format 2.
- Load and release route chunks around the player. Batch the deck and barriers, and measure both portal sightlines because the Footings currently hides other districts behind its wall. The prior phone budget reference was 205 of 210 draws at Stillwater. Desktop heap acceptance is open. Include both budgets and the route midpoint in the prototype check.

Implementation is authorized in roadmap order. The link selection is approved. The specific portal openings and applicable budget baseline require sign-off before construction. Reuse this survey after Living RPG verification and universe architecture rather than resurveying the same candidates.
