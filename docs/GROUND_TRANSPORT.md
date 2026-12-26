# Ground transportation and the first Footings connection

This survey supports step 3 of the [master development sequence](../ROADMAP.md#master-development-sequence). The shared factory and playable corridor remain outstanding. The existing Dustrunner and Footings lifts are the starting systems.

The first playable slice would connect the Footings to an entrance at the Undercroft perimeter. Keep the two existing lifts as pedestrian shortcuts. Put the road's turnaround and parking outside the pump tunnels so vehicles stay clear of their footpaths and the narrow culvert to Culvert Cross. A direct route to the Silt is the second candidate. Both connections fit existing travel on the Floor. The Hollow stays off the network.

| Candidate | Centre distance and climb | Procedural tower collision sample |
|---|---:|---|
| Footings to Undercroft | 716 m, +51 m | Four cells sampled, zero overlapping city boxes |
| Footings to Silt | 905 m, +49 m | Seven cells sampled, two overlapping city boxes in cell `(-3, 3)` |

The sample uses `city.js`'s seeded `chunk().boxes`, with a 6 m horizontal half-width and 4 m headroom checked at 1 m intervals on a line between deck centres. A second sample of built district boxes crosses 16 Footings and 12 Undercroft boxes on the first line, and 16 Footings and nine Silt boxes on the second. Both lines start inside the districts, so survey the wall openings, supports and deck clearance by the actual portals before fixing the alignment. The sample favours the Undercroft and gives a reason to try a bend around obstacles before proposing changes to tower bases. Compare the seeded layout outside any approved corridor.

## First playable slice

- Open one approved Footings wall segment and build a continuous ramped link to a perimeter turnaround. Build road surface, guardrails and collision boxes together, using the same per-cell lookup as other city geometry. Walking at floor level needs an explicit route surface recognized by the fall rescue, which currently exempts only places marked `floor`. Confirm the route preserves fall rescue on both sides of its boundaries.
- Derive map waypoints from the same road geometry and connect them to existing walk nodes at both ends. Route guidance should follow bends and identify the change between the Footings and underground map levels. Keep the existing lift and stair handles.
- After planetary registration is in place, extract the Dustrunner's `drive` controller and parked-vehicle collision into a shared ground factory. Planet entries supply their model, spec, terrain support and spawn point. Keep the Dustrunner's wheel animation with its model. Use the Dustrunner’s wall-clearance check for dismounting. The new speeder must stop at an unsupported edge and remain in `drive` mode on ramps. Check support and clearance at the footprint before moving and verify collision and exit headroom next to barriers and parked vehicles.
- Reuse the Dustrunner's keyboard, gamepad and touch inputs. Keep existing ownership readable from `flags.kharuun.rover`. Store any new ownership and parking data in optional planet-specific fields in format 2.
- Load and release route chunks around the player. Batch the deck and barriers, and measure both portal sightlines because the Footings currently hides other districts behind its wall. The prior phone budget reference was 205 of 210 draws at Stillwater. Desktop heap acceptance is open. Include both budgets and the route midpoint in the prototype check.

Implementation is authorized in roadmap order. The link selection, alignment and skyline changes, and the budget baseline are still open. Reuse this survey after Living RPG verification and universe architecture rather than resurveying the same candidates.
