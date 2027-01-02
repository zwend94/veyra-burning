# Working files for the metropolitan fidelity work (#452)

Read the [handoff](../../docs/handoffs/METROPOLITAN_FIDELITY_HANDOFF.md) first. Nothing here is loaded by the game or the test suite. Scripts hold the original machine's paths (`/home/claude/...`); logs are raw and some record failures that were later fixed.

| Folder | Holds |
|---|---|
| `scripts/` | Launch wrappers (`run.sh`, `go.sh`, `queue.sh`), camera lists (`views`, `v2`, `all` `.json`), contact sheets (`pair.py`, `sheet.py`), early probes |
| `scripts/probes/` | `chk.mjs` model loading and release; `cap.mjs` skyline instance counts; `fly.mjs` low-flight clearance; `map.mjs` port floor plan in text; `mini.cjs` six-view budget; `zz-cycle.cjs` orbit return memory; `zz-gfx.cjs` pictures with street stats |
| `scripts/review-1/`, `review-2/` | The two reviewers' own checks |
| `logs/budget/` | `full-joint-desktop.log` is #471 `ffa22d2`. `old-joint-phone.log` is this branch + #469 on main `a4aa178`. `bd.log`, `bp.log` are an early commit, over the limit, fixed since. `mini-*`, `now-*` are six views before and after the draw-call fix |
| `logs/render/` | Picture runs, `re-*` leave-and-return, `cy-*` memory cycles. `re-phone.log` has the old test bug |
| `logs/node-tests/` | Last output per test; `ca` and `cb` are trial merges with other pull requests |
| `metrics/` | Numbers behind the pictures, `branch` and `main` |
| `images/` | Every picture taken. `before-*` is main `975fbba`; `fin-*` the final code; `q0-*` Low; `after*`, `s2-*`, `scout-*` earlier stages |

Changed from the originals: pictures were converted from PNG to JPEG, and trailing spaces were removed from text. Left out: installed packages, a copy of the game source from an older commit, and logs of the machine itself.
