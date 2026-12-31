# Habes: the court, the fleet and the Lantern Drift

**Status: proposed (2026-12-28), for owner review.** Extends [the Habes design](../HABES.md) and the Habes row of [the galactic frame](GALACTIC.md) ("Does inherited privilege impose an enforceable duty?"). Everything here is original. The Kept Crown, House Aulren, House Tessivar, the Charter Office, Regent Mirren Ashvale, Archivist Sena Rell, Dara Vos and all three endings of *A Crown Held in Trust* are unchanged. The Hush is not mentioned on Habes and nothing here resolves any of its mysteries.

## What was taken from the reference, and how it was changed

The owner named the Hapes Consortium of the Star Wars Legends books as inspiration. This document was written from general knowledge of that bibliography's themes, not from a fresh reading or web research, and it takes themes only: no names, characters, dialogue, ship designs or plots.

| Theme in the reference | Habes translation |
|---|---|
| A hidden realm behind a nebula, closed to outsiders for centuries | The **Lantern Drift**, a slow luminous nebula that makes the approach hard to chart. Habes kept a closed register of approved pilots for three centuries; the charter opened it, and the old pilot families still resent it. |
| A hereditary monarch whose heirs are made and unmade by court intrigue | A **charter crown**: hereditary in principle, but every succession must be entered in two registers (the Crown's and the independent Charter Office's). The drama is about records, witnesses and who may read them, not assassinations. |
| Rival noble houses competing for royal favour | **Aulren** (land, water, gardens) and **Tessivar** (passage, ships, trade) both serve the public and both profit from vague rules. Lesser houses orbit them. |
| Political marriage as statecraft | A proposed **compact marriage** between an Aulren heir and a Tessivar heir, which would merge two houses' votes on the renewal council. Both heirs have their own views. |
| A ceremonial fleet that is also the realm's pride and threat | The **Fleet in Review**: court carriers and garden frigates that leave dock only for coronations and renewals. Who commands it during a vacancy is not written down. |
| Isolation versus engagement with a wider galaxy | Habes sells refits, hospitality and patronage to the other four worlds, and buys priority in return. Reformers want to publish those contracts; traditionalists call that betraying guests. |

## Places added by the 2026-12-28 visual reconstruction

- **The Crown Spire and the Residence:** the tiered royal residence behind the audience hall, its jade-capped spire visible from every region. Not yet enterable.
- **The audience hall:** coffered jade ceiling, three brass chandeliers, founders' banners, the throne on the dais, witness benches either side of a clear aisle.
- **Tessivar inner harbour:** a walled basin with three piers, moored craft, a glass-vaulted passenger terminal and a shuttle apron with its own control tower.
- **Silverfall:** the stratified cliff and the high falls behind the retreat, an observatory on its knoll, two hidden estates and pine slopes.
- **Quiet Isle lagoon:** a beach of cabanas and palms, villas over the water on a boardwalk, and a terraced resort hotel above the island road.
- **Aulren estates:** the stewards' manor with corner towers, two glasshouses, terraced fields and an orchard.

## The Fleet in Review (orbital scenery)

- **Coronet-class court carrier.** A lyre of two swept arms around a central keel, a three-tier palace stern and three crown spires. Built for coronations, not battle, but nobody is sure what it can do, and the houses would like to keep it that way.
- **Trellis-class garden frigate.** A slim hull carrying a glass garden dome amidships, grown from seed brought from the planet. Escort duty is an honour that the houses buy for their younger members.
- **Vesper-class ceremonial yacht.** A long swept hull with brass sail fins and a public gallery. The Amber Sill is the oldest still flying.

## Proposed campaign expansion: *A Crown Held in Trust*, part two

Starts only after the existing campaign's ending (any of `audit`, `joint`, `crown`) and reads that ending. No other world's campaign is required. Each chapter uses existing systems: talk, go-to and interact steps, the shared relationship values, standing, codex, residence and commerce.

1. **The Second Register.** Sena Rell finds that the founding charter had three signatories, not two. The third, a guild of harbour pilots from the closed-register era, was struck from the public copy. The player compares the palace archive copy with the Silverfall observatory's star-almanac copy, which recorded the signing as an event.
2. **A Compact of Two Houses.** Steward Halric Aulren and Lady Corvane Tessivar propose a marriage between their heirs, Wenna Aulren and Tarn Tessivar, which would settle the renewal council. Wenna wants to run the reservoirs, not a council seat; Tarn quietly supports the pilots. The player can carry letters, witness a public betrothal, or help either heir refuse it in public.
3. **The Pilots' Claim.** Descendants of the struck guild, led by the harbour master Odile Varre, ask for their seat. Tessivar fears losing its passenger monopoly; Aulren fears a third vote. Mirren Ashvale's own family history is involved: an Ashvale regent ordered the line struck.
4. **The Fleet Without a Master.** During the hearing the regent falls ill and the Fleet in Review is ordered to its ceremonial stations by an unsigned instruction. The player flies to the court carrier and its frigates, finds who wrote the order and decides whether to publish it. A flight sequence in the spirit of the owner's Rogue Squadron reference: escort a yacht through the Lantern Drift with the fleet as the backdrop, no combat required.
5. **A Crown Held in Common.** The renewal council meets in the audience hall. The outcome combines the first campaign's ending with the player's choices on the marriage, the pilots and the order. Three to five endings; each changes the regent's, the heirs' and the harbour master's relationships and leaves a lasting mark in the world (a third seat in the hall, a betrothal banner, a published fleet register).

**The other four worlds (Convergence hooks, no dependency):** Veyra's yards hold the court carrier's refit contract; Chandra's courts are asked to rule on the pilots' claim and Habes refuses; a Kharuun salvage crew found a Trellis frigate's lost garden dome; an Elyndra survey charted the Lantern Drift better than any Habes pilot. Each is an optional conversation or codex entry, never a requirement.

## Implemented renewal and petition dialogue continuity

The four existing renewal ending identifiers still follow the original choice matrix. Council accounts and revisits now explicitly state the recorded marriage, pilot disposition, fleet-order treatment and first-charter result independently; the Written Balance no longer implies a written pilot role when a seat was granted or a formal role refused. Witnesses remember the compact and pilot decisions, and each committed choice journals that decision before the existing save. The post-council First Petition acknowledges Wenna and Tarn’s individual recorded accounts without reopening their options; the enacted berth rule does not rewrite the earlier charter. No new progression stages, flags, rewards, faction gates, fleet interactions or world systems are introduced. The native court fixture verifies all 54 first-charter/renewal combinations, actual choice callbacks, saved journals, repeated visits and one-time rewards. Focused software Chromium `node tests/habes-court-recap.cjs` and `phone` passed the two previously incorrect combinations (pilots’ seat/sealed order, refusal/published order), via actual Use key/tap and visible council options, reread and once-only reward; stage and nearby placement are explicit fixtures, not full flight or physical-device tests.

## Activities outside the campaign (proposed)

- Pilots' contracts through the Lantern Drift (repeatable, existing contracts board).
- Harbour piers: chartered boat tours of the inner harbour as a paid leisure activity (existing commerce).
- Silverfall observatory: a nightly star reading that adds codex entries.
- Quiet Isle: lounging, dining and the existing card table, with resort regulars who remember the player's choices.
- A third residence on the lagoon boardwalk (existing property interface).

Implementation of part two waits until the Habes changes in pull request #150 (and #142) are on `main`, because those change the same story and landmark files.
