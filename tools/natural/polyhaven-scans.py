#!/usr/bin/env python3
"""Fetch CC0 Poly Haven models and turn each into small vertex-coloured LOD meshes for js/natural-scans.js.

  python3 tools/natural/polyhaven-scans.py [--cache DIR] [--out js/natural-scans.js] [--check]

Needs Python 3, numpy and Pillow. Network only for the first run (api.polyhaven.com, dl.polyhaven.org); later runs
read --cache. Poly Haven publishes every model under CC0 (https://polyhaven.com/license); the author and the exact
file hashes are written into the output. Method: take the 1k glTF, bake its diffuse texture into vertex colours,
then cluster vertices on a grid (cell size found by bisection) until each LOD reaches its triangle target. Output is
quantised: int16 positions in a unit box, uint8 colours, uint16 indices, base64 in a JS module. Deterministic.
"""
import argparse, base64, hashlib, io, json, os, struct, sys, urllib.request
import numpy as np
from PIL import Image

# id -> habitat it serves, and the triangle target of each LOD (near .. far)
MODELS = {
    'rock_07': 'kharuun', 'rock_09': 'kharuun', 'namaqualand_boulders_01': 'kharuun',
    'moon_rock_01': 'chandra', 'moon_rock_03': 'chandra', 'moon_rock_05': 'chandra',
    'stone_01': 'habes', 'rock_moss_set_02': 'habes',
}
TARGETS = [520, 190, 70, 30]
API = 'https://api.polyhaven.com/'

def get(url, cache, name):
    path = os.path.join(cache, name)
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        req = urllib.request.Request(url, headers={'User-Agent': 'veyra-asset-intake'})
        with urllib.request.urlopen(req, timeout=120) as r, open(path, 'wb') as f: f.write(r.read())
    return open(path, 'rb').read()

def load(mid, cache):
    files = json.loads(get(API + 'files/' + mid, cache, mid + '/files.json'))
    info = json.loads(get(API + 'info/' + mid, cache, mid + '/info.json'))
    g = files['gltf']['1k']['gltf']
    gltf = json.loads(get(g['url'], cache, f'{mid}/{mid}.gltf'))
    bins = {}
    for rel, f in g['include'].items():
        if rel.endswith('.bin') or rel.endswith('diff_1k.jpg'): bins[rel] = get(f['url'], cache, f'{mid}/{rel}')
    return gltf, bins, info, g

def accessor(gltf, bins, idx):
    a = gltf['accessors'][idx]; bv = gltf['bufferViews'][a['bufferView']]
    raw = bins[gltf['buffers'][bv['buffer']]['uri']]
    comp = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride') or np.dtype(comp).itemsize * n
    out = np.empty((a['count'], n), dtype=comp)
    for i in range(a['count']): out[i] = np.frombuffer(raw, dtype=comp, count=n, offset=off + i * stride)
    return out

def node_matrix(nd):
    if 'matrix' in nd: return np.array(nd['matrix'], dtype=np.float64).reshape(4, 4).T
    t = np.array(nd.get('translation', [0, 0, 0])); q = nd.get('rotation', [0, 0, 0, 1]); s = nd.get('scale', [1, 1, 1])
    x, y, z, w = q
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    M = np.eye(4); M[:3, :3] = R * np.array(s); M[:3, 3] = t; return M

def mesh_of(gltf, bins):
    scene = gltf['scenes'][gltf.get('scene', 0)]; P, UV, F = [], [], []
    def walk(i, parent):
        nd = gltf['nodes'][i]; M = parent @ node_matrix(nd)
        if 'mesh' in nd:
            for prim in gltf['meshes'][nd['mesh']]['primitives']:
                pos = accessor(gltf, bins, prim['attributes']['POSITION']).astype(np.float64); uv = accessor(gltf, bins, prim['attributes']['TEXCOORD_0']).astype(np.float64)
                idx = accessor(gltf, bins, prim['indices'])[:, 0].astype(np.int64).reshape(-1, 3)
                pos = (np.c_[pos, np.ones(len(pos))] @ M.T)[:, :3]
                base = sum(len(p) for p in P); P.append(pos); UV.append(uv); F.append(idx + base)
        for c in nd.get('children', []): walk(c, M)
    for n in scene['nodes']: walk(n, np.eye(4))
    return np.vstack(P), np.vstack(UV), np.vstack(F)

def bake(pos, uv, tex):
    img = np.asarray(tex.convert('RGB').resize((256, 256), Image.BOX), dtype=np.float64)
    u = np.mod(uv[:, 0], 1.0); v = np.mod(uv[:, 1], 1.0)
    return img[np.clip((v * 256).astype(int), 0, 255), np.clip((u * 256).astype(int), 0, 255)]

def cluster(pos, col, faces, target):
    lo, hi = 0.0, float(np.ptp(pos, axis=0).max())
    def run(cell):
        key = np.floor((pos - pos.min(0)) / cell).astype(np.int64)
        _, inv = np.unique(key[:, 0] * 1_000_003 + key[:, 1] * 1_009 + key[:, 2], return_inverse=True)
        f = inv[faces]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f = f[ok]
        s = np.sort(f, axis=1); _, first = np.unique(s, axis=0, return_index=True); return inv, f[np.sort(first)]
    for _ in range(40):
        mid = (lo + hi) / 2 or 1e-6
        if mid < 1e-6: break
        _, f = run(mid)
        if len(f) > target: lo = mid
        else: hi = mid
    inv, f = run(hi); n = inv.max() + 1; used = np.unique(f); remap = -np.ones(n, dtype=np.int64); remap[used] = np.arange(len(used))
    cnt = np.bincount(inv, minlength=n).astype(np.float64)
    P = np.stack([np.bincount(inv, weights=pos[:, k], minlength=n) for k in range(3)], 1) / cnt[:, None]
    C = np.stack([np.bincount(inv, weights=col[:, k], minlength=n) for k in range(3)], 1) / cnt[:, None]
    return P[used], C[used], remap[f]

def pack(P, C, F, scale, centre):
    Q = np.round((P - centre) / scale * 32767).astype(np.int16)
    return {'p': base64.b64encode(Q.astype('<i2').tobytes()).decode(), 'c': base64.b64encode(np.clip(C, 0, 255).astype(np.uint8).tobytes()).decode(), 'i': base64.b64encode(F.astype('<u2').tobytes()).decode(), 'tris': int(len(F)), 'verts': int(len(P))}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--cache', default='/tmp/veyra-polyhaven'); ap.add_argument('--out', default='js/natural-scans.js'); a = ap.parse_args()
    out = {}
    for mid, hab in MODELS.items():
        gltf, bins, info, g = load(mid, a.cache)
        pos, uv, faces = mesh_of(gltf, bins)
        tex = Image.open(io.BytesIO(bins[[k for k in bins if k.endswith('diff_1k.jpg')][0]]))
        col = bake(pos, uv, tex)
        # stand it on y = 0, centred on x and z, scaled so the widest horizontal extent is 2 (a radius of 1)
        lo, hi = pos.min(0), pos.max(0); ext = max(hi[0] - lo[0], hi[2] - lo[2]); centre = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2])
        pos = (pos - centre) * (2 / ext); scale = max(np.abs(pos).max(), 1e-6)
        lods = []
        for t in TARGETS:
            P, C, F = cluster(pos, col, faces, t); lods.append(pack(P, C, F, scale, np.zeros(3)))
        md5 = {k: hashlib.md5(v).hexdigest() for k, v in bins.items()}
        out[mid] = {'name': info['name'], 'author': ', '.join(info['authors']), 'habitat': hab, 'source': 'https://polyhaven.com/a/' + mid, 'license': 'CC0-1.0', 'srcTris': int(len(faces)), 'scale': float(scale), 'height': float(pos[:, 1].max()), 'md5': md5, 'lods': lods}
        print(mid, hab, 'src', len(faces), '->', [l['tris'] for l in lods], file=sys.stderr)
    js = '// Generated by tools/natural/polyhaven-scans.py from CC0 Poly Haven models (https://polyhaven.com/license). Do not edit.\n// Positions are int16 in [-scale, scale], colours uint8 sRGB, indices uint16, per LOD (near to far). `height` is in the unit-radius frame.\nexport const SCANS = ' + json.dumps(out, separators=(',', ':')) + ';\n'
    open(a.out, 'w').write(js); print('wrote', a.out, len(js) // 1024, 'KiB', file=sys.stderr)
main()
