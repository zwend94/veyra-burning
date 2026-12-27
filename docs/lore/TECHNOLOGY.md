# Technology

Every constraint here exists to keep a gameplay system meaningful. Where a fiction would make ground exploration, flying, trading or faction standing pointless, the fiction is wrong and is written otherwise.

Originality rules are fixed by `CONTRACT.md` **[canon]**: skip drive, not hyperspace; automaton, not droid; blaster is permitted.

## 1. The skip drive

**[proposed]** A skip drive moves a hull between **anchors**: fixed points already mapped and held by something massive — a station, a relay, a planet's own well, a counterweighted hub. It cannot be aimed at open space, cannot be started inside a gravity well's close shell, and cannot be used to arrive anywhere a ship has not been told about.

Three gameplay reasons, and they are the whole design:

1. **Orbital infrastructure matters.** Anchors are property. The Dominion's three Listening Posts and the Spindle's hub are not symbolic — they are the road.
2. **You still have to fly.** You skip to Kharuun's well and then fly down to Ashwater, which is exactly what the code does ([Kharuun design](../KHARUUN.md): skip from Veyra’s orbit, then fly on. Climb past 900 m to leave) **[canon]**.
3. **Distance is still real.** A skip is not instant travel for *information*; see §4.

## 2. Ships

Hull classes and their descriptions are **[canon]** (`js/ships.js:12-49`, `js/journal.js:63-71`) and are not restated. What the bible adds:

**There are no manufacturers.** No file names one, and the bible keeps it that way: Veyra builds ships in **yards**, and a hull is known by its yard and its age, not its brand. Cassius Motors sells them; it does not make them. This is why "every ship had one careful owner, though he will not say careful about what" (`js/journal.js:17`) **[canon]** is the industry's actual condition — almost every flying thing on Veyra is second-hand, repaired, repainted and renamed.

**The Kestrel** is a twin-boom Kindling starfighter, "old, loud and yours" (`js/journal.js:63`) **[canon]**, and has no price in the yard (`js/ships.js:20`) **[canon]** because it is not for sale and never was: it is a pre-Burning airframe that Odessa has rebuilt so many times that very little of the original remains, which she will discuss at length.

**Dominion hulls** (lancet, halberd) are current-production, uniform and numerous — the only fleet on the planet built new. "They rarely travel alone, which says something about their confidence" (`js/journal.js:67`) **[canon]**.

**Paint is politics.** The palette (`js/fleet.js:4-8`) **[canon]** is the setting's whole colour vocabulary: amber, cream, rust and sand read Kindling; plum and slate read Dominion; teal reads Listener and gets a ship stopped. Low-vis is what you fly when you would rather not be either.

## 3. The Spindle

> "A tether from the surface to a hub with a counterweight above, climber cars riding it." (`js/orbittraffic.js:9`) **[canon]**

Built FR 802 by the Metering Authority (`HISTORY.md` 9) and the foundation of everything that followed: whoever owns the cheap way off a heavy world owns the world. Mass goes up the tether; people with money go up the tether; everyone else pays a lift charge or flies. The market row at the hub trades nothing — it is a board and six stalls that quote the six markets (`js/orbitmarket.js:1-4`) **[canon]** — which is exactly what a company town's noticeboard looks like.

**[owner-approved direction]** The Zenith Exchange is the inhabited passenger terminal adjoining the upper Spindle hub, a former-yard luxury commercial galleria and lodging destination. Its public counters, gallery and entertainment connect physically to the original price-reporting market row, whose distinct commodity information function and inter-district trade remain intact. Spacecraft and passenger freight use the registered civil terminal; the Meter's old infrastructure remains in place. Its provisional name may change without changing the stable facility ID `zenith`. See [Zenith Exchange](../ZENITH_EXCHANGE.md) for build status, not new campaign canon.

Orbit is administered, not wild: civil lanes, a holding queue of five slots off Cinder Dock, and Dominion patrol pairs on fixed loops (`js/orbittraffic.js:30-116`) **[canon]**. **Cinder Dock is a free station** (`js/journal.js:49`) **[canon]**, which in context means *unlicensed*, and the only reason it is tolerated is that the Dominion's own crews drink there.

## 4. Communication, and why rumour is a system

**[proposed]** There is no faster-than-skip communication. Messages ride hulls and relay chains, so news from another planet is as old as the last ship, and news from across Veyra is as fast as the mains carry it — which is to say, fast, because the city is one connected body and always has been.

This single constraint justifies several shipped systems at once:

- **The rumour table** (`js/lines.js:387-418`) **[canon]** is the city's actual information network, and it is accurate about half the time, which is better than the Court's.
- **The Kindling can exist.** The Dominion's intelligence is as slow as everyone's, and a network of cut-outs on a planet with no instant messaging is genuinely hard to roll up. Hence a broker like H (`CHARACTERS.md`).
- **The Listening Posts** are the Dominion's attempt to buy reach with machinery, and they hear "a great deal" and understand "very little of it" (`js/journal.js:54`) **[canon]**.
- **The Sump's fourth frequency** carries Kindling broadcasts at night (`js/lines.js:410`) **[canon]**: the deep city hears the war before the Court does.

In-world media: Canopy Radio, Harbour Desk, Cinder Control, Dredge Band (`js/economy.js:18-35`) **[canon]** — four stations, three of them licensed and one of them a dredge crew with a transmitter.

## 5. Automatons

Not minds. **[proposed]** An automaton is a clerk, a purser, a sorter or an attendant: competent inside a described task, unable to want anything, and incapable of lying because nothing in it has a reason to. Named examples are all clerical — Clerk Unit Fourteen, Tallow 3, Sump Attendant 5 (`js/lines.js:37`) **[canon]**, Purser Ames, still announcing a twenty-one-year delay (`js/missions.js:63`) **[canon]**.

The setting's position on artificial minds is that Veyra never built one and never needed to, because it has forty billion people and the cheapest thing on the planet is attention.

**Hessel is the one uneasy case.** It listens at the Stillwater door — the door "with no handle on this side" (`js/deeplevels.js:59`) **[canon]** — files what it hears, and "is the only one who can tell you what the hall says" (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]**. A filing automaton that can report the contents of a Hush phenomenon is either a very good filing automaton or the first thing on Veyra that the Hush found which was not a person. **[open]** — never resolved. See `CHARACTERS.md`, H.

**Hessel is bounded, and the bound is the point.** In a setting whose whole epistemology is competing partial accounts, an incorruptible oracle would dissolve the thing it stands in. So: **Hessel files what it *heard*, which is not what *happened*, and it cannot tell the difference.** It has no motive to lie and no capacity to interpret, which makes it the most reliable witness in the game and not a reliable narrator — it will report a sentence spoken in the hall thirty-one years ago in the hall's own words, flatly, including the parts that were wrong when they were said. A player who takes Hessel's file as the truth has made exactly the mistake the Dominion made with the Listening Posts.

## 6. Heat and power

Veyra runs on its own crust and its own scrap. The Ember Foundry is "where the city melts itself down and starts again" (`js/journal.js:44`) **[canon]**: tapping floors, kilns that "forgot to stop" (`js/economy.js:18-35`) **[canon]**, and the heat that the whole lower city is warmed by as a by-product. Power is distributed as an allocation like water and air (`ECONOMY.md` §2).

This is the second meaning of the game's title: **Veyra burns continuously, as municipal policy.** The Foundry has not been out since it was lit, five centuries ago, and the city's heat is a by-product of melting itself down. Nobody up top thinks about it; everybody below −240 is warm because of it.

**Lumen glass** is the setting's one exotic material, mined and cut, from which keystones come (`js/inventory.js:98`) **[canon]**, and **Listener alloy** is the inherited one, "metal from before the Dominion. It does not rust and will not say why" (`js/catalog.js:43`) **[canon]**. Nobody can make Listener alloy now. Everything made of it was made before, and salvaging it is a trade.

## 7. Medicine

Field-grade and honest: coagulant spray, knitting gel, "gauze, sealant and a stern note about rest" (`js/catalog.js:8-31`) **[canon]**. Sable's table "has no politics, only a steady stream of people who should have dodged" (`js/journal.js:19`) **[canon]**. A rush stim restores everything and "later you feel the bill" **[canon]**.

**[proposed]** Serious medicine is an allocation and therefore an altitude. Above the Foundry you are treated; below it you are patched by someone who learned on a dock. There is no life extension, no uploading and no cloning anywhere in the setting, which is why a death in a mission is a death.

The Sump clinic will "wipe Dominion attention for a week, for a fee" (`js/lines.js:394`) **[canon]** — removing a person from the count is a medical procedure here, performed with paperwork.

## 8. Equipment progression, in-world

Gear tiers are **[canon]** (`js/rpg.js:148,184`) and the fiction behind them is unglamorous: **Patched, Tuned, Masterwork, Hallowed** are not grades of manufacture, they are grades of *attention paid by whoever last had it*. A Hallowed item is one somebody kept. This is the same value as *keeping* in `VEYRA.md` §4, expressed as loot, and it is why the best objects in the game have histories rather than statistics: "Confiscated, sold, confiscated, sold" (`js/catalog.js:95`) **[canon]**; "Somebody else's hull, now yours" (`js/rpg.js:175`) **[canon]**; "It opened a door once. People still move aside" (`js/catalog.js:78`) **[canon]**.

## Five-world routes (proposed)

The [passage network](GALACTIC.md#passage-and-routes) extends the existing registered anchor concept. Each new surface/orbit has an ordinary public arrival; use the same mapped skips, registered physical approach and landing/departure, not a separate movement engine. No universal authority or instantaneous interplanetary message, and no mandatory Zenith transit. Planet-specific vehicles and exploration gear must use existing ownership/lifecycle and keep a public viable alternative.
