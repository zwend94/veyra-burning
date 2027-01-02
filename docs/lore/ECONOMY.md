# Economy

The price tables in `js/economy.js:9-16` are **[canon]** and set relative price only; they state no production and no need (`CANON.md`, ledger). This file supplies both, chosen to agree with every existing number. **No price changes are proposed.**

## 1. Money

**Credits (cr)** are the ordinary currency, and they are a *ledger* currency: a credit is an entry, and entries can be looked at. Hence the two chits in the item list, which are the setting's small masterpieces of economic writing:

- **Sealed credit chit** — "Somebody else's savings. Any trader will break the seal for you." (`js/catalog.js:58`) **[canon]** Bearer money, outside the ledger, at a discount.
- **Holed credit chit** — "Worth nothing as money. Worth something as luck." (`js/catalog.js:74`) **[canon]** A chit with a hole punched through it has been *cancelled by the Meter*, which is what happens to the balance of a person removed from the count. People keep them.

**Dominion scrip** is the second currency and the one that matters dramatically. It is issued for work the Dominion would rather not enter in the ledger, and the Quiet Works pays its takers in it (`js/underground.js:25`) **[canon]**. Scrip is traceable by issue run, which is precisely why the Ratchets' payment is the thread the underground campaign pulls. **[proposed]** Scrip can only be redeemed at a Dominion counter, so anyone holding it must either go to the state or sell it below face to Lusk, who counts everything twice.

On Kharuun, water displaces both (`KHARUUN.md` §3).

## 2. Why anything is scarce

**[proposed]** The answer is altitude, and it is the same answer as everything else in `VEYRA.md`.

Veyra sits on an aquifer of enormous volume (`HISTORY.md`, Era I), so water is not absolutely scarce — it is *lift-limited and allocation-limited*. Every litre must be pumped up nine hundred metres of pillar and every allocation is a licence. The same is true of breathable air in the deep levels (hence air filters as a traded good, "the lower levels breathe through these", `js/inventory.js:101`) **[canon]** and of heat, which is abundant at the Foundry and rationed above it.

So the economy's basic shape is: **plenty at the bottom of the column, licences at the top, and a pump in between that somebody owns.** Everything in the game that looks like greed is downstream of a building code from FR 243.

The code's own anti-exploit rules state the same thing in mechanics, and the bible treats them as in-world facts rather than balance: recent sales "squeeze every buyer", bounding what hauling can earn per hour (`js/economy.js:39`) **[canon]** — a market this size absorbs a trader's whole hold without noticing — and supply shops buy back "well under cost" (`js/commerce.js:84`) **[canon]**, because a stallholder's margin is the only thing between them and the drain.

## 3. The eight goods

All names and flavour **[canon]** (`js/economy.js:2-6`, `js/inventory.js:94-101`, `js/catalog.js:108-110`). Production and need **[proposed]**.

| Good | What it is | Made where | Wanted where |
|---|---|---|---|
| **Saltroot** | The staple, and the answer to how forty billion people eat | **Everywhere.** A vat crop grown in the warm water inside the pillars at every altitude: salt-tolerant, grim, and the one thing the city has never had to allocate. The Canopy's terraces grow the *best* of it, which is why it is cheapest there (0.7) — quality, not monopoly | Dearest where there is no pillar water to grow it in: the Silt and orbit (1.3) |
| **Coolant** | "Cold blue gel in a sealed can. Traders want it too." | Keelside, stripped from the liner; Cinder's own plant | The Sump, the Silt, the Canopy's glass |
| **Lumen glass** | Keystones are cut from it | Mined, then salvaged out of Keelside and the Sump's scrap | The Canopy, the Undercroft, every blade-cutter |
| **Medgel** | "Hospital stock, bought and sold by the crate." | Manufactured under licence above the Foundry — and sold out of the back of it. The Sump is the cheapest market in the game for medgel (0.75) because the Sump is where diverted crates land; Sable's table is downstream of that | The Undercroft (1.35), the Silt and Cinder Dock (1.3): the places a crate has to be carried to |
| **Quiet glass / Listener shards** | "They hum when nobody speaks. Customs dislike them." Illegal | The ruined halls — the Undercroft and the Sump are the source | The Canopy and Cinder Dock, as collectors' contraband, bought and never resold |
| **Red spice** | "Court kitchens cannot get enough of it." Origin **[open]** — the code does not say and this bible does not either | Reaches the city through the Sump, which is why it is cheapest there (0.75). Whether it is grown, synthesised or imported is deliberately unstated | Cinder Dock (1.3), for export to people who cannot get it, then the Canopy (1.15). The Court is its most famous consumer and has no market of its own: Court kitchens buy through Ysolde Carraway |
| **Air filters** | "The lower levels breathe through these." | Keelside, off the liner's plant | The Silt and the Undercroft |
| **Canopy silk** | "Light, costly and easily spoiled." | The Canopy | Cinder Dock, and anyone dressing to be seen |

**Quiet glass is the one good with a plot in it.** It is contraband because it is *the halls, broken up and sold*, it hums near anyone who is quiet, and the Dominion's customs stop it not for revenue but because every shard is a working piece of the instrument the Quiet Office is trying to silence. A player running quiet glass to the Canopy is smuggling relics to collectors; a player running it *down* is doing something else entirely.

## 4. The six markets

Price factors are **[canon]** (`js/economy.js:9-16`). Character **[proposed]**.

| Market | Keeper | What it is |
|---|---|---|
| **Canopy Gardens** | Ngozi | The only producer of *real* food and of silk, and a buyer of everything else at whatever the terraces will bear. Saltroot grows everywhere; a sunfruit grown under real glass is the luxury (`js/catalog.js:8-31`) **[canon]**. Buys quiet glass and does not sell it |
| **Cinder Dock** | the station trader | Free, unlicensed, and therefore the price of everything shipped. Hob's logs are a recipe |
| **The Sump** | Moth | Where salvage and diverted cargo become stock. The cheapest medgel, lumen glass and red spice in the game, and no questions above a certain volume. Everything the licensed city loses arrives here |
| **The Silt** | Vessa | Buys nothing, needs everything, pays in what the wheel brought up. The poorest market in the game by design |
| **The Undercroft** | Lusk | The contraband market. Counted twice |
| **Keelside** | Cobb | The liner, sold slowly. Coolant, glass and filters come out of a hull that must stay standing |

The six are quoted at the Spindle's market row, where "nothing is traded" (`js/orbitmarket.js:47`) **[canon]** — a board at the top of the tether telling the bottom of the city what it is worth today.

## 5. Events, customs and the raiders

Market events are **[canon]** (`js/economy.js:18-35`) and each is a one-line economic history: "Something is eating the saltroot beds." "The kilns forgot to stop." "A Dominion picket is sitting over the dock. They call it a courtesy." "It rained cargo."

Customs is the Meter with a cutter: "Anything to declare?", answerable with a bribe left on the seat, a bluff ("Nothing but laundry"), or a quarter of the hold (`js/economy.js:243`, `js/trade.js:25-33`) **[canon]**. **[proposed]** The quarter is not corruption — it is the published tariff, and the bribe is cheaper, which is the Dominion's problem in one transaction.

Pirates are "unlit hulls on the scope" **[canon]**, mostly Belt crews who were salvage crews last year.

## 6. Work, and what it pays

- **The job board** at Halden, run by Ledger, whose name is the joke (`js/missions.js:42`) **[canon]**.
- **Contracts**, daily and weekly, drawn from the UTC date, "same work for everyone in Veyra" (`js/contracts.js:14`) **[canon]**, paid on collection by a broker who "looks faintly surprised" **[canon]**. **[proposed]** In-world these are a Traders' clearing-house posting: standing work that anybody may claim, which is why everyone has the same list.
- **Trials and races** — six courses between the towers, against a ghost of your own best run (`js/trials.js:1-18`) **[canon]**, licensed by nobody and tolerated because Jinx pays the lane crews.
- **The breakers' pit** at Keelside (`js/activities.js:9`) **[canon]**: Cobb's other trade. Men who dismantle a liner for a living, betting on each other after the shift.
- **Warrants** — the Court pays for bodies it has not the staff to collect, which is the Dominion admitting a budget.
- **Crafting** at Odessa, Quill and Grist (`js/rpg.js:385-403`) **[canon]**: "Flatten several bad things into one good one." The repair economy, stated.

## 7. What a player's wealth means

Credits buy hulls, modules, rooms and stock, and they do not buy altitude. A licence to live higher is an allocation, not a purchase, and no amount of money in the game moves the player up the column — which is the point. The richest smuggler on Halden Terrace is still at datum. The only ways up are the Kindling's (take the sky), the Dominion's (be counted and be useful) and the Floor's (make the bottom worth staying in), and those are the three endings `STORY.md` already owes.

## Interplanetary markets (proposed)

The [galactic economy](GALACTIC.md#interplanetary-economy) specifies plausible supply/demand and civil contracts between all five worlds without changing existing price factors, water-right custom, origin of red spice or coin semantics. Cap payout and stock through existing shared commerce; ordinary credit, local receipts and revocable access remain distinct. A political outcome is not a free asset or infinite arbitrage source.
