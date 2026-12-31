# Adapt three pinned CC0 Kenney Space Kit civilian craft using their original
# hull mesh. Surface-conforming panels follow the original hull's triangles.
# Coordinates are game metres, +Y up, nose -Z. The historic placement box,
# silhouette extremes, forward axis, two material slots and base ID stay fixed.
# blender -b --factory-startup -P ... -- ID SOURCE.glb out.json
import bpy, json, math, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree

name, entry, out = sys.argv[sys.argv.index('--') + 1:]
MATTE, METAL = 0, 1
# Exact existing registry envelopes. They are preserved, not enlarged for art.
PROFILES = {
    'speeder-runabout': ((1.6, 1.28, 1.68), (0xc9d1d4, 0xa1b5be, 0x526472, 0x91a5ad, 0x477d98, 0xe0d6bb)),
    'speeder-dart': ((.96, 1.2, 1.621), (0xeee2bc, 0x63968b, 0x4d6058, 0xb6a77b, 0x5f9f99, 0xe2c58b)),
    'speeder-cargo': ((1.28, 1.28, 1.96), (0xcbb28d, 0xb17b51, 0x575752, 0x899997, 0x547280, 0xe5b66e)),
}
if name not in PROFILES: raise ValueError(name)
(w, h, d), palette = PROFILES[name]
hull, paint, dark, steel, glass, trim = palette
limits = ((-w, 0, -d), (w, h, d))

def rgb(c):
    vals = [(c >> shift & 255) / 255 for shift in (16, 8, 0)]
    return [round(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4, 4) for v in vals] * 3

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entry)
vertices, polygons, material = [], [], []
for ob in sorted(bpy.context.scene.objects, key=lambda o: o.name):
    if ob.type != 'MESH': continue
    ob.data.calc_loop_triangles()
    offset = len(vertices)
    for v in ob.data.vertices:
        x, y, z = ob.matrix_world @ v.co
        vertices.append((x * 1.6, z * 1.6, -y * 1.6))
    for t in ob.data.loop_triangles:
        polygons.append(tuple(offset + i for i in t.vertices))
        material.append(ob.data.materials[t.material_index].name)
lo = [min(p[k] for p in vertices) for k in range(3)]
hi = [max(p[k] for p in vertices) for k in range(3)]
# Keep the original shape and fit the unchanged historic canonical box.
vertices = [Vector([round(limits[0][k] + (p[k] - lo[k]) / (hi[k] - lo[k]) * (limits[1][k] - limits[0][k]), 5) for k in range(3)]) for p in vertices]
tree = BVHTree.FromPolygons(vertices, polygons, all_triangles=True)
original = []
def tri(dst, pts, colour, slot):
    if (pts[1] - pts[0]).cross(pts[2] - pts[0]).length < .0000001: return
    dst.append([[round(v, 5) for p in pts for v in p], rgb(colour), slot])
for poly, mat in zip(polygons, material):
    # Materials are semantic in the source; use muted world-specific paint,
    # glass and exposed alloys instead of the kit's highly saturated toy paint.
    colour = {'metal': hull, 'metalRed': paint, 'metalDark': steel, 'dark': dark}.get(mat, hull)
    tri(original, [vertices[i] for i in poly], colour, METAL if mat in ('metal', 'metalDark') else MATTE)

# Add an inset, two-tone bevelled panel *on* the actual 3D hull. Rays at
# footprint corners conform to the same patch instead of floating decals or
# broad primitives. A bent/edge-crossing patch is rejected, not stretched.
# Axis = direction outward; coordinates (u,v) map to its plane.
def panel(dst, axis, center, size, outer, inner, depth=.026, bevel=.14, slot=METAL):
    k = next(i for i,v in enumerate(axis) if v)
    sign = axis[k]
    u, v = ((0, 2) if k == 1 else (2, 1) if k == 0 else (0, 1))
    normal = Vector(axis)
    # Receding corners make a shallow chamfered plate, not separate decals.
    corners = [(-1,-1),(1,-1),(1,1),(-1,1)]
    rings = []
    for inset, lift in ((1, -.005), (1 - bevel, depth)):
        layer = []
        for a,b in corners:
            o = [0,0,0]
            o[k] = limits[1 if sign>0 else 0][k] + sign
            o[u] = center[0] + a * size[0] * inset * .5
            o[v] = center[1] + b * size[1] * inset * .5
            p,n,_,_ = tree.ray_cast(o, -normal)
            if p is None or n.dot(normal) < .66: return False
            q = p + normal * lift
            if any(q[i] < limits[0][i] - .000001 or q[i] > limits[1][i] + .000001 for i in range(3)): return False
            layer.append(q)
        rings.append(layer)
    n = (rings[1][1] - rings[1][0]).cross(rings[1][2] - rings[1][0])
    if n.length < 1e-7: return False
    if n.dot(normal) < 0:
        for r in rings: r.reverse()
    face = rings[1]
    # Reject panels crossing a hard edge by checking the original central hit.
    mid = sum(face, Vector()) * .25
    start = mid.copy(); start[k] = limits[1 if sign>0 else 0][k] + sign
    hit,n,_,_ = tree.ray_cast(start, -normal)
    if hit is None or abs((mid - hit).dot(normal) - depth) > .035 or n.dot(normal) < .66: return False
    for a in range(4):
        b = (a+1)%4
        tri(dst, [rings[0][a], rings[0][b], face[b]], outer, slot)
        tri(dst, [rings[0][a], face[b], face[a]], outer, slot)
    tri(dst, [face[0],face[1],face[2]], inner, slot)
    tri(dst, [face[0],face[2],face[3]], inner, slot)
    return True

def detail(dst, tier):
    count = 0
    def top(x,z,sx,sz,outer=steel,inner=paint,depth=.035):
        nonlocal count
        count += panel(dst,(0,1,0),(x*w,z*d),(sx*w,sz*d),outer,inner,depth)
    def side(s,z,y,sz,sy,outer=steel,inner=paint,depth=.03):
        nonlocal count
        count += panel(dst,(s,0,0),(z*d,y*h),(sz*d,sy*h),outer,inner,depth)
    def front(s,x,y,sx,sy,outer=steel,inner=trim,depth=.025):
        nonlocal count
        count += panel(dst,(0,0,s),(x*w,y*h),(sx*w,sy*h),outer,inner,depth)

    if name == 'speeder-runabout':
        # Chandra civic two-seater: ceramic-nosed hood, insulated side
        # consoles, cooling louvers on the paired hover pods, utility trim.
        top(0,-.48,.22,.32,steel,glass,.045)
        top(0,-.73,.17,.10,dark,trim,.026)
        for s in (-1,1):
            top(s*.65,.37,.22,.43,steel,hull,.048)
            top(s*.34,.40,.15,.35,dark,trim,.038)
            side(s,-.30,.53,.32,.12,steel,paint,.044)
            front(1,s*.54,.29,.18,.13,dark,steel,.04)
            for z in (.26,.39,.52): top(s*.63,z,.21,.055,dark,steel,.063)
            if tier>=1:
                top(s*.58,.61,.16,.11,steel,dark,.026)
                side(s,-.51,.38,.14,.12,dark,steel,.032)
                for z in (-.24,-.06,.12): top(s*.27,z,.12,.035,steel,glass,.03)
            if tier>=2:
                for z in (.16,.31,.46,.61): side(s,z,.48,.07,.045,dark,trim,.016)
                for z in (-.45,-.36,-.27): top(s*.10,z,.055,.045,steel,trim,.02)
        if tier>=1:
            top(0,.60,.23,.12,dark,glass,.035)
            for z in (-.62,-.52,-.42): top(0,z,.11,.032,steel,glass,.07)
        if tier>=2:
            for s in (-1,1):
                for z in (.24,.37,.50): top(s*.76,z,.038,.08,dark,trim,.036)
    elif name == 'speeder-dart':
        # Habes single-seat racer: jade ceramic prow, champagne metal
        # accent lines, broad pod lids and separate cooling surfaces.
        top(0,-.57,.30,.18,steel,paint,.04)
        top(0,-.85,.21,.08,dark,trim,.026)
        top(0,-.33,.24,.10,steel,glass,.027)
        top(0,-.16,.16,.09,dark,trim,.026)
        top(0,.34,.18,.10,steel,paint,.028)
        for s in (-1,1):
            top(s*.70,.33,.21,.23,steel,hull,.044)
            top(s*.70,.34,.10,.13,dark,trim,.064)
            top(s*.55,.24,.10,.12,steel,glass,.028)
            top(s*.59,.53,.10,.08,dark,steel,.028)
            front(1,s*.59,.30,.10,.10,dark,steel,.032)
            side(s,-.34,.35,.12,.10,steel,paint,.035)
            for z in (.24,.38,.48): top(s*.77,z,.08,.045,dark,steel,.062)
            if tier>=1:
                top(s*.57,.17,.10,.08,steel,paint,.035)
                top(s*.64,.44,.07,.06,steel,trim,.036)
                side(s,-.63,.46,.13,.11,dark,trim,.025)
                for z in (-.22,-.12,-.02): top(s*.67,z,.08,.035,steel,glass,.027)
            if tier>=2:
                for z in (.20,.30,.41,.52): top(s*.86,z,.04,.075,dark,trim,.02)
                for z in (-.66,-.54,-.42): top(s*.12,z,.07,.045,dark,trim,.055)
        if tier>=1: top(0,.48,.26,.23,dark,paint,.035)
        if tier>=2:
            for z in (.40,.52,.64): top(0,z,.15,.035,steel,trim,.061)
    else:
        # Kharuun work skiff: ribbed cargo cover, tie-down fittings, service
        # cheeks and cooling pods. The existing load volume stays untouched.
        for s in (-1,1):
            top(s*.30,-.67,.30,.42,steel,hull,.048)
            top(s*.32,-.39,.26,.085,dark,trim,.055)
            side(s,-.57,.49,.36,.30,steel,paint,.046)
            side(s,-.29,.58,.10,.13,dark,trim,.042)
            top(s*.73,.34,.20,.36,dark,steel,.048)
            front(1,s*.30,.31,.19,.17,dark,trim,.040)
            for z in (.24,.37,.50): top(s*.71,z,.16,.065,steel,dark,.066)
            if tier>=1:
                top(s*.33,-.85,.24,.065,steel,trim,.055)
                for z in (-.72,-.54,-.36): side(s,z,.52,.07,.25,dark,steel,.062)
                top(s*.31,-.45,.12,.05,dark,steel,.07)
            if tier>=2:
                for z in (-.83,-.68,-.52,-.36): top(s*.45,z,.045,.075,steel,trim,.066)
                for y in (.35,.48,.61): side(s,-.58,y,.15,.033,dark,trim,.064)
        top(0,-.86,.14,.15,dark,glass,.036)
        if tier>=1: top(0,-.55,.16,.22,steel,glass,.045)
    return count

result = {}
for tier,label in enumerate(('low','medium','high')):
    faces = original.copy()
    count = detail(faces,tier)
    if count < (10, 15, 20)[tier]: raise ValueError(f'{name} {label}: only {count} readable surface panels')
    result[label] = faces
    print(f'{name}: {label} {count} conforming panels, {len(faces)} triangles')
json.dump(result, open(out,'w'))
