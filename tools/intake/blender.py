# Runs inside Blender 4.2 LTS. Turns one pinned glTF source into triangle lists
# at three sizes, with texture colour sampled per corner in linear light.
#   blender -b --factory-startup -P tools/intake/blender.py -- entry.gltf|glb [high-triangles | tiers=low,medium,high] [metal=prefix,prefix] [scale=n] out.json
# `tiers=` sets all three triangle targets; `metal=` lists material-name prefixes that read as metal
# when the source marks every material metallic (Kenney's Space Kit does).
import bpy, bmesh, json, os, struct, sys
import numpy as np
from mathutils import Vector

entry, *cap, out = sys.argv[sys.argv.index('--') + 1:]
opts = dict(a.split('=', 1) for a in cap if '=' in a)
cap = [a for a in cap if '=' not in a]
TIERS = (('low', 900, .07), ('medium', 2300, .025), ('high', 4200, .008))   # name, triangles, smallest part kept
if cap:
    TIERS = TIERS[:2] + (('high', int(cap[0]), .008),)
if 'tiers' in opts:
    t = [int(v) for v in opts['tiers'].split(',')]
    TIERS = (('low', t[0], .07), ('medium', t[1], .025), ('high', t[2], .008))
SCALE = float(opts.get('scale', 1))
METALS = tuple(opts['metal'].split(',')) if 'metal' in opts else None

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entry)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.make_single_user(object=True, obdata=True)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
if len(meshes) > 1:
    bpy.ops.object.join()
source = bpy.context.view_layer.objects.active
source.scale = (SCALE, SCALE, SCALE)     # Kenney's kits are toy-sized; `scale=` brings them to human scale
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

def read_doc(path):
    raw = open(path, 'rb').read()
    if raw[:4] != b'glTF':
        return json.loads(raw)
    size = struct.unpack_from('<I', raw, 12)[0]      # first chunk is the JSON
    return json.loads(raw[20:20 + size])

doc = read_doc(entry)

def linear(a):
    return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)

def pixels(slot):
    uri = doc['images'][doc['textures'][slot['index']]['source']]['uri']
    image = bpy.data.images.load(os.path.join(os.path.dirname(entry), uri), check_existing=True)
    w, h = image.size
    data = np.empty(w * h * 4, dtype=np.float32)
    image.pixels.foreach_get(data)
    return data.reshape(h, w, 4)

looks = {}
for m in doc['materials']:
    pbr = m.get('pbrMetallicRoughness', {})
    looks[m['name']] = {
        'colour': pixels(pbr['baseColorTexture']) if 'baseColorTexture' in pbr else None,
        'factor': np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]),
        'surface': pixels(pbr['metallicRoughnessTexture']) if 'metallicRoughnessTexture' in pbr else None,
        'metal': (1 if m['name'].startswith(METALS) else 0) if METALS else pbr.get('metallicFactor', 1),
        'cut': m.get('alphaMode') == 'MASK',
    }

def texel(image, uv):
    h, w = image.shape[:2]
    return image[int((uv[1] % 1) * (h - 1) + .5), int((uv[0] % 1) * (w - 1) + .5)]

def drop_small(bm, floor):
    # Loose parts too small to read at this size only cost triangles.
    seen, doomed = set(), []
    for start in bm.verts:
        if start in seen:
            continue
        part, stack = [], [start]
        seen.add(start)
        while stack:
            v = stack.pop()
            part.append(v)
            for e in v.link_edges:
                o = e.other_vert(v)
                if o not in seen:
                    seen.add(o)
                    stack.append(o)
        lo = Vector((min(v.co[k] for v in part) for k in range(3)))
        hi = Vector((max(v.co[k] for v in part) for k in range(3)))
        if (hi - lo).length < floor:
            doomed += part
    bmesh.ops.delete(bm, geom=doomed, context='VERTS')

def triangles(mesh):
    mesh.calc_loop_triangles()
    return len(mesh.loop_triangles)

result = {}
for name, target, small in TIERS:
    ob = source.copy()
    ob.data = source.data.copy()
    bpy.context.collection.objects.link(ob)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    span = (Vector(ob.bound_box[6]) - Vector(ob.bound_box[0])).length
    drop_small(bm, span * small)
    bm.to_mesh(ob.data)
    bm.free()
    bpy.context.view_layer.objects.active = ob
    count = triangles(ob.data)
    if count > target:
        cut = ob.modifiers.new('cut', 'DECIMATE')
        cut.ratio = target / count
        cut.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier=cut.name)
    mesh = ob.data
    mesh.calc_loop_triangles()
    uvs = mesh.uv_layers.active.data
    faces = []
    for tri in mesh.loop_triangles:
        look = looks[mesh.materials[tri.material_index].name]
        points = [np.array(mesh.vertices[v].co) for v in tri.vertices]
        uv = [np.array(uvs[i].uv) for i in tri.loops]
        middle = sum(uv) / 3
        if look['cut'] and look['colour'] is not None and texel(look['colour'], middle)[3] < .5:
            continue
        colours = []
        for k in range(3):
            total = np.zeros(3)
            # Several samples near the corner, so one dark texel cannot stain a face.
            spots = [uv[k] * a + uv[(k + 1) % 3] * b + uv[(k + 2) % 3] * (1 - a - b)
                     for a, b in ((.8, .1), (.6, .2), (.6, .05), (.5, .25), (.4, .3), (.34, .33))]
            for spot in spots:
                total += linear(texel(look['colour'], spot)[:3]) if look['colour'] is not None else np.ones(3)
            colours.append(np.clip(total / len(spots) * look['factor'], 0, 1))
        metal = look['metal'] * (texel(look['surface'], middle)[2] if look['surface'] is not None else 1)
        # Blender is Z up; the game is Y up.
        faces.append([[round(float(x), 5) for p in points for x in (p[0], p[2], -p[1])],
                      [round(float(x), 4) for c in colours for x in c], 1 if metal > .5 else 0])
    result[name] = faces
    bpy.data.objects.remove(ob)

json.dump(result, open(out, 'w'))
print('INTAKE', {k: len(v) for k, v in result.items()})
