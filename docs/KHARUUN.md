# Kharuun: a second planet

**Current main:** #103 adds all six registered regions and Acts IV–V to the existing Acts I–III and orbital facilities; #91 includes the Spare Strips. Full natural-play and device acceptance remains open. #114 regional/visual work and dedicated descent/HUD correction remain unmerged. [Current handoff](../HANDOFF.md#current-release-and-active-work-2026-12-27).


A desert frontier world, reached from Veyra through the existing skip-drive/orbit mechanic. Inspired by the environmental atmosphere of Tatooine, the wilderness exploration of Red Dead Redemption 2, the faction-driven storytelling of Fallout: New Vegas and the planetary discovery of No Man's Sky — nothing copied, all names and places original. Unlike Veyra, Kharuun is a horizontally expansive, predominantly ground-based open world: no stacked districts, no underground level network.

This document is the planetary design for all six regions and the five-act campaign. The original regional implementation began with Ashwater, Verdant Wells and Forgotten Reach (#66); all six and Acts I–V are now on main after #103, pending ordinary-control browser and hardware acceptance; see [HANDOFF.md](../HANDOFF.md) for implementation status and [QA_REPORT.md](../QA_REPORT.md) for evidence. Full Kharuun content is step 8 of the [master sequence](../ROADMAP.md#master-development-sequence), after the reusable fleet and orbital systems and Veyra campaign work.

## The six regions (provisional names)

1. **Ashwater** — frontier settlement and spaceport, built on the edge of a dry basin around a cistern that has not filled in two years. The player's point of arrival and the hub for the other five.
2. **Glass Expanse** — open desert given over to the wrecks of old orbital drops; glassed sand where something burned hot enough to turn it to panes. Salvage over survival.
3. **Redscar Canyon** — a network of wind-cut canyon trails, red stone, flash-flood washes; outlaw camps in the overhangs where patrols don't fly.
4. **Verdant Wells** — the planet's water, in a handful of spring-fed terraces; farming communities who trade water rights the way Veyra trades credits, and who everyone else on Kharuun depends on.
5. **Forgotten Reach** — ruins older than any settlement here, part-buried in sand; Listener presence, echoes of the Hush, the reason the Dominion has a quiet interest in a world otherwise not worth their trouble.
6. **Irongrave** — a spacecraft scrapyard turned boomtown; where Ashwater's water goes when there isn't enough, and where the Dominion's meters are read.

Ashwater and Verdant Wells are built; Forgotten Reach is implemented on the regional branch. The desert it stands in is a sketch of what Glass Expanse would be, at the scale the prototype's budget allows — not a claim that the other region exists.

## The campaign: "The Thirsting World" (provisional title, five acts)

A planet defined by water scarcity, caught between Dominion metering, Verdant Wells' leverage over everyone downstream, and something old under the sand that the Hush remembers and the Dominion would rather it didn't.

1. **Ashwater runs dry.** The player arrives (by whatever Veyra-side reason sends them) to find Ashwater's cistern empty and the Dominion's water meter reading numbers nobody trusts. Introduces Ashwater, its three leads, and the choice the prototype's mission already poses in miniature: cut the Dominion's meter loose, or rig it to read dry and buy time quietly.
2. **The price of water.** Verdant Wells will sell, at a price that moves every other region's politics. The player brokers, or doesn't, and Redscar's outlaws and Irongrave's scrappers start taking sides.
3. **What the Reach remembers.** Forgotten Reach's ruins turn out to predate everyone's claim on the water; the Hush is involved, and so is a Dominion survey team that would rather the ruins stayed forgotten.
4. **Irongrave's ledger.** The scrapyard town holds the real accounting of who has been shorted and by how much; a reckoning, not necessarily a fight, with whoever has been skimming.
5. **The Thirsting World.** The planet-wide consequence of every earlier choice: whether Kharuun's water is metered, brokered, or freed, and what that does to its standing with the Dominion and the Hush both — mirroring, at planetary scale, the standing/alignment systems Veyra's campaign already uses.

Acts 1 and 2 have mission code (`khstory.js`, `khact2.js`), and Act 3 is implemented in `khact3.js` and merged with #66. Acts 4 and 5 are future work; do not claim that the desert sketch is a completed Glass Expanse or that a region outside the current terrain is built.

### Act 3 — What the Reach Remembers

After the existing Hadda closing payment for Act 2, speak to Hadda again to accept the Reach inquiry. Follow the now-mapped ground road north from the east road, or use the Reach landing site. At the Wind Ledger visit keeper Maera Kett, inspect the ringing arch, uncorroded metal plate and listening relief (in any order), compare actual observations with licensed surveyor Tev Dain, and settle who can retain/copy the record. The wrong inference may be reconsidered; neither Hush powers, Veyra progression nor a faction membership is needed. Hush-aware dialogue recognizes a resemblance without resolving the origin. The three alternatives independently affect standing and alignment and change the keepers’ dialogue. Return to Hadda for 620 credits once. Explore the local market with Perr Tann, then take Maera’s optional three-lamp field survey for 180 credits and a repair kit, paid once. All interactions and regional activity persist in optional Format-2 `kharuun.act3`; completed Acts 1–2, planetary travel, orbital earnings and Veyra state are untouched.

**Overnight Hour 3 (draft #91): The Spare Strips.** After filing Maera’s field survey, optionally consult Perr about one finite case of replacement witness strips. Lend them to road crews or keep them for the next Reach storm comparison; Perr acknowledges the previous canal bargain or fight. The objective and marker lead to his existing market, where normal shopping remains available. One small trader-standing effect and a journal entry persist; Maera, Perr and Hadda all acknowledge the decision. No additional credits, XP, water rights, source claims or Hush evidence change. Optional Format-2 `act3.lampPlan` is validated; old completed surveys remain unopened. See QA for tests and unverified ordinary input.

The Reach is a small settlement and stone sanctuary inside the existing stadium-shaped landscape, not a new planetary zone. Its roughly 760 m connecting road ends in the settlement square, with a separate landing pad, sheltered traders, field lamps, and a walkable, collision-authored court. Its antique structure echoes Veyra’s halls, but no one identifies its builders, its purpose, or what it listens to. The next regional milestone is Act 4 with Irongrave’s ledger; Glass Expanse, Redscar Canyon, Irongrave and Act 5 remain outstanding. The voluntary connection to Veyra stays optional.

**Act 2 as built.** Hadda sends the player east once the cistern fills. At Verdant Wells, Steward Ondrea Vael (the Reckoning) sets the player on the north canal, where Pike Hollin (sluice-keeper) names the Cinder Line, Redscar outlaws, as the ones tapping the weir. At the weir the choice is a fight or a bucket-a-day bargain; Ondrea pays differently for each (700 against 450 credits, different standing), and Hadda hears the terms and pays 350. Sera Quillon runs the Wells' market (merchant `sera`). The choice is saved in `G.flags.kharuun.act2.choice` so later acts can read it. Verdant Wells is a stadium-shaped extension of the playable ground east of Ashwater: `khland.js` `fence`/`axisDist` bound it, `greenness` and the terraced hill make it green, `khwells.js` draws the settlement into its own group that is hidden beyond 1500 m.

## Architecture notes for continuing this work

- On main, `js/kharuun.js` registers its physical boundary (`KPOS` and `KR + 500`), launch altitude (`KTOP`), chart and skip data, settlements, and surface and campaign hooks. The main baseline has separately registered Veyra and Kharuun orbits; the Reach reuses the existing Kharuun surface registration. The shared interface is documented in [CONTRACT.md](../CONTRACT.md#planetary-registration).
- Keep terrain behind the `kharuun` zone and reuse the height-function provider in `js/world.js`. `khscene.js` owns scene resources and releases them when leaving. Use the existing settlement and content patterns unless a new region genuinely needs a different coordinate space.
- `khstory.js`, `khact2.js` and `khact3.js` own their dialogue and optional local state in `G.flags.kharuun` and its `act2`/`act3` namespaces. Preserve these keys for format 2 compatibility. The local campaign registration dispatches both acts and pauses the main campaign during the visit. Verify the full trip and chapter fixtures before extending the remaining acts.
- Reuse standing, commerce and ground vehicle systems. Kharuun’s distinct orbit, facilities and dispatches are already on main (#61); do not duplicate them. Build on the reusable fleet milestone and the Connected World Dustrunner extraction.

### Acceptance (regional branch)

```sh
node tests/suite.cjs --tier=1 node-kharuun-reach node-kharuun-state node-orbital-expansion node-universe node-vehicle-state node-rover node-saves node-commerce node-mapdata --json
VB_HARDWARE=1 node tests/suite.cjs --tier=2 kharuun kharuun2 planet-travel saves --json
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
python3 -m http.server 4173 --bind 127.0.0.1
```

In the playable local URL, use ordinary controls with a copied save after Act 2. Start Act 3 from Hadda, drive the Dustrunner along the actual north spur from the east road and back (desktop and physical mobile touch), stop/park/dismount at the Reach, walk the whole site and inspect the three ruin points. Check a wrong inference leaves the step playable; choose each settlement on independent slots, close the account, and complete the field survey. Verify collision barriers, aircraft land/launch at the pad, marker/map navigation, reward and standings, shop stock/trade, death/Continue before and after custody, vehicle position, and departure to Kharuun orbit and return. Capture at least approach, ruin, market and map from ground and air, and the before/after save state. Ensure an old Act 1/2 slot (without `act3`) remains unchanged until the player accepts the work. Preserve all existing mobile/desktop ceilings; no browser or hardware claim is made from the deterministic fixture.

### Orbital follow-up: Copper Ledger

The distinct orbital station and optional water-witness record connect Ashwater's closed account to an ordinary commercial ledger without modifying Act I–III progression. Two independent dispatches, public commerce, a sparse ore field and the merged #73 shared sky use the shared architecture. See [Fleet and orbital foundations](FLEET_ORBIT.md#kharuun-orbital-expansion-copper-ledger-station). Future Acts IV–V lore remains unchanged.

Sundial Works extends the independent orbital economy with an ordered two-site civilian witness contract and a separate optional transit copy after Act III. It never changes the Reach's custody choice or evidence. See [Fleet and orbital foundations](FLEET_ORBIT.md#kharuun-orbital-expansion-sundial-works).

### Five-world campaign links (proposed, no implementation)

The [galactic campaign design](GALACTIC_CAMPAIGNS.md#campaign-2-kharuun--who-controls-access-to-water) preserves the five-act sequence and provides the Act 4–5 outline and downstream consequences. Do not turn the Reach into a prerequisite for another world. Water settlement, consent and trade receipts can later seed a local delegation in The Convergence even if Valech is absent. No other world gains ownership of a water right through a copied record. #81 Sundial Works/Three Witnesses is merged on main `f9e8b50`; ordinary browser/device acceptance remains outstanding. The orbital receipt is optional evidence, not a replacement for regional Act 4–5.

### Milestone 8 implementation checkpoint — six registered regions and Acts IV–V

Glass Expanse, Redscar Canyon and Irongrave are now registered settlements in the existing basin. Each has terrain flats, connecting road, public landing point, collision-authored two-batch architecture, local witness and neutral supply market. The original Ashwater, Wells, Reach, and Dustrunner paths remain intact. After Act III, Hadda offers a three-region receipt inquiry; the yard verdict distinguishes a duplicate fee from a claim about an individual. Audit, restitution or withdrawal are persistent local remedies, followed by a three-region witness route and metered, brokered or freed stewardship. The final settlement may be acknowledged at Sundial Works without modifying earlier custody, ownership or rewards. All choices are local and old saves gain no compulsory progression.

The new names of local functionaries are working content; the earlier lore remains authoritative. The mystery's builders, purpose and nature remain unresolved. This checkpoint does not add new core systems. Rendered play, hardware ceilings and richer site art, independent region activity loops beyond existing commerce and the campaign, and broader orbital parity remain outstanding. See QA and HANDOFF.

After the water sitting, each region offers an independently saved local favor: Glass Expanse's returned salvage tag, Redscar's dated wash reading, and Irongrave's reclaimed fittings. These branch in how the local record is retained; relationship and supplies are earned once and all neutral merchants stay accessible. The shared asset library supplies near-only decorative working objects, without replacing collision-authority geometry. Sundial acknowledges all three outcomes after the separate Reach transit record; no additional orbital payout or jurisdiction follows.

### Overnight Verdant Wells expansion — Aureate Terrace and Highwater Court

Started from `eaf475e5c1266a0b762a1ff818479cfca56b5597`. The existing six regions and five-act campaign remain the authority; no existing desert mission, entrance, asset or recovery ID is replaced. The broad [official Naboo reference](https://www.starwars.com/databank/naboo) informs elegant classical landscape and civic stewardship in the green country, not copied locations, models, characters, architecture or lore. [Knights of the Old Republic](https://www.starwars.com/games-apps/knights-of-the-old-republic) informs consequential local dialogue, not copied plot or music.

Two additional native registered districts build on Verdant Wells rather than inventing another planet: **Aureate Terrace**, the eastern spring cooperative market, and **Highwater Court**, an independent civic watershed forum. Each has dedicated actual landing/recovery IDs, sampled dry approach roads, crowds on authored clear nodes, walk-in limestone/domed civic hall, merchant and furnished purchasable residence, gardens, decorative fountains and distinct signage. Highwater also has a sculpted two-tier water cascade. New pavement follows the same analytical terrain and grade used by the rover and pedestrians, with green moisture blending into adjacent terraces. Assets include actual existing project-licensed table sets, command consoles and deck lamps through the bounded near lease pipeline (no external downloads). The existing desert globe retains its ochre geography with a narrow spring-fed verdant geological region; no duplicate shared sky or renderer.

**The Common Step** is a three-chapter investigation available after the existing water sitting (Act V complete). Vela Norr and Oren Vale compare two public records, select a custody method, choose a maintenance priority and decide the local commercial/civic term. It does not reassign anyone's water rights, contradict the existing basin settlement, require a Hush revelation or force another planet's campaign. Choices affect persistent relationships and posted market terms, a unique credit/XP reward, optional recurring contact and a returnable two-location daily delivery register. Both districts have local merchants and property offers, with two unmarked field notes as unique discoveries. No new unrelated combat/physics, paid service, music or external assets.

Focused deterministic acceptance: existing `kharuun-frontier.mjs` passes the five-act outcomes and all eight actual registered recovery sites; new tests exercise all 12 choice alternatives, physical actual rover travel on both new road directions, foot routes into both halls/markets/guesthouses, unique rewards, existing state and save migration, native commerce registration, recurrence and both discoveries. `kharuun-state.mjs`, `kharuun-reach.mjs`, `asset-places.mjs` (including actual new near leases and protected prompts), and `five-worlds.mjs` pass. Static module link check passes. Matching orbital/desert/green fixed captures and ordinary desktop/mobile quest, actual shop and property acceptance are implemented as focused browser tests, but hosted results and independent visual critique are still pending. Physical device performance and full planetary parity not claimed.
