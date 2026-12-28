# Graphics pipeline enhancement: handoff

Branch `feature/graphics-pipeline-enhancement`, from main `9770045`. Draft; for the release coordinator. **The visible gain is small, and this document says how small.** Nothing here was run on a phone or a real GPU.

## What was added

| Part | Where | What it does |
|---|---|---|
| Surface detail pass | `js/surface-detail.js` | Adds world-space colour mottling, fine grain, roughness variation, wall streaks, a glancing-angle sheen and a metalness lift for pale grey colours to any lit material. No textures, geometry or draw calls. Fades out between 140 m and 420 m and is off at quality 0 (55% at quality 1) |
| Material presets | `SURFACE_PRESETS` in that file | `stone`, `metal`, `glass`, `industrial`, `residential`, `general`. Use `addSurfaceDetail(material, 'stone')` or pass your own numbers |
| Lighting profiles | `LIGHTING_PROFILES`, `lightingEnvironment()` | The shared studio environment now has a key softbox and a cool rim strip for metal and glass to catch. Profiles for `veyra`, `kharuun` and `orbital`; only `veyra` is used |
| Distance separation | `js/post.js` | Far surfaces lose some colour and lean toward the fog colour, so layers separate |
| Where it is applied | `mats.lit`, `mats.hull` (`js/main.js`) and the Veyra building material (`js/city.js`) | |
| Test scene | `tests/gfx.cjs` | New `ashwater-day` scene on Kharuun, for a planetary view |

## Evidence

Fixed-camera captures with `node tests/gfx.cjs <scene>`, before from a clean checkout of main and after from this branch. Pictures are in the session scratchpad only, not committed.

| Scene | Draw calls before / after | Thousand triangles before / after | Brightness before / after |
|---|---|---|---|
| halden-dusk | 314 / 311 | 1099 / 1097 | .273 / .283 |
| hollow (interior) | 90 / 90 | 621 / 621 | .203 / .208 |
| canopy-day | 186 / 186 | 1188 / 1188 | .641 / .647 |
| ashwater-day (Kharuun) | 154 / 154 | 421 / 421 | .565 / .572 |
| orbit | 83 / 83 | 1215 / 1215 | .242 / .241 |

- Reading the before and after pictures side by side, I could not point to a clear difference in any of the five. A direct measure agrees: with the detail pass switched off and on in the same frame, the mean difference was 1.3 (Veyra) and 1.1 (Kharuun) out of 765 per pixel, with isolated pixels up to 105.
- Why so little: most of what is visible on Veyra is the window-pattern building shader, which hides the mottling, and Kharuun already has its own strata and run-off stone material, which this pass does not touch on purpose. The pass reaches mostly props, ships and small structures.
- `node tests/quality.cjs`: all three settings pass, no shader or page errors.
- `node tests/budget.cjs phone`: 84 lines ok, exit 0, on this branch and on main alike. The Halden street failure seen on the Living Galaxy branch (213 draws, limit 210) is therefore not present on main; it belongs to #196.
- Not run: desktop budget, the other graphical scenes, `district-looks`, phone or desktop screenshots by size, real hardware.

## Recommended next steps

1. Decide whether to merge a pass this subtle. It costs shader time on every lit material for the figures above. If not, drop the three wiring lines and keep the module.
2. For a visible result, raise the strengths in `SURFACE_PRESETS` and judge the Veyra buildings in the window shader (`bmat` in `js/city.js`), the ground (`floorMesh`) and Kharuun's `khscene.js` materials; each needs its own hook because none is a standard material.
3. Apply the `kharuun` and `orbital` lighting profiles in their relight functions (`js/khscene.js`, `js/space.js`) after checking each planet's palette against the Art Bible.
4. Contact shadows: the screen-space occlusion in `js/post.js` is the existing mechanism; widening its radius at quality 2 is the cheapest next step.
