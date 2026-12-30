"""Fit the CC0 MakeHuman base mesh to the game's shared humanoid joints.

The joints are the ones js/people.js animates (metres, Y up, faces +Z, 1.8 m tall,
the character's left is +X). Every character built here shares them, so all
existing walk, run, combat, sit and ride motion drives any model without clips.
Pure numpy: no Blender needed, so a fit can be tested on its own.
"""
import gzip, json, os
import numpy as np

HIP, UPPER, FORE, THIGH, SHIN, NECK, WRIST = .925, .29, .31, .43, .40, 1.49, .245
BIND_ARM = .40  # arms are bound this far from the body (radians), midway through their range
# name: (parent, offset from parent)
JOINTS = {
    'hips': (None, (0, HIP, 0)), 'torso': ('hips', (0, 0, 0)), 'head': ('torso', (0, .565, -.004)),
    'armL': ('torso', (.198, .478, -.006)), 'foreL': ('armL', (0, -UPPER, 0)),
    'armR': ('torso', (-.198, .478, -.006)), 'foreR': ('armR', (0, -UPPER, 0)),
    'legL': ('hips', (.0897, -.01, 0)), 'shinL': ('legL', (0, -THIGH, 0)), 'footL': ('shinL', (0, -SHIN, 0)),
    'legR': ('hips', (-.0897, -.01, 0)), 'shinR': ('legR', (0, -THIGH, 0)), 'footR': ('shinR', (0, -SHIN, 0)),
}


def unit(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def axis_rot(axis, a):
    x, y, z = unit(np.asarray(axis, float)); c, s = np.cos(a), np.sin(a); k = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + s * k + (1 - c) * k @ k
def mat(r=np.eye(3), t=(0, 0, 0)): m = np.eye(4); m[:3, :3] = r; m[:3, 3] = t; return m
def about(p, r): return mat(t=p) @ mat(r) @ mat(t=-np.asarray(p))
def align(a, b):
    a, b = unit(np.asarray(a, float)), unit(np.asarray(b, float)); c = np.cross(a, b); n = np.linalg.norm(c)
    return np.eye(3) if n < 1e-9 else axis_rot(c, np.arctan2(n, a @ b))
def blend(m, w, v):
    """Linear blend skinning: m (bones,4,4), w (verts,bones), v (verts,3)."""
    a = np.einsum('vb,bij->vij', w, m); return np.einsum('vij,vj->vi', a[:, :3, :3], v) + a[:, :3, 3], a[:, :3, :3]

def bind_pose():
    """World matrices of the joints in the bind pose."""
    out = {}
    for name, (parent, t) in JOINTS.items():
        r = axis_rot((0, 0, 1), {'armL': BIND_ARM, 'armR': -BIND_ARM}.get(name, 0))
        out[name] = (out[parent] if parent else np.eye(4)) @ mat(r, t)
    return out

# which joint each source bone belongs to, by prefix
OWNER = [('upperarm', 'arm'), ('shoulder', 'arm*'), ('clavicle', 'torso'), ('lowerarm', 'fore'), ('wrist', 'fore'), ('metacarpal', 'fore'), ('finger', 'fore'),
         ('upperleg', 'leg'), ('lowerleg', 'shin'), ('foot', 'foot'), ('toe', 'foot'), ('spine', 'torso'), ('breast', 'torso'), ('pelvis', 'hips'), ('root', 'hips'), ('neck01', 'neck1'), ('neck', 'head')]

class Human:
    def __init__(self, data, recipe):
        self.data = data; self.recipe = recipe
        self._read(); self._weights()
        for name, k in recipe['targets'].items(): self.V += k * self.target(name)
        self._hands(); self._fit(); self._shapes()

    def _read(self):
        v, vt, self.groups, faces, fuv, group = [], [], {}, [], [], ''
        for line in open(os.path.join(self.data, '3dobjs/base.obj')):
            a = line.split()
            if not a: continue
            if a[0] == 'v': v.append([float(x) for x in a[1:4]])
            elif a[0] == 'vt': vt.append([float(x) for x in a[1:3]])
            elif a[0] == 'g': group = a[1]
            elif a[0] == 'f':
                c = [x.split('/') for x in a[1:]]; self.groups.setdefault(group, []).append(len(faces))
                f = [int(x[0]) - 1 for x in c]; t = [int(x[1]) - 1 if len(x) > 1 and x[1] else 0 for x in c]
                if len(f) == 3: f.append(f[2]); t.append(t[2])
                faces.append(f); fuv.append(t)
        self.V, self.vt, self.F, self.FT = np.array(v), np.array(vt), np.array(faces), np.array(fuv)
        self.groups = {k: np.array(x) for k, x in self.groups.items()}

    def target(self, name):
        d = np.zeros_like(self.V)
        with gzip.open(os.path.join(self.data, 'targets', name + '.target.gz'), 'rt') as f:
            for line in f:
                if line[0] == '#' or not line.strip(): continue
                i, x, y, z = line.split(); d[int(i)] = (float(x), float(y), float(z))
        return d

    def _weights(self):
        r = json.load(open(os.path.join(self.data, 'rigs/standard/rig.default.json'))); self.rig = r.get('bones', r)
        w = json.load(open(os.path.join(self.data, 'rigs/standard/weights.default.json')))['weights']
        self.names = [n for n in w if n in self.rig]; self.W = np.zeros((len(self.V), len(self.names)))
        for b, n in enumerate(self.names):
            for i, x in w[n]:
                if i < len(self.V): self.W[i, b] = x
        self.W /= np.maximum(self.W.sum(1, keepdims=True), 1e-9)

    def cube(self, name): return self.V[np.unique(self.F[self.groups[name]])].mean(0)
    def at(self, bone, end='head'):
        e = self.rig[bone][end]
        if e.get('strategy') == 'CUBE' or 'cube_name' in e: return self.cube(e['cube_name'])
        if 'vertex_indices' in e: return self.V[e['vertex_indices']].mean(0)
        return self.V[e['vertex_index']]

    def _hands(self):
        """Relax the fingers, and record how far each vertex moves to close them round a hilt."""
        def curl(k_main, thumb):
            m = {n: np.eye(4) for n in self.names}
            for s in 'LR':
                palm = {k: self.at(f'finger{k}-1.{s}') for k in (2, 3, 5)}; wrist = self.at(f'wrist.{s}')
                normal = unit(np.cross(palm[2] - wrist, palm[5] - wrist)) * (1 if s == 'L' else -1)
                # the palm looks towards the body: flip if the normal points away from it
                if normal[0] * (1 if s == 'L' else -1) > 0: normal = -normal
                for k in range(1, 6):
                    chain = np.eye(4)
                    for q in range(1, 4):
                        b = f'finger{k}-{q}.{s}'; p, e = self.at(b), self.at(b, 'tail'); d = unit(e - p)
                        if k == 1: ax = unit(np.cross(d, normal)) * .55 + unit(np.cross(d, unit(palm[5] - palm[2]))) * .75; a = thumb[q - 1]
                        else: ax = np.cross(d, normal); a = k_main[q - 1] * (1 + .05 * (k - 3))
                        chain = chain @ about(p, axis_rot(ax, a)); m[b] = chain
            return blend(np.array([m[n] for n in self.names]), self.W, self.V)[0]
        h = self.recipe.get('hands', {})
        rest = curl(h.get('rest', [.24, .34, .22]), h.get('rest_thumb', [.05, .12, .12]))
        self._grip = curl(h.get('grip', [1.12, 1.55, .95]), h.get('grip_thumb', [.55, .55, .75])) - rest
        self.V = rest

    def _fit(self):
        """Move the body onto the game's joints; proportions along each limb follow the joints exactly."""
        bind = bind_pose(); self.joints = list(JOINTS)
        o = {k: bind[k][:3, 3] for k in bind}; own = np.zeros((len(self.V), len(self.joints))); ix = {n: i for i, n in enumerate(self.joints)}
        for b, n in enumerate(self.names):
            base, side = (n[:-2], n[-1]) if n[-2:] in ('.L', '.R') else (n, '')
            hit = next((j for p, j in OWNER if base.startswith(p)), 'head')
            if hit == 'arm*': own[:, ix['arm' + side]] += self.W[:, b] * .5; own[:, ix['torso']] += self.W[:, b] * .5
            elif hit == 'neck1': own[:, ix['torso']] += self.W[:, b] * .5; own[:, ix['head']] += self.W[:, b] * .5
            else: own[:, ix[hit + side if hit in ('arm', 'fore', 'leg', 'shin', 'foot') else hit]] += self.W[:, b]
        # the pelvis hands over to the spine across the waist
        self.weights = own
        A = self.at; hip = (A('upperleg01.L') + A('upperleg01.R')) / 2; neck = A('neck01'); crown = self.V[self.F[self.groups['body']]].reshape(-1, 3)[:, 1].max()
        s = self.recipe.get('scale', 1) * (1.783 - (HIP - .01)) / (crown - hip[1]); self.scale = s
        m = {}
        def seg(a, b, ta, tb, roll=None):
            a, b, ta, tb = map(np.asarray, (a, b, ta, tb)); d, t = b - a, tb - ta; r = align(d, t); k = np.linalg.norm(t) / np.linalg.norm(d) / s
            u = unit(t)[:, None]; stretch = np.eye(3) + (k - 1) * (u @ u.T); return mat(t=ta) @ mat(stretch @ r * s) @ mat(t=-a)
        ty = (NECK - (HIP - .01)) / (neck[1] - hip[1]) / s
        torso = mat(t=(0, HIP - .01, 0)) @ mat(np.diag([1, ty, 1]) * s) @ mat(t=(-hip[0], -hip[1], -(hip[2] * .6 + neck[2] * .4)))
        m['hips'] = m['torso'] = torso; base = (torso @ np.append(neck, 1))[:3]
        hs = self.recipe.get('head_scale', 1); m['head'] = mat(t=base - np.array([0, 0, self.recipe.get('head_back', 0)])) @ mat(np.eye(3) * s * hs) @ mat(t=-neck)
        for S in 'LR':
            wrist = (bind['fore' + S] @ np.array([0, -WRIST, 0, 1]))[:3]
            m['arm' + S] = seg(A('upperarm01.' + S), A('lowerarm01.' + S), o['arm' + S], o['fore' + S]); m['fore' + S] = seg(A('lowerarm01.' + S), A('wrist.' + S), o['fore' + S], wrist)
            # legs keep the feet flat: the foot only moves, and scales
            m['leg' + S] = seg(A('upperleg01.' + S), A('lowerleg01.' + S), o['leg' + S], o['shin' + S]); m['shin' + S] = seg(A('lowerleg01.' + S), A('foot.' + S), o['shin' + S], o['foot' + S])
            m['foot' + S] = mat(t=o['foot' + S]) @ mat(np.eye(3) * s) @ mat(t=-A('foot.' + S))
        # hands keep their own scale instead of the forearm's stretch
        fit = np.array([m[n] for n in self.joints]); hand = {S: mat(t=(bind['fore' + S] @ np.array([0, -WRIST, 0, 1]))[:3]) @ mat(align(A('wrist.' + S) - A('lowerarm01.' + S), (bind['fore' + S] @ np.array([0, -1, 0, 0]))[:3]) * s) @ mat(t=-A('wrist.' + S)) for S in 'LR'}
        hw = {S: sum(self.W[:, b] for b, n in enumerate(self.names) if n.endswith('.' + S) and n.startswith(('wrist', 'metacarpal', 'finger'))) for S in 'LR'}
        fw = own.copy()
        for S in 'LR': fw[:, ix['fore' + S]] = np.maximum(0, fw[:, ix['fore' + S]] - hw[S])
        fit = np.concatenate([fit, [hand['L'], hand['R']]]); fw = np.column_stack([fw, hw['L'], hw['R']])
        self.eye = {S: (m['head'] @ np.append(A('eye.' + S), 1))[:3] for S in 'LR'}
        self.V, self.linear = blend(fit, fw, self.V); self.bind = bind; self.hand_weight = hw['L'] + hw['R']

    def carry(self, d): return np.einsum('vij,vj->vi', self.linear, d)
    def _shapes(self):
        left, right = self.V[:, 0] > 0, self.V[:, 0] <= 0
        self.shapes = {k: self.carry(sum(w * self.target('expression/units/caucasian/' + n) for n, w in parts.items())) for k, parts in self.recipe['expressions'].items()}
        g = self.carry(self._grip); self.shapes['gripL'] = g * left[:, None]; self.shapes['gripR'] = g * right[:, None]
