// Odessa's repair bay on Halden Terrace (district frame 'g' in districts.js).
// The shell and every collider belong to the district, so they exist at once and
// never move. This module dresses the room when the player is near: parts from
// workshop-kit.js, registered CC0 props baked into the same few batches, and the
// counters that open her existing services.
import { THREE, G, packSurface } from './core.js';
import { roots } from './world.js';
import { LOOKS } from './looks.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { acquireAsset } from './asset-library.js';
import { qualityAssetId } from './asset-quality.js';
import { freeReplaced } from './static-buffers.js';
import { SURF } from './urban.js';
import * as P from './workshop-kit.js';
import { initHaldenWork, updateHaldenWork } from './halden-work.js';
import { ODESSA_BAY_SOLIDS, ODESSA_BAY_COUNTERS } from './odessa-bay-data.js';
export { ODESSA_BAY_SOLIDS };

const PI = Math.PI, C = P.PAL;
const BUILD_AT = 110, DROP_AT = 150;

// The existing small console by the projector is separate from ship services.
// It reads the running campaign rather than creating another mission/dispatch state.
const DISPATCH_AT = Object.freeze([3.15, -5.55]);
const DISPATCH_LINES = Object.freeze({
  brannik: 'Marsh has the seedlings. The next job is not going through the ordinary freight book. Brannik knows the pilots who kept the supply lanes open; ask him at the Broken Compass. No names in the repair ledger.',
  tamsin: 'Brannik has sent you to his contact. Let Tamsin explain the work in person at the Broken Compass. We can keep the repair bay open without writing down who comes through it.',
});
function dispatchRoute(missions) {
  if (G.story !== 1 || G.prologueActive || G.mode !== 'foot' || G.zone !== 'city') return null;
  const journal = missions.journal();
  const row = [...journal.active, ...journal.available].find(q => q.id === 'story' && q.zone === 'city' && q.pos);
  if (!row) return null;
  for (const id of Object.keys(DISPATCH_LINES)) {
    const pos = G.api.npcPos(id);
    if (pos && row.pos.distanceTo(pos) < .1) return { id, text: DISPATCH_LINES[id], label: row.giverName || row.place, pos: row.pos };
  }
  return null;
}
async function readWorkshopDispatch(pos) {
  const local = () => G.story === 1 && !G.prologueActive && G.mode === 'foot' && G.zone === 'city' && G.api.playerPos().distanceTo(pos) < 2.5;
  if (!local() || ui.isOpen()) return;
  const { missions } = await import('./missions.js');
  if (!local() || ui.isOpen()) return;
  const route = dispatchRoute(missions);
  if (!route) { ui.toast('No local contact dispatch is current. Check your existing mission journal.', 'info'); return; }
  ui.choose({ name: 'Workshop dispatch', sub: 'Local contact · read only', text: route.text,
    opts: [{ t: 'Track ' + route.label, f: () => {
      const current = local() && dispatchRoute(missions);
      if (!current || current.id !== route.id) return;
      G.waypoint = { zone: 'city', pos: current.pos.clone(), label: current.label, precision: 3 };
      ui.toast('Waypoint: ' + current.label, 'info');
    } }, { t: 'Leave' }] });
}


// Where Odessa's counters stand, and what each opens through existing systems.
export const ODESSA_BAY_USES = Object.freeze([
  { id: 'bench', label: 'Work at Odessa\'s bench', f: () => G.api.shop('odessa', 'bench') },
  { id: 'stores', label: 'Browse Odessa\'s parts stores', f: () => G.api.shop('odessa', 'buy') },
  { id: 'projector', label: 'Check your ship on the projector', f: () => G.api.hangar?.() },
  { id: 'stones', label: 'Strike a tolling stone', f: () => { audio.sfx('shield'); ui.toast('It rings long and low. Odessa waits for the note to die before she judges it.', 'info'); } },
  { id: 'barge', label: 'Look at the night barge', f: () => { audio.sfx('ui'); ui.toast('A night barge in oils, a little askew. Its lamp is kept lit.', 'info'); } },
].map(u => Object.freeze({ ...u, at: ODESSA_BAY_COUNTERS[u.id] })));

// Registered models: [id, x, z, quarter turns, y, scale]. Each faces +z unturned.
export const ODESSA_BAY_PROPS = Object.freeze([
  ['field-repair-station', -12.92, -6.1, 1],
  ['workshop-barrel', -12.5, 6, 0, 0, 1.35], ['workshop-barrel', -12.5, 7.2, 1, 0, 1.35], ['workshop-barrel', -12.5, -8, 2, 0, 1.35], ['workshop-barrel', 12.5, 5, 3, 0, 1.35],
  ['workshop-welding-cart', -12.82, 9, 1], ['workshop-jerrycan', -12.95, 8.2, 1],
  ['workshop-trolley', 4.5, 2.5, 0], ['workshop-tool-chest', 4.35, 2.5, 0, 1.38], ['workshop-tool-chest', 5.7, -10.65, 0, .95], ['workshop-tool-chest', -8.9, -.6, 1],
  ['workshop-stool', -3.6, -9.4, 0], ['workshop-stool', 12.2, 3.25, 1],
  ['cargo-crate', 12, -1.05, 1], ['cargo-crate', 12, .2, 1], ['cargo-crate', 12, -.95, 0, .82],
  ['command-console', 3.15, -6.95, 0], ['workshop-rack', 13.05, -3.6, 3], ['workshop-generator', 12.85, 3.95, 3], ['workshop-jerrycan', 12.95, 4.55, 3],
  ['workshop-radio', 13, 1.85, 3, .84], ['workshop-crate', -10.6, -9.95, 0],
  ['wall-cabinet', -8.1, -11.05, 0, 1.55], ['wall-cabinet', 8.1, -11.05, 0, 1.55], ['wall-aircon', -13.05, 6.6, 1, 3.3],
  ['wall-lamp', -12.95, -4.6, 1, 2.75], ['wall-lamp', -12.95, 4.6, 1, 2.75], ['wall-lamp', 12.95, -.4, 3, 2.75], ['wall-lamp', 12.95, 4.6, 3, 2.75],
].map(([id, x, z, turn = 0, y = 0, scale = 1]) => Object.freeze({ id, x, z, turn, y, scale })));

// ------------------------------------------------------------ the room itself
function dressRoom() {
  const bay = P.createBay(), F = bay.frame();
  P.floor(F, -13.38, 13.38, -11.38, 12, { bays: [[-6, -3, 4.3, 5.7], [8, -5, 4.3, 5.7]], lane: [.4, -3.5, 11.2] });
  // walls; the right-hand run stops short of the door to the room over the bakery
  // (posts stand clear of the tool wall and the sign)
  P.wall(bay.frame(0, -11.4, 0), 26.76, { posts: [-13.2, -8.55, -5.25, 5.25, 8.55, 13.2] });
  P.wall(bay.frame(-13.4, -.1, 1), 22.6, { band: C.teal });
  P.wall(bay.frame(13.4, -1.65, 3), 19.5, { band: C.teal, posts: [-9.55, -2.65, 1.75, 5.65, 9.55] });
  // ceiling sheets, steel and services
  for (let z = -11.25, i = 0; z < 11.6; z += .46, i++) F.b(0, z, 26.8, .42, 5.955, 5.995, [0x4a423c, 0x403a36, 0x4e443b][i % 3], { surf: P.PLAIN });
  for (const z of [-9, -4.5, 0, 4.5, 9]) P.truss(bay.frame(0, z), 26.7, 5.28, 5.86);
  for (const x of [-8.5, 8.5]) F.b(x, 0, .16, 22.6, 5.86, 5.96, C.iron, { surf: SURF.metal });
  P.duct(bay.frame(0, -7.6, 0, 4.92), 25.6, .27);
  P.cableTray(bay.frame(-3.9, -.4, 1, 5.05), 20, 6);
  P.cableTray(bay.frame(4.4, -.4, 1, 5.05), 20, 5);
  P.pipes(F, [[-13.02, 0, 10.3], [-13.02, 4.35, 10.3], [-13.02, 4.35, -10.9], [13.02, 4.35, -10.9], [13.02, 4.35, -8.6], [13.02, 0, -8.6]], .07, 0x8a5a3c);
  P.pipes(F, [[-12.95, 3.95, -10.85], [-12.95, 3.95, 2.4], [-12.95, .9, 2.4]], .045, C.teal, 2);
  // ceiling tubes and the hung lamps that light the floor
  for (const x of [-10.5, -2.2, 2.2, 10.5]) for (const z of [-6.8, 2.2]) { F.b(x, z, .34, 3.2, 5.14, 5.22, C.iron); F.b(x, z, .16, 3, 5.115, 5.14, 0xffe4b8, { glow: 1.25 }); F.light(x, 4.9, z, 0xffd8a0, .3, 4.2); }
  for (const [x, z] of [[-6, -3], [.6, -1.2], [8, -5], [-7.5, 5], [6.5, 5]]) P.pendant(F, x, 3.95, z, 5.3, { shaft: .022 });
  P.pendant(F, -11.3, 3.4, -4.2, 5.3, { power: .75, reach: 3, shaft: 0 });
  P.shutter(bay.frame(0, 11.55, 2), 25.7, 5.05, .5);
  // everything that stands on the floor darkens it a little around its foot
  for (const [x, z, w, d, y0] of ODESSA_BAY_SOLIDS) if (!y0) F.shade(x, z, w * .9, d * .9, .55);

  // ---- the long bench and the tool wall behind it
  P.workbench(bay.frame(0, -10.62), 13.8, 1.15);
  P.toolWall(bay.frame(0, -11.22), 9.4, 1.55, 1.55);
  F.light(-3, 3, -10.2, C.warm, .7, 2.4); F.light(3, 3, -10.2, C.warm, .7, 2.4);
  for (const x of [-10.6, 10.6]) P.partsRack(bay.frame(x, -11), 3.8, 3, .72);
  P.partsRack(bay.frame(13.06, -9.4, 3), 2.6, 3, .68);
  // two extractor housings high on the back wall (the blades turn separately)
  for (const x of [-9.8, 9.8]) { const k = bay.frame(x, -11.12); k.b(0, -.04, 1.5, .08, 3.45, 4.95, C.iron, { surf: SURF.metal }); k.tor(0, 4.2, .08, .62, .07, C.steel, { seg: 22, rs: 5 }); k.cyl(0, 4.2, .02, .6, .6, .03, C.black, { rx: PI / 2, seg: 22 }); for (const a of [0, PI / 2, PI / 4, -PI / 4]) k.box(0, 4.2, .2, 1.3, .022, .022, C.black, { rz: a }); }
  // the repair board: a lit readout on the wall beside the bench
  const board = bay.frame(-13.02, -9.4, 1);
  board.b(0, -.03, 2.3, .05, 1.5, 3.05, C.black);
  board.b(0, .005, 2.16, .01, 1.58, 2.97, 0x0d2830, { glow: 1 });
  for (let i = 0; i < 6; i++) { board.b(-.75, .016, .42, .006, 1.72 + i * .2, 1.77 + i * .2, C.cool, { glow: 1.2 }); board.b(-.45 + (.25 + .5 * board.random()) / 2, .016, .25 + .5 * board.random(), .006, 1.72 + i * .2, 1.77 + i * .2, i === 2 ? C.amber : C.green, { glow: 1.1 }); }
  for (let i = 0; i < 8; i++) board.b(.42 + i * .09, .016, .05, .006, 1.72, 1.85 + board.random() * .9, i % 3 ? C.cool : C.amber, { glow: 1 });

  // ---- bay one: a skimmer up on the lift, engine bay open
  P.lift(bay.frame(-6, -3), 1.05, 1.62);
  P.skimmer(bay.frame(-6, -3), 1.12);
  const tray = bay.frame(-6, -3);
  tray.b(.1, -.8, 1.4, 1.1, .03, .08, C.black, { surf: SURF.metal }); tray.cyl(.1, .082, -.8, .42, .42, .006, 0x1a1512, { seg: 12 });
  P.gear(tray, -.45, .11, 1.1, .2); P.gear(tray, -.05, .11, 1.45, .12); P.coil(tray, .55, .07, 1.2, .26, C.black, true);
  P.wrench(tray.at(.35, .5, 1), 0, .05, 0, .001);
  // a creeper board and its lamp, left where she slid out
  tray.b(2.35, .9, .55, 1.25, .1, .16, C.red, { surf: SURF.paint }); for (const x of [2.14, 2.56]) for (const z of [.35, 1.45]) tray.cyl(x, .06, z, .06, .06, .05, C.black, { rz: PI / 2, seg: 8 });
  tray.cyl(2.35, .2, .38, .09, .09, .5, 0x3a2a20, { rz: PI / 2, seg: 8, surf: SURF.cloth });

  // ---- bay two: a drive nacelle on its cradle, and the hoist over it
  P.engineStand(bay.frame(8, -5), 1.02);
  P.hoist(bay.frame(0, -5.2), 26.4, 4.66, 4.5, .75);

  // ---- the machine wall
  P.lathe(bay.frame(-12.55, -2.2, 1));
  P.drillPress(bay.frame(-12.7, 1, 1));
  P.compressor(bay.frame(-12.72, 3.1, 1));
  // tolling stones on their frame, hung to ring
  const stones = bay.frame(-12.95, 4.95, 1);
  for (const x of [-.52, .52]) stones.b(x, 0, .08, .4, 0, 1.25, C.woodDark, { surf: SURF.wood });
  stones.b(0, 0, 1.12, .08, 1.18, 1.26, C.wood, { surf: SURF.wood }); stones.b(0, 0, 1.12, .34, .12, .18, C.wood, { surf: SURF.wood });
  [[-.34, .2, .46], [-.06, .17, .38], [.2, .15, .31], [.41, .12, .25]].forEach(([x, w, h], i) => { stones.strut([x, 1.18, 0], [x, 1.02, 0], .012, C.brass); stones.box(x, 1.02 - h / 2, 0, w, h, .1, [0x8d9a9c, 0x7c878f, 0x97928a, 0x6f8088][i], { rz: (i - 1.5) * .02 }); stones.b(x, .056, w * .5, .006, 1.02 - h * .5, 1.02 - h * .5 + .02, C.cool, { glow: 1.3 }); });
  P.hammer(stones.at(.62, .14), 0, .55, 0, .42);

  // ---- Odessa's corner: a table, her paint, the barge picture, somewhere to sit
  const nook = bay.frame(13.02, 2.3, 3);
  nook.b(0, 0, 1.5, .72, .78, .84, C.wood, { surf: SURF.wood }); for (const x of [-.66, .66]) for (const z of [-.28, .28]) nook.b(x, z, .08, .08, 0, .78, C.iron);
  nook.b(0, 0, 1.3, .5, .2, .25, C.woodDark, { surf: SURF.wood });
  nook.cyl(-.3, .97, .06, .1, .12, .24, C.brass, { seg: 10, surf: SURF.metal }); nook.strut([-.2, .96, .06], [-.06, 1.08, .06], .035, C.brass); nook.tor(-.3, 1.12, .06, .07, .012, C.black, { arc: PI });
  for (const [x, z, col] of [[-.02, .2, C.cream], [.14, .02, C.teal]]) { nook.cyl(x, .9, z, .055, .05, .12, col, { seg: 9 }); nook.tor(x + .06, .9, z, .034, .009, col, { seg: 8, rs: 3 }); }
  nook.b(.02, -.16, .34, .24, .84, .852, C.cream); nook.box(.05, .86, -.14, .24, .012, .02, C.amber, { ry: .5 });
  // amber paint, tins and a brush, on a shelf above
  nook.b(0, -.2, 1.5, .3, 1.46, 1.5, C.woodDark, { surf: SURF.wood });
  [-.6, -.42, -.22].forEach((x, i) => P.canister(nook, x, 1.5, -.2, .075, .13 + i * .02, C.amber));
  nook.strut([-.06, 1.52, -.1], [.2, 1.55, -.22], .02, C.wood); nook.box(.23, 1.555, -.235, .07, .03, .05, C.amber);
  P.canister(nook, .5, 1.5, -.2, .085, .2, C.olive); nook.box(.34, 1.58, -.2, .16, .16, .12, C.rust, { surf: SURF.paint });
  // the painting: a lit barge on a night river, in a plain frame
  nook.b(0, -.22, 1.02, .04, 1.74, 2.46, C.brass, { surf: SURF.metal }); nook.b(0, -.195, .92, .012, 1.79, 2.41, 0x17233c);
  nook.b(0, -.187, .92, .006, 1.79, 1.99, 0x1d3450); nook.box(-.03, 1.99, -.18, .52, .1, .008, 0x6a3b2c); nook.box(-.12, 2.08, -.18, .2, .09, .008, C.cream); nook.box(.12, 2.13, -.18, .014, .22, .008, C.cream);
  nook.box(.125, 2.25, -.178, .05, .05, .01, C.amber, { glow: 2 }); for (const [x, y] of [[-.3, 2.3], [-.14, 2.35], [.32, 2.32], [.38, 2.2]]) nook.box(x, y, -.182, .014, .014, .006, C.cream, { glow: 1.3 });
  nook.cyl(.62, .92, -.12, .06, .08, .16, C.iron, { seg: 8 }); nook.cyl(.62, 1.04, -.12, .05, .05, .09, C.amber, { seg: 8, glow: 2 }); nook.light(.62, 1.2, 0, C.amber, .9, 1.5);
  nook.shade(0, 0, 1.6, .8, .55);
  // a worn rug and her work coat on a peg
  F.b(11.5, 2.4, 1.9, 2.6, .022, .03, 0x6b2f2a, { surf: SURF.cloth }); F.b(11.5, 2.4, 1.6, 2.3, .03, .033, 0x8a5a3c, { surf: SURF.cloth });
  const coat = bay.frame(13.02, .95, 3);
  coat.b(0, -.02, .5, .04, 2.02, 2.08, C.iron); coat.box(0, 1.58, .02, .46, .82, .1, 0x2f5a52, { surf: SURF.cloth }); for (const e of [-1, 1]) coat.box(e * .29, 1.56, .02, .13, .76, .09, 0x2a4f48, { rz: e * .1, surf: SURF.cloth }); coat.box(0, 1.93, .06, .3, .1, .06, C.hazard, { surf: SURF.cloth });

  // ---- parts stores door, scrap bin, extinguishers, spare stock by the walls
  P.slidingDoor(bay.frame(13.36, -6.5, 3), 2.5, 3);
  for (const [x, z, t] of [[-13, -10.1, 1], [13, 6.9, 3]]) { const k = bay.frame(x, z, t); k.cyl(0, .58, 0, .1, .1, .46, C.red, { seg: 10, surf: SURF.paint }); k.cyl(0, .85, 0, .03, .05, .08, C.black, { seg: 8 }); k.b(0, -.08, .3, .04, .3, .95, C.cream); }
  const scrap = bay.frame(-8.6, -9.4);
  scrap.cyl(0, .4, 0, .42, .36, .8, C.olive, { seg: 12, open: true, surf: SURF.paint }); scrap.cyl(0, .03, 0, .36, .36, .03, C.black, { seg: 12 });
  for (let i = 0; i < 14; i++) scrap.box((scrap.random() - .5) * .4, .45 + scrap.random() * .45, (scrap.random() - .5) * .4, .05 + scrap.random() * .08, .4 + scrap.random() * .4, .04, [C.steel, C.rust, C.brass, C.iron][i % 4], { rz: scrap.random() - .5, rx: scrap.random() - .5, surf: SURF.metal });
  // spare hull sheets and tube stock leaning in the front-left corner
  const stock = bay.frame(-13, 10.4, 1);
  for (let i = 0; i < 4; i++) stock.box(0, .92, -.1 + i * .07, 1.2 - i * .1, 1.8, .035, [C.rust, C.steel, C.cream, C.teal][i], { rx: -.09, surf: SURF.paint });

  // ---- floating readouts over the lifts
  for (const [x, y, z, turn] of [[-3.7, 2.15, -2, 3], [5.85, 2.2, -2.7, 0]]) {
    const k = bay.frame(x, z, turn, y);
    k.veil(0, 0, 1.15, .72, C.cool, .1);
    for (const yy of [-.36, .36]) k.veil(0, yy, 1.15, .018, C.cool, .8);
    for (const xx of [-.575, .575]) k.veil(xx, 0, .018, .72, C.cool, .5);
    for (let i = 0; i < 4; i++) k.veil(-.33 + .1 * (i % 2), .22 - i * .13, .34 + .06 * (i % 3), .035, i === 2 ? C.amber : C.cool, .55);
    for (let i = 0; i < 5; i++) { const h = .12 + .4 * k.random(); k.veil(.14 + i * .085, -.27 + h / 2, .05, h, C.green, .45); }
  }
  return bay;
}

// ------------------------------------------------------------ registered props
// The models are textureless vertex-coloured GLBs, so their triangles are copied
// into two batches and the leases returned: thirty props cost two draws.
async function dressProps(lighting, look, quality, signal) {
  const ids = [...new Set(ODESSA_BAY_PROPS.map(p => p.id))], models = new Map();
  const lit = { p: [], n: [], c: [], s: [] }, glow = { p: [], c: [] };
  for (const id of ids) {
    let lease;
    try { lease = await acquireAsset(qualityAssetId(id, Math.min(quality, 1), 0), { signal }); }
    catch { if (signal.aborted) return null; try { lease = await acquireAsset(id, { signal }); } catch { continue; } } // an absent model is simply absent
    if (signal.aborted) { lease.release(); return null; }
    lease.scene.updateMatrixWorld(true);
    const parts = [];
    lease.scene.traverse(mesh => {
      if (!mesh.isMesh) return;
      const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, index = g.index, m = mesh.material;
      const tint = m.color || new THREE.Color(1, 1, 1), self = /glow/i.test(m.name) || m.isMeshBasicMaterial, metal = !self && (m.metalness || 0) > .4;
      const out = { p: [], n: [], c: [], self, metal }, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
      const count = index ? index.count : pos.count;
      for (let k = 0; k < count; k++) {
        const i = index ? index.getX(k) : k;
        v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld); out.p.push(v.x, v.y, v.z);
        if (nor) v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); else v.set(0, 1, 0); out.n.push(v.x, v.y, v.z);
        const e = self && m.emissive && m.emissive.getHex() ? m.emissive : tint;
        out.c.push((col ? col.getX(i) : 1) * e.r, (col ? col.getY(i) : 1) * e.g, (col ? col.getZ(i) : 1) * e.b);
      }
      parts.push(out);
    });
    models.set(id, parts);
    lease.release();
  }
  for (const row of ODESSA_BAY_PROPS) {
    const c = Math.cos(row.turn * PI / 2), s = Math.sin(row.turn * PI / 2), k = row.scale;
    for (const part of models.get(row.id) || []) {
      const out = part.self ? glow : lit;
      for (let i = 0; i < part.p.length; i += 3) {
        const x = part.p[i] * k, y = part.p[i + 1] * k, z = part.p[i + 2] * k;
        out.p.push(row.x + x * c + z * s, row.y + y, row.z - x * s + z * c);
        out.c.push(part.c[i], part.c[i + 1], part.c[i + 2]);
        if (!part.self) out.n.push(part.n[i] * c + part.n[i + 2] * s, part.n[i + 1], -part.n[i] * s + part.n[i + 2] * c);
      }
      if (!part.self) for (let i = 0; i < part.p.length / 3; i++) out.s.push(part.metal ? SURF.metal : SURF.paint);
    }
  }
  const mats = P.bayMaterials(look), group = new THREE.Group();
  if (lit.p.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lit.p), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(lit.n), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(lit.c), 3));
    geo.setAttribute('surf', new THREE.BufferAttribute(new Uint8Array(lit.s), 1));
    P.bakeLight(geo, lighting.lamps, lighting.shades);
    const mesh = new THREE.Mesh(freeReplaced(geo, () => packSurface(geo)), mats.lit); mesh.receiveShadow = true; mesh.name = 'bay props'; group.add(mesh);
  }
  if (glow.p.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(glow.p), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(glow.c), 3));
    const mesh = new THREE.Mesh(geo, mats.glow); mesh.name = 'bay prop glow'; group.add(mesh);
  }
  return group;
}

// ------------------------------------------------------------ lifecycle
let site = null, room = null, clock = 0;

function moving(lighting, look) {
  const list = [], group = new THREE.Group();
  const rotor = (x, y, z, r, n, col, speed) => {
    const bay = P.createBay(); P.fanBlades(bay.frame(), r, n, col);
    // baked where it hangs, so the blades take the same light as their housing
    const local = { lamps: lighting.lamps.map(l => ({ ...l, x: l.x - x, y: l.y - y, z: l.z - z })), shades: [] };
    const g = P.buildBay(bay, look, local); g.position.set(x, y, z); group.add(g); list.push(dt => { g.rotation.z += dt * speed; });
  };
  for (const x of [-9.8, 9.8]) rotor(x, 4.2, -10.98, .55, 6, C.steel, x < 0 ? 2.4 : 1.7);
  rotor(8, 1.02, -3.9, .5, 11, C.chrome, .7);
  const ship = P.holoShip(); ship.position.set(.6, 1.9, -6.6); ship.name = 'bay hologram'; group.add(ship);
  list.push((dt, t) => { ship.rotation.y += dt * .35; ship.position.y = 1.9 + Math.sin(t * 1.3) * .035; });
  const points = (count, make, color, size, opacity) => {
    const p = new Float32Array(count * 3); for (let i = 0; i < count; i++) p.set(make(i), i * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const mesh = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); group.add(mesh); return mesh;
  };
  const r = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  // dust turning in the lamplight
  const dust = points(110, i => [-12 + r(i, 1) * 24, .4 + r(i, 2) * 3.6, -10 + r(i, 3) * 20], 0xffd9a0, .028, .5);
  list.push((dt, t) => { dust.position.set(Math.sin(t * .11) * .25, Math.sin(t * .23) * .09, Math.cos(t * .09) * .25); });
  // a weld still spitting on the second bay, in short bursts
  const sparks = points(26, () => [0, 0, 0], 0xffd070, .045, .95); sparks.name = 'bay sparks';
  list.push((dt, t) => {
    const burst = t % 6.5; sparks.visible = burst < 1.1; if (!sparks.visible) return;
    const a = sparks.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { const u = (t * 1.7 + r(i, 4)) % 1, ang = r(i, 5) * PI * 2, sp = .25 + r(i, 6) * .65; a.setXYZ(i, 7.35 + Math.cos(ang) * sp * u * .6, 1.32 + u * .5 - u * u * 1.45, -5.05 + Math.sin(ang) * sp * u); }
    a.needsUpdate = true;
  });
  return { group, step: (dt, t) => { for (const f of list) f(dt, t); } };
}

function signs() {
  const group = new THREE.Group(), add = (text, w, color, ratio, x, y, z, ry) => {
    const t = P.signTexture(text, color, ratio), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / ratio), new THREE.MeshBasicMaterial({ map: t })); m.material.color.setScalar(1.25);
    m.position.set(x, y, z); m.rotation.y = ry; group.add(m);
  };
  add('ODESSA  ·  SHIPWRIGHT', 7.2, '#ffa53d', 8, 0, 4.02, -11.14, 0);
  add('LUNCH IS FOR PEOPLE\nWHO PAY ON TIME', 2.5, '#efe3c2', 2.6, -12.9, 2.95, 7.3, PI / 2);
  add('PARTS STORES', 2.2, '#ffd9a0', 5, 13, 3.5, -6.5, -PI / 2);
  return group;
}

function disposeGroup(group) {
  group.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    const m = o.material;
    if (m && (o.isPoints || o.isLineSegments || m.map)) { m.map?.dispose(); m.dispose(); }
  });
  group.removeFromParent();
}

function build() {
  const look = LOOKS.halden, group = new THREE.Group(); group.name = 'Odessa workshop';
  group.position.set(site.x, site.y, site.z); group.rotation.y = site.yaw;
  const bay = dressRoom(), lighting = { lamps: bay.lamps, shades: bay.shades };
  group.add(P.buildBay(bay, look), signs());
  const live = moving(lighting, look); group.add(live.group);
  roots.city.add(group);
  room = { group, live, lighting, look, props: null, quality: null, abort: null };
}
function loadProps() {
  const held = room, quality = G.quality;
  held.quality = quality; held.abort?.abort(); held.abort = new AbortController();
  const { signal } = held.abort;
  held.ready = dressProps(held.lighting, held.look, quality, signal).then(group => {
    if (!group || room !== held || signal.aborted) { if (group) disposeGroup(group); return; }
    if (held.props) disposeGroup(held.props);
    held.props = group; held.group.add(group);
  }).catch(() => { });
}
export function suspendOdessaWorkshop() {
  if (!room) return;
  room.abort?.abort(); disposeGroup(room.group); room = null;
}

// Once, after the districts stand: find the bay from Odessa's own post and add her counters.
export function initOdessaWorkshop() {
  const npc = G.places.find(p => p.id === 'halden')?.npcs.find(n => n.id === 'odessa');
  if (!npc || site) return null;
  const c = Math.cos(npc.yaw), s = Math.sin(npc.yaw);
  site = { x: npc.x - (c + 7 * s), y: npc.y, z: npc.z - (-s + 7 * c), yaw: npc.yaw };
  for (const use of ODESSA_BAY_USES) {
    const [x, z] = use.at, pos = new THREE.Vector3(site.x + x * c + z * s, site.y, site.z - x * s + z * c);
    G.handles.push({ get zone() { return G.mode === 'foot' ? 'city' : ''; }, footOnly: true, pos, r: 2.1, label: use.label, f: use.f, remove() { } });
  }
  const [dx, dz] = DISPATCH_AT, dispatchPos = new THREE.Vector3(site.x + dx * c + dz * s, site.y, site.z - dx * s + dz * c);
  G.handles.push({ get zone() { return G.story === 1 && !G.prologueActive && G.mode === 'foot' ? 'city' : ''; }, footOnly: true,
    pos: dispatchPos, r: 1.7, label: 'Read workshop dispatch', f: () => readWorkshopDispatch(dispatchPos), remove() { } });
  initHaldenWork(G.places.find(p => p.id === 'halden'), site);
  return site;
}

export function updateOdessaWorkshop(cam, dt, still = false) {
  if (!site) return;
  updateHaldenWork(cam, dt, still);
  const d = Math.hypot(cam.x - site.x, cam.y - site.y, cam.z - site.z);
  if (room && d > DROP_AT) suspendOdessaWorkshop();
  if (!room && d < BUILD_AT) build();
  if (!room) return;
  if (room.quality !== G.quality) loadProps();
  if (still) return;
  clock += dt; room.live.step(dt, clock);
}

export const odessaWorkshopState = () => ({ site, mounted: !!room, props: !!room?.props, ready: room?.ready });
