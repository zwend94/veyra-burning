"""Build the townsfolk kit: one jointed body with interchangeable garments, hair, headgear and species features.

  python tools/character/townsfolk.py --data MPFB/data --out WORK [--tiers 0,1,2,3] [--pack WORLD]

--pack builds only the garments worlds.py cuts for one world.

Every person in a street is one instance of the same mesh. Each vertex carries a
module number (0 is always drawn) and a colour slot; js/crowd-figure.js shows the
modules a person wears and dyes the slots. Faces and builds blend between three
people of one topology, so neighbours differ in shape as well as in clothes.
tools/character/compile-townsfolk.mjs turns the output into the four registered GLBs.
"""
import argparse, copy, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import build as B, design, head as heads, parts as P, textures, worlds
from human import BIND_ARM, JOINTS, Human, axis_rot, bind_pose, unit
from parts import PI, Part, lin, sheet, smooth, strap, tube, box, dome

HERE = B.HERE; TIER = B.TIER
NAMES = ['hips', 'torso', 'head', 'armL', 'foreL', 'legL', 'shinL', 'footL', 'armR', 'foreR', 'legR', 'shinR', 'footR']
MODULES = ['', 'jacket', 'longcoat', 'robe', 'tunic', 'sleeves', 'rolled', 'legs', 'apron', 'scarf', 'hood', 'satchel', 'pack', 'cape', 'cap', 'face', 'collar', 'horns', 'crest', 'fins', 'lantern', 'crop', 'knot', 'bob', 'beard']
REST_ARM = .13   # arms hang this far from the body; js/crowd-figure.js turns them about the shoulder and elbow from here
OWN, COAT, LEGS, SKIN, HAIR, ACCENT, EYE, GLOW, METAL, LEATHER, SCALP = range(11)
# palette entry: colour slot, and the colour multiplied into that slot's dye (or the entry's own colour)
TONE = dict(coat=(COAT, 1), lining=(COAT, .34), seam=(COAT, .66), cuff=(COAT, .74), front=(OWN, (.56, .50, .40)), trim=(ACCENT, .92), sash=(ACCENT, 1), scarf=(ACCENT, 1), apron=(ACCENT, .86), hood=(COAT, .82), cape=(ACCENT, .80),
            cap=(ACCENT, .84), trousers=(LEGS, 1), hair=(HAIR, 1), hair_dark=(HAIR, .62), skin=(SKIN, 1), bare=(SKIN, .96), metal=(METAL, (.40, .30, .17)), button=(METAL, (.50, .40, .24)), plate=(METAL, (.45, .43, .38)), belt=(LEATHER, (.10, .058, .034)),
            boot=(LEATHER, (.060, .040, .030)), boot_top=(LEATHER, (.095, .065, .045)), sole=(LEATHER, (.018, .015, .013)), pack=(LEATHER, (.17, .125, .075)), roll=(ACCENT, .62), stock=(OWN, (.07, .07, .08)), dark=(LEATHER, (.035, .034, .038)),
            horn=(OWN, (.62, .52, .38)), horn_tip=(OWN, (.20, .15, .11)), frill=(ACCENT, .95), frill_in=(SKIN, .62), shell=(SKIN, 1), shell_dark=(SKIN, .40), lamp=(GLOW, (1.0, .52, .16)))
_r = np.random.default_rng(12); PAL = {k: unit(_r.uniform(.15, 1, 3)) for k in TONE}; PAL['iris'] = np.array([.09, .055, .03]); KEYS = list(TONE); AXES = np.array([PAL[k] for k in KEYS])
# Mix the shades along one palette axis so dye() still recognizes the hair slot.
PAL['hair_mid'] = PAL['hair'] * ((TONE['hair'][1] + TONE['hair_dark'][1]) / 2)

def dye(C):
    """Split builder colours (a palette axis times a shade) into slot colour and slot number."""
    n = np.linalg.norm(C, axis=1); k = (C / np.maximum(n, 1e-9)[:, None]) @ AXES.T; i = k.argmax(1); hit = k.max(1) > 1 - 1e-6; out = C.copy(); s = np.zeros(len(C), int)
    for q in np.unique(i[hit]):
        slot, tone = TONE[KEYS[q]]; m = hit & (i == q); out[m] = n[m, None] * np.asarray(tone); s[m] = slot
    return out, s

def repose(V, W):
    """Swing the bound arms down beside the body."""
    out = V.copy()
    for S, s in (('L', 1), ('R', -1)):
        w = np.clip(sum((W[k] for k in ('arm' + S, 'fore' + S) if k in W), np.zeros(len(V))), 0, 1); o = np.array([s * .198, .925 + .478, -.006]); r = axis_rot((0, 0, 1), -s * (BIND_ARM - REST_ARM)); out += ((V - o) @ r.T + o - V) * w[:, None]
    return out
def two(W, n):
    """The two strongest crowd joints of each vertex; coat tails follow the thigh on their side."""
    w = np.zeros((n, len(NAMES)))
    for k, v in W.items():
        v = np.broadcast_to(np.asarray(v, float), n)
        if k.startswith('tail'): S = k[-1]; w[:, NAMES.index('leg' + S)] += v * .72; w[:, 0] += v * .28
        else: w[:, NAMES.index('head' if k.startswith('eye') else k)] += v
    j = np.argsort(-w, 1)[:, :2]; q = np.take_along_axis(w, j, 1); return j, q[:, 0] / np.maximum(q.sum(1), 1e-9)

def full(part): n = len(part.V); return {k: np.broadcast_to(np.asarray(v, float), n) for k, v in part.W.items()}
def hem_weights(PT, th, top, depth):
    """Skirts of a robe or tunic: the front follows the nearer leg, the hem most."""
    y = PT[..., 1].ravel(); x = np.sin(np.broadcast_to(th, PT.shape[:-1])).ravel(); k = depth * smooth(top, top - .55, y); left = smooth(-.5, .5, x)
    return {'hips': 1 - k, 'legL': k * left, 'legR': k * (1 - left)}

# ------------------------------------------------------------------ garments cut for the kit
BUST = [(y, rx, rz * (1 - .07 * np.exp(-((y - 1.30) / .12) ** 2)), cz) for y, rx, rz, cz in P.COAT]
def trunk(D):
    S = P.Coat(.90, BUST); n, m = D['round'], D['high']; th = np.arange(n) / n * 2 * PI; y = np.linspace(.885, 1.497, m); Q = S(th[None], y[:, None], -.024 * smooth(1.0, .93, y)[:, None]); return [sheet('cloth', Q, PAL['coat'], P.body_weights(Q), closed=True)], S  # drawn in below the waist: a skirt or hem level with it would let it through
def sleeves(D):
    out = []; R = [(-.036, .012, .020, .046), (-.026, .034, .042, .026), (-.004, .046, .054, .010), (.04, .050, .057, .001), (.12, .048, .053, 0), (.20, .046, .050, 0), (.27, .0445, .049, 0), (.31, .044, .048, 0), (.38, .042, .045, 0), (.47, .039, .041, 0), (.500, .038, .040, 0)]
    for S, s in (('L', 1), ('R', -1)):
        f = bind_pose()['arm' + S]; t = np.array([r[0] for r in R]) if D['tier'] == 1 else np.array([-.036, .0, .15, .29, .500]) if D['tier'] == 0 else np.unique(np.concatenate([[-.036, -.026, -.014], np.linspace(-.004, .500, D['arm_long'])])); r = P.interp(R, t)
        def wob(Q, th, s=s): a = -Q[..., 1]; g = np.exp(-((a - .285) / .05) ** 2) * .0045 * (.5 + .5 * np.cos(th)[None]) ** 1.5 * np.sin(a * 118 + 2.6 * np.sin(th)[None] + s) + .0020 * np.exp(-((a - .42) / .05) ** 2) * np.sin(a * 95 + 3.2 * np.cos(th + .6)[None]); return np.stack([np.sin(th)[None] * g, 0 * g, np.cos(th)[None] * g], -1)
        def w(Q, S=S): a = -Q[..., 1].ravel(); fore = smooth(.19, .39, a); top = (1 - smooth(-.06, .05, a)) * .6; return {'arm' + S: (1 - fore) * (1 - top), 'fore' + S: fore, 'torso': top * (1 - fore)}
        out.append(tube('cloth', f, [(a, x, z, -s * c, 0) for a, (x, z, c) in zip(t, r)], D['arm_round'], PAL['coat'], w, close=(True, D['tier'] == 0), wobble=wob if D['tier'] > 1 else None))
        if D['tier']: out.append(tube('cloth', f, [(.432, .038, .040, 0, 0), (.434, .0445, .0465, 0, 0), (.499, .0430, .0450, 0, 0), (.503, .030, .032, 0, 0)], D['arm_round'], PAL['cuff'], 'fore' + S))
    return out
def low_scarf(S, D):
    n = D['round']; th = np.arange(n) / n * 2 * PI; T = P.Coat(1, [(1.448, .128, .106, -.004), (1.478, .124, .112, .002), (1.512, .100, .100, .008), (1.532, .074, .078, .008)], 1.0); y = np.array([1.448, 1.490, 1.530])[:, None]; Q = T(th[None], y); k = {'torso': .85, 'head': .15}
    return [sheet('cloth', Q, PAL['scarf'], {a: np.full(Q.shape[0] * Q.shape[1], b) for a, b in k.items()}, closed=True), strap('cloth', S, [(.12, 1.46), (.18, 1.25)], .070, PAL['scarf'] * .9, P.body_weights, thick=.010, steps=3, across=2, lift=.012)]
def jacket(S, D):
    n = D['round']; th = np.arange(n) / n * 2 * PI; out = []; y = np.array([.862, .868, .955, 1.0] if D['tier'] else [.862, .985]); L = np.array([.004, .016, .013, .005] if D['tier'] else [.018, .012]); Q = S(th[None], y[:, None], L[:, None]); out.append(sheet('cloth', Q, PAL['seam'], P.body_weights(Q), closed=True))
    out.append(strap('cloth', S, [(.05, .90), (.05, 1.2), (.04, 1.46)], .050, PAL['cuff'], P.body_weights, thick=.004, steps=D['strap'], across=2, lift=.002))
    for s in (1, -1): out.append(strap('cloth', S, [(s * .42, 1.235), (s * .86, 1.235)], .055, PAL['seam'], P.body_weights, thick=.004, steps=max(3, D['strap'] // 3), across=2, lift=.002))
    for i in range(4 if D['tier'] else 0): p = S(.05, 1.0 + i * .115, .0065); out.append(dome('metal', p, S.normal(.05, 1.0 + i * .115), .009, .005, PAL['button'], {'torso': np.ones(3 * D['dot'] + 1)}, D['dot']))
    return out
def longcoat(S, D):
    rows, drop, hem = D['skirt'], .90 - .60, .60; y = np.append(np.linspace(hem, .90, rows), .970)[:, None]; out = []
    for s in (1, -1):
        low = np.clip((.92 - y) / drop, 0, 1); u = np.linspace(0, 1, D['panel'])[None]; a = .24 + low * .12; TH = s * (a + (PI + (.07 if s > 0 else -.01) - a) * u); f = .009 * low * np.cos(np.abs(TH) * 8) + .022 * low; O = S(TH, y, (.010 if s > 0 else .006) + f + .027 * (.5 - .5 * np.cos(TH)) ** 1.5 * np.exp(-((y - .88) / .055) ** 2))
        if s < 0: O, TH = O[:, ::-1], TH[:, ::-1]
        w = P.tail_weights(O, TH, top=.92, bottom=hem); out.append(sheet('cloth', O, PAL['coat'], w))
    return out + P.open_front(S, PAL, D)
def skirt(S, D, hem, flare, key='coat', depth=.6, folds=9, fold=.012, top=1.0):
    n = D['round']; th = np.arange(n) / n * 2 * PI; y = np.linspace(hem, top, D['skirt'] + 1)[:, None]; k = np.clip((top - y) / (top - hem), 0, 1); table = [(hem, .175 + flare, .150 + flare * .8, .004), (.60, .190 + flare * .4, .160 + flare * .35, .004), (.86, .182, .140, .009), (.96, .164, .120, .010), (top + .05, .152, .110, .011)]
    T = P.Coat(1, [t for t in table if t[0] >= hem - 1e-6], .92); Q = T(th[None], y, .006 + fold * k * np.cos(th * folds)[None]); w = hem_weights(Q, th[None], .95, depth)
    return [sheet('cloth', Q, PAL[key], w, closed=True)], T
def robe(S, D):
    out, T = skirt(S, D, .075, .075); out += [strap('cloth', S, [(a, 1.045) for a in np.linspace(-PI, PI, 9)], .070, PAL['sash'], P.body_weights, thick=.007, steps=D['round'] + 1, across=2, lift=.004)]
    for s in (1, -1): out.append(strap('cloth', S, [(s * .16, 1.06), (s * .22, 1.25), (s * .46, 1.44)], .050, PAL['trim'], P.body_weights, thick=.005, steps=D['strap'], across=2, lift=.003 if D['tier'] > 1 else .013))
    y = np.linspace(.14, 1.0, D['skirt'] + 2); c = T(np.zeros(len(y)), y, .026 if D['tier'] > 1 else .034); e = np.stack([c + [-.045, 0, 0], c, c + [.045, 0, 0]], 1); out.append(sheet('cloth', e, PAL['trim'], hem_weights(e, np.array([[-.2, 0, .2]]), .95, .6))); return out
def tunic(S, D):
    out, _ = skirt(S, D, .52, .050, depth=.75, folds=7); out += [strap('leather', S, [(a, 1.0) for a in np.linspace(-PI, PI, 9)], .042, PAL['belt'], P.body_weights, thick=.007, steps=D['round'] + 1, across=2, lift=.006)]
    out.append(box('metal', P.frame_on(S, .10, 1.0, .013), (.050, .046, .012), PAL['metal'], 'torso')); out.append(strap('cloth', S, [(-.55, 1.02), (-.05, 1.22), (.48, 1.45)], .040, PAL['trim'], P.body_weights, thick=.005, steps=D['strap'], across=2, lift=.002)); return out
def rolled(h, D):
    out = []
    for S in 'LR':
        f = bind_pose()['arm' + S]; n = D['arm_round']; w = lambda Q, S=S: (lambda a, t: {'arm' + S: 1 - t, 'torso': t})(-Q[..., 1].ravel(), (1 - smooth(-.07, .045, -Q[..., 1].ravel())) * .55)
        out.append(tube('cloth', f, [(-.045, .031, .039, 0, 0), (-.005, .051, .061, 0, 0), (.06, .057, .064, 0, 0), (.15, .056, .061, 0, 0), (.225, .056, .060, 0, 0)][:: 1 if D['tier'] else 2], n, PAL['coat'], w, close=(True, False)))
        out.append(tube('cloth', f, [(.205, .058, .062, 0, 0), (.208, .064, .068, 0, 0), (.262, .063, .067, 0, 0), (.266, .046, .050, 0, 0)], n, PAL['cuff'], 'arm' + S))
        def arm(Q, S=S): t = smooth(.24, .34, -Q[..., 1].ravel()); return {'arm' + S: 1 - t, 'fore' + S: t}
        out.append(tube('cloth', f, [(.20, .045, .048, 0, 0), (.29, .041, .046, 0, -.002), (.35, .044, .047, 0, 0), (.44, .036, .038, 0, 0), (.535, .026, .030, 0, 0)], n, PAL['bare'], arm))
    return out
def mittens(D):
    """Hands for the coarse tiers: palm, grouped fingers curling in, and a thumb. Thinning real fingers leaves claws."""
    out = []; n = 6 if D['tier'] else 4
    for S, s in (('L', 1), ('R', -1)):
        f = bind_pose()['arm' + S]; rows = [(.488, .020, .027, 0, 0), (.525, .017, .036, 0, .002), (.572, .017, .043, -s * .001, .003), (.612, .016, .040, -s * .006, .003), (.648, .014, .034, -s * .017, .002), (.668, .008, .022, -s * .026, .001)]
        out.append(tube('skin', f, rows if D['tier'] else rows[::2] + rows[-1:], n, PAL['bare'], 'fore' + S, close=(False, True)))
        m = f @ np.block([[axis_rot((1, 0, 0), -.62), np.array([[-s * .002], [-.532], [.026]])], [np.zeros((1, 3)), 1]])
        if D['tier']: out.append(tube('skin', m, [(-.012, .013, .014, 0, 0), (.030, .0115, .0125, 0, 0), (.058, .006, .007, 0, 0)], 5, PAL['bare'], 'fore' + S, close=(False, True)))
    return out
def apron(S, D):
    y = np.linspace(.56, 1.31, D['front_high'] + 2)[:, None]; u = np.linspace(-1, 1, D['front'] + 1)[None]; half = np.where(y > 1.05, .52, .52 + .55 * smooth(1.05, .92, y)); T = P.Coat(1, [(.50, .212, .182, .004), (.80, .196, .160, .006), *[t for t in P.COAT if t[0] > .9]], .84); Q = T(u * half, y, .015 if D['tier'] else .030); w = P.body_weights(Q); k = .62 * smooth(.95, .60, Q[..., 1].ravel()); left = smooth(-.10, .10, Q[..., 0].ravel())
    w = {**{a: b * (1 - k) for a, b in w.items()}, 'legL': k * left, 'legR': k * (1 - left)}; out = [sheet('cloth', Q, PAL['apron'], w)]
    out.append(strap('leather', S, [(a, 1.02) for a in np.linspace(-PI, PI, 9)], .022, PAL['belt'], P.body_weights, thick=.006, steps=D['round'] + 1, across=2, lift=.012))
    for s in (1, -1): out.append(strap('leather', S, [(s * .50, 1.29), (s * .70, 1.40), (s * 1.1, 1.462)], .022, PAL['belt'], P.body_weights, thick=.005, steps=max(4, D['strap'] // 2), across=2, lift=.009))
    p = S(.0, 1.12, .019); m = P.frame_on(S, .0, 1.12, .019); out.append(box('cloth', m, (.12, .075, .008), PAL['cape'], 'torso')); return out
def cape(D):
    T = P.Coat(1, [(1.13, .306, .192, -.004), (1.24, .301, .184, -.006), (1.34, .294, .170, -.008), (1.41, .256, .146, -.010), (1.450, .200, .118, -.010), (1.49, .096, .084, -.006)], .92); n = D['round']; th = np.arange(n) / n * 2 * PI; y = np.linspace(1.13, 1.49, D['skirt'] + 3)[:, None]; k = (1.49 - y) / .36
    Q = T(th[None], y, .010 * k * np.cos(th * 8)[None]); a = .62 * smooth(.12, .24, np.abs(Q[..., 0].ravel())) * smooth(1.46, 1.30, Q[..., 1].ravel()); left = Q[..., 0].ravel() > 0; w = {'torso': 1 - a, 'armL': a * left, 'armR': a * ~left}
    return [sheet('cloth', Q, PAL['cape'], w, closed=True), dome('metal', T(.0, 1.475, .004), (0, .2, 1), .016, .008, PAL['metal'], 'torso', D['dot'])]
def satchel(S, D):
    path = [(-.95, 1.452), (-.30, 1.33), (.35, 1.16), (1.0, 1.02), (1.45, .93)]; back = [(-.95, 1.452), (-1.9, 1.38), (-2.9, 1.20), (-4.0, 1.03), (-4.85, .93)]; out = [strap('leather', S, q, .030, PAL['belt'], P.body_weights, thick=.006, steps=D['strap'] + 2, across=2, lift=.010) for q in (path, back)]
    m = np.eye(4); m[:3, :3] = axis_rot((0, 1, 0), PI / 2); m[:3, 3] = [.196, .845, .0]; out.append(box('leather', m, (.235, .185, .10), PAL['pack'], 'hips', .16)); q = m.copy(); q[:3, 3] += [.040, .045, 0]; out.append(box('leather', q, (.242, .105, .034), PAL['belt'], 'hips', .2)); q = m.copy(); q[:3, 3] += [.058, .010, 0]; out.append(box('metal', q, (.034, .030, .010), PAL['metal'], 'hips')); return out
def pack(S, D):
    m = np.eye(4); n = D['arm_round']; out = [tube('leather', m, [(-1.43, .075, .035, 0, -.165), (-1.40, .120, .062, 0, -.180), (-1.20, .130, .078, 0, -.192), (-1.06, .126, .072, 0, -.186), (-1.04, .095, .045, 0, -.175)], n, PAL['pack'], 'torso', e=.55, close=(True, True))]
    r = np.eye(4); r[:3, :3] = axis_rot((0, 0, 1), PI / 2); r[:3, 3] = [0, 1.462, -.178]; out.append(tube('cloth', r, [(-.165, .030, .030, 0, 0), (-.160, .052, .052, 0, 0), (.160, .052, .052, 0, 0), (.165, .030, .030, 0, 0)], n, PAL['roll'], 'torso', close=(True, True)))
    for s in (1, -1): out.append(strap('leather', S, [(s * 2.6, 1.40), (s * 1.75, 1.468), (s * .62, 1.42), (s * .60, 1.27), (s * 1.0, 1.15), (s * 1.9, 1.10)], .028, PAL['belt'], P.body_weights, thick=.007, steps=D['strap'] * 2, across=2, lift=.009))
    return out
def collar(neck, D):
    a = np.linspace(.22, 2 * PI - .22, D['round'] // 2 + 1); d = np.stack([np.sin(a), 0 * a, np.cos(a)], -1); at = lambda y, o: neck(a, np.full(len(a), min(y, 1.53))) * [1, 0, 1] + [0, y, 0] + d * o; O = np.stack([at(1.452, .046), at(1.485, .034), at(1.532, .025)]); I = np.stack([at(1.470, .024), at(1.532, .017)])
    n = np.zeros((len(a), 3)); w = {'torso': .85, 'head': .15}; b = np.arange(D['round'] // 2) / (D['round'] // 2) * 2 * PI; k = np.stack([neck(b, np.full(len(b), y)) + np.stack([np.sin(b), 0 * b, np.cos(b)], -1) * o for y, o in ((1.462, .012), (1.512, .006))]); F = lambda Q: {j: np.full(Q.shape[0] * Q.shape[1], v) for j, v in w.items()}
    return [sheet('cloth', O, PAL['cuff'], F(O)), sheet('cloth', k, PAL['stock'], F(k), closed=True)]

# ------------------------------------------------------------------ heads
def dirs(a, e): return np.stack([np.sin(a) * np.cos(e), np.sin(e) + 0 * a, np.cos(a) * np.cos(e)], -1)
def around(F, rho, phi):
    """Directions at angle rho from an axis F: rings that open on the face."""
    F = unit(np.array(F, float)); X = unit(np.cross([0, 1, 0], F)); Y = np.cross(F, X); return np.cos(rho)[..., None] * F + np.sin(rho)[..., None] * (np.cos(phi)[..., None] * X + np.sin(phi)[..., None] * Y)
def hood(H, S, D):
    n = D['round']; phi = np.arange(n) / n * 2 * PI; rho = np.linspace(0, 1, D['skirt'] + 2)[:, None]; open_ = 1.02 + .10 * np.sin(phi) - .10 * np.abs(np.cos(phi)); r = open_[None] + (2.75 - open_)[None] * rho; d = around((0, -.02, 1), r, phi[None] + 0 * r); lift = .026 + .020 * smooth(0, .15, rho) + .030 * np.exp(-((rho - .6) / .3) ** 2) * (d[..., 1] > .0)
    Q = H.skull(d, lift); Q[..., 1] = np.maximum(Q[..., 1], 1.485); out = [sheet('cloth', Q, PAL['hood'], 'head', closed=True)]; H._out(out[0])
    th = np.arange(n) / n * 2 * PI; T = P.Coat(1, [(1.375, .222, .140, -.010), (1.43, .182, .122, -.010), (1.47, .128, .104, -.006), (1.535, .098, .098, .002)], .95); y = np.linspace(1.375, 1.535, 4)[:, None]; C = T(th[None], y, .006 * np.cos(th * 7)[None]); w = P.body_weights(C); out.append(sheet('cloth', C, PAL['hood'], w, closed=True)); return out
def cap(H, D):
    n = D['cap']; a = np.arange(n) / n * 2 * PI; e = .30 + .06 * np.cos(a); t = np.linspace(0, 1, 5)[:, None]; d = dirs(a[None] + 0 * t, e + (1.5 - e) * t); L = np.array([.006, .030, .032, .026, .020])[:, None]; Q = H.skull(d, L + .012 * np.exp(-((t - .5) / .3) ** 2)); Q[..., 1] = np.minimum(Q[..., 1], H.C[1] + .150); p = sheet('cloth', Q, PAL['cap'], 'head', closed=True); H._out(p)
    b = np.linspace(-.92, .92, D['front'] + 3); i = H.skull(dirs(b, .33 + 0 * b), .018); k = np.cos(b / .92 * PI / 2) ** .6; o = i + np.stack([np.sin(b) * .02, -.016 - .010 * k, .012 + .058 * k], -1); return [p, sheet('leather', np.stack([o, i]), PAL['dark'], 'head')]
def bob(H, D):
    n = D['cap']; a = np.linspace(-PI, PI, n, endpoint=False); m = np.abs(a); low = np.interp(m, [0, .35, .62, .84, 1.0, 1.25, 1.6, 2.2, PI], [.42, .43, .34, .05, -.50, -.80, -.88, -.92, -.92]); K = unit(np.array([.10, 1, -.25])); d0 = dirs(a, low); T = np.linspace(0, .985, D['cap_rows'] + 2); rows = []
    w = np.arccos(np.clip(np.sum(d0 * K, -1, keepdims=True), -1, .9999))
    for t in T: d = (np.sin((1 - t) * w) * d0 + np.sin(t * w) * K) / np.sin(w); rows.append(H.skull(d, (.024 * smooth(-.05, .22, t) + .010 * smooth(.9, .2, t) * (m > .9)) * (.86 + .14 * np.cos(a * 11 + 3 * t)) - .002 * (t == 0)))
    Q = np.stack(rows); Q[..., 1] = np.maximum(Q[..., 1], 1.500); c = PAL['hair'] * ((.62 + .38 * smooth(0, .35, T))[:, None] * (1 + .10 * np.sin(a * 23))[None])[..., None]; p = sheet('hair', Q, c.reshape(-1, 3), 'head', closed=True); H._out(p); return [p]
def curve(points, radius, seg, color, weights='head', tip=None):
    X = np.asarray(points, float); T = unit(np.gradient(X, axis=0)); N = unit(np.cross(T, [.2, .1, 1])); U = np.cross(T, N); a = np.arange(seg) / seg * 2 * PI; Q = np.stack([x + (np.cos(a)[:, None] * n + np.sin(a)[:, None] * u) * r for x, n, u, r in zip(X, N, U, radius)]); C = np.repeat(np.array([color if tip is None else np.where(k > .62, 0, 1) * color + np.where(k > .62, 1, 0) * tip for k in np.linspace(0, 1, len(X))]), seg, 0); p = sheet('ceramic', Q, C, weights, closed=True)
    n = np.cross(p.V[p.Q[:, 1]] - p.V[p.Q[:, 0]], p.V[p.Q[:, 2]] - p.V[p.Q[:, 0]]); c = X.mean(0); mid = p.V[p.Q].mean(1); axis = X[np.argmin(np.linalg.norm(mid[:, None] - X[None], axis=2), 1)]
    if np.sum(n * (mid - axis)) < 0: p.Q = p.Q[:, ::-1]
    return p
def horns(H, D):
    out = []; m = [3, 5, 8, 12][D['tier']]; g = [4, 5, 7, 10][D['tier']]
    for s in (1, -1):
        root = H.skull(unit(np.array([s * .60, .70, .52])), -.006); t = np.linspace(0, 1, m); w = np.stack([s * (.030 * np.sin(t * 2.2)), .058 * np.sin(t * 2.0), -.150 * t ** 1.25], -1); out.append(curve(root + w, .0225 * (1 - t) ** .75 * (1 + .07 * np.cos(t * 60) * (D['tier'] > 1)) + .0015, g, PAL['horn'], tip=PAL['horn_tip']))
        if D['tier']: root = H.skull(unit(np.array([s * .92, .30, .30])), -.004); w = np.stack([s * (.012 + .018 * t), .012 * np.sin(t * 2.4), -.085 * t], -1) - [s * .012, 0, 0]; out.append(curve(root + w, .013 * (1 - t) ** .8 + .001, g, PAL['horn'], tip=PAL['horn_tip']))
    b = np.linspace(-.62, .62, D['front'] + 2); q = np.stack([H.skull(dirs(b, np.full_like(b, e)), L) for e, L in ((.13, -.002), (.20, .010), (.30, .009), (.38, -.002))]); r = sheet('skin', q, PAL['bare'], 'head'); H._out(r); return out + [r]
def crest(H, D):
    m = [4, 6, 9, 14][D['tier']]; t = np.linspace(0, 1, m); e = .30 + 2.35 * t; base = np.stack([H.skull(np.array([0, np.sin(x), np.cos(x)]), -.006) for x in e]); up = unit(base - H.C); hgt = (.030 + .085 * np.sin(PI * np.clip(t * .82 + .06, 0, 1)) ** .8) * (1 - .10 * (np.arange(m) % 2)); top = base + (up + np.array([0, .10, -.55])) * hgt[:, None]; out = []
    for s in (1, -1): Q = np.stack([base + [s * .012, 0, 0], base * .45 + top * .55 + [s * .006, 0, 0], top], 0); p = sheet('skin', Q, np.concatenate([np.tile(PAL['frill_in'], (m, 1)), np.tile(PAL['frill'] * .8, (m, 1)), np.tile(PAL['frill'], (m, 1))]), 'head'); n = np.cross(p.V[p.Q[:, 1]] - p.V[p.Q[:, 0]], p.V[p.Q[:, 2]] - p.V[p.Q[:, 0]]); p.Q = p.Q if np.sum(n[:, 0]) * s > 0 else p.Q[:, ::-1]; out.append(p)
    for s in (1, -1):  # jaw ridges
        k = np.linspace(0, 1, 4); g = np.stack([H.skull(dirs(s * (1.05 + .35 * k), -.42 + .16 * k), -.001 + .011 * np.sin(PI * k)), H.skull(dirs(s * (1.05 + .35 * k), -.32 + .16 * k), -.001 + .012 * np.sin(PI * k)), H.skull(dirs(s * (1.05 + .35 * k), -.24 + .16 * k), -.002 + 0 * k)]); p = sheet('skin', g, PAL['frill_in'], 'head'); H._out(p); out.append(p)
    return out
def fins(H, D):
    out = []; m = [4, 6, 9, 13][D['tier']]
    for s in (1, -1):
        k = np.linspace(-1, 1, m); a = s * (1.45 + 0 * k); root = H.skull(dirs(a, .02 + .42 * k), -.004); L = (.100 - .035 * np.abs(k) ** 1.5) * (1 - .22 * (np.arange(m) % 2)); d = np.stack([s * (.62 - .10 * np.abs(k)), .55 * k + .12, -.78 + 0 * k], -1); mid, tip = root + d * L[:, None] * .5 + [s * .006, 0, 0], root + d * L[:, None]
        Q = np.stack([root, mid, tip]); C = np.concatenate([np.tile(PAL['frill_in'], (m, 1)), np.tile(PAL['frill'] * .72, (m, 1)), np.tile(PAL['frill'], (m, 1))]); f = sheet('skin', Q, C, 'head'); g = sheet('skin', Q - [s * .003, 0, .002], C * .8, 'head', flip=True); n = np.cross(f.V[f.Q[:, 1]] - f.V[f.Q[:, 0]], f.V[f.Q[:, 2]] - f.V[f.Q[:, 0]])
        if np.sum(n @ [s * .8, 0, .6]) < 0: f.Q, g.Q = f.Q[:, ::-1], g.Q[:, ::-1]
        out += [f, g]
    t = np.linspace(0, 1, max(4, m // 2 + 2)); b = np.stack([H.skull(np.array([0, np.sin(x), np.cos(x)]), -.004) for x in .95 + 1.7 * t]); top = b + unit(b - H.C) * (.022 * np.sin(PI * t) + .004)[:, None]
    for s in (1, -1): p = sheet('skin', np.stack([b + [s * .014, 0, 0], top]), PAL['frill_in'], 'head'); n = np.cross(p.V[p.Q[:, 1]] - p.V[p.Q[:, 0]], p.V[p.Q[:, 2]] - p.V[p.Q[:, 0]]); p.Q = p.Q if np.sum(n[:, 0]) * s > 0 else p.Q[:, ::-1]; out.append(p)
    return out
def lantern(D):
    """An automaton's head: a lamp in a caged housing, the shape the built-in figure has."""
    m = np.eye(4); m[:3, 3] = [0, 1.49, 0]; n = [6, 8, 12, 20][D['tier']]; k = 'head'; T = lambda r, c: tube('metal', m, [(-y, a, a, 0, 0) for y, a in r][::-1], n, PAL[c], k, close=(True, True))
    out = [T([(-.03, .040), (.075, .030)], 'shell_dark'), T([(.070, .050), (.078, .072), (.098, .094), (.112, .088)], 'shell'), T([(.110, .056), (.245, .056)], 'lamp'), T([(.243, .086), (.252, .098), (.272, .096), (.290, .070), (.318, .030)], 'shell')]
    if D['tier']: out.append(T([(.172, .0575), (.174, .061), (.182, .061), (.184, .0575)], 'shell_dark'))
    for i in range(4 if D['tier'] == 0 else 6): a = (i + .5) / (4 if D['tier'] == 0 else 6) * 2 * PI; q = np.eye(4); q[:3, :3] = axis_rot((0, 1, 0), a); q[:3, 3] = m[:3, 3] + [np.sin(a) * .076, .178, np.cos(a) * .076]; out.append(box('metal', q, (.015, .150, .014), PAL['shell'], k))
    return out

COARSE = dict(tier=0, round=10, high=6, front=2, front_high=3, strap=4, skirt=2, panel=6, dot=4, arm_round=5, arm_long=6, plate=4, plate_high=2, sash=2, boot=3, foot=4, foot_round=5, leg=5, cap=10, cap_rows=3, locks=[], lock_steps=4, lock_seg=3, knot=0, beard=6, beard_size=1.2, brow=0, eye=4)
FIRST = dict(jacket=1, longcoat=3, robe=2, tunic=2, apron=1, satchel=3, pack=2, cape=1, collar=1, horns=2, crest=2, crop=1)  # parts of each module the coarse tier keeps, in building order
def coarse(mods):
    out = {k: v[:FIRST.get(k, len(v))] for k, v in mods.items()}; f = [q for q in mods['fins'] if np.abs(q.V[:, 0]).max() > .1]; out['fins'] = f[::2]
    out['legs'] = [q for q in mods['legs'] if np.ptp(q.V[:, 1]) > .30 or (q.material == 'leather' and q.smooth and np.ptp(q.V[:, 2]) > .2)]; out['rolled'] = [q for i, q in enumerate(mods['rolled']) if i % 3 != 1]; return out
def modules(h, H, D):
    base, S = trunk(D); neck = lambda a, y: H.neck(np.asarray(a), np.asarray(y)); hair = {**D, 'tier': D['tier']}; both = lambda f: f('L') + f('R')
    crop = H.hair_crop(PAL, hair)[: 1 if D['tier'] < 3 else 2]; knot = H.hair_swept_knot(PAL, hair)
    for q in crop + knot: q.V = q.V + unit(q.V - H.C) * ([.029, .010, .006, .005][D['tier']] * (.55 + .45 * smooth(-.35, .05, unit(q.V - H.C)[:, 1])))[:, None]  # the scalp stays under the hair, for those who have none
    for q in knot[1:]: q.V = q.V - unit(np.array([0, .36, -1.])) * [.026, .014, .004, 0][D['tier']]  # the bun sinks into the hair, or thinning leaves it hanging behind the head
    legs = P.trousers(h, PAL, D)
    for q in legs: q.V = q.V * np.stack([1 - .16 * smooth(.80, .92, q.V[:, 1])] * 3, -1) ** [1, 0, 1]  # hips drawn in, or the trousers show through every hem and waist seam
    return {'': base + (mittens(D) if D['tier'] < 2 else []), 'jacket': jacket(S, D), 'longcoat': longcoat(S, D), 'robe': robe(S, D), 'tunic': tunic(S, D), 'sleeves': sleeves(D), 'rolled': rolled(h, D), 'legs': legs + both(lambda s: P.boots(s, PAL, D)),
            'apron': apron(S, D), 'scarf': P.scarf(neck, S, PAL, D) if D['tier'] else low_scarf(S, D), 'hood': hood(H, S, D), 'satchel': satchel(S, D), 'pack': pack(S, D), 'cape': cape(D), 'cap': cap(H, D), 'collar': collar(neck, D), 'horns': horns(H, D), 'crest': crest(H, D), 'fins': fins(H, D), 'lantern': lantern(D),
            'crop': crop, 'knot': [p for p in knot if p.material != 'metal'], 'bob': bob(H, D), 'beard': H.beard(PAL, D)[:: -1][: 1 if D['tier'] < 2 else 2], 'face': H.eyes(PAL, D)}
WITH = {'apron': ['', 'legs'], 'legs': ['jacket'], 'satchel': ['', 'legs'], 'cape': ['', 'sleeves'], 'scarf': ['', 'face'], 'collar': ['', 'face'], 'hood': ['', 'face'], '': ['sleeves', 'face', 'jacket'], 'sleeves': [''], 'rolled': ['']}
SKIN_TRIS = [(130, 48), (800, 150), (2300, 460), (4600, 1100)]

def scalp(H, V):
    """Head corners above the hairline take the hair's dye on people who have hair, and stay skin on those who have none."""
    d = unit(V - H.C); a = np.arctan2(d[:, 0], d[:, 2]); return np.where(np.arcsin(np.clip(d[:, 1], -1, 1)) > H.hairline(a) + .03, SCALP, SKIN)
def shape(V, W, kind):
    """How a garment moves towards the lighter and the heavier build."""
    y = V[:, 1]; arm = np.clip(sum((W[k] for k in W if k[:3] in ('arm', 'for')), np.zeros(len(V))), 0, 1); x = V[:, 0] * (1 - arm) + np.sign(V[:, 0]) * .198 * arm; out = np.zeros_like(V); up = smooth(.95, 1.10, y) * (1 - smooth(1.44, 1.52, y)); waist = np.exp(-((y - 1.08) / .10) ** 2); hip = np.exp(-((y - .88) / .12) ** 2)
    if kind == 'soft': out[:, 0] = x * (-.085 * up - .07 * waist + .035 * hip); out[:, 2] = V[:, 2] * (-.05 * up * (1 - arm) - .06 * waist)
    else: out[:, 0] = x * (.050 * up + .10 * waist + .06 * hip); out[:, 2] = V[:, 2] * (.05 * up + .10 * hip) + np.where(V[:, 2] > 0, .035, .004) * waist * (1 - arm)
    return out

def main():
    p = argparse.ArgumentParser(); p.add_argument('--data', required=True); p.add_argument('--out', required=True); p.add_argument('--tiers', default='0,1,2,3'); p.add_argument('--pack', choices=list(worlds.PACKS)); a = p.parse_args(); t0 = time.time(); say = lambda *x: print(f'[{time.time() - t0:5.1f}s]', *x, flush=True)
    os.makedirs(a.out, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); spec = json.load(open(os.path.join(HERE, 'recipes', 'townsfolk.json'))); PAL['skin'] = PAL['skin']; people = {}
    for k, r in spec['people'].items():
        r = {**json.load(open(os.path.join(HERE, 'recipes', r['from'] + '.json'))), **r}; h = Human(a.data, r); H = heads.Head(h, 7); H.HAIRLINE = spec['hairline']; H.beard_on = True; H.age = r.get('age', .5); H.under = 1.0; f = h.F[h.groups['helper-l-eye']]; H.eye_r = np.ptp(h.V[np.unique(f)][:, 0]) / 2; people[k] = (h, H)
    h, H = people['base']; H.marks(); say('three people fitted'); others = [people[k] for k in ('soft', 'broad')]; ix = {n: i for i, n in enumerate(h.joints)}
    skin = lin(0xc48a64); uvs = textures.skin_uv(H); H.beard_on = False; line, H.HAIRLINE = H.HAIRLINE, [(0, 3), (PI, 3)]; base = None if a.pack else textures.skin(H, *uvs, {**{k: lin(int(v, 16)) for k, v in json.load(open(os.path.join(HERE, 'recipes', 'carnivorous.json')))['palette'].items()}, 'skin': skin})['base']; H.beard_on, H.HAIRLINE = True, line; say('face painted')
    faces = np.concatenate([H.head_faces, H.hand_faces]); carrier = B.Carrier(h, faces)
    for t in sorted({0, *map(int, a.tiers.split(','))}):
        D = {**(design.TIERS[t] if t else COARSE), 'raise': .008 if t < 2 else 0}; mods = modules(h, H, D); mods = mods if t else coarse(mods); own = worlds.PACKS[a.pack](sys.modules[__name__], H, trunk(D)[1], D) if a.pack else {}; mods.update(own); [B.outward(q) for v in mods.values() for q in v]; built = {}
        for name, ps in mods.items():
            for q in ps: built.setdefault(name, []).append((q, q.V))
        occ = {}
        def tree(names):
            V, Q, o = [], [], 0
            for n in names:
                for q, _ in built.get(n, []): V.append(repose(q.V, full(q))); Q += (np.asarray(q.Q) + o).tolist(); o += len(q.V)
            hw = {n: h.weights[:, i] for n, i in ix.items()}; V.append(repose(h.V, hw)); Q += (h.F[faces] + o).tolist(); return BVHTree.FromPolygons([Vector(x) for x in np.concatenate(V)], [list(dict.fromkeys(q)) for q in Q])
        rows = {}
        def put(name, V, T, N, C, s, W, soft, broad): rows.setdefault(name, []).append((V, T, N, C, s, *two(W, len(V)), soft, broad))
        for name, ps in built.items():
            if own and name not in own: continue
            if name not in occ: occ[name] = tree([name, *WITH.get(name, ['', 'sleeves'] if name in ('jacket', 'longcoat', 'robe', 'tunic', 'pack') else [])])
            for q, _ in ps:
                W = full(q); V = repose(q.V, W); T = heads.tris(q.Q); T = T[np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-10]; C, s = dye(q.C); onhead = W.get('head', np.zeros(len(V))) > .5
                if q.material == 'eye': s[:] = EYE
                if q.material == 'eye': S = 'L' if V[:, 0].mean() > 0 else 'R'; far = [np.tile(np.array(o[0].eye[S]) - h.eye[S], (len(V), 1)) for o in others]
                elif name == 'beard': g = carrier.at(q.V); far = [g(o[0].V) - g(h.V) for o in others]
                elif name == 'lantern': far = [np.zeros_like(V)] * 2
                else:
                    d = q.V - H.C; far = [np.where(onhead[:, None], np.clip(o[1].skull(d) - H.skull(d), -.02, .02), shape(V, W, k)) for o, k in zip(others, ('soft', 'broad'))]
                N, fn = B.corner_normals(V, T, q.smooth)
                if N is None: V, C, s, W, N, far, T = V[T].reshape(-1, 3), C[T].reshape(-1, 3), s[T].ravel(), {k: w[T].ravel() for k, w in W.items()}, np.repeat(fn, 3, 0), [f[T].reshape(-1, 3) for f in far], np.arange(len(T) * 3).reshape(-1, 3)
                shade = B.ao(V, N, occ[name], rays=[12, 16, 20, 28][t]); fl = {EYE: .6, HAIR: .55, GLOW: 1}.get(int(np.bincount(s).argmax()), .34); put(name, V, T, N, C * (fl + (1 - fl) * shade)[:, None], s, W, *far)
        for fs, uv, count, name in ((H.head_faces, uvs[0], SKIN_TRIS[t][0], 'face'), (H.hand_faces, uvs[1], SKIN_TRIS[t][1], ''))[:0 if own else 1 if t < 2 else 2]:
            ids, inv = np.unique(h.F[fs], return_inverse=True); V = h.V[ids]; keep = np.zeros(len(V)); e, m = H.marks()
            if name: d = np.minimum(np.linalg.norm(V - e, axis=1), np.linalg.norm(V - e * [-1, 1, 1], axis=1)); b = np.minimum(np.linalg.norm(V - e - [.004, .021, 0], axis=1), np.linalg.norm((V - e * [-1, 1, 1] - [-.004, .021, 0]), axis=1)); keep = np.clip(np.exp(-(d / .028) ** 2) + (t > 0) * np.exp(-(b / .020) ** 2) + np.exp(-(np.linalg.norm((V - m) / [1.3, 1, 1], axis=1) / .028) ** 2), 0, 1)
            Q, T, U = B.reduced(V, inv.reshape(-1, 4), uv, count, keep, [.4, .9, 2, 3][t]); N0, _ = B.corner_normals(Q, T); g = carrier.at(Q, N0); w = g(h.weights); W = {n: w[:, i] for n, i in ix.items()}; far = [g(o[0].V) - g(h.V) for o in others]
            uvv = np.zeros((len(Q), 2)); u = U.reshape(-1, 2); inside = (u[:, 0] > .9) & (u[:, 1] > .85); order = np.argsort(~inside, kind='stable'); uvv[T.ravel()[order]] = u[order]; # a corner shared by lip and mouth takes the lip's colour
            px = np.clip((uvv * base.shape[0]).astype(int), 0, base.shape[0] - 1); r = [11, 7, 4, 2][t]; pad = lambda c: np.mean([base[np.clip(px[:, 1] + i, 0, base.shape[0] - 1), np.clip(px[:, 0] + j, 0, base.shape[0] - 1)] for i in (-r, 0, r) for j in (-r, 0, r)], 0); C = pad(0) / skin; C = np.clip(C, .12, 1.6); C = C ** [.40, .45, .85, 1][t]; hid = (uvv[:, 0] > .9) & (uvv[:, 1] > .85); C[hid] = [[.62, .34, .32], [.62, .34, .32], [.42, .16, .15], [.42, .16, .15]][t] if name else 1
            if name: k = np.exp(-((Q[:, 1] - m[1] + .020) / .030) ** 2) * smooth(.014, .030, np.linalg.norm((Q - m) * [.8, 1, 1], axis=1)); C = 1 - (1 - C) * (1 - .75 * k)[:, None]  # painted shade round the mouth reads as stubble on everyone
            V = repose(Q, W); N, _ = B.corner_normals(V, T); occ.setdefault('', tree(['', 'sleeves'])); shade = B.ao(V, N, occ['face' if name else 'sleeves'], rays=[12, 16, 20, 28][t]); put(name, V, T, N, np.clip(C * ([.66, .66, .5, .42][t] + [.34, .34, .5, .58][t] * shade)[:, None], 0, 1), scalp(H, Q) if name else np.full(len(V), SKIN), W, *far)
        blob, table, at = [], [], 0
        def add(x, ty):
            nonlocal at; b = np.ascontiguousarray(x, ty).tobytes(); r = [at, len(b)]; blob.append(b); at += len(b); return r
        for name in own or MODULES:
            L = rows[name]; o, T = 0, []
            for r in L: T.append(r[1] + o); o += len(r[0])
            c = lambda i: np.concatenate([r[i] for r in L]); T = np.concatenate(T); table.append(dict(module=MODULES.index(name), name=name or 'body', triangles=len(T), POSITION=add(c(0), 'f4'), NORMAL=add(c(2), 'f4'), COLOR=add(np.clip(c(3), 0, 1), 'f4'), SLOT=add(c(4), 'u1'), JOINTS=add(c(5), 'u1'), WEIGHT=add(c(6), 'f4'), SOFT=add(c(7), 'f4'), BROAD=add(c(8), 'f4'), indices=add(T, 'u4')))
        w = bind_pose()
        for S, s in (('L', 1), ('R', -1)): w['arm' + S][:3, :3] = axis_rot((0, 0, 1), s * REST_ARM); w['fore' + S] = w['arm' + S] @ np.block([[np.eye(3), np.array([[0], [-.29], [0]])], [np.zeros((1, 3)), 1]])
        bones = [dict(name=b, parent=JOINTS[b][0], matrix=(np.linalg.inv(w[JOINTS[b][0]]) @ w[b] if JOINTS[b][0] else w[b]).T.ravel().tolist(), world=w[b].T.ravel().tolist()) for b in NAMES]
        n = os.path.join(a.out, f'folk-{a.pack}-{TIER[t]}' if own else 'townsfolk-' + TIER[t]); open(n + '.bin', 'wb').write(b''.join(blob)); json.dump(dict(tier=t, bones=bones, modules=table, mouth=H.mouth.tolist(), eye=h.eye['L'].tolist()), open(n + '.json', 'w')); say(TIER[t], sum(r['triangles'] for r in table), 'triangles', {r['name']: r['triangles'] for r in table})
if __name__ == '__main__': main()
