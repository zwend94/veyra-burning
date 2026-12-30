# Defect register (in progress)

Revision 0b186ac. Evidence labels: PLAY = observed in the running game, CALC = deterministic check in the game page, SRC = inferred from source.
Game time is stepped; pilot/walker automation dispatches ordinary input events. Software rendering, no performance claims.

## QA-01 High: first guide ring is hidden under the flight telemetry panel at spawn
Ticket overlap: none found (PT009 is marker-vs-marker priority; PT037/PT038 are tutorial scope).
Steps: new game, Skip briefing, look at the first flight view. Repeat with Restart prologue checkpoint.
Expected: first ring ahead of the ship or a clear arrow, fully visible ("The first ring is marked on your view").
Observed (PLAY): ring and "Guide ring 301 m" label sit bottom right, under the speed panel at 960x540 and 1280x720; at the screen edge at 1920x1080.
CALC: ship nose is 47 degrees off the ring at spawn. Holding W (the on-screen instruction) took the ring from 301 m to 2.1 km.
SRC: js/prologue.js GATES[0] against the spawn heading; desktop marker bounds do not reserve the telemetry panel.
Shots: shots/d2-flight.png, d-flight.png, wide-flight.png, d-fly-w12.png

## QA-02 High: on a phone the flight objective card covers the ring and the reticle
Ticket overlap: regression or incomplete acceptance around PT002/PT038 (#392 keeps the touch coach open).
Steps: 844x390 touch viewport, new game, Skip briefing.
Expected: guide ring and aim point visible while the lesson is shown.
Observed (PLAY): the card fills the centre, over the ring marker and reticle, still there after 8 s; during the first seconds the scene title banner is drawn over the card text.
Shots: shots/ph-flight.png, ph-after8.png

## QA-03 Medium: Continue does not put the player where they quit
Steps: land at Canopy Gardens, walk, pause, Quit to title, Continue.
Expected: resume at or beside the quit/landing position.
Observed (PLAY): quit at (-1823,241,-1810), about 16 m from Marsh; resumed at (-1636,241,-1760), Marsh 179 m away. The landing toast says "Checkpoints and landings save your game".
Shots: shots/d-marsh2.png, d-continued.png

## QA-04 Medium-low: a bystander takes the Board prompt on the way to the Kestrel
Steps: finish Odessa's dialogue, walk straight to "Your ship".
Expected: E offers to board.
Observed (PLAY): E offers "Talk to Crank Sixty" 5 m from the ship marker; boarding needs an approach from another side.
Shot: shots/d-board.png

## QA-05 Low: on foot, the objective marker can sit under the objective card
Observed (PLAY): at Halden arrival "Odessa 21 m" is behind the card (shots/d-halden.png). Same family as QA-01.

## QA-06 High: a street mugging kills a new player during the first delivery
Ticket overlap: none found. PT016/PT017 ask for more activity, not protection.
Steps: finish Odessa, fly to Canopy, look for Marsh on foot.
Expected: no lethal side fight during the first delivery, before combat is taught.
Observed (PLAY, one run; the encounter is random): "Street mugging" began during the delivery. Health 100 to 30 on first reaching Marsh, 15 after the dialogue, then death at the next objective without firing. Respawn 180 m away, 20 cr fee. The fire/aim tip appeared only once the fight was on.
SRC: js/missions.js newEvent() and events() hold encounters only for steps marked hot.
Shots: shots/d-marsh4.png, d-after-marsh.png, d-death.png, d-respawn.png

## QA-07 High: "Set waypoint" on a nearby destination does nothing
Ticket overlap: PT044 (destination discoverability), not this defect.
Steps: at Halden Terrace, open the map, Shops, Set waypoint on "Hot Broth" (43 m).
Expected: a marker to follow.
Observed (PLAY/CALC): the "Waypoint: Hot Broth" message shows, no marker is drawn and G.waypoint is already null.
SRC: js/main.js:885 clears any waypoint within 150 m, which covers the district's nearest shops.
Shot: shots/d-map-shops.png

## Watch items, not yet confirmed
- Marsh can be reached only by going round; the marker gives no route cue (shots/d-marsh.png). Automated walker only.
- Phone map: level filter column covers map labels; under one destination visible in the list (shots/ph-map.png).

## Worked
Prologue briefing, Halden skip, Odessa dialogue, chase, clamp shooting, patrol escape, escort, long flight and landing, Continue keeping objective and credits. No uncaught page errors seen.
