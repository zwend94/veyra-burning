# Planet workbench

Small scripts used while building Corrowmere (Habes), Sevenbridge and Kite Harbour (Chandra). They are for a developer's own machine: nothing in the game or the test suite loads them. Run them from anywhere; they use the checkout they sit in, or the one named in `REPO`.

| Script | What it tells you |
|---|---|
| `isle.mjs`, `seven.mjs` | Mounts the island or the city in Node: meshes and triangles per layer, any spot that is blocked or off the ground, and which places can be walked to |
| `drift.mjs`, `kite.mjs` | The same for the two orbital stations, with race course lengths and the speed each medal needs |
| `mem.mjs` | Sevenbridge's buffer sizes and streaming cost. Run with `node --expose-gc` |
| `leak.mjs` | Heap and buffers before, in and after a visit to Sevenbridge. Run with `node --expose-gc` |
| `hmap.mjs [out.ppm]` | A height map of Corrowmere with roads and named spots marked |
| `overlaps.sh [min m2]` | Main's ground overlap test, run with Sevenbridge mounted. The normal test only sees the distant view |
| `isleshots.sh`, `sevenshots.sh ['view regex']` | The fixed-camera pictures, two browsers at a time |
| `sheet.py out.jpg columns in.png...` | Joins pictures into one sheet. Needs Pillow |
| `baseline-offworld.json` | The planet inventory before any of this work, for comparison with `tools/planet-inventory.cjs` |

`shim.mjs` lets Node import the game's modules without a browser. The picture scripts need Playwright and a Chromium at the path `tests/lib.cjs` expects. Four browsers at once ran a 16 GB machine out of memory, so keep to two.
