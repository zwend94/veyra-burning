# Veyra

A planet-city of forty billion people built upward off a single pumphead because the ground went sour seven centuries ago (`HISTORY.md` 1-3). Its politics, its religion and its jokes are all about altitude.

## 1. Class is a measurement

The authorized metropolis Phase I may join districts through inhabited neighborhoods but preserves the meaning of altitude, institutions and district identities. Relocation has no canon effect until reconciled with those facts and verified in gameplay.

The defining fact, and the one a writer must never soften: **in Veyra a person's standing is a number in metres, and everybody knows their own.** The districts have literal altitudes in the code (`js/districts.js:6-17`) **[canon]** and the bible treats them as the social scale they plainly are.

| y | Place | What the altitude means |
|---|---|---|
| to 4750 | The sky platforms: Tether Spire, Driftmarket, Skein Rig | Work, not residence. Rig crews on rotation; the highest-paid labour on the planet and the least able to go home. Codex text is **[canon]** in `js/aloft.js:30-32` |
| +4750 | **Earshot Post** | A Dominion listening post, "abandoned on paper, and visited far more often than that suggests", with no residents and which "still hums at night" (`js/aloft.js:15,33`) **[canon]**. The fourth Listening Post, in plain sight above the city. What visits it is the Quiet Office (`FACTIONS.md` §1) |
| +260 | Canopy Gardens | Food grown under real glass. The only clean water that falls on anyone |
| +180 | Sovereign Court | The garrison. "ORDER IS SHELTER" |
| +180 | **[proposed]** Concord of Measures, The Tacet House, Legation Terraces | The Assembly, the Listeners' upper house and the envoys, on one deck with the garrison |
| +150 | Lantern Pier / The Quiet Ward | Pleasure and detention at the same height, two platforms apart, which nobody planned and everybody notices |
| +120 | Orrery Collegium | A roof fund that was cut |
| +60 | Glass Market | Awnings, two prices, a clock six minutes fast |
| +30 | The Anchorage | Civil departures. The height at which leaving is possible |
| 0 | Halden Terrace | Datum. Warm brick, loud cantinas, honest grease. The city measures from here, which is why the Terrace considers itself normal and everyone else peculiar |
| −240 | Ember Foundry | The city melts itself down. Where the heat comes from |
| −360 | Keelside | A liner nobody towed away |
| −480 | The Sump | Where things fall, including people, who then open shops |
| −620 | The Hollow | A ruined hall. Nobody comes here |
| −848 / −850 | The Undercroft / The Silt | Pump tunnels; a dredging works at the bottom of everything |
| −899 | The Footings | Streets on the floor of the city, round the foot of the Sump's pillar |
| −900 | The sour ground | The reason for all of the above |

Codex text for all of these is **[canon]** in `js/journal.js:37-55`; it is not restated here.

**Vocabulary** **[proposed]**: *up top* and *down the drain* are both literal and neither is polite. To be *licensed* is to hold height legitimately; to be *stacked* is to live above your allocation on someone's sufferance. *Datum* is a mild insult for a Halden attitude. The Floor says *the sky* the way a landlocked people says *the sea*.

## 2. The three cities

Veyra is administered as one place and lived in as three, which is the root of nearly every mission in the game.

**The licensed city (0 and above).** On the ledger, metered, allocated, policed. Water arrives; so does an inspector. Its characteristic emotion is the quiet grievance of people with something to lose.

**The working city (−240 to −620).** On the ledger and at the bottom of it. The Foundry, Keelside and the Sump do the city's heat, its breaking and its trading, and get the allocation left over. Its characteristic emotion is irony, which is why the setting's voice lives here.

**The Floor (−848 and below).** **Off the ledger entirely.** The Sovereign Act's census stopped at a depth and never resumed (`HISTORY.md` 12). The Silt, the Undercroft, the deep levels and the Footings are not oppressed by the Dominion so much as *not held by it*: no allocation, no inspection, no post, no record. This is freedom in the morning and abandonment by evening, and it is exactly why the Quiet Works takes its subjects from down here — they are the people nobody will miss on paper (`docs/UNDERGROUND_CAMPAIGN.md` §1) **[canon]**.

The Floor keeps its own count in reply. The tally house writes down every name, "even the ones that come back to argue" (`js/silt.js:19`) **[canon]**; the wall reads "NAMES WE FOUND" (`js/silt.js:144`) **[canon]**. A census the state refuses to take, taken by the people themselves, is the single most political object in the game, and it is a shed with a ledger in it.

## 3. Institutions

- **The Meter.** Allocation of water, air and heat by licence and altitude. The most present arm of government in anyone's day, and the least dramatic.
- **The Court and the prefecture.** Garrison, patrols, posts in eleven districts, detention at the Ward. Doors counted twice a night (`js/journal.js:47`) **[canon]**.
- **The Orrery Collegium.** The one institution older than the Dominion that the Dominion did not dismantle, because an educated clerical class is useful. It was cut instead: shelves emptied, Listener history removed from the syllabus (`js/missions.js:55`) **[canon]**. A brass sky turns over the quad, and the library "lends to anyone who brings things back" (`js/journal.js:46`) **[canon]**.
- **The berth-masters and the Anchorage.** Departure is a licensed act. Possession of an empty hold is suspicious (`js/lines.js:407`) **[canon]**.
- **The rooftop guild**, which "denies making these" (`js/catalog.js:72`) **[canon]**: climbers, runners and the city's unlicensed vertical transport.
- **The tally house and the lifts**, the Floor's two institutions, both maintained by subscription.

## 4. Religion and philosophy

No organised religion is named in shipped code, and the bible does not invent a church. What exists instead **[proposed]**:

- **The Offering Bowl**, a merchant at the Hollow (`js/merchants.js:93`) **[canon]**. Nobody runs it. People leave things and people take things, and both are understood as correct. This is as close to a living temple as Veyra has, and it is a bowl in a ruin.
- **[proposed]** **The Tacet House** (`js/metro-plan.js`), beside Sovereign Court: the one house the Listeners kept up in the light, for writing down water levels and teaching the first year. Seized in the Burning and reopened by the Dominion as a public lesson. The great hall and archive are open; the meditation and training doors have no handle on this side.
- **Keeping**, the Listener-descended practice: tending a light, a channel or a name. Vane's buoy, Dessa's fuses, Brisk's bowls, Cobb's careful dismantling. It is not worship; it is maintenance treated as a moral category, and it is the deepest value in the setting.
- **The Choir's hymns**, sung by people who no longer know they are instructions (`FACTIONS.md` §6).
- **The Dominion's civic creed**: order is shelter, be calm, be counted. Delivered without irony by people who have seen a district die of bad arithmetic.
- **Collegium rationalism**: the Hush is pressure and resonance, the Burning was a public-safety failure, and everything will be explicable in about forty years.

## 5. Everyday life

Time is kept in **bells** (`js/lines.js:388-405`) **[canon]** — the third bell, the fourth bell, shift changes — and shifts, not clock hours. Rent is an allocation. Food is salt-root stew, steam buns from a tin drum, drain eel ("do not ask which drain"), and, if you are very high up, a sunfruit grown under real glass (`js/catalog.js:8-31`) **[canon]**. Air filters are a traded commodity because "the lower levels breathe through these" (`js/inventory.js:101`) **[canon]**.

The weather is manufactured and nobody says so: heat from the Foundry, rain from condensation off the upper platforms, and a haze that thins with altitude. People above the Foundry complain about the smell; people below it are warm.

**Traditions** **[proposed]**: *Lantern Week* at the Pier, which is already a market event (`js/economy.js:18-35`) **[canon]** — a week of lights, nominally for the founding, actually a licensing amnesty the Pier has never admitted to. *Washing the bowl* at Brisk's, which is how Keelside extends credit. *Low numbers* — collecting the earliest-stamped Dominion collar badges, a hobby that is almost but not quite an insult (`js/catalog.js:51`) **[canon]**. *Bringing it back*, the Long Library's single rule, which Collegium people apply to everything in life and are insufferable about.

## 6. Getting about

Lifts, lanes and the Spindle, in ascending order of expense. The lifts are the city's nervous system and the Floor's chief political asset: five run down to the Footings and one stair to the Undercroft (`js/footings.js:21`, `js/deeps.js:2`) **[canon]**, and whoever holds a lift holds a district. This is why the underground campaign's chapter 10 is a fight over one (`docs/UNDERGROUND_CAMPAIGN.md` §5) **[canon]**.

Traffic lanes carry skycars and hired craft; hijacking one and giving it "new plates, new papers, a new and blameless past" (`js/hangar.js:215`) **[canon]** is an industry. The Spindle lifts mass to orbit and charges for it (`TECHNOLOGY.md` §3).

## 7. The codex is complete

An earlier draft of this bible claimed the three deep levels, the sky platforms, the Silt, the Undercroft and the Footings had no codex entries, and proposed replacement text. **That was wrong and the proposed text is withdrawn.** Every place in the game has an entry; modules register their own rows rather than adding them to `js/journal.js`, in two different shapes, which is why a grep of `journal.js` alone missed them:

| Place | Entry |
|---|---|
| Sumpward Reach, Culvert Cross, Stillwater | `js/deeplevels.js:57-59` **[canon]** |
| Tether Spire, Driftmarket, Skein Rig, Earshot Post | `js/aloft.js:30-33` **[canon]** |
| The Silt | `js/silt.js:23` **[canon]** |
| The Undercroft | `js/deeps.js:24` **[canon]** |
| The Footings | `js/footlife.js:17` **[canon]**, registered as a bare array rather than through `E()` |

Stillwater's shipped line — "a door with no handle on this side" — is better than anything this bible would have put there, and is the canonical description of the Listener hall's door. Writers: **check the place's own module before concluding the game lacks text for it.**

## 8. What the city is for, dramatically

Every campaign in `STORY.md` is the same question at a different altitude: **who is counted, and by whom.** Act I asks it of the sky (the Meridian counts ships). The underground campaign asks it of the floor (the Quiet Works counts people nobody else does). Kharuun asks it of a meter on a pipe. The answer the game must never give cleanly is that counting is the problem — because the Floor's own reply to being uncounted was to build a tally house.

The owner-authorized five-world expansion asks related questions elsewhere: whose observation may be taken (Elyndra), whose signature genuinely represents a vote (Chandra), whose privilege binds a duty (Habes). These are parallel questions, not extensions of Veyran sovereignty or origin mysteries. [Galactic](GALACTIC.md) and [campaign plans](../GALACTIC_CAMPAIGNS.md) keep their stories independent.

### Crown Ledger Yard and upper orbital panorama (working local additions)

The public Crown Ledger maintenance yard takes its licence from the Court but serves independent crews. Berth steward Meral Voss keeps departures and returns on the public record. A missing transit receipt is a small civic story about the gap between an empty hold and suspicion, not an amendment to Dominion authority, fleet chain of command or protected Hush revelations. The Iron Meridian remains the established flagship; the Aster Ledger, Measured Seal, Charter Frame, Common Measure and Archive Crown are non-mission exterior fleet identities. No new named faction, weapons system, real-world doctrine, campaign reveal or sovereignty outcome is implied.
