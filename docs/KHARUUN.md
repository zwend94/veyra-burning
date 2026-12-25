# Kharuun: a second planet

A desert frontier world, reached from Veyra through the existing skip-drive/orbit mechanic. Inspired by the environmental atmosphere of Tatooine, the wilderness exploration of Red Dead Redemption 2, the faction-driven storytelling of Fallout: New Vegas and the planetary discovery of No Man's Sky — nothing copied, all names and places original. Unlike Veyra, Kharuun is a horizontally expansive, predominantly ground-based open world: no stacked districts, no underground level network.

This document is the planetary design for all six regions and the five-act campaign. Two regions are built: Ashwater with its introductory mission (Act 1), and Verdant Wells with Act 2; see `HANDOFF.md`, "Kharuun", for what that covers and what has not been tested.

## The six regions (provisional names)

1. **Ashwater** — frontier settlement and spaceport, built on the edge of a dry basin around a cistern that has not filled in two years. The player's point of arrival and the hub for the other five.
2. **Glass Expanse** — open desert given over to the wrecks of old orbital drops; glassed sand where something burned hot enough to turn it to panes. Salvage over survival.
3. **Redscar Canyon** — a network of wind-cut canyon trails, red stone, flash-flood washes; outlaw camps in the overhangs where patrols don't fly.
4. **Verdant Wells** — the planet's water, in a handful of spring-fed terraces; farming communities who trade water rights the way Veyra trades credits, and who everyone else on Kharuun depends on.
5. **Forgotten Reach** — ruins older than any settlement here, part-buried in sand; Listener presence, echoes of the Hush, the reason the Dominion has a quiet interest in a world otherwise not worth their trouble.
6. **Irongrave** — a spacecraft scrapyard turned boomtown; where Ashwater's water goes when there isn't enough, and where the Dominion's meters are read.

Ashwater and Verdant Wells are built. The desert it stands in is a sketch of what Glass Expanse would be, at the scale the prototype's budget allows — not a claim that the other region exists.

## The campaign: "The Thirsting World" (provisional title, five acts)

A planet defined by water scarcity, caught between Dominion metering, Verdant Wells' leverage over everyone downstream, and something old under the sand that the Hush remembers and the Dominion would rather it didn't.

1. **Ashwater runs dry.** The player arrives (by whatever Veyra-side reason sends them) to find Ashwater's cistern empty and the Dominion's water meter reading numbers nobody trusts. Introduces Ashwater, its three leads, and the choice the prototype's mission already poses in miniature: cut the Dominion's meter loose, or rig it to read dry and buy time quietly.
2. **The price of water.** Verdant Wells will sell, at a price that moves every other region's politics. The player brokers, or doesn't, and Redscar's outlaws and Irongrave's scrappers start taking sides.
3. **What the Reach remembers.** Forgotten Reach's ruins turn out to predate everyone's claim on the water; the Hush is involved, and so is a Dominion survey team that would rather the ruins stayed forgotten.
4. **Irongrave's ledger.** The scrapyard town holds the real accounting of who has been shorted and by how much; a reckoning, not necessarily a fight, with whoever has been skimming.
5. **The Thirsting World.** The planet-wide consequence of every earlier choice: whether Kharuun's water is metered, brokered, or freed, and what that does to its standing with the Dominion and the Hush both — mirroring, at planetary scale, the standing/alignment systems Veyra's campaign already uses.

Acts 1 and 2 have mission code (`khstory.js`, `khact2.js`); acts 3 to 5 are the shape to build toward, written so a later session does not have to re-derive it.

**Act 2 as built.** Hadda sends the player east once the cistern fills. At Verdant Wells, Steward Ondrea Vael (the Reckoning) sets the player on the north canal, where Pike Hollin (sluice-keeper) names the Cinder Line, Redscar outlaws, as the ones tapping the weir. At the weir the choice is a fight or a bucket-a-day bargain; Ondrea pays differently for each (700 against 450 credits, different standing), and Hadda hears the terms and pays 350. Sera Quillon runs the Wells' market (merchant `sera`). The choice is saved in `G.flags.kharuun.act2.choice` so later acts can read it. Verdant Wells is a stadium-shaped extension of the playable ground east of Ashwater: `khland.js` `fence`/`axisDist` bound it, `greenness` and the terraced hill make it green, `khwells.js` draws the settlement into its own group that is hidden beyond 1500 m.

## Architecture notes for continuing this work

- Kharuun is a point (`KPOS`) with a radius (`KR`) in the same shared `space` zone Veyra's capitals already occupy (`js/khland.js`); a further region is more terrain and content behind the same `kharuun` zone, not a new zone per region, unless a region needs its own local coordinate space (in which case it is a new point/zone the same way Kharuun itself was added to Veyra).
- Terrain integrates with the existing box-based collision system through a parallel height-function registry (`setFloor`/`floors` in `js/world.js`), left untouched for `city`/`space`. A new region's terrain should use the same mechanism.
- Content stays out of `missions.js`'s shared NPC/dialogue tables by design (`js/khstory.js` talks to NPCs directly through `G.api.interact()` handles and `ui.choose()`); keep doing this for new regions so Kharuun's story never collides with Veyra's.
- The five-act campaign, if built, should follow the existing `missions.js` step-factory pattern (`talk`, `goTo`, `kill`, `stages`, etc.) referenced through `G.api` only, per `CLAUDE.md`'s rule for story code — or, if it is to stay as separable as the prototype's own mission, continue the self-contained pattern in `khstory.js` and accept the duplication.
- Standing/alignment for Kharuun's factions (traders, outlaws, Verdant Wells, the Dominion presence here) can reuse `rpg.js`'s existing `stand()`/`JOB_DEEDS` machinery; the prototype's merchant and mission reward already do (`R.stand('traders', 6)`).
