# Roadmap amendment: Connected World and Ground Transportation (owner, 2026-12-26)

The owner's text as submitted, kept unchanged as the record. How it is reconciled with the master development sequence, Milestone 8 and the deferred metropolis overhaul is in `ROADMAP.md` ("Master development sequence", "Connected world and ground transportation"). It authorizes documentation and planning only: no gameplay code and no deployment until the owner authorizes its step.

---

Roadmap Amendment: Connected World & Ground Transportation

Update the Veyra Burning roadmap to introduce a dedicated Connected World & Ground Transportation milestone.

Follow CLAUDE.md, AGENT_WORKFLOW.md and the established synchronized artifact/repository continuity protocol.

Objectives

Transform Veyra from isolated aircraft-dependent districts into a geographically coherent, interconnected city with multiple transportation options.

Develop the Footings into an expansive ground-level environment with its own road network and ground-only vehicles.

Requirements

* Inspect existing district geography, elevations, collision systems, navigation and world architecture before selecting connections.
* Connect geographically appropriate surface districts through roads, bridges, pedestrian routes and transit infrastructure.
* Preserve existing districts, missions, lore, flight mechanics and save compatibility.
* Expand the Footings horizontally with modular roads, tunnels, neighborhoods, garages and commercial areas.
* Introduce personal ground-only hover speeders, civilian cruisers, cargo haulers and exploration rovers.
* Evaluate the existing Kharuun Dustrunner implementation for reuse in a shared, planet-independent ground-vehicle architecture.
* Ground speeders must follow terrain, respect collisions and remain incapable of unrestricted flight.
* Integrate vehicle ownership, dealerships, inventory, customization, map navigation and persistence.
* Plan NPC ground traffic, public transportation and ground-based jobs.
* Preserve modularity so future planets can independently adopt the same transportation systems.
* Avoid unnecessary duplication of existing systems.

Implementation sequencing

1. Audit existing geography and vehicle architecture.
2. Define a modular ground transportation contract.
3. Prototype one personal speeder and one connected Footings route.
4. Verify driving, boarding, exiting, collision, touch controls and persistence.
5. Expand the Footings road network.
6. Connect appropriate surface districts.
7. Integrate commerce, NPC traffic and ground-based activities.
8. Add public transportation after the underlying network is stable.

Acceptance criteria

Players can travel between selected districts without aircraft. Ground vehicles operate reliably without becoming aircraft. Existing flight and campaign systems remain functional. Transportation routes appear correctly on the map. Desktop and mobile performance remain within established budgets.

Require actual browser gameplay verification and screenshots before declaring implementation complete.

For now, this is a roadmap amendment only. Reconcile it with the existing roadmap and current implementation queue. Do not interrupt active implementation, modify gameplay code or deploy anything without authorization.
