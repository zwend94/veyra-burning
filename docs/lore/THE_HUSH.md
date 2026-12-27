# The Hush

> "The quiet underneath the noise of the world. Those who can hear it can sometimes ask it to move things." (`js/journal.js:73`) **[canon]**

The setting's one supernatural element. Its distinctive identity, against every franchise the brief names, rests on four things: it is an **absence** rather than an energy; it is reached by **attention** rather than will; it is **local** — it is loudest where the city's water is under pressure, which is the bottom; and it was found by **pump crews**, not by an aristocracy of the gifted.

## 1. What it is

**[open].** The game never states it. Three candidate truths are written in `SECRETS.md` §4; one of them is never confirmed even there.

What the bible holds as the working description, true as far as anyone in the world can verify **[proposed]**: on a planet of forty billion voices there is a floor of silence that all that noise is pressed against, the way water is pressed by a column standing on it. Attend to that floor closely enough and the attention does work. You do not push the crate. You notice the crate so completely that it is where you noticed it.

Three consequences follow, and the whole system hangs off them:

1. **It is attention, so distraction defeats it.** This is why focus is a pool that empties and refills (`js/rpg.js:34`) **[canon]**, why Deep Breath is the root of the tree (`js/rpg.js:106`) **[canon]**, and why Pacify breaks the moment you hit someone — "Hitting one wakes it" (`js/rpgui.js:23`) **[canon]**.
2. **It is heard, so it has a range, and that range is earshot.** No adept has ever done anything at a distance. The Dominion built three relays to extend the hearing mechanically and got "a great deal" it understands "very little of" (`js/journal.js:54`) **[canon]**. Attention does not scale by antenna.
3. **It leaves a mark on the listener.** Adepts hum. They do not know they do it. Dannet Rove, nine days gone and back not remembering where, "hums without knowing" and "something still hums in him" (`js/underground.js:17,73`) **[canon]**. The hum is the tell the Silencers hunt by, and the raw material the Quiet Works takes.

## 2. The Hush finds you

The code is precise and unusual about this, and the bible treats it as doctrine: *"The Hush has not found you yet. Hush skills can be learned now but stay quiet until it does."* (`js/rpgui.js:114`, `js/inventory.js:26`) **[canon]**

So the Hush is not trained into a person and not inherited. It arrives. A student can learn every technique the Quiet Schools taught and have none of it work, for years, and then one evening near running water it does. The order never established why, and said so, which did not make them popular with the Collegium.

**[proposed]** What correlates, in the Listeners' own observation: proximity to the mains, work that requires listening (sluice crews, lamp-trimmers, dredge hands, sorters, automaton clerks who file by ear), and grief. The last was noted and not explained.

## 3. What it does, and what it cannot

Every power in the game is one of four verbs: **move**, **quiet**, **sense**, **lend**. Nothing creates. There is no fire, no lightning from nothing, no healing of the dead, no reading of thoughts, no sight of the future.

| In-world name | Verb | Code | What the world says |
|---|---|---|---|
| Deep Breath | — | `well` | "More focus, and it returns sooner." **[canon]** `js/rpg.js:106` |
| Push / Pull | move | `push`, `pull` | "Move people who would rather stay put." / "The same, towards you. Think first." **[canon]** |
| Listener's Leap | move | `leap` | "Jump as though the ground owed you." **[canon]** |
| Sense | sense | `sense` | "Feel people through walls, then the things they hid." **[canon]** |
| Long Second | quiet | `slow` | "Everything else slows down." **[canon]** — it is not time; it is you, attending faster than events |
| Mind Sway | quiet | `sway` | "Talk past a guard, or turn one." **[canon]** — suggestion, not possession |
| Quiet Shell | quiet | `ward` | "A bubble that stops bolts for a while." **[canon]** |
| Mend (Calm) | lend | `mend` | "Close your own wounds, and other people's." **[canon]** |
| Pacify (Calm) | quiet | `pacify` | "Ask a fight to stop. It listens." **[canon]** |
| Crush (Fury) | move | `crush` | "Close your hand. Something else closes too." **[canon]** |
| Chain Arc (Fury) | move | `arc` | "Anger that jumps from one armoured man to the next." **[canon]** |

Hard limits **[proposed]**, which no story may break:

- **Earshot.** If you could not hear it in a quiet room, you cannot touch it.
- **No creation.** Mend closes a wound the body could have closed; it does not regrow or revive. Arc moves anger through standing metal; it is not weather.
- **No minds.** Sway is a suggestion a person could have talked themselves into. It cannot extract a memory, and it cannot be used on someone attending as hard as you are — which is why it is useless against a Silencer.
- **No distance — except the instrument.** A person reaches as far as they can hear. The city's underworks are the one exception, because they are a single connected body: a hall can be heard from another hall (`SECRETS.md` §2). That exception *is* the plot. It is why the halls are worth burning, worth damping and worth sounding, and why the Dominion's only route to the same reach was three relays and a great deal of noise.
- **No future, no dead.** The dead do not speak. What answers in an empty hall is not a person, and the game does not say what it is.
- **It costs.** Calm "mends and quiets, and is much harder than it sounds at about the third insult"; Fury "works at once and sends the bill later" (`js/journal.js:77-78`) **[canon]**.

## 4. Calm and Fury are tempo, not morality

**The code currently disagrees with this section, and a reader will notice in ten minutes.** `js/rpg.js:114-117` **[canon]** gates Mend and Pacify to Calm and Crush and Chain Arc to Fury: healing and de-escalation on one side, damage on the other, which is morality-coded however the fiction argues. The smallest fix that keeps every existing node is one addition per side — a Calm power that costs someone else time (holding a fight still while a district is evacuated, say) and a Fury power that protects (a shout that puts everyone within earshot on the floor). That is a gameplay decision, recorded here as the lore's standing request. Until it is made, write dialogue to the fiction and expect the mechanic to undercut it.

The single most important thing to protect about this system. The axis runs Fury to Calm, −100 to 100 (`js/rpg.js:225`) **[canon]**, and skills on a side go dormant when it moves — "Dormant: your alignment has moved" (`js/rpg.js:263`) **[canon]**.

Calm is not good and Fury is not evil. Calm is **patience under provocation**: it pays later, holds more, and asks the adept to absorb harm that someone else will also absorb if they do not. Fury is **immediacy**: it settles the thing now, correctly, and the bill arrives attached to someone. A Calm adept who lets a post keep standing for another month has made a moral choice with a body count. A Fury adept who ends it this afternoon has made a different one. The game should never render either as the kind path.

The dormancy rule is the doctrine made mechanical: an adept is not a toolbox. What you have practised being is what answers.

## 5. What people believe it is

**[disputed]** — all of these are held sincerely by someone the player can talk to.

| Who | Account |
|---|---|
| The Gutter Choir | A held breath. Something under the city is not breathing out, and the hymns keep it comfortable |
| The Orrery Collegium | A physical property of the confined aquifer — resonance, pressure, and an unmapped effect on attention. Dean Oriel can no longer teach this; the syllabus was cut (`js/missions.js:55`) **[canon]** |
| The Dominion, publicly | A folk belief of the lower levels, and a public-order category |
| The Quiet Office, privately | Real, uncontrolled, and a hole in the count |
| The Floor | The city's dead. There are a great many of them and they went down, not up |
| The Listeners | Did not say. See the Refusal, `HISTORY.md` 6 |

## 6. Training, such as it survives

The Quiet Schools taught three things in order **[proposed]**, and all three survive as practice rather than text:

1. **Sitting at the main.** A year of listening to pressurised water and reporting nothing. Most of the order's intake left during this.
2. **The cut.** "Cut it once. Listen. Cut it again." (`js/rpg.js:394`) **[canon]** — keystone-cutting from lumen glass, taught before any power, because a student who cannot hear a flaw in glass cannot hear anything else. The First Listener's Keystone "rings before you touch it" (`js/rpg.js:156`) **[canon]**.
3. **The verbs.** Move, quiet, sense, lend, in that order, on objects before people.

What was never taught was *why it works*, because the order did not know and would not pretend. The Choir's hymns are the only written technical material the order produced, and they are tuning instructions that read as devotional verse — which is why the Gutter Choir can still sing them perfectly and has no idea what it is doing.

## 7. The stillblade

> "A flat ribbon of light strung taut between a grip and a floating keystone. It rings like struck glass and can turn a bolt." (`js/journal.js:75`) **[canon]**

Not a Hush weapon: a Hush *instrument*. The keystone floats because it is being attended to, which is why a stillblade in the hand of someone the Hush has not found is a grip, a stone and a short length of nothing. It is a tuning fork that can also cut. Listener's Edge, the top of the blade tree, is "the blade sounds one clear note" (`js/rpg.js:103`) **[canon]** — the blade in tune with the hall it is standing in.

Keystones are cut from lumen glass (`js/inventory.js:98`) **[canon]**. A blank is "uncut stone that already wants to hum" (`js/catalog.js:42`) **[canon]**. The named stones — Quarry, Ballast, Sparrow, Mirror, Tether, First Listener's (`js/rpg.js:151-156`) **[canon]** — are not brands; they are the six cuts the schools taught, each with a different note.

Silencer blades are violet because the Dominion took the halls' lamp colour (`HISTORY.md` 14). A Silencer's blade is cut the same way, by people taught the same craft, which is the part nobody on either side enjoys saying aloud.

## 8. Forbidden knowledge and open mysteries

Held in `SECRETS.md`, listed here so no job spends one by accident:

- What the instrument does when played deliberately rather than kept in tune (§2).
- The third verse of the Choir's hymn (§3).
- What the Hush actually is (§4) — **[open]**, never answered.
- Who built before the Listeners, on Veyra and on Kharuun (§4) — **[open]**.
- Whether a Silencer can be turned (`FACTIONS.md` §5) — **[open]**.
- What answers in an empty hall. "Nobody comes here. Something still does the listening." (`js/journal.js:43`) **[canon]** — **[open]**, and must stay that way.

The new planetary scope keeps all eight sections and mystery limits intact. The proposed Open Measure on Elyndra is an independent civic/scientific philosophical practice, not a Listener history, a source of powers or an explanation of the Hush. Neither Chandra nor Habes requires or confirms Hush knowledge; no Convergence ending resolves it. See [five-world narrative architecture](../GALACTIC_CAMPAIGNS.md).
