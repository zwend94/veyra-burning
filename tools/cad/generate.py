#!/usr/bin/env python3
"""Writes the Claude 3D Builds (Partdown) sources for the CAD-authored props.

Each design has one part per colour role; the GLB step colours them by name.
CAD axes: millimetres, Z up, front toward -Y. Run: python3 tools/cad/generate.py
"""
import math, pathlib

HERE = pathlib.Path(__file__).resolve().parent / 'designs'

def mm(v): return f"{round(v, 4):g} mm"
def pt(p): return f"[{mm(p[0])}, {mm(p[1])}]"
def poly(pts): return "polygon([" + ", ".join(pt(p) for p in pts) + "])"
def unit(a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy); return (dx / n, dy / n)
def strip(o, u, n, t0, t1, h0, h1):
    P = lambda t, h: (o[0] + t * u[0] + h * n[0], o[1] + t * u[1] + h * n[1])
    return [P(t0, h0), P(t1, h0), P(t1, h1), P(t0, h1)]
def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

class Design:
    def __init__(self, name, title):
        self.name, self.title, self.parts, self.n = name, title, {}, 0
    def add(self, role, *lines): self.parts.setdefault(role, []).extend(lines)
    def _id(self): self.n += 1; return f"f{self.n}"
    def prism(self, role, pts, x0, x1):  # outline in (y, z), extruded along X
        k = self._id()
        self.add(role, f"  sketch {k}_plan on yz({mm(x0)}) {{ outline = {poly(pts)} }}", f"  {k} = extrude({k}_plan, {mm(x1 - x0)})")
        return k
    def slab(self, role, pts, z0, z1):   # outline in (x, y), extruded up
        k = self._id()
        self.add(role, f"  sketch {k}_plan on xy({mm(z0)}) {{ outline = {poly(pts)} }}", f"  {k} = extrude({k}_plan, {mm(z1 - z0)})")
        return k
    def box(self, role, x0, x1, y0, y1, z0, z1, chamfer=0):
        k = self.slab(role, rect(x0, y0, x1, y1), z0, z1)
        if chamfer:
            self.add(role, f"  {k}_bevel = chamfer(edges({k}.top, {k}.sides), {mm(chamfer)})")
        return k
    def write(self):
        out = HERE / self.name / 'project'; out.mkdir(parents=True, exist_ok=True)
        for old in out.glob('*.txt'): old.unlink()
        for role, body in self.parts.items():
            (out / f'{role}.part.txt').write_text('partdown 3\npart "%s %s" {\n  material "ABS"\n  made by machine\n' % (self.title, role)
                + "\n".join(body) + "\n  frame origin = place(origin: [0, 0, 0], z: [0, 0, 1])\n}\n")
        asm = ['partdown 3', f'assembly "{self.title}" {{']
        asm += [f'  use {r} = part("{r}.part")' for r in self.parts]
        asm += [f'  joint {r}_seat = fixed(world, {r}.origin, same_way: true)' for r in self.parts]
        (out / 'main.asm.txt').write_text("\n".join(asm + ['}']) + "\n")

# Shared side profile and faces of the console family, in (y, z).
D0, D1 = (-350, 830), (50, 980); du = unit(D0, D1); dn = (-du[1], du[0])      # sloped deck
S0, S1 = (110, 980), (182, 1400); su = unit(S0, S1); sn = (-su[1], su[0])     # display face

def hero():
    d = Design('command-console', 'Command console')
    B0, B1 = (-350, 785), (55, 935); bu = unit(B0, B1); down = (bu[1], -bu[0])
    C0, C1 = (-300, 80), (-366, 770); cu = unit(C0, C1); cn = (-cu[1], cu[0])
    cheek = [C0, C1, (-366, 848), (45, 1003), (250, 1003), (250, 80)]
    d.prism('chassis', [(-240, 0), (250, 0), (250, 80), (-222, 80), (-240, 62)], -660, 660)
    d.prism('chassis', cheek, -700, -620); d.prism('chassis', cheek, 620, 700)
    d.prism('chassis', [S0, (190, 980), (262, 1400), S1], -680, 680)
    for x in (-320, 320): d.prism('chassis', strip(S0, su, sn, 0, 400, 0, 16), x - 12, x + 12)
    for x in (-700, 700):
        k = d._id()
        d.add('chassis', f"  sketch {k}_plan on yz({mm(x)}) {{ outline = {poly([(-240,170),(-286,690),(160,860),(160,170)])} }}",
              f"  {k} = cut({k}_plan, depth: 8 mm, both: true)")
    kick = d.prism('panels', rect(-200, 80, 230, 785), -620, 620)
    d.add('panels', f"  sketch hatch_plan on {kick}.front {{ outline = rect(420 mm, 440 mm, center: [0, 420 mm]) }}",
          "  hatch = extrude(hatch_plan, 14 mm)", "  hatch_bevel = chamfer(edges(hatch.end), 6 mm)")
    d.add('panels', "  sketch vent_plan on hatch.end {",
          *[f"    v{i} = rect(300 mm, 16 mm, center: [0, {mm(270 + i * 40)}])" for i in range(5)], "  }",
          "  vents = cut(vent_plan, depth: 10 mm)",
          f"  sketch bay_plan on {kick}.front {{", "    left_bay = rect(240 mm, 520 mm, center: [-430 mm, 420 mm])",
          "    right_bay = rect(240 mm, 520 mm, center: [430 mm, 420 mm])", "  }", "  bays = cut(bay_plan, depth: 16 mm)")
    d.prism('deck', [D0, D1, (250, 980), (250, 935), (55, 935), B0], -620, 620)
    for x0, x1 in ((-296, 296), (-640, -344), (344, 640)): d.prism('screens', strip(S0, su, sn, 48, 378, 0, 7), x0, x1)
    for x0, x1 in ((-560, -260), (260, 560)): d.prism('screens', strip(D0, du, dn, 150, 370, 0, 4), x0, x1)
    d.prism('accents', strip(D0, du, dn, 6, 20, 0, 6), -620, 620)
    d.prism('accents', strip(S0, su, sn, 402, 420, 0, 12), -680, 680)
    for row, s in enumerate((150, 212, 274, 336)):
        for col in range(6):
            x = -192 + col * 72
            role = 'accents' if (row, col) in ((0, 0), (0, 5), (3, 2), (3, 3)) else 'keys'
            d.prism(role, strip(D0, du, dn, s, s + 44, 0, 13), x, x + 52)
    for i, x in enumerate((-430, -330, 330, 430)):
        y, z = D0[0] + 80 * du[0], D0[1] + 80 * du[1]
        d.add('accents', f"  frame dial{i}_seat = place(origin: [{mm(x)}, {mm(y)}, {mm(z)}], z: [0, {dn[0]:.6f}, {dn[1]:.6f}], x: [1, 0, 0])",
              f"  sketch dial{i}_plan on dial{i}_seat {{ outline = ngon(10, across: 58 mm) }}", f"  dial{i} = extrude(dial{i}_plan, 22 mm)")
    d.prism('lights', strip(B0, bu, down, 14, 40, 0, 8), -600, 600)
    d.prism('lights', rect(-246, 26, -240, 42), -600, 600)
    for x in (-660, 660): d.prism('lights', strip(C0, cu, cn, 70, 620, 0, 5), x - 10, x + 10)
    return d

# Level of detail 1: the same silhouette and faces with no vents, dials or single keys.
def station(name, title, half, screens):
    d = Design(name, title)
    cheek = [(-300, 0), (-366, 770), (-366, 848), (45, 1003), (250, 1003), (250, 0)]
    for x0, x1 in ((-half, -half + 60), (half - 60, half)): d.prism('chassis', cheek, x0, x1)
    d.prism('chassis', [S0, (190, 980), (262, 1400), S1], -half + 20, half - 20)
    d.prism('panels', [(-200, 0), (230, 0), (230, 785), (-200, 785)], -half + 60, half - 60)
    d.prism('panels', [(-214, 120), (-200, 100), (-200, 700), (-214, 680)], -half * .55, half * .55)
    d.prism('deck', [D0, D1, (250, 980), (250, 935), (55, 935), (-350, 785)], -half + 60, half - 60)
    for x0, x1 in screens: d.prism('screens', strip(S0, su, sn, 48, 378, 0, 7), x0, x1)
    d.prism('accents', strip(D0, du, dn, 6, 20, 0, 6), -half + 60, half - 60)
    d.prism('accents', strip(S0, su, sn, 402, 420, 0, 12), -half + 20, half - 20)
    d.prism('lights', rect(-206, 20, -200, 40), -half + 90, half - 90)
    return d

def holo_table():
    d = Design('holo-table', 'Holographic command table')
    oct_ = lambda w, h, c: [(-w + c, -h), (w - c, -h), (w, -h + c), (w, h - c), (w - c, h), (-w + c, h), (-w, h - c), (-w, -h + c)]
    d.slab('chassis', oct_(1500, 700, 220), 0, 90)
    d.slab('panels', oct_(1300, 560, 200), 90, 780)
    k = d.slab('deck', oct_(2000, 1000, 420), 780, 960)
    d.add('deck', f"  {k}_bevel = chamfer(edges({k}.bottom, {k}.sides), 90 mm)",
          f"  sketch well_plan on {k}.top {{ outline = {poly(oct_(1640, 700, 300))} }}", "  well = cut(well_plan, depth: 50 mm)")
    d.slab('screens', oct_(1620, 680, 292), 910, 918)
    rim = d.slab('accents', oct_(2006, 1006, 422), 960, 975)
    d.add('accents', f"  sketch rim_hole on {rim}.top {{ outline = {poly(oct_(1920, 920, 390))} }}", "  rim_cut = cut(rim_hole)")
    for y0, y1 in ((-566, -560), (560, 566)): d.box('lights', -900, 900, y0, y1, 130, 165)
    for x in (-1306, 1300): d.box('lights', x, x + 6, -300, 300, 130, 165)
    return d

def chair():
    d = Design('command-chair', 'Command chair')
    ng = lambda r, n=8: [(r * math.cos(math.tau * (i + .5) / n), r * math.sin(math.tau * (i + .5) / n)) for i in range(n)]
    d.slab('chassis', ng(300), 0, 45); d.slab('accents', ng(120), 45, 75); d.slab('chassis', ng(70), 75, 420)
    d.box('panels', -270, 270, -260, 260, 420, 500, chamfer=28)
    d.box('keys', -230, 230, -250, 190, 500, 545, chamfer=20)
    d.prism('panels', [(190, 480), (290, 480), (400, 1180), (320, 1200)], -250, 250)
    d.prism('keys', [(150, 560), (192, 555), (300, 1080), (258, 1090)], -190, 190)
    d.prism('accents', [(318, 1200), (402, 1180), (410, 1225), (326, 1245)], -150, 150)
    for x0, x1 in ((-340, -270), (270, 340)):
        d.box('chassis', x0, x1, -60, 80, 420, 650)
        d.box('panels', x0 - 5, x1 + 5, -240, 180, 650, 710, chamfer=18)
    d.box('screens', 285, 335, -215, -120, 710, 716)
    d.box('lights', -220, 220, -268, -262, 445, 470)
    return d

def crate():
    d = Design('cargo-crate', 'Cargo crate')
    k = d.box('panels', -600, 600, -400, 400, 40, 800, chamfer=60)
    for face in ('front', 'back'):
        d.add('panels', f"  sketch {face}_plan on {k}.{face} {{ outline = rect(820 mm, 460 mm, center: [0, 400 mm]) }}",
              f"  {face}_bay = cut({face}_plan, depth: 30 mm)")
    for x0, x1 in ((-606, -480), (480, 606)): d.box('chassis', x0, x1, -406, 406, 0, 90, chamfer=20)
    for x0, x1 in ((-380, -290), (290, 380)):
        d.box('accents', x0, x1, -402, 402, 800, 816)
        d.box('accents', x0, x1, -412, -402, 90, 816)
    d.box('keys', -90, 90, -396, -370, 560, 640)
    d.box('lights', -40, 40, -404, -396, 588, 612)
    return d

def pump():
    d = Design('pump-skid', 'Pump skid')
    d.box('chassis', -1100, 1100, -450, 450, 0, 140, chamfer=30)
    ring = lambda cy, cz, r, n=12: [(cy + r * math.cos(math.tau * i / n), cz + r * math.sin(math.tau * i / n)) for i in range(n)]
    d.prism('deck', ring(0, 560, 340), -900, 200)
    d.prism('accents', ring(0, 560, 356), -780, -700); d.prism('accents', ring(0, 560, 356), 0, 80)
    d.prism('chassis', ring(0, 560, 240), 200, 290)
    d.prism('panels', ring(0, 420, 250, 10), 380, 800)
    for x in range(430, 800, 90): d.prism('chassis', ring(0, 420, 272, 10), x, x + 30)
    d.prism('keys', ring(0, 420, 90, 8), 290, 380)
    for x0, x1 in ((-700, -600), (-100, 0)): d.box('chassis', x0, x1, -300, 300, 140, 300)
    d.box('deck', -460, -300, -80, 80, 880, 1200)
    d.box('accents', -500, -260, -120, 120, 1200, 1250)
    d.box('panels', 860, 1040, -330, -130, 140, 900, chamfer=24)
    d.box('screens', 885, 1015, -336, -330, 690, 830)
    d.box('lights', 900, 1000, -336, -330, 620, 650)
    return d

DESIGNS = [
    hero(),
    station('station-helm', 'Helm station', 800, [(-740, 740)]),
    station('station-twin', 'Twin-screen station', 700, [(-640, -20), (20, 640)]),
    station('station-compact', 'Compact station', 450, [(-390, 390)]),
    holo_table(), chair(), crate(), pump(),
]
for design in DESIGNS:
    design.write()
    print(design.name, sorted(design.parts))
