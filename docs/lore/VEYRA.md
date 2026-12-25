# Veyra

A planet-city of forty billion people built upward off a single pumphead because the ground went sour nine hundred years ago (`HISTORY.md` 1-3). Its politics, its religion and its jokes are all about altitude.

## 1. Class is a measurement

The defining fact, and the one a writer must never soften: **in Veyra a person's standing is a number in metres, and everybody knows their own.** The districts have literal altitudes in the code (`js/districts.js:6-17`) **[canon]** and the bible treats them as the social scale they plainly are.

| y | Place | What the altitude means |
|---|---|---|
| to 4750 | The sky platforms: Drift, Tether, Skein, Earshot | Work, not residence. Rig crews on rotation; the highest-paid labour on the planet and the least able to go home |
| +260 | Canopy Gardens | Food grown under real glass. The only clean water that falls on anyone |
| +180 | Sovereign Court | The garrison. "ORDER IS SHELTER" |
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

- **The Offering Bowl**, a merchant at the Hollow (`js/merchants.js:93`) **[canon]**. Nobody runs it. People leave things and people take things, and both are understood as correct. This is as close to a temple as Veyra has, and it is a bowl in a ruin.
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

## 7. Codex entries the game still needs

`js/journal.js:81` lists three deep levels with no `CODEX` row (`CANON.md`, ledger). Proposed text, written to sit beside the existing entries:

```js
E('places', 'sumpward', 'Sumpward Reach', 'The long drain, going the wrong way. The Choir sings at a table down here and nobody asks what the words are for.'),
E('places', 'cross', 'Culvert Cross', 'Four culverts meet and argue about which way is downhill. Somebody has painted arrows. They disagree.'),
E('places', 'stillwater', 'Stillwater', 'The water stopped here a long time ago and has been listened to ever since. There is a door at the end, and something behind it files what it hears.'),
```

Also missing and proposed: the four sky platforms (`aloft.js`) and the Silt, Undercroft and Footings, which have blurbs in their own modules but no codex rows. Wording for those is in those modules and should be lifted verbatim rather than rewritten.

## 8. What the city is for, dramatically

Every campaign in `STORY.md` is the same question at a different altitude: **who is counted, and by whom.** Act I asks it of the sky (the Meridian counts ships). The underground campaign asks it of the floor (the Quiet Works counts people nobody else does). Kharuun asks it of a meter on a pipe. The answer the game must never give cleanly is that counting is the problem — because the Floor's own reply to being uncounted was to build a tally house.
