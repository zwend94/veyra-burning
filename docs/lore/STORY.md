# Narrative architecture

Current [owner order](../OWNER_SUPERSESSION_2027-01-01.md): the first major campaign after the tutorial is Liberation of Veyra; [The Convergence](../CONVERGENCE.md) remains a later independent campaign. Default Open World preserves released-content access in new and existing saves. The original Act I narrative and mission evidence below describe shipped content pending modular adaptation, not a compulsory sequence.

Five independent planetary campaigns and a sixth overarching campaign ask related questions of authority and consent. Veyra Acts I–III and the City Beneath continuation, Kharuun Acts 1–3 and their registered orbits are implemented on main; #80's premium prologue, #81's orbit and #82's Zenith expansion are merged on `f9e8b50`, not a claim of production readiness. [Galactic campaigns](../GALACTIC_CAMPAIGNS.md) reconciles the existing playable story and proposed new planets, Convergence and consequence design under the owner-approved [scope amendment](../ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md). This file is authoritative for *when* a fact may be revealed, not a duplicate mission specification.

## 1. Act I, as shipped

The merged historical cinematic prologue, The Uncounted Run, precedes the existing opening without altering the eight chapters, the Hush revelation order, or Kharuun’s independent campaign. The years-later introduction and role of the historical relay crew are defined in [Prologue handoff](../PROLOGUE_HANDOFF.md); no personal knowledge is carried into Carnivorous’s later choices.

Eight original chapters, **[canon]** (`js/missions.js`), remain the stable chapter and checkpoint IDs. The original optional-lines-only direction was superseded by the owner's 27 December Act I/Hush expansion. [Hush Bible implementation checkpoints](../HUSH_BIBLE.md) describes the new-game-only nested additions; legacy saves without the new route record retain the original route. The table below preserves original chapter obligations and the revelation matrix continues to apply.

| # | Title | What it is | What the universe adds |
|---|---|---|---|
| 0 | Grease and Gravity | Collect the Kestrel, deliver a crate | The crate is seedlings for the Canopy: the lowest pilot in the city running food to the highest garden |
| 1 | The Broken Compass | Brannik, Tamsin's pitch, troopers at the door | Recruitment is a conversation in a bar that is interrupted by the state, which is the Kindling's entire thesis demonstrated |
| 2 | Break Atmosphere | Climb, dock the Long Patience, report to Varro | The player's first time above the licence line |
| 3 | First Blood | Escort refugee haulers off the Sump lift | They are coming *up* out of the deep city. The first sight of the Floor as people |
| 4 | Put Out Its Eyes | Destroy three relay dishes | The Listening Posts: the Dominion's attempt to hear mechanically (`THE_HUSH.md` §1) |
| 5 | Black Cargo | Copy the Meridian's codes at a Court terminal, lose heat, take them to Moth | Moth now holds the most dangerous object in Veyra on a bench |
| 6 | Belly of the Beast | Four shield generators, dock, plant the charge, run | The Halo is what makes the lid a lid |
| 7 | Meridian Falls | The battle line, the exposed core, back to Varro | "The Iron Meridian burned for two nights over Veyra" (`js/missions.js:361`) **[canon]** — the title's third meaning |

**Act I's real subject**, stated nowhere in it and true throughout: the player spends eight chapters taking the sky and does not once ask what happens to the ground. Act III is the bill.

Alongside: **the Hush calling**, two chapters built (`js/missions.js:824-850`) **[canon]** — "What the Noise Hides" (the Sump grate, the Hollow, three echoes, the stillblade) and "Three Quiet Rooms" (the reed whistle at the Court, the counting cord at the Anchorage, the lamp key off Old Sorrow). Tollo sends the player to collect four keepsakes of the order from the four places the Burning scattered them, which is a memorial conducted as a fetch quest, and should stay exactly that understated.

## 2. Act II — "After the Fire"

`ROADMAP.md` Phase 3 **[canon]**: the Dominion sends Silencers; find three Listener halls, a surviving teacher, and build a second keystone; each hall is a traversal-and-puzzle space.

The universe supplies the teacher and the stakes **[proposed]**. The teacher is **Vane** (`CHARACTERS.md`), found by way of Odessa's dark buoy, which is already a conversation in chapter 7's dialogue (`js/missions.js:684-686`) **[canon]**. The three halls are the Hollow (y −620), the Listener hall in the deep levels (`js/deeplevels.js`, built) **[canon]**, and a third **on Veyra**, its place to be chosen when Act II is designed (owner's decision, 2026-12-26; `ROADMAP.md`, "Decisions on the amendment's contradictions", 1). The Forgotten Reach on Kharuun is no longer a required hall: it stays an **optional** cross-campaign connection, a place a player who has heard the halls can recognise, which neither campaign needs.

Act II's reversal: the player is not recovering a lost art. They are being taught by someone who believes teaching it is how the Burning happens again, and who is doing it anyway because the alternative is that it dies with them. The second keystone is cut by the player, to the rule — cut it once, listen, cut it again.

## 3. Act III — "The Quiet War"

`ROADMAP.md` Phase 3 **[canon]**: free the districts one by one, choose who governs Veyra afterwards, confront the Silencer captain, three endings from alignment and standing.

The universe's contribution is the shape of the choice **[proposed]**. The Meridian is down and the question is the ledger. Three claimants, which are the three powers that can actually run a column of forty billion people:

- **The Kindling** take the sky and have no constitution (`FACTIONS.md` §2). Varro governs because nobody else has a carrier.
- **The Traders and the Floor** want the count reopened and a seat written in — the Quiet Treaty's logic, already specified for the underground campaign (`docs/UNDERGROUND_CAMPAIGN.md` §6) **[canon]**.
- **The Dominion survives its own defeat**, because the Meter is the only body that knows how to allocate water to a vertical city, and somebody has to.

**The Kindling are owed an answer, not just a demolition.** A player told in Act III that the order the movement venerates killed several thousand people below the Foundry (`SECRETS.md` §1) has had a reason to care taken away. Tamsin or Deke must supply the reply — that the Listeners decided in private, and the Kindling would have to decide this in public — or the reveal spends the campaign's stakes instead of raising them.

The Silencer captain is the personal reckoning: an adept from the deep city, taught to hate what they hear, sent against an adept from the deep city who was taught to attend to it by the last person who knew how. Whether a Silencer can be turned stays **[open]** (`FACTIONS.md` §5) — the captain cannot be.

## 4. The City Beneath

Twelve chapters, four interests, three endings; the merged continuation preserves the approved design in `docs/UNDERGROUND_CAMPAIGN.md` **[canon]**. Actual route/flags and pending verification are in [Veyra campaign](../VEYRA_CAMPAIGN.md) and QA.

The bible changes nothing in it and supplies its background: why the Floor is uncounted (`VEYRA.md` §2), why the drains are an instrument (`HISTORY.md` 4), what the damper is trying to finish (`HISTORY.md` 14), who the Choir were (`FACTIONS.md` §6), what Venn is working from (`SECRETS.md` §1) and what the hymn's third verse says (`SECRETS.md` §3).

**Where it meets the main campaign:** the damper and the Silencers are both the Quiet Office. A player who has done Act II knows what a hall is for; a player who has done The City Beneath knows what the Dominion wants one for. Neither campaign requires the other and each makes the other land harder.

## 5. The Thirsting World

Five acts, six regions, designed in `docs/KHARUUN.md` **[canon]**. Acts 1–3 are merged (Ashwater, Verdant Wells, Forgotten Reach) with ordinary browser/hardware acceptance pending. Acts 4–5 and Glass Expanse, Redscar Canyon and Irongrave remain designs.

Background in `KHARUUN.md`: the Survey, water as currency, rights that may be lent and not sold, and the Reach's older construction. Act 2's weir choice is the lent-not-sold custom under pressure, not a break from it: the bargain it rewards best is a lease, not a sale (`KHARUUN.md` §3). **Where it meets the main campaign:** optionally only (owner's decision, 2026-12-26): the Reach echoes Act II's halls without being one, and the listening dish on the Needle (`js/khscene.js:295`) **[canon]** is the fifth Listening Post — the fourth being Earshot Post, 4,750 m above Veyra, abandoned on paper and visited anyway (`js/aloft.js:33`) **[canon]**.

## 6. Faction arcs

**[proposed]** Each is three to five jobs, available by standing, and each ends somewhere the player cannot be neutral.

| Faction | Arc | Ends at |
|---|---|---|
| Kindling | Varro's war versus Tamsin's city | Being asked to choose a successor before there is anything to succeed to |
| Dominion | Hale's small corruptions, then the subject list | What Hale will not sell, and what it costs him |
| Syndicate | Hand against Choir, brokered by Lusk | The hall: property or instrument |
| Traders | Carraway, the Founder's seal, a Floor seat | Whether neutrality survives the count reopening |

## 7. Companion quests

Five, specified in `CHARACTERS.md`: Tamsin's berth, Deke's list, Moth's name on the subject list, Sprat's strongbox and the tag wall, Vane's six cuts. Each is three parts, per `ROADMAP.md` Phase 3 **[canon]**, and each resolves without the player if ignored — a companion who waits forever for the player's attention is a quest-giver with feelings.

## 8. Discoverable history

Already in the ground, needing only a reader: the founding coin, the Listener alloy, the memorial mask, the Choir hymn sheet, the officer's signet with "a number where a name should be", the Listener chime that "rings when you are quiet near it", the liner bell, the paper sky chart (`js/catalog.js:49-58`, `js/inventory.js:83-91`) **[canon]**. Echoes in the halls, finds in the districts, the "NAMES WE FOUND" wall, Tallant's second ledger, Wenna's reconstruction, Hadda's second record.

**Rule:** a found object states a fact and never explains it. The explanation is somebody's opinion, and is obtained by carrying the object to them.

## 9. The revelation matrix

What the player may learn, when, and who already knows. Nothing in the right-hand column may be stated by a merchant, a rumour or a loading screen.

| Revelation | Earliest | Who knows it already |
|---|---|---|
| The Dominion was a water authority | Act I, from Oriel after a lecture | The Collegium, the Meter, anyone old |
| The Listeners lived at the bottom, not the top | Hush calling ch 1 | Tollo, the Floor |
| The drains are one instrument | Act II hall 1; The City Beneath ch 7 | Vane, Hessel, the Choir (without knowing) |
| Violet was the halls' colour before it was the Court's | Act II, from Vane | Tollo, Wenna, Vane |
| The Silencers are adepts from the deep city | Act II, first Silencer encounter | The Quiet Office, Vane |
| People are being taken from the Floor | The City Beneath ch 1 | Vessa, Dessa, Tallant, the Ratchets |
| The takers are paid in Dominion scrip | ch 2 | Lusk, Tibbet |
| The taken are alive and being listened to | ch 3-4 | Venn, Hessel |
| The listening feeds a damper on the halls' own channels | ch 5 | Venn; the Quiet Office |
| The hall can be played the other way | ch 7, via Hessel | Vane, who will not say it |
| What the Drowning actually was | Act III from Vane; **or The City Beneath ch 7 from Hessel, without Act II at all** | Vane, who worked it out. Hessel, which has the hall's own words filed and cannot tell what was wrong when it was said (`TECHNOLOGY.md` §5). The Quiet Office, in the wrong order (`SECRETS.md` §1) |
| What the Hush is | never on any of five worlds or The Convergence | nobody |
| Who built first, whether earlier practice is shared by ancestry or discovery, H’s identity, whether Hessel was found, whether a Silencer can be turned | never; **[open]** | nobody with authorized definitive knowledge |
| New planets’ archaeological observations and political choices | their local mission and actual discovery/consent | local witnesses; conclusions must not be encoded as Hush knowledge |
| Convergence diplomatic evidence | local permission and committed discovery or a present public substitute, in that order | signatories within their own jurisdiction; no new revelation authority |

## 10. Threads left running

For expansions, deliberately unfinished: the Reach's builders and Veyra's (`SECRETS.md` §4); whether a damper works without an aquifer (`KHARUUN.md` §5); what answers in an empty hall; H; Hessel; the three remaining Kharuuni regions; and the plainest one — if the Meridian falls and the Meter survives, somebody still owns the Spindle. The three new worlds address consent through civic practice, research and aristocratic duties, without explaining those old open threads. See [Galactic campaigns](../GALACTIC_CAMPAIGNS.md) for all five independent acts and the gated overarching design.

## Cinematic scene placement

[Galactic narrative and cinematic master](../GALACTIC_NARRATIVE_CINEMATICS.md) now maps actual local mission decisions to earned opt-in scenes. Every cue preserves this revelation timeline and should be reviewed against the actual registered story state. Existing accepted narrative gates are unchanged; no cinematic is a new source of secret or gameplay state.
