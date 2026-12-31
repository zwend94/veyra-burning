// What fitted modules look like. Guns sit on the hull's own gun mounts; other parts are anchored to points
// read off the stock hull, so every hull takes them without per-hull tables.
import { C } from './core.js';

const H = Math.PI / 2, F = { flat: true };
const tube = (k, x, y, z, r, len, c, o = {}) => k.cyl(x, y, z, r, r, len, c, { rx: H, seg: 8, ...o });
const lit = (k, x, y, z, w, h, d, c) => k.box(x, y, z, w, h, d, c, { glow: 1.5 });

// z is the muzzle end of the stock mount; barrels run forward of it and the breech sits behind
const GUNS = {
  needle: (k, x, y, z) => { tube(k, x, y, z - .6, .045, 1.6, C.steel); for (let i = 0; i < 4; i++) tube(k, x, y, z - .15 - i * .26, .085, .07, C.dark); },
  lance: (k, x, y, z) => { tube(k, x, y, z - .9, .1, 2.2, C.dark); for (const d of [-1, 1]) k.box(x + d * .13, y, z - .8, .05, .08, 1.8, C.steel, F); lit(k, x, y, z - 2.02, .1, .1, .06, 0xfff0c0); },
  flak: (k, x, y, z) => { k.cyl(x, y, z - .35, .26, .14, .7, C.dark, { rx: -H, seg: 8 }); k.tor(x, y, z - .7, .24, .035, 0xff9a4a, { seg: 10, rs: 3, glow: 1.2 }); },
  rotary: (k, x, y, z) => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; tube(k, x + Math.cos(a) * .12, y + Math.sin(a) * .12, z - .55, .032, 1.4, C.steel, { seg: 5 }); } tube(k, x, y, z - 1.2, .17, .08, C.dark); tube(k, x, y, z - .2, .19, .5, C.dark); },
  slug: (k, x, y, z) => { for (const d of [-1, 1]) k.box(x, y + d * .12, z - .9, .2, .08, 2.4, C.dark, F); for (let i = 0; i < 4; i++) { k.box(x, y, z - .3 - i * .45, .24, .34, .1, C.steel, F); lit(k, x, y, z - .52 - i * .45, .06, .1, .05, 0xbfe6ff); } },
  shrapnel: (k, x, y, z) => { k.box(x, y, z - .3, .56, .2, .6, C.dark, F); for (let i = -2; i <= 2; i++) tube(k, x + i * .105, y, z - .7, .038, .25, C.steel, { seg: 6 }); },
  cutter: (k, x, y, z) => { for (const d of [-1, 1]) k.box(x + d * .15, y, z - .55, .07, .12, 1.1, C.steel, { ry: d * .09, flat: true }); lit(k, x, y, z - 1.0, .14, .05, .08, 0x9dffb0); },
  longwave: (k, x, y, z) => { tube(k, x, y, z - .8, .05, 2.0, C.steel); k.cyl(x, y, z - 1.85, .2, .06, .25, C.steel, { rx: -H, seg: 10 }); lit(k, x, y, z - 1.95, .08, .08, .04, 0x9ad8ff); },
  coldbore: (k, x, y, z) => { tube(k, x, y, z - .6, .09, 1.4, C.steel); for (let i = 0; i < 6; i++) k.box(x, y, z - .1 - i * .18, .34, .03, .07, C.bone, F); },
  linked: (k, x, y, z) => { for (const d of [-1, 1]) tube(k, x + d * .11, y, z - .6, .06, 1.4, C.steel); k.box(x, y, z - .2, .36, .16, .5, C.dark, F); },
  courtfire: (k, x, y, z) => { tube(k, x, y, z - .75, .075, 1.9, 0x6a5a86); for (let i = 0; i < 3; i++) k.tor(x, y, z - .5 - i * .42, .14, .028, C.gold, { seg: 10, rs: 3 }); lit(k, x, y, z - 1.72, .08, .08, .05, 0xe8c8ff); },
};
const SHIELD_GLOW = { barrier: 0, quickscreen: 0x6fe8ff, deepwell: 0x5a8cff, cycler: 0x63ffc0, hardlight: 0xffffff, convoyward: 0xffc060, courtveil: 0xc79bff, skimfield: 0x9ad8ff };

export const GUN_ART = Object.freeze(Object.keys(GUNS));
// Parts worth drawing from a fitting's module ids, or null when the hull looks stock
export function visibleFit(mods) {
  if (!mods) return null;
  const v = {};
  if (GUNS[mods.weapon]) v.weapon = mods.weapon;
  for (const [slot, stock] of [['armour', 'guard'], ['shield', 'barrier'], ['sensors', 'array']]) if (mods[slot] && mods[slot] !== stock) v[slot] = mods[slot];
  return Object.keys(v).length ? v : null;
}
// Points on the stock hull: the nose, the highest spot on the spine and the widest spot on each side
export function anchors(geo) {
  const p = geo.attributes.position; let nose = 0, spine = -1, left = 0, right = 0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    if (Math.abs(x) < .5) { if (p.getZ(i) < p.getZ(nose)) nose = i; if (Math.abs(p.getZ(i)) < 2.2 && (spine < 0 || p.getY(i) > p.getY(spine))) spine = i; }
    if (x < p.getX(left)) left = i; if (x > p.getX(right)) right = i;
  }
  const at = i => [p.getX(i), p.getY(i), p.getZ(i)];
  return { nose: at(nose), spine: at(Math.max(0, spine)), left: at(left), right: at(right) };
}
export function dressFittings(k, hull, fit, stockGeo) {
  const gun = GUNS[fit.weapon];
  if (gun) for (const [x, y, z] of hull.guns) gun(k, x, y, z);
  const a = anchors(stockGeo);
  if (fit.armour) {   // bolted nose cap and cheek plates, proud of the stock skin
    const [, y, z] = a.nose;
    for (const s of [-1, 1]) { k.box(s * .24, y - .04, z + .65, .09, .3, 1.3, 0x6c7078, { ry: s * .2, flat: true }); for (let i = 0; i < 3; i++) k.box(s * (.34 - i * .05), y - .04, z + .2 + i * .4, .06, .07, .07, C.bone, F); }
    if (fit.armour === 'ramprow') k.cyl(0, y - .04, z - .1, .16, .01, .7, 0x8a8f99, { rx: -H, seg: 6 });
  }
  if (fit.shield) {   // emitter beads at both extremities
    const c = SHIELD_GLOW[fit.shield] || 0x59d8ff;
    for (const [x, y, z] of [a.left, a.right]) { k.box(x, y, z, .2, .16, .5, C.dark, F); lit(k, x, y + .1, z, .12, .07, .34, c); }
  }
  if (fit.sensors) {   // a dish on a short mast
    const [x, y, z] = a.spine;
    k.cyl(x, y + .18, z, .035, .05, .36, C.steel, { seg: 6 }); k.cyl(x, y + .42, z, .3, .07, .12, C.bone, { seg: 10 }); lit(k, x, y + .52, z, .06, .08, .06, C.engine);
  }
}
