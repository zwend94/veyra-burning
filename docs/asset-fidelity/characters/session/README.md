# Session files, character pipeline

Working files from the 2026-12-30 session, kept for whoever takes over. Start with [CHARACTER_PIPELINE.md](../../../CHARACTER_PIPELINE.md). Safe to delete before merge.

| Files | What they are |
| --- | --- |
| `logs/capture-*.txt` | Raw in-game statistics per capture: draws, triangles, geometry bytes, renderer counters. `before-*` is the starting revision. `-q0` to `-q3` are Low to Ultra. `-1` and `-2` are the two halves of a 17-view Ultra set. `hero` is Carnivorous. |
| `logs/character-*.txt` | `tests/character-models.cjs` for each figure |
| `logs/existing-*.txt` | Existing playtests run with the new figures. An empty log passed without printing. |
| `logs/native-all.txt` | Every browserless test, one line each |
| `logs/native-galactic-resources-FAILS-pending-approval.txt` | The one failure in that run. It passes since the owner approved the source later the same day. |
| `probes/holo.cjs`, `probes/leak.cjs` | One-off browser probes: the audience projection close up, and projection mounts over time. `node holo.cjs OUT.png`, `node leak.cjs` |
| `probes/describe.mjs` | Prints a figure's four tiers. Run from the repository root: `node docs/asset-fidelity/characters/session/probes/describe.mjs odessa` |

Not kept: the MPFB package (download URL and digest are in `tools/registry/characters.mjs`), the Blender and Node tool installs, intermediate geometry and maps (rebuilt by `preview.sh build`), and the full-size screenshots.
