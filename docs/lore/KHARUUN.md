# Kharuun

The regions, the five-act campaign and the architecture for building them are in **`docs/KHARUUN.md`**, which is an approved design and is not restated or revised here. This file holds only what that document presupposes and does not state: who these people are, how the place came to be, and why a second planet is politically different rather than merely drier.

**Current build (2026-12-25):** Ashwater (Act 1) and Verdant Wells (Act 2) are both live; `docs/KHARUUN.md` §"Act 2 as built" **[canon]**. Acts 3-5 and the remaining three regions (Glass Expanse, Redscar Canyon, Irongrave) are design only.

## 1. The difference that matters

Veyra is **vertical, counted and crowded**: forty billion people, an allocation for each, and a state whose instrument is the census. Kharuun is **horizontal, uncounted and empty**: a few thousand people the Dominion settled precisely because it did not have to count them, and whose instrument is a meter on a pipe.

The pairing is deliberate and should govern every Kharuun scene. On Veyra the Dominion's power is *knowing who you are*. On Kharuun it is *owning the only thing you drink*. Same state, two grammars. A player who has learned to fear a clerk arrives somewhere a clerk would be a relief.

Kharuun is also the setting's one place where the ground is the ground. No pillars, no altitude, no licence to be high up. A Veyran standing in the open on Kharuun is standing on dirt for the first time, and it should be written as mildly horrifying.

## 2. How it came to be

Settled from the Kharuun Survey of FR 815 (`HISTORY.md` 10) for metals Veyra had already melted and water Veyra was drawing faster than the aquifer returned. **[proposed]**

It was never a colony with a founding myth. It was a utility, staffed: condenser crews, drill crews, a spaceport to ship out of. Nobody was sent to make a life there and everybody did, which is the whole temperament of the place. Ashwater's ring wall is scavenged plate (`js/khscene.js:259`) **[canon]**; the town is "held together with the other half" of its own machines (`js/khstory.js:92`) **[canon]**. Veyra mends because it must; Kharuun improvises because nothing is coming.

**The Dominion's position here is thin and entirely leveraged.** There is no garrison, no Court, no posts — one meter on the condenser mast's feed pipe (`js/khscene.js:284-294`) **[canon]** and the certainty that troopers will come if it is cut (`js/khstory.js:63-68`) **[canon]**. That is the whole occupation. It works because water is not optional.

## 3. Water

Veyra's scarcity is an allocation problem on top of an enormous aquifer. Kharuun's is real: a dry world with condensers, a handful of spring-fed terraces, and cisterns. The cistern in Ashwater's square has not filled past a third in two years (`js/khstory.js:80`) **[canon]** and "somewhere out past the gate, our water is being taken, metered, or both" (`js/khstory.js:80`) **[canon]**.

So on Kharuun, **water is the currency and credits are the souvenir**. A debt is measured in litres. Hospitality is a cup, offered immediately and refused only as an insult. The Last Ladle (`js/khscene.js:203-210`) **[canon]** is a hall named for the bottom of a vessel, which is a frontier joke about the end of generosity.

Verdant Wells' leverage over everyone downstream, and Irongrave's position as where the water goes when there is not enough, are set out in `docs/KHARUUN.md` §§1-2 **[canon]**. The bible adds only the custom that makes them dramatic: **water rights are inherited, and selling them outright is taboo rather than unlawful.** Rights are lent, witnessed and receipted; a region that sells has, by local reckoning, stopped existing. The approved design is explicit that the Wells trade rights and that act 2 is about selling (`docs/KHARUUN.md` §§1-2) **[canon]** — so the taboo is precisely what act 2 breaks, and the breaking is the drama.

**Act 2, as built, is exactly this breaking.** Steward Ondrea Vael sets the player on the north canal; Pike Hollin names Redscar outlaws (the Cinder Line) as the ones tapping the weir; and the choice at the weir is a fight or a bucket-a-day bargain, saved in `G.flags.kharuun.act2.choice` (`docs/KHARUUN.md` §"Act 2 as built") **[canon]**. The bargain is the lent-not-sold custom given a price: the Wells are not selling their rights outright, they are leasing a bucket a day under witness, which is why Ondrea pays more for it (700 against 450 credits) than for the fight — the Wells would rather buy the taboo's survival than win a fight that sets a precedent. Hadda, downstream, hears the terms and pays a third figure (350), because Ashwater's stake in how the Wells handle Redscar is real but smaller than the Wells' own.

## 4. The people

Three named, all **[canon]** from `js/khstory.js:25-26,48-50,80-97`, with motives proposed here:

- **Warden Hadda Roun**, well-keeper. "Warden" on Kharuun means keeper of a cistern. She measures the town's water twice a day and has the only record that disagrees with the Dominion's meter. **Wants:** the numbers to match, which would mean nobody is stealing. **Fears:** being the one who has to say they do not. Sends the player east to the Wells once Ashwater's cistern fills, and pays into the weir settlement from Ashwater's side (`docs/KHARUUN.md` §"Act 2 as built") **[canon]**.
- **Juno Karsh**, skiff mechanic, who hands the player the Dustrunner. The planet's competence, cheerfully stated. **Wants:** parts. **Fears:** nothing on the ground; everything about Veyra, which she has never seen and describes confidently.
- **Nim Tarry**, Tarry's Counter, Free Traders. Can get anything, at a price set by distance. The one person in Ashwater who could leave and has decided the margin is better here.

**Verdant Wells, all [canon] from `docs/KHARUUN.md` §"Act 2 as built"**, motives proposed:
- **Steward Ondrea Vael**, the Reckoning. Governs the Wells' water rights and sets the player on the weir problem. **Wants:** the taboo against selling rights outright to survive one more generation, which is why she will pay more for a lease than for a fight won outright. **Fears:** that Redscar's tapping becomes precedent, and precedent becomes market.
- **Pike Hollin**, sluice-keeper, north canal. Names the Cinder Line as the ones at the weir. **Wants:** the canal quiet. Knows the weir and the people on it better than Ondrea does, and is never asked.
- **Sera Quillon**, runs the Wells' market. The planet's second merchant, and the first sign that Ashwater is not the whole economy.

**Culture** **[proposed]**. Kharuun's identity is **improvisation**, not water-worship: a settled utility with no founding myth, where "half of Ashwater's machines are held together with the other half" (`js/khstory.js:92`) **[canon]**. Veyra's deepest value is *keeping* — maintaining a thing correctly. Kharuun's is *making it do*, and the two read each other as waste and as squalor respectively.

Four load-bearing customs, only one of which is about water:

- **Cairns.** Marker poles and stone piles on every road out (`js/khscene.js:299`) **[canon]**, added to by whoever passes, because an unmarked road after a storm kills people. Removing a stone is the local unforgivable act.
- **The witnessed pour.** Water lent between households is poured in front of a third party and written down. It is paperwork, not sacrament — a frontier that learned bureaucracy from a meter and now uses it on itself. Nobody offers a ceremonial cup; they offer a receipt.
- **Naming the wreck.** Every salvaged machine keeps the name of the hull it came out of, so a skiff is "two thirds of the Broken Back" and everybody can hear its history. Veyrans find this boastful; Kharuuni find Veyran repainting dishonest.
- **The ladle.** The Last Ladle (`js/khscene.js:203-210`) **[canon]** is named for the bottom of the vessel: to *be given the ladle* is to be the last served, said of someone who has been let down by distance rather than malice.

Names run shorter and blunter than Veyra's (Roun, Karsh, Tarry, Hadda, Juno, Nim), and Kharuuni call themselves **ground-side** and Veyrans **the stacked**. To say someone *reads dry* is to call them a liar, from the meter.

## 5. The Reach, and the older thing

`docs/KHARUUN.md` §1 establishes the Forgotten Reach: ruins older than any settlement, part-buried, with Listener presence and "the reason the Dominion has a quiet interest in a world otherwise not worth their trouble" **[canon]**.

The bible's one substantive addition, and the thread that ties the two planets **[proposed]**: the Reach's ruins are built by the **same practice** as Veyra's underworks — metal that does not rust and will not say why (`js/catalog.js:43`) **[canon]**, stone cut to ring, and masks with no mouth and very large ears (`js/catalog.js:56`) **[canon]**. Which means the Listeners did not invent anything on Veyra. They inherited a craft, and never said from whom, and may not have known.

There is no deep water under Kharuun to make an instrument of. Whatever the Reach was built to listen to, it was not a city's plumbing. **[open]** — the game does not answer what, on either world, and `SECRETS.md` §4 keeps it open deliberately.

The Dominion's interest is simpler than a mystery: the Quiet Office wants to know whether a damper can be built somewhere with no aquifer, because if it can, Veyra's is not a local measure.

## 6. Hooks already in the ground

For writers continuing the five acts, these exist in shipped code and carry weight:

| Object | Where | What it is for |
|---|---|---|
| The Dominion meter on the feed pipe | `js/khscene.js:284-294` **[canon]** | The occupation, entire. Cut or rigged in act 1 |
| The Broken Back, a wrecked hauler | `js/khscene.js:271-283` **[canon]** | How the first crews arrived, and what Irongrave is made of |
| The listening dish on the Needle | `js/khscene.js:295-298` **[canon]** | The **fifth** Listening Post. The fourth is Earshot Post above Veyra, "abandoned on paper, and visited far more often than that suggests" (`js/aloft.js:33`) **[canon]**. Act 3 |
| Hadda's second record | §4 above | The evidence act 4's ledger needs |
| Cairns on the roads | `js/khscene.js:299` **[canon]** | Navigation, custom, and a way to mark where someone stopped |
