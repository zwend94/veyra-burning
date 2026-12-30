"""Head, hands, eyes, hair and beard for the shared humanoid, cut from a fitted Human."""
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from human import UPPER, bind_pose, unit
from parts import PI, Part, box, clump, grid_quads, interp, lock, merge_locks, sheet, smooth, dome, tube, lin

def tris(Q): Q = np.asarray(Q); a = Q[:, [0, 1, 2]]; b = Q[:, [0, 2, 3]]; return np.concatenate([a, b[Q[:, 2] != Q[:, 3]]])
def tree(V, Q): return BVHTree.FromPolygons([Vector(v) for v in V], [list(dict.fromkeys(q)) for q in np.asarray(Q).tolist()])
def noise3(P, f, seed=0):
    """Cheap smooth value noise, -1..1."""
    p = np.asarray(P) * f + seed * 17.31; i = np.floor(p).astype(np.int64); q = p - i; q = q * q * (3 - 2 * q); out = 0
    def h(a): n = (a[..., 0] * 374761393 + a[..., 1] * 668265263 + a[..., 2] * 1274126177 + seed * 9176) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 32767.5 - 1
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): out = out + h(i + [dx, dy, dz]) * np.where(dx, q[..., 0], 1 - q[..., 0]) * np.where(dy, q[..., 1], 1 - q[..., 1]) * np.where(dz, q[..., 2], 1 - q[..., 2])
    return out
def fbm(P, f, seed=0, o=3): return sum(noise3(P, f * 2**k, seed + k) / 2**k for k in range(o)) / (2 - 2.0**(1 - o))

class Head:
    def __init__(self, h, seed):
        self.h, self.rng = h, np.random.default_rng(seed); body = h.groups['body']; F = h.F[body]; ix = {n: i for i, n in enumerate(h.joints)}
        headw = h.weights[F].mean(1)[:, ix['head']]; cy = h.V[F].mean(1)[:, 1]
        cx = np.abs(h.V[F].mean(1)[:, 0]); self.head_faces = body[(headw > .25) & (cy > 1.474) & ((cy > 1.52) | (cx < .066))]; hw = h.hand_weight[F].mean(1); self.hand_faces = body[hw > .12]
        self.tree = tree(h.V, h.F[self.head_faces]); self.C = np.array([0, 1.668, .5 * (h.eye['L'][2] - .105)])
        self._skull(); trunk = body[(h.weights[F].mean(1)[:, ix['torso']] + headw > .6)]; self.trunk = tree(h.V, h.F[trunk])
    def ray(self, o, d, t=None): p, n, i, r = (t or self.tree).ray_cast(Vector(o), Vector(d), 1.0); return None if p is None else (np.array(p), np.array(n), r)
    def near(self, P): p, n, i, r = self.tree.find_nearest(Vector(P)); return np.array(p), np.array(n), i
    def neck(self, a, y):
        """Neck outline at height y in directions a; the measure collars and stocks are cut from."""
        out = []
        for t, yy in zip(np.broadcast_to(a, np.shape(y)), y):
            c = np.array([0, yy, self._neck_z(yy)]); hit = self.ray(c, (np.sin(t), 0, np.cos(t)), self.trunk); r = min(hit[2], .074) if hit else .062; out.append(c + r * np.array([np.sin(t), 0, np.cos(t)]))
        out = np.array(out); return out
    def _neck_z(self, y): return float(np.interp(y, [1.46, 1.53, 1.57], self.neck_z))
    neck_z = (-.008, .004, .012)
    def _skull(self):
        """Radius of the skull by direction with the ears ironed out: what hair is laid on."""
        na, ne = 72, 40; A = np.linspace(-PI, PI, na, endpoint=False); E = np.linspace(-1.1, PI / 2, ne); R = np.zeros((ne, na))
        for i, e in enumerate(E):
            for j, a in enumerate(A): h = self.ray(self.C, (np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e))); R[i, j] = h[2] if h else .09
        side = np.abs(np.abs(A) - 1.75) < .55; lowe = E < .12
        cap = np.array([np.interp(A, A[~side], r[~side]) for r in R]); M = np.where(lowe[:, None] & side[None], np.minimum(R, cap), R)
        for _ in range(3): M = (M + np.roll(M, 1, 1) + np.roll(M, -1, 1) + np.concatenate([M[:1], M[:-1]]) + np.concatenate([M[1:], M[-1:]])) / 5
        self._grid = (A, E, M)
    def skull(self, D, lift=0):
        D = unit(np.asarray(D, float)); a = np.arctan2(D[..., 0], D[..., 2]); e = np.arcsin(np.clip(D[..., 1], -1, 1)); A, E, M = self._grid; na = len(A)
        x = (a + PI) / (2 * PI) * na; y = np.clip((e - E[0]) / (E[1] - E[0]), 0, len(E) - 1.001); i = np.floor(x).astype(int); j = np.floor(y).astype(int); u, v = x - i, y - j; i0, i1 = i % na, (i + 1) % na
        r = (M[j, i0] * (1 - u) + M[j, i1] * u) * (1 - v) + (M[j + 1, i0] * (1 - u) + M[j + 1, i1] * u) * v; return self.C + D * (r + lift)[..., None]

    beard_on, age, under, sideburn = True, 1.0, .42, 0  # sideburn: height to which the beard climbs before the ear and thins into the hair
    def _tone(self, pal, rng, dark, lift=1.0):
        """A clump's colour: near its neighbours', now and then half way to the dark tone. Wider steps read as stripes."""
        if rng.random() > dark:
            return pal['hair'] * rng.uniform(.88, 1.06) * lift
        mid = pal.get('hair_mid')
        if mid is None:
            mid = (pal['hair'] + pal['hair_dark']) / 2
        return mid * rng.uniform(.95, 1.15) * lift
    HAIRLINE = [(0, .215), (.30, .245), (.58, .315), (.80, .20), (.98, -.02), (1.14, -.26), (1.28, -.38), (1.42, -.12), (1.62, .0), (1.85, -.04), (2.02, -.30), (2.25, -.58), (2.7, -.80), (PI, -.86)]
    def hairline(self, a): return interp(self.HAIRLINE, np.abs(a))[..., 0]
    def hair_swept_knot(self, pal, D, whorl=(0, .36, -1.0), knot=True, floor=0):
        """Hair drawn straight back from the hairline into a clasped knot."""
        K = unit(np.array(whorl, float)); rng = np.random.default_rng(11); out = []; floor = max(floor, [.010, .006, 0, 0][D['tier']]); rim = [.95, .7, .55, .55][D['tier']]  # a coarse skull comes through hair that lies close
        dirs = lambda a, e: np.stack([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)], -1)
        def slerp(d0, t): w = np.arccos(np.clip(np.sum(d0 * K, -1, keepdims=True), -1, .9999)); return (np.sin((1 - t) * w) * d0 + np.sin(t * w) * K) / np.sin(w)
        n = D['cap']; a = np.linspace(-PI, PI, n, endpoint=False); d0 = dirs(a, self.hairline(a)); T = np.linspace(0, .97, D['cap_rows']); lift = lambda t, d: (.0030 + .009 * np.sin(PI * np.clip(t * .95, 0, 1)) ** .8 * smooth(-.1, .7, d[..., 1]))
        rows = [];
        for t in T: d = slerp(d0, t); rows.append(self.skull(d, lift(t, d) * smooth(-.02, .10, t) - .003 * (t == 0) + floor * (rim + (1 - rim) * smooth(0, .12, t))))
        P = np.stack(rows); ridge = 1 + .08 * np.sin(a * 41)[None] * np.ones(len(T))[:, None]; col = pal['hair'][None, None] * (.90 + .08 * smooth(0, .3, T))[:, None, None] * ridge[..., None]
        cap = sheet('hair', P, col.reshape(-1, 3), 'head', closed=True, flip=False); self._out(cap); L = np.repeat(T, n + 1) * .22; cap.uv = np.stack([np.tile(np.linspace(0, 1, n + 1) * n / 7, len(T)), L * 5], 1); out.append(cap)
        if floor: cap.lock = (cap.V[:, 2] > self.C[2] + .030) & (cap.V[:, 1] > self.C[1] + .012)  # the simplifier may not dent the hairline into the forehead
        ls = []
        for layer, (cnt, t0, w, th) in enumerate(D['locks']):
            for i in range(cnt):
                x = (i + .5 * (layer % 2) + rng.uniform(-.25, .25)) / cnt * 2 * PI - PI; e = float(self.hairline(np.array(x))); e = max(e, .03) if .95 < abs(x) < 1.65 else e; d = dirs(np.array(x), np.array(e))[None]; s0 = t0 + rng.uniform(-.006, .045); s1 = min(1, .93 + rng.uniform(0, .07)); t = np.linspace(s0, s1, [4, 5, 8, 13][D['tier']])[:, None]  # short chords, or neighbours cut through each other in patches
                dd = slerp(d, t); sway = np.cross(dd, K) * ((.035 * np.sin(x * 3 + layer * 1.9) + rng.uniform(-.03, .03)) * np.sin(PI * (t - s0) / (s1 - s0))); dd = unit(dd + sway); tt = t[:, 0]; pts = self.skull(dd, lift(tt, dd) * smooth(-.03, .10, tt) + .0003 + .0012 * smooth(0, .12, tt) + .0015 * layer + .0004 * rng.random() + floor * .8); pts[0] -= unit(pts[0] - self.C) * .003
                c = self._tone(pal, rng, .14); ls.append(clump(pts, pts - self.C, w * rng.uniform(.75, 1.35) * (1 if abs(x) < 2.3 else .8), th, max(2, D['lock_seg'] - 1), c, rng.random(), tip=.6, root=.16, soft=.6))
        if not knot: out.append(merge_locks(ls, 'head')) if ls else None; return out
        # knot
        c = self.skull(K, .020); fwd = K; up = unit(np.array([0, 1, 0]) - fwd * fwd[1]); right = np.cross(up, fwd); m = np.eye(4); m[:3, :3] = np.stack([right, -fwd, np.cross(right, -fwd)], 1); m[:3, 3] = c + fwd * .030; r = .031; rr = [(0, .3), (.18, .74), (.42, 1), (.68, .96), (.88, .62), (1, .1)]
        out.append(tube('hair', m, [(z * r * 1.9 - r * .95 - .0, q * r, q * r * .92, 0, 0) for z, q in rr][::1], D['dot'] + 4, pal['hair'] * .8, 'head', close=(True, True)))
        for i in range(D['knot']):
            p = i / D['knot'] * 2 * PI; t = np.linspace(0, 1, D['lock_steps']); ang = p + t * 2.4; z = -.9 + 1.75 * t; rad = r * (np.sqrt(np.maximum(0, 1 - (z * .93) ** 2)) + .06); loc = np.stack([np.cos(ang) * rad, -z * r * .95, np.sin(ang) * rad], 1); pts = loc @ m[:3, :3].T + m[:3, 3]; ls.append(lock(pts, pts - m[:3, 3], .0085, .0045, D['lock_seg'], pal['hair'] * (.84 + .14 * (i % 2)), i * .37, tip=.5, soft=D.get('soft', .7) * .5))
        out.append(merge_locks(ls, 'head')) if ls else None
        ring = [(-.004, .0190, .0185, 0, 0), (-.004, .0235, .0225, 0, 0), (.007, .0235, .0225, 0, 0), (.007, .0190, .0185, 0, 0)]; q = m.copy(); q[:3, 3] = c + fwd * .001; out.append(tube('metal', q, ring, D['dot'] + 6, pal['metal'], 'head')); return out
    def hair_crop(self, pal, D, crown=(.18, .80, -.55), body=.016, reach=.42, wide=1.0):
        """Short layered hair growing out of a crown whorl, longest on top and close at the sides."""
        K = unit(np.array(crown, float)); rng = np.random.default_rng(17); out = []; dirs = lambda a, e: np.stack([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)], -1)
        def slerp(d0, t): w = np.arccos(np.clip(np.sum(d0 * K, -1, keepdims=True), -1, .9999)); return (np.sin((1 - t) * w) * d0 + np.sin(t * w) * K) / np.sin(w)
        full = lambda d: .0045 + body * smooth(.05, .75, d[..., 1]) + .004 * smooth(.2, .9, d[..., 2]) * smooth(.3, .7, d[..., 1])
        n = D['cap']; a = np.linspace(-PI, PI, n, endpoint=False); d0 = dirs(a, self.hairline(a)); edge = [-.055, -.045, -.015, 0][D['tier']]; T = np.linspace(edge, .985, D['cap_rows']); rows = []  # few clumps leave the hairline to the cap
        for t in T: d = slerp(d0, t); rows.append(self.skull(d, full(d) * [1, .8, .72, .72][D['tier']] * smooth(-.02, .13, t - edge) + [.012, .003, 0, 0][D['tier']] * smooth(-.01, .05, t - edge) - .003 * (t == edge)))
        P = np.stack(rows); col = pal['hair'][None, None] * (.70 + .25 * smooth(0, .3, T))[:, None, None] * (1 + .08 * np.sin(a * 37))[None, :, None]; cap = sheet('hair', P, col.reshape(-1, 3), 'head', closed=True); self._out(cap); cap.uv = np.stack([np.tile(np.linspace(0, 1, n + 1) * n / 7, len(T)), np.repeat(T, n + 1) * 1.1], 1); out.append(cap)
        if not D['tier']: cap.lock = (cap.V[:, 2] > self.C[2] + .030) & (cap.V[:, 1] > self.C[1] + .012); return out  # forty clumps thin to loose shards; a whole cap reads as hair
        ls = []; count = [40, 64, 150, 340][D['tier']]; wide = wide * [.021, .0165, .0125, .0092][D['tier']]; steps = [4, 4, 5, 6][D['tier']]
        for i in range(count):
            t0 = 1 - np.sqrt((i + .5) / count) * .97; x = (i * 2.39996 + rng.uniform(-.2, .2)) % (2 * PI) - PI; e = float(self.hairline(np.array(x))); base = dirs(np.array(x), np.array(e))[None]; s1 = max(-.055, t0 - reach * rng.uniform(.8, 1.15)); q = np.linspace(0, 1, steps)[:, None]; dd = slerp(base, t0 + (s1 - t0) * q)
            sweep = np.array([.16, 0, 0]) * smooth(.2, .8, dd[:, 2:3]) + np.cross(dd, K) * rng.uniform(-.16, .16); dd = unit(dd + sweep * q); lift = full(dd) * (.55 + .45 * np.sin(PI * (.15 + .75 * q[:, 0]))) + .0045 * q[:, 0] ** 2 * rng.uniform(.2, 1.3) + .0012; lift[0] = full(dd[:1])[0] * .45; pts = self.skull(dd, lift)
            c = self._tone(pal, rng, .2, 1.12); side = 1 - .35 * (abs(x) > 1.0) * (abs(x) < 2.2); ls.append(lock(pts, pts - self.C, wide * rng.uniform(.75, 1.2) * side, .0034, [3, 3, 4, 4][D['tier']], c, rng.random(), tip=.12, root=.4, soft=D.get('soft', .7) * .7))
        out.append(merge_locks(ls, 'head')); return out
    def hair_ponytail(self, pal, D, tie, whorl=(0, .62, -.80), drop=.215, back=.075, spread=.034, strands=True):
        """Hair swept back to a high tie, falling as one tail; optional loose strands before the ears."""
        out = self.hair_swept_knot(pal, D, whorl, knot=False, floor=.0062); K = unit(np.array(whorl, float)); c = self.skull(K, .016); rng = np.random.default_rng(29); tier = D['tier']
        P0 = c; P1 = c + K * .075 + [0, .012, -.010]; P2 = c + [0, -drop * .45, -back - .012]; P3 = c + [0, -drop, -back + .022]
        def spine(t): t = t[:, None]; return (1 - t) ** 3 * P0 + 3 * t * (1 - t) ** 2 * P1 + 3 * t * t * (1 - t) * P2 + t ** 3 * P3
        steps = [6, 7, 9, 12][tier]; t = np.linspace(0, 1, steps); S = spine(t); T = unit(np.gradient(S, axis=0)); B = unit(np.cross(T, [1, 0, 0])); A = np.cross(B, T); fat = np.interp(t, [0, .10, .35, .7, 1], [.45, .72, 1, .78, .12]) * spread
        ls = []; count = [9, 16, 30, 56][tier]; wide = [.017, .0135, .0105, .0080][tier]
        for i in range(count):
            a = i * 2.39996; r = np.sqrt((i + .5) / count); end = rng.uniform(.82, 1.0); q = t * end; Sq = spine(q); f = np.interp(q, t, fat) * r * (1 + .12 * np.sin(q * 7 + a)); off = A * (np.cos(a) * f * 1.15)[:, None] + B * (np.sin(a) * f * .85)[:, None]; pts = Sq + off
            col = pal['hair'] * rng.uniform(.82, 1.22) if rng.random() > .18 else pal['hair_dark'] * rng.uniform(1.0, 1.4); ls.append(lock(pts, off + B * .002, wide * rng.uniform(.8, 1.2), wide * .42, [3, 3, 4, 4][tier], col, rng.random(), tip=.10, root=.55, soft=.4))
        ls.append(lock(S[: steps - 1], B[: steps - 1], spread * .62, spread * .52, [5, 6, 7, 10][tier], pal['hair'] * .72, .3, tip=.15, root=.3, soft=.4))
        if strands:
            for s in (1, -1):
                for k in range([1, 2, 3, 5][tier]):
                    a0 = s * (.80 + .06 * k + rng.uniform(-.02, .02)); e0 = float(self.hairline(np.array(a0))) + .10; q = np.linspace(0, 1, [4, 5, 7, 9][tier]); a = a0 + s * .26 * q; e = e0 - (e0 + .46 + .05 * k) * q; d = np.stack([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)], -1); pts = self.skull(d, .004 + .007 * np.sin(PI * q * .9) + .001 * k); ls.append(lock(pts, pts - self.C, [.0062, .0050, .0038, .0030][tier], .0016, 3, pal['hair'] * rng.uniform(.85, 1.2), rng.random(), tip=.10, root=.6, soft=.5))
        out.append(merge_locks(ls, 'head')); up = unit(np.cross([1, 0, 0], K)); right = np.cross(up, K); m = np.eye(4); m[:3, :3] = np.stack([right, -K, np.cross(right, -K)], 1); m[:3, 3] = c + K * .020
        out.append(tube('leather', m, [(-.011, .014, .014, 0, 0), (-.010, .0205, .0205, 0, 0), (.010, .0215, .0215, 0, 0), (.011, .015, .015, 0, 0)], D['dot'] + 4, tie, 'head')); return out

    def hair_long(self, pal, D, coat, end=1.315):
        """Long loose hair: swept back off the face, then falling behind the shoulders to the blades.
        The fall follows the head above the collar and the back below it, so turning never drags it through a shoulder."""
        out = self.hair_swept_knot(pal, D, (0, .50, -.87), knot=False, floor=.009); tier = D['tier']; rng = np.random.default_rng(41)
        def column(a, q, lift, low):
            """One fall of hair at angle a; q 0..1 runs from the crown down to height `low`."""
            s = np.sign(a) or 1.0; aa = abs(a); top = q < .45; k = np.clip(q / .45, 0, 1); j = np.clip((q - .45) / .55, 0, 1)
            el = .95 - 1.20 * k; d = np.stack([np.sin(a) * np.cos(el), np.sin(el), np.cos(a) * np.cos(el) + 0 * el], -1); P = self.skull(d, lift + .008)
            y0 = self.skull(np.array([np.sin(a) * np.cos(-.25), np.sin(-.25), np.cos(a) * np.cos(-.25)]), lift + .008); th = s * (aa + (PI - aa) * .62 * smooth(0, .8, j)); y = y0[1] + (low - y0[1]) * j
            back = coat(th, np.minimum(y, 1.474), .016 + lift); back[:, 1] = y; m = smooth(0, .75, j)[:, None] * (end < 1.45); start = np.tile(y0, (len(q), 1)); start[:, 1] = y; F = start * (1 - m) + back * m
            return np.where(top[:, None], P, F)
        def weights(P): k = smooth(1.44, 1.58, P[..., 1].ravel()); return {'head': k, 'torso': 1 - k}
        n = [11, 15, 23, 35][tier]; rows = [8, 10, 14, 20][tier]; q = np.linspace(0, 1, rows); edge = 1.22
        angles = np.linspace(edge, 2 * PI - edge, n); angles = np.where(angles > PI, angles - 2 * PI, angles)
        lows = [end + .075 * (1 - smooth(1.3, 2.9, abs(a))) + .012 * np.sin(i * 2.7) for i, a in enumerate(angles)]
        S = np.stack([column(a, q, .0, low) for a, low in zip(angles, lows)], 1)[::-1]; col = np.array([pal['hair'] * (.62 + .10 * np.sin(i * 1.9)) for i in range(n)]); col = np.tile(col, (rows, 1))
        for flip in (False, True):
            part = sheet('hair', S - (0 if not flip else np.array([0, 0, -.004])), col, weights(S), flip=flip); c = part.V[part.Q].mean(1)
            nn = np.cross(part.V[part.Q[:, 1]] - part.V[part.Q[:, 0]], part.V[part.Q[:, 2]] - part.V[part.Q[:, 0]])
            if (np.sum(nn * (c - [0, 0, self.C[2]]) * [1, 0, 1]) < 0) != flip: part.Q = part.Q[:, ::-1]
            out.append(part)
        ls = []; count = [16, 30, 58, 110][tier]; wide = [.026, .021, .0165, .0125][tier]
        for i in range(count):
            u = (i + .5 + rng.uniform(-.3, .3)) / count; a = edge - .10 + (2 * PI - 2 * edge + .20) * u; a = a - 2 * PI if a > PI else a
            low = end + .085 * (1 - smooth(1.3, 2.9, abs(a))) + rng.uniform(-.028, .030); t = np.linspace(rng.uniform(0, .10), 1, [6, 8, 11, 16][tier]); pts = column(a, t, .002 + .006 * rng.random(), low); pts[:, 0] += .004 * np.sin(t * 9 + i) * t
            nrm = (pts - [0, 0, self.C[2]]) * [1, 0, 1]; c = self._tone(pal, rng, .22, 1.1); v = lock(pts, nrm + [0, .001, 0], wide * rng.uniform(.8, 1.4), .0030, [3, 3, 4, 4][tier], c, rng.random(), tip=.38, root=.6, soft=.7); ls.append(v)
        for s in (1, -1):  # one long strand before each ear
            for k in range([1, 2, 3, 6][tier]):
                t = np.linspace(0, 1, [6, 7, 9, 12][tier]); a = s * (.86 + [.10, .10, .10, .055][tier] * k); e = .42 - .55 * np.clip(t / .5, 0, 1); d = np.stack([np.sin(a + s * .25 * t) * np.cos(e), np.sin(e), np.cos(a + s * .25 * t) * np.cos(e)], -1); pts = self.skull(d, .006 + .002 * k); j = np.clip((t - .5) / .5, 0, 1); pts[:, 1] -= (.112 - .034 * abs(np.sin(k * 2.1))) * j; pts[:, 0] += s * .004 * j
                ls.append(lock(pts, pts - self.C, [.014, .012, .0105, .0090][tier], .0024, 3, self._tone(pal, rng, .2, 1.1), rng.random(), tip=.12, root=.7, soft=.7))
        hair = merge_locks(ls, 'head'); hair.W = weights(hair.V); out.append(hair); return out

    def brow_goggles(self, pal, D, frame, lens, strap, rise=.056):
        """Work goggles pushed up on the brow: a strap round the skull and two framed lenses."""
        e, _ = self.marks(); n = [24, 30, 42, 64][D['tier']]; a = np.linspace(-PI, PI, n, endpoint=False); front = np.arcsin(np.clip((e[1] + rise - self.C[1]) / .100, -.9, .9)); el = front + (-.02 - front) * smooth(1.0, 2.9, np.abs(a))
        lift = .0058 + .0125 * smooth(.45, 1.15, np.abs(a)); rows = []
        for de, l in ((-.085, -.003), (-.072, .0035), (.072, .0035), (.085, -.003)):
            ee = el + de; d = np.stack([np.sin(a) * np.cos(ee), np.sin(ee), np.cos(a) * np.cos(ee)], -1); rows.append(self.skull(d, lift + l))
        band = sheet('leather', np.stack(rows), strap, 'head', closed=True); self._out(band); out = [band]
        for s in (1, -1):
            aa, ee = s * .34, front; d = np.array([np.sin(aa) * np.cos(ee), np.sin(ee), np.cos(aa) * np.cos(ee)]); p = self.skull(d, .0085); N = unit(d * [1, .55, 1]); up = unit(np.array([0, 1, 0]) - N * N[1]); right = np.cross(up, N); m = np.eye(4); m[:3, :3] = np.stack([right, -N, np.cross(right, -N)], 1); m[:3, 3] = p; seg = [8, 10, 14, 22][D['tier']]
            out.append(tube('metal', m, [(-.006, .0245, .0215, 0, 0), (.006, .0255, .0225, 0, 0), (.0125, .0225, .0195, 0, 0), (.0135, .0185, .0155, 0, 0), (.009, .0178, .0150, 0, 0)], seg, frame, 'head'))
            out.append(dome('eye', p + N * .009, N, .0170, .0055, lens, 'head', seg))
        out.append(box('metal', self._on(front, .011), (.016, .007, .006), frame, 'head')); return out
    def headset(self, pal, D, over=.024):
        """An operator's headset: a sprung band over the crown, a cup on each ear and a boom to the mouth."""
        out = []; n = [9, 12, 18, 30][D['tier']]; f = np.linspace(-.02, PI + .02, n); hoop = lambda z, l: self.skull(unit(np.stack([np.cos(f), np.sin(f), 0 * f + z], -1)), over + l); rows = np.stack([hoop(-.13, -.004), hoop(-.125, .004), hoop(.025, .004), hoop(.03, -.004)])
        band = sheet('metal', rows, pal['metal'], 'head'); self._out(band); out.append(band); seg = [8, 10, 14, 22][D['tier']]
        for s in (1, -1):
            d = unit(np.array([s, -.10, -.05])); p = self.skull(d, over - .006); N = np.array([s, 0., 0.]); m = np.eye(4); up = np.array([0, 1., 0]); m[:3, :3] = np.stack([np.cross(-N, up), -N, up], 1); m[:3, 3] = p
            out.append(tube('leather', m, [(-.016, .026, .031, 0, 0), (-.002, .031, .037, 0, 0), (.006, .029, .035, 0, 0), (.009, .020, .025, 0, 0)], seg, pal['belt'], 'head', close=(True, True))); out.append(dome('metal', p + N * .0085, N, .017, .007, pal['metal'], 'head', seg))
        _, mouth = self.marks(); a = self.skull(unit(np.array([1, -.16, .02])), over); b = np.asarray(mouth) + [.040, -.008, .014]; t = np.linspace(0, 1, [4, 5, 8, 14][D['tier']])[:, None]; mid = (a + b) / 2 + [.030, -.022, .012]; X = (1 - t) ** 2 * a + 2 * t * (1 - t) * mid + t * t * b; g = [3, 4, 5, 8][D['tier']]; k = np.arange(g) / g * 2 * PI
        T = unit(np.gradient(X, axis=0)); U = unit(np.cross(T, [0, 1, 0])); V = np.cross(T, U); R = np.full(len(X), .0024); R[-1] = .0052; Q = X[None] + (np.cos(k)[:, None, None] * U + np.sin(k)[:, None, None] * V) * R[None, :, None]; boom = sheet('metal', np.moveaxis(Q, 0, 1), pal['belt'], 'head', closed=True)
        nn = np.cross(boom.V[boom.Q[:, 1]] - boom.V[boom.Q[:, 0]], boom.V[boom.Q[:, 2]] - boom.V[boom.Q[:, 0]]); c = boom.V[boom.Q].mean(1); near = X[np.argmin(np.linalg.norm(c[:, None] - X[None], axis=2), 1)]; boom.Q = boom.Q if np.sum(nn * (c - near)) > 0 else boom.Q[:, ::-1]; out.append(boom); return out
    def _on(self, el, lift):
        d = np.array([0, np.sin(el), np.cos(el)]); m = np.eye(4); m[:3, :3] = np.stack([[1, 0, 0], [0, np.cos(el), -np.sin(el)], d], 1); m[:3, 3] = self.skull(d, lift); return m

    def horns(self, D, bone, dark, size=1.0, az=1.02, el=.62, path=((0, 0, 0), (.055, .016, -.004), (.090, .062, .006), (.082, .122, .034)), radius=.024):
        """A pair of ridged horns rooted on the skull, swept out, up and a little forward."""
        out = []; rows = [8, 11, 17, 33][D['tier']]; seg = [7, 8, 12, 20][D['tier']]
        for s in (1, -1):
            d = np.array([s * np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); base = self.skull(d, -.010); P = base + np.array(path, float) * [s, 1, 1] * size
            t = np.linspace(0, 1, rows)[:, None]; C = (1 - t) ** 3 * P[0] + 3 * t * (1 - t) ** 2 * P[1] + 3 * t * t * (1 - t) * P[2] + t ** 3 * P[3]; T = unit(np.gradient(C, axis=0)); A = unit(np.cross(T, [0, 0, 1])); B = np.cross(T, A); tt = t[:, 0]
            ridge = 1 + (.17 * np.abs(np.sin(tt * PI * 8)) ** .5 - .11) * (1 - tt) * (D['tier'] >= 2); r = radius * size * (1 - .93 * tt ** 1.15) * ridge; ang = np.arange(seg) / seg * 2 * PI
            V = C[:, None] + A[:, None] * (np.cos(ang)[None] * r[:, None])[..., None] + B[:, None] * (np.sin(ang)[None] * r[:, None] * .86)[..., None]
            col = dark[None] + (bone - dark)[None] * smooth(0, .55, tt)[:, None]; col = col * (.72 + .28 * (ridge > 1.0))[:, None] if D['tier'] >= 2 else col; col = np.repeat(col[:, None], seg, 1)
            part = sheet('ceramic', V, col.reshape(-1, 3), 'head', closed=True); q = part.Q; mid = part.V[q].mean(1); axis = C[np.argmin(np.linalg.norm(mid[:, None] - C[None], axis=2), axis=1)]
            if np.sum(np.cross(part.V[q[:, 1]] - part.V[q[:, 0]], part.V[q[:, 2]] - part.V[q[:, 0]]) * (mid - axis)) < 0: part.Q = q[:, ::-1]
            out.append(part)
        return out

    def _out(self, part):
        n = np.cross(part.V[part.Q[:, 1]] - part.V[part.Q[:, 0]], part.V[part.Q[:, 2]] - part.V[part.Q[:, 0]]); c = part.V[part.Q].mean(1) - self.C
        if np.sum(n * c) < 0: part.Q = part.Q[:, ::-1]

    def covered(self):
        """Which head faces lie wholly under the hair, so no tier spends triangles on them."""
        P = self.h.V[self.h.F[self.head_faces]]; d = P - self.C; r = np.linalg.norm(d, axis=-1); a = np.arctan2(d[..., 0], d[..., 2]); el = np.arcsin(np.clip(d[..., 1] / r, -1, 1))
        return ((el - self.hairline(a.ravel()).reshape(a.shape) > .16) & (r < np.linalg.norm(self.skull(d) - self.C, axis=-1) + .003)).all(1)

    def sunk(self, P, depth):
        """Skin drawn in under the hair, where a coarse skull would otherwise bulge out through it in patches."""
        d = P - self.C; r = np.linalg.norm(d, axis=-1, keepdims=True); el = np.arcsin(np.clip(d[..., 1] / r[..., 0], -1, 1)); return P - d / r * (depth * smooth(.02, .12, el - self.hairline(np.arctan2(d[..., 0], d[..., 2]))))[..., None]

    # ---- beard and brows ride on the face, so they carry its expressions
    def marks(self):
        h = self.h; e = h.eye['L']; t = h.F[h.groups['helper-upper-teeth']]; m = h.V[np.unique(t)]; b = self.ray((0, m[:, 1].mean(), 0.02), (0, 0, 1)); self.mouth = np.array([0, m[:, 1].min() + .002, m[:, 2].max() + .008]); return e, self.mouth
    def beard_mask(self, P, N):
        """0..1 over the skin: jaw, chin and moustache of a close-trimmed beard."""
        if not self.beard_on: return np.zeros(np.shape(P)[:-1])
        e, m = self.marks(); x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; a = np.abs(np.arctan2(P[..., 0], P[..., 2] - self.C[2] + .01)); line = np.interp(a, [0, .35, .6, .95, 1.25, 1.45], [m[1] - .017, m[1] - .013, m[1] - .004, m[1] + .010, m[1] + .040, m[1] + .080]); jaw = 1 - smooth(line - .006, line + .005, y)
        jaw = jaw * (1 - smooth(1.12, 1.24, a)) * smooth(m[1] - .070, m[1] - .046, y)
        goatee = np.exp(-((x) / .020) ** 4) * np.exp(-((y - (m[1] - .022)) / .007) ** 4)
        mst = np.exp(-((y - (m[1] + .0125 - x * .30)) / .0068) ** 4) * (1 - smooth(.030, .040, x)) * smooth(.0008, .004, x); side = np.exp(-((x - .036) / .0065) ** 2) * (1 - smooth(m[1] - .002, m[1] + .008, y)) * smooth(m[1] - .034, m[1] - .012, y)
        front = smooth(.03, .06, z); return np.clip(np.maximum.reduce([jaw, goatee * front, mst * front, side * front, self._burn(a, y, m)]), 0, 1)
    def _burn(self, a, y, m):
        if not self.sideburn: return 0 * y
        return smooth(.88, .97, a) * (1 - smooth(1.09, 1.17, a)) * smooth(m[1] - .040, m[1] - .020, y) * (1 - smooth(self.sideburn - .012, self.sideburn + .006, y))
    def beard(self, pal, D):
        h = self.h; F = h.F[self.head_faces]; c = h.V[F].mean(1); nn = unit(np.cross(h.V[F[:, 1]] - h.V[F[:, 0]], h.V[F[:, 2]] - h.V[F[:, 0]])); k = self.beard_mask(c, nn); outer = np.linalg.norm(c[:, [0, 2]] - [0, self.C[2]], axis=1) > .035; use = np.where((k > .25) & outer)[0]
        ar = np.linalg.norm(np.cross(h.V[F[:, 1]] - h.V[F[:, 0]], h.V[F[:, 2]] - h.V[F[:, 0]]), axis=1)[use] * k[use]; rng = np.random.default_rng(23); e, m = self.marks(); ls = []; pick = []
        for i in rng.choice(use, D['beard'], p=ar / ar.sum()):
            w = rng.dirichlet([1, 1, 1, 1]); p = w @ h.V[F[i]]; n = nn[i]; mou = p[1] > m[1] + .002 and abs(p[0]) < .042; down = np.array([np.sign(p[0]) * (.9 if mou else .12), -1, .25 if not mou else .1]); t = unit(down - n * (down @ n)); chin = np.exp(-(p[0] / .035) ** 2) * (p[1] < m[1] - .02); L = (.0115 if mou else .015 + .004 * chin) * rng.uniform(.8, 1.15) * D.get('beard_size', 1); burn = float(self._burn(abs(np.arctan2(p[0], p[2] - self.C[2] + .01)), p[1], m) * smooth(m[1] + .005, m[1] + .025, p[1])); L *= 1 - .3 * burn; s = np.linspace(0, 1, 3)[:, None]
            pts = p + n * .0010 + t * L * s + n * (.0020 + .0014 * chin) * (1 - .5 * burn) * np.sin(s * 2.9); c_ = pal['hair'] * rng.uniform(.64, .90); ls.append(lock(pts, np.tile(n, (3, 1)), .0025 * (1 - .3 * burn) * D.get('beard_size', 1), .0012, 3, c_, rng.random(), tip=.10, root=.5, soft=D.get('soft', .7))); pick += [p] * len(ls[-1][0])
        part = merge_locks(ls, 'head'); part.anchor = np.array(pick)
        # the trimmed mass under the loose ends: the skin itself, lifted
        soft = bool(self.sideburn); body = use[k[use] > (.30 if soft else .45)]; ids, inv = np.unique(F[body], return_inverse=True); q = inv.reshape(-1, 4); V = h.V[ids]; N = np.zeros_like(V); [np.add.at(N, q[:, j], nn[body]) for j in range(4)]; N = unit(N); kk = self.beard_mask(V, N); rim = np.ones(len(ids)); cnt = np.zeros(len(ids)); np.add.at(cnt, q.ravel(), 1); rim = np.where(cnt < 4, 0, 1)
        burn = self._burn(np.abs(np.arctan2(V[:, 0], V[:, 2] - self.C[2] + .01)), V[:, 1], m) * smooth(m[1] - .01, m[1] + .02, V[:, 1]); lift = (.0036 + .0022 * fbm(V, 260, 3, 2)) * rim * smooth(.3 if soft else .4, .95 if soft else .9, kk) * (1 - .6 * burn) - .0008 * (1 - rim); tone = (.62 + .28 * fbm(V * [1, .35, 1], 420, 9, 2))[:, None]
        mass = Part('hair', V + N * lift[:, None], q, pal['hair'] * tone, 'head', np.stack([V[:, 0] * 9, V[:, 1] * 5], 1)); mass.anchor = V
        if soft and D['tier'] == 2: mass.lock = (np.abs(V[:, 1] - m[1] - .018) < .034) & (np.abs(np.abs(np.arctan2(V[:, 0], V[:, 2] - self.C[2] + .01)) - 1.02) < .17)  # the simplifier parts the sideburn from the jaw
        return [part, mass]
    def brows(self, pal, D):
        ls, pick, rng = [], [], np.random.default_rng(5); n = D['brow']
        for s in (1, -1):
            e = self.h.eye['L' if s > 0 else 'R']
            for i in range(n):
                u = (i + .5) / n; x = e[0] + s * (-.0175 + .040 * u); y = e[1] + .0185 + .0065 * np.sin(u * 2.2) - .004 * u + rng.uniform(-.0014, .0014); hit = self.ray((x, y, .3), (0, 0, -1))
                if not hit: continue
                p, nn, _ = hit; d = unit(np.array([s * (.55 + .5 * u), .55 - 1.0 * u, -.25 * u])); d = unit(d - nn * (d @ nn)); L = .0115 * rng.uniform(.7, 1.25) * D.get('brow_size', 1); q = np.linspace(-.3, .7, 3)[:, None]; pts = p + d * L * q + nn * (.0008 + .0012 * np.sin((q + .3) * 3)); pts = np.array([self.near(z)[0] + self.near(z)[1] * o for z, o in zip(pts, (.0002, .0021, .0010))])
                ls.append(lock(pts, np.tile(nn, (3, 1)), .0019 * D.get('brow_size', 1), .0009, 3, pal['hair'] * rng.uniform(.42, .74), rng.random(), tip=.2)); pick += [p] * len(ls[-1][0])
        part = merge_locks(ls, 'head'); part.anchor = np.array(pick); return part

    def mouth_bag(self):
        """A dark hollow behind the lips and teeth, so an open mouth never shows through the head."""
        _, m = self.marks(); a = np.arange(10) / 10 * 2 * PI; V = [m + [0, -.004, -.052]] + [m + np.array([np.cos(t) * r, np.sin(t) * r * .75 - .004, z]) for r, z in ((.026, -.044), (.036, -.026)) for t in a]
        Q = [[0, 1 + i, 1 + (i + 1) % 10, 1 + (i + 1) % 10] for i in range(10)] + [[1 + i, 11 + i, 11 + (i + 1) % 10, 1 + (i + 1) % 10] for i in range(10)]; return Part('leather', np.array(V), Q, np.array([.030, .008, .007]), 'head', np.zeros((21, 2)))
    def eyes(self, pal, D):
        out = []
        for S in 'LR':
            f = self.h.F[self.h.groups['helper-%s-eye' % S.lower()]]; v = self.h.V[np.unique(f)]; c = (v.min(0) + v.max(0)) / 2; r = (v.max(0) - v.min(0))[0] / 2; iris = .0064 / r; ang = np.array([0, .30, .42, .46, .72, .96, 1.02, 1.12, 1.6, 2.4, 3.6, 5.0][:]) * iris; ang = np.minimum(ang, 1.75); n = D['eye']; V, C = [], []
            for a in ang:
                for k in range(n):
                    p = k / n * 2 * PI; bulge = .0010 * (1 - smooth(.7 * iris, 1.15 * iris, a)); V.append(c + np.array([np.sin(a) * np.cos(p), np.sin(a) * np.sin(p), np.cos(a)]) * (r + bulge)); q = a / iris; fib = .82 + .30 * ((k * 7919) % 5) / 4
                    col = np.array([.004, .004, .005]) if q < .44 else pal['iris'] * fib * (.55 + .55 * smooth(.44, .8, q)) if q < .98 else np.array([.03, .035, .04]) if q < 1.05 else np.array([.60, .54, .49]) * (1 - .10 * smooth(2.0, 3.6, q))
                    shade = 1 - .62 * smooth(.1, .85, np.sin(a) * np.sin(p) * r / .0095); C.append(col * shade)
            q = grid_quads(len(ang), n, True, flip=False); w = Part('eye', V, q, np.array(C), 'eye' + S, np.array(V)[:, :2] * 0); nn = np.cross(w.V[w.Q[20, 1]] - w.V[w.Q[20, 0]], w.V[w.Q[20, 2]] - w.V[w.Q[20, 0]])
            if nn @ (w.V[w.Q[20, 0]] - c) < 0: w.Q = w.Q[:, ::-1]
            out.append(w); setattr(self, 'eye' + S, c)
        return out
