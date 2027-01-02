"""Material maps, painted from geometry rather than photographs, so every texel is original.

Skin maps are painted in 3-D (position and normal are rasterised into the atlas),
which keeps detail free of UV stretching. Cloth, leather, hair and metal use small
tiling maps. Tangent space follows glTF: green points towards the top of the image.
"""
import numpy as np
from head import fbm, noise3, smooth, tris, unit
from parts import PI, interp

def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def bytes_(x): return np.clip(np.round(x * 255), 0, 255).astype(np.uint8)

# ---- atlas: the head unrolled round the neck, front widened; hands; one plain corner
HEAD_V, TOP, BOTTOM = .80, 1.765, 1.462
def head_uv(P, C):
    a = np.arctan2(P[..., 0], P[..., 2] - C[2] + .012); m = np.abs(a); g = np.where(m < 1.45, .74 * m / 1.45, .74 + .26 * (m - 1.45) / (PI - 1.45)); return np.stack([.5 + .49 * np.sign(a) * g, (TOP - P[..., 1]) / (TOP - BOTTOM) * HEAD_V], -1), a
def skin_uv(H):
    """Per-corner UVs for head then hand faces, and which faces are hidden inside the mouth, nose or lids."""
    h = H.h; F = h.F[H.head_faces]; P = h.V[F]; uv, a = head_uv(P, H.C); mid = np.arctan2(P.mean(1)[:, 0], P.mean(1)[:, 2] - H.C[2] + .012)[:, None]
    wrap = np.abs(a - mid) > PI; uv[..., 0] = np.where(wrap, uv[..., 0] + np.sign(mid) * .98, uv[..., 0])  # the back seam, under the hair
    inner = np.zeros(len(F), bool)
    for i, c in enumerate(P.mean(1)):
        d = np.array([c[0], 0, c[2] - H.C[2] + .012]); r = np.linalg.norm(d); hit = H.ray(c + d / r * .25, -d / r); inner[i] = hit is not None and .25 - hit[2] > .0075
    plain = np.array([.95, .92]); uv[inner] = plain
    G = h.vt[h.FT[H.hand_faces]]; w = np.stack([(G[..., 0] - .355) / .42 * .86 + .01, .985 - (G[..., 1] - .005) / .205 * .165], -1); return uv, w, inner

def raster(uv, tri, attrs, size):
    """Paint per-corner attributes into an atlas; where surfaces overlap the outermost (last sorted) wins."""
    out = np.zeros((size, size, attrs.shape[-1])); hit = np.zeros((size, size), bool); U = uv * size - .5
    for t in tri:
        p = U[t]; lo = np.maximum(np.floor(p.min(0)).astype(int), 0); hi = np.minimum(np.ceil(p.max(0)).astype(int) + 1, size)
        if (hi <= lo).any(): continue
        x, y = np.meshgrid(np.arange(lo[0], hi[0]), np.arange(lo[1], hi[1])); a, b, c = p; det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(det) < 1e-9: continue
        v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / det; w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / det; u = 1 - v - w; k = (u >= -.02) & (v >= -.02) & (w >= -.02)
        if k.any(): q = np.stack([u, v, w], -1)[k]; out[y[k], x[k]] = q @ attrs[t]; hit[y[k], x[k]] = True
    return out, hit
def dilate(img, hit, n):
    img, hit = img.copy(), hit.copy()
    for _ in range(n):
        s = np.zeros_like(img); c = np.zeros(hit.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): m = np.roll(hit, (dy, dx), (0, 1)); s += np.roll(img, (dy, dx), (0, 1)) * m[..., None]; c += m
        new = ~hit & (c > 0); img[new] = s[new] / c[new][:, None]; hit |= new
    return img
def shrink(x, size):
    k = x.shape[0] // size; return x.reshape(size, k, size, k, -1).mean((1, 3))

def skin(H, uv_head, uv_hand, inner, pal, size=1024):
    h = H.h; Fh, Fg = h.F[H.head_faces], h.F[H.hand_faces]; F = np.concatenate([Fh, Fg]); uv = np.concatenate([uv_head, uv_hand]).reshape(-1, 2)
    n = np.zeros_like(h.V); f = h.F[h.groups['body']]; fn = np.cross(h.V[f[:, 2]] - h.V[f[:, 0]], h.V[f[:, 3]] - h.V[f[:, 1]]); [np.add.at(n, f[:, j], fn) for j in range(4)]; n = unit(n)
    T = lambda k: np.linalg.norm(h.target(k), axis=1); lip = T('mouth/mouth-upperlip-volume-incr') + T('mouth/mouth-lowerlip-volume-incr'); lip = np.clip(lip / np.percentile(lip[lip > 1e-6], 85), 0, 1)
    ear = np.clip(np.maximum(T('ears/l-ear-scale-incr'), T('ears/r-ear-scale-incr')) * 12, 0, 1); att = np.column_stack([h.V, n, lip, ear])[F].reshape(-1, 8)
    q = np.arange(len(uv)).reshape(-1, 4); keep = np.concatenate([~inner, np.ones(len(Fg), bool)]); rad = np.concatenate([np.linalg.norm(h.V[Fh].mean(1)[:, [0, 2]] - [0, H.C[2]], axis=1), np.zeros(len(Fg))]); order = np.argsort(rad); order = order[keep[order]]
    A, hit = raster(uv, tris(q[order]), att, size); A = dilate(A, hit, 10); P, N, lip, ear = A[..., :3], unit(A[..., 3:6]), A[..., 6], A[..., 7]; hand = (np.arange(size) / size > .81)[:, None] * np.ones(size); face = 1 - hand
    x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; e, m = H.marks(); g = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2) * (z > .02) * face
    base = pal['skin'][None, None] * np.ones((size, size, 1)); mot = fbm(P, 90, 1); fine = fbm(P, 520, 4, 2)
    def tint(mask, rgb): nonlocal base; base = base * (1 + mask[..., None] * (np.array(rgb) - 1))
    tint(np.clip(.5 + .5 * mot, 0, 1), [1.05, .93, .90]); tint(np.clip(fine, 0, 1) * .5, [.90, .84, .80])
    tint(np.clip(g(.042, m[1] + .040, .022, .020) * (.7 + .5 * mot) + g(0, m[1] + .034, .014, .012) * .9 + ear * .55 + hand * .30 * np.clip(fbm(P, 140, 8) + .2, 0, 1), 0, 1), [1.02, .72, .66])
    tint(g(e[0], e[1] - .013, .017, .0075) * (.35 + .40 * H.age) + g(e[0], e[1] + .008, .018, .007) * .5, [.80, .64, .66]); tint(g(.022, m[1] + .028, .008, .016) * .35, [.84, .70, .66])
    spots = smooth(.52, .62, fbm(P, 210, 31, 1)) * smooth(-.2, .4, fbm(P, 30, 12)); tint(spots * .55 * H.age * np.maximum(smooth(1.66, 1.70, y), hand), [.70, .58, .50])
    if getattr(H, 'freckles', 0): tint(smooth(.30, .55, fbm(P, 330, 71, 1)) * np.maximum(g(.030, e[1] - .020, .026, .014), g(0, e[1] - .012, .022, .014)) * H.freckles, [.72, .55, .42])
    lips = lip * face * (np.abs(y - m[1]) < .022); tint(np.clip(lips, 0, 1) * .85, [.80, .52, .52]); seam = np.exp(-((y - m[1] - .0012) / .0014) ** 2) * (x < .027) * lips; tint(seam, [.45, .30, .30])
    # lids and lash line hug the eyeball
    d = np.minimum(np.linalg.norm(P - e, axis=-1), np.linalg.norm(P - e * [-1, 1, 1], axis=-1)); r = getattr(H, 'eye_r', .0155); tint((1 - smooth(r + .0005, r + .0032, d)) * face * (z > .05), [.34, .24, .22])
    # stubble under beard, brows and hairline, so hair fades into skin
    a = np.arctan2(P[..., 0], P[..., 2] - H.C[2]); el = np.arcsin(np.clip((y - H.C[1]) / np.maximum(np.linalg.norm(P - H.C, axis=-1), 1e-3), -1, 1)); hl = H.hairline(a); scalp = smooth(-.09, .05, el - hl) * face * (1 - ear)
    grain = np.clip(.75 + .55 * fbm(P * [1, .5, 1], 900, 41, 2), 0, 1); beard = H.beard_mask(P, N) * face * (1 - ear) * (1 - lips); u = (x - (e[0] - .0175)) / .040; brow = np.exp(-((y - (e[1] + .0185 + .0065 * np.sin(np.clip(u, 0, 1) * 2.2) - .004 * u)) / .0042) ** 4) * (u > -.05) * (u < 1.05) * (z > .02) * face
    cover = np.clip(np.maximum.reduce([scalp * .92, smooth(.03, .55, beard) * .88, brow * .95]) * grain, 0, 1)[..., None]; base = base * (1 - cover) + pal['hair'] * H.under * cover
    # relief in metres
    H_ = .00010 * fbm(P, 1500, 51, 1) + .00016 * fbm(P, 620, 52, 2); top = smooth(e[1] + .026, e[1] + .036, y) * (1 - scalp) * (z > .03) * face
    H_ -= .00042 * H.age * top * (1 - smooth(.045, .062, x)) * np.clip(np.sin((y + .0022 * noise3(P * [1, 0, 0], 40, 5) - .02 * x * x * 10) * 2 * PI / .0088), 0, 1) ** 4
    H_ -= .00045 * H.age * face * (z > .05) * sum(np.exp(-((x - .0062 - .0015 * k) / .0011) ** 2) for k in (0,)) * np.exp(-((y - e[1] - .016) / .010) ** 2)
    ox, oy = x - (e[0] + .021), y - (e[1] - .001); ang = np.arctan2(oy, ox); rr = np.hypot(ox, oy); H_ -= .00034 * H.age * face * np.exp(-((rr - .012) / .009) ** 2) * (np.abs(ang) < 1.0) * np.clip(np.cos(ang * 9), 0, 1) ** 4
    ax = (x - e[0]) / .020; H_ -= .00036 * face * (z > .05) * (np.abs(ax) < 1) * (1 - ax ** 2) * (np.exp(-((y - (e[1] - .0175 + .006 * ax ** 2)) / .0012) ** 2) + .6 * np.exp(-((y - (e[1] - .0125 + .004 * ax ** 2)) / .0009) ** 2)); H_ += .0004 * cover[..., 0] * fbm(P * [1, .3, 1], 1100, 61, 1) - .0003 * lips * np.clip(np.sin(x * 2 * PI / .0022), 0, 1) ** 2
    dP = lambda ax_: np.maximum(np.linalg.norm(np.gradient(P, axis=ax_), axis=-1), 1.5e-4); nx, ny = -np.gradient(H_, axis=1) / dP(1), np.gradient(H_, axis=0) / dP(0); nrm = unit(np.stack([np.clip(nx, -.8, .8), np.clip(ny, -.8, .8), np.ones_like(nx)], -1))
    rough = .54 - .10 * g(0, m[1] + .045, .02, .05) - .07 * top - .12 * lips + .16 * cover[..., 0] + .05 * fine + .04 * hand
    plain = np.zeros((size, size), bool); plain[int(size * .85):, int(size * .90):] = True; base[plain] = 1; nrm[plain] = [0, 0, 1]; rough[plain] = .55
    return dict(base=base, normal=nrm, orm=np.stack([np.ones_like(rough), np.clip(rough, .2, .95), 0 * rough], -1))

# ---- tiling maps (UV in metres times the repeat given in FINISH)
def periodic(size, freq, seed):
    rng = np.random.default_rng(seed); f = np.fft.fftfreq(size) * size; k = np.hypot(*np.meshgrid(f, f)); s = np.fft.ifft2(np.fft.fft2(rng.standard_normal((size, size))) * np.exp(-((k - freq) / (freq * .45)) ** 2)).real; return s / s.std()
def relief(h, strength): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2; return unit(np.stack([-gx * strength, gy * strength, np.ones_like(h)], -1))
def tiles(size=512):
    v, u = np.mgrid[0:size, 0:size] / size; n = 20; warp = np.abs(np.sin(PI * n * u)); weft = np.abs(np.sin(PI * n * v)); over = ((np.floor(u * n) + np.floor(v * n)) % 4) < 2
    cloth = np.where(over, .5 + .5 * warp, .28 + .45 * weft) + .10 * periodic(size, 60, 1) + .12 * periodic(size, 6, 2)
    cell = periodic(size, 26, 3); leather = -np.exp(-(cell / .22) ** 2) * .9 + .16 * periodic(size, 90, 4) + .25 * periodic(size, 5, 5)
    strand = lambda s, f: np.repeat(np.fft.ifft(np.fft.fft(np.random.default_rng(s).standard_normal(size)) * np.exp(-((np.abs(np.fft.fftfreq(size) * size) - f) / (f * .5)) ** 2)).real[None], size, 0); a, b = strand(6, 26), strand(7, 70); hair = a / a.std() * .8 + b / b.std() * .4 + .25 * periodic(size, 4, 8) * a / a.std()
    wear = periodic(size, 7, 9) * .6 + periodic(size, 40, 10) * .4; metal = np.stack([np.ones_like(u), np.clip(.36 + .075 * wear + .05 * np.abs(periodic(size, 120, 11)), .15, .8), np.clip(1 - .22 * smooth(1.0, 2.0, wear), 0, 1)], -1)
    k = size / 512; return dict(cloth=relief(cloth, 2.2 * k), leather=relief(leather, 1.6 * k), hair=relief(hair, 1.1 * k), metal=metal)
