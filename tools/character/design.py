"""Character designs: which modules a recipe wears, and how densely each tier builds them."""
import numpy as np
import parts as P
TIERS = [
    dict(tier=0, round=18, high=9, front=4, front_high=5, strap=8, skirt=4, panel=8, dot=5, arm_round=9, arm_long=8, plate=6, plate_high=3, sash=2, boot=4, foot=5, foot_round=8, leg=6, cap=18, cap_rows=5, locks=[], lock_steps=4, lock_seg=3, knot=0, beard=14, beard_size=1.2, brow=0, eye=6),
    dict(tier=1, round=22, high=11, front=5, front_high=7, strap=9, skirt=5, panel=10, dot=6, arm_round=11, arm_long=10, plate=7, plate_high=4, sash=2, boot=5, foot=6, foot_round=9, leg=7, cap=26, cap_rows=6, locks=[(16, .02, .020, .0030)], lock_steps=5, lock_seg=3, knot=4, beard=50, beard_size=1.2, brow=0, eye=8),
    dict(tier=2, round=30, high=14, front=7, front_high=9, strap=12, skirt=7, panel=14, dot=6, arm_round=14, arm_long=17, plate=9, plate_high=5, sash=3, boot=9, foot=9, foot_round=12, leg=12, cap=36, cap_rows=8, locks=[(30, .0, .0145, .0024), (22, .0, .0130, .0024)], lock_steps=6, lock_seg=4, knot=6, beard=180, beard_size=1.1, brow=0, eye=12),
    dict(tier=3, round=48, high=24, front=9, front_high=14, strap=20, skirt=11, panel=24, dot=9, arm_round=20, arm_long=32, plate=15, plate_high=7, sash=4, boot=14, foot=14, foot_round=16, leg=16, cap=44, cap_rows=9, locks=[(46, .0, .0125, .0017), (40, .0, .0110, .0017), (34, .0, .0100, .0017)], lock_steps=8, lock_seg=4, knot=8, beard=330, beard_size=1.0, brow=24, eye=20),
]
def lord_malek(human, head, pal, D):
    coat, S = P.tailcoat(pal, D); neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); out = [*coat]
    if D['tier']: out += P.buttons(S, pal, D)
    if D['tier'] >= 2: out += P.measure_ticks(S, pal, D)
    for s in 'LR': out += P.sleeve(s, pal, D, under=pal['stock']) + P.boots(s, pal, D)
    out += P.pauldron('L', pal, D) + P.epaulette('R', S, pal, D) + P.belt(S, pal, D) + P.tally_rods(S, pal, D) + P.sash(S, pal, D) + P.trousers(human, pal, D) + P.collar(human, neck, pal, D)
    out += head.hair_swept_knot(pal, D) + head.eyes(pal, D) + [head.mouth_bag()]; face = head.beard(pal, D) + ([head.brows(pal, D)] if D['brow'] else [])
    return [p for p in out if p], face
def carnivorous(human, head, pal, D):
    """The pilot: open flight jacket, wound scarf, lift pack, one plated shoulder."""
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); coat, S = P.tailcoat(pal, D, .97, .30, hem=.66, lap=False, trim='cloth'); out = [*coat] + P.open_front(S, pal, D) + P.scarf(neck, S, pal, D) + P.boost_pack(S, pal, D)
    for s in 'LR': out += P.sleeve(s, pal, D, .97, trim='cloth', under=pal['front']) + P.boots(s, pal, D)
    out += P.pauldron('L', pal, D, 2, ticks=False, size=.80) + P.belt(S, pal, D) + P.pouches(S, pal, D) + P.trousers(human, pal, D) + head.hair_crop(pal, D) + head.eyes(pal, D) + [head.mouth_bag()]
    return [p for p in out if p], [head.brows(pal, {**D, 'brow': D['brow'] or 9, 'brow_size': 1 if D['brow'] else 1.7})]
def odessa(human, head, pal, D):
    """The shipwright: long teal work coat open over a cream shirt, rust scarf, silver knot, belt of small tools."""
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); narrow = [(y, rx * (1 - .10 * np.exp(-((y - 1.08) / .10) ** 2) + .05 * np.exp(-((y - .90) / .10) ** 2)), rz, cz) for y, rx, rz, cz in P.COAT]
    coat, S = P.tailcoat(pal, D, .93, .22, hem=.56, lap=False, trim='cloth', table=narrow); out = [*coat] + P.open_front(S, pal, D) + P.scarf(neck, S, pal, D)
    for s in 'LR': out += P.sleeve(s, pal, D, .92, trim='cloth', under=pal['front']) + P.boots(s, pal, D)
    out += P.belt(S, pal, D) + P.pouches(S, pal, D) + P.tally_rods(S, pal, D, -.72) + P.trousers(human, pal, D) + head.hair_swept_knot(pal, D) + head.eyes(pal, D) + [head.mouth_bag()]
    return [p for p in out if p], [head.brows(pal, {**D, 'brow': D['brow'] or 9, 'brow_size': 1 if D['brow'] else 1.5})]
def tamsin(human, head, pal, D):
    """The yard mechanic: short slate work jacket with ochre trim, patch pockets, gloves, pouches, goggles on the brow, red ponytail."""
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); narrow = [(y, rx * (1 - .12 * np.exp(-((y - 1.07) / .10) ** 2) + .07 * np.exp(-((y - .91) / .09) ** 2)), rz, cz) for y, rx, rz, cz in P.COAT]
    coat, S = P.tailcoat(pal, D, .93, .20, hem=.855, lap=False, trim='cloth', table=narrow); out = [*coat] + P.open_front(S, pal, D) + P.stand_collar(neck, pal, D) + P.chest_pockets(S, pal, D)
    for s in 'LR': out += P.sleeve(s, pal, D, .90, trim='cloth') + P.boots(s, pal, D) + P.bracer(s, pal, D, 1.02, .188, .250)
    out += P.belt(S, pal, D) + P.pouches(S, pal, D, ((1.05, .955), (-1.05, .955), (2.1, .950))) + P.tally_rods(S, pal, D, -1.55) + P.trousers(human, pal, D)
    out += head.hair_ponytail(pal, D, pal['trim']) + head.brow_goggles(pal, D, pal['metal'], pal['lens'], pal['belt']) + head.eyes(pal, D) + [head.mouth_bag()]
    return [p for p in out if p], [head.brows(pal, {**D, 'brow': D['brow'] or 9, 'brow_size': .9 if D['brow'] else 1.4})]
def brannik(human, head, pal, D):
    """The horned smith: rolled shirt sleeves on bare forearms, a riveted leather apron, a hammer at the hip."""
    broad = [(y, rx * (1 + .06 * np.exp(-((y - 1.34) / .09) ** 2) + .05 * np.exp(-((y - 1.05) / .12) ** 2)), rz * (1 + .10 * np.exp(-((y - 1.15) / .2) ** 2)), cz) for y, rx, rz, cz in P.COAT]
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); coat, S = P.tailcoat(pal, D, 1.14, .10, hem=.85, lap=False, trim='cloth', table=broad); out = [*coat] + P.open_front(S, pal, D) + P.stand_collar(neck, pal, D, .75, 1.470, 1.505)
    for s in 'LR': out += P.rolled_sleeve(s, pal, D, 1.12) + P.bare_forearm(s, pal, D, 1.16, 1.12) + P.bracer(s, pal, D, 1.13, *((.178, .250) if D['tier'] else (.170, .236))) + P.boots(s, pal, D)
    out += P.apron(S, pal, D) + P.hammer(S, pal, D) + P.pouches(S, pal, D, ((1.25, .945), (-2.0, .945), (2.2, .945))) + P.trousers(human, pal, D)
    out += head.horns(D, pal['bone'], pal['bone_dark']) + head.eyes(pal, D) + [head.mouth_bag()]
    return [p for p in out if p], [head.brows(pal, {**D, 'brow': D['brow'] or 11, 'brow_size': 1.15 if D['brow'] else 1.8})]
def sable(human, head, pal, D):
    """The Sump medic: long black tailcoat edged and lined in dark red, red waist sash, black gloves, long loose hair."""
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); narrow = [(y, rx * (1 - .14 * np.exp(-((y - 1.07) / .10) ** 2) + .06 * np.exp(-((y - .90) / .10) ** 2)), rz, cz) for y, rx, rz, cz in P.COAT]
    coat, S = P.tailcoat(pal, D, .93, .26, hem=.50, lap=False, trim='cloth', table=narrow); out = [*coat] + P.open_front(S, pal, D) + P.stand_collar(neck, pal, D, .62, 1.480, 1.548)
    for s in 'LR': out += P.sleeve(s, pal, D, .90, trim='cloth') + P.boots(s, pal, D) + P.bracer(s, pal, D, 1.05, .180, .250)
    out += P.waist_sash(S, pal, D) + P.pouches(S, pal, D, ((-1.30, .945), (-1.85, .945))) + P.buttons(S, pal, D, 3, .52, -.52, 1.10, 1.30) + P.trousers(human, pal, D)
    out += head.hair_long(pal, D, S) + head.eyes(pal, D) + [head.mouth_bag()]
    return [p for p in out if p], [head.brows(pal, {**D, 'brow': D['brow'] or 9, 'brow_size': .9 if D['brow'] else 1.4})]
def varro(human, head, pal, D):
    """The commander: a lapped sand greatcoat with service buttons, rust collar edge and sash, one rust shoulder plate, cropped silver hair."""
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); cut = [(y, rx * (1 - .07 * np.exp(-((y - 1.07) / .10) ** 2) + .05 * np.exp(-((y - .90) / .10) ** 2)), rz, cz) for y, rx, rz, cz in P.COAT]
    coat, S = P.tailcoat(pal, D, .99, .16, hem=.44, trim='cloth', table=cut); out = [*coat] + P.stand_collar(neck, pal, D, .40, 1.480, 1.540)
    if D['tier']: out += P.buttons(S, pal, D)
    for s in 'LR': out += P.sleeve(s, pal, D, .96, trim='cloth') + P.boots(s, pal, D) + P.bracer(s, pal, D, 1.06, .185, .250)
    out += P.pauldron('R', pal, D, 2, ticks=False, size=.92) + P.epaulette('L', S, pal, D) + P.waist_sash(S, pal, D, knot=-.62) + P.trousers(human, pal, D) + head.hair_crop(pal, D, crown=(.30, .55, -.78), body=.009, reach=.24, wide=.72) + head.eyes(pal, D) + [head.mouth_bag()]
    return [p for p in out if p], [head.brows(pal, {**D, 'brow': D['brow'] or 9, 'brow_size': 1 if D['brow'] else 1.5})]
def mara(human, head, pal, D):
    """The relay operator: a sea-green field jacket with patch pockets, a sand scarf, jaw-length hair under a headset, a slate on the forearm."""
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y)); narrow = [(y, rx * (1 - .10 * np.exp(-((y - 1.07) / .10) ** 2) + .07 * np.exp(-((y - .91) / .09) ** 2)), rz, cz) for y, rx, rz, cz in P.COAT]
    coat, S = P.tailcoat(pal, D, .94, .16, hem=.78, lap=False, trim='cloth', table=narrow); out = [*coat] + P.open_front(S, pal, D) + P.scarf(neck, S, pal, D) + P.chest_pockets(S, pal, D)
    for s in 'LR': out += P.sleeve(s, pal, D, .92, trim='cloth', under=pal['front']) + P.boots(s, pal, D)
    out += P.forearm_slate('L', pal, D) + P.belt(S, pal, D) + P.pouches(S, pal, D, ((1.05, .955), (-1.15, .955), (-1.75, .950))) + P.trousers(human, pal, D)
    out += head.hair_long(pal, D, S, end=1.515) + head.headset(pal, D) + head.eyes(pal, D) + [head.mouth_bag()]
    return [p for p in out if p], [head.brows(pal, {**D, 'brow': D['brow'] or 9, 'brow_size': .95 if D['brow'] else 1.4})]
def marsh(human, head, pal, D):
    """Canopy grower: olive long coat, tan work shirt, broad brown hat, gray beard."""
    from worlds import hat
    from types import SimpleNamespace
    neck = lambda a, y: head.neck(np.asarray(a), np.asarray(y))
    coat, S = P.tailcoat(pal, D, 1.02, .21, hem=.59, lap=False, trim='cloth')
    out = [*coat] + P.open_front(S, pal, D) + P.stand_collar(neck, pal, D, .65, 1.480, 1.524) + P.chest_pockets(S, pal, D)
    for s in 'LR':
        out += P.sleeve(s, pal, D, 1.00, trim='cloth', under=pal['front']) + P.boots(s, pal, D)
    out += P.belt(S, pal, D) + P.pouches(S, pal, D, ((1.45, .955), (-1.35, .955))) + P.trousers(human, pal, D)
    if D['tier']: out += P.buttons(S, pal, D, 3, .36, -.34, 1.08, 1.30)
    # Reuse the existing curved brim construction, which clears the hair at every tier.
    a = SimpleNamespace(PAL=pal, dirs=lambda a,e: np.stack([np.sin(a)*np.cos(e), np.sin(e), np.cos(a)*np.cos(e)], -1))
    out += head.hair_crop(pal, D, crown=(.18, .55, -.76), body=.008, reach=.24) + hat(a, head, D, .038, lambda f: .083 + .013*np.cos(f), lambda f: .018 + .009*np.cos(f)) + head.eyes(pal, D) + [head.mouth_bag()]
    face = head.beard(pal, D) + [head.brows(pal, {**D, 'brow': D['brow'] or 10, 'brow_size': 1.1 if D['brow'] else 1.6})]
    return [p for p in out if p], face

DESIGNS = {'marsh': marsh, 'varro': varro, 'mara': mara, 'sable': sable, 'lord-malek': lord_malek, 'carnivorous': carnivorous, 'odessa': odessa, 'tamsin': tamsin, 'brannik': brannik}
