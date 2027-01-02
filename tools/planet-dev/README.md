# Planet workbench

Small scripts used while building Corrowmere (Habes), Sevenbridge and Kite Harbour (Chandra). They are for a developer's own machine: nothing in the game or the test suite loads them. Run them from anywhere; they use the checkout they sit in, or the one named in `REPO` (a relative override is resolved from the caller's working directory). Bash, Node, GNU timeout and Pillow are required for shell/picture helpers.

| Script | What it tells you |
|---|---|
| `isle.mjs`, `seven.mjs` | Mounts the island or the city in Node: meshes and triangles per layer, any spot that is blocked or off the ground, and which places can be walked to |
| `drift.mjs`, `kite.mjs` | The same for the two orbital stations, with race course lengths and the speed each medal needs |
| `mem.mjs` | Sevenbridge's buffer sizes and streaming cost. Run with `node --expose-gc` |
| `leak.mjs` | Heap and buffers before, in and after a visit to Sevenbridge. Run with `node --expose-gc` |
| `hmap.mjs [out.ppm]` | A height map of Corrowmere with roads and named spots marked |
| `overlaps.sh [top rows]` | Main's ground overlap test, run with Sevenbridge mounted. The normal test only sees the distant view; the parameter controls printed rows, not the unchanged acceptance limit. The underlying failing exit status is preserved |
| `isleshots.sh`, `sevenshots.sh ['first view regex' ['second view regex']]` | Fixed-camera pictures, two browsers at a time by default; one regex runs one browser |
| `sheet.py out.jpg columns in.png...` | Joins pictures into one sheet. Needs Pillow |
| `baseline-offworld.json` | The planet inventory before any of this work, for comparison with `tools/planet-inventory.cjs` |

`bash tools/planet-dev/test-shell.sh` validates child exit propagation, unique scratch paths, failure output and cleanup with fake commands; it is not a rendering/gameplay acceptance test.

The picture scripts print capture/contact-sheet names under `tests/shots/` with a unique run tag, propagate any failed browser or sheet creation, and remove only their own scratch logs. The overlap helper creates a uniquely named temporary test next to the real suite and removes it on exit; it does not replace the test or its acceptance threshold. Keep real failures visible: the historical exact #417 Sevenbridge diagnostic reports 266 m² versus its existing 60 m² limit; a nonzero exit is expected until that underlying geometry is corrected, not evidence that this tool is broken.

`shim.mjs` lets Node import the game's modules without a browser. The picture scripts need Playwright and a Chromium at the path `tests/lib.cjs` expects. Four browsers at once ran a 16 GB machine out of memory, so keep to two.

Local corrective verification on the original runtime base `4e63091`: all seven standalone Node scripts ran; the shell regression passes 13 cases, the real overlap command returns 1 and preserves the 266 m² / 60 m² failure, and a relative `REPO` height-map run succeeds. The local one-view picture command exits 1 because Chromium is not installed (`/opt/google/chrome/chrome` missing). This is an infrastructure failure, not a rendered acceptance result; a browser-equipped exact-head review is still required.
