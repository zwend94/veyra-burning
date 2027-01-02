# Builds the game's rig in Blender, lays the key poses of clips.py on it as animation
# curves and writes what Blender evaluates to js/anim-data.js.
#
#   python tools/animation/author.py                  rebuild js/anim-data.js from clips.py
#   python tools/animation/author.py --save DIR       also write DIR/<clip>.blend to edit by hand
#   python tools/animation/author.py --from DIR       export the edited DIR/<clip>.blend files instead
#
# A clip in library.json (converted by retarget.py) replaces the authored clip of the same name.
#
# Needs Python 3.13 with bpy==5.3.1. Every joint is an Empty named as in js/people.js,
# holding its parent's space, so a rotation here is the rotation the game applies.
import argparse, json, os, sys
import bpy
from bpy_extras import anim_utils

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from clips import clips, ALL  # noqa: E402

from rig import FPS, rig_numbers  # noqa: E402

def joints(n):
    yield 'hips', None, (0, n['hip'], 0)
    yield 'torso', 'hips', (0, 0, 0)
    yield 'head', 'torso', (0, n['headY'], n['headZ'])
    for side, s in (('L', 1), ('R', -1)):
        yield 'arm' + side, 'torso', (s * n['shoulder'], n['shoulderY'], n['shoulderZ'])
        yield 'fore' + side, 'arm' + side, (0, -n['upper'], 0)
        yield 'leg' + side, 'hips', (s * n['legX'], n['legY'], 0)
        yield 'shin' + side, 'leg' + side, (0, -n['thigh'], 0)
        yield 'foot' + side, 'shin' + side, (0, -n['shin'], 0)

# channel -> (joint, property, axis, sign): value on the rig = sign * value in the clip (pelvis adds to its rest)
CHANNEL = {
    'px': ('hips', 'location', 0, 1), 'py': ('hips', 'location', 1, 1),
    'ry': ('hips', 'rotation_euler', 1, 1), 'rz': ('hips', 'rotation_euler', 2, 1),
    'tx': ('torso', 'rotation_euler', 0, 1), 'ty': ('torso', 'rotation_euler', 1, 1), 'tz': ('torso', 'rotation_euler', 2, 1),
    'hx': ('head', 'rotation_euler', 0, 1), 'hy': ('head', 'rotation_euler', 1, 1), 'hz': ('head', 'rotation_euler', 2, 1),
    'lax': ('armL', 'rotation_euler', 0, 1), 'lin': ('armL', 'rotation_euler', 1, -1), 'lout': ('armL', 'rotation_euler', 2, 1), 'lex': ('foreL', 'rotation_euler', 0, 1),
    'rax': ('armR', 'rotation_euler', 0, 1), 'rin': ('armR', 'rotation_euler', 1, 1), 'rout': ('armR', 'rotation_euler', 2, -1), 'rex': ('foreR', 'rotation_euler', 0, 1),
}

def build(numbers):
    """An empty scene holding the rig, Y-up like the game, stood upright for Blender's Z-up view."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene; scene.render.fps = FPS
    def empty(name, parent, at, size=.03):
        o = bpy.data.objects.new(name, None); o.empty_display_size = size; scene.collection.objects.link(o)
        o.parent = parent; o.location = at
        o.rotation_mode = 'ZYX'  # Blender's ZYX is Rx*Ry*Rz, three.js's default 'XYZ'
        return o
    root = empty('rig', None, (0, 0, 0), .1); root.rotation_mode = 'XYZ'; root.rotation_euler = (1.5707963267948966, 0, 0)
    out = {}
    for name, parent, at in joints(numbers): out[name] = empty(name, out.get(parent, root), at)
    return out

def keyframe(rig, numbers, seconds, loop, keys):
    frames = round(seconds * FPS)
    poses = dict(keys)
    if loop: poses[seconds] = keys[min(keys)]
    for t, pose in sorted(poses.items()):
        for ch, (joint, prop, axis, sign) in CHANNEL.items():
            o = rig[joint]; rest = numbers['hip'] if ch == 'py' else 0
            getattr(o, prop)[axis] = rest + sign * pose[ch]
            o.keyframe_insert(prop, index=axis, frame=1 + t * frames / seconds)  # whole frames, so the loop closes on one
    for o in rig.values():
        data = o.animation_data
        if not data or not data.action: continue
        for curve in anim_utils.action_get_channelbag_for_slot(data.action, data.action_slot).fcurves:
            for k in curve.keyframe_points: k.interpolation = 'BEZIER'; k.handle_left_type = k.handle_right_type = 'AUTO_CLAMPED'
            if loop: curve.modifiers.new('CYCLES')  # auto handles then meet across the seam
            curve.update()
    bpy.context.scene.frame_start, bpy.context.scene.frame_end = 1, frames if loop else frames + 1
    return frames

def sample(rig, numbers, frames, loop, mask):
    out = {ch: [] for ch in mask}
    for f in range(1, frames + (1 if loop else 2)):
        bpy.context.scene.frame_set(f)
        for ch in mask:
            joint, prop, axis, sign = CHANNEL[ch]
            v = getattr(rig[joint], prop)[axis] - (numbers['hip'] if ch == 'py' else 0)
            out[ch].append(round(sign * v, 3) + 0.0)
    return out

def entry(name, seconds, loop, frames, values):
    channels = ', '.join(f'{ch}:{json.dumps(v, separators=(",", ":"))}' for ch, v in values.items())
    return f"  {name}: {{ s: {round(seconds, 4):g}, loop: {str(loop).lower()}, n: {frames}, c: {{ {channels} }} }},"

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--save'); ap.add_argument('--from', dest='source'); ap.add_argument('--out', default=os.path.join(ROOT, 'js', 'anim-data.js'))
    ap.add_argument('--library', default=os.path.join(HERE, 'library.json'))
    args = ap.parse_args(); numbers = rig_numbers(); done = []
    library = json.load(open(args.library, encoding='utf8'))['clips'] if os.path.exists(args.library) else {}
    unknown = set(library) - {name for name, *_ in clips()}
    if unknown: raise SystemExit(f'library.json names clips that clips.py does not: {sorted(unknown)}')
    for name, seconds, loop, mask, keys in clips():
        if name in library:
            c = library[name]
            done.append(entry(name, c['s'], c['loop'], c['n'], c['c']))
            continue
        if args.source:
            path = os.path.join(args.source, name + '.blend'); bpy.ops.wm.open_mainfile(filepath=os.path.abspath(path))
            rig = {j: bpy.data.objects[j] for j, _, _ in joints(numbers)}
            scene = bpy.context.scene; frames = scene.frame_end - (0 if loop else 1); seconds = frames / FPS
        else:
            rig = build(numbers); frames = keyframe(rig, numbers, seconds, loop, keys); seconds = frames / FPS
        values = sample(rig, numbers, frames, loop, mask)
        if args.save:
            os.makedirs(args.save, exist_ok=True); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(args.save, name + '.blend')), copy=True)
        held = {ch: (v[0] if all(x == v[0] for x in v) else v) for ch, v in values.items()}
        done.append(entry(name, seconds, loop, frames, held))
    rig_line = ', '.join(f'{k}: {v:g}' for k, v in numbers.items())
    with open(args.out, 'w', encoding='utf8', newline='\n') as f:
        f.write('// Generated by tools/animation/author.py from Blender curves and library.json. Do not edit: see docs/ANIMATION_PIPELINE.md.\n')
        f.write(f'export const FPS = {FPS};\n// The joint numbers the clips were authored on.\nexport const RIG = {{ {rig_line} }};\n')
        f.write(f"export const CHANNELS = {json.dumps(ALL, separators=(',', ':'))};\n")
        f.write('export const CLIPS = {\n' + '\n'.join(done) + '\n};\n')
    print(f'{args.out}: {len(done)} clips, {os.path.getsize(args.out)} bytes')

main()
