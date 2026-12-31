# Living settlements

How to turn a built settlement into a place with working doors, residents and repeatable work. Ashwater on Kharuun is the first one; use it as the reference. Layout, lore and art stay in the planet's own document.

| Part | File | What it holds |
|---|---|---|
| Rules and saves | `js/settlement.js` | Validation, shop and resident registration, upkeep, errand and rest rules |
| Mounted surface | `js/settlement-life.js` | Hatches, one sign atlas, walking townsfolk and keepers, prompts, cleanup |
| One data file per settlement | `js/khashwater.js` | Every name, position, price, line of text and condition |

## Adding a settlement

1. Write the data file and call `defineSettlement`, then `registerSettlement`. A missing position or line of text throws at boot.
2. Import the data file from the planet's catalog module, so shops and residents exist before any save is read.
3. In the planet's surface runtime, `mountSettlement(def, { parent, boxes, height })`. Own it in the surface's scope, call `update()` each tick, and add `objective()` and `marker()` after the campaign's own.
4. If the errand has a contact who already has a dialogue, append `contactOptions()` to it.
5. Add the settlement to a test like `tests/ashwater-life.mjs`: walk to every door with real movement, use each service, save and Continue, release the surface.

## What the definition takes

- `services`: `counter` (a shop), `rest` (paid full heal) or `board` (gives out the upkeep round). Each sits on a real wall (`wall` and an outward `face`) or at an existing fixture (`at`). A `keeper` stands behind a hatch.
- `parts`: a shop opened from a named character's dialogue.
- `walk`: a box of open street for resident nodes. `rounds`: where residents go and what they say there.
- `upkeep`: at least as many fittings as are due each day, the faults they can show and the one fix for each.
- `errand`: fetch from one place, hand over to a contact, once a day. `open()` gates it on the planet's progress.

## Rules

- Reuse existing buildings, registered assets and the existing commerce, crowd and interaction contracts. Do not add a second shop, dialogue or save system.
- Saved state is one optional record at `flags.work[id]`. Damaged values reset; old saves need nothing.
- Money and items move only through `commerce.js`. Keeping a town in order lowers its own counter prices by at most 5%.
- Pass `flat: true` to any `Kit.box` the settlement adds. Shaded boxes draw from a shared random stream and change the colours of everything built afterwards.
- Signs share one canvas and one mesh. Townsfolk use the instanced crowd.
- Measure Low on phone and desktop before and after. See [visual standards](VISUAL_STANDARDS.md) and [browser verification](BROWSER_VERIFICATION.md).

## Not covered

Interiors, new building geometry, keeper hours, and settlements that are not on a walkable surface runtime.
