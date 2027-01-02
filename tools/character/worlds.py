"""Clothes cut for one world. Each world swaps a few modules of the townsfolk kit for its own garments.

  python tools/character/townsfolk.py --data MPFB/data --out WORK --pack kharuun

A pack holds only the swapped modules, under the same module numbers and
triangle shares as the ones they replace; js/crowd-figure.js puts them in their
place on that world. So a street costs what it costs on Veyra, whatever is worn.
Rules the kit already keeps, and these must too: nothing reaches below the elbow
at the sides (y 1.10) or it cuts the forearm; skirts follow the legs through
hem_weights; everything on the head goes through H.skull and H._out.
"""
import numpy as np
import parts as P
from human import axis_rot, unit
from parts import PI, dome, sheet, smooth, strap

OVER = lambda D: [.066, .038, .032, .030][D['tier']]  # what a hat needs to clear the hair under it
def rim(D): n = D['round']; return np.arange(n) / n * 2 * PI
def mantle(K, D, hem, wide=0, folds=8, fold=.010, stiff=0, key='cape'):
    """A cape whose hem height changes round the body: hem(th), th 0 in front and PI behind."""
    T = P.Coat(1, [(.70, .290, .232, -.018), (.95, .300, .212, -.012), (1.13, .306, .192, -.004), (1.24, .301, .184, -.006), (1.34, .294, .170, -.008), (1.41, .256, .146, -.010), (1.450, .200, .118, -.010), (1.49, .096, .084, -.006)], .92)
    th = rim(D)[None]; u = np.linspace(0, 1, D['skirt'] + 4)[:, None]; low = hem(np.where(th > PI, th - 2 * PI, th)); y = low + (1.49 - low) * u; k = 1 - u; Q = T(th, y, .010 * (D['tier'] == 0) + wide * k + fold * (D['tier'] > 0) * k * np.cos(th * folds))
    if stiff: Q[..., 1] += stiff * smooth(.16, .30, np.abs(Q[..., 0])) * smooth(1.30, 1.42, y)
    X, Y = Q[..., 0].ravel(), Q[..., 1].ravel(); a = .62 * smooth(.12, .24, np.abs(X)) * smooth(1.46, 1.30, Y); h = (1 - a) * smooth(1.08, .92, Y)
    return [sheet('cloth', Q, K.PAL[key], {'torso': 1 - a - h, 'hips': h, 'armL': a * (X > 0), 'armR': a * (X <= 0)}, closed=True), dome('metal', T(.0, 1.475, .004), (0, .2, 1), .016, .008, K.PAL['metal'], 'torso', D['dot'])]
def hat(K, H, D, crown, brim, drop):
    """A brimmed hat: crown height over the skull, brim(a) its width, drop(a) how far the edge hangs."""
    n = D['cap']; a = np.arange(n) / n * 2 * PI; t = np.linspace(0, 1, 5 if D['tier'] else 4)[:, None]; e = .34 + .04 * np.cos(a); d = K.dirs(a[None] + 0 * t, e + (1.5 - e) * t); Q = H.skull(d, OVER(D) + crown * np.sin(PI / 2 * t) ** 1.4)
    p = sheet('cloth', Q, K.PAL['cap'], 'head', closed=True); H._out(p); i = H.skull(K.dirs(a, e), OVER(D) - .010); out = np.stack([np.sin(a), 0 * a, np.cos(a)], -1); w = np.linspace(0, 1, 3 if D['tier'] else 2)[:, None, None]; f = np.where(a > PI, 2 * PI - a, a)
    R = i[None] + out[None] * (brim(f)[None, :, None] * w) - np.array([0, 1, 0]) * (drop(f)[None, :, None] * w ** 1.6); up = sheet('cloth', R, K.PAL['cap'] * .9, 'head', closed=True)
    m = np.cross(up.V[up.Q[:, 1]] - up.V[up.Q[:, 0]], up.V[up.Q[:, 2]] - up.V[up.Q[:, 0]]); up.Q = up.Q if m[:, 1].sum() > 0 else up.Q[:, ::-1]
    band = H.skull(K.dirs(a[None] + 0 * t[:2], e[None] + np.array([[.02], [.16]])), OVER(D) + .010 + crown * .30); b = sheet('cloth', band, K.PAL['trim'], 'head', closed=True); H._out(b); return [p, up, b]
def toque(K, H, D, high, flare):
    """A brimless court or civic hat: straight wall, flat top."""
    n = D['cap']; a = np.arange(n) / n * 2 * PI; base = H.skull(K.dirs(a, .33 + .05 * np.cos(a)), OVER(D)); c = base.mean(0) * [0, 0, 1]; out = (base - c) * [1, 0, 1]; top = max(base[:, 1].max() + high, H.C[1] + .135); r = lambda k, y: np.stack([c[0] + out[:, 0] * k, base[:, 1] * (1 - y) + top * y, c[2] + out[:, 2] * k], -1)
    p = sheet('cloth', np.stack([r(1, 0), r(1 + flare * .5, .5), r(1 + flare, .94), r(.94 + flare, 1), r(.06, 1.0)]), K.PAL['cap'], 'head', closed=True); H._out(p); b = sheet('cloth', np.stack([r(1.03, .02), r(1.03 + flare * .22, .24)]), K.PAL['trim'], 'head', closed=True); H._out(b); return [p, b]

def wrap(K, H, S, D):
    """Kharuun: a head cloth wound in rings, its end falling over one shoulder and the nape covered against the sun."""
    n = D['cap']; a = np.arange(n) / n * 2 * PI; m = [5, 8, 13, 20][D['tier']]; t = np.linspace(0, 1, m)[:, None]; e = .26 + .10 * np.cos(a); wind = np.abs(np.sin((t * 3.2 + a[None] / (2 * PI) * .5) * PI)) * (D['tier'] > 0)
    d = K.dirs(a[None] + 0 * t, e + (1.5 - e) * t); p = sheet('cloth', H.skull(d, .024 + .022 * np.sin(PI * np.clip(t * .8 + .12, 0, 1)) + .013 * wind), K.PAL['hood'], 'head', closed=True); H._out(p)
    b = np.linspace(.98, 2 * PI - .98, D['round'] // 2 + 2)[None]; g = np.linspace(0, 1, 4)[:, None]; q = H.skull(K.dirs(b + 0 * g, .30 - 1.05 * g), .028 + .016 * g); q[-1, :, 1] = np.maximum(q[-1, :, 1], 1.47); flap = sheet('cloth', q, K.PAL['hood'] * .92, 'head'); H._out(flap)
    y = np.linspace(1.385, 1.545, 4)[:, None]; T = P.Coat(1, [(1.385, .205, .134, -.008), (1.43, .176, .124, -.006), (1.48, .122, .108, .000), (1.545, .094, .104, .008)], .95); C = T(rim(D)[None], y, .007 * (D['tier'] > 0) * np.cos(rim(D) * 5 + y * 60)); neck = sheet('cloth', C, K.PAL['hood'] * .86, P.body_weights(C), closed=True)
    return [p, neck, flap, strap('cloth', S, [(.62, 1.46), (.50, 1.28), (.42, 1.10)], .085, K.PAL['trim'], P.body_weights, thick=.010, steps=D['strap'], across=2, lift=.030)]
def kharuun(K, H, S, D):
    hem = lambda th: 1.14 - .36 * smooth(1.75, 2.75, np.abs(th)) - .05 * np.sin(th) * smooth(1.75, 2.75, np.abs(th))  # long behind, short at the arms
    coat, T = K.skirt(S, D, .44, .070, depth=.72, folds=5, fold=.016); y = np.linspace(.46, 1.0, D['skirt'] + 1)[:, None]; over = np.linspace(-.25, 1.15, D['front'] + 2)[None]; w = T(over, y + .10 * (over - .2) * (1 - (y - .46) / .54), .022)  # the front laps over to one side
    lap = sheet('cloth', w, K.PAL['seam'], K.hem_weights(w, over, .95, .72)); sash = [strap('cloth', S, [(a, z) for a in np.linspace(-PI, PI, 9)], .050, K.PAL['sash'], P.body_weights, thick=.007, steps=D['round'] + 1, across=2, lift=.006) for z in (1.005, 1.050)[:1 + (D['tier'] > 0)]]
    return {'hood': wrap(K, H, S, D), 'cap': hat(K, H, D, .040, lambda a: .125 + 0 * a, lambda a: .020 + .016 * np.sin(a) ** 2), 'cape': mantle(K, D, hem, .012, 7, .014), 'tunic': [*coat, lap, *sash, strap('cloth', S, [(.55, 1.45), (.10, 1.22), (-.45, 1.04)], .060, K.PAL['seam'], P.body_weights, thick=.006, steps=D['strap'], across=2, lift=.003)]}

def elyndra(K, H, S, D):
    coat, T = K.skirt(S, D, .50, .058, depth=.72, folds=4, fold=.006); flap = mantle(K, D, lambda th: 1.285 + 0 * th, -.030, 4, .003, key='seam')[0]; flap.V = flap.V * [.975, 1, 1.0] + [0, -.004, .006]; y = np.linspace(.52, .99, D['skirt'] + 1); c = T(np.full(len(y), .10), y, .014); e = np.stack([c - [.026, 0, 0], c + [.026, 0, 0]], 1)
    seam = sheet('cloth', e, K.PAL['trim'], K.hem_weights(e, np.array([[-.1, .1]]), .95, .72)); front = strap('cloth', S, [(.10, .98), (.10, 1.14), (.10, 1.31)], .052, K.PAL['trim'], P.body_weights, thick=.006, steps=D['strap'], across=2, lift=.004); oil = [*coat, flap, front, seam]
    for i in range(3 if D['tier'] else 0): z = 1.02 + i * .095; oil.append(dome('metal', S(.10, z, .013), S.normal(.10, z), .010, .006, K.PAL['button'], {'torso': np.ones(3 * D['dot'] + 1)}, D['dot']))
    rain = K.hood(H, S, D); v = rain[0].V; q = unit(v - H.C); rain[0].V = v + np.array([0, .035, -.085]) * np.exp(-(np.arccos(np.clip(q @ unit(np.array([0, .62, -1])), -1, 1)) / .55) ** 2)[:, None] + np.array([0, -.004, .030]) * (smooth(.45, .80, q[:, 2]) * smooth(.1, .5, q[:, 1]))[:, None]  # a peak to shed rain, a brow to keep it off
    return {'longcoat': oil, 'hood': rain, 'cap': hat(K, H, D, .022, lambda a: .042 + .085 * smooth(.9, 2.6, a), lambda a: .012 + .062 * smooth(.9, 2.6, a)), 'cape': mantle(K, D, lambda th: 1.15 - .25 * np.clip(np.abs(np.abs(th) - PI / 2) / (PI / 2), 0, 1) ** 2.2, .006, 12, .006)}

def chandra(K, H, S, D):
    gown, _ = K.skirt(S, D, .075, .045, folds=max(6, D['round'] // 3), fold=.013); gown += [strap('cloth', S, [(1.0, 1.455), (.42, 1.33), (-.18, 1.17), (-.95, 1.03), (-1.7, 1.01)], .135, K.PAL['sash'], P.body_weights, thick=.010, steps=D['strap'] + 2, across=3, lift=.007), strap('cloth', S, [(1.0, 1.455), (1.9, 1.40), (2.9, 1.24), (3.9, 1.08), (4.58, 1.01)], .135, K.PAL['sash'], P.body_weights, thick=.010, steps=D['strap'] + 2, across=3, lift=.007)]
    q = np.array([.862, .868, .955, 1.0])[:, None]; Q = S(rim(D)[None], q, np.array([.004, .016, .013, .005] if D['tier'] else [.018, .020, .016, .012])[:, None]); tabard = [sheet('cloth', Q, K.PAL['seam'], P.body_weights(Q), closed=True)]; y = np.linspace(.42, 1.44, D['front_high'] + 4)[:, None]; T = P.Coat(1, [(.40, .204, .196, .004), (.80, .196, .166, .006), *[t for t in P.COAT if t[0] > .9]], .86)
    for face in (0, PI):  # one panel before and one behind, open at the sides
        half = .60 + .10 * smooth(1.0, .5, y); u = np.linspace(-1, 1, D['front'] + 3)[None]; tone = np.where(np.abs(u) > .84, 1, 0)[..., None]; Q = T(face + u * half, y, .017 if D['tier'] else .028); X, Y = Q[..., 0].ravel(), Q[..., 1].ravel(); k = .62 * smooth(.95, .55, Y); left = smooth(-.10, .10, X); w = {j: b * (1 - k) for j, b in P.body_weights(Q).items()}
        tabard.append(sheet('cloth', Q, K.PAL['apron'], {**w, 'legL': k * left, 'legR': k * (1 - left)})); y2 = np.array([.42, .50])[:, None]; B = T(face + u * (.60 + .10 * smooth(1.0, .5, y2)), y2, .023 if D['tier'] else .034); kb = .62 * smooth(.95, .55, B[..., 1].ravel()); lb = smooth(-.10, .10, B[..., 0].ravel()); tabard.append(sheet('cloth', B, K.PAL['cuff'], {'hips': 1 - kb, 'legL': kb * lb, 'legR': kb * (1 - lb)}))
    tabard.append(strap('leather', S, [(a, 1.03) for a in np.linspace(-PI, PI, 9)], .034, K.PAL['belt'], P.body_weights, thick=.007, steps=D['round'] + 1, across=2, lift=.021 if D['tier'] else .032))
    return {'robe': gown, 'longcoat': tabard, 'cap': toque(K, H, D, .055, .06), 'cape': mantle(K, D, lambda th: 1.13 - .20 * np.exp(-((np.abs(th) - .15) / .42) ** 2) - .12 * smooth(2.0, 3.0, np.abs(th)), .026, max(7, D['round'] // 3), .009)}

def habes(K, H, S, D):
    th = rim(D)[None]; bell, T = K.skirt(S, D, .075, .135, folds=8, fold=.016); tiers = []
    for lo, hi, off in ((.42, .70, .020), (.70, .965, .018)):  # two flounces over the full skirt, each standing off the one below
        y = np.linspace(lo, hi, 3)[:, None]; k = (hi - y) / (hi - lo); Q = T(th, y, .016 + off * k + .010 * (D['tier'] > 0) * k * np.cos(th * 12)); tiers.append(sheet('cloth', Q, K.PAL['seam'] if lo < .6 else K.PAL['cuff'], K.hem_weights(Q, th, .95, .6), closed=True))
    sash = strap('cloth', S, [(a, 1.055) for a in np.linspace(-PI, PI, 9)], .115, K.PAL['sash'], P.body_weights, thick=.010, steps=D['round'] + 1, across=2, lift=.006); stole = [strap('cloth', S, [(s * .20, 1.10), (s * .26, 1.27), (s * .52, 1.445)], .052, K.PAL['trim'], P.body_weights, thick=.005, steps=D['strap'], across=2, lift=.018) for s in (1, -1)]
    a = np.linspace(.66, 2 * PI - .66, D['round'] // 2 + 2); back = .5 - .5 * np.cos(a); neck = H.neck(a, np.full(len(a), 1.47)) * [1, 0, 1]; o = np.stack([np.sin(a), 0 * a, np.cos(a)], -1); pleat = 1 + .06 * (D['tier'] > 0) * np.cos(np.arange(len(a)) * PI); w = {'torso': .85, 'head': .15}
    fan = np.stack([neck + o * r * (pleat[:, None] if i > 1 else 1) + np.array([0, 1, 0]) * (1.455 + h * (.45 + .55 * back))[:, None] for i, (r, h) in enumerate(((.044, 0), (.050, .055), (.078, .125), (.112, .185)))]); full = {j: np.full(fan.shape[0] * fan.shape[1], v) for j, v in w.items()}; edge = np.stack([fan[-1] - o * .004 - [0, .010, 0], fan[-1] + o * .004 + [0, .008, 0]]); ew = {j: np.full(edge.shape[0] * edge.shape[1], v) for j, v in w.items()}
    return {'robe': [*bell, *tiers, sash, *stole], 'collar': [sheet('cloth', fan, K.PAL['cuff'], full), sheet('cloth', edge, K.PAL['trim'], ew), K.collar(lambda q, y: H.neck(np.asarray(q), np.asarray(y)), D)[1]], 'cap': toque(K, H, D, .125, .20), 'cape': mantle(K, D, lambda q: 1.275 - .05 * np.cos(q * 2), .030, 6, .004, stiff=.030)}

PACKS = {'kharuun': kharuun, 'elyndra': elyndra, 'chandra': chandra, 'habes': habes}
