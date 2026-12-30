# Original craft for Elyndra, Chandra and Habes; see craft.py for the Model API
# and the level rule. Palettes follow docs/ART_BIBLE.md section 17.
import math

MATTE, METAL, GLOW = 0, 1, 2
TYRE, IRON = 0x1b1d20, 0x3a3f45

# ---- Elyndra: pale weathered stone and marine enamel -----------------------
SHELL, SEA, SEA_LIGHT, KELP, BRONZE, WOOD, AQUA, GLASS = 0xe2dccb, 0x2f7f7c, 0x3f9f8f, 0x24343a, 0xb08a4a, 0x8a6a48, 0x8edadd, 0x35596a

def elyndra_tide_skiff(m):
    # A beached survey boat on two outriggers, resting on keel blocks.
    m.hull([(-4.0, 1.15, .75, 1.75, .35), (-2.2, 1.4, .45, 1.8, .55), (.8, 1.35, .42, 1.82, .55), (2.8, .85, .62, 1.9, .4), (4.3, .12, 1.45, 2.05, .06)], SHELL, bevel=.06)
    m.hull([(-4.02, 1.2, 1.5, 1.82, .1), (.8, 1.42, 1.56, 1.9, .1), (2.8, .92, 1.62, 1.98, .1), (4.34, .15, 1.9, 2.12, .03)], SEA, bevel=.03)
    for z in (-2.6, 1.4):
        m.box((0, .22, z), (1.3, .44, .6), WOOD, bevel=.05)
    # Wheelhouse with a raked windscreen.
    m.hull([(-2.6, .82, 1.8, 3.05, .25), (-.9, .82, 1.8, 3.1, .3), (-.1, .62, 1.8, 2.55, .2)], SHELL, bevel=.05)
    m.box((0, 2.82, -.44), (1.15, .5, .05), GLASS, GLOW, turn=(-.95, 0, 0))
    m.box((0, 3.14, -1.65), (1.85, .1, 2.0), SEA, bevel=.04)
    for s in (-1, 1):
        m.box((s * .84, 2.55, -1.5), (.04, .5, 1.3), GLASS, GLOW)
        # Outriggers: arms and pointed floats.
        for z in (-2.4, 1.0):
            m.box((s * 1.95, 1.35, z), (1.35, .12, .22), BRONZE, METAL, bevel=.025, turn=(0, s * .22, 0))
        m.hull([(-3.4, .24, .35, .9, .15), (-2.6, .32, .3, 1.0, .2), (1.4, .32, .3, 1.0, .2), (2.7, .05, .62, .78, .03)], SEA, bevel=.04, x=s * 2.55)
        m.box((s * 2.55, .12, -.5), (.3, .36, 3.0), WOOD, bevel=.04)
        for k in range(7):
            m.box((s * (1.38 - max(0, k - 4) * .2), 2.18, -3.6 + k * .9), (.05, .55, .05), BRONZE, METAL, level=1)
        m.box((s * 1.34, 2.46, -1.2), (.05, .05, 4.9), BRONZE, METAL, level=1)
        for k in range(5):
            m.tube((s * 1.44, 1.3, -2.8 + k * .85), .13, .1, 'x', AQUA, GLOW, level=2)
    # Mast, sensor vanes, stern drive and rudder.
    m.tube((0, 4.1, -2.0), .05, 1.9, 'y', BRONZE, METAL)
    m.tube((0, 4.5, -2.0), .42, .07, 'y', SHELL, level=1)
    for k in range(3):
        m.box((0, 3.7 + k * .42, -2.0), (1.3 - k * .3, .04, .1), BRONZE, METAL, level=1 + (k > 1))
    m.tube((0, 5.08, -2.0), .08, .1, 'y', AQUA, GLOW)
    m.tube((0, 1.05, -4.2), .42, .45, 'z', KELP, METAL, end=.5)
    m.tube((0, 1.05, -4.43), .3, .06, 'z', AQUA, GLOW)
    m.box((0, 1.0, -4.55), (.08, 1.3, .5), SEA, bevel=.02)
    for k in range(6):
        m.box((0, 1.86, .4 + k * .36), (1.7 - k * .18, .05, .22), WOOD, level=2, bevel=.012)
    m.box((-.55, 2.02, -3.3), (.7, .45, .7), BRONZE, level=1, bevel=.06)
    m.tube((.55, 2.05, -3.35), .3, .55, 'y', SEA_LIGHT, level=1, bevel=.05)

def elyndra_survey_cart(m):
    # Low electric cart with a canopy, sample crates and a mast lamp.
    for s in (-1, 1):
        for z in (-1.1, 1.15):
            m.tube((s * .92, .42, z), .42, .3, 'x', TYRE, seg=(10, 16, 22), bevel=.06)
            m.tube((s * 1.08, .42, z), .2, .05, 'x', SHELL, level=1)
            m.tube((s * 1.11, .42, z), .07, .04, 'x', BRONZE, METAL, level=2)
            m.hull([(z - .55, .2, .68, .86, .08), (z, .2, .86, 1.0, .08), (z + .55, .2, .68, .86, .08)], SEA, bevel=.03, x=s * .92)
    m.hull([(-1.75, .7, .5, 1.02, .15), (1.3, .7, .5, 1.02, .2), (1.8, .5, .58, .9, .15)], SHELL, bevel=.05)
    m.hull([(.85, .62, 1.0, 1.55, .2), (1.45, .55, 1.0, 1.25, .15)], SEA_LIGHT, bevel=.04)
    m.box((0, 1.5, 1.12), (1.0, .44, .05), GLASS, GLOW, turn=(-.5, 0, 0))
    for s in (-1, 1):
        m.box((s * .55, .95, 1.83), (.2, .12, .06), AQUA, GLOW)
        for z in (-.1, .85):
            m.box((s * .66, 1.65, z), (.06, 1.3, .06), BRONZE, METAL)
    m.box((0, 2.34, .38), (1.5, .09, 1.3), SEA, bevel=.035)
    m.box((0, 1.12, .15), (.95, .16, .5), KELP, bevel=.05)
    m.box((0, 1.45, -.12), (.95, .55, .12), KELP, level=1, bevel=.05)
    m.tube((.35, 1.35, .72), .17, .05, 'z', IRON, METAL, level=2)
    # Load bed: crates, sample jars and a coiled line.
    m.box((0, 1.08, -1.05), (1.35, .08, 1.3), WOOD, bevel=.02)
    for s in (-1, 1):
        m.box((s * .68, 1.28, -1.05), (.07, .34, 1.35), SEA, level=1, bevel=.02)
    m.box((-.3, 1.36, -1.3), (.6, .48, .55), BRONZE, level=1, bevel=.05)
    m.box((.34, 1.28, -.75), (.5, .32, .45), SHELL, level=1, bevel=.04)
    for k in range(3):
        m.tube((.28 + .02 * k, 1.34, -1.55 + k * .24), .09, .42, 'y', AQUA, GLOW, level=1)
    m.tube((-.34, 1.18, -.6), .24, .1, 'y', IRON, level=2)
    m.tube((-.6, 2.0, -1.65), .03, 1.9, 'y', BRONZE, METAL)
    m.tube((-.6, 2.98, -1.65), .11, .12, 'y', AQUA, GLOW)

def elyndra_tide_lab(m):
    # A vaulted field laboratory of pale stone on a plinth; door on +Z.
    m.box((0, .18, 0), (6.2, .36, 4.6), 0xb9bdb1, bevel=.08)
    m.box((0, 1.5, -.15), (5.4, 2.3, 3.6), SHELL, bevel=.14)
    # Barrel vault running left to right.
    for i, (half, lo, hi) in enumerate(((1.95, 2.62, 3.0), (1.55, 2.98, 3.42), (.95, 3.4, 3.68))):
        m.box((0, (lo + hi) / 2, -.15), (5.7 - i * .06, hi - lo, half * 2), SEA if i < 2 else SEA_LIGHT, bevel=.16)
    for x in (-2.75, -.9, .9, 2.75):
        m.box((x, 1.5, 1.68), (.22, 2.3, .14), 0xc6cbbf, level=1, bevel=.035)
    # Arched door and round windows.
    m.box((0, 1.34, 1.66), (1.1, 1.96, .12), KELP, bevel=.03)
    m.tube((0, 2.32, 1.66), .55, .12, 'z', KELP, seg=(10, 16, 24))
    m.box((0, 1.3, 1.73), (.06, 1.88, .04), BRONZE, METAL, level=1)
    m.tube((0, 2.34, 1.74), .24, .05, 'z', AQUA, GLOW)
    for x in (-1.82, 1.82):
        m.tube((x, 1.7, 1.66), .56, .12, 'z', BRONZE, METAL, seg=(10, 16, 24), bevel=.02)
        m.tube((x, 1.7, 1.73), .42, .06, 'z', GLASS if x < 0 else 0xffd9a0, GLOW, seg=(10, 16, 24))
        m.box((x, 1.7, 1.77), (.05, .84, .03), BRONZE, METAL, level=1)
        m.box((x, 1.7, 1.77), (.84, .05, .03), BRONZE, METAL, level=1)
    for i in range(2):
        m.box((0, .06 + i * .12, 2.55 - i * .2), (1.8 - i * .3, .12, .36), 0xc6cbbf, bevel=.02)
    # Ends: a rain tank and pipe, and a louvred instrument cupboard.
    m.tube((-3.0, 1.2, .5), .42, 1.7, 'y', SEA_LIGHT, bevel=.05)
    m.tube((-3.0, 2.42, .5), .06, .8, 'y', BRONZE, METAL, level=1)
    m.box((2.92, 1.25, .2), (.42, 1.4, 1.3), 0xc6cbbf, bevel=.06)
    for k in range(6):
        m.box((3.15, .75 + k * .19, .2), (.05, .07, 1.05), KELP, level=2)
    # Roof: wind vane, two collectors and a lamp.
    for x in (-1.5, 1.3):
        m.box((x, 3.78, -.55), (1.5, .07, .9), 0x1d3550, METAL, bevel=.012, turn=(.24, 0, 0))
        m.box((x, 3.66, -.55), (.1, .24, .1), BRONZE, METAL, level=1)
    m.tube((2.2, 3.95, .3), .035, 1.5, 'y', BRONZE, METAL)
    m.box((2.2, 4.62, .3), (.8, .22, .04), SEA, level=1)
    m.tube((2.2, 4.74, .3), .07, .1, 'y', AQUA, GLOW)
    for k in range(9):
        m.tube((-2.4 + k * .6, 2.62, 1.82), .05, .1, 'y', BRONZE, METAL, level=2)
    for s in (-1, 1):
        m.box((s * 1.02, .62, 2.02), (.34, .4, .34), BRONZE, level=1, bevel=.06)
        m.tube((s * 1.02, .98, 2.02), .22, .34, 'y', 0x4f8a5b, level=2, end=.06)

def elyndra_sample_bench(m):
    # Specimen bench with a lit tank, scope and drawered rack; front +Z.
    m.box((-.35, .88, 0), (2.3, .1, .85), SHELL, bevel=.03)
    for x in (-1.42, -.35, .72):
        m.box((x, .42, 0), (.1, .84, .72), SEA, bevel=.02)
    m.box((-.35, .2, -.1), (2.15, .05, .55), WOOD, level=1, bevel=.012)
    m.box((-.35, 1.55, -.4), (2.3, 1.15, .06), KELP, bevel=.015)
    m.box((-.35, 2.16, -.28), (2.3, .08, .3), SEA_LIGHT, bevel=.02)
    m.box((-.35, 2.09, -.18), (1.8, .03, .08), 0xffd9a0, GLOW)
    m.box((1.25, 1.05, -.08), (.7, 2.1, .66), SHELL, bevel=.05)
    for k in range(5):
        m.box((1.25, .28 + k * .39, .26), (.58, .33, .03), 0xc6cbbf, level=1, bevel=.012)
        m.box((1.25, .28 + k * .39, .3), (.18, .04, .04), BRONZE, METAL, level=1)
    # Tank of glowing water with a metal frame.
    m.box((-1.05, 1.16, .02), (.72, .44, .5), AQUA, GLOW, bevel=.04)
    for x in (-1.42, -.68):
        for z in (-.24, .28):
            m.box((x, 1.18, z), (.04, .5, .04), BRONZE, METAL, level=1)
    m.box((-1.05, 1.43, .02), (.8, .05, .58), BRONZE, METAL, level=1, bevel=.012)
    # Scope.
    m.box((.2, .96, .08), (.34, .06, .28), KELP, METAL, bevel=.015)
    m.box((.2, 1.16, -.02), (.07, .36, .07), BRONZE, METAL, level=1)
    m.tube((.2, 1.34, .08), .07, .3, 'y', SHELL, level=1)
    m.tube((.2, 1.52, .08), .045, .08, 'y', KELP, METAL, level=2)
    # Jars on a shelf, pinned chart, coiled tube.
    m.box((-.35, 1.66, -.3), (2.1, .04, .2), WOOD, bevel=.008)
    for k in range(8):
        h = .16 + .08 * (k % 3)
        m.tube((-1.3 + k * .27, 1.68 + h / 2, -.3), .07, h, 'y', (AQUA, BRONZE, SEA_LIGHT)[k % 3], METAL, level=1 + (k % 2), bevel=.015)
    m.box((.35, 1.28, -.36), (.62, .46, .02), 0xd8cfb4, level=1)
    for k in range(4):
        m.box((.35, 1.14 + k * .09, -.345), (.46, .02, .01), SEA, level=2)
    m.tube((-.3, .97, .2), .11, .07, 'y', SEA_LIGHT, level=2)

# ---- Chandra: pale civic ceramic with bronze --------------------------------
CERAMIC, CERAMIC_SHADE, CIVIC_BRONZE, VIOLET, SLATE, BRASS, SKY, LAMP = 0xe6e1da, 0xcfc6c4, 0x8a6f52, 0x7f7aa8, 0x3a3942, 0xb79257, 0x44627e, 0xffe2ae

def chandra_civic_courier(m):
    # A round-shouldered public courier on three feet, with two bronze vanes.
    m.hull([(-3.6, .65, 1.25, 2.35, .4), (-2.4, 1.45, .95, 2.95, .7), (.6, 1.55, .9, 3.05, .75), (2.6, 1.0, 1.05, 2.65, .55), (3.9, .28, 1.4, 1.95, .2)], CERAMIC, bevel=.1)
    m.hull([(1.0, .9, 2.55, 3.1, .35), (2.2, .72, 2.35, 2.98, .3), (3.2, .4, 1.95, 2.4, .18)], SKY, GLOW, bevel=.04)
    m.hull([(-2.5, 1.5, 1.62, 1.86, .08), (.6, 1.6, 1.62, 1.86, .08), (2.6, 1.04, 1.68, 1.9, .08)], VIOLET, bevel=.03)
    m.hull([(-3.0, .5, 2.75, 3.3, .18), (-.4, .6, 2.9, 3.4, .2), (.5, .4, 2.9, 3.15, .12)], CERAMIC_SHADE, bevel=.06)
    for s in (-1, 1):
        m.box((s * 2.05, 1.95, -1.7), (1.25, .16, 1.1), CIVIC_BRONZE, METAL, bevel=.04, turn=(0, -s * .12, 0))
        m.hull([(-3.3, .1, 1.3, 3.2, .05), (-2.0, .13, 1.45, 2.9, .06), (-.6, .06, 1.75, 2.2, .03)], CIVIC_BRONZE, METAL, bevel=.03, x=s * 2.72)
        m.tube((s * 2.72, 3.25, -3.0), .09, .2, 'y', LAMP, GLOW)
        m.tube((s * .95, 1.85, -3.3), .38, .9, 'z', CIVIC_BRONZE, METAL, end=.45, bevel=.04)
        m.tube((s * .95, 1.85, -3.8), .28, .08, 'z', 0x8edadd, GLOW)
        m.tube((s * .95, 1.85, -2.8), .5, .14, 'z', BRASS, METAL, level=1)
        m.box((s * 1.1, .6, .2), (.2, .95, .26), SLATE, METAL, turn=(0, 0, s * .34))
        m.tube((s * 1.28, .08, .2), .36, .16, 'y', CIVIC_BRONZE, METAL, bevel=.03)
        m.box((s * 1.56, 2.2, -.5), (.05, 1.0, .9), VIOLET, level=1, bevel=.02)
        for k in range(4):
            m.tube((s * 1.58, 2.35, .55 + k * .4), .11, .06, 'x', LAMP, GLOW, level=1)
    m.box((0, .62, 2.35), (.2, .85, .24), SLATE, METAL)
    m.tube((0, .08, 2.45), .34, .16, 'y', CIVIC_BRONZE, METAL, bevel=.03)
    m.tube((0, 3.62, -1.6), .04, .8, 'y', BRASS, METAL)
    m.tube((0, 4.05, -1.6), .1, .1, 'y', LAMP, GLOW)
    for k in range(10):
        m.box((0, 3.42 - (k > 7) * .1, -2.7 + k * .28), (.5, .03, .08), BRASS, METAL, level=2)
    for s in (-1, 1):
        for k in range(6):
            m.tube((s * 1.5, 1.42, -2.0 + k * .6), .035, .06, 'x', SLATE, METAL, level=2)

def chandra_pod_runner(m):
    # A three-wheeled enclosed civic runabout.
    for s in (-1, 1):
        m.tube((s * .86, .4, -.85), .4, .26, 'x', TYRE, seg=(10, 16, 22), bevel=.05)
        m.tube((s * 1.0, .4, -.85), .24, .05, 'x', BRASS, METAL, level=1)
        m.hull([(-1.45, .17, .68, .86, .06), (-.85, .17, .86, 1.02, .06), (-.25, .17, .66, .84, .06)], VIOLET, bevel=.03, x=s * .86)
    m.tube((0, .36, 1.35), .36, .24, 'x', TYRE, seg=(10, 16, 22), bevel=.05)
    m.tube((0, .36, 1.35), .16, .3, 'x', BRASS, METAL, level=1)
    m.hull([(-1.5, .45, .7, 1.25, .2), (-.9, .68, .48, 1.35, .25), (.6, .66, .45, 1.3, .25), (1.3, .36, .72, 1.05, .15), (1.72, .18, .7, .92, .08)], CERAMIC, bevel=.07)
    m.hull([(-1.15, .5, 1.3, 1.95, .28), (-.3, .6, 1.3, 2.2, .35), (.5, .52, 1.28, 2.0, .3), (1.0, .34, 1.12, 1.42, .15)], SKY, GLOW, bevel=.05)
    m.hull([(-1.2, .48, 1.9, 2.04, .06), (-.3, .56, 2.16, 2.3, .06), (.4, .48, 2.0, 2.12, .06)], CERAMIC_SHADE, bevel=.03)
    for s in (-1, 1):
        for z in (-.75, .25):
            m.box((s * .6, 1.66, z), (.06, .78, .07), CIVIC_BRONZE, METAL, level=1)
        m.box((s * .69, .86, -.1), (.04, .1, 1.5), CIVIC_BRONZE, METAL, level=1)
        m.box((s * .68, 1.08, .05), (.04, .05, .2), SLATE, METAL, level=2)
        m.box((s * .24, .85, 1.73), (.14, .1, .04), LAMP, GLOW)
        m.box((s * .4, .92, -1.53), (.16, .14, .04), 0xc2553f, GLOW, level=1)
        m.box((s * .73, 1.42, .85), (.1, .14, .18), CIVIC_BRONZE, METAL, level=1, bevel=.02)
    m.box((0, .72, 1.68), (.5, .1, .1), CIVIC_BRONZE, METAL, bevel=.02)
    m.box((0, 1.0, -1.56), (.62, .5, .12), VIOLET, bevel=.03)
    for k in range(4):
        m.box((0, .84 + k * .11, -1.63), (.46, .03, .03), SLATE, METAL, level=2)
    m.tube((0, 2.4, -.55), .025, .34, 'y', BRASS, METAL)
    m.tube((0, 2.6, -.55), .07, .08, 'y', LAMP, GLOW)

def chandra_reading_kiosk(m):
    # An open octagonal pavilion with a shallow dome, notice panel and seats.
    m.tube((0, .12, 0), 3.0, .24, 'y', CERAMIC_SHADE, seg=(8, 8, 8), bevel=.05)
    m.tube((0, .3, 0), 2.7, .14, 'y', CERAMIC, seg=(8, 8, 8), bevel=.03)
    for i in range(6):
        a = i * math.pi / 3 + math.pi / 6
        x, z = math.cos(a) * 2.25, math.sin(a) * 2.25
        m.tube((x, 1.68, z), .12, 2.65, 'y', CIVIC_BRONZE, METAL)
        m.tube((x, .48, z), .2, .22, 'y', CERAMIC_SHADE, level=1)
        m.tube((x, 2.94, z), .2, .14, 'y', BRASS, METAL, level=1)
    m.tube((0, 3.1, 0), 2.75, .22, 'y', CERAMIC, seg=(10, 16, 24), bevel=.05)
    m.tube((0, 3.25, 0), 2.85, .08, 'y', BRASS, METAL, seg=(10, 16, 24))
    for r1, r2, y, h, c in ((2.5, 2.0, 3.45, .34, VIOLET), (2.0, 1.25, 3.78, .34, VIOLET), (1.25, .45, 4.06, .24, CERAMIC)):
        m.tube((0, y, 0), r1, h, 'y', c, end=r2, seg=(10, 16, 24))
    m.tube((0, 4.36, 0), .32, .36, 'y', BRASS, METAL, end=.06)
    m.tube((0, 4.64, 0), .09, .2, 'y', LAMP, GLOW)
    m.tube((0, 2.96, 0), .5, .06, 'y', LAMP, GLOW, seg=(10, 16, 24))
    # Notice pillar and two curved bench runs.
    m.box((0, 1.0, 0), (.9, 1.26, .34), SLATE, bevel=.05)
    for z in (-.19, .19):
        m.box((0, 1.16, z), (.72, .7, .03), 0x9fd6e0, GLOW)
        for k in range(4):
            m.box((-.05, .98 + k * .12, z * 1.1), (.5, .03, .01), SLATE, level=2)
    m.box((0, 1.68, 0), (1.04, .1, .46), BRASS, METAL, level=1, bevel=.025)
    for s in (-1, 1):
        for a in (-.5, 0, .5):
            x, z = s * math.cos(a) * 1.75, math.sin(a) * 1.75
            m.box((x, .78, z), (.46, .09, .92), 0x7a5f4a, bevel=.02, turn=(0, 0, 0) if not a else (0, -a * s, 0))
            m.box((x, .55, z), (.3, .38, .2), CIVIC_BRONZE, METAL, level=1, bevel=.03)
    for i in range(12):
        a = i * math.pi / 6
        m.tube((math.cos(a) * 2.62, 2.92, math.sin(a) * 2.62), .06, .16, 'y', LAMP, GLOW, level=2, seg=(6, 6, 8))

def chandra_archive_desk(m):
    # A public reading desk with a sloped lectern, record drawers and lamp.
    m.box((0, .86, 0), (2.4, .1, .9), 0x7a5f4a, bevel=.025)
    for x in (-.95, .95):
        m.box((x, .43, 0), (.42, .82, .78), CERAMIC, bevel=.05)
        for k in range(3):
            m.box((x, .2 + k * .25, .4), (.32, .2, .02), CERAMIC_SHADE, level=1, bevel=.008)
            m.box((x, .2 + k * .25, .43), (.1, .03, .03), BRASS, METAL, level=1)
    m.box((0, .2, -.3), (1.5, .08, .08), CIVIC_BRONZE, METAL, level=1, bevel=.015)
    m.box((0, 1.45, -.42), (2.4, 1.1, .08), SLATE, bevel=.02)
    for x in (-1.18, -.4, .4, 1.18):
        m.box((x, 1.45, -.33), (.05, 1.1, .14), CIVIC_BRONZE, METAL, level=1)
    for y in (1.3, 1.66):
        m.box((0, y, -.32), (2.36, .04, .16), BRASS, METAL, bevel=.008)
    for k in range(18):
        x, y = -1.05 + (k % 9) * .262, 1.42 + (k // 9) * .36
        m.box((x, y, -.3), (.14, .2 + .05 * (k % 3), .12), (VIOLET, CERAMIC, CIVIC_BRONZE)[k % 3], level=1 + (k % 4 == 0), bevel=.012)
    m.box((0, 2.04, -.36), (2.5, .1, .22), CERAMIC, bevel=.03)
    m.box((0, 1.02, .1), (.9, .06, .52), CIVIC_BRONZE, METAL, bevel=.015, turn=(.24, 0, 0))
    m.box((0, 1.07, .1), (.74, .02, .42), 0xd8cfb4, turn=(.24, 0, 0))
    for k in range(5):
        m.box((0, 1.085 + (2 - k) * .018, -.02 + k * .065), (.6, .006, .018), SLATE, level=2, turn=(.24, 0, 0))
    m.tube((.78, .94, -.05), .13, .06, 'y', BRASS, METAL)
    m.tube((.78, 1.2, -.05), .025, .5, 'y', BRASS, METAL)
    m.tube((.78, 1.5, .02), .16, .14, 'y', VIOLET, end=.07, bevel=.012)
    m.tube((.78, 1.42, .02), .12, .03, 'y', LAMP, GLOW)
    m.tube((-.78, .97, .05), .09, .12, 'y', CERAMIC, level=1, bevel=.015)
    for k in range(3):
        m.tube((-.55 + k * .05, .94 + k * .02, .28 - k * .06), .03, .42, 'x', CERAMIC_SHADE, level=2)

# ---- Habes: ivory, jade, brass and indigo -----------------------------------
IVORY, IVORY_SHADE, GILT, JADE, INDIGO, HABES_GILT, ROSEWOOD, LANTERN, DUSK = 0xe9dfc8, 0xd2c4a4, 0xb08a3c, 0x3f7f66, 0x2a2c4a, 0xc8a04c, 0x64402c, 0xffd08a, 0x38407a

def habes_court_barge(m):
    # A landed court barge: long ivory hull, indigo stern canopy, brass prow.
    m.hull([(-5.2, 1.0, 1.0, 2.0, .35), (-3.6, 1.55, .65, 2.05, .6), (1.6, 1.5, .65, 2.0, .6), (3.8, .85, .95, 2.15, .4), (5.3, .14, 1.75, 2.75, .07)], IVORY, bevel=.07)
    m.hull([(-5.24, 1.06, 1.78, 2.06, .1), (-3.6, 1.6, 1.82, 2.12, .1), (1.6, 1.56, 1.78, 2.08, .1), (3.8, .9, 1.92, 2.2, .1), (5.34, .17, 2.6, 2.82, .03)], JADE, bevel=.03)
    for s in (-1, 1):
        m.hull([(-4.6, .28, .45, 1.15, .18), (-3.0, .34, .4, 1.2, .2), (1.8, .34, .4, 1.2, .2), (3.0, .08, .7, 1.0, .05)], INDIGO, bevel=.05, x=s * 1.72)
        m.hull([(-4.0, .22, .5, .72, .08), (1.6, .22, .5, .72, .08)], HABES_GILT, METAL, bevel=.02, x=s * 1.98)
        for z in (-3.4, .9):
            m.box((s * 1.6, .22, z), (.5, .44, .7), ROSEWOOD, bevel=.05)
        for k in range(10):
            m.tube((s * (1.5 - max(0, k - 7) * .28), 2.36, -3.6 + k * .7), .035, .56, 'y', GILT, METAL, level=1)
        m.box((s * 1.49, 2.66, -1.2), (.07, .07, 4.9), HABES_GILT, METAL, bevel=.015)
        for k in range(6):
            m.tube((s * 1.6, 1.42, -2.8 + k * .75), .12, .06, 'x', LANTERN, GLOW, level=1)
    # Stern pavilion: four posts and a two-step indigo roof.
    for x in (-1.0, 1.0):
        for z in (-4.0, -2.0):
            m.tube((x, 2.9, z), .08, 1.8, 'y', GILT, METAL)
    m.box((0, 3.86, -3.0), (2.7, .16, 2.8), INDIGO, bevel=.05)
    m.box((0, 4.08, -3.0), (1.9, .3, 2.0), DUSK, bevel=.12)
    m.box((0, 3.76, -3.0), (2.8, .06, 2.9), HABES_GILT, METAL, level=1, bevel=.012)
    m.tube((0, 4.42, -3.0), .16, .4, 'y', HABES_GILT, METAL, end=.03)
    m.box((0, 2.3, -3.6), (1.6, .45, .5), ROSEWOOD, bevel=.08)
    m.box((0, 2.56, -3.6), (1.5, .1, .46), 0x7a3b52, level=1, bevel=.04)
    for x in (-1.12, 1.12):
        m.tube((x, 3.45, -1.75), .13, .26, 'y', LANTERN, GLOW, level=1)
    # Foredeck: hatch, mast lantern and prow crest.
    m.box((0, 2.12, .9), (1.5, .2, 1.8), IVORY_SHADE, bevel=.04)
    for k in range(5):
        m.box((0, 2.24, .2 + k * .34), (1.3, .05, .1), ROSEWOOD, level=2)
    m.tube((0, 3.3, 2.6), .05, 2.4, 'y', GILT, METAL)
    m.tube((0, 4.55, 2.6), .14, .22, 'y', LANTERN, GLOW)
    m.box((0, 3.75, 2.6), (1.1, .05, .06), HABES_GILT, METAL, level=1)
    m.box((0, 3.35, 2.63), (.8, .7, .03), DUSK, level=1)
    m.tube((0, 3.35, 2.66), .2, .02, 'z', HABES_GILT, METAL, level=2)
    m.tube((0, 3.0, 5.22), .2, .09, 'z', HABES_GILT, METAL, bevel=.015)
    m.box((0, 2.82, 5.22), (.08, .34, .1), GILT, METAL)
    m.tube((0, 1.5, -5.4), .46, .5, 'z', GILT, METAL, end=.55, bevel=.04)
    m.tube((0, 1.5, -5.66), .34, .05, 'z', 0x8edadd, GLOW)

def habes_court_carriage(m):
    # A four-wheeled electric court carriage under a tasselled indigo canopy.
    for s in (-1, 1):
        for z, r in ((-1.05, .52), (1.15, .42)):
            m.tube((s * .98, r, z), r, .16, 'x', TYRE, seg=(12, 18, 24), bevel=.04)
            m.tube((s * 1.07, r, z), r * .72, .03, 'x', GILT, METAL, level=1, seg=(8, 12, 18))
            m.tube((s * 1.1, r, z), .09, .08, 'x', HABES_GILT, METAL)
            for k in range(8):
                a = k * math.pi / 4
                m.box((s * 1.095, r + math.sin(a) * r * .4, z + math.cos(a) * r * .4), (.02, .045, r * .66), IVORY, level=2, turn=(-a, 0, 0))
    m.hull([(-1.6, .72, .72, 1.45, .25), (.2, .78, .6, 1.3, .3), (1.3, .6, .66, 1.15, .2), (1.85, .3, .8, 1.25, .12)], JADE, bevel=.06)
    m.hull([(-1.62, .76, 1.3, 1.46, .05), (.2, .82, 1.18, 1.34, .05), (1.3, .64, 1.02, 1.18, .05), (1.87, .33, 1.14, 1.3, .03)], HABES_GILT, METAL, bevel=.02)
    for z in (-1.15, .25):
        m.box((0, 1.56, z), (1.2, .18, .5), 0x7a3b52, bevel=.06)
        m.box((0, 1.9, z - .28), (1.2, .62, .12), 0x7a3b52, level=1, bevel=.05)
    for s in (-1, 1):
        for z in (-1.5, .75):
            m.tube((s * .72, 2.05, z), .035, 1.35, 'y', GILT, METAL)
        m.box((s * .82, 2.66, -.38), (.04, .2, 2.5), HABES_GILT, METAL, level=1)
        for k in range(9):
            m.tube((s * .83, 2.52, -1.5 + k * .28), .03, .12, 'y', LANTERN, GLOW, level=2)
        m.tube((s * .5, 1.05, 1.9), .1, .1, 'z', LANTERN, GLOW)
    m.box((0, 2.76, -.38), (1.75, .1, 2.55), INDIGO, bevel=.04)
    m.box((0, 2.9, -.38), (1.15, .2, 1.9), DUSK, bevel=.08)
    m.tube((0, 3.1, -.38), .09, .2, 'y', HABES_GILT, METAL, end=.02)
    m.tube((0, 1.55, 1.05), .02, .6, 'y', GILT, METAL, level=1)
    m.tube((0, 1.86, 1.05), .16, .04, 'z', ROSEWOOD, level=1)
    m.box((0, 1.2, -1.75), (1.1, .5, .3), ROSEWOOD, bevel=.05)
    for x in (-.3, .3):
        m.box((x, 1.2, -1.89), (.08, .52, .02), HABES_GILT, METAL, level=2)

def habes_tea_pavilion(m):
    # A hexagonal garden pavilion: stepped base, brass posts, double roof.
    for r, y, c in ((3.1, .12, IVORY_SHADE), (2.75, .36, IVORY)):
        m.tube((0, y, 0), r, .24, 'y', c, seg=(6, 6, 6), bevel=.06)
    for i in range(6):
        a = i * math.pi / 3
        x, z = math.cos(a) * 2.35, math.sin(a) * 2.35
        m.tube((x, 1.83, z), .1, 2.7, 'y', GILT, METAL, seg=(6, 10, 14))
        m.tube((x, .6, z), .19, .26, 'y', JADE, level=1, seg=(6, 8, 12))
        m.tube((x, 3.12, z), .18, .14, 'y', HABES_GILT, METAL, level=1, seg=(6, 8, 12))
        m.tube((x * .9, 2.72, z * .9), .13, .26, 'y', LANTERN, GLOW, seg=(6, 8, 10))
        m.tube((x * .9, 2.98, z * .9), .012, .26, 'y', GILT, METAL, level=1, seg=(4, 4, 6))
    m.tube((0, 3.24, 0), 2.8, .14, 'y', IVORY, seg=(6, 6, 6), bevel=.03)
    m.tube((0, 3.52, 0), 3.25, .42, 'y', INDIGO, end=1.9, seg=(6, 6, 6), bevel=.04)
    m.tube((0, 3.33, 0), 3.3, .06, 'y', HABES_GILT, METAL, seg=(6, 6, 6))
    m.tube((0, 3.92, 0), 1.6, .4, 'y', JADE, seg=(6, 6, 6), bevel=.04)
    m.tube((0, 4.36, 0), 2.1, .48, 'y', DUSK, end=.5, seg=(6, 6, 6), bevel=.04)
    m.tube((0, 4.72, 0), .34, .24, 'y', HABES_GILT, METAL, bevel=.04)
    m.tube((0, 5.05, 0), .14, .44, 'y', HABES_GILT, METAL, end=.02)
    # Low round table, three cushions and a tea service.
    m.tube((0, .66, 0), .12, .36, 'y', GILT, METAL)
    m.tube((0, .86, 0), .82, .08, 'y', ROSEWOOD, seg=(10, 14, 20), bevel=.02)
    for i in range(3):
        a = i * math.pi * 2 / 3 + .5
        m.tube((math.cos(a) * 1.35, .56, math.sin(a) * 1.35), .42, .16, 'y', 0x7a3b52, seg=(8, 10, 14), bevel=.05)
    m.tube((0, .99, 0), .15, .18, 'y', JADE, level=1, end=.09, seg=(6, 8, 12))
    m.tube((.17, 1.0, 0), .025, .18, 'x', JADE, level=2, seg=(4, 6, 8))
    for i in range(4):
        a = i * math.pi / 2 + .3
        m.tube((math.cos(a) * .42, .94, math.sin(a) * .42), .055, .08, 'y', IVORY, level=1, seg=(6, 8, 10))
    # Back screens with brass lattice.
    for i in (3, 4):
        a0, a1 = i * math.pi / 3, (i + 1) * math.pi / 3
        x, z = (math.cos(a0) + math.cos(a1)) * 1.13, (math.sin(a0) + math.sin(a1)) * 1.13
        turn = (0, -((a0 + a1) / 2) - math.pi / 2, 0)
        m.box((x, 1.2, z), (1.9, 1.3, .06), DUSK, level=1, bevel=.012, turn=turn)
        m.box((x * 1.01, 1.9, z * 1.01), (2.0, .08, .1), HABES_GILT, METAL, level=1, turn=turn)
        for k in range(5):
            off = -.72 + k * .36
            m.box((x * .98 + math.cos(-turn[1]) * off, 1.2, z * .98 + math.sin(-turn[1]) * off), (.03, 1.2, .03), GILT, METAL, level=2)

def habes_petition_table(m):
    # A scribe's low table with cushion, seal box, scrolls and floor lantern.
    m.box((0, .52, 0), (1.9, .1, .95), ROSEWOOD, bevel=.035)
    m.box((0, .45, 0), (1.76, .06, .82), GILT, METAL, level=1, bevel=.012)
    for x in (-.82, .82):
        for z in (-.36, .36):
            m.box((x, .23, z), (.12, .46, .12), ROSEWOOD, bevel=.025)
            m.box((x, .04, z), (.16, .08, .16), HABES_GILT, METAL, level=1, bevel=.015)
    m.box((0, .6, .02), (.8, .012, .55), 0xe4d9bd)
    for k in range(6):
        m.box((0, .61, -.16 + k * .07), (.6, .004, .012), INDIGO, level=2)
    m.box((-.62, .66, -.18), (.3, .18, .26), JADE, bevel=.03)
    m.box((-.62, .77, -.18), (.32, .05, .28), HABES_GILT, METAL, level=1, bevel=.012)
    m.tube((-.62, .83, -.18), .05, .07, 'y', HABES_GILT, METAL, level=2)
    for i, (z, c) in enumerate(((-.26, IVORY), (-.12, IVORY_SHADE), (-.19, IVORY))):
        m.tube((.6, .63 + .09 * (i == 2), z), .055, .5, 'x', c, level=1 if i else 0, bevel=.01)
        m.tube((.6, .63 + .09 * (i == 2), z), .065, .07, 'x', 0x7a3b52, level=2)
    m.tube((.62, .62, .24), .09, .1, 'y', INDIGO, bevel=.015)
    m.box((.45, .59, .26), (.03, .02, .34), ROSEWOOD, level=1, turn=(0, .7, 0))
    # Cushion behind, lantern beside.
    m.box((0, .12, -.9), (.9, .22, .62), 0x7a3b52, bevel=.09)
    m.box((0, .24, -.9), (.66, .05, .44), HABES_GILT, level=2, bevel=.02)
    m.tube((1.28, .05, .1), .2, .1, 'y', GILT, METAL)
    m.tube((1.28, .72, .1), .028, 1.3, 'y', GILT, METAL)
    m.tube((1.28, 1.5, .1), .15, .28, 'y', LANTERN, GLOW, seg=(6, 8, 12))
    for y in (1.36, 1.66):
        m.tube((1.28, y, .1), .19, .04, 'y', HABES_GILT, METAL, level=1, seg=(6, 8, 12))
    m.tube((1.28, 1.74, .1), .12, .14, 'y', INDIGO, end=.02)

MODELS = {
    'elyndra-tide-skiff': elyndra_tide_skiff, 'elyndra-survey-cart': elyndra_survey_cart,
    'elyndra-tide-lab': elyndra_tide_lab, 'elyndra-sample-bench': elyndra_sample_bench,
    'chandra-civic-courier': chandra_civic_courier, 'chandra-pod-runner': chandra_pod_runner,
    'chandra-reading-kiosk': chandra_reading_kiosk, 'chandra-archive-desk': chandra_archive_desk,
    'habes-court-barge': habes_court_barge, 'habes-court-carriage': habes_court_carriage,
    'habes-tea-pavilion': habes_tea_pavilion, 'habes-petition-table': habes_petition_table,
}
