# Veyra Acts II–III and The City Beneath

Milestone 7 is an authorized parallel workstream from main `df426cf`, not an acceptance waiver for the Urban Densification or prologue work. Act I’s chapters, rewards and credit roll are unchanged. This feature uses optional save-format-2 flags and the original quest, world, powers and inventory interfaces. No migration is needed. Use a copied slot for acceptance; an older build cannot play the new chapter numbers.

## Playable route

- After the Act I credits, return to Odessa on Halden Terrace and accept **After the Fire**. If the Hush is not unlocked, follow the original Calling at the Sump first. Find Vane at the Tether, solve the Hollow’s push/pull and traversal, reach and listen at Stillwater, then open both Counterweight grilles in the Foundry. Claim the second keystone once; a full pack sends it to the locker.
- Speak to Vane about the Drowning, then choose whether to teach or keep the testimony with Tamsin. Clear all three posts in each of the six named districts (the journal lists them). In Counterweight, defeat the Silencer captain and the remaining patrol. Report at the Court to choose Charter (always available), Council (Calm, Traders ≥28 or published testimony and Tamsin ≥10), or Continuity (Fury, Dominion ≥0 or Kindling ≥55). Check the ending and Court dialogue after Continue.
- Optional after the appropriate story chapter: Tamsin on Halden Terrace; Deke aboard the Patience in orbit; Moth in the Sump after entering the Annex in City Beneath chapter 5; Vane at the Tether after Stillwater. Each personal quest ends with a relationship choice; a close companion whose confidence you kept can assist at the finale. No ambient companion simulation is claimed.
- The independent City Beneath starts as before at Vessa’s in the Silt. Follow the holder-specific contacts, the Hand/Choir ledgers, the pump readings, parley and Annex entry (lamps, documents or a direct confrontation). Investigate the Quiet Works, record the Stillwater hearing, settle custody of the pillar, protect or identify Dannet, defend the supply cage, and confront the Annex patrol. Choose Ring the Bell, Low Treaty or Floor Stands, then complete the epilogue. Check Vessa’s changed stock; Bell raises the shallow Footings waterline, and Floor Stands closes only the long Sump supply cage (other lifts remain). Optional Sprat personal quest requires recruiting the witness and finding the drowning strongbox.

## Verification on a browser-capable machine

Run `node tests/suite.cjs --tier=1 node-veyra-campaign node-interiors node-jobplay node-jobflight node-saves node-commerce node-factions node-universe --json`. Then run:

```sh
VB_HARDWARE=1 node tests/suite.cjs --tier=2 interiors deeplevels underground liberation saves planet-travel kharuun kharuun2 --json
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
python3 -m http.server 4173 --bind 127.0.0.1
```

On `http://127.0.0.1:4173`, play the route above on desktop keyboard/mouse and a physical touch device using normal controls. Verify every Hall entrance, prompted powers, collisions, ladders/lifts, doors, the six liberation districts, checkpoint death/re-entry, fights, new gear, ending conditions, companion reactions and visible settlement effects. Cover three main and three underground outcomes on copied independent save slots (including chapter-8 pre-feature Continue, chapter-10 mid-puzzle, mid-job Annex, Continue after ending, and Veyra–Kharuun round trip); compare Act I and Kharuun checkpoints to main. Capture the hall before/after its grilles, Quiet Works choice, final ally encounter and ending/reload. Existing budgets and page-error limits apply unchanged. Do not infer gameplay or hardware acceptance from the deterministic fixture.
