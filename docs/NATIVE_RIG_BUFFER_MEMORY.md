# Native named-rig backing-memory reduction (staged)

Base `f99daca8cf8aeb344d27f536422983558b7b2475`. The exact #274 browser evidence has repeated raw heap failures before/through normal quality and native city/orbital scenes (see matching source attribution branch and run 52414175031); no threshold waiver. This intentionally narrow optimization does not alter the raw measurement or test scheduling, and is independent of the optional geometry-quality families, current city/planetary geometry work and cinematic implementation.

## Demonstrated retained geometry allocation

The real named-actor boot construction across the 12 surface districts, aloft, Silt, Undercroft, deep levels, interiors and Footings was reproduced in Node on the original source. 48 actual original NPC rigs (not replacement actors) retain 16,340,292 unique attribute backing bytes, including 8,980,020 bytes of bit-for-bit duplicate buffers across separate appearance templates (6,639,408 position/normal; remainder matching colors). The whole measured native city root retains 73,466,502 bytes; the separately generated Veyra orbit root retains 39,103,424 bytes and already shares repeated capital class arrays. This is actual CPU-side unique geometry array storage in those source-built scenes, not a browser heap or GPU measurement. The complete original named-rig ordered attribute SHA-256 is `679c8817e9e30076b6dcbbfee0371ff9acdac3e70dbe232d8bb1fa565ad67f08`; whole native city root digest `496528669b35c3ef52e1bb40f7239cb12d73d864e583a1b75592fb7eed402078`.

## Isolated implementation

`js/figure-buffer-pool.js` interns only exact complete Float32 arrays on immutable native figure templates after normal authoring. Attribute kind/length and a fingerprint select a bounded candidate bucket; full bitwise comparison confirms identity, including signed zero. The existing cache retains its own template geometry objects; every independent geometry, attribute, mesh, material, transform and animation remains unchanged. Weak references retain no unused arrays; 4096 entry and 4 same-key candidate limits are explicit; unsupported WeakRef hosts and exhausted/colliding entries safely keep their originals. Mutable coat/hip geometry is cloned before use exactly as before; actual independent cloth and per-geometry disposal is tested. No topology/index changes, no shared GPU object lifetime changes, no new draw, material, texture, collision or save state. The excerpted Ashwater native batched renderer still consumes the same original non-indexed attributes.

| Source-built native corpus | Before bytes | After bytes | Exact delta |
|---|---:|---:|---:|
| 48 city boot named rigs | 16,340,292 | 7,360,272 | -8,980,020 (-55.0%) |
| Entire measured native city root | 73,466,502 | 64,486,482 | -8,980,020 (-12.2%) |

All 726 named and 1,003 entire-city unique geometry identities/counts, 151,299 and 1,060,417 original triangle totals, and complete ordered attribute SHA-256 checks are unchanged. This recovers about 8.56 MiB of actual CPU backing in the measured shared starting scene without any visual degradation; additional native casts can share exact arrays later. It does **not** establish full 245/260 MiB browser headroom or resolve every existing raw failure. In particular 272.8 MiB coarse startup readings may require further independently attributed work.

## Evidence and remaining gate

`node tests/native-figure-buffers.mjs` passes actual original corpus, full geometry digest, exact buffer delta, signed-zero and capacity guards, independent mutable cloth and disposal. Its reference `--baseline` option can be copied alone into exact f99 worktree for comparison. Existing `equipment-appearance.mjs`, `kharuun-frontier.mjs` (39→3 Ashwater submissions and exact 30,135 original vertices/normals/colors), `city-cache.mjs`, `stillblade-forms.mjs`, and `prologue.mjs` passed unchanged. Syntax and diff check pass. No other code or fixture altered.

Pending actual source-pinned desktop/mobile renderer and strict memory checks on the same ordinary routes (run each command with `PROFILE` set to `desktop`, then `phone`): `node tests/asset-quality-visual.cjs PROFILE`, `node tests/connected-worlds-live.cjs PROFILE`, `node tests/fleet-detail-browser.cjs PROFILE`, `node tests/halden-crowd-crossing.cjs PROFILE`, and `node tests/wildlife-studies-browser.cjs PROFILE`; compare original raw heap and stage-local precise diagnostic separately, actual scene geometry and lifecycle, no forced GC, no weaker limits. Must confirm actual accepted browser/device measurements; this is native deterministic memory attribution only. No new hosted job, PR, merge, deployment or unrelated scene changes.


**Reconciliation after merged #285 (2026-12-28):** exact packed native-city corpus independently constructed with the figure pool disabled and enabled in separate Node processes. All 48 named actor vertex hashes, 726 geometries and 151,299 triangles unchanged. Full city 1,003 geometries / 1,060,417 triangles both; packed raw city SHA `1419d1ad1970b56d5156a8100c64a48b8f50e1ef9329ba6c70f6004d70409909` matches both processes. Retained backing bytes 64,223,004 → 55,242,984 (8,980,020 reduction); old uncompressed hash/bytes preserved above as historic evidence. #285 static color/normal representation deliberately differs; not an acceptance-budget or browser-heap claim.
