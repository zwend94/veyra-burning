# Local life: the Concord Rows, the Long Drain Road, contacts and local work

Added on `feature/duet-roadmap-sprint` as new modules with small hooks. This page holds the design and the evidence.

| Part | Rules and data | In the game | Checks |
|---|---|---|---|
| Five neighborhoods between Halden and the Dominion Quarter | `js/concord-rows.js` | same file, streamed by `surface-network.js` | `tests/concord-rows.mjs` |
| Footings to Culvert Cross by road and on foot | `js/drain-road.js` | same file | `tests/drain-road.mjs`, `tests/road.mjs` |
| Gifts, favors, friend prices, kept-back stock | `js/bonds.js` | `js/contacts.js`, from Character, Factions | `tests/bonds.mjs` |
| One repeatable activity on each world | `js/local-work.js` | `js/work-boards.js` | `tests/local-work.mjs`, `tests/local-work.cjs` |

## Local work
- **Site lifecycle:** each world's work sites (Concord doors, tanks, reef beds, the Chandra petition stand, the Habes court table) are built on arrival and released when the player leaves that world: handles are removed from `G.handles` and their groups disposed. Arrival builds them again. Work state lives in the saved flags, so a release never changes progress.
- **Veyra, the Concord round:** five doors in order against the clock, on foot or driving; flying ends it. Three full-pay rounds a day. Goodwill lowers prices in the Rows. During an active round, speak to any of its five posts to review progress and the next stop, continue, or cancel without payment or goodwill. The timed route is transient: loading a saved slot (including Continue in the same city) clears unfinished progress and its navigation marker without payment; completed goodwill and rewards remain saved. Native `node tests/local-work.mjs` reproduces the prior same-city carry-over (one delivered door became two after Continue) and verifies actual five-post interactions, two Format-2 slots, cancellation isolation, no carried payment, the next legitimate 160-credit delivery, and retained goodwill. No new state or reward authority; ordinary browser and physical-device acceptance of the correction remain separate.
- **Kharuun, the water round:** 100 litres from a pump, losing one every 8 seconds of play. Four town tanks run down one litre every 75 seconds. A dry town charges more and a full one less.
- **Elyndra, reef tending:** read three beds a day and answer what each shows. Right answers grow a bed, wrong ones set it back; a grown bed can be cut. The coral on the bed is drawn at the size it has reached.
- **Chandra, the open petition:** one case a UTC day, three accounts, one of them from somebody who saw the thing itself. Public trust moves with each ruling.
- **Habes, the court season:** each house asks for a kind of item each day. Seeing one house costs a little with the other; both in a day, kept level, earns the Regent's supplement.

The contracts screen lists all five and can mark the one on this world. Each is announced once on arrival. Ordinary regional civilians acknowledge earned local work records (Concord goodwill, current local tank levels, reef bed condition, petition trust, court favor/seals). Different people retain the original chatter; emergency, campaign, and personal relationship lines keep their existing paths. Dialogue is read-only and requires no new save fields or AI service.

## Rules other work can use
- `commerce.js` `priceHooks`: a function of the merchant that returns a factor. All hooks together are held to 0.85 to 1.15.
- Stock terms accept `bond: [contact, stage, name]`.
- `tests/local-work.mjs` checks that the best standing everywhere never lets an item be sold for more than it cost.

## Favor availability
Deke’s favor needs the player’s existing owned airborne craft (ground or borrowed vehicles do not qualify). Moth’s favor requires positive heat. The Contacts sheet explains unavailable favors and their handlers refuse stale requests without starting the cooldown or consuming a benefit. The original successful repair, heat reduction, reward and cooldown remain unchanged. Native contacts/callback and Format-2 cooldown checks: `tests/bonds.mjs`; rendered/device acceptance is separate.

## Saves
Optional Format 2 fields only: `flags.bonds` and `flags.work`. Missing or damaged ones start afresh. Older builds ignore them.

## Zenith coverage
Contacts and the contracts list are live shared screens, so they work from the Zenith's own menus. The five activities are native
exceptions: each belongs to one place and changes that place.

## Not done here
- Moving whole districts to the masterplan's positions. That overlaps the integration branch and needs a survey for each pair.
- Capital ship and vehicle ownership, which the integration and capital passage branches own.
- Physical phone and controller checks.

## Evidence, 2026-12-27 (with main at `602fdb7` merged in)
- `node tests/suite.cjs --tier=1 node-`: 83 of 83.
- `node tests/local-work.cjs city`, `kharuun` and `worlds`: all pass in Chromium with software rendering. `worlds phone` passed before that merge.
- `node tests/budget.cjs phone` and `desktop`: see the pull request for the last run.
