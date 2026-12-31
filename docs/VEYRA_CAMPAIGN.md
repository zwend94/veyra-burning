# Veyra Acts II–III and The City Beneath

The original #63 campaign is merged; #91 adds optional civic continuity dialogue. The cinematic prologue and Phase II (#80) are separately merged. Full natural-input campaign/underground acceptance is pending; historical feature-branch descriptions below are not current ownership.


Milestone 7 is an authorized parallel workstream from main `df426cf`, reconciled with main at `f148f45` (#62; authoritative Valech bible) then `47215c4` (#61 fleet and #64 asset library), not an acceptance waiver for the Urban Densification or prologue work. Act I’s chapters, rewards and credit roll are unchanged. This feature uses optional save-format-2 flags and the original quest, world, powers and inventory interfaces. No migration is needed. Use a copied slot for acceptance; an older build cannot play the new chapter numbers.

## Playable route

Valech’s prologue appearance remains on the independent prologue workstream. The broader [Valech character bible](lore/VALECH.md) does not establish the later relationships, evidence job or offworld appearances as implemented. His indirect Act I trace is an optional workshop receipt at Odessa, available after the first chapter, not an objective or a revelation. At the end of the Hollow chapter answer the live relief relay at Anchorage. The first interaction introduces a dispute over duplicated civilian allocations, not military or Listener secrets. After the Act III encounter and mandate, decide if Valech’s receipts stay with the witnesses, become a redacted aggregate, sit under a time-limited Meter audit, or await the next sitting. The choice changes the standing of the affected group and Hale’s epilogue report, and does not gate or replace any of the three governments.

- After the Act I credits, return to Odessa on Halden Terrace and accept **After the Fire**. If the Hush is not unlocked, follow the original Calling at the Sump first. Find Vane at the Tether, solve the Hollow’s push/pull and traversal, reach and listen at Stillwater, then open both Counterweight grilles in the Foundry. Claim the second keystone once; a full pack sends it to the locker.
- Speak to Vane about the Drowning, then choose whether to teach or keep the testimony with Tamsin. Clear all three posts in each of the six named districts (the journal lists them). In Counterweight, defeat the Silencer captain and the remaining patrol. Report at the Court to choose Charter (always available), Council (Calm, Traders ≥28 or published testimony and Tamsin ≥10), or Continuity (Fury, Dominion ≥0 or Kindling ≥55). Check the ending and Court dialogue after Continue.
- Optional after the appropriate story chapter: Tamsin on Halden Terrace; Deke aboard the Patience in orbit; Moth in the Sump after entering the Annex in City Beneath chapter 5; Vane at the Tether after Stillwater. Each personal quest ends with a relationship choice; a close companion whose confidence you kept can assist at the finale. No ambient companion simulation is claimed.
- The independent City Beneath starts as before at Vessa’s in the Silt. Follow the holder-specific contacts, the Hand/Choir ledgers, the pump readings, parley and Annex entry (lamps, documents or a direct confrontation). Investigate the Quiet Works, record the Stillwater hearing, settle custody of the pillar, protect or identify Dannet, defend the supply cage, and confront the Annex patrol. Choose Ring the Bell, Low Treaty or Floor Stands, then complete the epilogue. Check Vessa’s changed stock; Bell raises the shallow Footings waterline, and Floor Stands closes only the long Sump supply cage (other lifts remain). Optional Sprat personal quest requires recruiting the witness and finding the drowning strongbox.

### Overnight immersion: Halden lift noticeboard (Hour 2; branch-only)

After completing Act III, revisit Tamsin on Halden Terrace. Her local dilemma changes with the charter, council or continuity mandate. Post anonymous delivery totals or let willing households sign their own testimony; either choice changes the established faction/relationship state once, adds a journal entry and unlocks an enduring follow-up. Deferring does not alter the save. No chapter, credits, XP, existing mandate or Hush revelation is added. This optional interaction uses the current dialogue and Format-2 save parser; no new geometry or engine systems. Browser acceptance: complete/Continue a post-Act-III save, talk to Tamsin in person, defer and revisit, choose one policy, save/Continue and confirm the corresponding follow-up, journal and standings without repeated rewards; repeat with the other policy on a separate copied slot and check all three mandate-specific prompts.

### Choice continuity across the existing Veyra acts

The revised Act I apprenticeship is not an alignment verdict: Ilse recalls Tollo's selected discipline, Moth distinguishes the chosen Tacet archive custody from consent for named witnesses, and Varro's ending debrief recalls the discipline and actual witness choice. Legacy saves without those optional records receive neutral dialogue. In Acts II–III, Tamsin recalls whether the safe cuts were shared publicly or retained by pump crews, and her final conversation explains the immediate cost and civic responsibility of the chosen mandate. No new mission, reward, save flag, revelation, companion obligation or ending eligibility is introduced. These narrative-only callbacks reuse the original local mission interfaces; Zenith has no equivalent because the scenes depend on the native witnesses and campaign choices, and no sandbox state is needed.

## Verification on a browser-capable machine

Run `node tests/suite.cjs --tier=1 node-veyra-campaign node-veyra-geometry node-interiors node-jobplay node-jobflight node-saves node-mapdata node-commerce node-factions node-universe --json`. Then run:

```sh
VB_HARDWARE=1 node tests/suite.cjs --tier=2 interiors deeplevels underground liberation saves planet-travel kharuun kharuun2 asset-showroom --json
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
python3 -m http.server 4173 --bind 127.0.0.1
```

On `http://127.0.0.1:4173`, play the route above on desktop keyboard/mouse and a physical touch device using normal controls. Verify every Hall entrance, prompted powers, collisions, ladders/lifts, doors, the six liberation districts, checkpoint death/re-entry (the outside marker must point to the real entrance, and switch to the interior objective after entry; Annex appears on the underground map layer), fights, new gear, ending conditions, companion reactions and visible settlement effects. Verify both versions of the Anchorage introduction (with and without the optional Act I receipt) and the four custody responses with existing mandates. Cover all four Valech custody outcomes in conjunction with the three main mandates; exercise all three independent underground outcomes on copied independent save slots (including chapter-8 pre-feature Continue, chapter-10 mid-puzzle, mid-job Annex, Continue after ending, and Veyra–Kharuun round trip); compare Act I and Kharuun checkpoints to main. Capture the hall before/after its grilles, Quiet Works choice, final ally encounter and ending/reload. Existing budgets and page-error limits apply unchanged. Do not infer gameplay or hardware acceptance from the deterministic fixture.

## Parallel PR integration

Keep both changes when subsequently reconciling Living RPG/urban/prologue work; do not update the save format. Urban PR #59 and this branch both add merchant rows in `js/merchants.js`: preserve both Exchange registrations and Vessa’s ending stock. Cinematic PR #60 and this branch both extend `js/combat.js` and `js/saves.js`: preserve scoped combat behavior and each optional saved record. PR #61 is now merged on main: the combined Format-2 parser keeps `orbitalOps`, earned survey fittings, `arc.valech`, `veyraCampaign` and the underground job checkpoint. The asset library and manifest from merged #64 are unchanged; campaign rooms continue using their programmatic geometry. The campaign does not change `main.js`, city layout, or the Act I mission definitions.

### Release isolation

This branch reconciles merged #62, #64 and #61 from main but deliberately does not merge the independent urban or prologue branches. Before release integration, keep one untouched exported pre-Act-I/Act-I-complete slot and a separate copied post-Act-II/Act-III slot; verify format-2 import, independent slots, death recovery at each new room, and planetary return. Do not open an advanced campaign slot in an old production build and overwrite the only export: the original eight chapters do not contain these new chapter indices. Do not deploy or promote this PR without ordinary-control browser and physical mobile evidence.

## Five-world continuity (design only)

The [galactic campaign outline](GALACTIC_CAMPAIGNS.md#campaign-1-veyra--who-gets-counted) preserves all three Veyra acts and City Beneath. Later campaign design may read government mandate, underground ending, disposition, authorized receipt custody and relationship outcomes independently; do not replace or require a particular ending. Unplayed/unfinished local story uses present public witnesses rather than invented past knowledge. The Hush revelation matrix and approved Valech character boundaries are unchanged. Premium Phase II (#80) is now merged on main f9e8b50; browser and hardware acceptance remain open.
