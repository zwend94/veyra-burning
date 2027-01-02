# Original craft for Kharuun beyond Ashwater; see craft.py for the Model API and
# the level rule. Ochre basins, patched plate, copper and oasis green
# (docs/ART_BIBLE.md section 17).
import math

MATTE, METAL, GLOW = 0, 1, 2
OCHRE, SAND, RUST, IRON, SLATE, COPPER, LAMP = 0xb8874e, 0xcaa878, 0x8a4b32, 0x3a4042, 0x59605e, 0xa15d42, 0xffdda0
OASIS, CREAM, CANVAS, WOOD, TYRE, GLASS, TEAL, ORE = 0x5f7a4a, 0xf1e4cc, 0xbda273, 0x766452, 0x1e2022, 0x41606a, 0x8fd8cc, 0x6b4f46

def kharuun_ore_lighter(m):
    # A squat freight lighter on four pads: cab forward, open hopper, two drives.
    m.hull([(1.4, 1.35, 1.0, 3.1, .5), (3.0, 1.25, 1.0, 3.0, .55), (4.3, .7, 1.25, 2.35, .3)], SAND, bevel=.08)
    m.hull([(2.95, 1.0, 2.3, 3.05, .3), (3.7, .82, 2.1, 2.72, .25), (4.28, .55, 1.95, 2.3, .15)], GLASS, GLOW, bevel=.03)
    m.box((0, 1.35, -1.0), (3.4, .7, 4.9), OCHRE, bevel=.1)
    for s in (-1, 1):
        m.box((s * 1.62, 2.25, -1.0), (.22, 1.15, 4.9), RUST, bevel=.06)
        for k in range(5):
            m.box((s * 1.76, 2.25, -3.1 + k * 1.05), (.08, 1.2, .16), IRON, METAL, level=1, bevel=.02)
        m.box((s * 1.76, 2.55, -1.55), (.06, .5, .9), SLATE, METAL, level=1, bevel=.02)
        m.box((s * 1.76, 1.95, .3), (.06, .45, .7), COPPER, METAL, level=2, bevel=.02)
        for z in (-2.6, 2.4):
            m.box((s * 1.82, 1.05, z), (1.36, .22, .34), IRON, METAL, bevel=.04)
            m.box((s * 2.42, .66, z), (.24, .9, .28), IRON, METAL, bevel=.03)
            m.tube((s * 2.42, .11, z), .46, .22, 'y', COPPER, METAL, bevel=.03)
        m.tube((s * 1.05, 1.55, -3.85), .6, 1.0, 'z', IRON, METAL, end=.5, bevel=.05)
        m.tube((s * 1.05, 1.55, -4.37), .44, .06, 'z', LAMP, GLOW)
        m.tube((s * 1.05, 1.55, -3.4), .68, .16, 'z', COPPER, METAL, level=1)
        m.box((s * .55, 1.35, 4.32), (.24, .14, .06), LAMP, GLOW)
    for z in (-3.4, 1.35):
        m.box((0, 2.25, z), (3.1, 1.15, .24), RUST, bevel=.05)
    for i, (x, z, r) in enumerate(((-.8, -2.5, .62), (.5, -2.1, .8), (-.3, -1.0, .72), (.85, -.5, .58), (-.85, .3, .66), (.35, .55, .6))):
        m.tube((x, 1.75 + r * .45, z), r, r * .9, 'y', ORE, level=0 if i < 2 else 1, end=r * .28, seg=(5, 6, 8))
    m.tube((0, 3.55, 2.2), .05, .9, 'y', COPPER, METAL)
    m.tube((0, 4.06, 2.2), .12, .14, 'y', LAMP, GLOW)
    for k in range(6):
        m.box((0, 3.12, 1.75 + k * .2), (1.1, .04, .08), IRON, METAL, level=2)

def kharuun_glass_skimmer(m):
    # A one-seat sled for the glass flats: two runners, open cockpit, rear fan.
    for s in (-1, 1):
        m.hull([(-1.9, .11, .0, .16, .04), (1.5, .11, .0, .16, .04), (2.15, .05, .24, .38, .02)], IRON, METAL, bevel=.025, x=s * .92)
        for z in (-1.3, .9):
            m.box((s * .78, .34, z), (.09, .46, .12), COPPER, METAL, turn=(0, 0, s * .45))
    m.hull([(-1.5, .55, .48, .98, .18), (.5, .62, .44, 1.0, .22), (1.6, .34, .55, .9, .14), (2.2, .08, .66, .8, .04)], OCHRE, bevel=.05)
    m.hull([(.45, .46, .98, 1.3, .14), (1.1, .34, .9, 1.12, .1)], RUST, bevel=.035)
    m.box((0, 1.36, .5), (.82, .42, .04), GLASS, GLOW, turn=(-.55, 0, 0))
    m.box((0, 1.1, -.55), (.62, .18, .7), IRON, bevel=.06)
    m.box((0, 1.42, -.92), (.66, .62, .14), IRON, level=1, bevel=.06)
    m.tube((0, 1.3, .18), .18, .04, 'z', SLATE, METAL, level=1)
    m.tube((0, 1.42, -1.62), .72, .4, 'z', SAND, seg=(10, 16, 24), bevel=.05)
    m.tube((0, 1.42, -1.83), .6, .04, 'z', TYRE, seg=(10, 16, 24))
    # The intake reads as open from the front: dark throat, hub and struts.
    m.tube((0, 1.42, -1.41), .6, .04, 'z', TYRE, seg=(10, 16, 24))
    m.tube((0, 1.42, -1.36), .15, .08, 'z', COPPER, METAL)
    for k in range(3):
        m.box((0, 1.42, -1.37), (1.18, .06, .025), SLATE, METAL, level=1, turn=(0, 0, k * math.pi / 3 + .3))
    for k in range(4):
        m.box((0, 1.42, -1.87), (1.1, .09, .03), SLATE, METAL, level=1, turn=(0, 0, k * math.pi / 4))
    m.tube((0, 1.42, -1.9), .14, .08, 'z', COPPER, METAL)
    m.box((0, 2.2, -1.62), (.07, .34, .34), RUST, bevel=.015)
    for s in (-1, 1):
        m.box((s * .26, .76, 2.0), (.1, .08, .08), LAMP, GLOW)
        m.box((s * .66, .72, -.75), (.22, .34, .72), CANVAS, level=1, bevel=.08)
        m.box((s * .66, .9, -.75), (.24, .04, .76), WOOD, level=2)

def kharuun_wash_shelter(m):
    # A rammed-earth wash station with a copper roof and water drums; door +Z.
    m.box((0, .14, 0), (5.6, .28, 4.6), SLATE, bevel=.05)
    m.box((0, 1.6, -.2), (4.8, 2.7, 3.5), SAND, bevel=.22)
    for y in (.72, 1.6, 2.45):
        m.box((0, y, -.2), (4.84, .07, 3.54), OCHRE, level=1, bevel=.012)
    m.box((0, 3.08, -.2), (5.3, .2, 4.1), COPPER, METAL, bevel=.05)
    m.box((0, 3.3, -.35), (3.9, .26, 2.9), RUST, bevel=.1)
    for k in range(9):
        m.box((-2.4 + k * .6, 3.2, -.2), (.06, .06, 4.12), IRON, METAL, level=2)
    m.box((0, 1.42, 1.54), (1.2, 2.26, .12), IRON, bevel=.03)
    m.box((0, 2.66, 1.66), (1.6, .14, .4), COPPER, METAL, bevel=.03)
    m.box((0, 1.42, 1.62), (.05, 2.1, .04), SLATE, METAL, level=1)
    m.tube((0, 2.5, 1.68), .09, .07, 'z', LAMP, GLOW)
    for x in (-1.55, 1.55):
        m.box((x, 1.85, 1.54), (.85, .66, .1), RUST, bevel=.04)
        m.box((x, 1.85, 1.6), (.68, .5, .04), LAMP if x > 0 else GLASS, GLOW)
        for d in (-.17, 0, .17):
            m.box((x + d, 1.85, 1.64), (.03, .52, .03), IRON, METAL, level=1)
    for i, x in enumerate((-2.65, -2.65)):
        z = .9 - i * .9
        m.tube((x, .83, z), .38, 1.1, 'y', TEAL if i else COPPER, METAL, bevel=.04, seg=(8, 12, 18))
        m.tube((x, 1.42, z), .12, .08, 'y', IRON, METAL, level=2)
    m.tube((1.5, 3.9, -1.2), .24, .9, 'y', IRON, METAL, bevel=.03)
    m.tube((1.5, 4.45, -1.2), .36, .2, 'y', RUST, end=.1)
    m.tube((-1.6, 3.95, .7), .04, 1.1, 'y', COPPER, METAL)
    m.box((-1.6, 4.46, .7), (.9, .05, .2), SAND, level=1)
    for s in (-1, 1):
        m.box((s * 1.25, .5, 1.9), (.5, .44, .42), WOOD, level=1, bevel=.05)
        m.tube((s * 1.25, .84, 1.9), .2, .26, 'y', OASIS, level=2, end=.07)

def kharuun_assay_bench(m):
    # A field assay bench: balance, sample trays, crucible furnace; front +Z.
    m.box((-.3, .86, 0), (2.0, .1, .84), WOOD, bevel=.02)
    for x in (-1.24, .64):
        for z in (-.34, .34):
            m.box((x, .42, z), (.09, .84, .09), IRON, METAL, bevel=.012)
    m.box((-.3, .26, 0), (1.9, .05, .72), SLATE, METAL, level=1, bevel=.008)
    m.box((-.3, 1.5, -.39), (2.0, 1.2, .06), RUST, bevel=.015)
    m.box((-.3, 2.12, -.3), (2.04, .06, .24), COPPER, METAL, bevel=.012)
    m.box((-.3, 2.06, -.22), (1.4, .03, .08), LAMP, GLOW)
    m.box((1.12, .7, -.02), (.78, 1.4, .74), SLATE, bevel=.08)
    m.box((1.12, .9, .37), (.46, .34, .03), LAMP, GLOW)
    for k in range(4):
        m.box((1.12, .76 + k * .09, .4), (.5, .02, .02), TYRE, METAL, level=1)
    m.tube((1.12, 1.75, -.1), .14, .7, 'y', SLATE, METAL, bevel=.015)
    # Balance, trays of ore and reagent bottles.
    m.box((-.95, .95, .02), (.36, .08, .24), COPPER, METAL, bevel=.012)
    m.tube((-.95, 1.17, .02), .025, .38, 'y', COPPER, METAL, level=1)
    m.box((-.95, 1.36, .02), (.6, .03, .04), COPPER, METAL, level=1)
    for s in (-1, 1):
        m.tube((-.95 + s * .28, 1.2, .02), .11, .03, 'y', SAND, METAL, level=1)
    for i, x in enumerate((-.4, .02, .44)):
        m.box((x, .94, .12), (.36, .06, .42), SLATE, METAL, level=0 if i == 0 else 1, bevel=.012)
        for k in range(4):
            m.tube((x - .08 + (k % 2) * .16, 1.0, .02 + (k // 2) * .18), .06, .07, 'y', (ORE, OCHRE, TEAL)[i], level=2, end=.025, seg=(5, 5, 6))
    for k in range(6):
        m.tube((-1.05 + k * .3, 1.64 + .04 * (k % 2), -.29), .06, .2 + .08 * (k % 2), 'y', (TEAL, COPPER, OASIS)[k % 3], METAL, level=1, bevel=.01)
    m.box((-.3, 1.5, -.29), (1.9, .035, .16), WOOD, level=1)

def kharuun_reach_crawler(m):
    # A tracked survey crawler with a dish and lamp mast.
    for s in (-1, 1):
        m.hull([(-1.75, .24, .2, .62, .2), (-1.45, .24, .0, .82, .24), (1.45, .24, .0, .82, .24), (1.75, .24, .2, .62, .2)], TYRE, bevel=.05, x=s * .98)
        for k in range(5):
            m.tube((s * 1.24, .4, -1.2 + k * .6), .23, .04, 'x', SLATE, METAL, level=1)
            m.tube((s * 1.27, .4, -1.2 + k * .6), .07, .04, 'x', COPPER, METAL, level=2)
        m.box((s * .98, .88, 0), (.6, .07, 3.3), RUST, bevel=.02)
        for k in range(9):
            m.box((s * .98, .005 + .82, -1.4 + k * .35), (.52, .05, .08), IRON, METAL, level=2)
    m.hull([(-1.5, .7, .55, 1.45, .2), (.7, .72, .55, 1.5, .24), (1.6, .55, .7, 1.2, .18)], OCHRE, bevel=.07)
    m.hull([(-.1, .62, 1.45, 2.3, .26), (.75, .56, 1.45, 2.2, .24), (1.25, .46, 1.35, 1.75, .14)], SAND, bevel=.06)
    m.box((0, 1.92, 1.04), (.86, .38, .04), GLASS, GLOW, turn=(-.82, 0, 0))
    for s in (-1, 1):
        m.box((s * .63, 1.9, .35), (.03, .36, .55), GLASS, GLOW, level=1)
        m.box((s * .36, 1.02, 1.62), (.2, .14, .06), LAMP, GLOW)
    m.box((0, 1.6, -.9), (1.1, .34, .9), IRON, level=1, bevel=.08)
    m.tube((-.4, 2.25, -1.1), .05, 1.3, 'y', COPPER, METAL)
    m.tube((-.4, 2.98, -1.1), .46, .16, 'y', CREAM, end=.14, seg=(10, 16, 24))
    m.tube((-.4, 3.1, -1.1), .05, .1, 'y', LAMP, GLOW)
    m.tube((.5, 2.0, -1.3), .03, .9, 'y', SLATE, METAL, level=1)
    m.box((.5, 2.42, -1.3), (.24, .18, .14), IRON, METAL, level=1, bevel=.03)
    for k in range(3):
        m.tube((.45, 1.66, -.55 - k * .34), .14, .7, 'x', (CANVAS, TEAL, CANVAS)[k], level=1, bevel=.03)

def kharuun_survey_tent(m):
    # A ridge tent of patched canvas on an iron frame, with an awning.
    m.box((0, .06, 0), (4.6, .12, 4.4), WOOD, bevel=.02)
    m.box((0, .8, -.3), (3.8, 1.4, 3.2), CANVAS, bevel=.08)
    for i, (half, lo, hi) in enumerate(((1.98, 1.48, 1.86), (1.4, 1.84, 2.22), (.8, 2.2, 2.55), (.24, 2.53, 2.8))):
        m.box((0, (lo + hi) / 2, -.3), (half * 2, hi - lo, 3.36 - i * .03), CANVAS if i % 2 == 0 else SAND, bevel=.14)
    m.tube((0, 2.8, -.1), .06, 4.0, 'z', IRON, METAL)
    m.box((0, 1.0, 1.32), (1.3, 1.76, .08), IRON, bevel=.02)
    for s in (-1, 1):
        m.box((s * .78, 1.05, 1.36), (.3, 1.86, .1), SAND, level=1, bevel=.05)
        m.tube((s * 1.9, 1.02, 1.95), .05, 1.92, 'y', IRON, METAL)
        m.box((s * 1.91, .8, -.9), (.04, .7, .8), OCHRE, level=1)
        m.box((s * 1.92, 1.1, .4), (.03, .36, .44), LAMP, GLOW, level=1)
        for z in (-1.9, -.3, 1.3):
            m.box((s * 1.93, .78, z), (.07, 1.44, .07), IRON, METAL, level=2)
    m.box((0, 1.98, 1.72), (4.0, .07, .92), RUST, bevel=.02, turn=(.14, 0, 0))
    m.tube((1.55, 2.55, -1.6), .03, 1.3, 'y', COPPER, METAL)
    m.box((1.55, 3.12, -1.42), (.03, .26, .36), RUST, level=1)
    m.tube((0, 1.72, 1.62), .1, .16, 'y', LAMP, GLOW)
    for i, (x, z, s) in enumerate(((-1.5, 1.7, .5), (-.98, 1.85, .34), (1.45, 1.72, .44))):
        m.box((x, .12 + s / 2, z), (s, s, s), WOOD if i != 1 else OASIS, level=0 if i == 0 else 1, bevel=.04)

def kharuun_court_skiff(m):
    # A slim civic skiff with copper flanks and two tall vanes, on three legs.
    m.hull([(-3.2, .4, 1.1, 1.7, .2), (-1.6, .9, .8, 2.05, .45), (1.2, .85, .8, 2.0, .45), (3.0, .45, 1.0, 1.65, .25), (4.1, .08, 1.3, 1.45, .05)], CREAM, bevel=.08)
    m.hull([(-3.22, .45, 1.34, 1.54, .06), (-1.6, .96, 1.32, 1.54, .06), (1.2, .91, 1.32, 1.54, .06), (3.0, .5, 1.3, 1.5, .06), (4.14, .1, 1.34, 1.44, .03)], COPPER, METAL, bevel=.02)
    m.hull([(-.1, .6, 1.9, 2.45, .25), (1.0, .55, 1.9, 2.4, .25), (2.1, .3, 1.7, 1.95, .1)], GLASS, GLOW, bevel=.05)
    m.hull([(-2.4, .45, 1.85, 2.25, .18), (-.2, .62, 1.95, 2.5, .25)], OASIS, bevel=.06)
    for s in (-1, 1):
        m.hull([(-3.5, .06, 1.5, 3.4, .03), (-2.6, .09, 1.55, 3.0, .04), (-1.4, .04, 1.6, 2.1, .02)], OASIS, bevel=.02, x=s * 1.12)
        m.box((s * .92, 1.55, -2.5), (.55, .1, .6), COPPER, METAL, bevel=.02)
        m.tube((s * 1.12, 3.46, -3.35), .07, .14, 'y', LAMP, GLOW)
        m.tube((s * .42, 1.4, -3.3), .26, .5, 'z', IRON, METAL, bevel=.03)
        m.tube((s * .42, 1.4, -3.57), .18, .04, 'z', TEAL, GLOW)
        m.box((s * .85, .5, -1.0), (.12, .86, .16), IRON, METAL, turn=(0, 0, s * .4))
        m.tube((s * 1.05, .06, -1.0), .28, .12, 'y', COPPER, METAL, bevel=.02)
        for k in range(5):
            m.tube((s * .9, 1.7, -1.2 + k * .5), .08, .05, 'x', LAMP, GLOW, level=1)
    m.box((0, .5, 2.2), (.12, .84, .16), IRON, METAL)
    m.tube((0, .06, 2.25), .28, .12, 'y', COPPER, METAL, bevel=.02)
    for k in range(7):
        m.box((0, 2.3 + .02 * k, -2.2 + k * .26), (.34, .03, .09), CREAM, level=2)

def kharuun_seed_rack(m):
    # A seed library for the terraces: drawers, sprouting trays and a grow lamp.
    m.box((0, .08, 0), (2.4, .16, .8), SLATE, bevel=.02)
    for x in (-1.16, 1.16):
        m.box((x, 1.12, -.1), (.08, 1.96, .56), WOOD, bevel=.015)
    m.box((0, 1.12, -.36), (2.3, 1.96, .05), RUST, bevel=.008)
    m.box((0, .52, -.04), (2.28, .72, .6), SAND, bevel=.03)
    for k in range(12):
        x, y = -.9 + (k % 6) * .36, .34 + (k // 6) * .34
        m.box((x, y, .27), (.31, .28, .03), CREAM, level=1, bevel=.01)
        m.box((x, y, .3), (.1, .035, .035), COPPER, METAL, level=1)
        m.box((x, y + .08, .29), (.16, .05, .01), IRON, level=2)
    for row, y in enumerate((1.1, 1.62)):
        m.box((0, y, -.08), (2.3, .05, .54), WOOD, bevel=.01)
        for i in range(4):
            x = -.84 + i * .56
            m.box((x, y + .09, -.04), (.46, .12, .4), COPPER, METAL, level=0 if i in (0, 3) else 1, bevel=.015)
            for k in range(6):
                h = .1 + .05 * ((i + k + row) % 3)
                m.tube((x - .14 + (k % 3) * .14, y + .15 + h / 2, -.13 + (k // 3) * .18), .045, h, 'y', OASIS, level=2, end=.008, seg=(4, 4, 6))
    m.box((0, 2.13, -.1), (2.44, .08, .62), COPPER, METAL, bevel=.02)
    m.box((0, 2.07, .06), (1.9, .035, .1), LAMP, GLOW)
    m.tube((1.34, .34, .12), .14, .36, 'y', TEAL, METAL, bevel=.02)
    m.box((1.34, .58, .12), (.3, .03, .04), IRON, METAL, level=2)

MODELS = {
    'kharuun-ore-lighter': kharuun_ore_lighter, 'kharuun-glass-skimmer': kharuun_glass_skimmer,
    'kharuun-wash-shelter': kharuun_wash_shelter, 'kharuun-assay-bench': kharuun_assay_bench,
    'kharuun-reach-crawler': kharuun_reach_crawler, 'kharuun-survey-tent': kharuun_survey_tent,
    'kharuun-court-skiff': kharuun_court_skiff, 'kharuun-seed-rack': kharuun_seed_rack,
}
