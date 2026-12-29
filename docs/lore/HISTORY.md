# History

This Founding Reckoning remains the continuity anchor for the [galactic chronology contract](../GALACTIC_EXPANSIONS.md#campaigns-characters-and-chronology). Proposed later campaigns and geographic scope use relative dates and do not change existing canon.

Seven eras and seventeen events. Labels and rules: `CANON.md`. Everything here is **[proposed]** unless marked otherwise; the four anchors it is built on are **[canon]** and are listed first.

## The anchors

Four facts in shipped code fix the whole timeline. Nothing below may contradict them.

| Anchor | Source | What it fixes |
|---|---|---|
| The Hollow's hall "has not done that in thirty-one years" | `js/lines.js:516` (Tollo) | The Burning is 31 years ago |
| "We regret a short delay of twenty-one years" | `js/missions.js:63` (Purser Ames) | The Grand Tamarind came down 21 years ago |
| "Struck when Veyra had one district and a shorter name" | `js/catalog.js:52` (founding coin) | There was one district, and the city was not called Veyra |
| "Metal from before the Dominion. It does not rust and will not say why" | `js/catalog.js:43` (Listener alloy) | The Dominion is younger than the Listeners' craft |

A fifth is softer: the Tether Spire guide buoy has been there "since before the Dominion" (`js/missions.js:685`), so orbital infrastructure predates the state. **[canon]**

## Dating

Three calendars are in use, and which one a character counts in tells you who they are. **[proposed]**

- **Founding Reckoning (FR)** — from the sinking of the first shaft. Kept by the Orrery Collegium and nobody else. The present year is **FR 909**.
- **The Year of Order** — from the Sovereign Act. Stamped on every meter, chit and collar badge. The present year is **Order 65**. The Dominion does not acknowledge the other two.
- **Since the Burning** — kept by everyone below the Foundry, out loud, as a small daily insult. The present year is **thirty-one**.

The conversion, for anyone checking: **Order n = FR 844 + n**.

In dialogue, ordinary people count in neither: they count in bells, shifts, and the number of years since a thing fell on them.

## Era I — The Deep Water (before FR 1)

There is a sea under the city (`js/lines.js:195`, as a Sump legend) **[canon]** and it is not a legend. Veyra's crust holds a confined aquifer of enormous volume, no outlet, and a recharge so slow that it is invisible over a lifetime and decisive over a century — which is why a city can draw on it for nine hundred years and still have a Dry Year (event 11). The surface above it is poor, cold and lightly peopled. **[proposed]**

Nothing is known of whoever first sank a shaft to it. What they left is the construction practice the Listeners later inherited: a metal that does not corrode, and stonework cut to ring. **[open]** — the game never says who they were. See `SECRETS.md` §4.

## Era II — Vey (FR 1 to about 180)

**1. The Sinking of the First Shaft (FR 1).**
*Cause:* a surface settlement without reliable water finds the deep water and reaches it.
*Consequence:* a pumphead town, **Vey**, grows on the one spot where the water can be lifted. Everything in the city's eventual layout radiates from that pump. The Sump's central pillar stands on it, which is why the Footings are built in a ring round the pillar's foot (`js/footings.js:1-2`) **[canon]**.
*Evidence:* the founding coin, "struck when Veyra had one district and a shorter name" (`js/catalog.js:52`). The short name is Vey. *Veyra* is Vey and everything since hung off it.

## Era III — The Raising (about FR 180 to 410)

**2. The Sour Ground (FR 186).**
*Cause:* drawing the aquifer down pulls mineral-laden water into the shallow ground; the surface soil turns sour across the basin, within one generation.
*Consequence:* nothing grows at ground level and nothing clean stands in it. Veyra stops building outward and begins building upward, on pillars sunk to rock. The decision is practical and becomes a social order nobody chose.
*Evidence:* the sour ground is still there, at y -900, where the Footings stand on fill and the Silt's slab rests on "fifty-metre piles" (`js/silt.js:71-72`) **[canon]**. Nothing is farmed in open ground anywhere: the city eats saltroot out of vats in the warm pillar water, and real food from the Canopy under glass (`ECONOMY.md` §3).

**3. The Charter of Altitudes (FR 243).**
*Cause:* pillar capacity is finite and demand for height is not.
*Consequence:* the first law of Veyra is a building code. It grants height by licence, and licences by means. Every later inequality in the city is downstream of a document about load-bearing. Growing food under glass becomes the definitive luxury.
*Evidence:* the Canopy Gardens, "terraces, clear water and glass domes for those who can pay. The rest can look up" (`js/journal.js:40`) **[canon]**; the altitudes themselves, in `js/districts.js:6-17`.

**4. The Completion of the Underworks (FR 388).**
*Cause:* a city on pillars over sour ground must move water constantly — up to drink, down to drain, out of the sinking levels — or it dies in a season.
*Consequence:* the drains, mains, pump halls, sluices and the great pillars are finished as *one continuous pressurised body*. This is the single most consequential fact in the setting. The city's plumbing is a resonant instrument the size of a planet's crust, and the people who finished it knew it.
*Evidence:* the Listeners "built the city's drains and pump halls as one instrument" (`docs/UNDERGROUND_CAMPAIGN.md` §1, approved design) **[canon]**; "The Listeners built that door to open for one of their own" (`js/deeplife.js:130`) **[canon]**; "The pillar hums at night. Somebody upstairs is having a bath" (`js/footlife.js:14`) **[canon]** — which is a joke, and correct.

## Era IV — The Listening (FR 410 to about 700)

**5. The First Listening (FR 412).**
*Cause:* people who work at the mains spend their lives inside a standing wave. Some of them begin to notice what is under it.
*Consequence:* the Hush is not discovered as a force but as *an absence that can be attended to* — and, from the first, it is a working-class finding. The order that grows from it lives at the bottom of the city because that is where it can be heard. See `THE_HUSH.md`.
*Evidence:* the Listeners' halls are in the deep levels, not the Court (`ROADMAP.md`, "The original fantasy") **[canon]**; the Hollow at y -620 (`js/districts.js:12`) **[canon]**.

**6. The Quiet Schools and the Refusal (FR 455).**
*Cause:* the first generation of adepts has to decide what to record.
*Consequence:* they decide, as doctrine, to write almost nothing. What is written down is read by people who are not listening, and a technique for attending to the deep water is also a technique for using it. The Refusal is the order's founding ethical act and its founding failure: it protects the city and leaves it undefended, because nobody after them can check their reasoning.
*Evidence:* "They wrote little down, on principle, which everyone since has found inconvenient" (`js/journal.js:74`) **[canon]**. The memorial mask: "A face with no mouth and very large ears" (`js/catalog.js:56`) **[canon]** — the Refusal, worn.

**7. The Choir (FR 470 onward).**
*Cause:* an instrument needs tuning and the order is small.
*Consequence:* a lay body forms — singers, sluice-keepers, lamp-trimmers — who tune the mains by ear without being adepts. The Choir is most of the order by number and none of it by status, a tension that outlives the order itself. Keystones are cut in this era from lumen glass; the practice is "cut it once, listen, cut it again" (`js/rpg.js:394`) **[canon]**.
*Evidence:* the Choir hymn sheet, "the third verse has been crossed out, hard" (`js/catalog.js:53`) **[canon]**; the Choir Keystone, "tuned by ear" (`js/catalog.js:93`) **[canon]**. See `FACTIONS.md` §6 and `SECRETS.md` §3 for the third verse.

## Era V — The Allocation (about FR 700 to 845)

**8. The Forty Billionth Voice (FR 744).**
*Cause:* five centuries of vertical growth since the Charter of Altitudes.
*Consequence:* Veyra passes forty billion people, and water, air and heat stop being matters of engineering and become matters of distribution. A **Metering Authority** is chartered to allocate them. It is competent, necessary and popular. Everything the Dominion later is, it is because this worked.
*Evidence:* "the quiet underneath a planet of forty billion voices" (`ROADMAP.md`) **[canon]**; "BE CALM. BE COUNTED." on the Ward (`js/districts.js:1282`) **[canon]** — the Authority's original motto, before it meant what it now means.

**9. The Spindle is Spun (FR 802).**
*Cause:* lifting mass off a heavy world by rocket cannot feed forty billion.
*Consequence:* a tether from the surface to a counterweighted hub (`js/orbittraffic.js:9`) **[canon]** — built by the Authority, which thereby owns the only cheap way off the planet. Orbit becomes an administrative district. The dark guide buoy at Tether Spire dates from the works and has outlived its purpose (`js/missions.js:685`) **[canon]**.

**10. The Kharuun Survey (FR 815).**
*Cause:* Veyra needs metals it has melted already, and the Authority would like a second source of water.
*Consequence:* a dry world a skip away is surveyed. It holds the metals and, emphatically, not the water — Kharuun has condensers, a few spring-fed terraces and nothing a forty-billion city could drink from. The Authority settles it thinly anyway, for the ore, with people it does not have to count. "The Dominion went looking for water and found rock" is the frontier's own summary and the reason nobody there expects help. Kharuun is a utility from the first day, never a colony with a founding myth. See `KHARUUN.md`.
*Evidence:* Ashwater, "a frontier spaceport on Kharuun, a dry world a skip drive away" (`js/journal.js:55`) **[canon]**; the Dominion's meter on the condenser mast (`js/khscene.js:284-294`) **[canon]**.

**11. The Dry Year and the Tariff Riots (FR 838 to 840).**
*Cause:* a recharge failure in the aquifer, three bad years running, meeting an allocation system with no slack in it.
*Consequence:* the lower districts riot; the Authority is given police powers to protect the mains, and does protect them. Nobody who lived through it argues it was wrong. The powers are not returned.
*Evidence:* the Sump's sign, "EAT - SLEEP - OWE" (`js/districts.js:1547`) **[canon]**, which is older than its neon.

## Era VI — The Counting (FR 845 to 878 / Order 1 to 34)

**12. The Sovereign Act (FR 845, Order 1).**
*Cause:* an emergency authority with police powers, a monopoly on orbit and the only ledger of who exists.
*Consequence:* the Metering Authority becomes **the Dominion** by a vote it did not need to rig. Sovereign Court is built; the Quiet Ward is built and named, like the Quiet Works after it, out of the Act's own language — the Act promises the city *quiet*, and means it administratively. The Dominion's instrument is the count, not the gun: to be counted is to be allocated, and to be uncounted is to be free and to be nothing. The deep city falls off the ledger in this era and has stayed off it.
*Evidence:* "ORDER IS SHELTER" at the Court (`js/districts.js:1530`) **[canon]**; the collar badge "stamped in runs of thousands" (`js/catalog.js:51`) **[canon]**; the Dominion "keeps order, chiefly by deciding what counts as disorder" (`js/journal.js:59`) **[canon]**, which is a joke about counting.

**13. The Drowning of the Lower Mains (FR 877, Order 33).**
*Cause:* **[disputed]**. Three accounts, in `SECRETS.md` §1. The Dominion's: Listener sabotage. The Floor's: the Dominion had already shut the pumps. What actually happened is neither, and is worse than both.
*Consequence:* the Foundry levels flood and then burn as the flood reaches hot metal; several thousand die, most of them below y -240. The Hollow's hall goes silent and stays silent.
*Evidence:* the Hollow, "a ruined hall of the Listeners. Nobody comes here. Something still does the listening" (`js/journal.js:43`) **[canon]**; the reed whistle from the Hollow, "held as evidence at the Sovereign Court" (`js/inventory.js:88`) **[canon]** — evidence in a proceeding whose findings were never published.

**14. The Burning (FR 878, Order 34 — thirty-one years ago).**
*Cause:* the Drowning, and the Dominion's need for it to have an author.
*Consequence:* the halls are taken in a single night across the whole vertical city, the order is ended as an institution, and the **Silencers** are created out of the people best equipped to find adepts — other adepts, taught to hate the thing they can hear (`js/journal.js:58`) **[canon]**. The Dominion assumes violet, the keeping colour of the halls' lamps, which is why the hunters' blades are violet and the Court's banners are violet. Veyra has been burning ever since in three senses: the fires of that night, the Foundry that never stopped, and what the Kindling are for.
*Evidence:* "They took the violet down on a Tuesday" (`js/lines.js:56`) **[canon]** — the day the lamps came off one street, in the flat voice of someone who watched. Tollo, who "swept the floor for the Listeners" (`js/lines.js:514`) **[canon]** and counts the thirty-one years. The Dominion "bagged whatever was lying about ... Three of those things were people" (`js/lines.js:539`) **[canon]**.

## Era VII — The Lid (FR 878 to 909, present)

**15. The Fall of the Grand Tamarind (FR 888, Order 44 — twenty-one years ago).**
*Cause:* a civil liner on approach, a tether lane, and an inspection regime that counts departures rather than airframes.
*Consequence:* the liner comes down across the lower-middle districts and is never towed away, because towing it would cost more than the people living under it are allocated. Several thousand move into it. Keelside is the only district in Veyra founded by its residents rather than licensed.
*Evidence:* "came down and was never towed away. Several thousand people consider this a stroke of luck" (`js/journal.js:48`) **[canon]**; Purser Ames still announcing the delay (`js/missions.js:63`) **[canon]**; Cobb, breaking it for twenty years "carefully, so that it stays up" (`js/journal.js:34`) **[canon]**.

**16. The Kindling (FR 879 onward).**
*Cause:* the Burning left ship crews, dock hands and repair yards holding people they were not going to hand over.
*Consequence:* not a party and not an army: a mutual-aid network with ships, named for what you light a fire with. "The Kindling do not have a flag. We have a rag on a hook" (`js/lines.js:320`) **[canon]**. Amber is the lamp colour kept lit; cream and rust are what paint looks like after a decade of not repainting.
*Evidence:* the Long Patience, a converted hauler (`js/capitals.js:485`) **[canon]** — the movement's flagship is freight. "The Kindling pay in bread and bullets. Take the bread first" (`js/lines.js:417`) **[canon]**.

**17. The Meridian Takes Station (FR 897, Order 53 — twelve years ago).**
*Cause:* the Kindling become capable of interfering with orbit, which is the Dominion's revenue.
*Consequence:* a dreadnought is parked over the city as a permanent fixture rather than a deployment. It is not there to fight a fleet; there is no fleet. It is there to be seen from the ground from every district at once. "The Meridian sits over this world like a lid. I mean to lift it" (`js/missions.js:38`, Varro) **[canon]**.
*Evidence:* the Halo and its four generators (`js/capitals.js:325,350`) **[canon]**; "The Dominion has the sky" (`js/missions.js:244`) **[canon]**.

**Present day, FR 909 / Order 65 / thirty-one.** Ashwater's cistern has been dry for two years (`js/khstory.js:80`) **[canon]**. The drowned tram came up out of the Silt eight years ago (`js/silt.js:69`) **[canon]**. Rusk's cell door in the Quiet Ward has been open for a month and he has not mentioned it (`js/journal.js:31`) **[canon]**. A pilot on Halden Terrace is about to collect a rebuilt Kestrel from a shipwright who has rebuilt it before (`js/missions.js:213`) **[canon]**.

## Contemporary inhabited routes (2026-12-27 proposed expansion)

The five-world [galactic history](GALACTIC.md#political-history-contemporary-routes-not-a-rewritten-ancient-timeline) records relative contemporary events and trade relationships, not a date or attribution for the ancient construction. The seven Veyran eras, founding/FR anchors and disputed accounts above remain unchanged. Other worlds' accounts of the Burning are incomplete and cannot disclose its actual cause before the approved Veyran revelation.
