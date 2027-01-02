# Original hard-surface models for the game, built in Blender 4.2 LTS and written
# as triangle lists for tools/build-craft-assets.mjs. Coordinates are the game's:
# metres, +Y up, +Z forward, standing on y = 0.
#   blender -b --factory-startup -P tools/blender/craft.py -- MODEL out.json
#
# Every part has a level: 0 is in all three tiers, 1 from medium, 2 high only.
# Level 0 parts must reach every extreme of the model, so the tiers share a box.
# Edge chamfers come with the tier too: one cut on the large ones at low, one on
# all of them at medium, two at high.
import bpy, bmesh, json, math, os, sys
from mathutils import Matrix, Vector

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from worlds import MODELS as WORLD_MODELS
from kharuun import MODELS as KHARUUN_MODELS

MATTE, METAL, GLOW = 0, 1, 2

def linear(hexa):
    return [round(((c / 255) / 12.92) if c / 255 <= .04045 else (((c / 255) + .055) / 1.055) ** 2.4, 4)
            for c in ((hexa >> 16) & 255, (hexa >> 8) & 255, hexa & 255)]

class Model:
    def __init__(self, tier):
        self.tier, self.faces = tier, []

    def wants(self, level):
        return level <= self.tier

    def emit(self, bm, colour, slot, bevel=0):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        cuts = self.tier or (1 if bevel >= .05 else 0)
        if bevel and cuts:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=cuts, affect='EDGES', clamp_overlap=True, profile=.5)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        c = linear(colour)
        for f in bm.faces:
            if f.calc_area() > 1e-7:
                self.faces.append([[round(v, 5) for loop in f.loops for v in loop.vert.co], c * 3, slot])
        bm.free()

    def box(self, at, size, colour, slot=MATTE, level=0, bevel=0, turn=(0, 0, 0)):
        if not self.wants(level):
            return
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        rot = Matrix.Rotation(turn[2], 3, 'Z') @ Matrix.Rotation(turn[1], 3, 'Y') @ Matrix.Rotation(turn[0], 3, 'X')
        for v in bm.verts:
            v.co = rot @ Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])) + Vector(at)
        self.emit(bm, colour, slot, bevel)

    def tube(self, at, radius, length, axis, colour, slot=MATTE, level=0, end=None, seg=(8, 12, 18), bevel=0):
        if not self.wants(level):
            return
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg[self.tier], radius1=radius, radius2=radius if end is None else end, depth=length)
        rot = {'x': Matrix.Rotation(math.pi / 2, 3, 'Y'), 'y': Matrix.Rotation(-math.pi / 2, 3, 'X'), 'z': Matrix.Identity(3)}[axis]
        for v in bm.verts:
            v.co = rot @ v.co + Vector(at)
        self.emit(bm, colour, slot, bevel)

    # Sections along z: (z, half width, bottom, top, corner cut). Octagon skins.
    def hull(self, sections, colour, slot=MATTE, level=0, bevel=0, x=0):
        if not self.wants(level):
            return
        bm = bmesh.new()
        rings = []
        for z, w, lo, hi, cut in sections:
            c = min(cut, w * .9, (hi - lo) * .45)
            ring = [(-w + c, lo), (w - c, lo), (w, lo + c), (w, hi - c), (w - c, hi), (-w + c, hi), (-w, hi - c), (-w, lo + c)]
            rings.append([bm.verts.new((px + x, py, z)) for px, py in ring])
        for a, b in zip(rings, rings[1:]):
            for i in range(8):
                bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i]))
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
        self.emit(bm, colour, slot, bevel)

HULL, TRIM, DARK, STEEL, RUBBER = 0xb47a45, 0x7d3f2b, 0x2c2a2a, 0x6e747a, 0x17181a
CREAM, TEAL, CANVAS, LAMP, ENGINE, PANE = 0xcbb894, 0x2f6b66, 0x6f6a4c, 0xffd9a0, 0x5fd8ff, 0x335a68

def supply_skiff(m):
    # A landed four-tonne courier: faceted fuselage, two drive pods, three skids.
    m.hull([(-4.2, .9, 1.25, 2.55, .3), (-3.2, 1.35, 1.0, 2.9, .45), (.4, 1.45, .95, 3.0, .5),
            (2.4, 1.1, 1.05, 2.6, .4), (4.3, .35, 1.35, 1.85, .15)], HULL, bevel=.07)
    m.hull([(.9, .78, 2.75, 3.2, .3), (2.0, .7, 2.6, 3.28, .3), (3.3, .42, 2.0, 2.5, .18)], PANE, GLOW, bevel=.03)
    m.hull([(-3.3, .62, 2.85, 3.25, .2), (-.2, .62, 2.95, 3.3, .2)], TRIM, bevel=.05)
    for s in (-1, 1):
        x = s * 2.45
        m.hull([(-4.0, .52, 1.25, 2.3, .28), (-1.4, .66, 1.15, 2.45, .34), (.9, .5, 1.3, 2.25, .26)], TRIM, bevel=.05, x=x)
        m.box((s * 1.65, 1.8, -1.9), (.9, .26, 1.5), STEEL, METAL, bevel=.04)
        m.tube((x, 1.8, -4.17), .4, .42, 'z', DARK, METAL, end=.3)
        m.tube((x, 1.8, -4.34), .24, .1, 'z', ENGINE, GLOW)
        m.tube((x, 1.8, .95), .36, .12, 'z', DARK, METAL, level=1)
        m.tube((x, 1.8, 1.02), .24, .06, 'z', ENGINE, GLOW, level=2)
        for k in range(5):
            m.box((x, 2.46, -3.1 + k * .42), (.62, .05, .2), DARK, METAL, level=2)
        # Skid: strut, knee brace and pad.
        m.box((s * 1.45, .62, -2.2), (.18, 1.05, .22), STEEL, METAL, turn=(0, 0, s * .32))
        m.box((s * 1.66, .06, -2.2), (.55, .12, 1.3), DARK, METAL, bevel=.03)
        m.box((s * 1.2, .72, -1.75), (.1, .95, .12), STEEL, METAL, turn=(.55, 0, s * .2))
        m.box((s * 1.49, 1.9, -.4), (.05, .95, 1.5), CREAM, bevel=.02)
        m.box((s * 1.52, 1.9, -.4), (.04, .1, .34), DARK, METAL, level=2)
        m.box((s * 1.5, 2.55, 1.0), (.05, .12, 1.6), LAMP, GLOW)
        for k in range(4):
            m.box((s * 1.47, 1.35, -2.9 + k * .7), (.03, .06, .06), STEEL, METAL, level=2)
    m.box((0, .66, 2.5), (.2, 1.0, .2), STEEL, METAL)
    m.box((0, .06, 2.62), (.6, .12, .9), DARK, METAL, bevel=.03)
    m.hull([(-4.15, .07, 2.6, 4.25, .03), (-3.3, .07, 2.85, 4.25, .03), (-2.2, .07, 2.95, 3.3, .03)], TRIM)
    m.tube((0, 4.0, -.9), .025, 1.9, 'y', STEEL, METAL, seg=(6, 6, 8))
    m.tube((0, 3.4, -.9), .34, .08, 'y', STEEL, METAL)
    m.box((0, 1.85, -4.22), (1.1, .85, .08), DARK, METAL, bevel=.02)
    for k in range(3):
        m.box((0, 1.6 + k * .26, -4.28), (.9, .07, .05), LAMP, GLOW, level=2)
    for k in range(-2, 3):
        m.box((k * .46, 3.02, -1.4), (.3, .06, .8), STEEL, METAL, level=2, bevel=.012)

def sand_hauler(m):
    # Six-wheeled settlement truck: cab forward, stake bed behind.
    for s in (-1, 1):
        for z in (-1.75, -.45, 1.7):
            m.tube((s * 1.12, .55, z), .55, .42, 'x', RUBBER, seg=(10, 16, 22), bevel=.06)
            m.tube((s * 1.34, .55, z), .26, .06, 'x', STEEL, METAL)
            m.tube((s * 1.38, .55, z), .09, .06, 'x', DARK, METAL, level=2)
            for k in range(10):
                a = k * math.pi / 5
                m.box((s * 1.12, .55 + math.sin(a) * .55, z + math.cos(a) * .55), (.44, .09, .14), RUBBER, level=2, turn=(-a + math.pi / 2, 0, 0))
        m.box((s * 1.12, 1.2, -1.1), (.5, .1, 2.45), DARK, METAL, bevel=.03)
        m.box((s * 1.12, 1.2, 1.7), (.5, .1, 1.35), DARK, METAL, bevel=.03)
    m.box((0, .86, -.15), (1.55, .3, 4.3), DARK, METAL, bevel=.05)
    m.hull([(.75, 1.08, 1.0, 2.55, .22), (1.95, 1.08, 1.0, 2.5, .25), (2.55, .95, 1.0, 1.75, .2)], HULL, bevel=.05)
    m.box((0, 2.16, 2.24), (1.7, .56, .07), PANE, GLOW, turn=(-.67, 0, 0))
    for s in (-1, 1):
        m.box((s * 1.1, 2.05, 1.38), (.05, .52, .78), PANE, GLOW)
        m.box((s * 1.11, 1.5, 1.35), (.04, .08, .3), STEEL, METAL, level=2)
        m.box((s * .72, 1.42, 2.57), (.3, .18, .08), LAMP, GLOW)
        m.box((s * .72, 1.42, 2.53), (.42, .3, .08), DARK, METAL, level=1)
        m.box((s * 1.3, 2.05, 2.05), (.08, .34, .2), DARK, METAL, level=1)
        m.box((s * 1.06, 1.45, -1.1), (.1, .62, 2.5), TRIM, bevel=.025)
        for z in (-2.25, -1.45, -.65, .15):
            m.box((s * 1.13, 1.55, z), (.09, .9, .1), STEEL, METAL)
    m.box((0, 1.08, -1.1), (2.2, .12, 2.6), STEEL, METAL, bevel=.02)
    m.box((0, 1.45, -2.37), (2.2, .62, .1), TRIM, bevel=.025)
    m.box((0, .9, 2.66), (2.0, .24, .2), STEEL, METAL, bevel=.05)
    for k in range(5):
        m.box((-.5 + k * .25, 1.2, 2.56), (.1, .34, .06), DARK, METAL, level=2)
    # Load: two crates, a tarped roll and two drums.
    m.box((-.5, 1.52, -.6), (.95, .76, .9), CANVAS, bevel=.05)
    m.box((.55, 1.42, -.45), (.8, .56, .75), CREAM, bevel=.04)
    m.tube((0, 1.5, -1.85), .34, 1.9, 'x', TEAL, bevel=.04)
    for s in (-1, 1):
        m.box((s * .55, 1.5, -1.85), (.08, .72, .72), DARK, level=2)
    m.tube((.55, 1.45, -1.25), .27, .64, 'y', TRIM, level=2, bevel=.03)
    # Cab roof: lamp bar, stack and whip aerial.
    m.box((0, 2.66, 1.0), (1.5, .09, .12), DARK, METAL)
    for k in range(-2, 3):
        m.box((k * .3, 2.68, 1.08), (.18, .11, .06), LAMP, GLOW)
    m.tube((-.85, 2.35, .62), .11, 1.5, 'y', STEEL, METAL)
    m.tube((-.85, 3.12, .62), .14, .1, 'y', DARK, METAL, level=1)
    m.tube((.92, 2.85, .9), .014, .8, 'y', STEEL, METAL, seg=(5, 5, 6))

def field_cabin(m):
    # A bolted pressure cabin on blocks, with its door on +Z.
    for x in (-2.3, 2.3):
        for z in (-1.35, 1.35):
            m.box((x, .17, z), (.55, .34, .55), DARK, bevel=.04)
    m.box((0, .44, 0), (5.6, .2, 3.4), STEEL, METAL, bevel=.04)
    m.box((0, 1.75, 0), (5.4, 2.42, 3.2), CREAM, bevel=.22)
    m.box((0, 3.04, 0), (5.6, .18, 3.4), TRIM, bevel=.06)
    for x in (-2.72, -.9, .9, 2.72):
        for z in (-1.6, 1.6):
            m.box((x, 1.75, z), (.14, 2.5, .1), STEEL, METAL, bevel=.025)
    m.box((0, 1.6, 1.62), (1.12, 2.1, .1), TEAL, bevel=.04)
    m.box((0, 2.05, 1.69), (.46, .34, .04), PANE, GLOW, level=1, bevel=.015)
    m.box((.4, 1.55, 1.69), (.08, .24, .05), STEEL, METAL, level=2)
    m.box((0, 2.82, 1.66), (.7, .09, .08), LAMP, GLOW)
    for x in (-1.85, 1.85):
        m.box((x, 1.95, 1.62), (1.16, .72, .08), DARK, METAL, bevel=.025)
        m.box((x, 1.95, 1.66), (1.0, .56, .03), LAMP if x < 0 else PANE, GLOW)
        m.box((x, 1.95, 1.69), (.06, .56, .03), DARK, METAL)
        m.box((x, 2.4, 1.72), (1.3, .08, .24), TRIM, bevel=.02, turn=(.35, 0, 0))
    m.box((0, .34, 1.95), (1.4, .1, .5), STEEL, METAL, bevel=.02)
    m.box((0, .14, 2.3), (1.4, .1, .3), STEEL, METAL, bevel=.02)
    for s in (-1, 1):
        m.tube((s * .7, .9, 2.1), .025, .95, 'y', STEEL, METAL, level=2, seg=(5, 6, 8))
        m.box((s * .7, 1.38, 1.9), (.05, .05, .46), STEEL, METAL, level=2)
    # Roof: two tilted panels, a water tank and vents.
    for x in (-1.6, 0):
        m.box((x, 3.42, -.2), (1.4, .08, 2.3), 0x1d2c44, METAL, bevel=.015, turn=(.2, 0, 0))
        for k in range(1, 4):
            m.box((x, 3.47, -1.3 + k * .57), (1.34, .012, .03), STEEL, METAL, level=2, turn=(.2, 0, 0))
    m.tube((1.85, 3.62, -.3), .56, 1.7, 'z', STEEL, METAL, bevel=.08)
    for z in (-.9, .3):
        m.box((1.85, 3.3, z), (.9, .36, .1), DARK, METAL)
    m.tube((-2.4, 3.6, .9), .1, .95, 'y', STEEL, METAL)
    m.tube((-2.4, 4.1, .9), .18, .1, 'y', DARK, METAL, level=1)
    # Ends: a service unit on one, conduit and a lockbox on the other.
    m.box((-2.86, 1.35, -.35), (.34, 1.3, 1.5), STEEL, METAL, bevel=.05)
    for k in range(6):
        m.box((-3.04, .9 + k * .18, -.35), (.04, .06, 1.2), DARK, METAL, level=2)
    m.tube((2.76, 1.75, -.9), .06, 2.4, 'y', DARK, METAL)
    m.box((2.8, 1.2, .45), (.2, .6, .7), TRIM, bevel=.03)
    m.box((2.91, 1.3, .45), (.04, .08, .08), LAMP, GLOW, level=2)

def locker_bench(m):
    # An interior repair station: bench, tool board, lockers. Front is +Z.
    m.box((-.45, .9, 0), (2.0, .08, .8), 0x5a4632, bevel=.02)
    for x in (-1.4, .5):
        for z in (-.34, .34):
            m.box((x, .43, z), (.08, .86, .08), STEEL, METAL, bevel=.012)
    m.box((-.45, .25, -.05), (1.95, .05, .62), DARK, METAL, level=1)
    m.box((-.45, 1.5, -.38), (2.0, 1.12, .06), DARK, bevel=.015)
    m.box((-.45, 2.1, -.28), (2.0, .08, .24), TRIM, bevel=.02)
    m.box((-.45, 2.04, -.2), (1.6, .03, .08), LAMP, GLOW)
    m.box((1.05, 1.05, -.05), (.92, 2.1, .72), TEAL, bevel=.035)
    for s in (-1, 1):
        m.box((1.05 + s * .22, 1.08, .325), (.4, 1.9, .03), 0x3d7f79, bevel=.01)
        m.box((1.05 + s * .08, 1.1, .35), (.04, .2, .03), STEEL, METAL, level=1)
        for k in range(4):
            m.box((1.05 + s * .22, 1.72 + k * .07, .345), (.24, .022, .012), DARK, METAL, level=2)
    for i, (x, h, c) in enumerate(((-1.25, .46, STEEL), (-1.02, .34, TRIM), (-.8, .52, STEEL), (-.56, .28, CANVAS), (-.3, .42, STEEL))):
        m.box((x, 1.6, -.33), (.07, h, .035), c, METAL, bevel=.008)
        m.box((x, 1.6 + h / 2, -.33), (.16, .09, .05), c, METAL, level=2)
    for x, c in ((.05, HULL), (.32, TEAL)):
        for y in (1.28, 1.56):
            m.box((x, y, -.27), (.24, .2, .2), c, bevel=.025)
    m.box((-1.18, 1.0, .18), (.22, .12, .16), STEEL, METAL, bevel=.025)
    m.tube((-1.18, 1.05, .34), .02, .3, 'x', STEEL, METAL, level=2, seg=(5, 6, 8))
    m.box((-.55, .99, .02), (.46, .1, .32), DARK, METAL, bevel=.02)
    m.box((-.55, 1.05, .02), (.3, .02, .2), ENGINE, GLOW, level=2)
    m.tube((.1, .99, .1), .09, .1, 'y', TRIM, level=1)
    m.tube((-.2, .5, .1), .2, .34, 'y', CANVAS, level=2, bevel=.03)

MODELS = {'ashwater-supply-skiff': supply_skiff, 'ashwater-sand-hauler': sand_hauler,
          'ashwater-field-cabin': field_cabin, 'field-repair-station': locker_bench, **WORLD_MODELS, **KHARUUN_MODELS}

name, out = sys.argv[sys.argv.index('--') + 1:][:2]
result = {}
for tier, label in enumerate(('low', 'medium', 'high')):
    model = Model(tier)
    MODELS[name](model)
    result[label] = model.faces
json.dump(result, open(out, 'w'))
print('CRAFT', {k: len(v) for k, v in result.items()})
