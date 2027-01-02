# Runs inside Blender 4.2 LTS. Takes named pieces of one pinned glTF, thins them piece by piece and samples the
# texture's average colour over each triangle, in linear light.
#   blender -b --factory-startup -P tools/fittings/blender.py -- entry.gltf detail small every part,part out.json
import bpy, bmesh, json, os, sys
import numpy as np

entry, detail, small, every, parts, out = sys.argv[sys.argv.index('--') + 1:]
detail, small, every, parts = int(detail), float(small), int(every), parts.split(',')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entry)
wanted = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name in parts]
if len(wanted) != len(parts):
    raise SystemExit('missing pieces: ' + str(set(parts) - {o.name for o in wanted}))
doc = json.load(open(entry))
linear = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)

def pixels(slot):
    image = bpy.data.images.load(os.path.join(os.path.dirname(entry), doc['images'][doc['textures'][slot['index']]['source']]['uri']), check_existing=True)
    data = np.empty(image.size[0] * image.size[1] * 4, dtype=np.float32)
    image.pixels.foreach_get(data)
    return data.reshape(image.size[1], image.size[0], 4)

looks = {}
for m in doc['materials']:
    pbr = m.get('pbrMetallicRoughness', {})
    looks[m['name']] = (pixels(pbr['baseColorTexture']) if 'baseColorTexture' in pbr else None, np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]),
                        pixels(pbr['metallicRoughnessTexture']) if 'metallicRoughnessTexture' in pbr else None, pbr.get('metallicFactor', 1), 'glass' in m['name'] or 'bulb' in m['name'])

SPOTS = [(a / 7, b / 7, 1 - (a + b) / 7) for a in range(1, 6) for b in range(1, 7 - a)]   # points spread over a triangle

def mean(image, uv):
    h, w = image.shape[:2]
    return np.mean([image[int((v % 1) * (h - 1)), int((u % 1) * (w - 1))] for u, v in (sum(uv[k] * s[k] for k in range(3)) for s in SPOTS)], axis=0)

bpy.ops.object.select_all(action='DESELECT')
for o in wanted:
    o.select_set(True)
bpy.context.view_layer.objects.active = wanted[0]
bpy.ops.object.make_single_user(object=True, obdata=True)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
if len(wanted) > 1:
    bpy.ops.object.join()
whole = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
extent = sorted(whole.dimensions)[1:]
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=1e-5)
bpy.ops.mesh.separate(type='LOOSE')
bpy.ops.object.mode_set(mode='OBJECT')

# Thinning an assembly as one mesh tears its small pieces apart. Instead drop the tiny ones, keep every `every`th of a
# long row of equal ones (grille wires), and allow each piece triangles by its share of the size.
rows, faces = {}, []
for o in sorted(bpy.context.selected_objects, key=lambda o: [round(sum(c[k] for c in o.bound_box) / 8, 3) for k in (2, 0, 1)]):
    size = sorted(o.dimensions)[1:]
    if size[1] < small:
        continue
    row = rows.setdefault(tuple(round(d, 2) for d in o.dimensions), [])
    row.append(o)
for row in rows.values():
    for o in row[::every if len(row) > 8 else 1]:
        size, bm = sorted(o.dimensions)[1:], bmesh.new()
        bm.from_mesh(o.data)
        allowed = max(8, int(detail * size[0] * size[1] / (extent[0] * extent[1])))
        if sum(len(f.verts) - 2 for f in bm.faces) > allowed:
            bmesh.ops.dissolve_limit(bm, angle_limit=.03, verts=bm.verts, edges=bm.edges, delimit={'MATERIAL'})
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.to_mesh(o.data)
        count = len(bm.faces)
        bm.free()
        if count > allowed:
            bpy.context.view_layer.objects.active = o
            cut = o.modifiers.new('cut', 'DECIMATE')
            cut.ratio = allowed / count
            cut.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier=cut.name)
        mesh = o.data
        mesh.calc_loop_triangles()
        uvs = mesh.uv_layers.active.data
        for tri in mesh.loop_triangles:
            colour, factor, surface, metal, glass = looks[mesh.materials[tri.material_index].name]
            uv = [np.array(uvs[i].uv) for i in tri.loops]
            c = np.clip((linear(mean(colour, uv)[:3]) if colour is not None else 1) * factor, 0, 1)
            shiny = metal * (mean(surface, uv)[2] if surface is not None else 1)
            # Blender is Z up; the game is Y up.
            faces.append([[round(float(x), 5) for v in tri.vertices for x in (mesh.vertices[v].co[0], mesh.vertices[v].co[2], -mesh.vertices[v].co[1])],
                          [round(float(x), 4) for x in c] * 3, 2 if glass else 1 if shiny > .5 else 0])
json.dump({'low': faces}, open(out, 'w'))
