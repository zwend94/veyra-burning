# Local life: the Concord Rows, the Long Drain Road, contacts and local work

Added on `feature/duet-roadmap-sprint` from main, as new modules with small hooks. Shared records (HANDOFF, QA_REPORT, ROADMAP,
CHANGELOG) are left to the release integration, which is editing them now; this page holds the evidence until then.

| Part | Rules and data | In the game | Checks |
|---|---|---|---|
| Five neighborhoods between Halden and the Dominion Quarter | `js/concord-rows.js` | same file, streamed by `surface-network.js` | `tests/concord-rows.mjs` |
| Footings to Culvert Cross by road and on foot | `js/drain-road.js` | same file | `tests/drain-road.mjs`, `tests/road.mjs` |
| Gifts, favors, friend prices, kept-back stock | `js/bonds.js` | `js/contacts.js`, from Character, Factions | `tests/bonds.mjs` |
| One repeatable activity on each world | `js/local-work.js` | `js/work-boards.js` | `tests/local-work.mjs`, `tests/local-work.cjs` |

## Local work
- **Veyra, the Concord round:** five doors in order against the clock, on foot or driving; flying ends it. Three full-pay rounds a day. Goodwill lowers prices in the Rows.
- **Kharuun, the water round:** 100 litres from a pump, losing one every 8 seconds of play. Four town tanks run down one litre every 75 seconds. A dry town charges more and a full one less.
- **Elyndra, reef tending:** read three beds a day and answer what each shows. Right answers grow a bed, wrong ones set it back; a grown bed can be cut. The coral on the bed is drawn at the size it has reached.
- **Chandra, the open petition:** one case a UTC day, three accounts, one of them from somebody who saw the thing itself. Public trust moves with each ruling.
- **Habes, the court season:** each house asks for a kind of item each day. Seeing one house costs a little with the other; both in a day, kept level, earns the Regent's supplement.

The contracts screen lists all five and can mark the one on this world. Each is announced once on arrival.

## Rules other work can use
- `commerce.js` `priceHooks`: a function of the merchant that returns a factor. All hooks together are held to 0.85 to 1.15.
- Stock terms accept `bond: [contact, stage, name]`.
- `tests/local-work.mjs` checks that the best standing everywhere never lets an item be sold for more than it cost.

## Saves
Optional Format 2 fields only: `flags.bonds` and `flags.work`. Missing or damaged ones start afresh. Older builds ignore them.

## Zenith coverage
Contacts and the contracts list are live shared screens, so they work from the Zenith's own menus. The five activities are native
exceptions: each belongs to one place and changes that place.

## Not done here
- Moving whole districts to the masterplan's positions. That overlaps the integration branch and needs a survey for each pair.
- Capital ship and vehicle ownership, which the integration and capital passage branches own.
- Physical phone and controller checks.
