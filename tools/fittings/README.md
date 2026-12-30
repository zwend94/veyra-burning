# Free building parts for Veyra's walls

Eight CC0 models from Poly Haven, thinned for use in bulk on walls and roofs. **Nothing in the game shows them yet.** They are in the library as `assets/buildings/wall-*.glb`, catalogue `manifest-wall-fittings`.

| Part | Triangles | Meant for |
|---|---|---|
| `wall-aircon` | 796 | Under upper windows: the Sump, Glass Market, Keelside, the Anchorage |
| `wall-duct` | 118 | Up walls and over roofs: the Foundry, the Sump |
| `wall-fan` | 420 | Plant walls: the Foundry, the Sump |
| `wall-pipe` | 90 | Plant walls: the Foundry |
| `wall-shutter`, `wall-shutter-small` | 80, 104 | Closed shops and windows: the Sump, Keelside, Glass Market |
| `wall-cabinet` | 332 | Street level against walls: the Anchorage, the Foundry |
| `wall-lamp` | 344 | Beside doors and hatches: the Ward, the Foundry, the Sump |

Sovereign Court, the Collegium and Canopy Gardens should stay without them: their stone and plaster styles do not suit plant.

## Rebuild or check

```bash
node tools/intake/fetch.mjs CACHE --fittings
BLENDER=/path/to/blender VEYRA_ASSET_TOOLS=/path/to/tools node tools/build-wall-fittings.mjs CACHE [id ...] [--check]
node tools/update-asset-manifest.mjs
```

The two tool folders are the ones the [prop intake](../intake/README.md) uses, with Blender 4.2.23 LTS.

## Next step: put them on the walls

The plan is to add no draw calls. The near facades already merge each district into one lit and one glowing mesh, so copy the parts into those.

1. **Load.** Add `js/wall-fittings.js`. For each part call `acquireAsset(id)`, copy its triangles into plain arrays (position, normal, colour, metal or paint, glowing glass) in the part's own space, then `release()` it. Keep the arrays; they are small.
2. **Copy.** Add a `part(copy, at, …)` method to `batch()` in `js/facade-parts.js` that places a copy through a wall's `at(u, y, o)`. Models face +Z and are centred, standing on y 0, so the wall face is at `o = depth / 2`. Turn the normals with the wall. Use `SURF.metal` or `SURF.paint` so the shared material treats them like the rest.
3. **Place.** At the end of `buildFacades` in `js/district-facades.js`, add the parts for that district. Tower walls give window bays (`x(i)`, `rows`, `pitch`, `door`); other buildings use the generators in `js/district-works.js`.
4. **Wait.** Building takes one step a frame, so loading usually finishes first. If it has not, keep yielding. When `updateFacades` runs with `now`, it cannot wait: build without the parts and rebuild once they arrive. A failed load must leave the plain facade.
5. **Check.** Extend `tests/district-facades.mjs`, then run both budgets alone. Change the ledger rows in `docs/ASSET_UTILIZATION.md` from Exception to Mounted.

Limits to respect:

- Below 3 m nothing may stand more than 0.3 m from its wall. Sink `wall-cabinet` (0.42 m deep) 0.14 m into it. Hang `wall-aircon` above 3 m.
- `CAP` in `js/district-facades.js` is 40,000 triangles a district. The Sump already uses 38,616, so it needs a smaller facade or a separate allowance, measured with the budgets.
- The Anchorage street view is the heaviest district view at 1,344,000 of 1,460,000 triangles on desktop. Each built triangle costs about 2.5 there, because shadows draw it again.
- On Low, place about half as many.
- Tint parts towards the district's colours. Untinted they look like present-day Earth objects.

## Mistakes already made here

- Thinning a whole model at once tore the air conditioner apart and removed a handrail. The builder now separates loose pieces, drops tiny ones and thins each by its size.
- The licence check allows one asset per source model. A vent, a pipe valve and fire escape stairs were cut from models already used, so they were removed. To use several pieces of one source, build them into one asset.
- Fire escape pieces are laid out apart in the source: its railing floats a metre above the landing. It needs its pieces moved together, which the builder cannot do yet.
- Good candidates not tried: `modular_factory_facade`, `modular_urban_apartments_facade`, `modular_metal_gutter`, `security_light`, `utility_box_01`.
