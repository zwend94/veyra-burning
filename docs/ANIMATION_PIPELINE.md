# Animation pipeline

How authored animation is made, played and checked. The character models and their rig are in [CHARACTER_PIPELINE.md](CHARACTER_PIPELINE.md). Clips must meet items 8 and 9 of the [Low minimum fidelity](VISUAL_STANDARDS.md#low-minimum-fidelity-permanent) at Low.

## State

| Who | Set | Clips |
| --- | --- | --- |
| Odessa (`PERFORMERS`) | named | `idle`, `shift`, `work`, `greet`, `talk`, `explain`, `sit`, `sitTalk`, `walk` |
| Brannik, Tamsin, Deke, Ilse, Oriel, Quellan, Wenna | host or watch | `idle`, `shift`, `greet`, `talk`, `explain`, `walk` |
| Companions and named Long Lane actors | watch | bounded gaze and the watch set |
| Capital ship crew | crew | `civicWork` at a registered station, `civicIdle`, `civicTalk`, `civicWalk` |
| Halden crowd (`CROWD_PLACES`) | civic | `civicIdle`, `civicWork`, `civicWave`, `civicTalk`, `civicWalk` |

Odessa normally stands in play. Her `walk`, `sit` and `sitTalk` have isolated pose checks. Crew gestures use the existing instanced figures. A nearby crew member uses the work clip only at a registered station and switches to dialogue gestures when addressed. Mission actors ease through turns and gesture when their authored line is open. Rig playback remains bounded by the existing distance and quality limits.

## What a clip may move

`js/anim-player.js` blends a clip over the procedural pose inside `animatePerson`, and after `posture()` for the crowd.

- A clip writes the pelvis, spine, head, shoulders and elbows. It never keys a foot: the gait's leg solver runs afterwards and keeps feet planted or walking, so blending cannot slide them.
- It never moves the person. Position, facing, collision, dialogue and timing stay with the game.
- Aiming, blade stances, swings, stagger, casting, jumping, riding and death fade the layer out, and their poses are computed after it. Running fades it out too.
- `walk` is played by the gait's own distance phase, and writes no pelvis channel.
- The crowd draws hinges only, so a civic clip keys shoulder, elbow, lean and head turn. A hand on a satchel strap or folded in a robe stays where it is.

## Blending and quality

A change of clip starts from the pose on screen. Resting clips cross in 0.8 to 0.9 s, speech, gait and seat in 0.45 s (`FADES`). A rig hidden for more than half a second starts afresh.

| Graphics | Performs within | Sampling |
| --- | ---: | --- |
| Low | 14 m | Whole frames; one resting and one talking clip |
| Medium | 24 m | Blended frames, all clips |
| High | 40 m | Same |
| Ultra | 60 m | Same |

Outside that range a person keeps the procedural pose. State is one small record per performer; there are no GPU resources, downloads or saved fields.

## Free sources first

Owner direction, 2026-12-30: for graphics work, find, adapt and integrate free, commercially usable assets before making them from scratch, without costing performance. Licences follow [the asset rules](../assets/CREDITS.md). So before authoring a new clip, look for one to retarget.

First place to look: Quaternius' [Universal Animation Library](https://opengameart.org/content/universal-animation-library), free standard pack, CC0 1.0 (`License.txt` inside the zip). Read on 2026-12-30, zip sha256 `18ff1a7215f4852b320203e8aaf02a1578b5c8eef9027fbaedfcedc7b85a3ac2`.

| Our need | Clips in the pack |
| --- | --- |
| Standing, talking | `Idle_Loop`, `Idle_Talking_Loop` |
| Seated | `Sitting_Idle_Loop`, `Sitting_Talking_Loop`, `Sitting_Enter`, `Sitting_Exit` |
| Walking | `Walk_Loop`, `Walk_Formal_Loop` |
| Work | `Interact`, `PickUp_Table`, `Fixing_Kneeling` |

The pack's files are not in the repository. `tools/animation/retarget.py` converts chosen clips into `tools/animation/library.json`, and `author.py` uses a clip there in place of the authored one of the same name. Playback code and cost are unchanged.

```bash
python tools/animation/retarget.py PACK.glb   # the pack's Godot .glb; rewrites library.json
python tools/animation/author.py              # then rebuild js/anim-data.js
python tools/animation/retarget.py PACK.glb --out F --pick idle=Idle_Loop   # try others
python tools/animation/author.py --library F --out G                        # without touching the game
```

It maps the pelvis, spine, head, shoulders and elbows; drops feet, fingers, wrists and root motion; keeps only hinges for the crowd; faces the figure forward; replaces the pack's stance with our upright one; and pulls its wide mannequin arms in, easing out only where a wrist would enter the trunk. It stops if an arm misses the source direction by more than 3 degrees.

In use: `sit` and `explain`. Compared as still poses on Odessa's rig, 2026-12-30, the rest stayed authored:

| Clip | Why |
| --- | --- |
| `idle` | Converted has no weight shift or looking about; 2.5 s loop |
| `talk`, `sitTalk`, `civicTalk` | Authored gestures are larger and more varied |
| `walk`, `civicWalk` | Converted arms swing mostly behind the body |
| `work`, `shift`, `greet`, `civicWave` | The pack has no matching loop |

The converted `sit` puts the hands on the thighs, where the authored one left them above the lap, but it is a 1.7 s breathing loop with no looking about.

### Cast and crew evidence

The Sentinel desktop and Eternity touch fixtures opened the navigator's real dialogue and observed the talk clip. The crew completed patrol and friendly-fire regression checks and rebuilt on Continue. Both profiles met the existing resource ceilings.

| Sample | Draw calls | Triangles | Geometries | Textures | Heap MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sentinel desktop, after combat | 61 | 105k | 45 | 15 | 173.2 |
| Sentinel desktop, after Continue | 55 | 96k | 104 | 29 | 195.1 |
| Eternity touch, after combat | 68 | 138k | 52 | 16 | 165.2 |
| Eternity touch, after Continue | 51 | 172k | 101 | 29 | 180.3 |

The native reader checks work-to-talk transitions, planted feet, the head turn and distance cut-off. The motion uses registered Blender clips, including the retargeted CC0 dialogue variant. No new mesh, clip or save record is needed.

[Watch Alis Denn’s live Zenith dialogue](evidence/cast-performance/zenith-dialogue.mp4). The Low Chromium fixture exercised the actual interaction. Alis used dialogue gestures while Lio kept the distant procedural pose.

Independent hosted software-WebGL verification: [named cast desktop/touch](https://github.com/zwend94/veyra-burning/actions/runs/53088067148) at `7c1c62ab` used ordinary KeyE/touch interaction with Alis Denn, observed `explain`, and kept Lio Fenn at the Low procedural fallback (29.09 m desktop and 29.09 m touch), with no page errors. [Crew desktop/touch rerun](https://github.com/zwend94/veyra-burning/actions/runs/53088440736) at `d771d498` passed all existing console, firearm, charge, Hush, blade, patrol, hostile-control and saved Continue assertions. The fixture now waits 250 real ms for the existing 180 ms modal guard and requires Leave to close the actual dialogue before firing; no gameplay assertion or resource ceiling changed. Sentinel desktop: 61 draws/105k triangles/179.3 MiB after combat and 55/96k/159.3 MiB after Continue. Eternity touch: 68/138k/168.8 MiB and 51/172k/149.7 MiB respectively. These are software-browser results, not physical-device measurements.

## Authoring

Needs Python 3.13 with `bpy==5.3.1` in a folder outside the repository. The game never loads Blender output other than `js/anim-data.js` (86 KB).

```bash
python tools/animation/author.py                  # clips.py -> js/anim-data.js, about 2 s
python tools/animation/author.py --save DIR       # also write one editable .blend per clip
python tools/animation/author.py --from DIR       # export hand-edited .blend files instead
node tests/animation.mjs                          # rig fit, blending, feet, combat, crowd; no browser
node tests/animation-live.cjs desktop             # in the game (or phone); pictures in tests/shots/anim-*.png
```

- **Rig compatibility.** The script reads the limb lengths from `js/people.js` and builds one Empty per joint with the game's names. Y is up and the rotation order matches three.js, so a number in Blender is the number the game applies. `--save` and `--from` skip the clips that `library.json` supplies. The test fails if the rig moves away from the data.
- **Key poses** are in `tools/animation/clips.py`; Blender's auto-clamped Bezier curves, cyclic for loops, are sampled at 24 frames a second. The motion in `clips.py` is original; the clips in `library.json` replace theirs.
- **Hand edits** made with `--from` live only in `js/anim-data.js`. To keep them reproducible, move them back into `clips.py`.

### Add a clip or a performer

1. Add key poses to `NAMED` or `CROWD` in `clips.py` (`MASK` if it should leave channels alone) and run the script.
2. Name it in a set in `SETS` in `anim-player.js`.
3. For a named person add a row to `PERFORMERS` (rigs made by `addNamed`); for a crowd add the place to `CROWD_PLACES`. Another kind of rig attaches `createPerformer()` to `userData.perform`.
4. Extend the two tests, and look at the pictures.

## Lessons

| What we saw | Cause | Do this |
| --- | --- | --- |
| A seam in a looping clip; an edited `.blend` exported differently | A duration that was not a whole number of frames | Keys are scaled onto whole frames; the script reports the rounded length |
| An arm whipped between resting poses | One 0.4 s fade for everything, with an arm travelling 1.3 rad | Give resting clips a long fade and check degrees per frame, not only the final pose |
| "Hand on hip" landed on the stomach | Guessed shoulder angles | Solve for the hand position on the joint hierarchy, then look at it |
| The crowd picture showed no gesture | The talk timer had run out while the test did other things | Set the state again just before the picture |

## Coverage and limits

- **Zenith coverage:** exception. This is presentation on people already in the world, with no state to isolate.
- **Open:** seated patrons, regional ambient casts, finger or facial rigs, contact IK for console controls, and physical devices.
- **Ready to integrate:** the authoring scripts, the playback layer, and the Odessa and Halden prototypes, subject to the owner's approval.
- **Still to do, none of it blocking the prototypes:** a look on a physical phone and GPU; interior patrons (the obvious use for `sit` and `sitTalk`); other named people; other places' crowds; more gestures.
