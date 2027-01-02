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

## Player locomotion

Player foot phase follows the distance actually moved after collision resolution. It uses forward, sideways and reverse displacement in the rig’s facing frame. At a steady pace the support ankle travels backward by the same distance as the root travels forward. The existing two-bone solver preserves the joint lengths, with extra stance width and lower foot pitch during a strafe. Airborne feet tuck on ascent and reach toward the ground on descent. The landing bend reads the existing impact speed. The dash interrupts the gait and eases into a balanced pose while the movement controller owns the dash itself.

The change reuses the native character rig, gait poses and two-bone solver. The CC0 library supplies upper-body clips and its retarget drops foot and root channels, so it cannot drive these contact calculations. No new clip or asset is required.

`node tests/animation.mjs` compares stance contact against the shared reference gait and checks teleport, jump and landing transitions. `node tests/animation-player.cjs desktop` and `phone` run the live controls on the Halden apron and report motion and renderer counters. Passing `record` captures the live rig on a simple grid for inspection.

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

## Wasp rider contact

The rider uses both grips and footpeg tops defined by the Wasp hull builder. The existing two-bone solve holds wrists and ankles at those points through roll. The torso leans into the reach and banks against the turn. The last seated pose eases out on the ordinary dismount. No changes to boarding, flight, steering, landing or saving are needed.

[Watch the live Wasp bank](evidence/wasp-rider/wasp-rider.mp4). The native rig check covers both bank limits with the real Wasp boarding offset (not the skycar offset) and verifies that the last seated contact pose clears on ordinary dismount. The desktop and touch Chromium checks boarded through the real prompt, banked through flight input and used Set down to return to normal foot control. Wrist and ankle target errors stayed below a millimetre in the sampled frames. The touch bank sampled 147 draw calls, 639,536 triangles, 152 geometries and 25 textures. The pose reuses the hull and rig buffers.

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

The P0-reconciled cast/crew tree `6846f869050d1dc5d9513678631a589ce2801dac` at `569abec6` passed both actual cast profiles and both crew profiles again in [hosted run 53089354075](https://github.com/zwend94/veyra-burning/actions/runs/53089354075). Sentinel desktop: 54 draws/103k triangles/202.2 MiB after combat; 52/97k/141.1 MiB after Continue. Eternity touch: 55/132k/149.7 MiB and 47/171k/159.3 MiB respectively. Names, fallback and no page errors reproduced. These samples verify the P0+cast candidate, not the subsequent union with the player-animation trio.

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

### Player locomotion evidence

[Recorded forward movement, sprint, strafe, reverse, jump and dodge](evidence/player-locomotion/player-locomotion.mp4). The studio view shows the in-game rig driven by desktop controls, with its horizontal position held in the camera frame. The Halden runs used Chromium's software renderer. The phone viewport used the touch joystick and action controls. Both profiles covered all six input sequences without page errors. Paired runs on the parent reproduced the same movement distances and peak speeds.

| Halden sample | Draw calls | Triangles | Geometries | Textures |
| --- | ---: | ---: | ---: | ---: |
| Desktop, parent | 196 | 1,093,337 | 180 | 38 |
| Desktop, candidate | 169 | 1,129,337 | 154 | 55 |
| Phone, parent | 153 | 848,380 | 154 | 43 |
| Phone, candidate | 180 | 829,915 | 180 | 26 |

These are final-frame scene counters from separate runs. They include streamed world and crowd resources and fluctuate across reloads. The gait adds one small CPU-side record to the player rig and allocates no geometry or texture. Native measurements covered steady contact on a level surface. Explicit same-zone placements reset continuity using the existing deck placement epoch; moved hull rendering cannot introduce fake gait, and ordinary grounded gravity contacts no longer overwrite landing compression before its natural decay. Physical devices, highly uneven terrain and turning at obstacles need additional visual review.


### Player weapon and injury reactions

The player pose reads actual shot heat together with the existing cooldown. This keeps aim, dry fire and weapon selection from producing false recoil. A short hand arc passes the holster during aim-in and aim-out. After overheating, the gun drops to a lower two-handed hold until normal cooling restores readiness. The game uses heat instead of a firearm magazine, so this is a cooling reaction. A timed health loss drives the existing stagger layer for the player, with a graded return to stance. Weapons, projectiles, Hush effects, controls, combat clocks and save records retain their normal authority.

[Recorded aim, recoil, cooling, stagger and holster](evidence/player-combat/player-combat.mp4). The browser fixture witnessed an actual Sidearm projectile, the original 0.17 s fire cooldown, full cooling recovery and the existing damaging-hit path. It stages the heat bar near its limit and supplies a hit through the game's damage method.

| Halden sample | Draw calls | Triangles | Geometries | Textures |
| --- | ---: | ---: | ---: | ---: |
| Desktop after weapon and injury sequence | 175 | 1,071,686 | 164 | 38 |
| Touch viewport after weapon and injury sequence | 155 | 755,611 | 156 | 26 |

`node tests/animation-player.cjs desktop combat` or `phone combat` reproduces the checks. These software Chromium measurements include ambient scene resources.

### Combined gait, combat and rider verification

The three animation changes have a single native-tested semantic union. Software Chromium hosted [run 53089084509](https://github.com/zwend94/veyra-burning/actions/runs/53089084509) ran all six routes on exact commit `fefc2812f832dce94cfeb2457aa2e6c7355b514f`, tree `093b254592fef0467344ed04b4df9912a32bc89d`. Both control profiles passed, with zero page errors and no blocked touch controls. The native animation, Stillblade forms, capital-frame, native figure-buffer and CI-plan checks passed on that tree; the integrated visual sequence needs its own exact-tree acceptance. Gait measured 0–0.3% mid-stance drift, combat preserved the 0.17 s cooldown and actual projectile/recoil/cooling/staged hit/holster, and Wasp grip/peg errors remained below 0.055 mm while boarding and banking. These routes are staged ordinary control sequences, not a complete campaign or physical-device verification. The renderer counters in the logs are scene samples, not hardware performance or mandatory budget measurements.

| Exact route log | Original ZIP artifact ID | SHA-256 digest |
| --- | ---: | --- |
| [gait-desktop](evidence/player-locomotion/combined-desktop.log) | 18380434695 | `bbafcd31ab2192d2434bccb0deb69c99e9914ec39bcc5c05e6dc240000ebb655` |
| [gait-phone](evidence/player-locomotion/combined-phone.log) | 18381486383 | `5dba91c8e2c21604fb62d209ec92af3f9195482ff15ef2fe277a50e77af7cf3e` |
| [combat-animation-desktop](evidence/player-combat/combined-desktop.log) | 18380334075 | `be3ba08aa277c0625751a3d57021c3cac777c5f01a7df33e7e822c1e974ee496` |
| [combat-animation-phone](evidence/player-combat/combined-phone.log) | 18381077269 | `f7cfdd1965bed9de1dda8ba5eca3b93f364df26db80a5b40c663d6e6fec8b879` |
| [ride-desktop](evidence/wasp-rider/combined-desktop.log) | 18381441896 | `6a4756830c5b2b3def4cffcbdcaa33ddc7157ea447db8a0a996375525e8fa381` |
| [ride-phone](evidence/wasp-rider/combined-phone.log) | 18381660729 | `dc79c696304b347e82f803217d5936e3162434a4af7dae50dfa441a689ac4351` |
