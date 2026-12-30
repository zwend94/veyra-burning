# Converts clips from a free animation pack onto the game's rig, as the same channels
# clips.py produces. See docs/ANIMATION_PIPELINE.md.
#
#   python tools/animation/retarget.py PACK.glb                  writes tools/animation/library.json
#   python tools/animation/retarget.py PACK.glb --out F --pick idle=Idle_Loop,talk=Idle_Talking_Loop
#
# PACK.glb is AnimationLibrary_Godot_Standard.glb from Quaternius' Universal Animation
# Library (CC0 1.0). Needs bpy, like author.py. Feet, fingers and root motion are dropped.
import argparse, json, math, os, sys
import bpy
from mathutils import Euler, Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from clips import ALL, HINGES, MASK, NAMED  # noqa: E402
from rig import FPS, rig_numbers  # noqa: E402

SOURCE = dict(pack='Universal Animation Library (standard)', author='Quaternius', license='CC0-1.0',
              url='https://opengameart.org/content/universal-animation-library')
# our clip -> the pack's action. Only these are converted into library.json.
ADOPTED = {'sit': 'Sitting_Idle_Loop', 'explain': 'Idle_Talking_Loop'}
TO_RIG = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))  # Blender's Z-up, facing -Y -> the rig's Y-up, facing +Z
FORWARD = Vector((0, 0, 1))
BONES = dict(hips='DEF-hips', chest='DEF-spine.003', head='DEF-head', armL='DEF-upper_arm.L', foreL='DEF-forearm.L',
             handL='DEF-hand.L', armR='DEF-upper_arm.R', foreR='DEF-forearm.R', handR='DEF-hand.R', footL='DEF-foot.L', footR='DEF-foot.R')


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FPS
    bpy.ops.import_scene.gltf(filepath=os.path.abspath(path))
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    for bone in BONES.values():
        if bone not in arm.data.bones: raise SystemExit(f'{path} has no bone {bone}')
    if arm.data.bones[BONES['armL']].head_local.x <= 0: raise SystemExit('the left arm is not on +X: not the expected skeleton')
    return arm


def frames_of(arm, action):
    """Each frame's joint positions and turns from rest, in rig axes."""
    data = arm.animation_data_create()
    data.action = bpy.data.actions[action]
    data.action_slot = data.action.slots[0]
    start, end = (round(v) for v in data.action.frame_range)
    out = []
    for f in range(start, end + 1):
        bpy.context.scene.frame_set(f)
        pos, turn = {}, {}
        for key, name in BONES.items():
            pose, rest = arm.pose.bones[name], arm.data.bones[name]
            pos[key] = TO_RIG @ pose.head
            turn[key] = TO_RIG @ (pose.matrix.to_3x3().normalized() @ rest.matrix_local.to_3x3().normalized().inverted()) @ TO_RIG.inverted()
        out.append((pos, turn))
    return out


def xyz(matrix, previous=None):
    """Three.js 'XYZ' angles of a rotation matrix (Blender calls that order 'ZYX')."""
    return matrix.to_euler('ZYX', previous) if previous else matrix.to_euler('ZYX')


def rotation(x, y, z):
    return Euler((x, y, z), 'ZYX').to_matrix()


def upper_arm(u, f):
    """The shoulder turn and elbow hinge that point the upper arm along u and the forearm along f."""
    bend = f - u * f.dot(u)
    # A nearly straight arm has no bend plane of its own; lean it to bend forward, as an elbow does.
    plane = bend + (FORWARD - u * FORWARD.dot(u)).normalized() * max(0, .06 - bend.length)
    y, z = -u, plane.normalized()
    return Matrix((y.cross(z), y, z)).transposed(), -math.atan2(bend.length, f.dot(u))


def wrist(n, side, turn, ex):
    return Vector((side * n['shoulder'], n['shoulderY'], n['shoulderZ'])) + turn @ Vector((0, -n['upper'], 0)) + turn @ rotation(ex, 0, 0) @ Vector((0, -n['fore'], 0))


def inside_trunk(p):
    return .02 < p.y < .5 and math.hypot(p.x / .16, p.z / .12) < 1


def convert(n, frames, slot, crowd):
    seated, walk = slot.startswith('sit'), slot.lower().endswith('walk')
    loop = slot not in ('greet', 'civicWave')
    scale = n['hip'] / frames[0][0]['hips'].y  # only for pelvis shifts; angles need no scaling
    if loop: frames = frames[:-1]
    if walk:  # time 0 has the left foot forward, as the gait's phase expects
        first = max(range(len(frames)), key=lambda i: frames[i][0]['footL'].z - frames[i][0]['footR'].z)
        frames = frames[first:] + frames[:first]
    # The pack stands turned and leaning, like a fighter. Keep its movement, not its stance: face
    # forward, then re-centre the spine and head on our own upright posture.
    mean = lambda values: sum(values, Vector()) / len(values)
    yaw = rotation(0, -mean([Vector(xyz(t['hips'])) for _, t in frames]).y, 0)
    frames = [({k: yaw @ v for k, v in p.items()}, {k: yaw @ m for k, m in t.items()}) for p, t in frames]
    lean = Vector((.05 if walk else .03, 0, 0))
    body = []
    for _, turn in frames:
        pelvis = Vector(xyz(turn['hips']))
        hips = rotation(0, pelvis.y, pelvis.z)
        body.append((Vector((0, pelvis.y, pelvis.z)), Vector(xyz(hips.inverted() @ turn['chest'])), Vector(xyz(turn['chest'].inverted() @ turn['head']))))
    middle = [mean([b[i] for b in body]) for i in range(3)]
    body = [(b[0] - middle[0], b[1] - middle[1] + lean, b[2] - middle[2]) for b in body]
    mean_x = sum(p['hips'].x for p, _ in frames) / len(frames)
    top = max(p['hips'].y for p, _ in frames)
    out, previous, error, pushed = {c: [] for c in ALL}, {}, 0.0, 0.0
    held = {'L': [], 'R': []}  # how far each arm is lifted from the body, frame by frame

    def euler(key, matrix):
        e = xyz(matrix, previous.get(key)); previous[key] = e; return e

    solved = []
    for (pos, _), (pelvis, torso, head) in zip(frames, body):
        ry, rz = max(-.25, min(.25, pelvis.y)), max(-.2, min(.2, pelvis.z))
        v = dict(px=0 if seated else max(-.05, min(.05, (pos['hips'].x - mean_x) * scale)),
                 py=0 if seated else max(-.035, min(0, (pos['hips'].y - top) * scale - .004)),
                 ry=ry, rz=rz, tx=torso.x, ty=torso.y, tz=torso.z, hx=head.x, hy=head.y, hz=head.z)
        # Arm directions against the straightened trunk, so a hand stays where gravity had it.
        back = (rotation(0, ry, rz) @ rotation(torso.x, torso.y, torso.z)).inverted()
        arms = {}
        for side, S, k in ((1, 'L', 'l'), (-1, 'R', 'r')):
            u = (back @ (pos['fore' + S] - pos['arm' + S])).normalized()
            f = (back @ (pos['hand' + S] - pos['fore' + S])).normalized()
            if crowd:  # hinges only: what the arms do seen from the side
                ax = math.atan2(-u.z, -u.y)
                v[k + 'ax'], v[k + 'ex'] = ax, min(0, math.atan2(-f.z, -f.y) - ax)
                v[k + 'out'] = v[k + 'in'] = 0
                continue
            m, ex = upper_arm(u, f)
            e = euler('arm' + S, m)
            got = rotation(e.x, e.y, e.z)
            error = max(error, math.degrees((got @ Vector((0, -1, 0))).angle(u)), math.degrees((got @ rotation(ex, 0, 0) @ Vector((0, -1, 0))).angle(f)))
            arms[S] = (e.x, e.y, e.z, ex); held[S].append(side * e.z)
        solved.append((v, arms))
    # The pack's mannequin is broad and holds its arms wide. Bring the closest moment of each arm
    # back to our relaxed stand, then ease out only where a wrist would enter our trunk or coat.
    wide = {S: max(0, min(v) - .11) for S, v in held.items() if v}
    for v, arms in solved:
        for side, S, k in ((1, 'L', 'l'), (-1, 'R', 'r')):
            if S not in arms: continue
            x, y, z, ex = arms[S]
            start = z = z - side * wide[S]
            while inside_trunk(wrist(n, side, rotation(x, y, z), ex)) and abs(z - start) < .5: z += side * .02
            pushed = max(pushed, abs(z - start))
            v.update({k + 'ax': x, k + 'in': -side * y, k + 'out': side * z, k + 'ex': ex})
        for c in ALL: out[c].append(round(v[c], 3) + 0.0)
    if error > 3: raise SystemExit(f'{slot}: the arms miss the source by {error:.1f} degrees')
    mask = MASK.get(slot, ALL if not crowd else HINGES)
    count = len(frames) if loop else len(frames) - 1
    return dict(s=round(count / FPS, 4), loop=loop, n=count, c={c: (out[c][0] if len(set(out[c])) == 1 else out[c]) for c in mask}), pushed


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('pack'); ap.add_argument('--out', default=os.path.join(HERE, 'library.json')); ap.add_argument('--pick')
    args = ap.parse_args()
    pick = dict(p.split('=') for p in args.pick.split(',')) if args.pick else ADOPTED
    n, arm, clips = rig_numbers(), load(args.pack), {}
    for slot, action in pick.items():
        clip, pushed = convert(n, frames_of(arm, action), slot, slot not in NAMED)
        clips[slot] = {'from': action, **clip}
        print(f'{slot} <- {action}: {clip["s"]} s, arms eased out up to {pushed:.2f} rad')
    with open(args.out, 'w', encoding='utf8', newline='\n') as f:
        json.dump(dict(source=SOURCE, clips=clips), f, separators=(',', ':')); f.write('\n')
    print(f'{args.out}: {len(clips)} clips, {os.path.getsize(args.out)} bytes')


main()
