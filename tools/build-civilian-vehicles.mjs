// Civilian street craft for Veyra: a cab, a flatbed hauler and a crew bus.
// Blunt, practical hover vehicles with operator stripes, open glazing onto a
// furnished cabin and lights that show heading. Three detail levels, one
// envelope. Nose toward -Z, resting on its skids at y=0, metres.
// node tools/build-civilian-vehicles.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { workshop, C, GLOW, METAL } from './asset-shapes.mjs';
import { P } from './build-frontage-assets.mjs';

const V = { cab:0xd39a32, cabDeep:0x9b6c22, hauler:0x55705f, haulerDeep:0x394d41, bus:0x3f6d82, busDeep:0x2a4a5a,
  cream:0xd8cfb4, ink:0x17191f, glass:0x3b6472, seat:0x6a3f3a, engine:0x59d8ff, tail:0xff5a48, head:0xfff0c4 };

function kit(p, detail) {
  const box = (x0,x1,y0,y1,z0,z1,c,o) => p.box(x0,x1,y0,y1,z0,z1,c,o);
  const metal = (x0,x1,y0,y1,z0,z1,c,o={}) => p.box(x0,x1,y0,y1,z0,z1,c,{ ...o, bucket: METAL });
  const glow = (x0,x1,y0,y1,z0,z1,c) => p.box(x0,x1,y0,y1,z0,z1,c,{ bucket: GLOW });
  // Side profile [y,z] extruded across the width.
  const hull = (x0,x1,pts,c,o) => p.prism('x', pts, x0, x1, c, o);
  // Lift pod: drum on the belly with a glowing ring, and a skid foot.
  function pod(x, z, r) {
    const n = [6, 10, 16][detail];
    p.prism('y', p.ngon(x, z, r, n), .2, .5, P.dark, { bucket: METAL });
    p.prism('y', p.ngon(x, z, r*.78, n), .14, .2, V.engine, { bucket: GLOW });
    if (detail) p.prism('y', p.ngon(x, z, r*1.08, n), .34, .4, P.steel, { bucket: METAL, caps: [false, false] });
    metal(x - .05, x + .05, 0, .16, z - r*.9, z + r*.9, P.dark);
    box(x - r*1.1, x + r*1.1, .5, .56, z - r*.8, z + r*.8, P.dark); // fender: the same extent at every level
  }
  function thruster(x, y, z, r) {
    const n = [6, 10, 16][detail];
    p.prism('z', p.ngon(x, y, r, n), z - .34, z, P.steel, { bucket: METAL });
    p.prism('z', p.ngon(x, y, r*.72, n), z, z + .03, V.engine, { bucket: GLOW });
    if (detail > 1) for (const k of [-.24, -.12]) p.prism('z', p.ngon(x, y, r*1.07, n), z + k, z + k + .04, P.dark, { caps: [false, false] });
  }
  function seat(x, y, z) {
    box(x - .22, x + .22, y, y + .1, z - .2, z + .22, V.seat, { bevel: detail ? .03 : 0 });
    box(x - .22, x + .22, y + .1, y + .66, z + .14, z + .24, V.seat, { bevel: detail ? .03 : 0 });
    if (detail > 1) box(x - .12, x + .12, y + .66, y + .82, z + .15, z + .23, V.seat, { bevel: .03 });
  }
  const pillar = (x, y0, y1, z0, z1, c) => { for (const s of [-1, 1]) p.ribbon([s*x, y0, z0], [s*x, y1, z1], .09, [1,0,0], c, 0); };
  return { box, metal, glow, hull, pod, thruster, seat, pillar };
}

export const CRAFT = {
  'civic-skycab': { title: 'Civic skycab', build(p, k, detail) {
    // Tub, nose and tail.
    k.hull(-1.05, 1.05, [[.45,-1.9],[.45,1.9],[1.05,2.15],[1.2,1.3],[1.15,-1.2],[.8,-2.3],[.55,-2.3]], V.cab);
    k.box(-1.08, 1.08, .86, .96, -1.6, 1.8, V.ink);
    for (let i = 0; i < (detail ? 14 : 7); i++) { const z = -1.4 + i*(detail ? .22 : .44); for (const x of [-1.09, 1.075]) k.box(x, x + .015, .86 + (i % 2)*.05, .91 + (i % 2)*.05, z, z + (detail ? .22 : .44), V.cream); }
    // Cabin: seats under a roof on raked pillars.
    k.seat(-.45, 1.2, -.35); for (const x of [-.45, .45]) k.seat(x, 1.2, .75);
    k.box(.2, .75, 1.2, 1.36, -.95, -.65, P.dark); k.glow(.3, .65, 1.36, 1.44, -.8, -.77, C.cool);
    k.pillar(.95, 1.18, 2.2, -1.25, -.75, V.cab); k.pillar(.98, 1.18, 2.2, .25, .25, V.cab); k.pillar(.95, 1.18, 2.2, 1.45, 1.15, V.cab);
    k.hull(-1.0, 1.0, [[2.18,-.85],[2.18,1.25],[2.32,1.05],[2.34,-.6]], V.cab);
    k.box(-.36, .36, 2.34, 2.6, -.05, .4, V.cream, { bevel: detail ? .08 : 0 }); k.glow(-.28, .28, 2.4, 2.53, -.07, -.05, V.cab);
    for (const x of [-.7, .7]) { k.glow(x - .16, x + .16, .72, .86, -2.33, -2.3, V.head); k.glow(x - .14, x + .14, .9, 1.02, 2.12, 2.15, V.tail); }
    for (const x of [-.9, .9]) for (const z of [-1.35, 1.35]) k.pod(x, z, .36);
    for (const x of [-.55, .55]) k.thruster(x, .75, 2.4, .24);
    { for (const s of [-1, 1]) p.ribbon([s*1.0, 1.16, -1.05], [s*1.2, 1.28, -1.05], .05, [0,0,1], V.ink, 0); for (const x of [-1.2, 1.2]) k.box(x - .1, x + .1, 1.22, 1.34, -1.15, -.95, V.ink, { bevel: detail ? .03 : 0 }); p.ribbon([-.75, 2.34, .9], [-.75, 2.85, 1.2], .025, [1,0,0], V.ink, 0); }
    if (detail > 1) { for (let i = 0; i < 5; i++) k.box(-.6, .6, 1.19 + i*.001, 1.2 + i*.001, 1.35 + i*.12, 1.4 + i*.12, V.ink); for (const x of [-1.07, 1.055]) { k.box(x, x + .015, .55, .8, -.3, -.27, V.ink); k.box(x, x + .015, .55, .8, .75, .78, V.ink); k.metal(x, x + .03, .76, .8, -.2, .0, P.steel); } }
  } },
  'freight-hauler': { title: 'Street freight hauler', build(p, k, detail) {
    // Cab forward, open bed behind with lashed cargo.
    k.hull(-1.15, 1.15, [[.55,-2.9],[.55,-1.2],[2.25,-1.2],[2.3,-2.2],[1.45,-2.85]], V.hauler);
    k.hull(-.98, .98, [[1.55,-2.79],[2.14,-2.26],[2.14,-2.22],[1.55,-2.75]], V.glass, { bucket: METAL });
    for (const x of [-1.16, 1.145]) k.box(x, x + .015, 1.5, 2.05, -2.15, -1.45, V.glass, { bucket: METAL });
    k.box(-1.17, 1.17, 1.05, 1.2, -2.86, -1.2, V.cream);
    k.box(-1.25, 1.25, .55, .8, -1.2, 2.8, V.haulerDeep, { bevel: detail ? .05 : 0 });
    for (const x of [-1.22, 1.14]) { k.metal(x, x + .08, 1.2, 1.28, -1.1, 2.75, P.steel); for (let i = 0; i <= (detail ? 6 : 3); i++) { const z = -1.1 + i*3.8/(detail ? 6 : 3); k.metal(x, x + .08, .8, 1.2, z, z + .07, P.dark); } }
    const crates = [[-.55,-.6,.95,.8,P.woodPale],[.55,-.55,.85,.6,V.cabDeep],[-.5,.55,.9,1.0,V.busDeep],[.55,.65,.8,.75,P.rust],[-.45,1.75,.8,.55,P.moss],[.5,1.85,1.0,.9,P.woodPale]];
    for (const [x, z, w, h, c] of crates.slice(0, detail ? 6 : 4)) { k.box(x - w/2, x + w/2, .8, .8 + h, z - w/2, z + w/2, c, { bevel: detail ? .04 : 0 });
      if (detail) for (const s of [-1, 1]) k.box(x + s*w*.3 - .04, x + s*w*.3 + .04, .8, .815 + h, z - w/2 - .012, z + w/2 + .012, V.ink);
      if (detail > 1) k.box(x - .14, x + .14, .8 + h*.4, .8 + h*.65, z + w/2 + .012, z + w/2 + .02, V.cream); }
    k.box(-.5, .5, 2.28, 2.42, -1.75, -1.35, V.ink); for (const x of [-.34, 0, .34]) k.glow(x - .09, x + .09, 2.31, 2.39, -1.78, -1.75, P.amber);
    for (const x of [-.75, .75]) { k.glow(x - .18, x + .18, .72, .92, -2.93, -2.9, V.head); k.glow(x - .16, x + .16, .6, .74, 2.8, 2.83, V.tail); }
    for (const x of [-1.0, 1.0]) for (const z of [-2.1, .2, 2.1]) k.pod(x, z, .42);
    for (const x of [-.6, .6]) k.thruster(x, .66, 3.2, .26);
    for (const s of [-1, 1]) for (const y of [1.66, 1.94]) p.ribbon([s*1.12, y, -2.2], [s*1.45, y, -2.44], .05, [0,1,0], V.ink, 0);
    for (const x of [-1.5, 1.42]) k.box(x, x + .08, 1.6, 2.0, -2.5, -2.38, V.ink, { bevel: detail ? .02 : 0 });
    p.prism('y', p.ngon(.95, -1.0, .11, detail > 1 ? 12 : 8), .8, 2.55, P.steel, { bucket: METAL });
    if (detail) { k.seat(-.45, 1.1, -1.75); }
  } },
  'crew-bus': { title: 'Crew transit bus', build(p, k, detail) {
    k.hull(-1.3, 1.3, [[.5,-3.1],[.5,3.1],[1.35,3.3],[1.4,-3.2],[.85,-3.45],[.6,-3.45]], V.bus);
    k.hull(-1.3, 1.3, [[2.45,-2.9],[2.45,3.0],[2.72,2.7],[2.75,-2.4]], V.bus);
    k.box(-1.32, 1.32, 1.2, 1.36, -3.19, 3.28, V.cream);
    for (let i = 0; i <= 6; i++) { const z = -3.0 + i; for (const x of [-1.28, 1.2]) k.box(x, x + .08, 1.36, 2.46, z, z + .1, V.busDeep); }
    for (let i = 0; i < 5; i++) for (const x of [-.72, .72]) if (detail || i % 2 === 0) k.seat(x, 1.36, -1.6 + i*.95);
    k.seat(-.6, 1.36, -2.55); k.box(.2, .95, 1.36, 1.55, -3.0, -2.75, P.dark); k.glow(.35, .8, 1.55, 1.64, -2.88, -2.85, C.cool);
    k.box(-1.2, 1.2, 2.38, 2.46, -2.8, 2.9, V.ink); for (let i = 0; i < 4; i++) k.glow(-.12, .12, 2.355, 2.38, -2.2 + i*1.35, -1.6 + i*1.35, V.head);
    k.hull(-.75, .75, [[2.45,-3.05],[2.72,-2.55],[2.72,-2.4],[2.45,-2.85]], V.ink);
    k.glow(-.55, .55, 2.52, 2.62, -2.95, -2.9, P.amber);
    for (const x of [-.95, .95]) { k.glow(x - .2, x + .2, .72, .94, -3.48, -3.45, V.head); k.glow(x - .14, x + .14, .95, 1.2, 3.29, 3.32, V.tail); }
    for (const x of [-1.05, 1.05]) for (const z of [-2.3, .0, 2.3]) k.pod(x, z, .46);
    for (const x of [-.65, .65]) k.thruster(x, .85, 3.62, .3);
    for (const s of [-1, 1]) p.ribbon([s*1.22, 2.3, -2.95], [s*1.56, 2.0, -2.93], .05, [0,0,1], V.ink, 0);
    for (const x of [-1.6, 1.52]) k.box(x, x + .08, 1.6, 2.1, -3.0, -2.86, V.ink);
    p.ribbon([1.0, 2.72, 2.4], [1.0, 3.3, 2.7], .03, [1,0,0], V.ink, 0);
    { for (const z of [-1.4, .4, 2.0]) k.box(-.7, .7, 2.72, 2.9, z, z + .8, V.cream, { bevel: .07 }); for (const x of [-1.31, 1.295]) for (let i = 0; i < 9; i++) k.box(x, x + .015, .72, 1.05, -.5 + i*.14, -.44 + i*.14, V.ink); }
    if (detail > 1) { for (const x of [-1.33, 1.31]) { k.metal(x, x + .02, 1.0, 1.06, -2.6, 2.8, P.steel); for (const z of [-2.0, -.9]) k.box(x, x + .02, .55, 1.18, z, z + .04, V.ink); } }
  } },
};

export function buildCraft(id, detail) {
  const w = workshop(id, id, { shared: true }), p = w.pen();
  CRAFT[id].build(p, kit(p, detail), detail);
  return w.encode();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL('../assets/vehicles/', import.meta.url);
  mkdirSync(root, { recursive: true });
  for (const id of Object.keys(CRAFT)) for (const [detail, suffix] of [[0, ''], [1, '-medium'], [2, '-high']]) {
    const bytes = buildCraft(id, detail);
    writeFileSync(new URL(id + suffix + '.glb', root), bytes);
    console.log(id + suffix, bytes.length);
  }
}
