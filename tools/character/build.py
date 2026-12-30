"""Build every quality tier of a character headlessly with Blender's Python API.

  python tools/character/build.py lord-malek --data MPFB/data --out WORK [--tiers 0,1,2,3] [--blend]

`python` needs `pip install bpy==5.3.1 pillow`, or run it with `blender -b -P`.
Writes WORK/<id>-<tier>.json + .bin (geometry, skin, morphs) and PNG maps, which
tools/character/compile.mjs turns into validated, compressed GLBs.
"""
import argparse, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
import design, head as heads, textures
from human import Human, JOINTS, axis_rot, bind_pose, unit
from parts import Part, lin, smooth

HERE = os.path.dirname(os.path.abspath(__file__)); TIER = ['low', 'medium', 'high', 'ultra']
SKIN_TRIS = [(1560, 380), (2350, 640), (3900, 1100), (8000, 2600)]            # head, both hands
MORPHS = [['blinkL', 'blinkR', 'open', 'gripL', 'gripR'], ['blinkL', 'blinkR', 'open', 'wide', 'browDown', 'gripL', 'gripR'], None, None]
MAPS = [dict(base=128, hair=64), dict(base=256, hair=64), dict(base=256, normal=256, orm=128, cloth=256, hair=128, metal=128, leather=128), dict(base=512, normal=512, orm=256, cloth=512, hair=256, metal=256, leather=256)]
BONES = {**JOINTS, 'eyeL': ('head', None), 'eyeR': ('head', None), **{k: ('hips', (x, .015, z)) for k, x, z in (('tailFL', .07, .06), ('tailFR', -.07, .06), ('tailBL', .07, -.06), ('tailBR', -.07, -.06))}}

def mesh_object(name, V, Q, uv=None):
    m = bpy.data.meshes.new(name); m.from_pydata([(p[0], -p[2], p[1]) for p in V], [], [list(dict.fromkeys(q)) for q in np.asarray(Q).tolist()])
    if uv is not None: m.uv_layers.new(name='UV').data.foreach_set('uv', np.asarray(uv, np.float32).ravel())
    o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); return o
def reduced(V, Q, uv, tris, keep, factor):
    """Collapse-decimate with the eyes and mouth protected; returns triangles with corner UVs."""
    o = mesh_object('reduce', V, Q, uv); n = sum(len(p.vertices) - 2 for p in o.data.polygons); g = o.vertex_groups.new(name='keep')
    for i, w in enumerate(keep): g.add([i], float(w), 'REPLACE')
    if tris < n: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n; d.use_collapse_triangulate = True;
    if tris < n and max(keep) > 0: d.vertex_group = 'keep'; d.vertex_group_factor = factor; d.invert_vertex_group = True
    if tris >= n: o.modifiers.new('t', 'TRIANGULATE')
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); P = np.zeros(len(m.vertices) * 3); m.vertices.foreach_get('co', P); P = P.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]
    T = np.zeros(len(m.loops), int); m.loops.foreach_get('vertex_index', T); U = np.zeros(len(m.loops) * 2); m.uv_layers[0].data.foreach_get('uv', U); e.to_mesh_clear(); bpy.data.objects.remove(o); return P, T.reshape(-1, 3), U.reshape(-1, 3, 2)

class Carrier:
    """Carries weights and expression offsets from the full-resolution head and hands to any lighter mesh."""
    def __init__(self, h, faces):
        self.h, t = h, heads.tris(h.F[faces]); self.t = t; a, b, c = h.V[t[:, 0]], h.V[t[:, 1]], h.V[t[:, 2]]; self.n = unit(np.cross(b - a, c - a)); self.tree = BVHTree.FromPolygons([Vector(v) for v in h.V], t.tolist())
    def at(self, P, N=None):
        I, B = np.zeros((len(P), 3), int), np.zeros((len(P), 3))
        for k, p in enumerate(P):
            q, _, i, r = self.tree.find_nearest(Vector(p))
            if N is not None and self.n[i] @ N[k] < .2:
                best = min((x for x in self.tree.find_nearest_range(Vector(p), r + .004) if self.n[x[2]] @ N[k] > .2), key=lambda x: x[3], default=None)
                if best: q, _, i, r = best
            t = self.t[i]; a, b, c = self.h.V[t]; v0, v1, v2 = b - a, c - a, np.array(q) - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; den = d00 * d11 - d01 * d01 or 1; v, w = (d11 * d20 - d01 * d21) / den, (d00 * d21 - d01 * d20) / den; I[k], B[k] = t, np.clip([1 - v - w, v, w], 0, 1)
        return lambda A: np.einsum('ij,ij...->i...', B / B.sum(1, keepdims=True), A[I])

def outward(part):
    """Turn closed shells (straps, plates, boxes, tubes) right side out; returns how many were inside out."""
    key = np.unique(np.round(part.V * 1e5).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); Q = np.asarray(part.Q); K = key[Q]; root = np.arange(key.max() + 1)
    def find(i):
        while root[i] != i: root[i] = root[root[i]]; i = root[i]
        return i
    for q in K:
        r = find(q[0])
        for k in q[1:]: root[find(k)] = r
    own = np.array([find(q[0]) for q in K]); turned = 0
    for c in np.unique(own):
        f = np.where(own == c)[0]; edges = {}
        for q in K[f]:
            q = list(dict.fromkeys(q.tolist()))
            for a, b in zip(q, q[1:] + q[:1]): e = (min(a, b), max(a, b)); edges[e] = edges.get(e, 0) + 1
        if min(edges.values()) < 2: continue
        V = part.V - part.V[Q[f[0], 0]]; t = heads.tris(Q[f]);
        if np.einsum('ij,ij->', V[t[:, 0]], np.cross(V[t[:, 1]], V[t[:, 2]])) < 0: Q[f] = Q[f][:, ::-1]; turned += 1
    part.Q = Q; return turned

def corner_normals(V, T, smooth_=True, weld=True):
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if not smooth_: return None, unit(fn)
    key = np.unique(np.round(V * 2e4).astype(np.int64), axis=0, return_inverse=True)[1].ravel() if weld else np.arange(len(V)); acc = np.zeros((key.max() + 1, 3)); [np.add.at(acc, key[T[:, j]], fn) for j in range(3)]; return unit(acc)[key], None

def ao(P, N, tree, rays=28, far=.12):
    rng = np.random.default_rng(3); g = np.arange(rays) + .5; ph = np.arccos(1 - g / rays); th = PI2 * g * .618034; L = np.stack([np.sin(ph) * np.cos(th), np.sin(ph) * np.sin(th), np.cos(ph)], 1); out = np.zeros(len(P)); wt = L[:, 2] / L[:, 2].sum()
    for i, (p, n) in enumerate(zip(P, N)):
        a = np.cross(n, [0, 1, 0] if abs(n[1]) < .9 else [1, 0, 0]); a /= np.linalg.norm(a) + 1e-9; D = L @ np.stack([a, np.cross(n, a), n]); o = Vector(p + n * .0065); s = 0  # clear of the finer cut of the same cloth, which otherwise blackens corners lying in a fold
        for d, w in zip(D.tolist(), wt): r = tree.ray_cast(o, d, far)[3]; s += w if r is None else w * (r / far) ** .7
        out[i] = s
    return out
PI2 = 2 * np.pi
SLOTS, GLOVES = {}, []
def slot(C, pal):
    """Which recolourable palette entry (recipe `tint`) a part was cut from; 0 keeps its own colour."""
    c = unit(C[0] + 1e-12); return next((i for k, i in SLOTS.items() if c @ unit(pal[k]) > 1 - 1e-9), 0)

def assemble(h, H, pal, tier, uvs, carrier, skin_design, occluder):
    D = design.TIERS[tier]; parts, face = skin_design(h, H, pal, D); turned = {}
    for p in parts + face: turned[p.material] = turned.get(p.material, 0) + outward(p)
    print(' ', TIER[tier], 'shells turned outward', turned, flush=True); morphs = MORPHS[tier] or list(h.shapes); uv_head, uv_hand, inner = uvs; prims = {'body': {}, 'face': {}}
    def put(mesh, material, V, T, N, C, uv, W, S=None, L=None):
        g = prims[mesh].setdefault(material, []); g.append((V, T, N, C, uv, W, S, np.zeros(len(V), bool) if L is None else L))
    eyec = {'eye' + S: getattr(H, 'eye' + S) for S in 'LR'}
    for p in parts + face:
        T = heads.tris(p.Q); T = T[np.linalg.norm(np.cross(p.V[T[:, 1]] - p.V[T[:, 0]], p.V[T[:, 2]] - p.V[T[:, 0]]), axis=1) > 1e-10]; mat = 'leather' if p.material == 'ceramic' else p.material; uv = p.uv * 0 if p.material in ('ceramic', 'eye') else p.uv; V, C, W = p.V, p.C, p.W; moving = p in face
        S = None
        if moving: get = carrier.at(p.anchor); S = {k: get(h.shapes[k]) for k in morphs}
        bare_skin = mat == 'skin'  # bare limbs share the head and hands' draw, and hold still under every expression
        if bare_skin: moving, S, uv = True, {k: np.zeros((len(V), 3)) for k in morphs}, p.uv
        C = np.column_stack([C, np.full(len(C), 1 - slot(C, pal) / 15)])  # the slot rides in the unused vertex alpha
        N, fn = corner_normals(V, T, p.smooth)
        if hasattr(p, 'N'): N = p.N  # hair is shaded by the head it lies on, not by each clump's own section
        if N is None: V, C, uv, W, N, T = V[T].reshape(-1, 3), C[T].reshape(-1, 4), uv[T].reshape(-1, 2), {k: w[T].ravel() for k, w in W.items()}, np.repeat(fn, 3, 0), np.arange(len(T) * 3).reshape(-1, 3)
        put('face' if moving else 'body', mat, V, T, N, C, uv, W, S, getattr(p, 'lock', None))
    # skin: head and hands reduced separately, faces inside the mouth coloured by hand
    e, m = H.marks(); hd, hn = SKIN_TRIS[tier]; hd = int(hd * H.head_detail); bare = ~H.covered()
    for faces, uv, count, inn in ((H.head_faces[bare], uv_head[bare], hd, inner), (H.hand_faces, uv_hand, hn, None)):
        ids, inv = np.unique(h.F[faces], return_inverse=True); V = h.V[ids]; keep = np.zeros(len(V))
        if inn is not None: d = np.minimum(np.linalg.norm(V - e, axis=1), np.linalg.norm(V - e * [-1, 1, 1], axis=1)); keep = np.clip(np.exp(-(d / .030) ** 2) + np.exp(-(np.linalg.norm((V - m) / [1.3, 1, 1], axis=1) / .030) ** 2) + (np.exp(-(np.linalg.norm(V[:, None] - H.ears[None], axis=2).min(1) / .026) ** 4) * H.keep_ears if H.keep_ears else 0) + H.keep_skull * smooth(1.69, 1.72, V[:, 1]), 0, 1)
        P, T, U = reduced(V, inv.reshape(-1, 4), uv, count, keep, [.35, .8, 2, 3][tier]); N, _ = corner_normals(P, T); get = carrier.at(P, N); w = get(h.weights)
        W = {n: w[:, i] for i, n in enumerate(h.joints)}; S = {k: get(h.shapes[k]) for k in morphs}
        if inn is not None: P = H.sunk(P, [.009, .007, .003, 0][tier])
        print('   ', TIER[tier], 'skin', len(T), 'of', count, flush=True)
        # split vertices along UV seams
        key = np.concatenate([T.reshape(-1, 1), np.round(U.reshape(-1, 2) * 8192).astype(int)], 1); uq, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); src = uq[:, 0]; UV = U.reshape(-1, 2)[first]; plain = UV[:, 0] > .90; plain &= UV[:, 1] > .85; col = np.ones((len(src), 3))
        if inn is not None: q = P[src]; mouth = (np.abs(q[:, 0]) < .055) & (q[:, 2] > .0); col[plain] = pal['skin'] * .9; col[plain & mouth] = pal['skin'] * [.42, .16, .15]
        elif GLOVES: col[:] = GLOVES[0]; UV = np.tile([.95, .92], (len(src), 1))
        put('face', 'skin', P[src], back.reshape(-1, 3), N[src], col, UV, {k: v[src] for k, v in W.items()}, {k: v[src] for k, v in S.items()})
    if tier >= 2:
        for k in ('upper', 'lower'):
            f = h.F[h.groups['helper-%s-teeth' % k]]; ids, inv = np.unique(f, return_inverse=True); V = h.V[ids]; T = heads.tris(inv.reshape(-1, 4)); N, _ = corner_normals(V, T); put('face', 'skin', V, T, N, np.tile([.42, .37, .30], (len(V), 1)), np.tile([.95, .92], (len(V), 1)), 'head', {s: h.shapes[s][ids] for s in morphs})
    names = list(BONES); out = {}
    for mesh, mats in prims.items():
        for mat, chunks in mats.items():
            n0 = 0; acc = dict(V=[], T=[], N=[], C=[], uv=[], W=[], S={k: [] for k in morphs}, L=[])
            for V, T, N, C, uv, W, S, L in chunks:
                acc['L'].append(L)
                W = {W: np.ones(len(V))} if isinstance(W, str) else W; w = np.zeros((len(V), len(names))); [w.__setitem__((slice(None), names.index(k)), v[:len(V)] if np.ndim(v) else v) for k, v in W.items()]
                acc['V'].append(V); acc['T'].append(T + n0); acc['N'].append(N); acc['C'].append(C if C.shape[1] == 4 else np.column_stack([C, np.ones(len(C))])); acc['uv'].append(uv); acc['W'].append(w); n0 += len(V)
                if mesh == 'face': [acc['S'][k].append(S[k]) for k in morphs]
            q = {k: np.concatenate(v) for k, v in acc.items() if k != 'S'}; shade = ao(q['V'], q['N'], occluder, rays=[14, 18, 24, 32][tier])
            floor = {'eye': .54, 'hair': .60}.get(mat, .30); q['C'] = q['C'] * np.column_stack([np.repeat((floor + (1 - floor) * shade)[:, None], 3, 1), np.ones(len(shade))]); q['S'] = {k: np.concatenate(v) for k, v in acc['S'].items()} if mesh == 'face' else {}; out[mesh, mat] = q
    return out, morphs

def write(path, out, morphs, bones, recipe, tier):
    blob, table, at = [], [], 0
    def add(a, t): nonlocal at; b = np.ascontiguousarray(a, t).tobytes(); r = [at, len(b)]; blob.append(b); at += len(b); return r
    for (mesh, mat), q in out.items():
        j = np.argsort(-q['W'], 1)[:, :4]; w = np.take_along_axis(q['W'], j, 1); w /= w.sum(1, keepdims=True); j[w < 1e-3] = 0; w[w < 1e-3] = 0; w /= w.sum(1, keepdims=True); c = np.clip(q['C'], 0, 1)
        table.append(dict(mesh=mesh, material=mat, count=len(q['V']), POSITION=add(q['V'], 'f4'), NORMAL=add(q['N'], 'f4'), COLOR_0=add(np.round(c * 65535), 'u2'), TEXCOORD_0=add(q['uv'], 'f4'), JOINTS_0=add(j, 'u1'), WEIGHTS_0=add(w, 'f4'), indices=add(q['T'], 'u4'), targets=[add(q['S'][k], 'f4') for k in morphs] if q['S'] else [], **({'lock': add(q['L'], 'u1')} if q['L'].any() else {})))
    open(path + '.bin', 'wb').write(b''.join(blob)); json.dump(dict(id=recipe['id'], tier=tier, morphs=morphs, bones=bones, primitives=table, maps=MAPS[tier]), open(path + '.json', 'w'))

def blend_file(path, out, h):
    """An editable .blend: armature on the shared joints, vertex groups, shape keys and vertex colour."""
    A = bpy.data.armatures.new('joints'); o = bpy.data.objects.new('joints', A); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); names = list(BONES)
    for b in names:
        e = A.edit_bones.new(b); p = WORLD[b][:3, 3]; d = WORLD[b][:3, 1]; e.head = (p[0], -p[2], p[1]); e.tail = (p[0] + d[0] * .08, -(p[2] + d[2] * .08), p[1] + d[1] * .08)
        if BONES[b][0]: e.parent = A.edit_bones[BONES[b][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for (mesh, mat), q in out.items():
        m = mesh_object(mesh + '-' + mat, q['V'], q['T'], None); m.data.uv_layers.new(name='UV').data.foreach_set('uv', q['uv'][q['T']].astype('f4').ravel()); c = m.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', q['C'].astype('f4').ravel())
        for i, b in enumerate(names):
            g = m.vertex_groups.new(name=b); [g.add([int(v)], float(q['W'][v, i]), 'REPLACE') for v in np.where(q['W'][:, i] > 1e-3)[0]]
        if q['S']: m.shape_key_add(name='Basis'); [m.shape_key_add(name=k).data.foreach_set('co', ((q['V'] + d)[:, [0, 2, 1]] * [1, -1, 1]).astype('f4').ravel()) for k, d in q['S'].items()]
        m.modifiers.new('joints', 'ARMATURE').object = o; m.parent = o
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)

WORLD = {}
def main():
    p = argparse.ArgumentParser(); p.add_argument('id'); p.add_argument('--data', required=True); p.add_argument('--out', required=True); p.add_argument('--tiers', default='0,1,2,3'); p.add_argument('--blend', action='store_true'); p.add_argument('--keep-maps', action='store_true', help='reuse the PNG maps of an earlier run')
    a = p.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None); t0 = time.time(); say = lambda *x: print(f'[{time.time() - t0:5.1f}s]', *x, flush=True)
    recipe = json.load(open(os.path.join(HERE, 'recipes', a.id + '.json'))); os.makedirs(a.out, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
    h = Human(a.data, recipe); heads.Head.HAIRLINE = recipe.get('hairline', heads.Head.HAIRLINE); H = heads.Head(h, recipe['seed']); H.beard_on, H.age, H.under, H.sideburn = recipe.get('beard', True), recipe.get('age', 1.0), recipe.get('under_hair', .42), recipe.get('sideburn', 0); H.freckles, H.keep_ears, H.head_detail = recipe.get('freckles', 0), recipe.get('keep_ears', 0), recipe.get('head_detail', 1); H.keep_skull = recipe.get('keep_skull', 0); H.ears = np.array([h.V[np.linalg.norm(h.target('ears/%s-ear-scale-incr' % s), axis=1) > .02].mean(0) for s in 'lr']) if H.keep_ears else None; pal = {k: lin(int(v, 16)) for k, v in recipe['palette'].items()}; SLOTS.update({k: i + 1 for i, g in enumerate(recipe.get('tint', [])) for k in ([g] if isinstance(g, str) else g)}); GLOVES[:] = [pal['glove']] if 'glove' in pal else []; make = design.DESIGNS[a.id]
    f = h.F[h.groups['helper-l-eye']]; v = h.V[np.unique(f)]; H.eye_r = np.ptp(v[:, 0]) / 2; full, face = make(h, H, pal, design.TIERS[2]); say('fitted')
    WORLD.update(bind_pose());
    for b, (parent, t) in BONES.items():
        if b not in WORLD: q = np.eye(4); q[:3, 3] = getattr(H, b) if t is None else WORLD[parent][:3, 3] + t; WORLD[b] = q
    V, Q, o = [], [], 0
    for x in full + face: V.append(x.V); Q += (x.Q + o).tolist(); o += len(x.V)
    body = h.F[H.head_faces]; V.append(h.V); Q += (body + o).tolist(); occ = BVHTree.FromPolygons([Vector(x) for x in np.concatenate(V)], [list(dict.fromkeys(q)) for q in Q])
    uvs = textures.skin_uv(H); carrier = Carrier(h, np.concatenate([H.head_faces, H.hand_faces])); tiers = sorted({0, *map(int, a.tiers.split(','))}); built = {}
    for t in tiers: built[t], names = assemble(h, H, pal, t, uvs, carrier, make, occ); say(TIER[t], sum(len(q['T']) for q in built[t].values()), 'triangles', sum(len(q['V']) for q in built[t].values()), 'vertices'); built[t]['_'] = names
    morphs = {t: built[t].pop('_') for t in tiers}
    bones = [dict(name=b, parent=BONES[b][0], matrix=(np.linalg.inv(WORLD[BONES[b][0]]) @ WORLD[b] if BONES[b][0] else WORLD[b]).T.ravel().tolist(), world=WORLD[b].T.ravel().tolist()) for b in BONES]
    for t in tiers: write(os.path.join(a.out, f'{a.id}-{TIER[t]}'), built[t], morphs[t], bones, recipe, t)
    if a.blend: blend_file(os.path.abspath(os.path.join(a.out, a.id + '.blend')), built[tiers[-1]], h); say('blend saved')
    if a.keep_maps: return
    M = textures.skin(H, *uvs, pal); K = textures.tiles(); save = lambda n, x: Image.fromarray(textures.bytes_(x)).save(os.path.join(a.out, f'{a.id}-{n}.png'))
    for t in tiers:
        for k, s in MAPS[t].items():
            src = M.get(k, K.get(k)); x = textures.shrink(src, s); x = textures.srgb(x) if k == 'base' else unit(x) * .5 + .5 if k in ('normal', 'cloth', 'leather', 'hair') else x; save(f'{TIER[t]}-{k}', x)
    say('maps painted')
if __name__ == '__main__': main()
