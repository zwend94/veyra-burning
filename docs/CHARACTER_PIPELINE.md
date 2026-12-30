# Character pipeline

How Veyra's hero characters are built in Blender, streamed into the game and checked. This is also the handoff for draft [PR #455](https://github.com/zwend94/veyra-burning/pull/455).

## State

| Figure | Where players see it | Status |
| --- | --- | --- |
| Lord Malek | Prologue confrontation and duel, Act I projection | In game on the branch, four tiers |
| Carnivorous (the player) | On foot, gear preview, wardrobe colours; also the prologue pilot Ivo Serrat, recoloured | In game on the branch, four tiers |
| Odessa | Her Halden Terrace station and conversations | In game on the branch, four tiers |

Not merged and not deployed. Evidence is software WebGL only; no phone or GPU has run these models.

### Asset list partition

The owner decided on 2026-12-30 that the asset list must be partitioned. The character rows now have their own file, `assets/manifest-characters.json`, with the same limits as the base list (256 rows, 1 MiB). No limit was raised.

- The base list is the same as on main: 234 rows, or 254 with #451. The character list has 12.
- `js/character-shard.js` adds the character rows through `addManifestShard` the first time a character model is needed. The library retains the atomic #461 registration contract. It bounds the response by the generated descriptor, checks the raw digest and retries once with cache reload on size or digest mismatch.
- If the character list cannot be downloaded, the built-in figures stay and everything else still loads. The figure asks again every 8 seconds.
- A registry file in `tools/registry/` gets its own list by exporting `shard`. The generator pins each shard’s filename, byte length and digest in the base manifest. Tools and tests follow the same descriptors through `tools/asset-manifests.mjs`. The showroom exposes when it fell back to base-only inventory.

### Source approval

The owner approved the MakeHuman source on 2026-12-30 for these three figures and the 71 files in [makehuman-inputs.json](asset-fidelity/characters/makehuman-inputs.json). The exact upstream [MPFB 2.0.18 bundled-asset license](https://github.com/makehumancommunity/mpfb2/blob/d0a32e57a7f915cb2f2b95410e2117648c7bbb7e/LICENSE.ASSETS.md) and [code/data split](https://github.com/makehumancommunity/mpfb2/blob/d0a32e57a7f915cb2f2b95410e2117648c7bbb7e/LICENSE.md) cover these data only; no add-on program code is included. A new figure, or a recipe that reads another file, needs a new owner approval. An agent must not extend the scope itself.

## How it works

- `js/character-models.js` dresses an ordinary `js/people.js` rig. The rig's own joints become the bones of the streamed skin, so existing walking, combat and talking poses, collision and blades work unchanged and there are no clips.
- The built-in figure stays on screen until the model arrives, and also if it fails to load.
- Tiers follow the existing quality resolver: the chosen tier within 18 m, Low beyond. A released model stays leased for 3 seconds so a handover does not load it twice.
- The model belongs to a person, not a look. `heroLook()` and `FIGURES` in `people.js` choose it. Townsfolk that copy the hero's or Odessa's look keep the built-in figure.
- Wardrobe colours: each part carries a colour slot in its vertex alpha. `TINT` in `character-models.js` maps the slots to look keys, in the same order as `tint` in the recipe.
- Faces have blink, speech, brow, smile and frown shapes, fewer on Low and Medium. Hands have a grip shape.

## Build a figure

Needs Python with `bpy==5.3.1` and `pillow`, the unpacked MPFB `data` folder, and a folder with the Node packages `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions`, `meshoptimizer`, `gltf-validator` and `basis_universal`. Nothing here ships to players.

```bash
export CHAR_PY=python MPFB_DATA=/path/to/data VEYRA_ASSET_TOOLS=/path/to/tools CHAR_WORK=/tmp/characters
tools/character/preview.sh build odessa            # Blender build, compile, manifest (about 30 s)
tools/character/preview.sh tiers odessa            # all four tiers in game, one contact sheet
tools/character/preview.sh shoot odessa after 3    # all 17 views at one quality (0 to 3)
node tests/character-models.cjs odessa             # tiers, faces, failure, handover, leaks
```

`build.py ID --blend` also writes an editable `.blend`. It is not committed, because the scripts reproduce it; this option has not been run. A second build of Odessa on the same machine matched the committed files and manifest byte for byte.

### Add a figure

1. Write `tools/character/recipes/ID.json`: body targets, expressions, hairline, age, palette.
2. Add a function to `tools/character/design.py` from the modules in `parts.py` (coats, sleeves, scarf, plates, packs, belts, boots) and `head.py` (hair, beard, brows, eyes).
3. Add a row to `tools/registry/characters.mjs` and a family to `js/asset-quality.js`.
4. Point the person at it: `FIGURES` in `people.js`, or `model` on a look only that person uses.
5. Add rows to `assets/CREDITS.md`, `docs/ASSET_UTILIZATION.md`, `js/asset-utilization.json` and `docs/data/external-resources.json`, and rerun `tools/character/inputs.py`. Add only your own utilization rows; the generator also rewrites unrelated ones.

### Rules that caught us out

- All tiers of a figure need the same bounds, draw count and joints. `compile.mjs` sets the bounds. If one tier has eyebrows, every tier needs some.
- `compile.mjs` simplifies clothing to stay inside the existing budgets. The triangle targets in the brief (High 20,000 to 30,000, for example) are above the project's caps, so the caps win.
- `js/crowd.js` is reserved to #425, and `js/main.js` and the asset catalogue to #424.

## Measured

| | Low | Medium | High | Ultra |
| --- | ---: | ---: | ---: | ---: |
| Triangles, Malek | 4,746 | 7,146 | 12,844 | 44,694 |
| Triangles, Carnivorous | 4,746 | 7,146 | 12,847 | 44,695 |
| Triangles, Odessa | 4,748 | 7,147 | 12,845 | 36,822 |
| Draws | 7 | 7 | 7 | 7 |
| File, KiB, range | 91 to 97 | 131 to 141 | 279 to 330 | 728 to 931 |
| Texture memory | 107 KiB | 363 KiB | 1.3 MiB | 5.3 MiB |

Draws are per figure without weapons. The old built-in figures used 13 to 15 draws and 3,400 to 7,600 triangles, with no character textures.

## Evidence

- [Lord Malek](asset-fidelity/characters/lord-malek.jpg), [Carnivorous](asset-fidelity/characters/carnivorous.jpg) and [Odessa](asset-fidelity/characters/odessa.jpg): before and after from the same camera, then motion or tiers.
- [Session files](asset-fidelity/characters/session/README.md): raw capture statistics, test logs and probes.
- Results are in [QA_REPORT.md](../QA_REPORT.md).

## Next

1. Get the #424 owner to confirm the shared shard function, then the owner's decision to merge.
2. Run the independent visual review and the phone checks. Neither has been done. The Three.js plugin's scene viewer was also not used; only its reference guide was.
3. Polish: Malek's crown strands end bluntly; Low hairlines are jagged; Odessa's ears flatten on Low and Medium; the player's shoulder plate stands slightly off the sleeve.
4. Continue the queue. Ask the owner to extend the source approval to each figure first:

| Order | Figure | Notes |
| --- | --- | --- |
| 1 | Commander Edrin Valech | Already has an approved model, `valech-hero`. Nonhuman; needs species shaping in `head.py`. Fit to this rig only if it improves on that model. |
| 2 | Mara Tesk | Probably the `operator` rig in `js/prologue.js`; confirm first. Reuses Odessa's body targets, scarf and coat. |
| 3 | Brannik | `LOOKS.brannik`. Horned: needs a horn module and an apron. |
| 4 | Tamsin | `LOOKS.tamsin`. Needs a ponytail and goggles. Check her companion rig's release path first. |

### Independent named-figure lifecycle review

The exact pre-correction combined architecture/Forge/character tree `9e227ea1cbd2f1918f10f0914680771d262f6a7b` retained the actual Halden Odessa Low lease after the actor passed the existing 160 m visibility gate and after changing zones. Seven rig meshes, one resident model and one active lease remained after 3.4 seconds. The new native `character-lifetime` test exercises the authored district, named rig, actual GLB decoding and lease service (only the texture transcoder is replaced by a test texture). Suspending hidden named actors removes the worn meshes, releases the lease immediately and aborts pending loading without destroying the underlying actor. Reentry reacquires the existing model; off-zone, repeated suspension and final disposal retain zero active leases/resident geometry, even after an aborted late request. This is native lifecycle evidence, not physical-device GPU measurement.

The separate software-browser diagnostic #470 (run `52664344581`, artifact `18206025111`) reached and interacted with Odessa through desktop and touch inputs from an explicitly seeded Halden arrival. Both loaded seven native figure meshes. Its attempted taxi leg timed out; it does not establish browser far/return recovery or ordinary prologue acceptance. The precise final candidate requires independently matched evidence.

Independent inspection confirms visibly improved anatomy, clothing construction, facial identity and expressions on all three exact owner before/after sheets. Low still has polygonal hairlines; the listed cosmetic polishing remains separate. The revised ordinary touch route, review-only #472 run `52666070072` (artifact `18205383872`), exercised a seeded Halden arrival, actual walking and talk prompt, sky-taxi via the native chart and return walking. At 3.188 m Odessa owned seven meshes. Both taxis charged 40 credits (250→210→170); she was hidden at 2,036 m with no active asset or meshes, aggregate resident models reduced 9→1 and leases 11→1, and the same rig reacquired seven meshes on return. No browser page error was recorded. The software heap sample was 202.18 MiB, not a fixed-camera or physical-device performance pass. The source snapshot `e26856d7969ce3001c988a662ee61303764455e2` / `fe6349ad54e2bd163f88667fd9a4eb7a22327353` additionally included the separately coordinated metropolitan proposal (#452); compare actual release tree and route inputs before reusing this evidence.

Current scoped source approval covers the three figures and the pinned 71-data-file list only. Architecture shard API #461 shipped via #466; no per-list or aggregate asset-residency limit is raised. The Forge-compatible tree preserves 254 base plus 12 character rows, with all existing base tier and ID relationships unchanged. Independently verified data-only provenance is pinned to the official v2.0.18 license in the resource register; other source families or figures still require separate approval.

### Late original-owner evidence reconciliation

Original #455 advanced from `6726142c` to `fa13b14fbfba375b1a36e3a5a9bd5b9d161e368c` after the independent successor was prepared. All 12 model blobs, the 71 scoped source inputs and generator are byte-identical. The original late implementation uses a ten-second hidden-figure timer plus normal three-second handover warmth. The merged #476 implementation instead immediately suspends the actual hidden named NPC via the existing visibility gate, aborting pending acquisitions and preserving the same rig. The relevant current non-crowd Malek visitor/projection use their original explicit terminal disposal; no additional runtime timer is introduced without an independently reproduced hidden-consumer failure. The player model remains exempt from this named-NPC gate. Pinned official v2.0.18 CC0 data-only provenance remains authoritative, rather than mutable upstream master links.

Recover the late owner's added `character-models.cjs` High-tier real Odessa station assertions: speech morph opens, native pose does not drift from authored position, built-in parts remain hidden while the model is worn, then the native model releases and returns after leaving. This is a direct-position fixture, not ordinary movement evidence; #477 run `52667489783` separately verifies natural touch travel and same-rig reacquisition on the released tree. Also retain the late owner's Malek projection warmup fix: all shared projection parts are rendered only during the initial baseline warmup, then the unchanged exact comparison across subsequent three projections must show no growth. Original #455 `QA_REPORT` at `fa13b14` records one earlier hosted geometry-count flake (211 vs 210, retry passed) and eight owner-local matching runs after warming all parts, with no growth over twelve more projections. These are owner-reported historical observations; the exact successor requires its own focused test evidence. No production scene, graphics budget, character asset, gameplay data or assertion tolerance changes in this follow-up.
