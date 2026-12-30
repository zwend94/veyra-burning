# Character pipeline

How Veyra's people are built in Blender, streamed into the game and checked. New here? Read [the fast loop](#the-fast-loop) and [lessons](#lessons), then the section for what you are changing.

A character, clothing or equipment change must meet the [Low minimum fidelity](VISUAL_STANDARDS.md#low-minimum-fidelity-permanent) and its validation rules.

## State

| Figure | Where players see it | Pull request |
| --- | --- | --- |
| Lord Malek | Prologue confrontation and duel, Act I projection | #455, merged through #476 and #482 |
| Carnivorous (the player) | On foot, gear preview, wardrobe colours; also the prologue pilot Ivo Serrat, recoloured | same |
| Odessa | Her Halden Terrace station and conversations | same |
| Tamsin, Brannik, Sable | Their stations and conversations | #505 |
| Townsfolk kit | Every generated person in every crowd: 24 modules, 385 combinations seen in 1,500 people | #505, repaired in #508 |
| Varro, Mara Tesk | Varro on the Long Patience; Mara at the Ashwater relay in the prologue | #508 |
| Clothing by world | Crowds on Kharuun, Elyndra, Chandra and Habes, and on their stations | #508 |

Named figures are one person each, on the `people.js` rig. The townsfolk kit is one model that draws a whole street. Evidence is software WebGL only; no phone or GPU has run these models.

### Asset lists

Character rows live in `assets/manifest-characters.json` (54 rows), because the base list is full at 256. The limit is 256 rows and 1 MiB **for each list**; do not raise it. `js/character-shard.js` adds the list the first time a character model is needed, checks its length and digest, and retries once. A registry file in `tools/registry/` gets its own list by exporting `shard`. If the list cannot be downloaded, the built-in figures stay.

### Source approval

The owner approved the MakeHuman source on 2026-12-30, first for Malek, Carnivorous and Odessa, then with "I explicitly allow makehuman approval for all of the new figures." Every figure and the townsfolk kit read only the 71 files in [makehuman-inputs.json](asset-fidelity/characters/makehuman-inputs.json). The exact upstream [MPFB 2.0.18 bundled-asset license](https://github.com/makehumancommunity/mpfb2/blob/d0a32e57a7f915cb2f2b95410e2117648c7bbb7e/LICENSE.ASSETS.md) and [code/data split](https://github.com/makehumancommunity/mpfb2/blob/d0a32e57a7f915cb2f2b95410e2117648c7bbb7e/LICENSE.md) cover these data only; no add-on program code is included. A recipe that reads any other file needs a new owner approval. An agent must not extend the scope itself.

## How the named figures work

- `js/character-models.js` dresses an ordinary `js/people.js` rig. The rig's own joints become the bones of the streamed skin, so existing walking, combat and talking poses, collision and blades work unchanged, and a model carries no clips of its own (authored performances drive the joints: [ANIMATION_PIPELINE.md](ANIMATION_PIPELINE.md)).
- The built-in figure stays on screen until the model arrives, and also if it fails to load.
- Tiers follow the existing quality resolver: the chosen tier within 18 m, Low beyond. A released model stays leased for 3 seconds so a handover does not load it twice.
- The model belongs to a person, not a look. `heroLook()` and `FIGURES` in `people.js` choose it. A generated person who copies a named look never wears that person's model.
- Wardrobe colours: each part carries a colour slot in its vertex alpha. `TINT` in `character-models.js` maps the slots to look keys, in the same order as `tint` in the recipe.
- Faces have blink, speech, brow, smile and frown shapes, fewer on Low and Medium. Hands have a grip shape.

## How the townsfolk kit works

`js/crowd.js` decides where people are and what they do. `js/crowd-figure.js` only draws them, so routines, collision, talking and saves know nothing about it.

- `outfit(person)` turns the person's existing seed, job and species into a mask of modules (`WEAR`), a build and colours. It draws no numbers from the layout's random stream, so nobody moves.
- One mesh holds every module. The vertex alpha is `slot + 16 * module`; the shader drops the modules a person does not wear and colours the rest by slot. Thirteen joints are posed in the vertex shader from the 11 numbers crowd code already produces.
- Crowd builder colours encode a tint slot by their palette direction. The shared hair builder uses the crowd palette's midpoint shade along the hair direction so blended strands keep the HAIR slot.
- There are four instanced meshes whatever the crowd size: far (Low), middle (Medium), near (High for 6 people or Ultra for 10, at those graphics settings only) and one shadow caster that is only counted during the shadow pass. People outside the camera's view are not sent.
- A simple stand-in is drawn until the kit streams in. After 20 seconds without an active street the models are given back.

To add a module: write its function in `townsfolk.py` and its colours in `TONE`, put its name in `MODULES` there and in `WEAR` (same order), give it a triangle allowance per tier in `compile-townsfolk.mjs`, and let `outfit()` choose it. `crowd-outfits.mjs` fails if nobody wears it. **All 24 places are taken.** The mask travels as a float, which holds 24 bits exactly, so a 25th module must replace one or bring a second mask in another attribute (and a check of the vertex attribute limit).

### Clothing by world

`tools/character/worlds.py` holds the garments. A pack (`folk-<world>[-tier].glb`, 9 to 50 KB) contains only the four modules that world cuts differently, under the kit's own module numbers and triangle shares. `dressed()` in `crowd-figure.js` takes those modules out of the kit's mesh and puts the pack's in. So a person costs the same triangles, the draws stay at four, and the 24-place mask is untouched.

| World | Its own cut |
| --- | --- |
| Kharuun | Wound head cloth, wide sun hat, long dust mantle, lapped tunic |
| Elyndra | Oilskin coat with storm cape, peaked rain hood, storm hat, shawl |
| Chandra | Pleated gown, open-sided tabard, round cap, pleated mantle |
| Habes | Flounced bell gown, fan collar, tall court hat, stiff mantle |

- Only the world the player is on is fetched. Its stations dress the same way. Veyra wears the kit itself.
- Until a pack arrives, or if it never does, people wear the kit's clothes.
- `LOCAL` in `crowd-figure.js` says how often each garment is worn there. It uses the person's own seed, so nobody moves and Veyra's outfits are unchanged.
- To add a world: a row in `PACKS` in `worlds.py`, one in `LOCAL`, the registry and quality rows, then `preview.sh worlds NAME`.

## The fast loop

Pictures and checks (`crowd`, `tiers`, `shoot`, `check`) need only Playwright, Node and Python with `pillow`. Building needs three things, none of which ships to players:

- **Blender as a Python module:** Python 3.13 with `bpy==5.3.1`, `numpy` and `pillow`.
- **The approved source data:** the `data` folder of the MPFB 2.0.18 add-on from [extensions.blender.org](https://extensions.blender.org/add-ons/mpfb/) (zip SHA-256 `c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad`). Check it before building: `python tools/character/inputs.py DATA out.json` must match [makehuman-inputs.json](asset-fidelity/characters/makehuman-inputs.json) exactly.
- **Node packages in a folder outside the repository:** `@gltf-transform/core`, `extensions` and `functions` 4.5.1, `meshoptimizer` 0.23.0, `gltf-validator` 2.0.0-dev.3.10 and `basis_universal` 1.16.4-1. Its `bin/basisu` may need `chmod +x`.


```bash
export CHAR_PY=python MPFB_DATA=/path/to/data VEYRA_ASSET_TOOLS=/path/to/tools CHAR_WORK=/tmp/characters
P=tools/character/preview.sh
$P town            # rebuild the kit, all tiers and the manifest, about 30 s   ($P town 1 rebuilds Medium and reuses the other tiers)
$P crowd           # nine views and tiers on one sheet, about 10 s             ($P crowd street adds the live game)
$P worlds chandra  # rebuild a world's clothes and show them, about 10 s a world   ($P worlds rebuilds all four)
$P build sable     # rebuild a named figure, about 30 s; takes several ids     ($P all rebuilds everything)
$P tiers sable     # its four tiers in the game on one sheet
$P shoot sable after 3   # 17 poses and expressions at one quality
$P check           # syntax and seven browserless tests, about 6 s
```

Work in this order: change, `town` or `build`, look at the sheet, `check`, then one browser test (`crowd-figures.cjs`, `character-models.cjs ID`), and `budget.cjs desktop` and `phone` once at the end. `crowd-look.cjs parade` takes any outfit list, so a fault seen in the street can be reproduced on the stage in five seconds.

`build.py ID --blend` also writes an editable `.blend`. It is not committed, because the scripts reproduce it; this option has not been run.

### Add a named figure

1. Write `tools/character/recipes/ID.json`: body targets, expressions, hairline, age, palette.
2. Add a function to `tools/character/design.py` from the modules in `parts.py` (coats, sleeves, scarf, plates, packs, belts, boots) and `head.py` (hair, beard, brows, eyes).
3. Add a row to `tools/registry/characters.mjs` and a family to `js/asset-quality.js`.
4. Point the person at it: `FIGURES` in `people.js`, or `model` on a look only that person uses.
5. Add rows to `assets/CREDITS.md`, `docs/ASSET_UTILIZATION.md`, `js/asset-utilization.json` and `docs/data/external-resources.json`, rerun `tools/character/inputs.py`, and add the look to the table in `tests/character-models.cjs`. Add only your own utilization rows; the generator also rewrites unrelated ones.

## Lessons

Each of these cost time once. Add to the table when something costs you time: what you saw, why, and what catches it.

| What we saw | Cause | Do this |
| --- | --- | --- |
| Sleeves folded into spikes, capes and coats tore at the shoulder and hip | Looked only at standing and walking people; the simplifier removed the rings a joint bends at | Look at `fold` and `foldback` on every tier. `cut()` weighs each corner's joint so those rings stay. Hinge the elbow on its inner side |
| A dark bruise round one eye, only on coarse tiers | Fine painted shading (lashes, lip line) lands on a few big triangles | Soften painted contrast by tier, and look at `face` at **medium**: phones show it close up |
| Everyone seemed to have a moustache at Medium | A corner shared by lip and mouth cavity kept the cavity's dark colour, by order of writing | Where a corner has two texture positions, choose one on purpose |
| Coat trims torn on some people in the street, fine on the stage | The stage showed only average builds | Include `broad` near 1 and `soft` near 1 in the outfits you look at, and always finish with `preview.sh crowd street` |
| A High close-up looked like Medium | The picture was taken before the finer model had streamed in | Wait for the level you mean to show; `crowd-look.cjs` prints the triangle count it drew |
| A 25th module would have broken outfits without an error | The mask is a float, exact to 24 bits | Check the size of what carries a mask before extending it |
| Triangles above the limit although every budget passed | Budgets use fixed cameras; the busiest group was elsewhere | Read the numbers `preview.sh crowd street` prints |
| Speckled shadows on faces and coats | People shadowing themselves | Casters use the coarse model, drawn from the back and inset 14 mm |
| Satchel, apron or lantern missing at Low | Simplified away | Weld first, give coarse tiers their own part list, and let `thin()` retry |
| Page blank after a small shader edit | An apostrophe in a comment inside the shader string ended the string | `preview.sh check` before opening a browser. `node --check FILE` does not notice; it needs `--input-type=module < FILE` |
| Test failed at random | It counted people while its camera still faced away from them | Put a test into the state it asserts; do not rely on what the last step left behind. Print the values before blaming the code |
| A crowd-routine test failed once, then passed | Several browser suites ran at once | At most two or three browsers together; run timing tests and budgets alone |
| Test failed because the game changed under it | Edited runtime files while a browser test was running | During a long run, edit only documents and tools |
| Third figure's test failed though the figure was fine | The test's own table of looks had no row for it | Follow every step of [Add a named figure](#add-a-named-figure) |
| `asset-library.mjs` refused 286 rows | It compared all lists together with the limit for one list | Check each list against the limit; never raise the limit |
| Provenance test failed after new models | No origin rows yet | Add rows to `external-resources.json` with the models, not after |
| Import error: `lowMemoryAssets` | Guessed the module | It is in `asset-budget.js`. Search for the export first |
| Hands like claws in the street | Five fingers do not survive on a coarse tier | Mittens with a thumb on Low and Medium; real fingers from High up |
| Dark blotches on a flat coat | Baked shading rays started 2 mm off the cloth and hit a finer cut of the same cloth | Start them 6.5 mm off. Rule out live shadows first by switching them off |
| A thigh came through the skirt at a run | The front panel eased in behind the leg | The panel leads the thigh at once and eases only on the way back. `character-models.cjs` measures it |
| Hair in shards at Low | Strands thinner than the tier can hold | One whole cap at Low, strands from Medium up, and a higher floor at the hairline |
| Hair through hats | The hat was fitted to the skull, not to the hair | `OVER` in `worlds.py` holds the clearance per tier. Look at every hat on every hairstyle |
| A recipe used a file nobody had approved | A new face target was picked from the library by name | `inputs.py` after every new recipe: the list must stay at 71 files unless the owner approves more |
| A test waited for ever for people on Kharuun | Ashwater has no generated crowd | Use Glass, Redscar or Irongrave there. Ask `VB.G.places` which places have `people` |
| "Fewer people when looking away" failed by chance | Walkers wander, so two street views can hold the same number | Compare with a view that must be empty: the sky |
| "The list is asked for once" failed by chance, on main too | The player and the crowd each ask, and share one request only if they overlap | Assert the bound the code promises, then that nothing asks again |
| A figure's lease stayed after its scene ended | The prologue removed Mara's rig without releasing her figure | Whoever makes a person calls `disposeHeroBlade(rig)` when done. Test the end of the scene, not only the start |
| Hours lost between sessions | Useful scripts lived in a scratch folder | If you ran it twice, commit it to `tools/character/` |
| A thin spike above swept hair | `compile.mjs` stretched one corner of the head to give every tier the same bounds | Shared bounds are now held by one triangle of no area. `character-models.cjs` prints `spike` |
| Every hand vanished, on every tier | A scripted edit put an `if` in front of statements joined by `;`, which then ran only for cuffed sleeves | Put an `if` on its own line. `character-models.cjs` now fails without two hands |
| Scalp showing through hair on Low and Medium | Coarse locks lie closer to the skull than the skull's own flat faces | `sunk()` in `head.py` draws the scalp in under the hair, by tier |
| Dark gap inside an open cuff | The hand mesh is cut .213 down the forearm, and the raw edge showed | Give wide cuffs a shirt cuff: `sleeve(..., under=colour)`. Look at `cuffL` and `cuffR` |
| Old pictures taken for new ones | The build had failed, and the last sheet was still there | Read `build-ID.log` before the sheet |
| A good CI run was cancelled | Pushed a small follow-up while it ran | Batch small changes; the last push must be the one you want tested |

Also: all tiers of a figure need the same bounds, draw count and joints, and `compile.mjs` sets the bounds. If one tier has eyebrows, every tier needs some. Clothing is simplified to fit the project's caps, which win over any larger target.

## Measured

| | Low | Medium | High | Ultra |
| --- | ---: | ---: | ---: | ---: |
| Triangles, named figures | 4,746 to 4,748 | 7,144 to 7,149 | 12,844 to 12,848 | 34,734 to 44,697 |
| Triangles, townsfolk kit (every module) | 1,433 | 4,290 | 11,194 | 27,107 |
| Same, in a world's own clothes | 1,430 to 1,433 | 4,290 to 4,292 | 11,194 to 11,229 | 27,174 to 27,310 |
| File, KiB, named figures | 86 to 97 | 119 to 141 | 258 to 330 | 634 to 931 |
| File, KiB, townsfolk kit | 29 | 67 | 149 | 339 |
| File, KiB, one world's clothes | 8 to 9 | 11 to 13 | 19 to 22 | 37 to 48 |
| Texture memory, named figures | 107 KiB | 363 KiB | 1.3 MiB | 5.3 MiB |

A named figure costs 6 or 7 draws; the kit has no textures and costs at most 3 draws, plus 1 for shadows, for the whole crowd. The kit's triangle count is sent for each person even though a person wears only some modules.

## Evidence

- Before and after the hair, beard, collar and cuff repairs: [eight named figures](asset-fidelity/characters/hair-cuffs.jpg).
- Before and after #508: [crowd repairs](asset-fidelity/characters/townsfolk-repairs.jpg), [Varro and Mara Tesk](asset-fidelity/characters/varro-mara.jpg). In the running game: [clothing by world](asset-fidelity/characters/worlds.jpg).
- Before and after #505 and #455: [townsfolk](asset-fidelity/characters/townsfolk.jpg), [Tamsin, Brannik and Sable](asset-fidelity/characters/tamsin-brannik-sable.jpg), [Lord Malek](asset-fidelity/characters/lord-malek.jpg), [Carnivorous](asset-fidelity/characters/carnivorous.jpg), [Odessa](asset-fidelity/characters/odessa.jpg).
- [Session files](asset-fidelity/characters/session/README.md) from #455. Results are in [QA_REPORT.md](../QA_REPORT.md).

## Next

1. A phone and a GPU, and a walk on the live site. Neither has been done; see [HANDOFF.md](../HANDOFF.md).
2. Commander Valech has `valech-hero`; replace it only with something better. Other named people still use the built-in figure.
3. Every place in the kit is taken. More variety now means more packs (a district, a trade), not more modules.
4. Polish: a grey sheen inside open mouths; the forked tip of Mara's microphone. The townsfolk kit has not been rebuilt since the hair code changed; its next build will alter its hair, so look at every tier then.

## History

### Independent named-figure lifecycle review

The exact pre-correction combined architecture/Forge/character tree `9e227ea1cbd2f1918f10f0914680771d262f6a7b` retained the actual Halden Odessa Low lease after the actor passed the existing 160 m visibility gate and after changing zones. Seven rig meshes, one resident model and one active lease remained after 3.4 seconds. The new native `character-lifetime` test exercises the authored district, named rig, actual GLB decoding and lease service (only the texture transcoder is replaced by a test texture). Suspending hidden named actors removes the worn meshes, releases the lease immediately and aborts pending loading without destroying the underlying actor. Reentry reacquires the existing model; off-zone, repeated suspension and final disposal retain zero active leases/resident geometry, even after an aborted late request. This is native lifecycle evidence, not physical-device GPU measurement.

The separate software-browser diagnostic #470 (run `52664344581`, artifact `18206025111`) reached and interacted with Odessa through desktop and touch inputs from an explicitly seeded Halden arrival. Both loaded seven native figure meshes. Its attempted taxi leg timed out; it does not establish browser far/return recovery or ordinary prologue acceptance. The precise final candidate requires independently matched evidence.

Independent inspection confirms visibly improved anatomy, clothing construction, facial identity and expressions on all three exact owner before/after sheets. Low still has polygonal hairlines; the listed cosmetic polishing remains separate. The revised ordinary touch route, review-only #472 run `52666070072` (artifact `18205383872`), exercised a seeded Halden arrival, actual walking and talk prompt, sky-taxi via the native chart and return walking. At 3.188 m Odessa owned seven meshes. Both taxis charged 40 credits (250→210→170); she was hidden at 2,036 m with no active asset or meshes, aggregate resident models reduced 9→1 and leases 11→1, and the same rig reacquired seven meshes on return. No browser page error was recorded. The software heap sample was 202.18 MiB, not a fixed-camera or physical-device performance pass. The source snapshot `e26856d7969ce3001c988a662ee61303764455e2` / `fe6349ad54e2bd163f88667fd9a4eb7a22327353` additionally included the separately coordinated metropolitan proposal (#452); compare actual release tree and route inputs before reusing this evidence.

Current scoped source approval covers the three figures and the pinned 71-data-file list only. Architecture shard API #461 shipped via #466; no per-list or aggregate asset-residency limit is raised. The Forge-compatible tree preserves 254 base plus 12 character rows, with all existing base tier and ID relationships unchanged. Independently verified data-only provenance is pinned to the official v2.0.18 license in the resource register; other source families or figures still require separate approval.

### Late original-owner evidence reconciliation

Original #455 advanced from `6726142c` to `fa13b14fbfba375b1a36e3a5a9bd5b9d161e368c` after the independent successor was prepared. All 12 model blobs, the 71 scoped source inputs and generator are byte-identical. The original late implementation uses a ten-second hidden-figure timer plus normal three-second handover warmth. The merged #476 implementation instead immediately suspends the actual hidden named NPC via the existing visibility gate, aborting pending acquisitions and preserving the same rig. The relevant current non-crowd Malek visitor/projection use their original explicit terminal disposal; no additional runtime timer is introduced without an independently reproduced hidden-consumer failure. The player model remains exempt from this named-NPC gate. Pinned official v2.0.18 CC0 data-only provenance remains authoritative, rather than mutable upstream master links.

Recover the late owner's added `character-models.cjs` High-tier real Odessa station assertions: speech morph opens, native pose does not drift from authored position, built-in parts remain hidden while the model is worn, then the native model releases and returns after leaving. This is a direct-position fixture, not ordinary movement evidence; #477 run `52667489783` separately verifies natural touch travel and same-rig reacquisition on the released tree. Also retain the late owner's Malek projection warmup fix: all shared projection parts are rendered only during the initial baseline warmup, then the unchanged exact comparison across subsequent three projections must show no growth. Original #455 `QA_REPORT` at `fa13b14` records one earlier hosted geometry-count flake (211 vs 210, retry passed) and eight owner-local matching runs after warming all parts, with no growth over twelve more projections. These are owner-reported historical observations; the exact successor requires its own focused test evidence. No production scene, graphics budget, character asset, gameplay data or assertion tolerance changes in this follow-up.
