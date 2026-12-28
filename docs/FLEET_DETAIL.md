# Capital ship and Zenith exterior fittings

Owner request, 2026-12-27 (Central): enhance the capital ships and Zenith Station with the 3D asset pipeline, with frequent commits and documentation.

## What it is

| Piece | File |
|---|---|
| Eleven original models (240 to 662 triangles, two draws each) | `tools/build-fleet-assets.mjs` → `assets/ships/fleet-*.glb`, `zenith-*.glb` |
| Registry rows | `tools/registry/fleet-detail.mjs` |
| Where each piece stands, and each faction's paint | `js/fleet-detail-data.js` |
| Loading, merging and release | `js/fleet-detail.js` |
| Hooks | `js/space.js` (`updateSpace(dt, eye)`), `js/main.js` (orbit update and unload) |

Fitted hulls: Iron Meridian, Vigil, Censure, Long Patience, the private Sentinel corvette (retains fittings in its selected registered orbit) and Zenith Station. The procedural hulls are unchanged and remain if a model fails to load.

## Behaviour and limits

- Built when the camera is within the hull radius plus 1,500 m; disposed beyond 1.35 times that and when the orbit unloads.
- Pieces are merged into at most four meshes per hull (lit and glow, fore and aft), using the hull materials, so a destroyed Dominion ship takes its fittings apart with it.
- Owned-hull replacement and orbit exit explicitly drop the merged fittings before the parent hull is disposed; permanent geometry retirement first removes stale visibility-sweep bookkeeping (the ordinary offscreen GPU eviction remains unchanged). Fittings remain no-shadow even when the bay shadow policy changes. Model leases are returned as soon as the merge is done; only the merged geometry stays.
- **Fittings are visual only: no collision.** A ship can fly through them. Adding collision would change approach and combat behaviour and is left as a follow-up.
- Fittings do not cover subsystem targets, docking lanes, pads or Zenith's autopilot curve (tested).

## Changing it

Kit pieces are authored in six colour roles (`ROLES`), swapped per faction at merge time. Add a row `[piece, x, y, z, face, scale, turn]` in `js/fleet-detail-data.js`; `node tests/fleet-detail.mjs` fails if it floats, is buried or blocks something. Rebuild models with `node tools/build-fleet-assets.mjs && node tools/update-asset-manifest.mjs`.

## Not covered

Cinder Dock, Old Sorrow, the relays, Kharuun's work vessels and the other worlds' fleets are unchanged. The two extra corvettes in pull request #159 (Wayfarer, Bastion) stay without fittings until they get rows of their own.

## Verified rendered evidence (2026-12-28 UTC)

Recovered original Duet #177 into a reconciled release candidate. The [unobstructed exterior captures and strict budgets](https://github.com/zwend94/veyra-burning/actions/runs/52219526974) cover all six native hulls on desktop and phone software WebGL with the actual production flight camera projection. The same-camera Meridian comparison added four draws and about 13–14k triangles; Zenith added two draws and 7k triangles. Worst measured Meridian after fitting: desktop 117 draws / 1,345k triangles / 74 geometries / 25 textures / 227.9 MB heap; phone 106 / 1,370k / 76 / 10 / 242.2 MB, all within the unchanged ceilings. These captures verify an exterior-detail improvement, not a wholesale hull-silhouette replacement or real hardware FPS.

The first full run exposed duplicate GPU disposal during a private berth replacement. Per-geometry stacks in the second run showed legitimate owner disposal followed by stale global sweep bookkeeping. The local owner now retires the resource from that map before disposal. The deterministic test proves the removed resource receives one event while ordinary offscreen eviction still works. Focused [lifecycle verification](https://github.com/zwend94/veyra-burning/actions/runs/52219875906) passed desktop and phone 2/2 against the exact corrected source: each old and new private mesh was disposed once, four events for four buffers, no page errors; final lifecycle maxima desktop 227.9 MB and phone 256.5 MB (below 245/260). Physical-device testing remains outstanding.
