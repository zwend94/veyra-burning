// Eight original equipment families, authored once here and shared by the
// hero rig, the live Gear-tab preview and item thumbnails (icons.js): the
// same Kit calls build whatever draws the item, so there is one source
// model per family, not three. Each piece(k,...) only adds primitives to
// the Kit it is given; placement (which joint, which offset) stays with
// the caller, so equipment-appearance.js keeps the exact joint anchoring
// already covered by tests/equipment-appearance.mjs and QA.
//
// v is the 0/1/2 variant from equipmentVisual() (hash of the item id, or an
// explicit override). A/B/E are the base/trim/glow colours for the item's
// origin (EQUIPMENT_PALETTES). accent(k,x,y,z,w,h,d) draws a small flat
// (non-jittered) box in the glow colour, same helper equipment-appearance.js
// already used for the trim highlight.
const accent = (k, x, y, z, w, h, d, E) => k.box(x, y, z, w, h, d, E, { flat: true });
const strap = (k, x, y, z, w, h, d, c, ry = 0) => k.box(x, y, z, w, h, d, c, { ry });

// 1. Headwear (slot 'head'): sealed dome, hood, or wide travel hat.
export function headwear(k, v, A, B, E) {
  if (v === 0) {
    k.sph(0, .17, -.016, .155, .145, .15, A, { seg: 12 });
    k.box(0, .13, -.09, .22, .115, .08, B);
    for (const s of [-1, 1]) k.cyl(s * .1, .155, -.02, .014, .014, .05, B, { seg: 6, rx: Math.PI / 2 });
    strap(k, 0, .095, -.03, .17, .028, .02, B);
  }
  if (v === 1) {
    k.taper(0, .18, -.014, .255, .17, .245, .78, .8, A);
    for (const s of [-1, 1]) k.box(s * .111, .09, -.003, .055, .16, .16, B);
    k.box(0, .065, -.04, .19, .03, .05, B);
  }
  if (v === 2) {
    k.taper(0, .192, -.01, .27, .12, .24, .45, .7, A);
    k.box(0, .13, -.10, .23, .14, .095, B);
    k.tor(0, .258, -.01, .19, .012, B, { seg: 10, rs: 4, rx: Math.PI / 2 });
  }
  accent(k, 0, .207, .105, .045, .012, .014, E);
}

// 2. Visors (slot 'visor'): brow strip, side goggles, or full faceshield.
export function visor(k, v, A, B, E) {
  if (v === 0) {
    k.box(0, .15, .109, .21, .048, .025, A);
    k.box(0, .151, .126, .17, .029, .012, B);
    accent(k, 0, .15, .137, .10, .012, .007, E);
    k.cyl(0, .15, .121, .009, .009, .22, A, { seg: 6, rz: Math.PI / 2 });
  }
  if (v === 1) {
    for (const s of [-1, 1]) {
      k.box(s * .057, .145, .125, .085, .064, .035, A);
      accent(k, s * .057, .145, .144, .06, .033, .008, E);
    }
    k.box(0, .145, .128, .025, .02, .018, B);
  }
  if (v === 2) {
    k.taper(0, .122, .132, .195, .11, .055, .76, .9, A);
    accent(k, 0, .155, .165, .14, .012, .008, E);
    k.box(0, .095, .14, .2, .022, .03, B);
  }
}

// 3. Coats (slot 'coat'): longcoat, sleeveless harness, or layered battle-coat.
export function coatTorso(k, v, A, B, E) {
  if (v === 0) {
    k.taper(0, .31, .105, .30, .34, .105, .75, .85, A);
    k.box(0, .28, .174, .15, .12, .024, B);
    k.box(0, .19, .14, .31, .022, .11, B);
  }
  if (v === 1) {
    k.box(0, .22, .168, .08, .065, .014, B);
    k.box(0, .38, .159, .032, .16, .02, B);
    for (const s of [-1, 1]) strap(k, s * .15, .3, .12, .028, .34, .03, B, s * .12);
  }
  if (v === 2) {
    k.taper(0, .36, .095, .322, .23, .11, .53, .8, A);
    for (const y of [.17, .23, .29]) k.box(0, y, .145, .24, .041, .023, B);
    for (const s of [-1, 1]) k.box(s * .175, .4, .08, .07, .05, .1, B);
  }
  accent(k, 0, .455, .145, .08, .012, .012, E);
}
export function coatSleeve(k, v, A, B, E) {
  if (v === 0) {
    k.taper(0, -.041, 0, .20, .13, .19, .7, .8, A);
    accent(k, 0, -.03, .10, .07, .025, .012, E);
  }
  if (v === 2) {
    k.taper(0, -.041, 0, .20, .13, .19, .7, .8, A);
    k.box(0, .055, 0, .215, .045, .2, B);
    accent(k, 0, -.03, .10, .07, .025, .012, E);
  }
}

// 4. Armor (slot 'legs'): padded trousers, plated greaves, or reinforced guards.
export function legThigh(k, v, A, B, E) {
  k.taper(0, -.17, .055, .15, .23, .08, .82, .75, A);
  k.box(0, -.23, .102, .09, .055, .014, B);
  if (v === 2) k.box(0, -.1, .09, .145, .05, .07, B);
}
export function legShin(k, v, A, B, E) {
  k.box(0, -.16, .065, .115, .19, .052, A);
  accent(k, 0, -.08, .097, .045, .012, .008, E);
  if (v === 2) for (const y of [-.12, -.2]) k.box(0, y, .088, .1, .02, .015, B);
}

// 5. Boots (slot 'boots'): simple wedge, ankle-wrapped, or spurred combat boot.
export function boots(k, v, A, B, E) {
  k.taper(0, -.055, .044, .15, .13, .265, .78, .8, A);
  k.box(0, -.113, .043, .155, .025, .26, B);
  k.box(0, -.12, .17, .16, .018, .03, B);
  if (v === 1) k.box(0, -.052, .124, .122, .048, .10, B);
  else if (v === 2) { accent(k, 0, -.045, .18, .085, .02, .012, E); k.box(0, .02, .05, .13, .035, .18, B); }
}

// 6. Backpacks (slot 'back'): satchel, twin tanks, or wide field pack.
export function backpack(k, v, A, B, E) {
  if (v === 0) {
    k.taper(0, .31, -.24, .29, .32, .15, .70, .82, A);
    k.box(0, .35, -.33, .19, .14, .04, B);
    k.box(0, .2, -.31, .22, .09, .03, B);
  }
  if (v === 1) {
    for (const s of [-1, 1]) k.cyl(s * .078, .29, -.225, .068, .074, .29, A, { seg: 10 });
    k.box(0, .39, -.30, .19, .1, .04, B);
    k.box(0, .23, -.26, .24, .035, .035, B);
  }
  if (v === 2) {
    k.taper(0, .29, -.24, .36, .38, .10, .50, .85, A);
    k.box(0, .44, -.303, .20, .075, .04, B);
    for (const s of [-1, 1]) k.box(s * .155, .25, -.22, .07, .16, .09, B);
  }
  accent(k, 0, .224, -.32, .10, .017, .012, E);
}

// 7. Gloves (slot 'hands'): wraps, fingerless with knuckle guard, or gauntlet.
export function glove(k, v, A, B, E) {
  k.cyl(0, -.204, 0, .063, .065, .14, A, { seg: 8 });
  k.box(0, -.205, .06, .085, .09, .026, B);
  if (v === 0) accent(k, 0, -.217, .077, .04, .016, .008, E);
  if (v === 1) { k.box(0, -.245, .065, .08, .02, .03, B); accent(k, 0, -.26, .08, .07, .014, .01, E); }
  if (v === 2) { k.cyl(0, -.165, 0, .07, .075, .09, B, { seg: 8 }); accent(k, 0, -.12, .01, .03, .09, .07, E); }
}

// 8. Accessories (slots 'neck', 'charm', 'relic', 'ring', 'offhand', 'utility'):
// one worn-trinket design language, varied per slot and per variant.
export function pendant(k, v, A, B, E, slot) {
  const y = slot === 'neck' ? .48 : slot === 'charm' ? .42 : .28, x = slot === 'relic' ? .105 : 0;
  k.tor(x, y, .133, .036 + v * .008, .011, B, { seg: 10, rs: 4 });
  k.sph(x, y, .153, .035, .047, .022, A, { seg: 8 });
  accent(k, x, y, .167, .02, .021, .008, E);
  if (v === 2) k.tor(x, y, .15, .02, .005, E, { seg: 8, rs: 3 });
}
export function ring(k, v, A, B, E) {
  k.tor(.027, -.294, .025, .022, .006, B, { seg: 9, rs: 4 });
  accent(k, .027, -.280, .04, .018, .015, .012, E);
}
export function pouch(k, v, A, B, E) {
  k.box(0, -.145, .074, .105, .125, .052, A);
  k.taper(0, -.15, .109, .087, .095, .032, .75, .85, B);
  accent(k, 0, -.12, .133, .065, .028, .008, E);
  if (v === 1) k.box(0, -.09, .085, .09, .02, .04, B);
}

// slot -> family key, for icons.js to find a representative render.
export const FAMILY_OF_SLOT = {
  head: 'headwear', visor: 'visors', coat: 'coats', legs: 'armor', boots: 'boots',
  back: 'backpacks', hands: 'gloves', neck: 'accessories', charm: 'accessories',
  relic: 'accessories', ring: 'accessories', offhand: 'accessories', utility: 'accessories',
};
// One self-contained piece per family/slot, for a standalone thumbnail (icons.js):
// assembles the same functions above into a centred, single-view silhouette.
export function drawIcon(k, slot, v, A, B, E) {
  if (slot === 'head') return headwear(k, v, A, B, E);
  if (slot === 'visor') return visor(k, v, A, B, E);
  if (slot === 'coat') { coatTorso(k, v, A, B, E); if (v !== 1) coatSleeve(k, v, A, B, E); return; }
  if (slot === 'legs') { legThigh(k, v, A, B, E); if (v !== 1) legShin(k, v, A, B, E); return; }
  if (slot === 'boots') return boots(k, v, A, B, E);
  if (slot === 'back') return backpack(k, v, A, B, E);
  if (slot === 'hands') return glove(k, v, A, B, E);
  if (slot === 'ring') return ring(k, v, A, B, E);
  if (slot === 'offhand' || slot === 'utility') return pouch(k, v, A, B, E);
  return pendant(k, v, A, B, E, slot);
}
