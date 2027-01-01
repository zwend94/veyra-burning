// Modular purpose-specific interior kits for Halden commercial service shutters.
// Reuses interiors.js mountRoom/enter/updateInteriors and packed Kit geometry so
// each service room has its own floor, wall finish, layout and colliders with
// zero permanent hull geometry, zero extra draw calls and full exit disposal.
import { G, V3 } from './core.js';
import { mountRoom, releaseRoom, enter, indoors, updateInteriors, commerceInteriorView, roomList, rack, crate, front, mugs, legs } from './interiors.js';
import { placePlayer } from './player.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

let serviceRoom = null;
let exiting = false;

export const nearServicePoint = (pos, r) => G.zone === 'city' && G.mode === 'foot' && G.player?.alive !== false && !!G.player?.pos &&
  Math.hypot(G.player.pos.x - pos.x, G.player.pos.z - pos.z) <= r &&
  Math.abs((G.player.body?.p?.y ?? G.player.pos.y) - pos.y) <= 3.2;

export function serviceInteriorView() {
  return serviceRoom;
}

async function exitServiceRoom(rm) {
  const q = rm.door;
  if (!q || exiting || serviceRoom !== rm || indoors() !== rm || !nearServicePoint(rm.spots.exit, 2.2)) return false;
  exiting = true;
  try {
    audio.sfx('dock', { vol: .5 });
    const faded = await ui.fade(true, .35);
    if (!faded) return false;
    if (serviceRoom !== rm || indoors() !== rm || !nearServicePoint(rm.spots.exit, 2.2)) {
      ui.fade(false, .5);
      return false;
    }
    placePlayer(q.front.x, q.front.y, q.front.z, Math.atan2(q.ox, q.oz));
    updateInteriors(0);
    ui.fade(false, .5);
    return true;
  } finally {
    exiting = false;
  }
}

function buildExitDoor(B, x, d, panel, glow) {
  B.b(x, d - .04, 2, .08, 0, 2.8, 0x2a2622);
  B.b(x, d - .1, 1.5, .06, 0, 2.6, panel);
  B.b(x + .5, d - .16, .08, .3, 1.1, 1.4, 0xd9a441);
  B.b(x, d - .12, 1.6, .08, 2.7, 2.8, glow, { glow: 1.8 });
  B.spot('exit', x, d - 1.3);
  B.spot('spawn', x, d - 2.4);
  B.use(x, d - 1.3, () => `Out to ${G.places.find(p => p.id === B.def.town)?.name || 'the street'}`, rm => exitServiceRoom(rm), { r: 2.2, on: rm => indoors() === rm && serviceRoom === rm });
}

function buildLocksmithKit(B, d, onAction) {
  const s = (d.variant || 0) % 2 === 0 ? 1 : -1;
  B.style({ floor: ['plate', 0x3a3e44, .85, .85], skirt: 0x1a1c20, wains: 0x4e4338, rail: 0xc9973f, upper: 0x8d8374, ceil: 0x24262a, pw: .9 });
  B.shell(7.5, 6, 0x4a423a, 0x22201d, 0x282624);
  for (const x of [-5, 0, 5]) B.beam(x, 0, .32, 12, 0x3b3129, .28);
  for (const x of [-5.2, 5.2]) B.sconce(x, -6, 0, 1, 0xffd39b, 2.6);
  B.sconce(s * 7.5, .8, -s, 0, 0xffd39b, 2.5);

  // Pegboards and key-blank racks along the rear wall.
  const blanks = [0xd9a441, 0xc47b42, 0x9aa0aa, 0x6f7680, 0xb0802a];
  for (const x of [-4.2, 4.2]) rack(B, x, -5.85, 4.6, .55, 4, blanks);
  B.b(0, -5.88, 3.6, .1, 1.1, 2.9, 0x28262c);
  for (let row = 0; row < 4; row++) {
    const y = 1.35 + row * .38;
    B.b(0, -5.81, 3.3, .04, y, y + .04, 0x8a8f98);
    for (let kx = -1.45; kx <= 1.46; kx += .29) {
      B.b(kx, -5.77, .05, .04, y - .16, y, blanks[(row + Math.round((kx + 2) * 3)) % blanks.length]);
    }
  }
  B.b(0, -5.8, 3.4, .06, 2.92, 2.99, 0xffd39b, { glow: 1.4 });

  // Front service counter with brass key tray and calipers.
  B.solid(0, -2.3, 6.2, 1, 0, 1.05, 0x4a3829);
  front(B, 0, -1.77, 6.1, 1.05, 0x32251a);
  B.b(0, -2.3, 6.35, 1.18, 1.05, 1.12, 0x8c6d4e);
  mugs(B, -1.2, -2.3, 3.2, .6, 1.13, 6, blanks);
  B.b(1.8, -2.3, .65, .45, 1.12, 1.16, 0xc9973f);

  // Side key-cutting lathe and grinding bench (swaps sides per shop variant).
  const lx = s * 5.3;
  B.solid(lx, .8, 1.4, 3.2, 0, .9, 0x3b3d44);
  B.b(lx, .8, 1.52, 3.34, .9, .98, 0x7c654d);
  B.b(lx, -.1, .7, .7, .98, 1.38, 0x2b2e35);
  B.K.cyl(lx - s * .15, 1.24, .55, .24, .24, .12, 0xc9973f, { flat: true, rz: Math.PI / 2, seg: 12 });
  B.b(lx - s * .15, .55, .08, .12, 1.42, 1.5, 0xffd39b, { glow: 1.2 });
  B.b(lx, 1.65, .5, .6, .98, 1.24, 0x555a64);
  legs(B, lx, .8, 1.3, 3.0, .9, 0x26282d, .1);

  // Opposite-side strongboxes and sample padlocked trunks.
  crate(B, -s * 5.6, .4, 1.05, 0x4b4238);
  crate(B, -s * 5.6, 2.6, .95, 0x3f434a);
  B.b(-s * 5.1, .4, .08, .22, .52, .72, 0xd9a441);

  B.seat('clerk', d.look || 'cobb', 0, -3.5, 0, { sit: false });
  B.use(0, -.75, 'Talk to ' + d.keeper, rm => onAction(rm, 'counter'), { r: 2.3, on: rm => indoors() === rm && serviceRoom === rm });
  B.use(s * 3.4, .8, 'Use key-cutting lathe', rm => onAction(rm, 'bench'), { r: 2.2, on: rm => indoors() === rm && serviceRoom === rm });
  B.sign(d.name, 5.6, '#e8dcc0', 0, 3.35, -5.92);
  buildExitDoor(B, 0, 6, 0x4a3829, 0xe8dcc0);
  for (const [x, z] of [[0, -2.1], [-4.2, 1.2], [4.2, 1.2]]) B.lamp(x, z, 0xffdfa8);
}

function buildSteamWashKit(B, d, onAction) {
  B.style({ floor: ['tile', 0x35484c, .95, .95], skirt: 0x182024, wains: 0x2d4e54, rail: 0xc47b42, upper: 0x9aa4a0, ceil: 0x202a2e, pw: .95 });
  B.shell(8, 6.5, 0x3c5256, 0x1d2629, 0x222c30);
  for (const x of [-5.2, 0, 5.2]) B.beam(x, 0, .3, 13, 0x2b3a3e, .28);
  for (const x of [-5.4, 5.4]) B.sconce(x, -6.5, 0, 1, 0x9ff0ea, 2.6);
  B.sconce(-8, .8, 1, 0, 0x9ff0ea, 2.5);
  B.sconce(8, .8, -1, 0, 0xffd8a8, 2.5);

  // Twin copper-banded steam boilers and overhead steam header pipe (kept below sign band).
  for (const x of [-4.6, 4.6]) {
    B.col(x, -5.2, 1.8, 1.8, 0, 3.0);
    B.K.cyl(x, 1.35, -5.2, .78, .82, 2.7, 0x4a5058, { flat: true, seg: 12 });
    for (const y of [.45, 1.35, 2.25]) B.K.cyl(x, y, -5.2, .85, .85, .12, 0xc47b42, { flat: true, seg: 12 });
    B.b(x, -4.34, .34, .08, 1.55, 1.89, 0x1c2026);
    B.b(x, -4.29, .22, .04, 1.61, 1.83, 0x8ff2ea, { glow: 1.5 });
    B.K.cyl(x, 2.82, -5.2, .16, .16, .28, 0xc47b42, { flat: true, seg: 8 });
  }
  B.K.cyl(0, 2.95, -5.55, .13, .13, 9.4, 0xc47b42, { flat: true, rz: Math.PI / 2, seg: 8 });

  // Side drying racks with hanging laundered coats, leaving the central sign unobstructed.
  const coats = [0x2b6e73, 0xe8dcc0, 0xc4562a, 0x5f6468, 0x7a4a78];
  for (const sx of [-1, 1]) {
    B.b(sx * 6.5, -3.7, 1.9, .08, 2.45, 2.51, 0x8a8f98);
    for (let i = 0; i < 3; i++) B.b(sx * (5.8 + i * .68), -3.7, .48, .12, 1.35, 2.43, coats[(i + (sx > 0 ? 2 : 0)) % coats.length]);
  }

  // Front reception counter with stacked folded bundles.
  B.solid(0, -2.2, 6.4, 1, 0, 1.05, 0x3b484d);
  front(B, 0, -1.67, 6.3, 1.05, 0x263136);
  B.b(0, -2.2, 6.55, 1.18, 1.05, 1.12, 0x7e8a88);
  for (let i = 0; i < 4; i++) B.b(-1.8 + i * 1.15, -2.2, .68, .5, 1.12, 1.24 + (i % 2) * .08, coats[i]);

  // West soaking & wash vats with warm teal steam water.
  B.solid(-5.8, .8, 1.6, 3.8, 0, .92, 0x33474c);
  for (const vz of [-.15, 1.75]) {
    B.b(-5.8, vz, 1.22, 1.48, .92, .95, 0x4ea8aa, { glow: .75 });
  }
  // Center aisle floor drain grate.
  B.b(0, .8, 1.3, 3.8, .018, .028, 0x253034);

  // East steam pressing and folding table.
  B.solid(5.8, .8, 1.6, 3.6, 0, .9, 0x4a3c32);
  B.b(5.8, .8, 1.72, 3.74, .9, .98, 0x9aa29c);
  B.b(5.8, .2, 1.1, 1.4, .98, 1.18, 0x3a4046);
  B.b(5.6, .2, .16, 1.0, 1.18, 1.36, 0x8ff2ea, { glow: .9 });
  B.b(5.8, 1.9, .8, .9, .98, 1.22, 0xe8dcc0);

  B.seat('clerk', d.look || 'marsh', 0, -3.5, 0, { sit: false });
  B.use(0, -.7, 'Talk to ' + d.keeper, rm => onAction(rm, 'counter'), { r: 2.3, on: rm => indoors() === rm && serviceRoom === rm });
  B.use(3.8, .8, 'Use steam press', rm => onAction(rm, 'press'), { r: 2.2, on: rm => indoors() === rm && serviceRoom === rm });
  B.sign(d.name, 5.6, '#8ff2ea', 0, 3.55, -6.42);
  buildExitDoor(B, 0, 6.5, 0x2d4e54, 0x8ff2ea);
  for (const [x, z] of [[0, -2.0], [-4.5, 1.2], [4.5, 1.2]]) B.lamp(x, z, 0xdff7f4);
}

export async function openServiceInterior(d, door, onAction) {
  if (serviceRoom || commerceInteriorView() || !nearServicePoint(door.front, 2.4) || G.crossing || G.prologueActive) return false;
  if (G.heat >= 1) {
    audio.sfx('deny');
    ui.toast('The door stays shut while a patrol is looking for you. Lose them first.', 'bad');
    return false;
  }
  const x = door.front.x, z = door.front.z;
  if (roomList().some(r => Math.abs(r.x - x) < r.ext + 12 && Math.abs(r.z - z) < r.ext + 12)) return false;

  const isWash = d.serviceKind === 'wash';
  const def = {
    id: (isWash ? 'wash:' : 'locksmith:') + d.id,
    name: d.name,
    blurb: isWash ? 'A working Halden steam-wash and coat-pressing hall.' : 'A working Halden dockside locksmith and key-cutting shop.',
    kind: isWash ? 'wash' : 'locksmith',
    town: d.place || 'halden',
    vendor: null,
    x,
    z,
    w: isWash ? 8 : 7.5,
    d: isWash ? 6.5 : 6,
    h: isWash ? 4.4 : 4.2,
    seed: isWash ? 9241 : 9227 + (d.variant || 0) * 19,
    amb: isWash ? [0xd8f4f0, .85] : [0xffe0c0, .8],
    clear: .75,
    build(B) {
      if (isWash) buildSteamWashKit(B, d, onAction);
      else buildLocksmithKit(B, d, onAction);
    },
  };

  const rm = mountRoom(def, {
    door,
    guard: () => nearServicePoint(door.front, 2.4) && !G.crossing && !G.prologueActive && !(G.heat >= 1),
    onRelease: r => { if (serviceRoom === r) serviceRoom = null; },
  });
  serviceRoom = rm;
  const entered = await enter(rm);
  if (!entered) {
    releaseRoom(rm);
    if (serviceRoom === rm) serviceRoom = null;
    return false;
  }
  return true;
}
