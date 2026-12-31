# Free building parts for Veyra's walls

Seven CC0 models from Poly Haven, thinned for use in bulk on walls. `js/wall-fittings.js` copies them onto the near facades of six districts. They are in the library as `assets/buildings/wall-*.glb`, catalogue `manifest-wall-fittings`.

| Part | Triangles | Where |
|---|---|---|
| `wall-aircon` | 796 | Under windows in the Sump and Glass Market; on Keelside shanties and the Anchorage terminal |
| `wall-duct` | 118 | Up the Sump's tenements; along the Foundry's rolling mill |
| `wall-pipe` | 90 | Risers on the rolling mill |
| `wall-shutter`, `wall-shutter-small` | 80, 104 | Closed shops and windows: the Sump, Keelside, Glass Market |
| `wall-cabinet` | 332 | Street level against walls: the Anchorage, the Foundry |
| `wall-lamp` | 344 | Beside doors in the Sump, Foundry and Anchorage; down the Ward's yard walls |

Sovereign Court, the Collegium and Canopy Gardens should stay without them: their stone and plaster styles do not suit plant.

## Rebuild or check

```bash
node tools/intake/fetch.mjs CACHE --fittings
BLENDER=/path/to/blender VEYRA_ASSET_TOOLS=/path/to/tools node tools/build-wall-fittings.mjs CACHE [id ...] [--check]
node tools/update-asset-manifest.mjs
```

The two tool folders are the ones the [prop intake](../intake/README.md) uses, with Blender 4.2.23 LTS.

## Placing them

Add or change a row in `PLACES` in `js/wall-fittings.js`: one function per kind of building, called with `part(id, wall, u, y, options)`. `u` and `y` are the middle of the part's foot on the wall, `o` is where its back stands, `size` stretches it to `[width, height, depth]`, `lay` turns a duct up or along the wall, and `col` with `k` paints it towards the district's colours. Then:

```bash
node tests/district-facades.mjs --print              # triangles, limits, the 0.3 m rule, every part used, Low parity
node tools/fittings/capture.cjs OUT 0 phone          # close pictures of each part; 2 desktop for High
node tools/buildings/capture.cjs OUT 2 sump          # street and building pictures; 0 for Low
node tests/budget.cjs desktop                        # alone, then phone
```

A higher graphics tier may only add parts. Draw every random number before testing `fine`, or changing the quality moves the parts; `node-district-facades` checks that each Low part stands in the same place above Low.

For a before picture, check out the base commit elsewhere, copy `capture.cjs` to the same path there and give it the first run's `shots.json`.

Limits to respect:

- `FIT` in `js/district-facades.js` is what the parts of one district may cost. A building that would pass it gets none, and the test then fails.
- Below 3 m nothing may stand more than 0.3 m from its wall. Sink deep parts with a negative `o`.
- `busy` lists what a tower style has already hung on a wall. Add to it when a style gains something large, or parts will be placed through it.
- Keep the Anchorage small: its street is the heaviest view that has facades, and shadows draw each triangle again.

## Mistakes already made here

- Placement once depended on graphics quality: random numbers were drawn inside `if (fine ...)`, so most Low shutters in Glass Market stood somewhere else on High.
- The library's baked shading drew wedges across flat doors once a model had so few triangles. `read()` now gives each flat panel one tone.
- Thinning a fan to 420 triangles left its blades as shards, and stretching it to a wall slot made the rotor an ellipse, so it was removed. Judge a round part face-on before placing it.
- A dark iron duct on the mill's dark wall read as a girder. Judge each paint against the wall it hangs on, not on its own.
- The parts load after the district comes near. A picture taken too early shows bare walls and looks like a placement bug: await `loadFittings()` first.
- A green pull request does not mean the browser tests ran: they run only on a manual dispatch ([policy](../../docs/BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy)).
- A shutter hung flat on the wall disappeared behind the window it should cover: the game's windows stand about 0.1 m out. Give shutters `o: .09`.
- At its real size an air conditioner is lost on a tower with 1.9 m windows. It is drawn about a third larger.
- Ledges cross every wall, so no full-height duct fitted until ducts were allowed to pass in front of them.
- The mill's walls stand half a metre inside its recorded outline. Look at a close picture of each part, not only at the street.
- Thinning a whole model at once tore the air conditioner apart and removed a handrail. The builder now separates loose pieces, drops tiny ones and thins each by its size.
- The licence check allows one asset per source model. A vent, a pipe valve and fire escape stairs were cut from models already used, so they were removed. To use several pieces of one source, build them into one asset.
- Fire escape pieces are laid out apart in the source: its railing floats a metre above the landing. It needs its pieces moved together, which the builder cannot do yet.
- Good candidates not tried: `modular_factory_facade`, `modular_urban_apartments_facade`, `modular_metal_gutter`, `security_light`, `utility_box_01`.
