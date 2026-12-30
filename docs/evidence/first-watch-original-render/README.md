# Lift Nine — original representative model studies (inert evidence)

These **are not shipped art, a new story beat, canonical vessel identities or a reconstruction of the old Magnific prints**. The current optional Lift Nine route already works through Halden's fountain, Zenith's directory and Sallow at Cinder. Its two historic Freepik/Magnific free-plan creations remain held without a commercial grant. They were not used as input, modified, copied or fetched. The current dialogue has no illustration path; no UI/mission/manifest changes are included here.

![Freight approach model study](freight.webp)

**Freight approach:** a representative original civil cargo tug in front of a civil station ring and hub. The original Cinder freighter is staged near the station as context, not identified as one of Lift Nine's ships. This is an offline illustrative composition using native project models, not a gameplay capture or newly placed world asset.

![Passenger quarters model study](passenger-bunks.webp)

**Passenger quarters:** representative bunks, shelving, window, table and cargo case, not proof of a named nursery vessel, actual passenger occupancy, or the dimensions of Lift Nine's specific decks. No characters or text were invented.

## Provenance and usage

Exact source main `b9cae978bcfd8242b9f34d925e0a94e266353bc0`; subsequent current main changes before this evidence branch did not modify these models. All input bytes matched the [original project manifest](../../../assets/manifest.json). Every listed item declares **Apache-2.0**, creator Veyra Burning contributors, and project [LICENSE](../../../LICENSE) attribution. The original generators use project geometry and original materials; these frames contain no external stock images or licensed third-party texture maps. Preserve project license and attribution when distributing derivative plates. [Existing asset provenance policy](../../../assets/CREDITS.md).

| ID | Original model | Original generator | SHA-256 |
|---|---|---|---|
| `cargo-tug-high` | [assets/ships/cargo-tug-high.glb](../../../assets/ships/cargo-tug-high.glb) | [tools/build-forge-assets.mjs](../../../tools/build-forge-assets.mjs) | `6dbcd830ec5febbcf0022727526b11632e09bd03a3ad9563b7762bcf42c32768` |
| `station-hub-high` | [assets/buildings/station-hub-high.glb](../../../assets/buildings/station-hub-high.glb) | [tools/build-forge-assets.mjs](../../../tools/build-forge-assets.mjs) | `335ac418622db1d96d0a5eb0319cc0625f78e3785ce9ad3b92f59ae3c98e9f0c` |
| `station-ring-high` | [assets/buildings/station-ring-high.glb](../../../assets/buildings/station-ring-high.glb) | [tools/build-forge-assets.mjs](../../../tools/build-forge-assets.mjs) | `ac82e305290d1c1d19ab32e54652fe8b8b04415c6af630b201bf3874e512ea19` |
| `crooked-lantern-high` | [assets/ships/crooked-lantern-high.glb](../../../assets/ships/crooked-lantern-high.glb) | [tools/build-cinder-cast.mjs](../../../tools/build-cinder-cast.mjs) | `e50346f4de342a2c5c1a009892f170e16483308f7f898d0f45027321c3cf63e9` |
| `room-quarters` | [assets/interiors/room-quarters.glb](../../../assets/interiors/room-quarters.glb) | [tools/build-room-assets.mjs](../../../tools/build-room-assets.mjs) | `86139b5d0232d4ea6509be287907e1e9702cd31369ca48bc9fe017afeaf65a8b` |
| `cargo-crate-high` | [assets/props/cargo-crate-high.glb](../../../assets/props/cargo-crate-high.glb) | [tools/build-forge-assets.mjs](../../../tools/build-forge-assets.mjs) | `0f3fb159e28c8116bcb08eb5283583f452daa173c7c9bee71764ecd9eccb4c20` |

Outputs: WebP 480×270, original local render resized from 960×540. Actual rendered PNGs and the final compressed plates were visually inspected; no HUD, browser chrome or third-party image input. The preserved final freight framing fits ring and cargo silhouette; room frame clears the side wall. These are model studies, not a claim of final commissioned illustration quality.

| File | Bytes | SHA-256 |
|---|---:|---|
| [freight.webp](freight.webp) | 23,864 | `3716e3edad5a5a010b21d8e6b5e6e6d258c1b2ae13bfed58a82533d319ddaca2` |
| [passenger-bunks.webp](passenger-bunks.webp) | 18,076 | `cae4425644ec62ee0477cdf2027249fd53439d104d2b21cdedf122d46109d74f` |

## Reproduction

Run at the exact source checkout, with the accompanying evidence scripts available (or copy them into the scratch folder below). No asset files are overwritten; the vendored MeshoptDecoder decodes compressed views into **temporary** standard GLB copies, and Blender 4.3.2 CPU Cycles uses 64 samples, original model geometry/materials, deterministic procedural starfield, camera/lighting only. OpenImageDenoise was unavailable in the installed Blender build; denoising is disabled, no paid tool used. The first room/freight framing was rejected during visual inspection; the final camera fits the foreground tug and full ring, clears the room wall. This is offline reference work, not runtime rendering/performance acceptance.

```sh
OUT="$(mktemp -d)"
node docs/evidence/first-watch-original-render/decode.mjs "$OUT"
VEYRA_FIRST_WATCH_OUT="$OUT" blender -b --factory-startup --python docs/evidence/first-watch-original-render/render.py
python - "$OUT" <<'PY'
from PIL import Image
from pathlib import Path
import sys
p=Path(sys.argv[1])
for n in ['freight','passenger-bunks']:
    Image.open(p/(n+'.png')).convert('RGB').resize((480,270),Image.Resampling.LANCZOS).save(p/(n+'.webp'),format='WEBP',quality=92,method=6)
PY
```

Future optional player-facing use requires a separately approved, digest-validated **story media** path and mobile layout acceptance. The current base GLB registry already holds 256 entries; do not bypass its existing constraints, repurpose the external WebP texture validator, add the old print hook, or load a second runtime renderer merely to show a static image. Keep both plates inert in documentation until that work is explicitly authorized.
