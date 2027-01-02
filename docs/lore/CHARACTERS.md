# Characters

Biographies for the existing cast. The original brief’s rule here covered only the existing cast. New planetary character proposals now live in [Galactic campaigns](../GALACTIC_CAMPAIGNS.md) with their local implementation workers; this file remains the biographies of the established cast. The existing biographies describe authored roles. The 2026-12-29 directive permits dormant expansion reassignment proposals while retaining shipped identities and established canon. See the [continuity contract](../GALACTIC_EXPANSIONS.md#campaigns-characters-and-chronology). The one promotion is Vane, a name already in the code with nothing attached to it (`js/missions.js:686`), who becomes the surviving Listener that `ROADMAP.md` Phase 3 asks for. The three proposed people in `docs/UNDERGROUND_CAMPAIGN.md` §4 (Dannet Rove, Tace Dray, Maren Venn) are that document's, and are summarised here, not redefined.

Codex entries are **[canon]** and quoted. Everything after each quote is **[proposed]** unless cited.

For the 27 December owner-approved new Dominion leadership and Act I practitioners, see [Lord Malek and the Vow](MALEK.md); the existing cast below is preserved.

## The player

**Carnivorous.** A pilot on Halden Terrace with a rebuilt Kestrel, a berth, and no record worth the Court's attention until chapter 1.

The name is a dock name. "Carnivorous is the name on the papers. You will hear people say it wrong. Let them. Nobody expects the pilot to correct them, and that is useful." (`js/lines.js:416`) **[canon]** Odessa's "Carnivorous, the pilot? Odd name." (`js/lines.js:109`) **[canon]** is the standing joke, and the bible's reading is that it is a clerical artefact — a manifest entry that became a person, which on a world governed by a ledger is funnier and sadder than it looks. The player's given name is **[open]** and should stay unsaid.

Pronouns: they/them in all documentation, since no shipped line fixes them.

## Companions

The native follower subsystem is implemented in `js/companions.js`. The detailed biographies and longer loyalty, relationship and romance arcs below are design briefs unless cited as shipped.

Five, per `ROADMAP.md` Phase 3 ("Tamsin, Deke, Moth and one new Listener character") and `docs/UNDERGROUND_CAMPAIGN.md` §7 (Sprat). Each has a motive that does not depend on the player and a reason to leave.

### Tamsin Ruddock — Kindling organiser, Halden
> "A Kindling organiser on Halden. She prefers small jobs and quiet exits, and regards heroes as a paperwork problem." (`js/journal.js:11`) **[canon]**

Dock-clerk's daughter, recruited into the network at nineteen when a berth she was logging turned out to be hiding four people. Runs Halden by knowing which berth-master owes whom. **Wants:** the city still standing the day after. **Fears:** Varro winning. **Contradiction:** she is the best recruiter the Kindling have and she believes recruiting is how people get killed. **Personal quest:** the three people from that berth — one is now a Court clerk, one is dead, one is on the Meridian's staff roster. **Arc:** rivalry with Varro that becomes a succession question in Act III. **Romance:** available, slow, and conditional on the player choosing small jobs over glory at least twice.

### Deke — wing leader
> "Wing leader of the Kindling pilots. Names his missiles. Ask him and he will say he does not." (`js/journal.js:13`) **[canon]**

One of his missiles is called Gerald (`js/missions.js:343`) **[canon]**. Flew freight for the Authority before the Burning and has never once said what he saw from a hold. **Wants:** his wing to come back. **Fears:** being the senior pilot, which he now is. **Contradiction:** devoted to Varro and the only person who will tell her the arithmetic. **Personal quest:** the finch pilots he has lost, and a name he will not add to the list because adding it makes it true. **Arc:** friendship; a late loyalty test where Varro is wrong. **Romance:** available, warm, uncomplicated, and he will say something unbearable at the wrong moment.

**Shipped companion dialogue:** after real Kindling membership, Deke has a distinct optional read-only wing conversation for friend and confidant relationships through the existing post and field companion dialogue rows. Ally, unjoined and stale-slot/stage callbacks do not disclose either conversation; no additional reward or combat-support change. The existing native companion service callback and Format-2 slot test verify the two earned tiers. Ordinary rendered field interaction and long personal quest remain separate acceptance scope.

### Moth — Sump fixer
> "The Sump fixer. Looking is free, looking twice is a consultation." (`js/journal.js:15`) **[canon]**

Takes the Meridian's codes in chapter 5 (`js/missions.js:302`) **[canon]**, which means Moth has the single most dangerous object in the city on a bench. **Wants:** to be indispensable to everyone and committed to no one. **Fears:** being counted. Moth has never been on a ledger and intends to die that way. **Contradiction:** sells to the Syndicate, the Kindling and, twice, to Hale. **Personal quest:** who Moth was before the Sump, which the Quiet Works' subject list answers. **Arc:** betrayal that is also, examined closely, self-preservation the player was warned about. **Romance:** not available; Moth flirts with everyone as a pricing strategy.

### Sprat — sorter, the Silt
> "Orphan of the drowned tram. Knows every path in the Silt and half of the Footings." (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]**

The tram came up out of the mud eight years ago (`js/silt.js:69`) **[canon]**; his mother's strongbox is already in the code as a flag (`G.flags.silt.drowned`) **[canon]**. **Wants:** to be useful enough to be kept. **Fears:** being sent back up. **Contradiction:** the best guide underground and a child the player is taking into the Quiet Works. **Personal quest:** the strongbox, and the tag wall at "NAMES WE FOUND" (`js/silt.js:144`) **[canon]**. **Arc:** mentorship; the game should let the player get this wrong. **Romance:** none, ever. Recruitment and trust are already specified in the underground design and are not changed here.

### Vane — lamp keeper, Tether Spire
> Named only, as the keeper Odessa sends you to about a dark guide buoy (`js/missions.js:684-686`) **[canon]**

**[proposed]** The surviving Listener. Vane was a Choir sluice-keeper before the Burning, young, and not an adept — then the Hush found them three years afterwards, alone, with nobody left to tell. Took a lamp-keeper's post on a tether spire because the buoy out there predates the Dominion (`js/missions.js:685`) **[canon]** and keeping a pre-Dominion light burning is the only act of the order Vane can still perform correctly.

**Wants:** to hand the craft on and stop being the last of it — and, unrelated to any of it, to be let back into the Orrery Collegium, which expelled them at nineteen over a debt of four books. Vane still has the books, has had them for forty years, is embarrassed about it and changes the subject. Vane also talks to the lamp, because the buoy is a long way from anyone. **Fears:** that the Refusal was right and teaching the player is how the Burning happens again. **Contradiction:** the only teacher left, doctrinally forbidden from writing anything down. **Personal quest:** three cuts, in places that exist — one from the Hollow (built), one from the Listener hall in the deep levels (built), and one Vane cut and threw into the Silt, which the dredge wheel has since brought up (`js/silt.js:69`) **[canon]**. The other three wait on the Court's evidence room and the Forgotten Reach, neither of which is built; the quest must not assume them. **Arc:** teacher, then a late reversal where Vane asks the player not to sound the Bell. **Romance:** none. **Knows:** the third verse (`SECRETS.md` §3) and will not sing it.

## The Kindling

**Commander Varro** — "Commands the Long Patience. She means to lift the Iron Meridian off the sky, and would like her pilots to sleep afterwards." (`js/journal.js:12`) **[canon]** Authority merchant-marine officer who took a hauler and did not bring it back. Her carrier is named "by someone with a sense of how long this would take" (`js/journal.js:50`) **[canon]**, and that someone was her. **Wants:** the lid gone in her lifetime. **Fears:** that she is the only thing holding the network together, which is true and is also the problem. **Knows:** that the Kindling have no plan for government and has decided it is not this year's question.

**Odessa** — "Shipwright on Halden Terrace. She has rebuilt your Kestrel more often than she cares to discuss, and discusses it often." (`js/journal.js:9`) **[canon]** Kindling-side by standing (`js/rpg.js:531`) **[canon]**, which in her case means she fixes things for people the Court is looking for and charges them anyway. The player's first and last contact; she is the one who sends you to Vane. **Wants:** her yard, her people, and no heroics on her pad.

**The quartermaster** — Long Patience stores. Counts the movement's entire material wealth and could do it from memory.

## The Dominion

**Inspector Hale** — "Dominion liaison at Sovereign Court. He remembers faces and has not yet priced yours." (`js/journal.js:20`) **[canon]** "What I want is your carrier." (`js/missions.js:696`) **[canon]** Corrupt in small ways and precise about which ways; the underground design promises the campaign "shows what he will not sell" (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]**. **[proposed]** What he will not sell is the subject list. Hale is Court, not Quiet Office, and finding out what the Quiet Works does to people the Court has already processed is the closest thing he has to a conscience.

**Warden Ossel** — "Runs the Quiet Ward. Proud of the quiet." (`js/journal.js:30`) **[canon]** Believes detention is a service, delivered well.

**Maren Venn** — archivist, director of the Quiet Works; "believes the Dominion's silence is mercy. Not a villain in her own mind." (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]** **[proposed]** Her method's defence, owed to her under `CANON.md` rule 7: **the subjects are volunteers, or are recorded as such.** The Quiet Works finds people off the ledger and offers them a count — a name, an allocation, a room, medical attention nobody below the Foundry gets — in exchange for being listened to. Some sign. The paperwork is honest; the consent is manufactured by deprivation the Dominion itself produced; and Venn reads the file every morning and sees volunteers. It is why Hale will not sell the subject list, and why asking Dannet Rove in chapter 9 what he wants is unbearable rather than rhetorical.

Her reasoning: the Hush took the lower mains once and killed thousands, and a city that can be silenced cannot be drowned again. She is working from the Dominion's account of the Drowning and she is not lying. She is working from an account.

## The deep city

**Vessa Crome** — dredge master, twenty years at the wheel; "the dead and the missing both come up in her mud" (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]**. Starts the underground campaign. Wants it public and loud.

**Odo Tallant** — the tally house. "Tallant writes down every name. Even the ones that come back to argue." (`js/silt.js:19`) **[canon]** Has been asked to lose pages. **[proposed]** He keeps a second ledger of the pages he was asked to lose, which is the most dangerous document in the deep city and is stored in a biscuit tin.

**Corvina Lusk** — den proprietor, Undercroft. "Counts everything twice." (`js/journal.js:25`) **[canon]** Broker between Hand and Choir until made to choose.

**Dessa Korl** — lamplighter. Keeps a log of every fuse; her dead lamps are the first sign. "Cannot be bought, can be frightened." (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]**

**Mabry Fitch, Old Corm, Yarrow Pike, Pellam Dusk** — the Floor: a stall, an opinion, a lift, a counter. "There is a sky. My cousin went up and saw it. Says it is overrated." (`js/footlife.js:14`) **[canon]**

**Hessel** — the automaton that listens at the Stillwater door, "files what it hears and is the only one who can tell you what the hall says" (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]**. The one character whose knowledge is not bounded by memory or motive.

**Dannet Rove** — lamp fitter, nine days gone, back not remembering where. "Something still hums in him." (`js/underground.js:17`) **[canon]** The campaign's first evidence and, in chapter 9, a person who is asked what he wants.

**Tace Dray** — Kindling sapper sent down with orders and "a short fuse about civilians" (`docs/UNDERGROUND_CAMPAIGN.md` §4) **[canon]**.

**Tollo** — the Hush caller at the Sump grate. "I swept the floor for the Listeners." "My legs retired before I did." (`js/lines.js:513-514`) **[canon]** Counts the thirty-one years and gives the player the two calling chapters. Not an adept; the nearest thing the order has to a surviving archive, and it is a man with a broom's recollection of where people stood.

## The upper city

**Dean Oriel Vantuk** — "Lectures in the open tiers of the Collegium, partly on principle and partly because the roof fund was cut." (`js/journal.js:27`) **[canon]** "They removed Listener history from the syllabus." (`js/missions.js:55`) **[canon]** Teaches the aquifer-resonance account of the Hush to anyone who asks after a lecture.

**Wenna** — "Archivist of the Long Library. Some shelves are empty by order of the Dominion. She remembers what stood on them." (`js/journal.js:28`) **[canon]** The Dominion removed the books; it did not remove the woman who shelved them. **[proposed]** She has reconstructed about a fifth of the Listener holdings from memory, in a hand nobody else can read, and will not hand it over to the Kindling because they would print it.

**Tobin** — "A student in his seventh year of a three-year course." (`js/journal.js:29`) **[canon]** Runs the fencing duels (`js/missions.js:572`) **[canon]**.

**Rusk** — "Prisoner in Block A. His door has been open for a month and he has declined to mention it." (`js/journal.js:31`) **[canon]** "Amber light in the sky again." (`js/missions.js:59`) **[canon]** **[proposed]** The door is open because the Ward's count is of doors, not people, and his was entered wrong. He stays because the moment he leaves, someone has to notice.

**Mirel** — waits on the bench for a sister "still being processed" (`js/journal.js:32`) **[canon]**. The processing has no end state. This is not cruelty; it is a field that was never filled in.

**Auntie Brisk** — feeds Keelside from the old promenade deck; "credit is extended to anyone who washes a bowl" (`js/journal.js:33`) **[canon]**.

**Cobb Larkhorn** — "A breaker who has been taking the liner apart for twenty years, carefully, so that it stays up." (`js/journal.js:34`) **[canon]** The single best image of the setting's politics: dismantling the thing everyone is living in, slowly enough that it holds.

**Purser Ames** — the Grand Tamarind's purser automaton, still regretting a short delay of twenty-one years (`js/missions.js:63`) **[canon]**. Nobody has switched him off because the announcement is how Keelside tells the time.

**Marsh** — grower, Canopy. "Holds that plants are honest, and keeps a list of the boots that trample them." (`js/journal.js:14`) **[canon]**

**Brannik** — keeper of the Broken Compass. "He hears nothing about your new friends, and he hears it very carefully." (`js/journal.js:10`) **[canon]**

**Quill Harrowbeck** (gunsmith, Halden), **Cassius Idle** (vehicles; "every ship had one careful owner, though he will not say careful about what", `js/journal.js:17`) **[canon]**, **Ngozi** (market; "buys low, sells far away and never explains"), **Sable Fenwick** (medic, Halden; "her table has no politics"), **Grist** (scrap; "buys broken things without judging how they broke, though he can usually tell"), **Pim Scarlet** (noodles; "advises eating first and overthrowing after"), **Fennimore** (dice; "the dice are honest; he checked, and was disappointed"), **Hob** (dockmaster, Cinder; sent the Dominion a recipe), **Jinx** (race marshal; "six rings, one winner and a great deal of crying, some of it his") — all **[canon]**, `js/journal.js:16-24`. These are the setting's working texture and need no more biography than they have; each already states a whole ethic in one line.

## Kharuun

**Warden Hadda Roun** — well-keeper, Ashwater. The title "warden" here means keeper of a cistern, not a gaoler, and the collision with the Quiet Ward's warden is the kind of thing the Dominion's vocabulary does to a frontier.

**Juno Karsh** — skiff mechanic. "Half of Ashwater's machines are held together with the other half." (`js/khstory.js:92`) **[canon]** Gives the player the Dustrunner.

**Nim Tarry** — Tarry's Counter; Free Traders standing. The only merchant on the planet who can get anything, at a price set by how far it came.

## The cast web

Who connects to whom, for writers placing a new scene.

- **The berth, twenty-two years ago** — Tamsin logged it; one of its four is on the Meridian's roster; Odessa hid the ship.
- **The drowned tram** — Sprat's mother; Vessa's wheel brought it up; Tallant has the page.
- **The Hollow** — Tollo swept it; Vane was Choir in it; the reed whistle from it is in the Court's evidence room; Wenna remembers its catalogue.
- **The subject list** — Venn keeps it; Hale will not sell it; Moth is on it.
- **The scrip** — the Ratchets took it; Lusk changed it; Tibbet knows whose crest was on the strap.
- **The Grand Tamarind** — Ames announces it; Cobb dismantles it; Brisk cooks on it; Keelside lives in it.
- **The buoy** — Odessa sends you; Vane keeps it; it predates the Dominion; its lamp key came off Old Sorrow (`js/inventory.js:91`) **[canon]**.

## H

> "If H calls your ship, answer. Ignoring H costs more than any fare." / "Do not mention H to the Dominion, and do not mention the Dominion to H." (`js/lines.js:398-399`) **[canon]**

**[open].** H is never seen, never met and never confirmed. Two theories circulate in-world and the game backs neither: that H is the last cut-out of the Listener courier network, and that H is Hessel, filing what it hears and occasionally acting on it. The second is better and must stay unproven. Writers: H may send work. H may not appear.

## Five-world casting boundary (2026-12-27 owner scope)

New local cast names and motives are proposed in the [campaign outlines](../GALACTIC_CAMPAIGNS.md), not confirmations of deployed actors. Keep Valech’s [approved biography](VALECH.md) unchanged; new offworld appearances are only optional procedural witnesses, never secret narrators or required authority. Independent local characters retain their motives, right to refuse and post-campaign lives. Distinct actor IDs must be namespaced and visually readable across mobile.
