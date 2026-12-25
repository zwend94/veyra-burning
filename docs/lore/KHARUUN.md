# Kharuun

The regions, the five-act campaign and the architecture for building them are in **`docs/KHARUUN.md`**, which is an approved design and is not restated or revised here. This file holds only what that document presupposes and does not state: who these people are, how the place came to be, and why a second planet is politically different rather than merely drier.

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

Verdant Wells' leverage over everyone downstream, and Irongrave's position as where the water goes when there is not enough, are set out in `docs/KHARUUN.md` §§1-2 **[canon]**. The bible adds only the custom that makes them dramatic: **water rights are inherited and cannot be sold, only lent.** A region that sells its rights outright has, by local reckoning, stopped existing. This is why act 2's brokering is a moral event and not a transaction.

## 4. The people

Three named, all **[canon]** from `js/khstory.js:25-26,48-50,80-97`, with motives proposed here:

- **Warden Hadda Roun**, well-keeper. "Warden" on Kharuun means keeper of a cistern. She measures the town's water twice a day and has the only record that disagrees with the Dominion's meter. **Wants:** the numbers to match, which would mean nobody is stealing. **Fears:** being the one who has to say they do not.
- **Juno Karsh**, skiff mechanic, who hands the player the Dustrunner. The planet's competence, cheerfully stated. **Wants:** parts. **Fears:** nothing on the ground; everything about Veyra, which she has never seen and describes confidently.
- **Nim Tarry**, Tarry's Counter, Free Traders. Can get anything, at a price set by distance. The one person in Ashwater who could leave and has decided the margin is better here.

**Culture** **[proposed]**: cairns and marker poles on every road out (`js/khscene.js:299`) **[canon]**, built by whoever passes, because a road unmarked after a storm kills people — the Kharuuni equivalent of Veyra's *keeping*. Names run shorter and blunter than Veyra's (Roun, Karsh, Tarry, Hadda, Juno, Nim). Striped canopies, sandstone, a broken ring and a pale moon overhead (`js/khscene.js:316-320`) **[canon]**. To say someone *reads dry* is to call them a liar, from the meter.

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
| The listening dish on the Needle | `js/khscene.js:295-298` **[canon]** | A fourth Listening Post nobody on Veyra lists. Act 3 |
| Hadda's second record | §4 above | The evidence act 4's ledger needs |
| Cairns on the roads | `js/khscene.js:299` **[canon]** | Navigation, custom, and a way to mark where someone stopped |
