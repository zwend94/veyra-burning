# External asset acquisition and visual-fidelity intake

Resource priority, registry use, licence and provenance rules and the justification required when a suitable free resource is bypassed are in [AGENTS.md](../AGENTS.md#free-resource-first-development-policy). This file holds the source records and candidate tables that policy points to.

Owner assignment 2026-12-27; base c548b474. Selective acquisition complements the existing asset registry, #111 native placements, [Art Bible](ART_BIBLE.md), [asset utilization](ASSET_UTILIZATION.md), [asset integration](ASSET_INTEGRATION.md), and [plugin capabilities](PLUGIN_CAPABILITIES.md). No bulk imports, paid generation, or automatic adoption of mirrors.

## Verified source registry

[Machine-readable registry](../tools/external-assets.json) records nine accessible GitHub repos with pinned full SHAs, exact licensing references, file formats, preview availability, limitations, separately approved assets and candidate pack/path leads. Actual pinned README/license/attribution files were retrieved. Repository-level licensing is not sufficient for individual asset rights. Dedupe by original creator/pack/model and source hash.

| Source | Pinned head / licensing status | Use |
|---|---|---|
| [Papyszoo](https://github.com/Papyszoo/CC0-Public-Domain-Models) | 77343ca; CC0 repository, creator-specific pack.json | Huge mirror: GLB/embedded textures, still/turntable previews; no bulk clone. |
| [shorepine/kenney](https://github.com/shorepine/kenney) | 3694c68; Kenney CC0 text in LICENSE.txt, verify individual pack | Static GLB city/space/nature, sprites/icons/UI; do not duplicate with other mirrors. |
| [Touhid-HZ](https://github.com/Touhid-HZ/shooter-asset-library) | 1009454; Attribution maps creator packs CC0, viewer software MIT | GLB/PNG preview, scenery and civilian props only, validate original source. |
| [KayKit creator pack](https://github.com/KayKit-Game-Assets/KayKit-Space-Base-Bits-1.0) | 6dfbcac; creator and nested Assets/LICENSE.txt CC0 verified | glTF + BIN + PNG, FBX, OBJ, preview; two individually checked static samples. |
| [petroulacl](https://github.com/petroulacl/fps-buildings-env-kit) | 1dd8e93; README claims CC0, no root LICENSE | Urban, vegetation, HDR/PBR leads; obtain original pack license before import. |
| [agentkaerf](https://github.com/agentkaerf/FreeModels) | db3df04; README credits Quaternius CC0, no root LICENSE | Quaternius character/scifi pack leads; Standard mirrors not proof of free acquisition. |
| [tevy](https://github.com/iruizsalinas/tevy) | 39d5183; code MIT, site models stated CC0 | Hosted GLBs and LODs; compression/texture extensions incompatible with narrow loader; individual check required. |
| [Hidencod](https://github.com/Hidencod/tge-assets) | 910146f; Kenney CC0 asset and derived file text | Embedded GLB/thumbs and catalog JSON; duplicate Kenney, use creator source. |
| [TMHS](https://github.com/TMHSDigital/Free-Game-Dev-Assets) | 7731a93; CC0 catalog metadata only | Links-only index, never asset permission. |

Creator sources: [Quaternius Modular Sci-Fi Megakit](https://quaternius.com/packs/modularscifimegakit.html) CC0/free subset (paid variants not authorized), [Ultimate Space Kit](https://quaternius.com/packs/ultimatespacekit.html) glTF/FBX/OBJ/Blend; verify actual free file. [Kenney](https://kenney.nl/assets) creator lookup robots-blocked; mirror includes original creator license, direct per-asset verification pending. [Poly Haven official terms](https://polyhaven.com/license) CC0, [API terms](https://polyhaven.com/our-api) live API credit; sand_01 already registered. [ambientCG](https://ambientcg.com/) / [license](https://docs.ambientcg.com/license/) previously credited MetalPlates016B; recheck new archive/member. No protected franchise designs/audio downloaded.

## Selective working pipeline

From repo root: Python 3 + Pillow offline only, existing Node and asset-profile writer. Validate individual source/license/hash before approving a registry entry. No unrestricted URL downloads.

    python tools/fetch-external-assets.py external-kaykit-cargo-a external-kaykit-solarpanel --cache /tmp/veyra-approved-assets
    python tools/import-static-external.py external-kaykit-cargo-a --cache /tmp/veyra-approved-assets --out /tmp/external-kaykit-cargo-a.json
    node tools/encode-external-asset.mjs /tmp/external-kaykit-cargo-a.json assets/props/external-kaykit-cargo-a.glb
    python tools/import-static-external.py external-kaykit-solarpanel --cache /tmp/veyra-approved-assets --out /tmp/external-kaykit-solarpanel.json
    node tools/encode-external-asset.mjs /tmp/external-kaykit-solarpanel.json assets/props/external-kaykit-solarpanel.glb
    node tools/update-asset-manifest.mjs
    node tests/asset-library.mjs
    node tests/asset-places.mjs

Download approval: CC0 explicit ID, pinned creator URL/commit, whitelisted path/dependencies, exact byte count/SHA-256, bounded fetch, out-of-repo cache and no credentials. Converter revalidates every input. Supports static indexed, uncompressed, identity single-mesh glTF palette atlas only. Rejects skins/animations, control extensions, transparency, unknown URL, hierarchies and oversized inputs; uses actual source triangle positions, atlas centroid color, bottom-center/Y-up scale in metres and shared existing writer. Current loader <=256KiB, <=6,000 triangles, <=10 draws, 48 nodes, limited materials, no texture references and only simple animation tracks. Blender 4.3 installed for offline inspection, retarget/LOD complex assets separately; do not silently discard animation or PBR detail or bypass decoder. Explicit external provenance requires creator/license/source hash, source files and credit.

## Actual examples

- KayKit cargo_A from original creator pinned source glTF/BIN/PNG plus nested license: 1.500 × 1.560 × 1.561m, 128 triangles, 1 draw, 7,296 bytes. Candidate Kharuun yard/Zenith cargo staging.
- KayKit solarpanel original glTF/BIN/PNG/nested license: 3.000 × 1.236 × 1.500m, 118 triangles, 1 draw, 7,396 bytes. Candidate Elyndra research infrastructure.
- Both actual source-derived shape assets registered in existing manifest; 107 previous entries unchanged, 109 total. Source file SHA-256 and original license/download URLs per model. Room asset-showroom.html?scene=external-samples uses existing loader, authored collision, bounds and walking; isolated intake only, not native production placement. Two combined models 14,692 bytes, 246 triangles, 2 asset draws. Existing #111 gallery unchanged. Deterministic asset-library passed all rows and finite lease/dispose/geometry budget; actual rendered verification pending.

## Prioritized native replacement programme

Registry includes 16 actual pack/path leads (candidate, not approved). Start with approved cargo/solar in Zenith or a native non-obstructing environment after visual checks. Then Veyra commercial/industrial facades fitting survey and existing geometry; Footings industrial props; Dominion monumental original forms, not copied architecture; distinctive Elyndra vegetation and ecology, Chandra gardens and warm stone civic buildings, Habes estate architecture; Kharuun weathered desert equipment; station and civilian spacecraft original silhouettes; character compatible clothing through equipment/appearance branch with verified free creator pack. Existing city masterplan and #111/114/122/128/129 source ownership apply. Use existing scene leases, collisions, building fit, LOD, performance and licensing tests. No arbitrary mass adoption.

Next: inspect actual desktop/phone workbench screenshots, approve appropriate native placement, verify ordinary traversal/asset loading/disposal. Preserve original-IP, scene budgets, saves, all active assignments. **Intake samples are a documented showroom-only exception until native/Zenith adoption passes.**

### Walkthrough defect correction
Run [52188192280](https://github.com/zwend94/veyra-burning/actions/runs/52188192280) failed on both inputs. The intake camera spawned at Z=7, exactly on the room wall, while the walker requires 0.28 m clearance. Each limited per-frame step remained invalid, so forward input could not enter the room. Reproduced with the actual walker before modification. Spawn is now Z=6.5 (inside the legal area). Deterministic tests cover camera yaw, forward movement, the solar exhibit collider and the outside wall; browser checks retain the original >0.12m requirement using bounded rendered progress rather than fixed wall-clock timing and verify rear-wall collision and resource counts across repeated room switches.

**Verified correction:** source `942815cd426be82eff174a4a2fd7bf6840ec9403`, review-only `61d749b5dd969ea09bf509b3ab184a6a7a0ffd58` (only workflow and preview-disable config differ). [Hosted run 52189677621](https://github.com/zwend94/veyra-burning/actions/runs/52189677621) passed both desktop and native touch. Desktop Z 6.5→6.3405, phone Z 6.5→6.2229; camera yaw-consistent X movement, rear collision/clearance, two scene return cycles, 7 draws / 4,274 triangles / 7 geometries / 1 texture, zero fallback / uncaught page errors on both. Screenshots: [desktop ZIP](https://github.com/zwend94/veyra-burning/actions/runs/52189677621/artifacts/18006913319), [phone ZIP](https://github.com/zwend94/veyra-burning/actions/runs/52189677621/artifacts/18008260941). Source-only correction, no production deployment or hardware FPS claim.

## Equipment and wearable candidates (for a future rig-retarget iteration, 30 Dec 2026)

The current equipment overlays (`js/equip-families.js`) are small procedural pieces rigidly attached to individual rig joints and re-tinted per in-game origin at runtime — not imported GLB models — so this is a lead list for a future iteration, not a pending import. **Caveat, read first:** the existing static-asset pipeline above (`tools/fetch-external-assets.py`, `tools/import-static-external.py`, `tools/encode-external-asset.mjs`) only accepts static, non-skinned, single-mesh rigid props under a tight budget (≤256 KiB, ≤6,000 triangles, no skins/animations, no texture references). It rejects every candidate below as-is: a worn, rig-attached, per-frame-posed item needs its own retarget/rigging work (new tooling, not covered by this task), not this importer.

| Candidate | Source | Licence (how verified) | Formats | Fit |
|---|---|---|---|---|
| Modular Character Outfits – Fantasy | [quaternius.com/packs/modularcharacteroutfitsfantasy.html](https://quaternius.com/packs/modularcharacteroutfitsfantasy.html) | CC0 (creator page links creativecommons.org/publicdomain/zero/1.0, states free for personal/educational/commercial use) | FBX, OBJ, Blend, glTF | 12 outfits, 62 modular worn parts, humanoid-rigged and skinned; fantasy style, not sci-fi — palette/shape reference only |

Checked and rejected for this use (CC0 but not wearable): Quaternius [Modular Sci-Fi Megakit](https://quaternius.com/packs/modularscifimegakit.html) and [Ultimate Modular Sci-Fi](https://quaternius.com/packs/ultimatemodularscifi.html) — both environment/interior props, no wearables.

Could not verify a licence (site refused automated fetch, or only a search snippet was seen — do not treat as cleared, re-check by hand before using): KayKit Adventurers (kaylousberg.itch.io/kaykit-adventurers, rigged/animated), Kenney Character Assets (kenney.itch.io/kenney-character-assets, kenney.nl, ~40 accessories per its own snippet), OpenGameArt's Low Poly RPG Pack / Lowpoly RPG / Male Armor Set (node/4886, snippet claimed GPL-2.0 — unverified and GPL would be unsuitable regardless). GitHub access for the KayKit repos was not enabled in the session that ran this search. Rejected outright as paid or non-CC0: CGTrader, the Unity Asset Store and Fab/Superhive armour and sci-fi suit listings.

**Where to look next:** quaternius.com pack pages fetch cleanly and state licence terms inline — start there. itch.io, opengameart.org and kenney.nl returned HTTP 403 to automated fetch in that session; a human browser session, or a session with the GitHub mirrors in this file's registry table attached, may get further. Re-verify any candidate's licence yourself before use; a search-result snippet is not a licence check.

### Second pass (30 Dec 2026): still no sci-fi wearable match, one static sci-fi prop lead found

A second, more targeted search for a sci-fi-styled (not fantasy) and ideally static (not skinned) candidate still found no armour/helmet/coat/boots/backpack/glove match. It did confirm the full quaternius.com catalog (84 pack pages, all fetchable, each stating its own CC0 licence) and checked the `agentkaerf/FreeModels` and `shorepine/kenney` GitHub mirrors directly — both fetchable over plain HTTPS (unlike itch.io/kenney.nl's direct sites), neither has an armour/equipment folder.

| Candidate | Source | Licence (how verified) | Formats | Fit |
|---|---|---|---|---|
| Sci-Fi Modular Gun Pack | [quaternius.com/packs/scifimodularguns.html](https://quaternius.com/packs/scifimodularguns.html) | CC0 (pack page states free for personal/commercial use) | FBX, OBJ, Blend, glTF | 78 static, untextured sci-fi gun/gun-part props. **Not a wearable-equipment match** — this repo's eight families are apparel (headwear/coats/armor/boots/backpacks/gloves/accessories), and weapon slots (mainhand/gun/blade/grip/frame) are explicitly out of this task's scope. Noted here only as the closest-fitting *static* sci-fi prop found so far, for whichever future task does touch weapon props. |
| Ultimate Modular Men Pack | [quaternius.com/packs/ultimatemodularcharacters.html](https://quaternius.com/packs/ultimatemodularcharacters.html) | CC0 (pack page) | FBX, OBJ, Blend, glTF | 11 characters, 24 animations, 4 swappable parts each; rigged/skinned, style not confirmed sci-fi. Lead only, same calibre as the fantasy outfit pack above. |

Also checked and rejected: Sci-Fi Essentials Kit and Animated Robot Pack (quaternius.com — animated robots/screens/crates, no armour or wearable suits); Animated Mech Pack and Ultimate Spaceships (quaternius.com — vehicles, not wearables); a web search for CC0 sci-fi armour/helmet/backpack packs, which turned up only paid CGTrader/Unreal-forum listings and one helmet under a **Non-Commercial** licence on a GitHub glTF test repo (rejected — NC is not commercially usable here). `agentkaerf/FreeModels`'s README asserts "all models are licensed under CC0 1.0 Universal" with no root LICENSE file — treat that repo-level claim as secondary to each creator's own page. `shorepine/kenney`'s 3D subfolders were not enumerated this pass.

### Third pass (30 Dec 2026): the KayKit org sibling repo, reached over GitHub instead of itch.io

The `KayKit-Game-Assets` GitHub user (already trusted here for `KayKit-Space-Base-Bits-1.0`) has 10 public repos; one is a GitHub mirror of the Adventurers pack the first pass could only find on itch.io (which 403'd automated fetch). Reached and verified directly this time:

| Candidate | Source | Licence (how verified) | Formats | Fit |
|---|---|---|---|---|
| KayKit Character Pack: Adventures | [github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0) | CC0 1.0 Universal, quoted verbatim from the README's License section: "Licensed under CC0 1.0 Universal, see LICENSE.txt for more information" (also: "Free for personal and commercial use, no attribution required"); `LICENSE.txt` present in the repo root | FBX, glTF | 4 rigged/animated stylised characters, 75 animations, 25+ accessories — but the accessories are held weapons (swords/shields/axes/crossbows/staff/wand), not separate wearable armour/helmet/coat/boots/backpack pieces. Stylised-fantasy aesthetic like the Quaternius pack above, not sci-fi. Rigged/skinned: same future-retarget category, not static. |

The rest of the `KayKit-Game-Assets` org (10 repos total) was listed but not individually opened: `KayKit-Medieval-Hexagon-Pack-1.0`, `KayKit-Character-Pack-Skeletons-1.0`, `KayKit-Halloween-Bits-1.0`, `KayKit-Restaurant-Bits-1.0`, `KayKit-Dungeon-Remastered-1.0`, `KayKit-Furniture-Bits-1.0`, `KayKit-City-Builder-Bits-1.0`, `KayKit-Prototype-Bits-1.0` — none of their names suggest sci-fi wearable equipment, so none were opened. `shorepine/kenney`'s `3d/` subfolders are still unenumerated.

**Conclusion after three passes:** two cleanly verified CC0 candidates now exist (Quaternius "Modular Character Outfits – Fantasy", and this KayKit Adventurers pack), both rigged/skinned stylised-fantasy character packs with no separate wearable-armour pieces, neither sci-fi-styled, neither usable by the existing static-asset importer. Free sci-fi *vehicle and weapon* CC0 props are plentiful (the Quaternius gun pack above); free sci-fi *character armour/apparel* specifically was not found despite three targeted passes across quaternius.com's full catalog and the GitHub mirrors this project already trusts. Treat this as a genuine scarcity, not a search failure: further passes should either broaden to Sketchfab's CC0/CC-BY filter (not yet tried, needs a session that can reach it) or accept that a sci-fi look here means re-texturing/recolouring a stylised-fantasy rig (one of the two candidates above) rather than finding an already-sci-fi one, on top of the not-yet-built rig-retarget work either way.

## Ship-interior candidates (30 Dec 2026)

Seen while furnishing the capital ships; none downloaded or wired in. Why they were not used: [capital fittings](ASSET_UTILIZATION.md#free-resource-justification-capital-fittings).

| Source | Licence evidence | Note |
|---|---|---|
| [Kenney Space Kit 2.0](https://opengameart.org/content/space-kit-remade) | CC0 on the page; archive licence unchecked | station, corridor and vehicle pieces |
| [Quaternius Ultimate Modular Sci-Fi](https://quaternius.com/packs/ultimatemodularscifi.html) | CC0 on the pack page | interior props |
| [Poly Haven `planter_box_01`](https://polyhaven.com/a/planter_box_01), [`medical_box`](https://polyhaven.com/a/medical_box) | CC0 ([terms](https://polyhaven.com/license)) | textured props |
