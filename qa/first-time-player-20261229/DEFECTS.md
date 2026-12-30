# Defect register

Revision 0b186ac. Rechecked on main 50e4c5d: QA-02 and QA-07 reproduce (shots/main-ph-flight.png); of prologue.js, main.js, missions.js, deadweight.js, saves.js, player.js, input.js and ui.js, only ui.js changed.
Synthetic step: Ashwater, Crownwater, Lantern Market and Glassmere were entered with VB.spawnAt for a look only (shots/pl-*.png); all loaded without page errors. Evidence labels: PLAY = observed in the running game, CALC = deterministic check in the game page, SRC = inferred from source.
Game time is stepped; pilot/walker automation dispatches ordinary input events. Software rendering, no performance claims.

Priority order: QA-06, QA-07, QA-12 (partly fixed, see retest), QA-13, QA-03, QA-04, QA-10, QA-08, QA-11, QA-01. QA-02 needs no work (owner's call).

## QA-01 Low: edge-clamped markers can sit under HUD panels
(Replaces an earlier High claim, RETRACTED: "ship spawns 47 degrees off the first guide ring, ring hidden". That heading came from the test tool's pointer movement steering the ship. With no pointer movement the heading error is 0 degrees and the ring is centred and visible, shots/k-dom.png.)
Observed (PLAY): a marker that lands bottom right is drawn under the speed panel ("Skip to Veyra orbit", shots/d-kharuun.png); on foot "Odessa 21 m" sat behind the objective card (shots/d-halden.png). In the Sump, lift markers are drawn over the credits box (shots/cn-sump2.png, reached with a synthetic spawn).

## QA-02 Low, no work needed (owner's call, Dec 29): on a phone the flight objective card covers the ring and the reticle
Ticket overlap: regression or incomplete acceptance around PT002/PT038 (#392 keeps the touch coach open).
Landscape only: in 390x844 portrait the ring is clear (shots/pt-flight.png).
Steps: 844x390 touch viewport, new game, Skip briefing.
Expected: guide ring and aim point visible while the lesson is shown.
Observed (PLAY): the card fills the centre, over the ring marker and reticle, still there after 8 s; during the first seconds the scene title banner is drawn over the card text.
Shots: shots/ph-flight.png, ph-after8.png

## QA-03 Medium: Continue does not put the player where they quit
Steps: land at Canopy Gardens, walk, pause, Quit to title, Continue.
Expected: resume at or beside the quit/landing position.
Observed (PLAY): quit at (-1823,241,-1810), about 16 m from Marsh; resumed at (-1636,241,-1760), Marsh 179 m away. The landing toast says "Checkpoints and landings save your game".
Repeated on 50e4c5d with keys only: walked 30 m from the Halden pad, quit, Continue put the player back at the start point. This may be intended checkpoint behaviour; the toast does not say so.
Shots: shots/d-marsh2.png, d-continued.png

## QA-04 Medium-low: a bystander takes the Board prompt on the way to the Kestrel
Steps: finish Odessa's dialogue, walk straight to "Your ship".
Expected: E offers to board.
Observed (PLAY): E offers "Talk to Crank Sixty" 5 m from the ship marker; boarding needs an approach from another side.
Shot: shots/d-board.png

## QA-05: merged into QA-01

## QA-06 High: a street mugging kills a new player during the first delivery
Ticket overlap: none found. PT016/PT017 ask for more activity, not protection.
Steps: finish Odessa, fly to Canopy, look for Marsh on foot.
Expected: no lethal side fight during the first delivery, before combat is taught.
Observed (PLAY, one run; the encounter is random): "Street mugging" began during the delivery. Health 100 to 30 on first reaching Marsh, 15 after the dialogue, then death at the next objective. The test player never fired back, so a real player may survive. Respawn 180 m away, 20 cr fee. The fire/aim tip appeared only once the fight was on.
SRC: js/missions.js events() rolls an encounter every 60 to 140 s and holds it only for steps marked hot.
Shots: shots/d-marsh4.png, d-after-marsh.png, d-death.png, d-respawn.png

## QA-07 Medium-high: "Set waypoint" on a nearby destination does nothing
Ticket overlap: PT044 (destination discoverability), not this defect.
Steps: at Halden Terrace, open the map, Shops, Set waypoint on "Hot Broth" (43 m).
Expected: a marker to follow.
Observed (PLAY/CALC): the "Waypoint: Hot Broth" message shows, no marker is drawn and G.waypoint is already null.
SRC: js/main.js:885 clears any waypoint within 150 m, which covers the district's nearest shops.
Shot: shots/d-map-shops.png

## QA-08 Low: "Get back to your ship" while flying it
Steps: during "Catch the Second Helping", fly up to orbit instead.
Observed (PLAY): the objective reads "Get back to your ship" with the player aboard, in Veyra orbit and Kharuun orbit.
SRC: js/deadweight.js:67-69, flying() is true only in the city zone.
Shot: shots/d-orbit.png (map and tracker text in the run log)

## QA-12 High: the prologue landing gives no feedback outside a 16 m circle
Ticket overlap: incomplete acceptance of PT037 (landing guidance), seen here on desktop.
Steps: play the prologue to the Kharuun landing and touch down about 50 m short of "Landing flats".
Expected: a Land prompt, or a line saying to move closer.
Observed (PLAY): stopped at altitude 3, no prompt, E does nothing, no message; only the "Landing flats 53 m" marker. The radio line says "Slow for the landing prompt". Flying to within 8 m brought up "E Land" at once.
SRC: js/prologue.js:22 and :201, the prompt exists only within 16 m horizontally.
Reproduced on main 975fbba: about 35 m short, altitude 4, speed 3, no prompt (shots/main-landing-short.png).
Shots: shots/pr-land.png, pr-walk.png

Retest on main 212b808 (includes #446), 1280x720, automated input-only player. The observations above are from earlier builds. The 16 m Land radius is intended, so a missing Land prompt at 35 m is expected. The second-pass "still reproduces on 4bd1c8e" line recorded only the missing prompt and did not check the new objective text.
- Objective card still open when dropping to 30 m or lower (crossing false, altitude reading 5): "Move closer to the Landing flats marker (36 m away)..." was on screen (shots/q12-shown-212b808.png). About 8 s later the card had collapsed to "Mission · Y" and the text was off screen.
- Card already collapsed before dropping (8 s wait at altitude 70, then descent to 16, crossing false, 34 m out): the objective data held the new text, but it was never on screen. Only "Mission · Y" and the marker showed (shots/q12-hidden-212b808.png).
- SRC: js/ui.js reopens the card only when title, objective text or lesson state changes; the new line is in the sub-line.
- Status: partly fixed. Remaining issue Medium: a player who lingers above 30 m never sees the guidance unless they open the mission card. Touch layout not retested.

## QA-10 Low-medium: phone shop hides the Buy button below the fold
Observed (PLAY, 844x390): Quill Arms shows the item text and cuts at "Total 37 cr"; Buy needs a scroll with no cue. Buying a medkit worked and persisted (250 to 187 cr, 2 to 3).
Shot: shots/ph-shop.png

## QA-11 Low: the talk prompt shows an internal id
Observed (PLAY): "Talk to quill" (lowercase) in Halden; the dialogue header says "Quill".

## QA-13 Medium: the phone Controls screen lists no touch controls
Ticket overlap: none found (PT038 is tutorial scope).
Steps: 390x844 touch viewport, title screen, Controls.
Expected: the thumb sticks and on-screen buttons explained.
Observed (PLAY): keyboard, mouse and gamepad rows only.
SRC: the CONTROLS list in js/ui.js (main 975fbba) has no touch rows.
Shot: shots/q-controls.png

## Watch items, not yet confirmed
- Marsh can be reached only by going round; the marker gives no route cue (shots/d-marsh.png). Automated walker only.
- Phone map: level filter column covers map labels; under one destination visible in the list (shots/ph-map.png).

- Free-play only (the prologue path does mark the planet): after a skip to Kharuun, "Continue toward the planet to descend" shows with no planet marker ahead (shots/d-kharuun.png). Heading may be affected by the test tool.

## Worked
Mission 1 cantina fight won in 12 s at 64 health (story step set synthetically, then played with input). Prologue save, quit and Continue restored the checkpoint; Load game listed it.
The whole prologue completed with no blocker: rings, interception, chart jump, descent, landing, relay, both ground fights, the Malek duel, listen and debrief (automated pilot and walker).
Prologue briefing, Halden skip, Odessa dialogue, chase, clamp shooting, patrol escape, escort, long flight and landing, Continue keeping objective and credits. No uncaught page errors seen.

## Not covered
- Hardware performance, frame pacing and memory: not measurable here. Heap readings were coarse and are not reported.
- Production site and the private claude.ai copy.
- Phone flight and phone ground combat beyond layout: the automated pilot cannot drive touch flight.
- Ordinary-play descent to a planet outside the prologue.

## Second pass: Act I and the Convergence (main 4bd1c8e)
Method: the repo's own input-only players (tests/convergence-play.cjs, tests/campaign.cjs revised, tests/act1-full.cjs), run here in software rendering. These are deterministic playthroughs, not a first-time human pass; screenshots act1/.
- Convergence: all eight chapters and the ending finished from a new save, 0 deaths, no page errors, Continue restored it.
- Act I missions 2 to 8: each finished, no page errors. Each was started from staged prior-chapter history, not one continuous save. Mission 1 finished inside the one-save run.
- Deaths by the automated player: mission 2 once, mission 6 once (mostly ship crash damage), mission 7 twice (Meridian fight). Not evidence of human difficulty.
- One-save Act I run stopped in mission 2: the player ended up in Fennimore's dice dialogue while returning to Tamsin. Test-tool limit; an earlier hand-driven run completed that step.
- QA-12 still reproduces on 4bd1c8e (about 35 m short, no prompt; shots/main4-landing.png). The QA-07 line in js/main.js is unchanged.
- QA-04 seen again: in mission 3, 5 m from the orbit objective at the ship, the prompt was "Talk to Ruth Keddle".
No new defect is claimed from this pass.
Only QA-12 was retested on 212b808. Other items are as observed on the builds named above and may have changed since.
