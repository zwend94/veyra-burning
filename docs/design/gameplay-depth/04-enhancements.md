# 4. Ten enhancements, ranked by player value per unit of engineering

Size is engineering scope, not time: **S** one new rules module or a small change in two or three files; **M** a module plus hooks in several, and authored lines; **L** needs an architecture change first. All sizes are estimates from reading code. Every acceptance criterion is untested.

Common criteria for all ten: old saves load unchanged; save → reload gives the same state; works with keyboard, touch and gamepad; no budget limit moves; a Node test under `tests/` covers the rules.

| Rank | Enhancement | Value | Size |
| --- | --- | --- | --- |
| E1 | Deed memory: the world mentions what you did | High | S |
| E2 | Your build opens a way on the street | High | S |
| E3 | Who answers: people you helped show up | High | S-M |
| E4 | Market crises with a human side | High | S-M |
| E5 | Warrants with a second life | Medium-high | M |
| E6 | Friends call you | High | M |
| E7 | Things wait for you at home | Medium-high | S-M |
| E8 | Field cases: discoveries that add up | Medium-high | M |
| E9 | Passengers between worlds | Medium | M |
| E10 | Surprises on the other four worlds | Very high | L |

E10 is worth the most but needs architecture first, so it ranks last by value per effort.

---

## E1. Deed memory

- **Experience:** A stallholder mentions the post you cleared. A guard remembers the bribe. Radio names the district you held.
- **Reuses:** `flags.quests`, `flags.met`, `flags.posts`, `flags.arc`, `flags.bounty`, `flags.rel`; `counterGreeting` and `civilGreeting` (`civilian-routines.js`), `factions.greet`, `G.api.radio`.
- **Adds:** `js/deeds.js`, a **read-only** function that derives `{id, who it concerns, place, tone}` from those flags, and a small table of authored lines. No new save field.
- **Progression:** A journal page "What they say about you".
- **Consequences:** Tone differs by how you did it (force, talk, pay).
- **Replay:** Different choices give different talk.
- **Depends on:** PT016 owner for where civilian reactions live.
- **Accept:** At least 15 deed kinds; each derives from an existing flag in a Node test; a given line plays at most once per session; the same deed is audible in at least two places; no line states a canon secret (run the `tests/factions.mjs` word scan over the new text).

## E2. Your build opens a way on the street

- **Experience:** "Catch the gas leak with Push." "Name the forged slate (Traders 15)." Locked options show greyed with the reason, as warrants already do.
- **Reuses:** `js/checks.js` (`met`, `tag`), encounter choices, `js/powers.js`, specialisations.
- **Adds:** One optional `need` choice on at least 12 encounter types, with authored outcome text.
- **Progression:** Gives specialisation a visible use outside fights.
- **Consequences:** Feeds E1 with "how".
- **Replay:** Another build sees other options.
- **Accept:** All four specialisations have at least 3 encounter approaches; every encounter stays completable with no specialisation; an approach never pays more credits than the fight, it changes who remembers.

## E3. Who answers

- **Experience:** A district attack starts and Sprat's lookout calls which side they come from. In the sky, Deke arrives because you are friends.
- **Reuses:** `territory.js` waves and officers, `orbit-battles.js`, `companions.js`, `bonds.js` stages, radio.
- **Adds:** A rules function "who would come" (stage friend or better, place known to them, not estranged) and one assist each: a warning, a weakened wave, one ally ship, resupply.
- **Progression:** Relationships become tactical.
- **Consequences:** Estranged people do not come, and say so once.
- **Replay:** A different circle gives a different defence.
- **Accept:** At most one assist per fight; live enemy and craft ceilings unchanged; with no friends the fight plays exactly as today; removing the assist never fails the job.

## E4. Market crises with a human side

- **Experience:** The Undercroft cough starts. You can sell medgel high to Lusk, or bring a load at cost to the people sick there. Weeks of play later, someone remembers.
- **Reuses:** `economy.EVENTS`, `commerce`, `relations.nudge`, `priceHooks`, E1.
- **Adds:** For each of the eight events, one optional second receiver and one line each way. State: an optional `flags.crisis` table (add to `TABLES` in `saves.js`).
- **Progression:** Freight gains a reason beyond profit; kept-back stock or a discount from those helped.
- **Consequences:** Small standing or relationship step, once per event kind per save.
- **Replay:** Events recur; the first choice per kind sets the reputation, later runs are ordinary trade.
- **Accept:** Each event has both paths; no path is required; price stays inside the existing ±15% hook clamp; reward cannot be farmed by repeating.

## E5. Warrants with a second life

- **Experience:** Pennyweight Orlo, talked in, now fixes your water filters. The one you took money from runs a bigger racket. The fought one has a sibling with a grievance.
- **Reuses:** `bounties.js` roster and outcomes (force, talk, bribe), `checks.js`, `registerMerchant`.
- **Adds:** One follow-up per target (nine), keyed by how it ended. Record the outcome per target in `flags.bounty` as a new optional field.
- **Progression:** Some become contacts or counters.
- **Consequences:** Mercy, money and force each leave a different person behind.
- **Replay:** After the roster cycles, show the changed person, never the same arrest again.
- **Accept:** 9 targets × 3 outcomes have a defined follow-up (shared scenes allowed); existing bounty saves load with "outcome unknown" and get the neutral follow-up; board pay and cooldown unchanged.

## E6. Friends call you

- **Experience:** Moth asks for something only you would be trusted with. You can do it, refuse, or do it another way.
- **Reuses:** `relations`, `bonds`, `offerJob`/`makeJob` step factories, radio, contacts screen.
- **Adds:** One hand-written request at "friend" and one at "confidant" per contact, starting with the four Veyra contacts. Offered once; never expires.
- **Progression:** A permanent option per call (a route, a favour with no wait, a fitting).
- **Consequences:** Refusing is safe; breaking your word costs trust.
- **Replay:** Gifts and choices decide whose calls you hear.
- **Depends on:** Tamsin already has "Three Names"; campaign writers own story arcs, so these stay small errands.
- **Accept:** 8 calls for Veyra; no call interrupts a story step marked hot; declining leaves it available from Contacts; each unlock is usable within one minute of earning it.

## E7. Things wait for you at home

- **Experience:** You walk into the Boiler Loft: a note from a warrant you spared, a parcel from Deke, a trophy that opens a question.
- **Reuses:** `safehouse.js` rooms and wall, E1, `grant`.
- **Adds:** A "table" list in the room built from deeds and relationships. Items are claimed once. State: claimed ids in `flags.homes`.
- **Progression:** More homes, more places things can reach (the same table in all).
- **Consequences:** What arrives depends on who you have been.
- **Replay:** Different deeds, different table.
- **Accept:** Never expires, never costs upkeep, no notification while away; at least 12 possible items; a player with no home loses nothing (items wait).

## E8. Field cases

- **Experience:** Three things you found on Kharuun point to one place. You work it out and go there.
- **Reuses:** `journal` codex, `finds`, wildlife observation, Sense, `orbital-activities` records, map locate.
- **Adds:** A case = 3 existing discoveries + one question with 3 answers + one authored site state. One case per world to start.
- **Progression:** A shortcut, a merchant or a technique trial, not a stat.
- **Consequences:** A wrong answer costs a trip, not the case.
- **Replay:** Low once solved; worth it for the first run.
- **Accept:** Five cases; each clue is already reachable today; no quest marker until answered; respects the revelation matrix.

## E9. Passengers between worlds

- **Experience:** Someone you know needs to reach Elyndra without papers. The flight holds a conversation, a customs stop and a decision at the far end.
- **Reuses:** `fractured-routes.js` / `passage-counter.js`, `economy.customs` and `risk`, journey/skip flight, contacts.
- **Adds:** Six passenger jobs. No walkable ship interior (that is the programme's shipboard scenes item).
- **Progression:** A contact on the destination world.
- **Consequences:** Who you carried changes who greets you there.
- **Replay:** Route and customs choices.
- **Accept:** Uses existing routes only; survives save mid-flight at a checkpoint; refusing costs nothing.

## E10. Surprises on the other four worlds

- **Experience:** On Kharuun a water cart is in trouble; on Habes a court messenger is lost.
- **Reuses:** Encounter step factories, each world's walk graph and registration, E1, E2.
- **Adds:** A per-world encounter table and an event tick that runs where a local campaign owns the zone. **This is an architecture change** ([06](06-architecture-requirements.md), R3).
- **Progression:** Local standing through the existing per-world records.
- **Consequences:** Local, remembered by E1.
- **Replay:** Recent-roll exclusion (`RECENT`, `encounters.js`) with night, weather and deed conditions.
- **Accept:** 5 hand-written encounters per world; never during a hot story step; none within 30 m of a pad or a story marker; all cleared on leaving the zone; phone draws and memory inside current limits with an encounter live.

**A likely defect found on the way (read in source, not reproduced, not fixed).** The other four worlds' orbits register no local campaign, so `missions.update` still runs `newEvent` there. Any non-city zone creates an event with `zone: 'space'` and plays its radio line; the next tick drops it because `G.zone` is not `'space'`. A player in, say, Kharuun orbit would hear a distress call every one to two and a half minutes with nothing behind it. For QA or Dot to confirm.
