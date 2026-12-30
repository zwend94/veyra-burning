# The authored performances, as key poses. author.py turns them into Blender curves
# and samples those into js/anim-data.js. Original work; no captured or third-party motion.
#
# Angles are radians in the rig's own space (js/people.js): Y up, the person faces +Z.
#   ax   shoulder swing, negative is forward        ex   elbow bend, negative bends
#   out  arm lifted away from the body              in   forearm turned in across the body
#   tx ty tz torso lean, twist, tilt                hx hy hz head nod (positive is down), turn, tilt
#   px py pelvis shift (metres; py only downwards)  ry rz pelvis turn and roll
# Feet are never keyed: the game's own leg solver keeps them planted or walking.
# `l` and `r` are the person's left (+X) and right arm.

# A relaxed stand. Each clip starts from it and names only what differs.
BASE = dict(px=0, py=-.006, ry=0, rz=0, tx=.03, ty=0, tz=0, hx=0, hy=0, hz=0,
            lax=.02, lout=.11, lin=0, lex=-.19, rax=.02, rout=.11, rin=0, rex=-.19)

# Arm postures shared between clips.
def L(ax, out, inward, ex): return dict(lax=ax, lout=out, lin=inward, lex=ex)
def R(ax, out, inward, ex): return dict(rax=ax, rout=out, rin=inward, rex=ex)
def both(ax, out, inward, ex): return {**L(ax, out, inward, ex), **R(ax, out, inward, ex)}

REST_L, REST_R = L(.02, .11, 0, -.19), R(.02, .11, 0, -.19)
SLATE = L(-.34, .10, .55, -1.45)          # a slate or part held before the chest
LAP = both(-.36, .06, .28, -.92)          # seated, hands resting on the thighs

# name: (seconds, loop, {time: changes}); a loop's last pose is its first again.
NAMED = {
  # Standing: weight settles, breath lifts the chest, the eyes wander.
  'idle': (8.0, True, {
    0.0: {},
    2.0: dict(px=.016, rz=-.022, tz=.016, ty=.03, hy=.22, tx=.045, lax=.035, rax=.01),
    4.0: dict(px=.014, rz=-.018, tz=.012, hy=.05, tx=.025, hx=.05, lex=-.24),
    6.0: dict(px=-.012, rz=.016, tz=-.012, ty=-.03, hy=-.20, tx=.045, rex=-.24),
  }),
  # Standing, one hand on the hip, weight over one leg.
  'shift': (7.0, True, {
    0.0: dict(px=.030, py=-.016, rz=-.050, tz=.040, hz=-.04, **R(.18, .46, 1.25, -1.45)),
    1.8: dict(px=.033, py=-.018, rz=-.056, tz=.046, hy=.18, tx=.045, **R(.19, .48, 1.25, -1.48)),
    3.6: dict(px=.028, py=-.015, rz=-.046, tz=.036, hy=.26, hx=-.05, **R(.18, .46, 1.25, -1.44)),
    5.4: dict(px=.031, py=-.017, rz=-.052, tz=.042, hy=-.06, tx=.02, **R(.17, .45, 1.25, -1.46)),
  }),
  # Talking: the right hand carries the sentence, the left answers it.
  'talk': (4.8, True, {
    0.0: dict(tx=.05, hx=.03, **R(-.30, .16, .25, -1.20), **L(-.08, .12, .10, -.55)),
    0.8: dict(tx=.07, ty=-.06, hx=.10, hy=-.06, **R(-.52, .24, .05, -1.02), **L(-.10, .12, .10, -.60)),
    1.6: dict(tx=.04, hx=-.03, **R(-.34, .14, .42, -1.45), **L(-.18, .14, .20, -.85)),
    2.4: dict(tx=.06, ty=.05, hx=.08, hy=.07, hz=.05, **R(-.22, .12, .30, -.98), **L(-.42, .24, .05, -1.10)),
    3.2: dict(tx=.035, hx=-.02, px=.012, **R(-.40, .20, .18, -1.32), **L(-.24, .16, .15, -.90)),
    4.0: dict(tx=.065, hx=.11, **R(-.55, .18, .20, -1.12), **L(-.08, .11, .08, -.50)),
  }),
  # Explaining with both hands, palms apart then together.
  'explain': (3.6, True, {
    0.0: dict(tx=.07, hx=.02, **both(-.40, .14, .35, -1.30)),
    0.9: dict(tx=.09, hx=.10, **both(-.55, .38, -.20, -1.00)),
    1.8: dict(tx=.05, hx=-.04, hz=-.05, **both(-.46, .30, -.05, -1.18)),
    2.7: dict(tx=.08, hx=.09, **both(-.48, .10, .48, -1.36)),
  }),
  # One-shot: looks up, lifts a hand in greeting, lowers it.
  'greet': (1.9, False, {
    0.0: dict(**R(-.30, .16, .25, -1.20), **L(-.08, .12, .10, -.55)),
    0.45: dict(tx=-.01, hx=-.12, hz=.07, ty=.06, **R(-.95, .62, -.10, -1.70)),
    0.75: dict(hx=-.08, hz=.05, ty=.05, **R(-1.02, .74, -.45, -1.62)),
    1.05: dict(hx=.02, ty=.04, **R(-.98, .66, -.05, -1.66)),
    1.9: dict(tx=.05, hx=.03, **R(-.30, .16, .25, -1.20), **L(-.08, .12, .10, -.55)),
  }),
  # Working: reads a slate held in the left hand, taps and swipes with the right.
  'work': (6.0, True, {
    0.0: dict(tx=.07, hx=.30, hy=.10, **SLATE, **R(-.42, .10, .48, -1.30)),
    0.7: dict(tx=.08, hx=.33, hy=.12, **SLATE, **R(-.50, .08, .62, -1.38)),
    1.0: dict(tx=.08, hx=.33, hy=.12, **SLATE, **R(-.44, .08, .60, -1.34)),
    1.3: dict(tx=.08, hx=.33, hy=.11, **SLATE, **R(-.50, .08, .62, -1.38)),
    2.4: dict(tx=.06, hx=.26, hy=.06, px=.012, rz=-.02, **SLATE, **R(-.46, .12, .30, -1.26)),
    3.2: dict(tx=.01, hx=-.06, hy=-.28, px=.012, **SLATE, **R(-.10, .11, .10, -.45)),
    4.2: dict(tx=.01, hx=-.04, hy=-.22, px=-.008, **SLATE, **R(-.08, .11, .08, -.40)),
    5.1: dict(tx=.07, hx=.28, hy=.08, **SLATE, **R(-.46, .10, .55, -1.33)),
  }),
  # Seated: rests, breathes, looks about.
  'sit': (8.0, True, {
    0.0: dict(tx=.02, hx=.04, py=0, **LAP),
    2.2: dict(tx=.08, hx=.02, hy=.30, py=0, ty=.04, **LAP),
    4.4: dict(tx=-.04, hx=-.02, hy=.04, py=0, **LAP),
    6.4: dict(tx=.03, hx=.10, hy=-.26, py=0, ty=-.05, **{**LAP, 'rex': -1.02}),
  }),
  # Seated in conversation.
  'sitTalk': (4.4, True, {
    0.0: dict(tx=.09, hx=0, py=0, **{**LAP, **R(-.48, .14, .22, -1.30)}),
    1.1: dict(tx=.13, ty=-.08, hx=.09, hy=-.08, py=0, **{**LAP, **R(-.66, .26, -.05, -1.10)}),
    2.2: dict(tx=.06, hx=-.04, py=0, **{**LAP, **R(-.44, .12, .40, -1.52)}),
    3.3: dict(tx=.11, ty=.06, hx=.07, hy=.10, hz=.06, py=0, **{**LAP, **L(-.56, .24, .02, -1.16)}),
  }),
  # Walking, upper body only, one full stride. Time 0 has the left foot forward, so the left arm is back.
  'walk': (1.0, True, {
    0.00: dict(ty=-.12, tx=.055, hy=.055, lax=.36, lex=-.24, lout=.10, rax=-.32, rex=-.52, rout=.10),
    0.25: dict(ty=0, tx=.040, hy=0, lax=.04, lex=-.26, rax=0, rex=-.30),
    0.50: dict(ty=.12, tx=.055, hy=-.055, lax=-.32, lex=-.52, lout=.10, rax=.36, rex=-.24, rout=.10),
    0.75: dict(ty=0, tx=.040, hy=0, lax=0, lex=-.30, rax=.04, rex=-.26),
  }),
}
# The crowd draws hinges only (shoulder, elbow, lean, head turn), so these key nothing else.
CROWD = {
  'civicIdle': (7.0, True, {
    0.0: dict(tx=.03, hy=0, lax=.02, lex=-.18, rax=.02, rex=-.18),
    1.8: dict(tx=.05, hy=.34, lax=.06, lex=-.24, rax=-.02, rex=-.20),
    3.4: dict(tx=.02, hy=.10, lax=-.04, lex=-.34, rax=.01, rex=-.22),
    5.2: dict(tx=.05, hy=-.30, lax=.03, lex=-.20, rax=-.06, rex=-.40),
  }),
  'civicTalk': (3.6, True, {
    0.0: dict(tx=.05, hy=0, lax=-.42, lex=-1.15, rax=.00, rex=-.30),
    0.7: dict(tx=.08, hy=-.10, lax=-.62, lex=-.95, rax=-.05, rex=-.38),
    1.5: dict(tx=.03, hy=.05, lax=-.34, lex=-1.45, rax=-.22, rex=-.85),
    2.4: dict(tx=.07, hy=.12, lax=-.20, lex=-.90, rax=-.46, rex=-1.20),
    3.0: dict(tx=.04, hy=0, lax=-.48, lex=-1.25, rax=-.12, rex=-.55),
  }),
  'civicWave': (1.8, False, {
    0.0: dict(tx=.04, hy=0, lax=-.20, lex=-.60, rax=.02, rex=-.18),
    0.45: dict(tx=-.02, lax=-2.20, lex=-.80, rax=.02, rex=-.20),
    0.75: dict(lax=-2.30, lex=-1.35),
    1.05: dict(lax=-2.20, lex=-.70),
    1.35: dict(lax=-2.28, lex=-1.25),
    1.8: dict(tx=.05, lax=-.42, lex=-1.15),
  }),
  'civicWork': (5.0, True, {
    0.0: dict(tx=.20, hy=-.08, lax=-.55, lex=-1.20, rax=-.50, rex=-1.30),
    0.8: dict(tx=.24, hy=-.12, lax=-.72, lex=-.80, rax=-.46, rex=-1.38),
    1.6: dict(tx=.19, hy=.02, lax=-.50, lex=-1.25, rax=-.76, rex=-.75),
    2.4: dict(tx=.23, hy=.10, lax=-.68, lex=-.90, rax=-.48, rex=-1.30),
    3.4: dict(tx=.04, hy=.30, lax=-.30, lex=-.90, rax=-.20, rex=-.60),
    4.2: dict(tx=.18, hy=.02, lax=-.60, lex=-1.10, rax=-.62, rex=-1.05),
  }),
  'civicWalk': (1.0, True, {
    0.00: dict(lax=.40, lex=-.30, rax=-.36, rex=-.62),
    0.25: dict(lax=.04, lex=-.36, rax=0, rex=-.40),
    0.50: dict(lax=-.36, lex=-.62, rax=.40, rex=-.30),
    0.75: dict(lax=0, lex=-.40, rax=.04, rex=-.36),
  }),
}
# Which channels a clip writes. A walk leaves the pelvis and legs to the gait; a crowd clip holds hinges only.
ALL = ['px', 'py', 'ry', 'rz', 'tx', 'ty', 'tz', 'hx', 'hy', 'hz', 'lax', 'lout', 'lin', 'lex', 'rax', 'rout', 'rin', 'rex']
HINGES = ['tx', 'hy', 'lax', 'lex', 'rax', 'rex']
MASK = {'walk': ['tx', 'ty', 'hy', 'lax', 'lout', 'lex', 'rax', 'rout', 'rex'], 'civicWalk': ['lax', 'lex', 'rax', 'rex']}

def clips():
    for group, table in (('named', NAMED), ('crowd', CROWD)):
        for name, (seconds, loop, keys) in table.items():
            mask = MASK.get(name, ALL if group == 'named' else HINGES)
            yield name, seconds, loop, mask, {t: {**BASE, **v} for t, v in keys.items()}
