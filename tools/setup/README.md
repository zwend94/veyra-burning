# Free asset tools: install and use

Four free tools that the model builders and picture checks use. The galactic
expansion kits are built and checked with them (Dec 31, 2026). They live in a
folder outside the repository and never ship with the game.

| Tool | Version | Licence | What it is for here |
|---|---|---|---|
| Blender, as the Blender Foundation's `bpy` package | 4.2.23 LTS | GPL-3.0 (the tool; not the models made with it) | Shaping models and converting CC0 downloads |
| meshoptimizer | 0.23.0 | MIT | Packing GLB files small |
| Khronos glTF Validator | 2.0.0-dev.3.10 | Apache-2.0 | Checking that a GLB file is valid |
| `@sparticuz/chromium` | 158.0.1 | MIT (package), BSD-3-Clause (Chromium) | Pictures and browser tests with no installed browser |

## Install once per machine

```bash
sh tools/setup/install.sh /path/outside/the/repo
. /path/outside/the/repo/env.sh
```

It needs Linux on x64 with Node 22 and Python 3.11: the packaged Chromium is a
Linux build and does not run on macOS or Windows. Use an installed Chrome there
and set `VB_CHROMIUM_EXECUTABLE` to it. The folder must be outside the repository,
also when reached through a link, and the path may not contain `..`.
`sh tools/setup/test-install.sh` checks those rules without installing anything.

Installing took 12 seconds with Blender already downloaded (about 400 MB the
first time). It is a step of its own: follow your session's rules on asking
first. Run the second line again in each new shell.
It sets `BLENDER`, `VEYRA_ASSET_TOOLS` and `VB_CHROMIUM_EXECUTABLE`, which the
builders and tests already read.

Pictures and browser tests also need Playwright, which this does not install; see
[browser verification](../../docs/BROWSER_VERIFICATION.md#1-setup). With a global
copy, set `NODE_PATH` to its `node_modules` folder.

## Use

| To do this | Run |
|---|---|
| Rebuild the Blender craft, or check they are unchanged | `node tools/build-craft-assets.mjs [id ...] [--check]` |
| Rebuild or check the Forge detail models | `node tools/build-forge-assets.mjs [id ...] [--check]` |
| Bring in a CC0 model | [tools/intake](../intake/README.md) |
| Run your own Blender script | `"$BLENDER" -b --python SCRIPT.py -- ARGS` |
| Check any GLB files or folders | `node tools/setup/check-glb.mjs PATH ...` |
| Picture a model at each detail level | `node tools/forge/capture.cjs cargo-tug --out=/tmp/tug.png` |
| Run one browser test | `node tests/cantina.cjs` |

## Limits

- `$BLENDER` is a small stand-in that only runs scripts in the background, the
  way the builders do. It has no window and opens no `.blend` file from the
  command line; open one inside the script.
- Chromium here draws in software. Use it to look at things and count draws and
  triangles, never to judge frame rate or to stand in for a phone.
- Chromium unpacks once into the system's temporary folder (`$TMPDIR`, normally
  `/tmp`): `chromium`, `fonts/` and four SwiftShader files, about 230 MB in all.
  That folder must be writable and allow programs to run. Later runs reuse
  whatever file is at `/tmp/chromium`, so on a machine that other people share,
  set `TMPDIR` to a folder of your own first. If it is cleared, load `env.sh` again.
- `capture.cjs` shows all three detail levels unless told otherwise. For a model
  with one level add `--tiers=base`.
- The validator cannot look inside meshopt-compressed files. It reports that as a
  note; the game's own loader tests cover the rest.
- At most three browsers at once: four ran out of memory.
