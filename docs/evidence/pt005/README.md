# REVIEW ONLY — PT005 Zenith front and middle lift coverage

Never merge this diagnostic branch. Current source baseline d165b04196dc66253e703c23ddf770327ceaebee. Node v24.24.0. Run `node tests/review-only-pt005-zenith-lift.mjs` for actual buildSpace, registered dock pads, existing station path and moveBody tests.

The registered front express bank is real and accessible. From normal pad local positions (0,0,54) and (-23,0,54), the actual collision walker at 5 m/s reaches the front-bank approach (15,0,10) in 9.45 and 11.65 seconds respectively, with no obstructed route. Previous hosted express browser fixture starts near the bank, not at ship docking. No new browser or actual-device pass is claimed.

PT005 also asks for a middle elevator. The middle point (0,deckY+1.1,-34) is 46.50m from front and 39.86m from rear on each of five decks, outside either bank's 3.8m native interaction requirement. No centre bank is registered. This is an actual unmet placement requirement, not a failure of the existing front bank.

Candidate survey: a standing point at (10,deckY,-34) and proposed 5.4m portal footprint near (10,deckY,-37) are clear on Undercurrent, Meridian, Exchange and Grand Concourse, reached in 2.15 seconds from the public centre aisle. Crown conflicts with a present obstacle x8.86–9.34 / z−38.2..−29.8 and must not use that untouched anchor. A central Exchange-only slice is a possible first step if the architecture owner agrees.

Implementation dependencies are the existing bank contract and colliders in js/zenith-hub.js, actual bank callback registration in shared js/main.js, and destination selection in js/zenith-navigation.js. Preserve existing banks and ordinary docking/boarding. These belong to coordinated architecture ownership; this diagnostic makes no runtime change.
