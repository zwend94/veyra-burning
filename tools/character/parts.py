"""Modular clothing, armour, hair and accessories for the shared humanoid.

Each builder returns Part objects: indexed quads with per-vertex colour (linear),
metre-scaled UVs for tiling material maps, joint weights and a material name.
Garments are parametric, so every quality tier gets its own clean topology from
the same design instead of a decimated copy. Metres, Y up, faces +Z.
"""
import numpy as np
from human import BIND_ARM, UPPER, WRIST, JOINTS, axis_rot, bind_pose, unit

PI = np.pi
def lin(h):
    c = np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def interp(table, y):
    t = np.array(sorted(table)); x = np.clip(y, t[0, 0], t[-1, 0]); i = np.clip(np.searchsorted(t[:, 0], x, 'right') - 1, 0, len(t) - 2); a, b = t[i], t[i + 1]
    pa, pb = t[np.maximum(i - 1, 0)], t[np.minimum(i + 2, len(t) - 1)]; k = ((x - a[..., 0]) / (b[..., 0] - a[..., 0]))[..., None]; h = (b[..., 0] - a[..., 0])[..., None]
    ma = (b - pa)[..., 1:] / np.maximum(b[..., 0] - pa[..., 0], 1e-6)[..., None]; mb = (pb - a)[..., 1:] / np.maximum(pb[..., 0] - a[..., 0], 1e-6)[..., None]
    return (2 * k**3 - 3 * k**2 + 1) * a[..., 1:] + (k**3 - 2 * k**2 + k) * h * ma + (-2 * k**3 + 3 * k**2) * b[..., 1:] + (k**3 - k**2) * h * mb

class Part:
    def __init__(self, material, V, Q, color, weights, uv=None, smooth=True, soft=None):
        self.material, self.V, self.Q, self.smooth = material, np.asarray(V, float), np.asarray(Q, int), smooth
        n = len(self.V); c = np.asarray(color, float); self.C = np.tile(c, (n, 1)) if c.ndim == 1 else c
        self.W = weights if isinstance(weights, dict) else {weights: np.ones(n)}
        self.uv = np.zeros((n, 2)) if uv is None else np.asarray(uv, float); self.shapes = {}
    def moved(self, m): self.V = self.V @ m[:3, :3].T + m[:3, 3]; return self

def grid_quads(rows, cols, closed=False, flip=False):
    q = []
    for r in range(rows - 1):
        for c in range(cols if closed else cols - 1):
            d = (c + 1) % cols; a = [r * cols + c, r * cols + d, (r + 1) * cols + d, (r + 1) * cols + c]; q.append(a[::-1] if flip else a)
    return q
def arc(P): return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
def sheet(material, P, color, weights, closed=False, flip=False):
    """A grid P[rows, cols, 3]; rows run up (+Y), columns run towards the character's left as seen from the front."""
    r, c = P.shape[:2]; V = P.reshape(-1, 3)
    if closed:  # repeat the first column so the tiling map has a seam rather than a smear
        P = np.concatenate([P, P[:, :1]], 1); c += 1; V = P.reshape(-1, 3)
        if isinstance(weights, dict): weights = {k: np.concatenate([w.reshape(r, -1), w.reshape(r, -1)[:, :1]], 1).ravel() for k, w in weights.items()}
        if np.ndim(color) > 1: color = np.concatenate([color.reshape(r, -1, 3), color.reshape(r, -1, 3)[:, :1]], 1).reshape(-1, 3)
    mid = P[r // 2]; u = np.tile(arc(mid), (r, 1)); v = np.stack([arc(P[:, k]) for k in range(c)], 1)
    return Part(material, V, grid_quads(r, c, False, flip), color, weights, np.stack([u, v], -1).reshape(-1, 2))

# ------------------------------------------------------------------ the coat's surface
COAT = [(.50, .235, .205, .0), (.62, .215, .180, .004), (.74, .198, .158, .008), (.84, .182, .138, .010), (.92, .168, .122, .010), (.98, .158, .113, .010), (1.04, .149, .105, .011), (1.10, .148, .105, .013),
        (1.18, .160, .116, .014), (1.27, .177, .127, .013), (1.34, .189, .128, .008), (1.39, .197, .119, .001), (1.425, .190, .105, -.006), (1.450, .160, .092, -.010), (1.472, .112, .080, -.010), (1.500, .070, .062, -.004)]
class Coat:
    def __init__(self, build=1.0, table=COAT, e=.84): self.t = [(y, rx * build, rz * (1 + (build - 1) * .6), cz) for y, rx, rz, cz in table]; self.e = e
    def __call__(self, th, y, lift=0.0):
        th, y = np.broadcast_arrays(np.asarray(th, float), np.asarray(y, float)); p = interp(self.t, y); s, c = np.sin(th), np.cos(th); pw = lambda t: np.sign(t) * np.abs(t) ** self.e
        chest = .011 * np.exp(-((y - 1.33) / .07) ** 2) * np.exp(-((np.abs(np.angle(np.exp(1j * th))) - .5) / .42) ** 2)
        back = np.exp(-(np.angle(np.exp(1j * (th - PI))) / .22) ** 2) * -.010 * smooth(1.0, 1.15, y) * (1 - smooth(1.36, 1.44, y))
        blades = .009 * np.exp(-((y - 1.34) / .06) ** 2) * np.exp(-((np.abs(np.angle(np.exp(1j * (th - PI)))) - .55) / .3) ** 2)
        r = lift + chest + back + blades
        return np.stack([pw(s) * p[..., 0] + s * r, y + 0 * th, p[..., 2] + pw(c) * p[..., 1] + c * r], -1)
    def normal(self, th, y):
        a, b = self(np.asarray(th) + .01, y) - self(np.asarray(th) - .01, y), self(th, np.asarray(y) + .004) - self(th, np.asarray(y) - .004); return unit(np.cross(a, b))

def body_weights(P):
    """Hips, torso and upper arms for anything lying on the trunk."""
    x, y = P[..., 0].ravel(), P[..., 1].ravel(); hips = 1 - smooth(.93, 1.10, y)
    arm = .55 * smooth(.155, .215, np.abs(x)) * smooth(1.28, 1.38, y); w = {'hips': hips, 'torso': (1 - hips) * (1 - arm), 'armL': np.where(x > 0, arm, 0) * (1 - hips), 'armR': np.where(x <= 0, arm, 0) * (1 - hips)}
    return w
def tail_weights(P, th, top=.93, bottom=.50):
    """Coat skirts: four hinged panels blended round the hem, so front and back follow the legs separately."""
    y = P[..., 1].ravel(); th = np.angle(np.exp(1j * np.broadcast_to(th, P.shape[:-1]).ravel())); k = 1 - smooth(top - .07, top + .02, y)
    back = smooth(1.45, 2.45, np.abs(th)); left = (th > 0) * 1.0
    return {'hips': 1 - k, 'tailFL': k * (1 - back) * left, 'tailBL': k * back * left, 'tailFR': k * (1 - back) * (1 - left), 'tailBR': k * back * (1 - left)}

def strap(material, surf, path, width, color, weights, thick=.004, steps=24, across=3, crown=.0015, lift=.002, taper=None, shift=0.0):
    """A raised band lying on a surface along [(angle, height), ...]: sash, trim, belt, seams."""
    path = np.array(path, float); s = np.linspace(0, 1, steps); k = np.concatenate([[0], np.cumsum(np.hypot(*(np.diff(path, axis=0) * [.16, 1]).T))]); k /= k[-1]
    # rounded path through the points
    c = np.stack([np.interp(s, k, path[:, i]) for i in (0, 1)], 1)
    if len(path) > 2:
        for _ in range(max(1, steps // 12)): c[1:-1] = c[1:-1] * .5 + (c[:-2] + c[2:]) * .25
    mid = surf(c[:, 0], c[:, 1]); N = surf.normal(c[:, 0], c[:, 1]); T = unit(np.gradient(mid, axis=0)); B = unit(np.cross(N, T))
    W = np.full(steps, width) if taper is None else width * np.interp(s, *np.array(taper).T)
    off = np.concatenate([[-.5], np.linspace(-.46, .46, across), [.5]]); rows = []
    for o in off:
        # sideways along the surface: re-projected by angle and height
        d = o * W + shift; th = c[:, 0] + d * (B @ [1, 0, 0] * np.cos(c[:, 0]) - B @ [0, 0, 1] * np.sin(c[:, 0])) / np.maximum(np.linalg.norm(mid[:, [0, 2]], axis=1), .03); y = c[:, 1] + B[:, 1] * d
        rows.append(surf(th, y) + surf.normal(th, y) * (lift + (thick + crown * (1 - (2 * o) ** 2) if abs(o) < .5 else -.002)))
    P = np.stack(rows, 0); part = sheet(material, P, color, weights(P) if callable(weights) else weights, flip=True); q = part.Q; n = np.cross(part.V[q[:, 1]] - part.V[q[:, 0]], part.V[q[:, 2]] - part.V[q[:, 0]])
    if np.sum(n * (part.V[q].mean(1) * [1, 0, 1])) < 0: part.Q = q[:, ::-1]  # face away from the body whichever way the path runs
    return part

def tube(material, frame, rings, seg, color, weights, e=1.0, close=(False, False), flip=False, wobble=None):
    """Rings [t, rx, rz, cx, cz] along -Y of a 4x4 frame (a limb hanging from its joint)."""
    th = np.arange(seg) / seg * 2 * PI; pw = lambda t: np.sign(t) * np.abs(t) ** e; rows = []
    for t, rx, rz, cx, cz in rings: rows.append(np.stack([cx + pw(np.sin(th)) * rx, np.full(seg, -t), cz + pw(np.cos(th)) * rz], -1))
    P = np.array(rows)
    if wobble is not None: P = P + wobble(P, th)
    if close[0]: P = np.concatenate([np.broadcast_to(P[:1].mean(1, keepdims=True), P[:1].shape), P])
    if close[1]: P = np.concatenate([P, np.broadcast_to(P[-1:].mean(1, keepdims=True), P[:1].shape)])
    P = P[::-1]; w = weights(P) if callable(weights) else weights
    return sheet(material, P, color, w, closed=True, flip=flip).moved(frame)

def box(material, frame, size, color, weights, bevel=.18):
    """A chamfered block centred on a frame: buckles, bars, ticks."""
    x, y, z = np.array(size) / 2; b = min(x, y, z) * 2 * bevel; V, Q = [], []
    ring = lambda X, Y, Z: [(-X, -Y, Z), (X, -Y, Z), (X, Y, Z), (-X, Y, Z)]
    for r in (ring(x, y, 0), ring(x, y, z - b), ring(x - b, y - b, z)): V += r
    V = np.array(V, float); Q = grid_quads(3, 4, True) + [[8, 9, 10, 11]]
    return Part(material, V, Q, color, weights, V[:, :2] * 1.0, smooth=False).moved(frame)
def dome(material, center, normal, r, h, color, weights, seg=8):
    n = unit(np.asarray(normal, float)); a = unit(np.cross([0, 1, .01], n)); b = np.cross(n, a); c = np.asarray(center); V = []
    for k, z in ((1, 0), (.92, .55), (.55, .92)): V += [c + (a * np.cos(t) + b * np.sin(t)) * r * k + n * h * z for t in np.arange(seg) / seg * 2 * PI]
    V.append(c + n * h); Q = grid_quads(3, seg, True) + [[2 * seg + i, 2 * seg + (i + 1) % seg, 3 * seg, 3 * seg] for i in range(seg)]
    return Part(material, np.array(V), Q, color, weights, np.array(V)[:, :2])
def frame_on(surf, th, y, lift=0, turn=0):
    p = surf(th, y); n = surf.normal(th, y); up = unit(np.array([0, 1, 0]) - n * n[1]); x = np.cross(up, n); r = np.stack([x, up, n], 1) @ axis_rot((0, 0, 1), turn); m = np.eye(4); m[:3, :3] = r; m[:3, 3] = p + n * lift; return m

# ------------------------------------------------------------------ garments
def tailcoat(pal, D, build=1.0, open_front=.13, hem=.50, lap=True, trim="metal", table=COAT):
    """Fitted officer's coat: panelled trunk, lapped front, standing collar edge, knee-length skirts with a back vent."""
    S = Coat(build, table); drop = .945 - hem; n, m = D['round'], D['high']; out = []
    th = np.arange(n) / n * 2 * PI; ys = np.linspace(.90, 1.497, m); P = S(th[None], ys[:, None])
    out.append(sheet('cloth', P, pal['coat'], body_weights(P), closed=True))
    # lapped double-breasted front, a hair proud of the coat
    ph = np.linspace(-.44, .62, D['front']); py = np.linspace(.955, 1.452, D['front_high']); edge = 1 - smooth(1.36, 1.46, py)
    TH = ph[None] * (.62 + .38 * edge[:, None]); FP = S(TH, py[:, None], .0065); rim = np.zeros(FP.shape[:2]); rim[:, [0, -1]] = 1; rim[[0, -1]] = 1; FP = np.where(rim[..., None] > 0, S(TH, py[:, None], -.001), FP)
    if lap: out.append(sheet('cloth', FP, pal['front'], body_weights(FP)))
    bw = body_weights
    for s, a in ((1, .60), (-1, -.42)) if lap else ():
        out.append(strap('metal', S, [(a, .965), (a, 1.2), (a * .95, 1.34), (a * .80, 1.415), (a * .50, 1.462)], .0085, pal['metal'], bw, thick=.0065, steps=D['strap'], across=2, lift=.004))
    # princess seams and yoke
    if D['tier'] >= 1:
        for s in (1, -1): out.append(strap('cloth', S, [(s * 1.05, .95), (s * 1.0, 1.1), (s * .98, 1.28), (s * 1.18, 1.38)], .007, pal['seam'], bw, thick=.0012, steps=D['strap'], across=2, lift=.0005))
        out.append(strap('cloth', S, [(PI - .95, 1.385), (PI, 1.36), (PI + .95, 1.385)], .008, pal['seam'], bw, thick=.0014, steps=D['strap'], across=2, lift=.0005))
        out.append(strap('cloth', S, [(PI, .95), (PI, 1.35)], .006, pal['seam'], bw, thick=.0012, steps=D['strap'] // 2, across=2, lift=.0005))
    # skirts: left and right panels, lined, hemmed in metal
    rows = D['skirt']; y = np.linspace(hem, .945, rows)[:, None]
    for s in (1, -1):
        a0, a1 = open_front, PI - .012; u = np.linspace(0, 1, D['panel'])[None]; low = 1 - (y - hem) / drop
        TH = s * (a0 + low * .13 + (a1 - .022 * low - a0 - low * .13) * u)
        fold = .010 * low ** 1.3 * np.cos(np.abs(TH) * 7.5 + .6) + .004 * low * np.cos(np.abs(TH) * 17 + 1.9)
        O = S(TH, y, .0075) + np.stack([np.sin(TH), 0 * TH, np.cos(TH)], -1) * fold[..., None]; I = O - np.stack([np.sin(TH), 0 * TH, np.cos(TH)], -1) * .006
        if s < 0: O, I, TH = O[:, ::-1], I[:, ::-1], TH[:, ::-1]
        w = tail_weights(O, TH, bottom=hem); out.append(sheet('cloth', O, pal['coat'], w)); out.append(sheet('cloth', I, pal['lining'], w, flip=True))
        # hem and front edge: thin worked-metal border wrapped over the cloth
        k = .016
        hemy = np.array([hem - .002, hem - .002, hem - .002 + k, hem - .002 + k]); lift = np.array([-.008, .0125, .0125, .004])
        def at(THx, yy, l):
            lo = 1 - (yy - hem) / drop; f = .010 * lo ** 1.3 * np.cos(np.abs(THx) * 7.5 + .6) + .004 * lo * np.cos(np.abs(THx) * 17 + 1.9); return S(THx, yy, l + f)
        H = np.stack([at(TH[0], np.full(TH.shape[1], a), l) for a, l in zip(hemy, lift)]); out.append(sheet(trim, H, pal['trim' if trim != 'metal' else 'metal'], tail_weights(H, TH[0][None])))
        yy = np.linspace(hem, .94, rows); lo = 1 - (yy - hem) / drop; fr = s * (a0 + lo * .13); wide = s * .014 / .17
        cols = [(-.2, -.008), (-.2, .0125), (1, .0125), (1, .004)] ; E_ = np.stack([at(fr + wide * a, yy, l) for a, l in cols], 1); E_ = E_[:, ::-1] if s < 0 else E_
        out.append(sheet(trim, E_, pal['trim' if trim != 'metal' else 'metal'], tail_weights(E_, np.repeat(fr[:, None], 4, 1))))
    return out, S

def buttons(S, pal, D, rows=5, a=.33, b=-.20, y0=1.03, y1=1.33):
    out = []
    for i in range(rows):
        y = y0 + (y1 - y0) * i / (rows - 1); k = 1 - .10 * i / (rows - 1)
        for th in (a / k, b / k): p = S(th, y, .0085); q = dome('metal', p, S.normal(th, y), .0105, .0055, pal['button'], body_weights(np.repeat(p[None], 3 * D['dot'] + 1, 0)), D['dot']); out.append(q)
    return out

def measure_ticks(S, pal, D, th=.60, y0=1.0, y1=1.40, n=21):
    """The Vow's own ornament: the coat's edge is a graduated rule, every fifth mark long."""
    out = []
    for i in range(n):
        y = y0 + (y1 - y0) * i / (n - 1); L = .026 if i % 5 == 0 else .013; a = th * (1 - .28 * smooth(1.34, 1.46, y)); r = np.linalg.norm(S(a, y)[[0, 2]]); f = frame_on(S, a - (.008 + L / 2) / r, y, .0052)
        out.append(box('metal', f, (L, .0035, .0045), pal['metal'], {k: np.full(12, v[0]) for k, v in body_weights(f[:3, 3][None]).items()}))
    return out

def sleeve(side, pal, D, build=1.0, cuff=True, trim='metal', end=.505, under=None):
    """A coat sleeve and turned cuff. `under` colours a fitted shirt cuff that closes on the wrist: a hand is
    cut at .213 down the forearm, so without one (or a bracer) its raw edge shows inside the open cuff."""
    f = bind_pose()['arm' + side]; s = 1 if side == 'L' else -1; n = D['arm_round']; b = build
    R = [(-.050, .012, .016), (-.045, .031, .039), (-.030, .045, .055), (-.005, .054, .064), (.05, .060, .067), (.11, .060, .065), (.18, .057, .061), (.25, .053, .057), (.29, .053, .058), (.33, .053, .056), (.40, .051, .053), (.47, .047, .049), (.505, .046, .048)]
    t = np.linspace(-.050, end, D['arm_long']); t[1] = -.045; r = interp(R, t) * b
    rings = [(a, x, z, -s * .010 * (1 - smooth(-.05, .08, a)), 0) for a, (x, z) in zip(t, r)]
    def wob(P, th):  # cloth gathers at the elbow and above the cuff
        a = -P[..., 1]; front = .5 + .5 * np.cos(th)[None]; g = np.exp(-((a - .285) / .05) ** 2) * .0050 * front ** 1.5 * np.sin(a * 118 + 2.6 * np.sin(th)[None] + s) + np.exp(-((a - .40) / .05) ** 2) * .0022 * np.sin(a * 95 + 3.2 * np.cos(th + .6)[None]) + .0024 * np.exp(-((a - .07) / .07) ** 2) * np.sin(a * 60 + 2.4 * np.sin(th + 1)[None])
        return np.stack([np.sin(th)[None] * g, 0 * g, np.cos(th)[None] * g], -1)
    def w(P):
        a = -P[..., 1].ravel(); fore = smooth(UPPER - .05, UPPER + .05, a); torso = (1 - smooth(-.07, .045, a)) * .55; return {'arm' + side: (1 - fore) * (1 - torso), 'fore' + side: fore, 'torso': torso * (1 - fore)}
    out = [tube('cloth', f, rings, n, pal['coat'], w, e=.95, close=(True, False), wobble=wob)]
    if cuff:
        fore = f @ np.block([[np.eye(3), np.array([[0], [-UPPER], [0]])], [np.zeros((1, 3)), 1]]); k = 'fore' + side
        out.append(tube('cloth', fore, [(.112, .052, .054, 0, 0), (.112, .058, .061, 0, 0), (.165, .0545, .0575, 0, 0), (.222, .0515, .054, 0, 0), (.226, .047, .049, 0, 0), (.200, .040, .043, 0, 0), (.190, .014, .016, 0, 0)], n, pal['cuff'], k))
        if under is not None: out.append(tube('cloth', fore, [(.186, .037, .040, 0, 0), (.212, .0325, .0365, 0, 0), (.236, .0272, .0335, 0, 0), (.243, .0268, .0333, 0, 0), (.245, .0245, .0310, 0, 0), (.236, .0170, .0220, 0, 0)], n, under, k))
        for a, q, h in ((.116, .0595, .007), (.219, .0535, .006)): out.append(tube(trim, fore, [(a - h, q - .002, q + .001, 0, 0), (a - h, q + .001, q + .004, 0, 0), (a + h, q + .0005, q + .0035, 0, 0), (a + h, q - .002, q + .001, 0, 0)], n, pal['trim' if trim != 'metal' else 'metal'], k))
        if D['tier'] >= 2 and trim == 'metal':
            for i in range(9):  # graduated marks round the cuff
                a = (i - 4) * .26 + s * PI / 2; m = np.eye(4); m[:3, :3] = axis_rot((0, 1, 0), a); m[:3, 3] = [np.sin(a) * .0545, -(.165 + (.006 if i % 4 else 0)), np.cos(a) * .0573]
                out.append(box('metal', fore @ m, (.0032, .034 if i % 4 == 0 else .018, .004), pal['metal'], k))
    return out

def pauldron(side, pal, D, lames=3, ticks=True, size=1.0):
    """Layered ivory plates over one shoulder, each rimmed in metal."""
    f = bind_pose()['arm' + side]; s = 1 if side == 'L' else -1; out = []; base = bind_pose()['torso'].copy(); base[:3, 3] = f[:3, 3]
    for i in range(lames):
        m = base @ np.block([[axis_rot((0, 0, 1), s * (BIND_ARM * (.25 + .38 * i))), np.zeros((3, 1))], [np.zeros((1, 3)), 1]])
        rx, ry, rz = np.array([.098 - .004 * i, .098 - .001 * i, .106 - .006 * i]) * size; u = np.linspace(-1.18, 1.18, D['plate']); lo, hi = [(.02, 1.18), (-.42, .20), (-.82, -.24)][i]; el = np.linspace(lo, hi, D['plate_high'])
        def shell(k, U, E):
            x = np.cos(E) * np.cos(U) * rx * k; q = np.stack([s * x, np.sin(E) * ry * k - .012, np.cos(E) * np.sin(U) * rz * k], -1); ridge = np.exp(-(U / .10) ** 2) * .006; q[..., 0] += s * ridge * np.cos(E); q[..., 1] += ridge * np.sin(E)
            q[..., 0] += s * .012 * (1 - smooth(lo, lo + .35, E)); return q
        U, E_ = np.meshgrid(u * s * 1.0, el); P = shell(1, U, E_); w = {0: {'torso': .55, 'arm' + side: .45}, 1: {'torso': .22, 'arm' + side: .78}}.get(i, {'arm' + side: 1.0})
        full = lambda G: {k: np.full(G.shape[0] * G.shape[1], v) for k, v in w.items()}
        P = P[:, ::-1]; In = shell(.965, U, E_)[:, ::-1]
        out.append(sheet('ceramic', P, pal['plate'], full(P))); out.append(sheet('leather', In, pal['belt'], full(In), flip=True))
        # rim
        eu = np.linspace(-1.18, 1.18, D['plate'] + 4) * s; g = [shell(k, eu, np.full_like(eu, e)) for k, e in ((.962, lo), (1.018, lo - .006), (1.022, lo + .055), (.995, lo + .06))]; G = np.stack(g)[:, ::-1]; out.append(sheet('metal', G, pal['metal'], full(G)))
        for e_ in (-1, 1):  # side edges
            ee = np.linspace(lo, hi, D['plate_high'] + 1); g = [shell(k, np.full_like(ee, e_ * a), ee) for k, a in ((.962, 1.20), (1.018, 1.20), (1.02, 1.125), (.995, 1.115))]; G = np.stack(g, 1); G = G if e_ * s * s > 0 else G[:, ::-1]; G = G[:, ::-1] if s > 0 else G; out.append(sheet('metal', G, pal['metal'], full(G)))
        if ticks and D['tier'] >= 2 and i == 0:
            for t in range(7):
                a = (t - 3) * .30; L = .020 if t % 3 == 0 else .011; e0 = lo + .11 + L * 5 * .5; c = shell(1.0, np.array(a), np.array(e0)); n_ = unit(np.array([s * np.cos(e0) * np.cos(a) / rx, np.sin(e0) / ry, np.cos(e0) * np.sin(a) / rz])); up = unit(np.array([0, 1, 0]) - n_ * n_[1]); fr = np.eye(4); fr[:3, :3] = np.stack([np.cross(up, n_), up, n_], 1); fr[:3, 3] = c + n_ * .0005
                out.append(box('metal', fr, (.003, L, .004), pal['metal'], {k: np.full(12, v) for k, v in w.items()}))
        for q in out[-60:]:
            if not hasattr(q, 'placed'): q.moved(m); q.placed = True
    return out

def epaulette(side, S, pal, D):
    """The plain shoulder's rank board: three tally bars on dark metal."""
    s = 1 if side == 'L' else -1; w = lambda n: {'torso': np.full(n, .7), 'arm' + side: np.full(n, .3)}; out = []
    m = np.eye(4); m[:3, :3] = axis_rot((0, 0, 1), -s * .30) @ np.stack([[1, 0, 0], [0, 0, -1], [0, 1, 0]], 1); m[:3, 3] = [s * .150, 1.4635, -.010]
    out.append(box('leather', m, (.105, .056, .016), pal['belt'], w(12)));
    for i in range(3): k = m.copy(); k[:3, 3] = (m @ np.array([(i - 1) * .026, 0, .0075, 1]))[:3]; out.append(box('metal', k, (.010, .046, .007), pal['metal'], w(12)))
    return out

def belt(S, pal, D, y=.985):
    bw = body_weights; out = []; n = D['round'] + 1; path = [(a, y) for a in np.linspace(-PI, PI, 9)]
    out.append(strap('leather', S, path, .046, pal['belt'], bw, thick=.005, steps=n, across=3, lift=.0065))
    for d in (-.0195, .0195): out.append(strap('metal', S, [(a, y + d) for a, _ in path], .005, pal['metal'], bw, thick=.0065, steps=n, across=2, lift=.0065)) if D['tier'] >= 1 else None
    f = frame_on(S, .02, y, .013); W = body_weights(f[:3, 3][None]); k = lambda c: {a: np.full(c, b[0]) for a, b in W.items()}
    out.append(box('metal', f, (.066, .056, .014), pal['metal'], k(12))); g = f.copy(); g[:3, 3] += f[:3, 2] * .006; out.append(box('ceramic', g, (.040, .034, .010), pal['plate'], k(12)))
    for i in range(3 if D['tier'] else 0): q = f.copy(); q[:3, 3] = (f @ np.array([(i - 1) * .011, -.004 * (i != 1), .0115, 1]))[:3]; out.append(box('metal', q, (.0035, .024 - .008 * (i != 1), .004), pal['metal'], k(12)))
    return out

def tally_rods(S, pal, D, th=-1.02, y=.955):
    """Weights and rods of a surveyor's measure, hung at the right hip."""
    out = []
    for i in range(4 if D['tier'] >= 2 else 0):
        L = .15 - .028 * abs(i - 1.2); a = th + (i - 1.5) * .085; p = S(a, y - .01, .022); m = np.eye(4); m[:3, 3] = p; w = 'hips'
        r = .0042; out.append(tube('metal', m, [(0, r * .6, r * .6, 0, 0), (.004, r, r, 0, 0), (L, r, r, 0, 0), (L + .002, r * 2.1, r * 2.1, 0, 0), (L + .016, r * 2.1, r * 2.1, 0, 0), (L + .024, r * .4, r * .4, 0, 0)], D['dot'], pal['metal'] if i % 2 else pal['button'], w, close=(True, True)))
    return out

def sash(S, pal, D):
    bw = body_weights; a = [(-1.25, 1.02), (-.80, 1.075), (-.15, 1.19), (.35, 1.31), (.62, 1.40), (.95, 1.452)]; b = [(-1.25, 1.02), (-1.9, 1.05), (-2.6, 1.17), (-3.3, 1.30), (-4.0, 1.41), (-5.3, 1.455)]; out = []
    for path in (a, b):
        out.append(strap('cloth', S, path, .062, pal['sash'], bw, thick=.0055, steps=D['strap'] * 2, across=D['sash'], crown=.003, lift=.0085))
        if D['tier'] >= 2: out += [strap('metal', S, path, .0045, pal['metal'], bw, thick=.0022, steps=D['strap'] * 2, across=2, lift=.0125, shift=d) for d in (-.0275, .0275)]
    return out

def boots(side, pal, D):
    f = bind_pose()['shin' + side]; n = D['arm_round']; s = 1 if side == 'L' else -1; out = []
    def w(P): a = -P[..., 1].ravel(); k = smooth(.345, .405, a); return {'shin' + side: 1 - k, 'foot' + side: k}
    R = [(.075, .0605, .069, -.006), (.10, .0605, .070, -.009), (.16, .059, .069, -.012), (.24, .050, .058, -.008), (.31, .044, .051, -.002), (.36, .044, .055, .004), (.40, .045, .062, .012), (.43, .046, .068, .018)]
    t = np.linspace(.075, .43, D['boot']); r = interp(R, t); wob = lambda P, th: (lambda g: np.stack([np.sin(th)[None] * g, 0 * g, np.cos(th)[None] * g], -1))(np.exp(-((-P[..., 1] - .345) / .035) ** 2) * .003 * np.sin(-P[..., 1] * 210 + 1.5 * np.cos(th)[None]))
    out.append(tube('leather', f, [(a, x, z, 0, c) for a, (x, z, c) in zip(t, r)], n, pal['boot'], w, e=.95, wobble=wob))
    out.append(tube('leather', f, [(.090, .055, .064, 0, -.006), (.066, .0585, .067, 0, -.006), (.064, .0645, .073, 0, -.006), (.112, .0645, .073, 0, -.009), (.114, .060, .069, 0, -.009)][::1], n, pal['boot_top'], 'shin' + side))
    if D['tier'] >= 1: out.append(tube('metal', f, [(.118, .060, .069, 0, -.0095), (.119, .064, .073, 0, -.0095), (.126, .064, .073, 0, -.010), (.127, .060, .069, 0, -.010)], n, pal['metal'], 'shin' + side))
    # the foot: sections from heel to toe [z, half width, top, bottom]
    foot = bind_pose()['foot' + side]; Z = [(-.080, .022, -.045, -.072), (-.070, .034, -.010, -.074), (-.035, .041, .030, -.074), (.010, .043, .034, -.074), (.055, .046, .006, -.074), (.100, .050, -.018, -.074), (.145, .049, -.031, -.073), (.180, .038, -.041, -.070), (.196, .018, -.052, -.066)]
    z = np.linspace(-.080, .196, D['foot']); q = interp(Z, z); a = np.linspace(0, 2 * PI, D['foot_round'], endpoint=False); rows = []
    for zz, (hw, top, bot) in zip(z, q): c, h = (top + bot) / 2, (top - bot) / 2; X = np.sin(a); Y = np.cos(a); rows.append(np.stack([np.sign(X) * np.abs(X) ** .75 * hw + s * .004, c + np.sign(Y) * np.abs(Y) ** np.where(Y < 0, .55, .95) * h, np.full_like(a, zz)], -1))
    P = np.array(rows); P = np.concatenate([np.broadcast_to(P[:1].mean(1, keepdims=True), P[:1].shape), P, np.broadcast_to(P[-1:].mean(1, keepdims=True), P[:1].shape)])
    out.append(sheet('leather', P, pal['boot'], 'foot' + side, closed=True, flip=True).moved(foot))
    zs = np.linspace(-.083, .200, D['foot']); hw = interp([(a_, b_ + .004, 0) for a_, b_, _, _ in Z], np.clip(zs, -.08, .196))[:, 0]; hw[[0, -1]] *= .7
    top = np.stack([np.concatenate([-hw, hw[::-1]]), np.full(2 * len(zs), -.066), np.concatenate([zs, zs[::-1]])], 1); bot = top.copy(); heel = 1 - smooth(-.02, 0, top[:, 2]); bot[:, 1] = -.0835 + .0 * heel; bot[:, 0] *= .97; k = len(top); V = np.concatenate([top, bot]); V[:, 0] += s * .004
    Q = [[i, (i + 1) % k, k + (i + 1) % k, k + i] for i in range(k)] + [[k + i, k + i + 1, k + k - 2 - i, k + k - 1 - i] for i in range(len(zs) - 1)] + [[i + 1, i, k - 1 - i, k - 2 - i] for i in range(len(zs) - 1)]
    out.append(Part('leather', V, Q, pal['sole'], 'foot' + side, V[:, [0, 2]], smooth=False).moved(foot)); return out

def trousers(human, pal, D):
    """Straight-cut legs; the seat is a short closed bowl that the coat skirts cover."""
    out = []
    for side in 'LR':
        f = bind_pose()['leg' + side]; s = 1 if side == 'L' else -1
        R = [(-.045, .060, .084, 0), (.02, .072, .090, 0), (.10, .078, .090, .002), (.22, .073, .082, .005), (.34, .063, .070, .006), (.42, .058, .066, .004), (.47, .058, .066, -.002), (.535, .052, .060, -.004)]
        t = np.linspace(-.045, .535, D['leg']); r = interp(R, t)
        wob = lambda P, th: (lambda a: (lambda g: np.stack([np.sin(th)[None] * g, 0 * g, np.cos(th)[None] * g], -1))(np.exp(-((a - .43) / .06) ** 2) * .004 * np.sin(a * 130 + 2 * np.sin(th)[None]) + .003 * np.exp(-((a - .06) / .07) ** 2) * np.sin(a * 75 + 2 * np.cos(th)[None])))(-P[..., 1])
        def w(P): a = -P[..., 1].ravel(); k = smooth(.385, .475, a); h = (1 - smooth(-.05, .08, a)) * .6; return {'leg' + side: (1 - k) * (1 - h), 'shin' + side: k, 'hips': h * (1 - k)}
        out.append(tube('cloth', f, [(a, x, z, s * .003, c) for a, (x, z, c) in zip(t, r)], D['arm_round'], pal['trousers'], w, wobble=wob))
    n = D['arm_round'] + 4; th = np.arange(n) / n * 2 * PI; rows = [(.800, .030, .060), (.835, .100, .092), (.875, .150, .110), (.92, .158, .112), (.965, .150, .106)]
    P = np.array([np.stack([np.sin(th) * a, np.full(n, y), .008 + np.cos(th) * b], -1) for y, a, b in rows]); out.append(sheet('cloth', P, pal['trousers'], 'hips', closed=True)); return out

def collar(human, neck, pal, D):
    """Standing collar, open at the throat, with a dark stock inside."""
    out = []; n = D['round'] // 2 + 1; a = np.linspace(.34, 2 * PI - .34, n)
    def w(P): return {'torso': np.full(P.shape[0] * P.shape[1], .8), 'head': np.full(P.shape[0] * P.shape[1], .2)}
    lean = lambda y: smooth(1.478, 1.560, y)
    low = .045 * (1 - smooth(1.05, 1.80, np.abs(np.angle(np.exp(1j * a)))))  # cut down in front, under the jaw: at full height it ran into the beard
    def at(y, o): h = 1.466 + (y - 1.466) * (1 - low / .090); return neck(a, h) + np.stack([np.sin(a), 0 * a, np.cos(a)], -1) * o
    O = np.stack([at(1.466, .036), at(1.500, .0225), at(1.53, .0175), at(1.556, .0180)]); I = np.stack([at(1.470, .024), at(1.500, .015), at(1.53, .0110), at(1.556, .0125)])
    out.append(sheet('cloth', O, pal['front'], w(O))); out.append(sheet('cloth', I, pal['lining'], w(I), flip=True))
    R = np.stack([at(1.555, .0110), at(1.561, .0125), at(1.561, .0190), at(1.549, .0205), at(1.549, .0170)][::-1]); out.append(sheet('metal', R[::-1], pal['metal'], w(R), flip=True))
    for e in (0, -1):
        B = np.stack([O[:, e], I[:, e]], 1); B[:, 0] += np.array([-1 if e == 0 else 1, 0, 0]) * .0015; out.append(sheet('metal', B if e == 0 else B[:, ::-1], pal['metal'], w(B)))
    # stock
    b = np.arange(D['round'] // 2) / (D['round'] // 2) * 2 * PI; P = np.stack([neck(b, np.full(len(b), y)) + np.stack([np.sin(b), 0 * b, np.cos(b)], -1) * o for y, o in ((1.462, .012), (1.50, .0085), (1.527, .0055), (1.531, .001))]); out.append(sheet('cloth', P, pal['stock'], w(P), closed=True)); return out

def open_front(S, pal, D, inner='front'):
    """An open jacket: a darker shirt panel between two turned-back edges."""
    ys = np.linspace(.955, 1.462, D['front_high']); top = smooth(1.18, 1.44, ys); half = .10 + .20 * top; out = []; u = np.linspace(-1, 1, D['front']); bw = body_weights
    F = S(u[None] * half[:, None], ys[:, None], .0035 + .7 * D.get('raise', 0)); F = np.where((np.abs(u) == 1)[None, :, None], S(u[None] * half[:, None], ys[:, None], -.001), F); out.append(sheet('cloth', F, pal[inner], bw(F)))
    for s in (1, -1):
        path = [(s * float(np.interp(y, ys, half) + .03), y) for y in (.955, 1.10, 1.22, 1.32, 1.40, 1.455)]; out.append(strap('cloth', S, path, .030, pal['trim'], bw, thick=.006, steps=D['strap'], across=2, lift=.002 + D.get('raise', 0), taper=((0, .55), (.45, .8), (1, 1.5))))
    return out

def scarf(neck, S, pal, D):
    """A wound cloth: two soft rolls round the throat and two ends tucked down the chest."""
    n = max(12, D['round'] * 2 // 3); a = np.arange(n) / n * 2 * PI; out = []; w = lambda k: lambda P: {'torso': np.full(P.shape[0] * P.shape[1], 1 - k), 'head': np.full(P.shape[0] * P.shape[1], k)}; m = max(5, D['dot'])
    for y, r, o, tilt, seed, k in ((1.478, .029, .040, .016, .4, .05), (1.512, .024, .026, .012, 2.1, .18)):
        base = neck(a, np.full(n, 1.50)); ring = []
        for q in np.linspace(0, 2 * PI, m + 1):
            fold = .0045 * np.sin(a * 5 + seed + 1.7 * np.sin(q)) + .003 * np.sin(a * 11 + 2 * seed + q); d = np.stack([np.sin(a), 0 * a, np.cos(a)], -1); P = base + d * (o * (1 + .30 * np.cos(a)) + (r * .72 + fold) * np.cos(q))[:, None]; P[:, 1] = y - tilt * np.cos(a) + (r + fold) * np.sin(q); ring.append(P)
        P = np.array(ring); out.append(sheet('cloth', P, pal['scarf'] * (1 if k < .1 else .93), w(k)(P), closed=True))
    for s, x0, x1, y1, wd in ((1, .10, .20, 1.235, .066), (-1, -.05, .02, 1.300, .055)):
        out.append(strap('cloth', S, [(x0, 1.462), ((x0 + x1) / 2, 1.38), (x1, y1)], wd, pal['scarf'] * (.96 if s > 0 else .84), body_weights, thick=.008 if s > 0 else .005, steps=D['strap'], across=3, crown=.004, lift=.010 if s > 0 else .006, taper=((0, .7), (.5, 1), (1, 1.15))))
    return out

def boost_pack(S, pal, D):
    """The pilot's lift pack: a soft-edged frame, two canisters, vents and shoulder harness."""
    m = np.eye(4); n = D['arm_round']; t = 'torso'; out = []
    R = [(-1.452, .060, .028, 0, -.150), (-1.440, .092, .046, 0, -.155), (-1.385, .108, .060, 0, -.162), (-1.20, .114, .066, 0, -.166), (-1.135, .104, .056, 0, -.164), (-1.115, .080, .038, 0, -.160)]
    out.append(tube('leather', m, R, n, pal['pack'], t, e=.6, close=(True, True)))
    for s in (1, -1):
        c, z, k = s * .082, -.226, max(8, n)
        out.append(tube('metal', m, [(-1.368, .006, .006, c, z), (-1.366, .020, .020, c, z), (-1.350, .034, .034, c, z), (-1.330, .040, .040, c, z), (-1.165, .040, .040, c, z), (-1.148, .034, .034, c, z)], k, pal['tank'], t, close=(True, True)))
        out.append(tube('metal', m, [(-1.150, .024, .024, c, z), (-1.128, .030, .030, c, z), (-1.098, .043, .043, c, z), (-1.094, .038, .038, c, z), (-1.125, .020, .020, c, z)], k, pal['dark'], t))
        for y in ((-1.312, -1.196) if D['tier'] else ()): out.append(tube('leather', m, [(y - .010, .039, .039, c, z), (y - .009, .0435, .0435, c, z), (y + .009, .0435, .0435, c, z), (y + .010, .039, .039, c, z)], k, pal['belt'], t))
        out.append(strap('leather', S, [(s * 2.35, 1.30), (s * 2.25, 1.425), (s * 1.35, 1.458), (s * .82, 1.415), (s * .80, 1.28), (s * 1.10, 1.14), (s * 1.75, 1.10)], .030, pal['belt'], body_weights, thick=.007, steps=D['strap'] * 2, across=2, lift=.0085))
        f = frame_on(S, s * .80, 1.315, .016); out.append(box('metal', f, (.040, .024, .008), pal['metal'], t))
    f = np.eye(4); f[:3, :3] = axis_rot((0, 1, 0), PI); f[:3, 3] = [0, 1.372, -.226]; out.append(box('leather', f, (.066, .060, .022), pal['plate'], t)); g = f.copy(); g[:3, 3] += [0, 0, -.012]; out.append(box('metal', g, (.034, .008, .006), pal['metal'], t))
    return out

def pouches(S, pal, D, at=((1.15, .955), (-1.15, .955), (-1.75, .950))):
    out = []
    for i, (a, y) in enumerate(at[:3 if D['tier'] else 2]):
        f = frame_on(S, a, y, .022); f[:3, :3] = f[:3, :3]; out.append(box('leather', f, (.066, .072, .036), pal['belt'], 'hips', .3)); g = f.copy(); g[:3, 3] += f[:3, 1] * .020 + f[:3, 2] * .012; out.append(box('leather', g, (.070, .034, .022), pal['boot'], 'hips', .3))
    return out

# ------------------------------------------------------------------ work wear
def on_fore(side): m = np.eye(4); m[1, 3] = -UPPER; return bind_pose()['arm' + side] @ m

def bare_forearm(side, pal, D, build=1.0, wrist=1.0):
    """Skin from inside a rolled sleeve down to the hand."""
    f = on_fore(side); s = 1 if side == 'L' else -1
    R = [(-.045, .040, .042), (-.02, .045, .048), (.02, .048, .052), (.065, .049, .054), (.11, .043, .048), (.16, .033, .040), (.21, .0255, .034), (.245, .0235, .0325), (.265, .022, .030)]
    t = np.linspace(-.045, .265, max(8, D['arm_long'])); r = interp(R, t); k = np.interp(t, [.12, .24], [build, wrist])
    part = tube('skin', f, [(a, x * q, z * q, 0, 0) for a, (x, z), q in zip(t, r, k)], D['arm_round'] + 2, pal['skin'], 'fore' + side)
    y = part.V @ np.array([37.0, 61.0, 53.0]); part.C = part.C * (1 + .05 * np.sin(y * 3.1) * np.sin(y * 1.7))[:, None] * [1.0, .965, .95]; part.uv = np.tile([.95, .92], (len(part.V), 1)); return [part]

def rolled_sleeve(side, pal, D, build=1.0, end=.285):
    """A shirt sleeve turned back above the forearm, with a fat double roll."""
    out = sleeve(side, pal, D, build, cuff=False, end=end); f = bind_pose()['arm' + side]; b = build; n = D['arm_round']
    out.append(tube('cloth', f, [(a, x * b, z * b, 0, 0) for a, x, z in ((end - .060, .050, .054), (end - .052, .061, .065), (end - .030, .058, .062), (end - .022, .064, .068), (end + .004, .062, .066), (end + .012, .050, .053), (end - .004, .040, .043))], n, pal['cuff'], 'arm' + side)); return out

def bracer(side, pal, D, build=1.0, t0=.155, t1=.232):
    """A strapped leather wrist guard, or a glove's gauntlet."""
    f = on_fore(side); n = D['arm_round']; k = 'fore' + side; R = lambda a: (np.interp(a, [.11, .16, .21, .245], [.043, .033, .0255, .0235]) * build, np.interp(a, [.11, .16, .21, .245], [.048, .040, .034, .0325]) * build)
    t = np.linspace(t0, t1, 4); rings = [(t0 + .001, R(t0)[0], R(t0)[1], 0, 0)] + [(a, R(a)[0] + .006, R(a)[1] + .006, 0, 0) for a in t] + [(t1 - .001, R(t1)[0], R(t1)[1], 0, 0)]
    out = [tube('leather', f, rings, n, pal.get('bracer', pal.get('glove')), k)]
    if not D['tier']: out[0].lock = np.ones(len(out[0].V), bool)  # nine-sided already: thinned further, the arm comes through
    if D['tier'] >= 1:
        for a in (t0 + .014, t1 - .014): out.append(tube('leather', f, [(a - .006, R(a)[0] + .004, R(a)[1] + .004, 0, 0), (a - .005, R(a)[0] + .0095, R(a)[1] + .0095, 0, 0), (a + .005, R(a)[0] + .0095, R(a)[1] + .0095, 0, 0), (a + .006, R(a)[0] + .004, R(a)[1] + .004, 0, 0)], n, pal['belt'], k))
    return out

def apron_weights(P, th):
    y = P[..., 1].ravel(); th = np.broadcast_to(th, P.shape[:-1]).ravel(); up = body_weights(P); k = 1 - smooth(.76, .99, y); left = smooth(-.34, .34, th); low = 1 - smooth(.93, 1.0, y)
    w = {n: v * (1 - low) for n, v in up.items()}; w['hips'] = w['hips'] + low * (1 - k); w['tailFL'] = low * k * left; w['tailFR'] = low * k * (1 - left); return w

def apron(S, pal, D, hem=.56, top=1.335, waist=1.0):
    """A smith's leather bib apron: stitched border, pocket band, rivets, neck and waist straps."""
    n = max(7, D['front'] + 2); m = D['front_high'] + D['skirt']; ys = np.linspace(hem, top, m); half = np.interp(ys, [hem, .80, .99, 1.12, top], [.80, .82, .80 * waist, .55, .40]); u = np.linspace(-1, 1, n)
    TH = u[None] * half[:, None]; Y = ys[:, None] + 0 * u[None]; lift = .029 + .010 * (1 - smooth(.62, .96, ys))[:, None] + .004 * np.cos(TH * 9) * (1 - smooth(.7, 1.0, ys))[:, None]
    O = S(TH, Y, lift); I = S(TH, Y, lift - .006); out = [sheet('leather', O, pal['apron'], apron_weights(O, TH)), sheet('leather', I, pal['apron_dark'], apron_weights(I, TH), flip=True)]
    def band(th, y, color, width=.012, extra=.0035, mat='leather'):
        """A raised strip along [(angle, height)] on the apron's face."""
        th, y = np.asarray(th, float), np.asarray(y, float); ly = .029 + .010 * (1 - smooth(.62, .96, y)) + .004 * np.cos(th * 9) * (1 - smooth(.7, 1.0, y)); p = S(th, y, ly + extra); t = unit(np.gradient(p, axis=0)); b = unit(np.cross(S.normal(th, y), t)) * width / 2; q = S.normal(th, y) * .004
        P = np.stack([p - b - q, p - b * .8 + q * .1, p + b * .8 + q * .1, p + b - q], 0); part = sheet(mat, P, color, apron_weights(p, th) if False else {k: np.tile(v, 4) for k, v in apron_weights(p, th).items()}); Q = part.Q; nn = np.cross(part.V[Q[:, 1]] - part.V[Q[:, 0]], part.V[Q[:, 2]] - part.V[Q[:, 0]])
        if np.sum(nn * np.tile(S.normal(th, y).mean(0), (len(Q), 1))) < 0: part.Q = Q[:, ::-1]
        return part
    k = D['panel']; dk = pal['apron_dark']
    hy = np.linspace(hem + .014, top - .014, D['strap'] + 4); hh = np.interp(hy, ys, half) * .95
    for s in (1, -1): out.append(band(s * hh, hy, dk))
    for y in (hem + .016, top - .012): a = float(np.interp(y, ys, half)) * .95; out.append(band(np.linspace(-a, a, k), np.full(k, y), dk, .018 if y > 1 else .012))
    for y, a, w_ in ((.875, .58, .014), (.745, .58, .012)): out.append(band(np.linspace(-a, a, k), np.full(k, y), dk, w_, .006))
    for a in (-.58, 0, .58): out.append(band(np.full(6, a), np.linspace(.745, .875, 6), dk, .008, .006))
    for s in (1, -1):
        out.append(strap('leather', S, [(s * .38, top - .02), (s * .72, 1.43), (s * 1.35, 1.462), (s * 2.3, 1.40), (s * 3.0, 1.18), (s * 3.45, 1.03)], .030, dk, body_weights, thick=.006, steps=D['strap'] * 2, across=2, lift=.016))
        for a, y in ((s * .34, top - .025), (s * .56, .875)): p = S(a, y, .037 + .010 * (y < .9)); out.append(dome('metal', p, S.normal(a, y), .010, .006, pal['metal'], {key: np.full(3 * D['dot'] + 1, v[0]) for key, v in apron_weights(p[None], np.array([a])).items()}, D['dot']))
    out.append(strap('leather', S, [(a, 1.005) for a in np.linspace(-PI, PI, 9)], .040, pal['belt'], body_weights, thick=.006, steps=D['round'] + 1, across=2, lift=.031))
    f = frame_on(S, -.10, 1.005, .040); out.append(box('metal', f, (.052, .050, .012), pal['metal'], 'hips'))
    return out

def hammer(S, pal, D, th=-1.35, y=.955):
    """A smith's hammer hung head-up from the belt."""
    p = S(th, y, .040); m = np.eye(4); m[:3, 3] = p; out = [tube('leather', m, [(0, .012, .012, 0, 0), (.20, .0135, .0135, 0, 0), (.215, .019, .019, 0, 0), (.235, .012, .012, 0, 0)], max(6, D['dot']), pal['boot'], 'hips', close=(False, True))]
    f = frame_on(S, th, y, .040); f[1, 3] = y + .012; out.append(box('metal', f, (.040, .042, .085), pal['metal_dark'], 'hips', .3)); return out

def stand_collar(neck, pal, D, gap=.45, y0=1.478, y1=1.528):
    """A jacket's short standing collar, open at the throat, edged in the trim colour."""
    n = D['round'] // 2 + 3; a = np.linspace(gap, 2 * PI - gap, n); d = np.stack([np.sin(a), 0 * a, np.cos(a)], -1); at = lambda y, o: neck(a, np.full(n, y)) + d * o
    w = lambda P: {'torso': np.full(P.shape[0] * P.shape[1], .8), 'head': np.full(P.shape[0] * P.shape[1], .2)}
    O = np.stack([at(y0 - .014, .034), at(y0 + .012, .022), at(y1, .018)]); I = np.stack([at(y0 - .012, .022), at(y0 + .012, .013), at(y1, .011)]); out = [sheet('cloth', O, pal['coat'], w(O)), sheet('cloth', I, pal['lining'], w(I), flip=True)]
    R = np.stack([at(y1 - .004, .0105), at(y1 + .006, .0135), at(y1 + .004, .0195), at(y1 - .008, .0205)][::-1]); out.append(sheet('cloth', R[::-1], pal['trim'], w(R), flip=True)); return out

def waist_sash(S, pal, D, y=1.015, knot=.55):
    """A broad cloth sash wound at the waist, knotted at one hip with two falling ends."""
    out = []; path = [(a, y) for a in np.linspace(-PI, PI, 9)]; n = D['round'] + 1
    out.append(strap('cloth', S, path, .085, pal['sash'], body_weights, thick=.008, steps=n, across=max(3, D['sash'] + 1), crown=.004, lift=.0075))
    if D['tier'] >= 1:
        for d in (-.022, .019): out.append(strap('cloth', S, [(a, y + d + .006 * np.sin(a * 2)) for a, _ in path], .016, pal['sash'] * .72, body_weights, thick=.004, steps=n, across=2, lift=.014))
    f = frame_on(S, knot, y - .005, .024); W = body_weights(f[:3, 3][None]); out.append(box('cloth', f, (.062, .052, .030), pal['sash'] * .85, {k: np.full(12, v[0]) for k, v in W.items()}, .4))
    for k, (a, low, wd) in enumerate(((knot - .06, .70, .050), (knot + .16, .77, .040))):
        t = np.linspace(0, 1, max(5, D['skirt'] + 2)); ys = y - .03 - (y - .03 - low) * t[::-1]; th = a + .05 * k * (1 - (ys - low) / (y - low)); half = wd / 2 / .17 * (1 - .25 * (ys - low) / (y - low))
        TH = np.stack([th - half, th, th + half], 1); Y = np.stack([ys + .012, ys - .006, ys + .012], 1); lift = .026 - .008 * k + .006 * (1 - (ys - low) / (y - low))[:, None]
        for flip, l in ((False, lift), (True, lift - .004)):
            O = S(TH, Y, l); out.append(sheet('cloth', O, pal['sash'] * (.9 if k else 1) * (.6 if flip else 1), tail_weights(O, TH, bottom=low), flip=flip))
    return out

def chest_pockets(S, pal, D, a=.56, y=1.24):
    """Two patch pockets with trim flaps and a button each."""
    out = []
    for s in (1, -1):
        out.append(strap('cloth', S, [(s * (a - .26), y - .045), (s * (a + .26), y - .045)], .078, pal['seam'], body_weights, thick=.008, steps=max(6, D['strap'] // 2), across=2, lift=.004))
        out.append(strap('cloth', S, [(s * (a - .28), y + .002), (s * (a + .28), y + .002)], .024, pal['trim'], body_weights, thick=.012, steps=max(6, D['strap'] // 2), across=2, lift=.004))
        p = S(s * a, y - .004, .018); out.append(dome('metal', p, S.normal(s * a, y - .004), .0075, .0045, pal['button'], body_weights(np.repeat(p[None], 3 * D['dot'] + 1, 0)), D['dot']))
    return out

def forearm_slate(side, pal, D):
    """A receiving slate strapped along the forearm: dark frame, lit face, two bands."""
    s = 1 if side == 'L' else -1; f = on_fore(side); m = np.eye(4); m[:3, :3] = axis_rot((0, 1, 0), s * PI / 2); m[:3, 3] = [s * .050, -.105, .004]; m = f @ m; n = m.copy(); n[:3, 3] = m[:3, 3] + m[:3, 2] * .0065; w = 'fore' + side
    out = [box('leather', m, (.074, .125, .014), pal['belt'], w, .1), box('eye', n, (.056, .098, .005), pal['lens'], w, .1)]
    for t in (.065, .145): out.append(tube('leather', f, [(t - .008, .049, .050, 0, 0), (t - .006, .0525, .0535, 0, 0), (t + .006, .0525, .0535, 0, 0), (t + .008, .049, .050, 0, 0)], D['arm_round'], pal['belt'], w))
    return out

# ------------------------------------------------------------------ hair
def lock(points, normals, width, thick, seg, color, uvrow, tip=.12, root=.55, soft=0):
    """One tapered clump of hair swept along a curve, lens-shaped in section, for ends that hang free.
    `soft` leans its shading toward the surface it grows from, so a head of them reads as one mass."""
    n = len(points); T = unit(np.gradient(points, axis=0)); N = unit(normals - T * np.sum(normals * T, 1, keepdims=True)); B = np.cross(T, N); t = np.linspace(0, 1, n); k = np.minimum(root + (1 - root) * smooth(0, .25, t), 1 - (1 - tip) * smooth(.5, 1, t))
    a = np.linspace(0, 2 * PI, seg, endpoint=False); P = np.stack([points + B * (np.sin(x) * width * k)[:, None] + N * (np.cos(x) * thick * k)[:, None] for x in a], 1); L = arc(points)
    V = np.concatenate([P, P[:, :1]], 1).reshape(-1, 3); uv = np.stack([np.tile(np.linspace(0, 1, seg + 1) * .5 + uvrow, n), np.repeat(L * 5, seg + 1)], 1)
    if not soft: return V, grid_quads(n, seg + 1), np.tile(color, (len(V), 1)), uv
    own = np.stack([B * np.sin(x) + N * np.cos(x) for x in [*a, 0]], 1); return V, grid_quads(n, seg + 1), np.tile(color, (len(V), 1)), uv, unit(own * (1 - soft) + N[:, None] * soft).reshape(-1, 3)
def clump(points, normals, width, thick, seg, color, uvrow, tip=.6, root=.7, soft=.7):
    """A broad clump lying on hair: only its outer face, edges sunk flush, shaded as part of the head.
    Half the triangles of a closed lock, and no edge that turns away from the light and draws a dark stripe."""
    n = len(points); T = unit(np.gradient(points, axis=0)); N = unit(normals - T * np.sum(normals * T, 1, keepdims=True)); B = np.cross(T, N); t = np.linspace(0, 1, n); k = np.minimum(root + (1 - root) * smooth(0, .25, t), 1 - (1 - tip) * smooth(.5, 1, t))
    a = np.linspace(-PI / 2, PI / 2, seg + 1); V = np.stack([points + B * (np.sin(x) * width * k)[:, None] + N * (np.cos(x) * thick * (.4 + .6 * k) - .0004)[:, None] for x in a], 1).reshape(-1, 3)
    own = np.stack([B * np.sin(x) + N * np.cos(x) for x in a], 1); uv = np.stack([np.tile(np.linspace(0, 1, seg + 1) * .5 + uvrow, n), np.repeat(arc(points) * 5, seg + 1)], 1)
    q = np.array(grid_quads(n, seg + 1)); f = np.cross(V[q[0, 1]] - V[q[0, 0]], V[q[0, 3]] - V[q[0, 0]]); return V, (q if f @ N[0] > 0 else q[:, ::-1]).tolist(), np.tile(color, (len(V), 1)), uv, unit(own * (1 - soft) + N[:, None] * soft).reshape(-1, 3)
def merge_locks(ls, weights):
    o = np.cumsum([0] + [len(l[0]) for l in ls]); cat = lambda i: np.concatenate([np.asarray(l[i]) for l in ls]); part = Part('hair', cat(0), np.concatenate([np.array(l[1]) + b for l, b in zip(ls, o)]), cat(2), weights, cat(3))
    if all(len(l) > 4 for l in ls): part.N = cat(4)
    return part
