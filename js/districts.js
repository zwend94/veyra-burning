import { drawCrate, drawGoods } from './cargo-dress.js';
// Walkable platforms hanging in Veyra: layout, props, colliders and walk points.
import { ODESSA_BAY_SOLIDS } from './odessa-bay-data.js';
import { vents } from './fx.js';
import { G, THREE, Kit, mats, sign, rng } from './core.js';
import { mountAmbient } from './ambient-motion.js';
import { HALDEN_AMBIENT } from './ambient-sites.js';

import {compactDistrict,COMPACT_LAYOUT,ALL_COMPACT_PARCELS} from './connected-worlds-plan.js';
import {buildCompactSignBatches} from './compact-signs.js';
import {bindDistrictTowers} from './tower-plan.js';
export const LEGACY_DISTRICTS = [
  { id: 'halden', name: 'Halden Terrace', cx: 0, cz: 0, y: 0, blurb: 'Home port. Warm brick, loud cantinas, honest grease.' },
  { id: 'glass', name: 'Glass Market', cx: 5, cz: -3, y: 60, blurb: 'Awnings in every colour. Everything has a price.' },
  { id: 'court', name: 'Sovereign Court', cx: -6, cz: -5, y: 180, blurb: 'Dominion garrison. Violet banners, quiet boots.' },
  { id: 'canopy', name: 'Canopy Gardens', cx: 3, cz: 7, y: 260, blurb: 'Terraces, clear water and glass domes for those who can pay.' },
  { id: 'sump', name: 'The Sump', cx: -4, cz: 4, y: -480, blurb: 'Steam, neon and scrap beneath the city.' },
  { id: 'anchorage', name: 'The Anchorage', cx: 7, cz: 2, y: 30, blurb: 'Civil spaceport. Long queues, late departures, honest cargo, mostly.' },
  { id: 'hollow', name: 'The Hollow', cx: 0, cz: -7, y: -620, blurb: 'A hall of the Listeners. Nobody comes here. Something still does the listening.' },
  { id: 'foundry', name: 'Ember Foundry', cx: -8, cz: 0, y: -240, blurb: 'Where the city melts itself down. Hard hats advised, not supplied.' },
  { id: 'pier', name: 'Lantern Pier', cx: 10, cz: -4, y: 150, blurb: 'Open every evening. Winnings are not guaranteed, nor is the railing.' },
  { id: 'collegium', name: 'Orrery Collegium', cx: 4, cz: 3, y: 120, blurb: 'Lecture tiers, a great library and a brass sky that still keeps time.' },
  { id: 'ward', name: 'The Quiet Ward', cx: 7, cz: -8, y: 150, blurb: 'Dominion detention. Visiting hours are posted: there are none.' },
  { id: 'keelside', name: 'Keelside', cx: -7, cz: 6, y: -360, blurb: 'A liner came down here and never left. Now it has tenants.' },
];
export const DISTRICTS=COMPACT_LAYOUT?LEGACY_DISTRICTS.map(compactDistrict):LEGACY_DISTRICTS;

import {surfaceCuts,cutRailCollider,cutRailVisual} from './surface-rails.js';

import { LOOKS } from './looks.js';
import { createKit, urbanMaterial, glazing, signMesh, poolMesh, SURF, LEAVES } from './urban.js';
import {dressBrokenCompass} from './halden-compass-fidelity.js';
import { haldenPad, haldenLampPost, haldenBench, haldenTree, buildHaldenTrees, haldenVending, haldenKiosk, haldenStall, haldenPlanter, haldenParkBush, haldenDoorPots, haldenCentre, haldenOverheadSpan } from './halden-kit.js';

// Recovered from f63e42ed's industrial wayfinding sketch. The original
// x8 route crossed current pipes/crates and a pad; this surveyed aisle is
// only paint, away from the landing circles and existing solid equipment.
export const FOUNDRY_HAUL_PAINT=Object.freeze([24,28].flatMap(x=>Array.from({length:29},(_,i)=>Object.freeze({
  x,z:-36+i*4,width:.7,length:2.6,color:i&1?0xe0b040:0xd8d0bc
}))));
const PI = Math.PI, H = PI / 2;
const quad = new THREE.PlaneGeometry(1, 1).toNonIndexed();
const gem = new THREE.IcosahedronGeometry(0.5, 0);
const blob = new THREE.IcosahedronGeometry(0.5, 1);
const dome = new THREE.SphereGeometry(0.5, 14, 6, 0, PI * 2, 0, H).toNonIndexed();
const arc = new THREE.TorusGeometry(1, 0.014, 3, 14, PI).toNonIndexed();

const STYLE = {
  halden: { deck: 0x8a7668, street: 0x564a44, line: 0xc9873f, trim: 0xd9a441, glow: 0xffb45e, rail: 0x8a5a3c, under: 0x4a3a32,
    walls: [0xa4573a, 0xc08a5c, 0x8a4a32, 0xb59a78, 0x6f5a4c, 0x3f6a68], win: [0xffd79a, 0xffb45e, 0xffe9c4], litP: 0.55, h: [22, 52], lamp: 0xffb45e, folk: 46 },
  glass: { deck: 0x3f7478, street: 0x5a3458, line: 0x58d8d0, trim: 0xe85d9a, glow: 0x6ff0e0, rail: 0x4f7f86, under: 0x223c44,
    walls: [0x1f6a70, 0x2a5a72, 0x6a3466, 0x9a5a7a, 0x145058], win: [0x9ff5ee, 0xffd1e6, 0xfff0a8, 0x8fc6ff], litP: 0.68, h: [28, 66], lamp: 0x8ff2ea, folk: 60 },
  court: { deck: 0x34333e, street: 0x1f1e28, line: 0x5a3aa8, trim: 0x8f8aa0, glow: 0xa06bff, rail: 0x8a87a0, under: 0x222229,
    walls: [0x3a3942, 0x4a4954, 0x2c2b33], win: [0xa06bff, 0xc9b0ff, 0xdfe2ff], litP: 0.3, h: [44, 90], lamp: 0xa06bff, folk: 34 },
  canopy: { deck: 0xe2d6b8, street: 0xc2b496, line: 0xd9b45a, trim: 0x4f9a82, glow: 0xffe6b0, rail: 0x6aa894, under: 0x9a9078,
    walls: [0xf0e2c2, 0xe6d8b4, 0xf4ead0, 0x72a890], win: [0xffe6b0, 0xcdf6ff, 0xffffff], litP: 0.35, h: [32, 72], lamp: 0xffe2a8, folk: 40 },
  sump: { deck: 0x66683c, street: 0x3c3c26, line: 0x7a8a2f, trim: 0x8a5230, glow: 0x7dff5a, rail: 0x8a5030, under: 0x33301e,
    walls: [0x8a5030, 0x56642e, 0x7a6030, 0x4a4e3a, 0x94482c], win: [0x9dff62, 0xff4fa8, 0x46e8ff, 0xffa53d], litP: 0.28, h: [20, 46], lamp: 0x7dff5a, folk: 52 },
  anchorage: { deck: 0xc4c4ba, glow: 0xff9a3a, trim: 0x2f8f8a, rail: 0x5a7a80, under: 0x3a4a50,
    walls: [0x6a929a, 0xc0a478, 0xaab4b4, 0xd4ccb4], win: [0xffc070, 0x6ff0e0, 0xffe9c4], lamp: 0xff9a3a, folk: 60 },
  hollow: { deck: 0x94a4b2, glow: 0x4fd8d0, trim: 0x6f7e8e, rail: 0x5a6678, under: 0x2a3242,
    walls: [0x6f7e8e], win: [0x4fd8d0], lamp: 0x6fc4d8, folk: 0 },
  foundry: { deck: 0x46403a, glow: 0xff6a1a, trim: 0xb0802a, rail: 0x55402c, under: 0x1c1816,
    walls: [0x3a221a, 0x2c2826, 0x46362a, 0x26282c], win: [0xffa53d, 0xff6a2a, 0xffe0a0], lamp: 0xff8a3a, folk: 45 },
  pier: { deck: 0xc08a68, glow: 0xff5fa8, trim: 0xd9a441, rail: 0xd9705f, under: 0x3a2c2a,
    walls: [0xc86a5c, 0x6aaa90, 0xd8c8a4, 0x8a5a8a], win: [0xffd79a, 0xff7ab8, 0x6ff0e0, 0xffb02e], lamp: 0xffb45e, folk: 70 },
  collegium: { deck: 0xc2a67e, glow: 0xffd98a, trim: 0x3f8a7a, rail: 0x3f8a7a, under: 0x6a543a,
    walls: [0xceb084, 0xba9870, 0xd8c4a0, 0x9c6c4c], win: [0xffd98a, 0xfff0c8, 0x9fe8d8], litP: 0.5, lamp: 0xffd98a, folk: 55 },
  ward: { deck: 0xaeb6c2, glow: 0xa06bff, trim: 0x7a7e8c, rail: 0x707684, under: 0x3c4250,
    walls: [0x9aa2b0, 0xb6beca], win: [0xa06bff, 0xdfe2ff], lamp: 0xc9b0ff, folk: 16 },
  keelside: { deck: 0x8e4e3a, glow: 0xffa04a, trim: 0x8a5230, rail: 0x9a5a40, under: 0x3a2420,
    walls: [0xa4503a, 0x4f7a72, 0x98784a, 0x8a4a48, 0x586a84, 0xb05a34], win: [0xffb45e, 0x7ad8c0, 0xffd79a, 0xff6a5a], lamp: 0xffa860, folk: 65 },
};

// Rows run north (-z) to south. T tower, M market, P park, C centre, others are places (letter:door direction).
const LAYOUT = {
  halden: ['T T M T T', 'T P a0 T M', 'M c1 C d3 g1', 'T M b2 P T', 'T T T M T'],
  glass: ['T M T M T', 'M n0 N T M', 'T v1 C t3 M', 'M T s2 M T', 'T M T M T'],
  court: ['T T P T T', 'T k0 Y r0 T', 'T q1 C T T', 'T T m2 T T', 'T P T P T'],
  canopy: ['T P R T P', 'P h0 P T P', 'T P C e3 T', 'P T P P T', 'P T P T P'],
  sump: ['T F T T T', 'T x0 M K T', 'F T C M T', 'T M u2 T F', 'T T F T T'],
};

export function buildDistrict(def,{surfaceRoads=false,railOpenings=null}={}) {
  const id = def.id, S = STYLE[id], R = rng(9000 + DISTRICTS.findIndex(d => d.id === id) * 131);
  const ox = (def.cx + 0.5) * 320, oy = def.y, oz = (def.cz + 0.5) * 320;
  const openings=railOpenings??(surfaceRoads?surfaceCuts(id):[]);
  const K = new Kit(), group = new THREE.Group();
  group.position.set(ox, oy, oz);
  const boxes = [], nodes = [], npcs = [], spots = {}, lamps = [], parked = [], signs = [],signSpecs=[], haldenKioskSigns=[], nativeCounters=[], nativePortals=[], nativeCargoKiosks=[], nativeVending=[];
  const masses = [], haldenTrees=[]; // where the towers and halls stand, for district-facades.js; positions are local to the group
  const compact=ALL_COMPACT_PARCELS[id]?.cell,atlasSigns=compact&&def.cx===compact[0]&&def.cz===compact[1];
  const pk = a => a[Math.floor(R() * a.length) % a.length];
  const between = (a, b) => a + R() * (b - a);
  // the urban kit, for districts that have a look; sf() tags a surface family only there
  const look = LOOKS[id], U = look && createKit(look), kit = look?.kit ?? { facade: true, shop: true, roof: true, blade: 0.55, repair: true }, sf = n => (U ? { surf: SURF[n] } : undefined);

  // A frame places content at (fx,fz), turned by quarter turns; its local +z is the front.
  function frame(fx, fz, dir = 0) {
    const yaw = dir * H, c = Math.round(Math.cos(yaw)), s = Math.round(Math.sin(yaw));
    const tx = (x, z) => [fx + x * c + z * s, fz - x * s + z * c];
    const F = {
      yaw,
      at: tx,
      add(geo, col, x, y, z, sx, sy, sz, o = {}) {
        K.add(geo, col, x, y, z, sx, sy, sz, o);
        const L = o.glow ? K.g : K.l, p = L[L.length - 1].p;
        for (let i = 0; i < p.length; i += 3) { const X = p[i], Z = p[i + 2]; p[i] = fx + X * c + Z * s; p[i + 2] = fz - X * s + Z * c; }
      },
      // box by footprint centre and height range
      b(x, z, w, d, y0, y1, col, o) {
        if(openings.length&&y0>=0&&y1<=1.25){
          const [ax, az] = tx(x - w / 2, z - d / 2), [bx, bz] = tx(x + w / 2, z + d / 2);
          const box={x0:ox+Math.min(ax,bx),x1:ox+Math.max(ax,bx),z0:oz+Math.min(az,bz),z1:oz+Math.max(az,bz),y0:oy+y0,y1:oy+y1};
          const pieces=cutRailVisual(box,openings);
          if(pieces.length!==1||pieces[0]!==box){
            for(const b of pieces){const X=(b.x0+b.x1)/2-ox-fx,Z=(b.z0+b.z1)/2-oz-fz,wx=b.x1-b.x0,wz=b.z1-b.z0;
              F.add(unit,col,X*c-Z*s,(y0+y1)/2,X*s+Z*c,Math.abs(c)*wx+Math.abs(s)*wz,y1-y0,Math.abs(s)*wx+Math.abs(c)*wz,o);}
            return;
          }
        }
        F.add(unit, col, x, (y0 + y1) / 2, z, w, y1 - y0, d, o);
      },
      col(x, z, w, d, y0, y1) {
        const [ax, az] = tx(x - w / 2, z - d / 2), [bx, bz] = tx(x + w / 2, z + d / 2);
        const box={ x0: ox + Math.min(ax, bx), y0: oy + y0, z0: oz + Math.min(az, bz), x1: ox + Math.max(ax, bx), y1: oy + y1, z1: oz + Math.max(az, bz) };
        if(openings.length)boxes.push(...cutRailCollider(box,openings));else boxes.push(box);
      },
      solid(x, z, w, d, y0, y1, col, o) { F.b(x, z, w, d, y0, y1, col, o); F.col(x, z, w, d, y0, y1); },
      cyl(x, y, z, rt, rb, h, col, o = {}) {
        const seg = o.seg || 8, key = rt + '|' + rb + '|' + seg;
        const g = cylCache[key] || (cylCache[key] = new THREE.CylinderGeometry(rt, rb, 1, seg).toNonIndexed());
        F.add(g, col, x, y, z, 1, h, 1, o);
      },
      win(x, y, z, w, h, col, ry = 0, o) { F.add(quad, col, x, y, z, w, h, 1, { ...o, ry }); },
      node(x, z, y = 0) { const [a, b] = tx(x, z); nodes.push([ox + a, oy + y, oz + b]); },
      npc(who, x, z, role, ry = 0, y = 0) { const [a, b] = tx(x, z); npcs.push({ id: who, x: ox + a, y: oy + y, z: oz + b, yaw: yaw + ry, role }); },
      spot(name, x, z, y = 0) { const [a, b] = tx(x, z); spots[name] = { x: ox + a, y: oy + y, z: oz + b }; },
      lamp(x, y, z, col = S.lamp) { const [a, b] = tx(x, z); if (lamps.length < 14) lamps.push([ox + a, oy + y, oz + b, col]);
        if (U && look.pool.under) U.pool(F, x, z, look.pool.under, look.pool.under, look.pool.lamp); },
      sign(text, w, color, x, y, z, ry = 0, o) {
        const [a,b]=tx(x,z);
        if(atlasSigns){signSpecs.push({text,w,color,x:a,y,z:b,yaw:yaw+ry,options:o});return;}
        const m=sign(text,w,color,o);
        m.material.side = THREE.FrontSide; m.position.set(a, y, b); m.rotation.y = yaw + ry; group.add(m); signs.push(m);
      },
    };
    return F;
  }
  const W = frame(0, 0);
  const mass = (kind, F, x, z, w, d, y, h, o) => masses.push({ kind, x: F.at(x, z)[0], z: F.at(x, z)[1], yaw: F.yaw, w, d, y, h, ...o }); // y foot, h top; o.foot: width of a wider solid base; o.floor: the deck it stands on
  // hull geometry; small primitives go to a detail group, and detail + signs are listed in userData.far for main.js to cull by distance
  function addHull() { const b = K.build({ mat: U ? urbanMaterial(look) : mats.hull, glow: U && glazing(), compact: !!U, split: 3, staticBuffers: true, pack: true }); group.add(b); group.userData.detail = b.userData.detail;
    if(atlasSigns){const batched=buildCompactSignBatches(signSpecs);for(const m of batched){group.add(m);signs.push(m);}group.userData.signAtlas={labels:signSpecs.length,meshes:batched.length};}
    const trees=buildHaldenTrees(haldenTrees);if(trees)group.add(trees);
    if (haldenKioskSigns.length) { const labels = [...new Map(haldenKioskSigns.map(s=>[s.text,[s.text,s.color]])).values()]; const m=signMesh({signs:labels},haldenKioskSigns.map(s=>({...s,cell:labels.findIndex(l=>l[0]===s.text)})));group.add(m);signs.push(m); }
    if (U) for (const m of [U.signs.length && signMesh(look, U.signs), U.pools.length && poolMesh(look, U.pools)]) if (m) { group.add(m); signs.push(m); }
    group.userData.far = [...(b.userData.detail ? [b.userData.detail] : []), ...signs]; }

  // ------------------------------------------------------------ props (all solid ones carry colliders)
  const R3 = rng(187103);
  function lampPost(F, x, z) {
    if (id === 'halden') return haldenLampPost(F, x, z, Math.floor(R3() * 3), S, U, look);
    F.cyl(x, 2.3, z, 0.09, 0.14, 4.6, 0x2c2c32, { seg: 6 }); F.b(x, z, 0.5, 0.5, 0, 0.3, S.trim);
    F.b(x, z, 0.8, 0.8, 4.55, 4.75, 0x2c2c32); F.b(x, z, 0.5, 0.5, 4.25, 4.55, S.lamp, { glow: id === 'court' ? 2 : 1.6 });
    F.col(x, z, 0.3, 0.3, 0, 4.6);
    if (U) U.pool(F, x, z, 4.6, 4.6, look.pool.lamp);
  }
  function bench(F, x, z, alongX) {
    if (id === 'halden') return haldenBench(F, x, z, alongX, Math.floor(R3() * 3));
    const w = alongX ? 2.6 : 0.7, d = alongX ? 0.7 : 2.6;
    F.b(x, z, w, d, 0.4, 0.55, id === 'canopy' ? 0xf3ecd8 : 0x7a5a42);
    for (const e of [-1, 1]) F.b(x + (alongX ? e : 0), z + (alongX ? 0 : e), 0.25, 0.25, 0, 0.4, 0x2c2c32);
    F.col(x, z, w, d, 0, 0.6);
  }
  function crate(F, x, z, s, y = 0, col = pk([0x8a6a42, 0x6f7a5a, 0x7d8590, 0x8a4a32]), solid = true) {
    if (solid) F.col(x, z, s, s, y, y + s);
    drawCrate(F.b, x, z, s, s, y, y + s, col);
  }
  function crates(F, x, z) {
    const c = [0x8a6a42, 0x6f7a5a, 0x7d8590, 0x8a4a32];
    F.col(x, z + 0.6, 1.3, 2.5, 0, 1.3); crate(F, x, z, 1.3, 0, pk(c), false); crate(F, x, z + 1.35, 1, 0, pk(c), false); if (R() < 0.6) crate(F, x, z, 0.8, 1.3);
  }
  function barrel(F, x, z, col) {
    F.cyl(x, 0.6, z, 0.42, 0.42, 1.2, col); F.cyl(x, 0.9, z, 0.45, 0.45, 0.1, 0x2c2c32); F.col(x, z, 0.8, 0.8, 0, 1.2);
  }
  function tree(F, x, z, s = 1, y = 0, solid = true) {
    if (id === 'halden') {
      pk([0x4f8a4c, 0x5f7a3a, 0x3f6a42]);
      for (let i = 0; i < 3; i++) {
        between(-.8, .8); between(-.8, .8); R();
        if (U) { U.pk(look.leaf); U.pk(look.leaf); }
      }
      return haldenTree(F, x, z, s, y, Math.floor(R3() * 3), solid, haldenTrees);
    }
    F.cyl(x, y + 1.3 * s, z, 0.14 * s, 0.24 * s, 2.6 * s, 0x6a4a34, { seg: 6 });
    const leaf = id === 'canopy' ? pk([0x4f8a4c, 0x6fae58, 0x3d7a5a, 0xe79ab0]) : id === 'court' ? 0x3a4a48 : pk([0x4f8a4c, 0x5f7a3a, 0x3f6a42]);
    const tint = f => [16, 8, 0].reduce((a, k) => a | Math.min(255, Math.round(((leaf >> k) & 255) * f)) << k, 0);
    // three boughs, each a clump of small leaf masses: dark underneath, light on top
    for (let i = 0; i < 3; i++) {
      const cx = x + between(-0.8, 0.8) * s * (i ? 1 : 0), cy = y + (3 + i * 0.6 + (U ? 0.8 : 0)) * s, cz = z + between(-0.8, 0.8) * s * (i ? 1 : 0), w = (1.45 - i * 0.27) * s, t = R() * 3;
      if (U) {
        F.add(LEAVES, U.pk(look.leaf), cx, cy, cz, w * 2.5, w * 1.8, w * 2.5, { ry: t, surf: SURF.foliage });
        F.add(LEAVES, U.pk(look.leaf), cx + Math.cos(t) * w * 0.7, cy + w * 0.45, cz + Math.sin(t) * w * 0.7, w * 1.7, w * 1.3, w * 1.7, { ry: t + 2, surf: SURF.foliage });
        F.cyl(cx, cy - w * 0.35, cz, 0.04 * s, 0.09 * s, w * 1.1, 0x6a4a34, { seg: 4 });
        continue;
      }
      F.add(gem, tint(0.6), cx, cy, cz, w * 1.5, w, w * 1.5, { ry: t });
      for (let k = 0; k < 6; k++) { const u = 1 - (k + 0.5) / 3, r = Math.sqrt(1 - u * u), a = t + k * 2.4, g = (1.2 + 0.35 * Math.sin(k * 5.1 + t)) * s * (1 - i * 0.12); F.add(gem, tint(0.86 + 0.26 * u), cx + Math.cos(a) * r * w * 0.8, cy + u * w * 0.62, cz + Math.sin(a) * r * w * 0.8, g, g * 0.72, g, { ry: a, rx: k }); }
    }
    if (solid) F.col(x, z, 0.5, 0.5, y, y + 2.6 * s);
  }
  function planter(F, x, z, w = 2, d = 2, green = true) {
    if (id === 'halden') {
      const layout = green ? { leaf: C_LEAF(), turns: [R() * 3, R() * 3, R() * 3], bloom: pk([0xe0622d, 0xe79ab0, 0xf2d060]) } : null;
      return haldenPlanter(F, x, z, w, d, green, R3, look, layout);
    }
    F.solid(x, z, w, d, 0, 0.7, id === 'canopy' ? 0xd8d0bc : 0x6a625c); F.b(x, z, w - 0.3, d - 0.3, 0.68, 0.74, 0x3a2c22);
    if (!green) return;
    const col = id === 'sump' ? 0x6a7a2a : id === 'court' ? 0x3a4a48 : C_LEAF();
    for (let i = 0; i < 3; i++) F.add(gem, col, x + (i - 1) * w * 0.25, 1, z + (i - 1) * d * 0.25, 0.9, 0.8, 0.9, { ry: R() * 3 });
    if (id === 'canopy' || id === 'halden') F.add(gem, pk([0xe0622d, 0xe79ab0, 0xf2d060]), x + 0.3, 1.3, z - 0.2, 0.4, 0.4, 0.4);
  }
  const C_LEAF = () => pk([0x4f8a4c, 0x6fae58, 0x3d7a5a]);
  function vending(F, x, z, ry) {
    if (id === 'halden') {
      pk([0, 1, 2, 3]); pk(S.win); const variant=Math.floor(R3() * 3);
      // Capture the already selected native prop, without consuming entropy or changing art/collision.
      const k=frame0(F,x,z,ry), point=v=>{const [a,b]=k.at(0,v);return {x:ox+a,y:oy,z:oz+b};};
      nativeVending.push({id:'halden-vending-'+nativeVending.length,variant,front:point(1.55),outer:point(3.8),centre:point(0),yaw:k.yaw});
      return haldenVending(F, x, z, ry, variant, frame0, S);
    }
    const dir = frame0(F, x, z, ry), col = pk([0xc4562a, 0x2b6e73, 0x4a2f48, 0x3a4a6a]);
    dir.solid(0, 0, 1.4, 0.9, 0, 2.3, col); dir.win(-0.15, 1.45, 0.46, 0.85, 1.2, pk(S.win), 0, { glow: 1 });
    dir.b(0.48, 0.47, 0.22, 0.03, 0.9, 1.5, 0x15161c); dir.b(0, 0.47, 0.9, 0.04, 0.35, 0.6, 0x15161c);
  }
  // helper: child frame at a point of a parent frame
  function frame0(P, x, z, ry) {
    const c = {};
    const q = Math.round(ry / H) & 3, cs = [1, 0, -1, 0][q], sn = [0, 1, 0, -1][q];
    const map = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs];
    c.at = (a, b) => P.at(...map(a, b)); c.yaw = P.yaw + q * H;
    c.col = (a, b, w, d, y0, y1) => { const [u, v] = map(a, b); P.col(u, v, q & 1 ? d : w, q & 1 ? w : d, y0, y1); };
    c.solid = (a, b, w, d, y0, y1, col, o) => { const [u, v] = map(a, b); P.solid(u, v, q & 1 ? d : w, q & 1 ? w : d, y0, y1, col, o); };
    c.b = (a, b, w, d, y0, y1, col, o) => { const [u, v] = map(a, b); P.b(u, v, q & 1 ? d : w, q & 1 ? w : d, y0, y1, col, o); };
    c.win = (a, y, b, w, h, col, r = 0, o) => { const [u, v] = map(a, b); P.win(u, y, v, w, h, col, r + q * H, o); };
    c.sign = (text,w,color,a,y,b,r=0,o) => {const [u,v]=map(a,b);if(id==='halden'){const [ax,az]=P.at(u,v);haldenKioskSigns.push({text,color,w,h:w/4,x:ax,y,z:az,yaw:c.yaw+r});}else P.sign(text,w,color,u,y,v,r+q*H,o);};
    return c;
  }
  // A pane that shows the running game (world-screens.js). y is over this district's deck.
  const screens = [];
  function screen(F, x, y, z, w, h) { const [a, b] = F.at(x, z); screens.push({ x: ox + a, y: oy + y, z: oz + b, yaw: F.yaw, w, h }); }
  function kiosk(F, x, z, ry) {
    if (id === 'halden') {
      pk(S.walls); pk(S.win); const variant=Math.floor(R3() * 3);
      if(variant===1){
        // Same existing model/variant and coordinate transform; metadata only.
        const k=frame0(F,x,z,ry), point=(v)=>{const [a,b]=k.at(0,v);return {x:ox+a,y:oy,z:oz+b};};
        nativeCargoKiosks.push({id:'halden-cargo-kiosk-'+nativeCargoKiosks.length,front:point(2.65),outer:point(5.3),centre:point(0),yaw:k.yaw});
      }
      return haldenKiosk(F, x, z, ry, variant, frame0, S, screen);
    }
    const k = frame0(F, x, z, ry), col = pk(S.walls);
    k.solid(0, 0, 2.2, 2.2, 0, 2.6, col, sf('paint')); k.b(0, 0, 2.9, 2.9, 2.6, 2.85, S.trim); k.b(0, 0, 1.6, 1.6, 2.85, 3.2, col, sf('paint'));
    k.win(0, 1.6, 1.12, 1.7, 1, pk(S.win), 0, { glow: 1 }); screen(k, 0, 1.6, 1.14, 1.62, .92); k.b(0, 1.2, 1.9, 0.3, 0.95, 1.05, 0x2c2c32);
  }
  function console_(F, x, z, col = S.glow) {
    F.solid(x, z, 1.6, 0.7, 0, 1, 0x2c2c34); F.b(x, z - 0.15, 1.5, 0.12, 1, 1.9, 0x1a1b22);
    F.win(x, 1.45, z - 0.08, 1.3, 0.7, col, 0, { glow: 1.4 }); screen(F, x, 1.45, z - 0.06, 1.24, 0.66); F.b(x, z + 0.2, 1.2, 0.25, 1, 1.05, col, { glow: 1.2 });
  }
  function table(F, x, z, r = 0.9) {
    F.cyl(x, 0.45, z, 0.1, 0.2, 0.9, 0x2c2c32, { seg: 6 }); F.cyl(x, 0.93, z, r, r, 0.1, 0x8a6a48, { seg: 10 }); F.col(x, z, r * 1.6, r * 1.6, 0, 0.98);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + R(); F.cyl(x + Math.cos(a) * (r + 0.55), 0.25, z + Math.sin(a) * (r + 0.55), 0.3, 0.24, 0.5, 0x5a3a30, { seg: 6 }); }
    F.add(gem, pk(S.win), x + 0.25, 1.08, z - 0.2, 0.2, 0.25, 0.2, { glow: 1.2 });
  }
  // Counter with a serving hatch at x, so whoever stands there faces +z with clear space.
  function counter(F, x, z, w, col = 0x6a4432) {
    const half = w / 2 - 1.2;
    for (const e of [-1, 1]) {
      const cx = x + e * (1.2 + half / 2);
      F.solid(cx, z, half, 1, 0, 1.05, col); F.b(cx, z, half + 0.1, 1.15, 1.05, 1.15, S.trim);
      F.b(cx, z + 0.52, half - 0.2, 0.05, 0.12, 0.2, S.glow, { glow: 1.3 });
      for (let i = -half / 2 + 0.6; i < half / 2 - 0.3; i += 1.6) F.add(gem, pk(S.win), cx + i, 1.3, z, 0.25, 0.35, 0.25, { ry: i });
    }
  }
  // Wall shelving of goods against a wall; alongX=false for side walls.
  function shelves(F, x, z, len, alongX, cols, hgt = 3.4) {
    const w = alongX ? len : 0.8, d = alongX ? 0.8 : len;
    F.col(x, z, w, d, 0, hgt);
    for (const e of [-1, 0, 1]) F.b(x + (alongX ? e * (len / 2 - 0.05) : 0), z + (alongX ? 0 : e * (len / 2 - 0.05)), alongX ? 0.1 : 0.8, alongX ? 0.8 : 0.1, 0, hgt, 0x3a3236);
    for (let y = 0.2; y < hgt; y += 1.05) {
      F.b(x, z, w, d, y, y + 0.08, 0x52444a);
      for (let t = -len / 2 + 0.5; t < len / 2 - 0.3; t += between(0.6, 1.1)) {
        const s = between(0.3, 0.55);
        F.b(x + (alongX ? t : 0), z + (alongX ? 0 : t), s, s, y + 0.08, y + 0.08 + between(0.25, 0.8), pk(cols));
      }
    }
  }
  // Hover vehicle mock-up: showroom stock and repair jobs.
  function mockCar(F, x, z, col, y = 0.7) {
    F.b(x, z, 2.2, 4.6, y, y + 0.7, col); F.b(x, z + 0.4, 1.8, 2, y + 0.7, y + 1.3, 0x223848);
    F.b(x, z - 2.4, 1.6, 0.3, y + 0.15, y + 0.45, 0xfff0c0, { glow: 1.4 });
    for (const e of [-1, 1]) { F.cyl(x + e * 1.3, y + 0.25, z + 1.4, 0.4, 0.4, 1.4, 0x44464e, { rx: H }); F.cyl(x + e * 1.3, y + 0.25, z + 2.15, 0.28, 0.28, 0.08, S.glow, { rx: H, glow: 1.4 }); }
    F.b(x, z, 1.2, 2.4, 0, y - 0.25, 0x3a3a42); F.col(x, z, 3.4, 4.9, 0, y + 1.3);
  }
  function banner(F, x, y, z, ry, len = 9) {
    const k = frame0(F, x, z, ry);
    k.b(0, 0.06, 2.6, 0.1, y - len, y, 0x45217a); k.b(0, 0.13, 0.35, 0.04, y - len + 1.2, y - 0.6, S.glow, { glow: 1.3 });
    k.b(0, 0.14, 1.6, 0.04, y - len * 0.45, y - len * 0.45 + 0.35, S.glow, { glow: 1.3 }); k.b(0, 0.1, 3, 0.25, y, y + 0.25, S.trim);
  }

  // ------------------------------------------------------------ buildings
  function tower(F, w, d, h, lot) {
    const wall = pk(S.walls), trim = id === 'court' ? 0x55536a : id === 'canopy' ? S.trim : pk(S.walls);
    const low = h * between(0.55, 0.75), w2 = w * between(0.62, 0.82), d2 = d * between(0.62, 0.82);
    const doors = []; masses.push({ kind: 'tower', x: F.at(0, 0)[0], z: F.at(0, 0)[1], yaw: F.yaw, w, d, w2, d2, low, h, wall, trim, doors });
    F.col(0, 0, w, d, 0, low); F.col(0, 0, w2, d2, low, h);
    F.b(0, 0, w, d, 0, low, wall, sf('masonry')); F.b(0, 0, w2, d2, low, h, wall, sf('masonry'));
    F.b(0, 0, w + 0.3, d + 0.3, 0, 0.45, 0x35302e); F.b(0, 0, w + 0.5, d + 0.5, 4.4, 4.9, trim);
    F.b(0, 0, w + 0.8, d + 0.8, low, low + 0.6, trim); F.b(0, 0, w2 + 0.8, d2 + 0.8, h, h + 0.8, trim);
    const ledge = id === 'court' ? 0 : between(9, 15);
    masses.at(-1).ledge = ledge;
    if (ledge) for (let y = 5 + ledge; y < low - 4; y += ledge) F.b(0, 0, w + 1, d + 1, y, y + 0.3, trim);
    const floor = id === 'court' ? 5 : 3.8, lit = pk(S.win);
    for (let f = 0; f < 4; f++) {
      const g = frame0(F, 0, 0, f * H);
      for (const [y0, y1, fw, fd] of [[6, low - 1.5, w, d], [low + 1.5, h - 1.5, w2, d2]]) {
        const fwid = f & 1 ? fd : fw, out = (f & 1 ? fw : fd) / 2 + 0.06, n = Math.floor((fwid - 2) / 3.6), pitch = (fwid - 2) / n;
        if (id === 'court') {
          for (let i = 0; i < n; i += 1) {
            const x = -fwid / 2 + 1 + pitch * (i + 0.5);
            g.b(x + pitch / 2, out, 0.6, 0.6, y0 - 1.5, y1 + 1.5, 0x44424f);
            if (i & 1) g.win(x, (y0 + y1) / 2, out, 0.45, y1 - y0, S.win[0], 0, { glow: 1.1 });
            else for (let y = y0; y < y1 - 2; y += floor) if (R() < 0.22) g.win(x, y + 1.2, out, 1.8, 0.7, pk(S.win), 0, { glow: 1 });
          }
          continue;
        }
        for (let y = y0; y < y1 - 1.8; y += id === 'glass' || id === 'canopy' ? 4.4 : floor) {
          if (id === 'glass' && R() < 0.14) { g.win(0, y + 1.2, out, fwid - 2, 1.9, lit, 0, { glow: 0.95 }); continue; }
          for (let i = 0; i < n; i++) {
            const on = R() < S.litP;
            g.win(-fwid / 2 + 1 + pitch * (i + 0.5), y + 1.2, out, pitch * (id === 'sump' ? 0.45 : 0.62), id === 'canopy' ? 2.6 : 1.9, on ? (R() < 0.75 ? lit : pk(S.win)) : 0x1b222c, 0, on ? { glow: 1 } : undefined);
          }
        }
      }
      // street level: shuttered door, awning, pipework
      const out = (f & 1 ? w : d) / 2, fwid = f & 1 ? d : w, dx = between(-fwid / 4, fwid / 4); doors.push(dx);
      g.b(dx, out + 0.05, 3.2, 0.1, 0, 3.2, id === 'halden' ? 0x3e3c3a : 0x26242a); g.b(dx, out + 0.12, 3.6, 0.08, 3.2, 3.45, S.glow, { glow: 1.2 });
      if (id === 'halden') {
        // Existing solid shop door, warm metal panelling and visible fittings.
        // Physical interaction still uses the surveyed native portal, not a painted false opening.
        g.b(dx,out+.16,2.96,.06,.22,3.10,0x806652,sf('metal'));
        for(const y of [.7,1.4,2.1])g.b(dx,out+.205,2.86,.035,y,y+.11,y===1.4?0xb98b53:0x6c5a4b,sf('metal'));
        for(const e of [-1,1])g.b(dx+e*1.48,out+.20,.10,.09,.20,3.18,0xb99b72,sf('metal'));
        g.b(dx+.98,out+.245,.14,.16,1.12,1.57,0xd9a441,sf('metal'));
        g.b(dx-1.25,out+.203,.26,.035,2.50,2.78,S.glow,{glow:1.1});
      }
      if (id !== 'court') {
        g.b(dx, out + 0.7, 4.6, 1.4, 3.6, 3.8, pk([0xc4562a, 0x2b6e73, 0xd9a441, 0x6b1f24, 0x4a2f48]));
        for (const e of [-1, 1]) g.win(dx + e * 5, 2.2, out + 0.06, 3, 1.8, pk(S.win), 0, { glow: 0.9 });
      } else banner(g, dx, 20, out + 0.1, 0, 13);
      if (id === 'sump' || id === 'halden') g.b(-fwid / 2 + 0.8, out + 0.25, 0.45, 0.45, 0.45, low, 0x5a4a40, sf('metal'));
      if (U) {
        if (kit.facade) U.facade(g, fwid, out, low, wall);
        if (kit.shop) {
          const before=U.signs.length; U.shopfront(g, dx, fwid, out);
          // The actual existing shutter remains solid; this metadata identifies
          // its central shop sign and a walkable approach for an indoor portal.
          const point=z=>{const [ax,az]=g.at(dx,z);return {x:ox+ax,y:oy,z:oz+az};};
          nativePortals.push({lot,face:f,label:look.signs[U.signs[before]?.cell]?.[0]||'Local shop',front:point(out+1.65),outer:point(out+5),yaw:g.yaw});
          // Existing side displays are surveyed visual shelves, not entrances.
          // A readable warm backing lies BEHIND the original stock and shelf
          // frames, fractionally forward of the old wall/glazing plane. This
          // prevents crushed-black display apertures on Low without changing
          // any native portal identity, spacing, stock or interaction point.
          if(id==='halden')for(const e of [-1,1]){
            const x=dx+e*5;if(Math.abs(x)>fwid/2-1.9)continue;
            g.win(x,2.20,out+.095,3.04,1.89,0xc5a176,0,{glow:.8});
          }
        }
        if (U.R() < (kit.blade || 0)) U.blade(g, (U.R() < 0.5 ? -1 : 1) * (fwid / 2 - 2.2), out, U.between(5.4, 8.5));
        if (U.R() < 0.09 && low > 20 && kit.repair) U.repair(g, U.between(-fwid / 5, fwid / 5), out, U.between(9, low - 9));
      }
      if (id === 'sump' && R() < 0.7) g.b(fwid / 2 - 2.5, out + 0.35, 1.2, 0.2, 8, 17, pk(S.win), { glow: 1.3 });
      if (id === 'canopy') for (let y = 9; y < low; y += 14) { g.b(0, out + 0.6, fwid * 0.7, 1.2, y, y + 0.4, 0xd8d0bc); for (let i = -1; i <= 1; i++) g.b(i * fwid * 0.22, out + 0.8, 1.8, 1, y + 0.4, y + between(0.9, 1.8), C_LEAF()); }
    }
    roofClutter(F, w2, d2, h + 0.8);
    if (U && kit.roof) U.rooftop(frame0(F, 0, 0, 0), w2 + 0.8, d2 + 0.8, h + 0.8, trim);
    if (w - w2 > 4) roofClutter(F, w * 0.3, d * 0.3, low + 0.6, w2 / 2 + (w - w2) / 4);
  }
  function roofClutter(F, w, d, y, shift = 0) {
    for (let i = 0; i < 3; i++) F.b(shift + between(-w, w) * 0.3 * (shift ? 0.3 : 1), between(-d, d) * 0.3, between(1.5, 3), between(1.5, 3), y, y + between(0.8, 2), 0x6a6a72);
    if (shift) return;
    if (id === 'canopy' && R() < 0.6) { F.add(dome, 0x8fd4d8, 0, y, 0, w * 0.8, w * 0.7, d * 0.8, { glow: 0.55 }); F.cyl(0, y + w * 0.35 + 2, 0, 0.05, 0.3, 4, S.trim); return; }
    if (id === 'court') { F.b(0, 0, w * 0.3, d * 0.3, y, y + 7, 0x25252e); F.b(0, 0, w * 0.32, d * 0.32, y + 5, y + 5.5, S.glow, { glow: 1.6 }); F.cyl(0, y + 12, 0, 0.05, 0.25, 10, 0x8f8aa0); return; }
    if (id === 'sump') for (let i = 0; i < 2; i++) { const x = (i - 0.5) * w * 0.5; F.cyl(x, y + 4, -d * 0.2, 0.9, 1.3, 8, 0x5c3426, { seg: 10 }); F.cyl(x, y + 7.4, -d * 0.2, 1.05, 1.05, 0.6, 0x2c2420); for (let p = 0; p < 3; p++) F.add(gem, 0x8a9086, x + p * 1.2, y + 9.5 + p * 2, -d * 0.2, 2 + p, 1.8 + p * 0.7, 2 + p, { ry: p }); }
    else { const x = between(-w, w) * 0.2; for (const e of [-1, 1]) F.b(x + e, 0, 0.25, 0.25, y, y + 2.5, 0x4a3a32); F.cyl(x, y + 4.2, 0, 1.8, 1.8, 3.4, 0x8a5a42, { seg: 10 }); F.cyl(x, y + 6.6, 0, 0.1, 2, 1.4, 0x5a3a30, { seg: 10 }); }
    const mx = between(-w, w) * 0.4, mh = between(5, 12);
    F.cyl(mx, y + mh / 2, d * 0.3, 0.06, 0.12, mh, 0x55555c, { seg: 5 }); F.add(gem, 0xff4a3a, mx, y + mh + 0.2, d * 0.3, 0.45, 0.45, 0.45, { glow: 2 });
  }

  // Walk-in hall, 30 x 26 x 7 with a 6 x 5 doorway on +z
  function hall(F, name, color, o = {}) {
    const wall = o.wall ?? pk(S.walls), inner = o.inner ?? 0x8a7a6c, trim = S.trim;
    masses.push({ kind: 'hall', x: F.at(0, 0)[0], z: F.at(0, 0)[1], yaw: F.yaw, w: 30, d: 26, h: 7, wall, trim, open: !!o.glassRoof });
    F.solid(0, -12.7, 30, 0.6, 0, 7, wall, sf('masonry'));
    for (const e of [-1, 1]) {
      F.solid(e * 14.7, 0, 0.6, 26, 0, 7, wall, sf('masonry')); F.solid(e * 9, 12.7, 12, 0.6, 0, 7, wall, sf('masonry'));
      F.b(e * 3.25, 13.05, 0.5, 0.15, 0, 5.25, trim); F.b(e * 3.55, 13.12, 0.12, 0.05, 0, 5.3, color, { glow: 1.6 });
      for (const x of [6.6, 11.4]) { F.win(e * x, 2.6, 13.03, 3.6, 2.6, pk(S.win), 0, { glow: 0.85 }); F.b(e * x, 13.05, 0.15, 0.12, 1.3, 3.9, 0x2c2c32); F.b(e * x, 13.2, 4, 0.4, 1.05, 1.3, trim); }
      F.b(e * 9, 13.7, 11, 1.4, 4.45, 4.65, o.awn ?? color);
      F.b(e * 14.32, 0, 0.1, 24.8, 0, 1.2, 0x4a3a36); F.b(e * 14.3, 0, 0.12, 24.8, 1.2, 1.32, trim);
      F.b(e * 14.3, 0, 0.1, 24.8, 4.4, 4.55, color, { glow: 1.2 });
      for (const z of [-8, 0, 8]) F.b(e * 14.28, z, 0.24, 0.5, 0, 7, 0x3a3034);
      F.win(e * 14.38, 3.2, 0, 24.8, 6.4, inner, -e * H);
    }
    for (const e of [-1, 1]) {
      F.b(e * 15.04, 0, 0.1, 26, 4.6, 4.85, color, { glow: 0.9 }); F.b(e * 15.04, 0, 0.12, 26.1, 0, 0.5, 0x35302e);
      for (const z of [-8, 0, 8]) { F.win(e * 15.02, 2.7, z, 3, 1.9, R() < 0.7 ? pk(S.win) : 0x1b222c, e * H, { glow: 0.8 }); F.b(e * 15.1, z, 0.25, 3.4, 1.55, 1.75, trim); F.b(e * 15.6, z, 1.2, 3.6, 3.9, 4.05, o.awn ?? color); }
      for (const z of [-12.2, -4, 4]) F.b(e * 15.15, z, 0.3, 0.3, 0.5, 7, 0x55504a);
      F.win(e * 8, 2.7, -13.02, 5, 1.9, pk(S.win), PI, { glow: 0.8 }); F.b(e * 3, -13.2, 1.6, 0.4, 0.6, 2, 0x6a6a72);
    }
    F.win(0, 3.5, -12.38, 28.8, 7, inner); F.b(0, -12.32, 28.8, 0.1, 4.4, 4.55, color, { glow: 1.2 });
    for (const e of [-1, 1]) F.win(e * 8.7, 3.5, 12.38, 11.4, 7, inner, PI);
    F.solid(0, 12.7, 6, 0.6, 5, 7, wall); F.b(0, 13.1, 6.2, 0.2, 5, 5.2, color, { glow: 1.6 });
    F.col(0, 0, 30, 26, 7, 7.6);
    if (!o.glassRoof) {
      F.b(0, 0, 30.6, 26.6, 7, 7.6, 0x3a3436);
      if (U && kit.roof) for (const e of [-1, 1]) { F.b(0, e * 13.1, 30.8, 0.4, 7.6, 8.3, wall, sf('masonry')); F.b(e * 15.1, 0, 0.4, 25.8, 7.6, 8.3, wall, sf('masonry')); }
      for (const x of [-9, -3, 3, 9]) for (const z of [-6, 5]) { F.b(x, z, 0.5, 6, 6.85, 7, 0xffd9a0, { glow: 1.5 }); }
      for (const z of [-9, -1.5, 6]) F.b(0, z, 28.8, 0.35, 6.6, 7, 0x3a3034);
      const top = between(10.5, 14), tw = between(17, 24);
      F.b(-2, -3, tw, 17, 7.6, top, wall); F.b(-2, -3, tw + 0.8, 17.8, top, top + 0.4, trim);
      for (let x = -2 - tw / 2 + 2; x < -2 + tw / 2 - 1; x += 3.4) F.win(x, (7.6 + top) / 2, 5.55, 1.8, 1.6, R() < 0.7 ? pk(S.win) : 0x1b222c, 0, { glow: 0.9 });
      roofClutter(F, tw * 0.7, 12, top + 0.4);
      if (U && kit.roof) U.rooftop(frame0(F, -2, -3, 0), tw + 0.8, 17.8, top + 0.4, trim);
    }
    for (let x = -12; x <= 12; x += 4) for (let z = -10; z <= 10; z += 4) if (((x + z) / 4) & 1) F.b(x, z, 3.9, 3.9, 0, 0.03, o.floor ?? 0x4a3c36);
    F.b(0, 4, 2.6, 17, 0, 0.05, o.rug ?? 0x6b2f2a);
    F.b(0, 13.15, 10.6, 0.15, 5.3, 7.7, 0x1a1a20);
    F.sign(name, 10, color, 0, 6.5, 13.3);
    if (U) {
      U.pool(F, 0, 16, 5, 4, look.pool.shop);
      for (const e of [-1, 1]) { U.pool(F, e * 9, 15.5, 5, 3.4, look.pool.shop); if (kit.blade) U.blade(frame0(F, 0, 0, 0), e * 13.6, 13, 4.9); const side = frame0(F, 0, 0, e * H); for (const x of [-10, 2, 10]) { side.b(x, 15.12, 0.22, 0.22, 0, 7, 0x5a5c62, sf('metal')); U.sign(side, x - 2.2, 3.7, 15.62, 3); } }
    }
    F.node(0, 15); F.node(0, 9); F.node(0, 3); F.node(0, -3);
    F.lamp(-6, 5.6, 2, o.light ?? 0xffc88a); F.lamp(7, 5.6, -5, o.light ?? 0xffc88a);
    if (id === 'halden') { haldenDoorPots(F, look, [C_LEAF(), C_LEAF()]); for (const e of [-1, 1]) F.b(e * 4.2, 13.15, 0.4, 0.3, 3.2, 3.9, color, { glow: 1.8 }); }
    else for (const e of [-1, 1]) { F.b(e * 5, 15, 1.2, 1.2, 0, 0.5, 0x6a625c); F.add(gem, C_LEAF(), e * 5, 0.5, 15, 0.9, 0.5, 0.9); F.b(e * 4.2, 13.15, 0.4, 0.3, 3.2, 3.9, color, { glow: 1.8 }); }
  }

  const PLACE = {
    a(F) { // cantina
      hall(F, 'THE BROKEN COMPASS', '#ffb45e', { wall: 0x8a4232, inner: 0x6f4a3c, light: 0xffa860 });
      if(id==='halden')dressBrokenCompass(F);
      counter(F, -7, -6, 12); F.npc('brannik', -7, -6.5, 'bartender');
      shelves(F, -7, -11.8, 12, true, [0xd9a441, 0x4fb0a0, 0xc4562a, 0x9a6ad0, 0xe8dcc0]);
      for (let x = -12; x <= -2; x += 1.8) if (Math.abs(x + 7) > 1.6) { F.cyl(x, 0.4, -4.4, 0.34, 0.2, 0.8, 0x5a3a30); F.col(x, -4.4, 0.6, 0.6, 0, 0.8); }
      for (const x of [4.5, 9.5]) { // booths along the back
        for (const e of [-1, 1]) { F.solid(x + e * 1.8, -10.4, 0.6, 3.6, 0, 1.6, 0x6b1f24); F.b(x + e * 1.35, -10.4, 0.5, 3.6, 0, 0.5, 0x8a2f30); }
        F.solid(x, -11, 1.4, 1.8, 0, 0.9, 0x6a4a34); F.add(gem, 0xffd79a, x, 1.15, -11, 0.3, 0.4, 0.3, { glow: 1.8 });
      }
      F.npc('tamsin', 4.5, -8.4, 'smuggler');
      F.solid(9, 2, 3.6, 2.2, 0, 1, 0x3a2a24); F.b(9, 2, 3.3, 1.9, 1, 1.04, 0x2b6e50); F.b(8.6, 2.2, 0.3, 0.3, 1.04, 1.34, 0xf0e8d8); F.b(9.5, 1.6, 0.3, 0.3, 1.04, 1.34, 0xf0e8d8);
      F.b(9, 2, 1.6, 0.2, 4.2, 4.4, 0xffd79a, { glow: 1.6 }); F.npc('fennimore', 6.4, 2.4, 'dice player');
      for (const [x, z] of [[-9, 2], [-9, 8], [9, 8]]) table(F, x, z);
      F.solid(-13.4, -2, 1.4, 2.6, 0, 2.4, 0x4a2f48); F.win(-12.65, 1.6, -2, 2, 1, 0xff6a9a, H, { glow: 1.3 });
      F.sign('DICE  -  PAY UP FRONT', 6, '#6ff0c0', 14, 4, 2, -H);
      // Saltwind club nook: clear aisle beside the east wall, away from Tamsin and dice.
      F.solid(12.1,-3.3,1.7,2.1,0,1.1,0x46352f);
      F.b(12.1,-3.3,1.4,1.75,1.1,1.17,0x324a50);
      F.b(12.1,-3.3,1.3,.16,1.48,2.4,0x78dce4,{glow:1.1});
      F.sign('SALTWIND CIRCUIT',5,'#ffd49a',13.4,3.8,-3.3,-H);
      F.npc('ressa-race',9.3,-3.4,'race steward');F.node(7.6,-3.4);
      F.spot('cantinaOut', 0, 24);
    },
    b(F) { // arms
      hall(F, 'QUILL ARMS', '#ff6a3a', { wall: 0x5a524c, inner: 0x5f5a58, rug: 0x3a3a40 });
      counter(F, 0, -5, 16, 0x4a4650); F.npc('quill', 0, -5.5, 'arms dealer');
      for (let x = -12; x <= 12; x += 3) { F.b(x, -12.2, 2.4, 0.15, 1.6, 4, 0x2c2c34); for (const y of [2.2, 3.2]) { F.b(x, -12.05, 1.8, 0.18, y, y + 0.22, 0x8a8f98); F.b(x - 0.5, -12.05, 0.3, 0.2, y - 0.35, y, 0x5a3a30); } }
      for (const e of [-1, 1]) for (const z of [-5, 2, 8]) crates(F, e * 12.8, z);
      for (const e of [-1, 1]) { F.solid(e * 7, 3, 3, 1.4, 0, 1, 0x3a3a42); for (let i = -1; i <= 1; i++) F.b(e * 7 + i * 0.8, 3, 0.25, 1, 1, 1.2, 0x9aa0aa); F.b(e * 7, 3, 2.8, 0.1, 1.2, 1.24, 0x6fd8ff, { glow: 1.3 }); }
    },
    c(F) { // clinic
      hall(F, 'SABLE CLINIC', '#6ff0c0', { wall: 0xc9c2b4, inner: 0xb8c4be, floor: 0x8a9a96, rug: 0x3a7a70, light: 0xd8fff0 });
      F.npc('sable', 0, -4, 'medic'); counter(F, 0, -3.5, 10, 0xd8d8d0);
      for (const e of [-1, 1]) for (const z of [-7, -1, 6]) {
        F.solid(e * 11.5, z, 3.8, 1.8, 0, 0.8, 0x8a949a); F.b(e * 11.5, z, 3.6, 1.6, 0.8, 0.95, 0xe8ece8); F.b(e * 12.8, z, 0.8, 1.2, 0.95, 1.1, 0x9ad0d8);
        F.solid(e * 13.6, z + 1.8, 0.8, 0.8, 0, 1.8, 0x5a6a70); F.win(e * 13.1, 1.5, z + 1.8, 0.6, 0.4, 0x6ff0a0, -e * H, { glow: 1.6 });
        F.b(e * 11.5, z - 1.6, 3.8, 0.08, 0.02, 0.06, 0x6ff0c0, { glow: 1 });
      }
      shelves(F, -8, -11.8, 8, true, [0xe8ece8, 0x6fc0b0, 0xd05a4a]); shelves(F, 8, -11.8, 8, true, [0xe8ece8, 0x6fc0b0, 0x8ab0e0]);
      F.b(0, -12.25, 0.8, 0.1, 2, 4.2, 0x6ff0a0, { glow: 1.8 }); F.b(0, -12.25, 2.4, 0.1, 2.7, 3.5, 0x6ff0a0, { glow: 1.8 });
    },
    d(F) { // job exchange
      hall(F, 'JOB EXCHANGE', '#8fc6ff', { wall: 0x48606a, inner: 0x56626e, rug: 0x2a4a6a, light: 0xbcd8ff });
      F.npc('ledger', 0, -5, 'job exchange automaton'); counter(F, 0, -4.5, 9, 0x3a4652);
      for (let x = -10; x <= 10; x += 5) { F.b(x, -12.2, 4, 0.15, 1.5, 4.2, 0x14161e); for (let i = 0; i < 5; i++) F.b(x - 0.4 + between(-0.4, 0.4), -12.1, between(1.6, 3), 0.05, 1.8 + i * 0.45, 2 + i * 0.45, pk([0x8fc6ff, 0xffb45e, 0x6ff0c0]), { glow: 1.2 }); }
      for (const e of [-1, 1]) for (const z of [-6, 0, 6]) console_(F, e * 12.6, z, 0x8fc6ff);
      for (const e of [-1, 1]) for (const z of [2, 6]) bench(F, e * 6, z, true);
    },
    g(F) { // open repair garage
      const wall = 0x7a5a48;
      F.solid(0, -11.7, 28, 0.6, 0, 6, wall); for (const e of [-1, 1]) { F.solid(e * 13.7, 0, 0.6, 24, 0, 6, wall); F.solid(e * 13.4, 11.6, 0.8, 0.8, 0, 6, 0x3a3a40); F.b(e * 13.4, 12.05, 0.82, 0.1, 0, 1.6, 0xd9a441); }
      F.b(0, -1, 28.6, 25.6, 6, 6.5, 0x4a3a36); F.col(0, -1, 28.6, 25.6, 6, 6.5); F.b(0, 11.8, 28, 0.4, 5, 6, 0xc4562a);
      for (const e of [-1, 1]) { F.b(e * 14.04, 0, 0.1, 24, 4.2, 4.45, 0xffa53d, { glow: 1 }); for (const z of [-7, 0, 7]) F.win(e * 14.02, 2.6, z, 3, 1.8, pk(S.win), e * H, { glow: 0.8 }); }
      F.sign("ODESSA'S REPAIR BAY", 12, '#ffa53d', 0, 7.6, 11.9);
      F.b(0, 11.6, 12.4, 0.3, 6, 9.2, 0x2a2226);
      // The room is dressed by js/odessa-workshop.js when the player is near; what is solid stays with the district.
      for (const [x, z, w, d, y0, y1] of ODESSA_BAY_SOLIDS) F.col(x, z, w, d, y0, y1);
      // The dressing that stood here drew from the layout stream. Keep those draws, so nothing built later moves.
      for (let i = 0; i < 9; i++) { between(0.4, 1); between(0.15, 0.6); pk([0, 1, 2]); }
      for (let i = 0; i < 4; i++) pk([0, 1, 2]);
      pk([0, 1, 2, 3]); pk([0, 1, 2, 3]); if (R() < 0.6) pk([0, 1, 2, 3]);
      F.npc('odessa', 1, 7, 'mechanic'); F.spot('garage', 1, 9); F.node(1, 10); F.node(0, 15); F.lamp(0, 5, 3);
    },
    n(F) { // goods trader
      hall(F, "NGOZI TRADING CO", '#ffd860', { wall: 0x376d92, inner: 0x4a6a7a, rug: 0x7a3a6a, light: 0xfff0c0 });
      counter(F, 0, -6, 14, 0x2b6e73); F.npc('ngozi', 0, -6.5, 'goods trader');
      const goods = [0xe85d9a, 0xffd860, 0x58d8d0, 0x9a6ad0, 0xe0622d, 0xe8dcc0];
      shelves(F, 0, -11.8, 26, true, goods, 4.4); for (const e of [-1, 1]) { shelves(F, e * 13.8, -3, 14, false, goods); shelves(F, e * 7.5, 3, 9, false, goods, 2.2); }
      for (let i = 0; i < 16; i++) { const x = (i & 1 ? 1 : -1) * between(11, 13), z = between(7, 11); F.add(gem, pk([0xb59a78, 0x8a6a42, 0xc9a060]), x, 0.4, z, 1.2, 1, 1.2, { ry: i }); }
      for (const e of [-1, 1]) F.col(e * 12, 9, 3, 5, 0, 0.85);
      for (let x = -10; x <= 10; x += 4) F.add(gem, pk(goods), x, 5.4, -4, 0.8, 1, 0.8, { glow: 1.1 });
    },
    v(F) { // vehicle dealer
      hall(F, 'CASSIUS MOTORS', '#ff5a8a', { wall: 0x2a3440, inner: 0x6a7480, floor: 0x9aa0aa, rug: 0x3a2a40, light: 0xeaf4ff });
      for (const [x, z, col] of [[-9, -5, 0xe0622d], [9, -5, 0x58d8d0], [-9, 4, 0xe8dcc0], [9, 4, 0x9a6ad0]]) { F.cyl(x, 0.12, z, 3.4, 3.4, 0.24, 0x2c2c36, { seg: 14 }); F.cyl(x, 0.25, z, 3, 3, 0.04, 0xff5a8a, { seg: 14, glow: 0.7 }); F.cyl(x, 0.28, z, 2.85, 2.85, 0.05, 0x3a3a46, { seg: 14 }); mockCar(F, x, z, col, 0.9); }
      F.npc('cassius', 0, -6, 'vehicle dealer'); console_(F, 3, -6); console_(F, -3, -6);
      shelves(F, 0, -11.8, 14, true, [0x8a8f98, 0x44464e, 0xe0622d]);
    },
    t(F) { // cloth and spice
      hall(F, 'SILK AND SPICE', '#c890ff', { wall: 0x5c4a86, inner: 0x7a5a7a, rug: 0xa0527a });
      F.spot('shopSilkSpice', 0, -3.5); F.spot('shopSilkSpiceKeeper', 0, -7.5); F.spot('shopSilkSpiceDoor', 0, 15);
      counter(F, 0, -6, 12, 0x4a2f48);
      const cloth = [0xe85d9a, 0xffd860, 0x58d8d0, 0x9a6ad0, 0xe0622d];
      for (let x = -12; x <= 12; x += 2) F.b(x, -12.15, 1.4, 0.15, 1.5, 5 + between(-0.5, 0.5), pk(cloth));
      for (const e of [-1, 1]) for (const z of [-7, -1, 5]) { F.solid(e * 10, z, 4, 2, 0, 0.8, 0x6a4a34); for (let i = -1; i <= 1; i++) { F.cyl(e * 10 + i * 1.2, 1.05, z, 0.5, 0.55, 0.45, 0x8a6a48); F.add(gem, pk([0xc4562a, 0xd9a441, 0x8a2f30, 0x6a8a3a]), e * 10 + i * 1.2, 1.35, z, 0.9, 0.6, 0.9); } }
    },
    s(F) { // tool shop
      hall(F, 'PRISM SALVAGE', '#58d8d0', { wall: 0x1f5560, inner: 0x40606a });
      F.spot('shopPrismSalvage', 0, -2.5); F.spot('shopPrismSalvageKeeper', 0, -6.5); F.spot('shopPrismSalvageDoor', 0, 15);
      counter(F, 0, -5, 12, 0x376d92);
      for (const e of [-1, 1]) shelves(F, e * 13.8, 0, 18, false, [0x8a8f98, 0x58d8d0, 0xd9a441, 0x44464e]);
      for (let i = 0; i < 30; i++) F.add(gem, pk(S.win), between(-12, 12), between(4.2, 5.8), between(-11, -2), 0.4, 0.6, 0.4, { glow: 1.3, ry: i });
      for (const e of [-1, 1]) for (const z of [0, 6]) table(F, e * 7, z, 1.1);
    },
    k(F) { barracks(F, 'BARRACKS IV'); },
    r(F) { barracks(F, 'BARRACKS VII'); },
    q(F) { // armoury
      hall(F, 'QUARTERMASTER', '#a06bff', { wall: 0x2b2b35, inner: 0x44424f, floor: 0x2c2c36, rug: 0x45217a, light: 0xc9b0ff });
      counter(F, 0, -5, 18, 0x34343f);
      for (const e of [-1, 1]) { shelves(F, e * 13.8, -2, 16, false, [0x34343f, 0x55536a, 0x8f8aa0]); for (const x of [6, 10]) { crate(F, e * x, 5, 1.6, 0, 0x3a3a48); crate(F, e * x, 6.8, 1.2, 0, 0x3a3a48); F.b(e * x, 5, 1.66, 1.66, 1.2, 1.3, S.glow, { glow: 1.1 }); } }
      for (let x = -12; x <= 12; x += 2) F.b(x, -12.15, 0.3, 0.2, 1.4, 4, 0x8f8aa0);
    },
    m(F) { // records hall
      hall(F, 'HALL OF RECORDS', '#c9b0ff', { wall: 0x34343f, inner: 0x55536a, floor: 0x3a3a46, rug: 0x45217a, light: 0xc9b0ff });
      counter(F, 0, -6, 12, 0x2b2b35);
      for (const e of [-1, 1]) for (const z of [-7, -1, 5]) { console_(F, e * 7, z); F.solid(e * 12.5, z, 2, 3, 0, 4, 0x25252e); for (let y = 0.6; y < 4; y += 0.7) F.win(e * 11.45, y, z, 2.6, 0.1, S.glow, -e * H, { glow: 1.2 }); }
      banner(F, -8, 6, -12.3, 0, 4.5); banner(F, 8, 6, -12.3, 0, 4.5);
    },
    h(F) { // greenhouse
      hall(F, 'THE GLASSHOUSE', '#8ff0a0', { wall: 0xdcd8cc, inner: 0xc4d4c4, floor: 0x8a9a80, rug: 0x6a8a5a, glassRoof: true, light: 0xeaffd8, awn: 0x4f8a4c });
      for (let z = -12; z <= 12; z += 4) { F.add(arc, 0xe8dcc0, 0, 7, z, 15, 6, 15); F.b(0, z, 30, 0.2, 6.85, 7.05, 0xd9c9a0); }
      for (const x of [-10.6, -5.5, 0, 5.5, 10.6]) F.b(x, 0, 0.18, 24, 7 + 6 * Math.sqrt(1 - (x / 15) ** 2) - 0.1, 7 + 6 * Math.sqrt(1 - (x / 15) ** 2) + 0.08, 0x9fe0e0, { glow: 0.8 });
      for (const e of [-1, 1]) for (const z of [-8, -2, 4]) {
        F.solid(e * 8, z, 6, 2.2, 0, 0.9, 0x7a5a42);
        for (let i = -2; i <= 2; i++) { F.add(gem, C_LEAF(), e * 8 + i * 1.1, 1.3, z, 1.1, 0.9, 1.3, { ry: i }); if (R() < 0.6) F.add(gem, pk([0xe79ab0, 0xf2d060, 0x9ad0ff, 0xff7a5a]), e * 8 + i * 1.1, 1.8, z + between(-0.4, 0.4), 0.35, 0.35, 0.35, { glow: 0.9 }); }
      }
      for (const e of [-1, 1]) { tree(F, e * 12, 9, 1.1); tree(F, e * 12, -10, 1.3); }
      F.cyl(0, 0.35, -8, 2.2, 2.4, 0.7, 0xd8d0bc, { seg: 14 }); F.cyl(0, 0.72, -8, 2, 2, 0.05, 0x2a90a0, { seg: 14, glow: 0.8 }); F.col(0, -8, 4.4, 4.4, 0, 0.8);
      // Named tutorial chime on the existing bowl, not a new obstruction or
      // district layout. Anchors follow the Glasshouse's own transform.
      F.b(0, -6.25, .32, .08, .75, .91, 0xd9a441); F.b(0, -6.20, .25, .015, .79, .85, 0x8fe8df, { glow: 1.15 });
      F.spot('awakeningBowl', 0, -6.25, .84); F.spot('awakeningStand', 0, -4.2);
      F.npc('marsh', 0, -3, 'gardener');
    },
    e(F) { // tea house
      hall(F, 'AURELINE TEAS', '#ffe6b0', { wall: 0xf0e9da, inner: 0xd8c8a8, floor: 0xb8a880, rug: 0x2b6e73, light: 0xffe6b0, awn: 0x2b6e73 });
      F.spot('shopAurelineTeas', 0, -4.5); F.spot('shopAurelineTeasKeeper', 0, -8.5); F.spot('shopAurelineTeasDoor', 0, 15);
      counter(F, 0, -7, 12, 0xd8d0bc);
      shelves(F, 0, -11.8, 20, true, [0xd9a441, 0x2b6e73, 0xe8dcc0, 0xe79ab0]);
      for (const e of [-1, 1]) for (const z of [-2, 4, 9]) table(F, e * 8, z, 1);
      for (const e of [-1, 1]) { planter(F, e * 13, -8); planter(F, e * 13, 1); }
    },
    x(F) { // black market
      hall(F, "MOTH'S EXCHANGE", '#ff4fa8', { wall: 0x2f2f33, inner: 0x3a3238, floor: 0x2a2624, rug: 0x4a1f38, light: 0xff7ac0, awn: 0x55402c });
      counter(F, 0, -6, 12, 0x3a2f34); F.npc('moth', 0, -6.5, 'black marketeer');
      shelves(F, 0, -11.8, 22, true, [0x55402c, 0x7dff5a, 0x8a8f98, 0xff4fa8, 0x3a3f35]);
      for (const e of [-1, 1]) { for (const z of [-8, -5, 0, 7]) crates(F, e * 12.5, z); console_(F, e * 8, -8, 0xff4fa8); F.b(e * 7, -2, 0.1, 9, 3.6, 6.6, e < 0 ? 0x4a1f38 : 0x2a3a20); table(F, e * 8, 4); }
      F.sign('NO NAMES', 5, '#7dff5a', -14, 3.5, 3, H);
    },
    u(F) { // sump bar
      hall(F, 'THE DRIP', '#46e8ff', { wall: 0x55402c, inner: 0x3f3830, floor: 0x2a2624, rug: 0x1f3a3a, light: 0x60e8ff });
      F.spot('shopTheDrip', 0, -3.5); F.spot('shopTheDripKeeper', 0, -7.5); F.spot('shopTheDripDoor', 0, 15);
      counter(F, 0, -6, 18, 0x4a3a2e);
      shelves(F, 0, -11.8, 18, true, [0x7dff5a, 0x46e8ff, 0xff4fa8, 0xffa53d]);
      for (const e of [-1, 1]) { for (const z of [-1, 5]) table(F, e * 8, z, 1); for (const z of [-8, 0, 8]) { F.cyl(e * 13, 2.6, z, 1.1, 1.1, 5.2, 0x5c4a30, { seg: 10 }); F.cyl(e * 13, 2.6, z, 1.13, 1.13, 1.2, 0x7dff5a, { seg: 10, glow: 0.8 }); F.col(e * 13, z, 2.2, 2.2, 0, 5.2); } }
    },
  };
  function barracks(F, name) {
    hall(F, name, '#a06bff', { wall: 0x2b2b35, inner: 0x44424f, floor: 0x2c2c36, rug: 0x2a2438, light: 0xc9b0ff });
    for (const e of [-1, 1]) {
      for (const z of [-9, -3, 3]) {
        F.col(e * 11, z, 5, 2, 0, 2.6);
        for (const y of [0.6, 2]) { F.b(e * 11, z, 5, 2, y, y + 0.2, 0x55536a); F.b(e * 11, z, 4.6, 1.8, y + 0.2, y + 0.4, 0x3a2a5a); }
        for (const x of [8.6, 13.4]) F.b(e * x, z, 0.2, 2, 0, 2.6, 0x8f8aa0);
      }
      for (let z = 6.5; z < 11; z += 1.3) F.solid(e * 13.6, z, 1, 1.2, 0, 2.2, 0x4a4858);
      banner(F, e * 6, 6.2, -12.3, 0, 4.5);
    }
    console_(F, 0, -9);
    for (const e of [-1, 1]) table(F, e * 4.5, -2, 1);
  }

  // ------------------------------------------------------------ open lots
  function stall(F, x, z, ry, col, seller) {
    if (id === 'halden') return haldenStall(F, x, z, ry, col, Math.floor(R3() * 3), frame0, S, U, look, between, pk);
    const k = frame0(F, x, z, ry), wood = 0x6a4a34;
    for (const e of [-1, 1]) {
      k.b(e * 3, -1.8, 0.22, 0.22, 0, 3.2, wood); k.b(e * 3, 1.4, 0.22, 0.22, 0, 3.2, wood);
      k.b(e * 2, 1.3, 1.7, 0.9, 0, 1, wood); k.b(e * 2, 1.3, 1.8, 1, 1, 1.08, S.trim); k.col(e * 2.15, 1.3, 2, 1, 0, 1.1);
      for (const i of [-1, 1]) k.b(e * 2 + i * 0.4, 1.3, 0.4, 0.5, 1.08, 1.08 + between(0.15, 0.45), pk([0xe0622d, 0xd9a441, 0x6fae58, 0xe85d9a, 0x58d8d0]));
    }
    k.solid(0, -2.05, 6.3, 0.6, 0, 2.6, pk(S.walls), sf('paint'));
    for (let i = 0; i < 5; i++) { k.b(-2.8 + i * 1.4, 0.1, 1.4, 4.2, 3.2, 3.4, i & 1 ? 0xe8dcc0 : col); k.win(-2.8 + i * 1.4, 2.96, 2.22, 1.3, 0.48, i & 1 ? col : 0xe8dcc0); }
    for (let i = -1; i <= 1; i++) k.win(i * 1.6, 1.9, -1.73, 0.8, 0.6, pk(S.win), 0, { glow: 1 });
    k.b(0, 1.9, 5, 0.08, 3.05, 3.12, 0xffd9a0, { glow: 1.6 });
    if (U) { U.pool(k, 0, 2.4, 4.4, 3, look.pool.shop); U.sign(k, 0, 3.75, 2.25, 3.4); }
  }
  const AWN = [0xe85d9a, 0xffb02e, 0x2fbfb4, 0x8a5ad0, 0xe0622d, 0x5ab04a];
  function commerceStall(F,x,z,ry,col,lot,slot) {
    // Exactly the original stall draw, including its RNG consumption.
    const before=U?.signs.length||0;
    stall(F,x,z,ry,col);
    const label=U?.signs.length>before?look.signs[U.signs.at(-1).cell]?.[0]:null;
    const a='nativeMarket'+lot+'_'+slot;
    const dx=Math.round(Math.sin(ry)),dz=Math.round(Math.cos(ry));
    // Keep commerce-only anchors out of the story/navigation registry.
    const point=(u,v)=>{const [ax,az]=F.at(u,v);return {x:ox+ax,y:oy,z:oz+az};};
    nativeCounters.push({anchor:a,lot,slot,label,front:point(x+dx*2.75,z+dz*2.75),
      keeper:point(x-dx*.2,z-dz*.2),door:point(x+dx*6,z+dz*6)});
  }
  function market(F, lot) {
    const counters=[[-9,-8,0],[9,-8,0],[-9,8,PI],[9,8,PI]];
    if(id!=='glass')counters.push([-12,0,H]);
    counters.forEach(([x,z,ry],slot)=>commerceStall(F,x,z,ry,pk(AWN),lot,slot));
    crates(F, 12, -1); vending(F, 13, 3, -H);
    for (let i = 0; i < 4; i++) { const x = (i < 2 ? -3.5 : 3.5) + between(-0.2, 0.2), z = (i & 1 ? 0.45 : -0.45); F.cyl(x, 0.6, z, 0.42, 0.42, 1.2, pk(AWN), { seg: 6 }); if (i & 1) F.col(x, 0, 0.9, 1.8, 0, 1.2); }
    for (const e of [-1, 1]) { F.cyl(e * 16, 3, 0, 0.1, 0.14, 6, 0x3a3236, { seg: 5 }); F.col(e * 16, 0, 0.3, 0.3, 0, 6); }
    for (let i = 0; i < 9; i++) { const x = -14.4 + i * 3.6, y = 5.6 - Math.sin(i / 8 * PI) * 0.8; F.add(gem, pk(AWN), x, y, 0, 0.55, 0.7, 0.55, { glow: 1.3 }); F.b(x, 0, 3.6, 0.04, y + 0.4, y + 0.44, 0x222228); }
    F.node(0, 0); F.node(0, -12); F.node(0, 12);
  }
  let domes = 0;
  function park(F) {
    const stone = id === 'canopy' ? 0xd8d0bc : id === 'court' ? 0x44424f : 0x7a6a5c;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sx * 9.5, z = sz * 9.5;
      F.solid(x, z, 11, 11, 0, 0.45, stone); F.b(x, z, 10, 10, 0.45, 0.48, id === 'court' ? 0x2c3038 : id === 'sump' ? 0x3a3a22 : 0x4f7a3c, sf('foliage'));
      tree(F, x + sx, z + sz, between(1.1, 1.7), 0.45);
      if (id === 'halden') for (let i = 0; i < 2; i++) haldenParkBush(F, x + between(-4, 4), z + between(-4, 4), R3, look, C_LEAF());
      else for (let i = 0; i < 2; i++) F.add(gem, C_LEAF(), x + between(-4, 4), 0.55, z + between(-4, 4), 1.2, 0.6, 1.2, { ry: i });
      if (sx === sz) bench(F, sx * 2.6, sz * 9, false);
    }
    if (id === 'canopy') {
      F.solid(0, 0, 8, 8, 0, 0.45, 0xd8d0bc); F.b(0, 0, 7, 7, 0.45, 0.48, 0x2a90a8, { glow: 0.8 });
      F.cyl(0, 1.3, 0, 0.3, 0.6, 2, 0xf3ecd8); F.col(0, 0, 1.2, 1.2, 0, 2.3); F.add(gem, 0x9ff0ff, 0, 2.7, 0, 1.1, 1.4, 1.1, { glow: 1.2 });
      F.b(0, 0, 33, 1.4, 0, 0.03, 0x2a90a8, { glow: 0.65 });
      if (domes++ < 4) { for (let i = 0; i < 4; i++) F.add(arc, 0xf3ecd8, 0, 6, 0, 13, 10, 13, { ry: i * PI / 4 }); for (const y of [6, 12.5]) { const r = y === 6 ? 13 : 9.8; for (let i = 0; i < 12; i++) { const a = i * PI / 6; F.add(unit, 0x9fe0e0, Math.cos(a) * r * 0.985, y, Math.sin(a) * r * 0.985, 0.15, 0.15, r * 0.52, { ry: -a, glow: 0.9 }); } } for (let i = 0; i < 4; i++) { const a = i * PI / 4; for (const e of [-1, 1]) F.solid(Math.cos(a) * 13 * e, -Math.sin(a) * 13 * e, 0.5, 0.5, 0, 6, 0xf3ecd8); } F.cyl(0, 16.4, 0, 0.1, 0.5, 2, S.trim); }
      else for (const e of [-1, 1]) F.add(gem, 0xf3ecd8, 0, 4 + e, 0, 0.6, 0.6, 0.6);
    } else planter(F, 0, 0, 3, 3);
    F.node(0, -8); F.node(0, 8); F.node(-8, 0); F.node(8, 0);
  }

  const CENTRE = {
    halden(F) { return haldenCentre(F, frame0, basin, S, U); },
    glass(F) {
      basin(F, 0x5a6a7a);
      for (let i = 0; i < 6; i++) { const a = i * PI / 3, r = i & 1 ? 2.2 : 1.6, h = between(7, 12); F.add(gem, pk([0x6ff0e0, 0xe85dd0, 0xffd860, 0x8fa0ff]), Math.cos(a) * r, h / 2 + 0.5, Math.sin(a) * r, 2, h, 2, { glow: 0.9, ry: a }); }
      F.add(gem, 0xbffcf5, 0, 10, 0, 3.6, 19, 3.6, { glow: 1.3 }); F.lamp(0, 8, 0, 0x8ff2ea);
      for (let i = 0; i < 4; i++) { const k = frame0(F, 0, 0, i * H); for (let j = -1; j < 2; j += 2) { k.solid(j * 6, 12.6, 0.25, 0.25, 0, 9.6, 0x3a4650); k.b(j * 6, 12.6, 3, 0.2, 7.6, 9.4, pk(AWN), { glow: 1.1 }); } k.b(0, 12.6, 12, 0.08, 9.5, 9.6, 0x2a3038); }
    },
    court(F) {
      for (let i = 0; i < 3; i++) { const s = 30 - i * 6; F.solid(0, 0, s, s, 0, 0.4 * (i + 1), [0x34343f, 0x44424f, 0x55536a][i]); F.b(0, 0, s - 0.3, s - 0.3, 0.4 * (i + 1), 0.4 * (i + 1) + 0.02, [0x3b3b45, 0x4a4856, 0x34343f][i]); }
      F.solid(0, 0, 8, 8, 1.2, 4, 0x2b2b35); F.add(tapered, 0x25252e, 0, 25, 0, 5.5, 42, 5.5); F.add(tapered, 0x8f8aa0, 0, 48, 0, 2.6, 4, 2.6); F.col(0, 0, 5.5, 5.5, 4, 46);
      for (let i = 0; i < 4; i++) { const k = frame0(F, 0, 0, i * H); k.b(0, 2.55, 0.3, 0.6, 6, 34, S.glow, { glow: 1.4 }); k.b(0, 4.05, 5, 0.1, 2.3, 2.8, S.glow, { glow: 1.2 }); }
      F.add(gem, 0xc9a0ff, 0, 53, 0, 3, 5, 3, { glow: 2.5 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { F.solid(sx * 15.8, sz * 15.8, 1.2, 1.2, 0, 3, 0x2b2b35); F.add(gem, S.glow, sx * 15.8, 3.6, sz * 15.8, 1, 1.4, 1, { glow: 2 }); }
      F.npc('hale', -4, 10, 'prefect', 0, 0.8); F.node(-12.5, 12.5, 0.4); F.node(0, 10, 0.8); F.lamp(0, 7, 8);
    },
    canopy(F) {
      F.solid(0, 0, 18, 18, 0, 0.45, 0xd8d0bc); F.b(0, 0, 16.4, 16.4, 0.45, 0.48, 0x2a90a8, { glow: 0.85 });
      F.solid(0, 0, 7, 7, 0, 0.9, 0xe8dcc0); tree(F, 0, 0, 3.2, 0.9);
      for (let i = 0; i < 4; i++) F.add(arc, 0xf3ecd8, 0, 0.3, 0, 15, 19, 15, { ry: i * PI / 4 });
      for (let i = 0; i < 4; i++) { const a = i * PI / 4; for (const e of [-1, 1]) F.col(Math.cos(a) * 15 * e, -Math.sin(a) * 15 * e, 0.6, 0.6, 0, 3); }
      for (let i = 0; i < 16; i++) { const a = i * PI / 8; F.add(unit, 0x9fe0e0, Math.cos(a) * 11.6, 12.3, Math.sin(a) * 11.6, 0.15, 0.2, 4.6, { ry: -a, glow: 0.9 }); }
      F.cyl(0, 20.3, 0, 0.1, 0.6, 2.6, S.trim);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) planter(F, sx * 14, sz * 14, 3, 3);
      F.lamp(0, 7, 8);
    },
    sump(F) {
      basin(F, 0x4a3a2e, 0x6ad830);
      for (const [x, z, h] of [[-2, -2, 16], [2.4, 0, 22], [-0.5, 2.6, 12]]) { F.cyl(x, h / 2, z, 1.1, 1.5, h, 0x5c3426, { seg: 10 }); for (let y = 4; y < h; y += 5) F.cyl(x, y, z, 1.5, 1.5, 0.5, 0x2c2420, { seg: 10 }); F.cyl(x, h, z, 1.3, 1.3, 0.4, 0xffa53d, { seg: 10, glow: 1.3 }); for (let p = 0; p < 3; p++) F.add(gem, 0x8a9086, x + p * 1.4, h + 2 + p * 2.4, z, 2.4 + p * 1.2, 2 + p, 2.4 + p * 1.2, { ry: p * 2 }); }
      F.lamp(0, 5, 8); F.lamp(0, 5, -8, 0xff4fa8);
    },
  };
  function basin(F, col, water = 0x2aa0b0) {
    F.solid(0, 0, 16, 16, 0, 0.45, col); F.b(0, 0, 14.6, 14.6, 0.45, 0.48, water, { glow: 0.7 }); F.solid(0, 0, 6, 6, 0, 1, col);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { planter(F, sx * 13, sz * 13, 3.4, 3.4); bench(F, sx * 11.5, sz * 3.5, false); bench(F, sx * 3.5, sz * 11.5, true); }
    for (const e of [-1, 1]) { lampPost(F, e * 11, 0); lampPost(F, 0, e * 11); }
  }

  const SPECIAL = {
    Y(F) { // guarded courtyard with the console
      for (const e of [-1, 1]) {
        F.solid(e * 10.5, 15, 11, 1, 0, 3.2, 0x2b2b35); F.solid(e * 10.5, -15, 11, 1, 0, 3.2, 0x2b2b35);
        F.solid(e * 15.5, 9, 1, 13, 0, 3.2, 0x2b2b35); F.solid(e * 15.5, -9, 1, 13, 0, 3.2, 0x2b2b35);
        for (const [x, z, w, d] of [[10.5, 15, 11.2, 1.2], [10.5, -15, 11.2, 1.2], [15.5, 9, 1.2, 13.2], [15.5, -9, 1.2, 13.2]]) F.b(e * x, z, w, d, 3.2, 3.45, S.glow, { glow: 0.9 });
        for (const z of [-15, 15]) { F.solid(e * 4.6, z, 1.4, 1.8, 0, 5, 0x44424f); F.add(gem, S.glow, e * 4.6, 5.6, z, 1, 1.4, 1, { glow: 2 }); }
        banner(F, e * 10.5, 3.1, 15.55, 0, 2.6); crates(F, e * 13, -12.5);
      }
      F.b(0, 0, 12, 12, 0, 0.04, 0x45217a); F.b(0, 0, 10, 10, 0, 0.06, 0x2b2b35);
      console_(F, 0, -2); for (const e of [-1, 1]) { F.solid(e * 2.2, -2.4, 1, 1, 0, 3, 0x34343f); F.b(e * 2.2, -2.4, 1.05, 1.05, 2.3, 2.5, S.glow, { glow: 1.5 }); }
      F.spot('terminal', 0, -0.6); F.node(0, 3); F.node(0, 11); F.node(0, 17); F.lamp(0, 5, 0);
      [[-8, 8], [8, 8], [-9, 0], [9, 0], [-8, -8], [8, -8]].forEach(([x, z], i) => { F.spot('g' + (i + 1), x, z); F.b(x, z, 2, 2, 0, 0.07, 0x8f8aa0); F.b(x, z, 1.4, 1.4, 0, 0.09, 0x2b2b35); });
    },
    R(F) { // race stand facing the north pad
      F.solid(0, -13.5, 12, 0.5, 0, 4, 0x2b6e73); F.sign('SKYWAY RACE CLUB', 10, '#ffe6b0', 0, 5.2, -13.8, PI);
      F.b(0, -13.55, 10.4, 0.4, 3.9, 6.5, 0x1a1a20);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) F.b(-4.5 + i, -13.8, 0.95, 0.06, 2.6 + j * 0.5, 3.1 + j * 0.5, (i + j) & 1 ? 0x1a1a20 : 0xf0e9da);
      for (const e of [-1, 1]) { F.solid(e * 8, -15.5, 0.4, 0.4, 0, 8, 0xd9a441); F.b(e * 7, -15.5, 2, 0.08, 6, 8, e < 0 ? 0xe0622d : 0x2b6e73); }
      F.npc('jinx', 0, -16, 'race organiser', PI); F.node(0, -18.5);
      mockCar(F, -6, -4, 0xe0622d); mockCar(F, 6, -4, 0xf0e9da);
      for (const e of [-1, 1]) { tree(F, e * 13, 6, 1.4); tree(F, e * 13, -8, 1.2); bench(F, e * 6, 8, true); planter(F, e * 13, 14, 4, 2); }
      F.node(0, 4);
    },
    K(F) { // scrap yard
      for (const [x, z] of [[-10, -9], [9, -10], [-11, 5], [11, 6], [0, -12]]) {
        F.col(x, z, 7, 6, 0, 2.6);
        F.b(x, z, 6.6, 5.6, 0, 1, 0x4a3a30);
        for (let i = 0; i < 18; i++) F.add(unit, pk([0x6a4630, 0x8a5230, 0x55585e, 0x3a3f35, 0x7a6a3a]), x + between(-2.4, 2.4), between(0.6, 2.4), z + between(-1.9, 1.9), between(0.4, 2.2), between(0.2, 1), between(0.4, 2), { rx: between(-0.5, 0.5), ry: R() * 3, rz: between(-0.5, 0.5) });
      }
      F.solid(14, -3, 1.4, 1.4, 0, 16, 0xb0802a); F.b(6, -3, 18, 0.8, 15.2, 16, 0xb0802a); F.b(-2, -3, 0.15, 0.15, 7, 15.2, 0x222228); F.cyl(-2, 6.4, -3, 1.4, 1.1, 1.2, 0x55585e);
      for (const e of [-1, 1]) { F.solid(e * 11, 15.5, 11, 0.4, 0, 2.4, 0x55402c); for (let x = 6; x < 17; x += 1.4) F.b(e * x, 15.75, 0.25, 0.1, 0, 2.7, 0x6a4630); }
      F.b(0, 15.5, 11.4, 0.5, 4.6, 6.6, 0x2a2420); for (const e of [-1, 1]) F.solid(e * 5.6, 15.5, 0.5, 0.5, 0, 6.6, 0x55402c);
      F.sign("GRIST'S SCRAP", 10, '#ffa53d', 0, 5.6, 15.8);
      for (let i = 0; i < 4; i++) barrel(F, -4 - i * 1.1, -5, pk([0x8a8a3a, 0x8a4a32]));
      console_(F, 6, 0, 0xffa53d); F.npc('grist', 1, 3, 'scrapper'); F.node(0, 8); F.node(0, 17); F.lamp(0, 5, 2, 0xffa53d);
    },
    N(F) { // noodle stall and neighbours
      stall(F, 0, 0, 0, 0xe0622d); F.npc('pim', 0, 1.3, 'noodle cook');
      for (const e of [-1, 1]) { F.cyl(e * 2, 1.3, 1.3, 0.45, 0.35, 0.45, 0x8a8f98); F.add(gem, 0xd8e0e0, e * 2, 1.9, 1.3, 0.6, 0.5, 0.6); }
      F.b(0, 2.3, 6, 0.3, 3.4, 4.8, 0x1a1a20); F.sign("PIM'S NOODLES", 5.6, '#ffd860', 0, 4.1, 2.5);
      for (const e of [-1, 1]) { table(F, e * 7, 8, 1); table(F, e * 12, 3, 1); commerceStall(F, e * 10, -9, 0, pk(AWN),104,e<0?0:1); }
      crates(F, -13, 12); vending(F, 13, 12, PI); F.node(0, 4.5); F.node(0, 12);
    },
    F(F) { // foundry tanks
      for (const [x, z, h] of [[-8, -7, 15], [8, -6, 20], [-6, 8, 11]]) {
        F.cyl(x, h / 2 + 0.6, z, 6, 6, h, pk(S.walls), { seg: 14 }); F.add(dome, 0x55402c, x, h + 0.6, z, 12, 5, 12); F.col(x, z, 10.4, 10.4, 0, h + 0.6);
        for (let y = 3; y < h; y += 4.5) F.cyl(x, y, z, 6.15, 6.15, 0.4, 0x2c2420, { seg: 14 });
        F.b(x, z + 6.05, 0.7, 0.2, 2, h - 2, pk(S.win), { glow: 1 }); F.b(x, z, 8.4, 8.4, 0, 0.6, 0x2c2420);
      }
      for (const y of [6, 8.4]) F.cyl(0, y, -6.5, 0.6, 0.6, 16, 0x8a5230, { rz: H });
      F.cyl(8, 9, 5, 0.7, 0.7, 20, 0x6a6a3a, { rx: H }); F.solid(9, 9, 6, 5, 0, 3, 0x3a3f35); F.win(9, 1.6, 11.52, 3, 1.2, 0xff4fa8, 0, { glow: 1.3 });
      crates(F, 2, 10); F.node(0, 0); F.node(0, 14);
    },
  };

  // ------------------------------------------------------------ places with their own ground plan
  function finish(pads) {
    const live = DISTRICTS.find(q => q.id === def.id);
    if (live?.cx === def.cx && live.cz === def.cz && live.y === def.y) bindDistrictTowers(def, ox, oy, oz, masses);
    addHull();
    return { group, boxes, pads: pads.map(([x, z]) => ({ x: ox + x, y: oy, z: oz + z })), nodes, npcs, spots, lamps, parked, nativeCounters, nativePortals, nativeCargoKiosks, nativeVending, masses, screens, folk: S.folk };
  }
  // stepped keel and the pillar down to the city floor
  function keel(w, d) {
    const bot = -900 - def.y;
    [[0.75, -16, -10], [0.46, -26, -16], [0.29, -42, -26]].forEach(([k, y0, y1], i) => W.b(0, 0, w * k, d * k, y0, y1, i & 1 ? 0x2a2a30 : S.under));
    W.cyl(0, (bot - 42) / 2, 0, 18, 13, -42 - bot, S.under, { seg: 10 });
    for (let y = -70; y > bot + 10; y -= 55) W.cyl(0, y, 0, 22, 22, 4, 0x2a2a30, { seg: 10 });
  }

  function anchorage() {
    const AMBER = S.glow, TEAL = 0x43e0d4, STEEL = 0x3a3e46;
    const paint = (x, z, w, d, col, y = 0.04, o) => W.add(quad, col, x, y, z, w, d, 1, { rx: -H, ...o });
    W.col(0, 0, 240, 240, -10, 0); W.b(0, 0, 240, 240, -10, -0.05, S.under); paint(0, 0, 240, 240, S.deck, 0); keel(240, 240);
    for (let f = 0; f < 4; f++) {
      const P = frame(0, 0, f);
      P.b(0, 120.2, 240, 0.5, -1.4, -0.7, S.trim);
      for (let x = -108; x <= 108; x += 12) { P.b(x, 120.15, 1.2, 0.6, -10, -1.4, 0x2a2a30); P.win(x + 6, -5, 120.08, 5, 1, pk(S.win), 0, { glow: 0.85 }); }
      P.col(0, 119.7, 239.6, 0.3, 0, 1.1); P.b(0, 119.7, 239.6, 0.16, 1, 1.12, S.rail); P.b(0, 119.7, 239.6, 0.08, 0.55, 0.63, S.rail);
      for (let x = -116; x <= 116; x += 8) P.b(x, 119.7, 0.16, 0.2, 0, 1.05, 0x2c2c32);
      for (let x = -108; x <= 108; x += 24) P.b(x, 118.6, 2.4, 0.7, 0, 0.06, TEAL, { glow: 1.4 });
    }
    // apron: slab joints, guide lines and landing circles
    for (let v = -96; v <= 96; v += 24) { paint(v, 0, 0.18, 240, 0x84847c, 0.015); paint(0, v, 240, 0.18, 0x84847c, 0.02); }
    for (const z of [-25, 30, 85]) { paint(3, z, 150, 0.9, 0xd9861f, 0.04); paint(3, z + 1.4, 150, 0.25, 0xe8dcc0, 0.045); }
    for (const x of [-30, 30]) paint(x, 30, 0.9, 160, 0xd9861f, 0.05);
    for (const x of [-62, 56]) for (let z = -52; z <= 108; z += 6) paint(x, z, 0.35, 3, TEAL, 0.055, { glow: 0.8 });
    const pads = [[30, 85], [-30, 85], [-30, 30], [30, 30], [-30, -25], [30, -25]];
    pads.forEach(([x, z], i) => {
      W.cyl(x, 0.035, z, 14.6, 14.6, 0.05, 0x3a3c44, { seg: 32 });
      W.add(padRing, i & 1 ? TEAL : AMBER, x, 0.08, z, 1, 1, 1, { rx: H, glow: 1.3 });
      W.add(padRing, 0xe8dcc0, x, 0.07, z, 0.62, 0.62, 0.25, { rx: H });
      for (const e of [-1, 1]) { paint(x + e * 3, z, 1.2, 9, 0xe8dcc0, 0.075); paint(x + e * 11, z, 3.4, 0.6, 0xd9861f, 0.075); paint(x, z + e * 11, 0.6, 3.4, 0xd9861f, 0.075); }
      paint(x, z, 5, 1.2, 0xe8dcc0, 0.08);
      for (let k = 0; k <= i % 3; k++) paint(x - 2 + k * 2, z + 6.5, 1, 2, TEAL, 0.075, { glow: 0.9 });
    });

    function mast(x, z) {
      W.solid(x, z, 0.9, 0.9, 0, 24, STEEL); W.b(x, z, 2, 2, 0, 0.6, 0xd9861f); W.b(x, z, 5.4, 1.4, 23.6, 24.4, 0x25272e);
      for (const e of [-1, 1]) { W.b(x + e * 1.4, z, 2, 1.6, 23.2, 23.6, 0xffc078, { glow: 2.2 }); W.b(x + e * 2, z, 0.8, 1.5, 24.4, 24.9, 0x25272e); }
      W.lamp(x, 6, z, 0xffa448);
    }
    for (const [x, z] of [[-66, -70], [-66, 30], [-66, 98], [66, -54], [52, 52], [0, -55], [0, 112]]) mast(x, z);

    // control tower
    mass('terminal', W, 0, -96, 22, 14, 0, 5); mass('control', W, 0, -96, 7, 7, 5, 34); mass('concourse', W, -78.5, 0, 13, 160, 8, 8.6);
    W.solid(0, -96, 22, 14, 0, 5, 0x55606a); W.b(0, -96, 22.6, 14.6, 5, 5.5, S.trim);
    for (let x = -8; x <= 8; x += 4) if (x) W.win(x, 2.6, -88.94, 2.6, 2, pk(S.win), 0, { glow: 0.9 });
    W.b(0, -88.9, 3, 0.1, 0, 3.4, 0x1c1e24); W.b(0, -88.85, 3.4, 0.08, 3.4, 3.65, AMBER, { glow: 1.4 });
    W.solid(0, -96, 7, 7, 5, 34, 0x8a8c90); for (let y = 10; y < 34; y += 6) W.b(0, -96, 7.4, 7.4, y, y + 0.8, y % 12 === 10 ? 0xd9861f : S.trim);
    for (const e of [-1, 1]) W.b(e * 3.55, -96, 0.1, 0.8, 6, 33, TEAL, { glow: 1.1 });
    W.solid(0, -96, 15, 15, 34, 35.4, STEEL); W.col(0, -96, 14, 14, 35.4, 41.6);
    W.b(0, -96, 13, 13, 35.4, 39.4, 0x9ff5ee, { glow: 0.95 });
    for (let i = -6.5; i <= 6.5; i += 3.25) { for (const e of [-1, 1]) { W.b(i, -96 + e * 6.6, 0.3, 0.3, 35.4, 39.4, STEEL); W.b(e * 6.6, -96 + i, 0.3, 0.3, 35.4, 39.4, STEEL); } }
    W.b(0, -96, 16, 16, 39.4, 40.4, 0x55606a); W.b(0, -96, 16.2, 16.2, 39.7, 40, AMBER, { glow: 1.3 }); W.b(0, -96, 10, 10, 40.4, 41.6, STEEL);
    // Existing tower fittings occupy opposite rim corners, leaving the
    // authored 14m crown clear for one eligible small spacecraft.
    W.cyl(-6.4, 47, -102.4, 0.12, 0.35, 11, 0x8f9298, { seg: 6 }); W.add(gem, 0xff4a3a, -6.4, 52.8, -102.4, 0.9, 0.9, 0.9, { glow: 2.4 });
    W.col(-6.4, -102.4, .9, .9, 41.6, 53.3);
    W.add(dome, 0xc8ccd0, 6.6, 43.4, -89.4, 4.4, 1.6, 4.4, { rx: 2.3 }); W.cyl(6.6, 42.2, -89.4, 0.2, 0.2, 1.6, STEEL, { seg: 5 });
    W.col(6.6, -89.4, 4.4, 4.4, 41.6, 45.6);
    W.sign('THE ANCHORAGE', 17, '#ffa53d', 0, 7.6, -88.6);
    W.spot('tower', 0, -85);

    // passenger concourse along the west side
    W.solid(-117, 0, 1.2, 160, 0, 10, 0x4a565e); W.b(-116.3, 0, 0.2, 160, 9.2, 9.6, TEAL, { glow: 1 });
    for (const x of [-110.5, -78.5]) { W.b(x, 0, 13, 160, 8, 8.6, 0x6a7880); W.col(x, 0, 13, 160, 8, 8.6); W.b(x, 0, 0.5, 160, 8.6, 8.65, TEAL, { glow: 0.9 }); }
    for (let z = -78; z <= 78; z += 19.5) {
      W.solid(-72.8, z, 0.8, 0.8, 0, 8, STEEL); W.b(-72.8, z, 1.1, 1.1, 0, 1, 0xd9861f); W.solid(-104, z, 0.6, 0.6, 0, 8, STEEL);
      W.b(-94.5, z, 45, 0.5, 8.1, 8.5, STEEL); W.b(-78.5, z + 6, 10, 0.5, 7.85, 8, 0xffd9a0, { glow: 1.4 });
    }
    W.b(-71.9, 0, 0.2, 160, 7.6, 8, AMBER, { glow: 1 });
    for (let z = -84; z <= 84; z += 12) paint(-94, z, 44, 5.8, 0xc2a678, 0.03);
    for (const z of [-36, 0, 36]) { // departure boards
      W.b(-116.2, z, 0.3, 13, 3.8, 7.6, 0x14161e);
      for (let i = 0; i < 6; i++) { const y = 4.2 + i * 0.55, l = between(4, 7.5), col = i === 5 ? AMBER : pk([TEAL, TEAL, 0xffc070, 0xff6a5a]); W.win(-116, y, z + 5.8 - l / 2, l, 0.28, col, H, { glow: 1.2 }); W.win(-116, y, z - 4.4, between(1.4, 2.8), 0.28, col, H, { glow: 1.2 }); }
    }
    for (const [i,z] of [-58, -18, 18, 58].entries()) commerceStall(W, -111, z, H, pk([0x2f8f8a, 0xd9861f, 0x8a4a32]),101,i);
    for (const z of [-54, -46, -28, -10, 10, 28, 46, 54]) for (const x of [-94, -86]) bench(W, x, z, false);
    for (const z of [-68, 68]) { kiosk(W, -96, z, H); vending(W, -112, z + 6, H); planter(W, -90, z, 3, 3, false); }
    W.sign('DEPARTURES', 14, '#6ff0e0', -71.6, 10.4, 0, H);
    W.sign('GATE A', 6, '#ffa53d', -71.6, 9.8, -52, H); W.sign('GATE B', 6, '#ffa53d', -71.6, 9.8, 52, H);
    W.lamp(-90, 6.5, -20, 0x6ff0e0); W.lamp(-90, 6.5, 24, 0xffb45e); W.lamp(-90, 6.5, 62, 0x6ff0e0);
    W.spot('concourse', -99, 0);

    // hangars, open to the west
    [[-30, '1'], [26, '2']].forEach(([z, num]) => {
      const F = frame(96, z, 3);
      mass('hangar', F, 0, 0, 40, 36, 0, 13);
      F.solid(0, -17.6, 40, 0.8, 0, 13, 0x5a646c);
      for (const e of [-1, 1]) {
        F.solid(e * 19.6, 0, 0.8, 36, 0, 13, 0x5a646c); F.b(e * 19.6, 18.05, 1, 0.1, 0, 3, 0xd9861f); F.b(e * 19.6, 18.12, 0.3, 0.05, 3, 11, AMBER, { glow: 1.2 });
        for (let v = -12; v <= 12; v += 8) F.b(e * 19, v, 0.5, 0.8, 0, 13, STEEL);
        crates(F, e * 16.5, -14); barrel(F, e * 17.5, -8, e < 0 ? 0xd9861f : 0x2f8f8a); shelves(F, e * 18.6, 1, 9, false, [0x8a8f98, 0xd9861f, 0x2f8f8a], 3.2);
      }
      [[40, 13, 14, 0x6a727a], [30, 14, 15.4, 0x59636a], [17, 15.4, 16.4, 0x6a727a]].forEach(([w, y0, y1, col]) => F.solid(0, 0, w, 36, y0, y1, col));
      F.b(0, 17.6, 40, 0.8, 10.6, 13, 0x25272e); F.b(0, 18.05, 38, 0.1, 10.6, 10.85, AMBER, { glow: 1.3 });
      for (const x of [-10, 10]) F.b(x, 0, 0.5, 30, 12.8, 13, 0xffe0b0, { glow: 1.4 });
      F.b(0, -4, 39, 0.6, 9.6, 10.2, 0xb0802a); F.b(5, -4, 0.12, 0.12, 6, 9.6, 0x222228); F.b(5, -4, 1.6, 1.6, 5.2, 6, 0x55585e);
      console_(F, -6, -15.5); F.solid(5, -15.8, 8, 1.4, 0, 1, 0x5a4a40);
      for (let x = -15; x <= 15; x += 3) F.b(x, 6, 1.6, 0.5, 0, 0.03, x % 2 ? 0xd9861f : 0x25272e);
      F.sign('HANGAR ' + num, 9, '#ffa53d', 0, 11.85, 18.2);
      F.node(0, 13); F.node(-9, -2); F.node(9, -8); F.node(0, 22);
      F.spot('hangar' + num, 0, -8);
    });
    W.lamp(96, 8, -30, 0xffd9a0); W.lamp(96, 8, 26, 0xffd9a0);

    // cargo lanes
    const BOX = [0x8a4a32, 0x2f6a70, 0xb07a2a, 0x59636a, 0x6a7a52, 0xa8a090];
    function container(x, z, alongX, levels) {
      const w = alongX ? 12 : 2.8, d = alongX ? 2.8 : 12;
      W.col(x, z, w, d, 0, levels * 2.6);
      for (let k = 0; k < levels; k++) {
        const col = pk(BOX), y = k * 2.6;
        W.b(x, z, w, d, y + 0.06, y + 2.6, col);
        for (let t = -4; t <= 4; t += 2.7) W.b(x + (alongX ? t : 0), z + (alongX ? 0 : t), alongX ? 0.25 : w + 0.12, alongX ? d + 0.12 : 0.25, y + 0.2, y + 2.45, 0x2c2a2e);
      }
    }
    for (const x of [34, 46, 58, 82, 94, 106]) for (const z of [-106, -92, -68]) if (R() < 0.9) container(x, z, false, 1 + Math.floor(R() * 2.6));
    for (const z of [58, 72, 90, 106]) for (const x of [66, 86, 106]) if (R() < 0.82) container(x, z, true, 1 + Math.floor(R() * 2.4));
    for (const x of [-104, -88, -56]) container(x, 108, true, 1 + Math.floor(R() * 2));
    for (const [x, z] of [[-42, 108], [-74, 102], [52, -80], [76, 80]]) crates(W, x, z);
    W.spot('yard', 70, -80); W.spot('ambush', 76, 98);

    // fuel farm and pipe runs
    for (const x of [-100, -78, -56]) {
      mass('tank', W, x, -104, 13, 13, 0, 13);
      W.cyl(x, 6.5, -104, 7.6, 7.6, 13, 0xc8c4b8, { seg: 14 }); W.add(dome, 0x9a968c, x, 13, -104, 15.2, 5, 15.2); W.col(x, -104, 13, 13, 0, 14.5);
      for (const y of [1, 8.5]) W.cyl(x, y, -104, 7.75, 7.75, 0.7, 0xd9861f, { seg: 14 });
      W.b(x, -96.3, 0.5, 0.3, 1.5, 12.5, TEAL, { glow: 1.1 }); W.cyl(x + 3, 5.4, -93, 0.45, 0.45, 8, 0x8a5230, { rx: H, seg: 6 });
    }
    for (const y of [5.4, 6.8]) W.cyl(-77, y, -89, 0.55, 0.55, 66, y < 6 ? 0x8a5230 : 0x2f8f8a, { rz: H });
    for (let x = -108; x <= -46; x += 12.4) W.solid(x, -89, 0.5, 0.5, 0, 5, STEEL);
    for (const [x, len] of [[-99, 18], [-74, 20], [-50, 14]]) { W.cyl(x, 0.75, -82, 0.4, 0.4, len, 0x6a6e78, { rz: H }); W.col(x, -82, len, 0.8, 0, 1.15); for (let t = -len / 2 + 1; t < len / 2; t += 4) W.b(x + t, -82, 0.5, 1, 0, 0.6, STEEL); }
    W.sign('NO OPEN FLAME', 8, '#ff6a5a', -67, 3.4, -96);
    W.lamp(-77, 5, -86, 0xffa448);
    W.spot('fuel', -66, -86);

    for (const [type, x, z, yaw] of [['skycar', -54, -48, 0], ['skycar', -54, 4, PI], ['skycar', 99, -36, H], ['wasp', 94, 30, H], ['wasp', -52, 60, 0]]) parked.push({ type, x: ox + x, y: oy, z: oz + z, yaw });

    for (const x of [-46, 0, 46]) for (const z of [-44, 2, 57, 104]) W.node(x, z);
    for (const z of [-68, -36, 0, 36, 68]) { W.node(-80, z); W.node(-99, z); }
    for (const [x, z] of [[-60, -68], [-20, -74], [20, -74], [52, -54], [40, -80], [76, -80], [62, 2], [76, 65], [76, 98], [-60, 36]]) W.node(x, z);
    W.spot('spawn', 10, 102);
    return finish(pads);
  }

  function hollow() {
    const PALE = 0xa6b6c4, MID = 0x6f7e8e, DARK = 0x444f60, DEEP = 0x262e3c, TEAL = 0x3fd0c8, AMBER = 0xd08a3a;
    const stone = () => pk([MID, 0x62707f, 0x7b8a98]);
    const ring = (x, y, z, r, col, o) => W.add(halo, col, x, y, z, r, r, r, o);
    const floorRing = (x, y, z, r, col, o) => W.add(flat, col, x, y, z, r, r, 1, { rx: -H, ...o });
    keel(110, 250);
    // floor, split by the water channel
    for (const e of [-1, 1]) {
      W.solid(e * 26.2, -17, 47.6, 214, -10, 0, DEEP);
      W.add(quad, PALE, e * 26.2, 0.012, -17, 47.6, 214, 1, { rx: -H });
      W.b(e * 2.7, 2.5, 0.6, 133, 0, 0.06, DARK);
      for (let z = -74; z <= 66; z += 10) { paving(e * 8.5, z); paving(e * 15, z + 5); }
    }
    function paving(x, z) { W.add(quad, pk([0x94a4b2, 0xabbccb, 0x8999a8]), x + between(-0.4, 0.4), 0.025 + R() * 0.012, z, between(4.5, 6), between(5, 8), 1, { rx: -H }); }
    W.solid(0, -17, 4.8, 214, -10, -0.4, DEEP);
    W.add(quad, TEAL, 0, -0.34, 2.5, 4.8, 133, 1, { rx: -H, glow: 0.5 });
    for (const [z, l] of [[-94, 60], [80, 20]]) W.solid(0, z, 4.8, l, -0.4, 0, PALE);
    W.cyl(0, -0.33, 69, 4.5, 4.5, 0.05, TEAL, { seg: 18, glow: 0.6 });

    // entrance ledge: cracked, with the only landing circle
    W.solid(0, 110, 38, 40, -6, 0, DEEP); W.add(quad, MID, 0, 0.014, 110, 38, 40, 1, { rx: -H });
    W.solid(0, 132, 24, 4, -4, 0, DARK); W.add(quad, MID, 0, 0.018, 132, 24, 4, 1, { rx: -H });
    for (const [x, z, w, d] of [[-22, 100, 6, 14], [22, 104, 6, 10], [-21, 119, 4, 9]]) { W.solid(x, z, w, d, -4, -between(0.1, 0.45), DARK); }
    for (let i = 0; i < 14; i++) { const x = between(-22, 22), z = between(128, 138); W.add(unit, stone(), x, -between(3, 12), z, between(1, 4), between(1, 3), between(1, 4), { rx: between(-1, 1), ry: R() * 3, rz: between(-1, 1) }); }
    floorRing(0, 0.04, 113, 13.6, TEAL, { glow: 0.9 }); floorRing(0, 0.045, 113, 9, DARK); floorRing(0, 0.05, 113, 4.5, TEAL, { glow: 0.7 });
    // threshold: two great shells on posts
    for (const e of [-1, 1]) {
      W.solid(e * 14, 87, 4, 4, 0, 9, MID); W.b(e * 14, 87, 5, 5, 0, 1.2, DARK); W.b(e * 14, 87, 4.8, 4.8, 9, 10, PALE);
      shell(e * 14, 12.6, 87, 2.6, e);
      W.lamp(e * 9, 5, 88);
    }
    function shell(x, y, z, s, e) {
      for (let i = 0; i < 11; i++) { const a = i * 0.62, k = 1 - i / 13, r = s * k; W.add(blob, i & 1 ? PALE : 0x8a9aa8, x + e * Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, z, s * 1.25 * k, s * 1.25 * k, s * 0.9 * k); }
      ring(x + e * s * 0.8, y, z + s * 0.65, s * 0.45, TEAL, { glow: 0.8 });
      W.col(x, z, s * 2.2, s * 1.2, y - s * 1.3, y + s * 1.3);
    }
    function horn(x, y, z, e) {
      W.cyl(x - e * 1.6, y, z, 1.5, 0.22, 3.2, 0x7e8c9a, { rz: e * H, seg: 10 });
      W.add(halo, PALE, x - e * 3.2, y, z, 1.55, 1.55, 3, { ry: H });
      W.cyl(x - e * 3.14, y, z, 1.25, 1.25, 0.04, DEEP, { rz: H, seg: 10 });
      W.col(x - e * 1.7, z, 3.2, 3, y - 1.5, y + 1.5);
    }

    // nave: tall ribs, several of them broken
    const ribs = [[62, 2, 2], [42, 2, 1], [22, 0, 2], [2, 2, 2], [-18, 2, 0], [-38, 2, 2], [-58, 1, 2]];
    for (const [z, west, east] of ribs) for (const [e, state] of [[-1, west], [1, east]]) {
      const x = e * 19, h = state ? 20 : between(3, 8);
      W.b(x, z, 4.6, 4.6, 0, 1, DARK); W.solid(x, z, 3.2, 3.2, 0, h, stone());
      for (let y = 4; y < h - 1; y += 5) W.b(x, z, 3.6, 3.6, y, y + 0.5, DARK);
      if (!state) { W.add(unit, MID, x, h + 0.2, z, 2.6, 2, 2.4, { rz: e * 0.4, rx: 0.3 }); rubble(x - e * 3.5, z + 3); continue; }
      W.b(x - e * 1.65, z, 0.15, 0.5, 1.5, h - 2, TEAL, { glow: 0.55 });
      let px = x, py = h;
      for (let i = 0; i < (state === 2 ? 4 : 2); i++) {
        const a = 0.25 + i * 0.34, len = 5.6, nx = px - e * Math.sin(a) * len, ny = py + Math.cos(a) * len, t = 2.8 - i * 0.45;
        W.add(unit, stone(), (px + nx) / 2, (py + ny) / 2, z, t, len + 0.8, t, { rz: e * a });
        W.col((px + nx) / 2, z, Math.abs(nx - px) + 1, t, py, ny); px = nx; py = ny;
      }
      if (state === 2) W.add(gem, PALE, px, py + 0.4, z, 1.6, 2.6, 1.6);
      horn(x - e * 1.6, 9, z, e);
    }
    // chains from the rib ends
    for (const [x, z, y0, y1] of [[-9, 42, 8, 31], [8, 22, 12, 34], [-10, 2, 5, 33], [10, -38, 7, 33], [-8, -38, 14, 34], [13, 62, 9, 27]]) {
      for (let y = y0, i = 0; y < y1; y += 0.75, i++) W.b(x, z, i & 1 ? 0.14 : 0.5, i & 1 ? 0.5 : 0.14, y, y + 0.9, 0x3a3c42);
      W.col(x, z, 0.4, 0.4, y0, y1); W.add(halo, 0x6a7686, x, y0 - 0.8, z, 0.9, 0.9, 6, { ry: between(0, 1.5) });
    }

    function rubble(x, z) {
      W.solid(x, z, 2.6, 2.2, 0, 1.1, stone()); W.solid(x + 1.9, z + 1.3, 1.4, 1.4, 0, 0.5, DARK);
      for (let i = 0; i < 6; i++) W.add(unit, stone(), x + between(-3, 3), between(0.05, 0.25), z + between(-3, 3), between(0.3, 1.1), between(0.2, 0.5), between(0.3, 1.1), { ry: R() * 3, rz: between(-0.3, 0.3) });
    }
    for (const [x, z] of [[-11, 33], [12, -6], [-13, -30], [10, 50], [28, -58], [-29, 70]]) rubble(x, z);
    // a fallen column drum, and a whole column across the side aisle
    W.cyl(-26, 1.1, 14, 1.2, 1.2, 12, MID, { rz: H, ry: 0.2, seg: 10 }); W.col(-26, 14, 12, 2.4, 0, 2.2);
    W.cyl(27, 0.9, 60, 1, 1.1, 9, MID, { rx: H, seg: 10 }); W.col(27, 60, 2, 9, 0, 1.9);

    // outer walls, broken to different heights
    for (const e of [-1, 1]) for (let z = 74; z >= -110; z -= 8) {
      if (e < 0 && (z === 34 || z === -22) || e > 0 && z === -46) continue;
      const gallery = e > 0 && z <= 34 && z >= -30, h = gallery ? 15 + R() * 9 : R() < 0.18 ? between(1.2, 3) : between(7, 24);
      W.solid(e * 36, z, 3, 8.05, 0, h, stone()); W.b(e * 36, z, 3.6, 8.1, 0, 0.8, DARK);
      if (h > 6) { W.b(e * 34.3, z, 0.7, 2, 0, h - 2, DARK); W.add(unit, DARK, e * 36, h + 0.5, z + between(-2, 2), 2.6, between(1, 2.4), between(2, 4), { rx: between(-0.3, 0.3) }); }
    }

    // alcoves with a dim amber light
    [[-1, 34], [-1, -22], [1, -46]].forEach(([e, z], i) => {
      W.solid(e * 40, z, 2, 10, 0, 8, DEEP); for (const s of [-1, 1]) { W.solid(e * 36.6, z + s * 4.6, 5, 1.2, 0, 8, MID); W.b(e * 34, z + s * 4.6, 0.8, 1.6, 0, 8.2, PALE); }
      W.solid(e * 36.6, z, 6, 10.4, 7, 8.6, MID);
      W.add(halo, AMBER, e * 38.9, 3.6, z, 2.4, 2.4, 3, { ry: H, glow: 0.9 }); W.add(halo, AMBER, e * 38.9, 3.6, z, 1.4, 1.4, 3, { ry: H, glow: 0.7 });
      W.solid(e * 37.4, z, 1.4, 1.4, 0, 1.1, PALE); W.add(gem, 0xffb45e, e * 37.4, 1.7, z, 0.6, 0.9, 0.6, { glow: 1.3 });
      W.spot('echo' + (i + 1), e * 35, z); W.node(e * 31, z); W.lamp(e * 36, 5, z, 0xd09040);
    });

    // collapsed side gallery: climb the fallen blocks to reach it
    for (const [z, d] of [[21, 18], [-20, 22]]) { W.solid(30.5, z, 8, d, 3.6, 4.4, MID); W.b(26.6, z, 0.3, d, 4.4, 4.55, PALE); }
    for (const z of [28, 14, -12, -29]) W.solid(27.5, z, 1.4, 1.4, 0, 3.6, DARK);
    for (const [x, z, h] of [[24.4, 37.8, 1.1], [27, 34.8, 2.2], [30, 31.8, 3.3]]) W.solid(x, z, 3.4, 3.4, 0, h, stone());
    W.add(unit, MID, 29, 1.2, 3, 7, 0.7, 9, { rz: 0.3, rx: 0.12 }); W.col(29, 3, 6, 7, 0, 1.2);
    for (const z of [18, -20]) { W.solid(32, z, 1.4, 1.4, 4.4, 5.3, PALE); W.add(halo, TEAL, 32, 6.4, z, 0.8, 0.8, 2, { ry: H, glow: 0.7 }); }
    W.spot('gallery', 31, -24, 4.4);

    // round dais, four shallow steps
    const DZ = -82;
    [18, 15, 12, 9].forEach((r, i) => {
      W.cyl(0, 0.2 + i * 0.4, DZ, r, r, 0.4, i & 1 ? PALE : 0x8e9eac, { seg: 32 });
      for (const a of [0.26, 0.52, 0.785, 1.05, 1.31]) W.col(0, DZ, 2 * r * Math.cos(a), 2 * r * Math.sin(a), i * 0.4, (i + 1) * 0.4);
      floorRing(0, (i + 1) * 0.4 + 0.015, DZ, r - 0.4, i === 3 ? TEAL : DARK, i === 3 ? { glow: 0.8 } : undefined);
    });
    floorRing(0, 1.62, DZ, 5.5, TEAL, { glow: 0.6 }); floorRing(0, 1.63, DZ, 3.4, DARK);
    W.solid(0, DZ, 3.6, 2.4, 1.6, 2, DARK); W.solid(0, DZ, 2.4, 1.4, 2, 2.6, PALE); W.solid(0, DZ, 3, 1.8, 2.6, 2.85, PALE);
    W.b(0, DZ, 1.8, 0.18, 2.85, 2.87, TEAL, { glow: 1.4 });
    W.spot('keystone', 0, DZ, 2.85);
    // the listening wall behind it
    for (let x = -32; x <= 32; x += 8) { const h = 30 - x * x / 60 - R() * 3; W.solid(x, -112, 8.05, 3, 0, h, x & 8 ? MID : 0x6a7888); W.b(x + 4, -110.2, 1.2, 0.8, 0, h - 3, DARK); }
    for (const [r, col, o] of [[13, PALE], [10, TEAL, { glow: 0.7 }], [7, PALE], [4.2, TEAL, { glow: 0.9 }], [1.8, PALE]]) ring(0, 15, -109.4, r, col, o);
    W.add(gem, TEAL, 0, 15, -109.6, 1.6, 2.4, 0.8, { glow: 1.3 });
    for (const e of [-1, 1]) { shell(e * 20, 9, -108.6, 3.4, e); horn(e * 31, 17, -109, e); }
    for (const [x, z] of [[-25, -78], [25, -78], [-22, -98], [22, -98]]) {
      W.solid(x, z, 2.2, 2.2, 0, 6, MID); W.b(x, z, 3, 3, 6, 6.7, PALE); W.add(halo, PALE, x, 8.6, z, 1.9, 1.9, 3); W.add(halo, TEAL, x, 8.6, z, 1, 1, 3, { glow: 0.8 });
    }
    W.lamp(0, 7, DZ + 6); W.lamp(-20, 6, -92); W.lamp(20, 6, -92);
    for (const z of [42, 2, -38]) W.lamp(0, 5, z);

    for (const z of [64, 42, 12, -18, -44]) W.node(z === 64 ? 10 : -9, z);
    for (const z of [52, 2, -44]) W.node(9, z);
    W.node(-6, 84); W.node(6, 100);
    W.node(0, DZ + 16.5, 0.4); W.node(0, DZ + 13.5, 0.8); W.node(0, DZ + 10.5, 1.2); W.node(0, DZ + 6, 1.6);
    W.spot('spawn', 8, 94);
    cavern();
    return finish([[0, 113]]);

    // a shaft of cold rock around the hall, open above the landing ledge
    function cavern() {
      const ROCK = [0x1c2434, 0x232d40, 0x2b364a], V = rng(61207);
      const vr = (a, b) => a + V() * (b - a), rock = () => ROCK[Math.floor(V() * 3)];
      W.solid(0, 0, 288, 296, -4, -0.5, 0x222b3a);
      for (let i = 0; i < 90; i++) { const e = i & 1 ? 1 : -1, x = e * vr(46, 120), z = vr(-125, 135), s = vr(1, 5); W.add(tapered, rock(), x, -0.5 + s * 0.3, z, s * vr(1, 2), s * 0.7, s, { ry: V() * 3 }); W.col(x, z, s, s, -0.5, -0.5 + s * 0.6); }
      for (let f = 0; f < 4; f++) for (let u = -126; u <= 126; u += 28) {
        const P = frame(0, 0, f), far = f ? 141 + vr(-3, 3) : 145, h = vr(62, 88);
        P.solid(u, far, 31, 22, -30, h, rock());
        const w = vr(9, 20), near = far - vr(10, 17), x = u + vr(-7, 7), top = vr(14, 52);
        P.add(tapered, rock(), u + vr(-9, 9), vr(36, 60), far - 12, vr(8, 16), vr(14, 28), 8, { rz: PI + vr(-0.2, 0.2) });
        if (!f && Math.abs(u) < 45) continue;
        P.solid(x, near, w, 12, -6, top, rock());
        P.add(tapered, rock(), x, top + 6, near + 1, w * 0.9, 12, 11);
        if (V() < 0.3) { P.b(x + vr(-3, 3), near - 6.1, 0.35, 0.15, 2, top * vr(0.5, 0.9), 0x2fa8b0, { glow: 0.6 }); P.add(gem, 0x3fd0c8, x, 1.2, near - 8, 0.9, 2.6, 0.9, { glow: 0.8, rz: 0.3 }); }
      }
      // broken vault: the hole over the ledge is where ships come and go
      for (let x = -135; x <= 135; x += 30) for (let z = -135; z <= 135; z += 30) {
        const open = Math.abs(x) < 46 && z > 60, gap = V() < 0.07 && Math.abs(x) < 100 && Math.abs(z) < 100;
        if (open || gap) continue;
        const y = 80 - 16 * (Math.max(Math.abs(x), Math.abs(z)) / 135) ** 2 + vr(-4, 4), t = vr(6, 11), w = vr(30, 33), d = vr(30, 33);
        W.solid(x, z, w, d, y, y + t, rock());
        if (V() < 0.6) { const l = vr(5, 15), s = vr(4, 11); W.add(tapered, rock(), x + vr(-9, 9), y - l / 2 + 0.5, z + vr(-9, 9), s, l, s, { rz: PI }); }
      }
      for (let i = 0; i < 26; i++) {
        const a = i / 25, x = i < 9 ? -46 + vr(-4, 3) : i < 18 ? 46 + vr(-3, 4) : -44 + (i - 18) * 12.5, z = i < 9 ? 62 + i * 10 : i < 18 ? 62 + (i - 9) * 10 : 60 + vr(-3, 4);
        W.add(tapered, rock(), x, 66 + vr(-3, 6) + a, z, vr(5, 11), vr(7, 16), vr(5, 11), { rz: PI + vr(-0.5, 0.5), ry: vr(0, 3) });
      }
      // pale daylight falling through the hole: two soft open cones, brightest at the top
      for (const [top, bot, k] of [[30, 17, 0.55], [17, 9, 0.8]]) {
        const g = new THREE.CylinderGeometry(top, bot, 92, 20, 4, true), p = g.attributes.position, c = [];
        for (let i = 0; i < p.count; i++) { const v = k * 0.11 * ((p.getY(i) + 46) / 92) ** 1.4 + 0.006; c.push(v * 0.75, v * 0.92, v * 1.15); }
        g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
        m.position.set(0, 46, 113); group.add(m);
      }
    }
  }

  function foundry() {
    const EMBER = 0xff6a1a, HOT = 0xffb040, IRON = 0x34302e, RUST = 0x7a4a30, STEEL = 0x55585e, OCHRE = 0xb0802a;
    const glowQuad = (x, z, w, d, y, col, g) => W.add(quad, col, x, y, z, w, d, 1, { rx: -H, glow: g });
    const vent = (x, z) => { W.b(x, z, 1.6, 1.6, 0, 0.06, 0x202024); for (let i = -2; i < 3; i++) W.b(x + i * 0.3, z, 0.12, 1.4, 0.06, 0.09, STEEL); vents.push([ox + x, oy + 0.1, oz + z]); };
    W.col(0, 0, 240, 240, -10, 0); W.b(0, 0, 240, 240, -10, -0.05, S.under); W.add(quad, S.deck, 0, 0, 0, 240, 240, 1, { rx: -H }); keel(240, 240);
    for (let v = -100; v <= 100; v += 20) { W.add(quad, 0x342f2c, v, 0.012, 0, 0.3, 240, 1, { rx: -H }); W.add(quad, 0x342f2c, 0, 0.016, v, 240, 0.3, 1, { rx: -H }); }
    for (let f = 0; f < 4; f++) {
      const P = frame(0, 0, f);
      P.b(0, 120.2, 240, 0.5, -1.4, -0.7, OCHRE);
      for (let x = -108; x <= 108; x += 12) { P.b(x, 120.15, 1.2, 0.6, -10, -1.4, IRON); P.win(x + 6, -5, 120.08, 5, 1, pk(S.win), 0, { glow: 0.85 }); }
      P.col(0, 119.7, 239.6, 0.3, 0, 1.1); P.b(0, 119.7, 239.6, 0.16, 1, 1.12, S.rail); P.b(0, 119.7, 239.6, 0.08, 0.55, 0.63, S.rail);
      for (let x = -116; x <= 116; x += 8) P.b(x, 119.7, 0.16, 0.2, 0, 1.05, IRON);
    }
    // Authored industrial lane edges share the existing batched deck mesh.
    // Above the thin deck seams; no collider, road or gameplay change.
    for(const m of FOUNDRY_HAUL_PAINT) W.add(quad,m.color,m.x,.048,m.z,m.width,m.length,1,{rx:-H});
    const pads = [[0, 90], [-62, 90], [62, 90]];
    for (const [x, z] of pads) {
      W.cyl(x, 0.035, z, 14.6, 14.6, 0.05, 0x343236, { seg: 28 }); W.add(padRing, EMBER, x, 0.08, z, 1, 1, 1, { rx: H, glow: 1.2 }); W.add(padRing, OCHRE, x, 0.07, z, 0.55, 0.55, 0.25, { rx: H });
    }

    // crucible towers
    for (const x of [-12, 28, 68]) {
      const z = -92; mass('crucible', W, x, z, 17, 17, 0, 30);
      W.cyl(x, 1.5, z, 10.5, 11, 3, IRON, { seg: 12 }); W.cyl(x, 14, z, 7.5, 9.5, 22, RUST, { seg: 12 }); W.cyl(x, 27.5, z, 9, 7.5, 5, IRON, { seg: 12 });
      for (const y of [8, 16]) W.cyl(x, y, z, 9.6 - y * 0.08, 9.7 - y * 0.08, 1, IRON, { seg: 12 });
      W.cyl(x, 30.1, z, 7.6, 7.6, 0.3, EMBER, { seg: 12, glow: 1.5 }); W.cyl(x, 23, z, 8.05, 8.15, 0.5, EMBER, { seg: 12, glow: 1 });
      W.col(x, z, 17, 17, 0, 30);
      W.b(x, z + 10.9, 4, 0.4, 0, 3.2, IRON); W.b(x, z + 11.15, 2.4, 0.15, 0, 2, HOT, { glow: 1.8 });
      W.add(gem, 0x6a625c, x + 2, 34, z, 7, 5, 7); W.add(gem, 0x7a726a, x + 5, 39, z - 2, 9, 6, 9, { ry: 1 });
    }
    for (const x of [-98, -76]) { mass('stack', W, x, -100, 6.5, 6.5, 0, 48); W.cyl(x, 24, -100, 2.6, 4, 48, 0x6a3a2a, { seg: 10 }); W.col(x, -100, 6.5, 6.5, 0, 48); for (const y of [16, 32, 47]) W.cyl(x, y, -100, 4.1 - y * 0.028, 4.1 - y * 0.028, 1.2, IRON, { seg: 10 }); W.add(gem, 0xff4a3a, x, 49.4, -100, 1.2, 1.2, 1.2, { glow: 2.2 }); W.add(gem, 0x7a726a, x + 2, 54, -100, 7, 5, 7); }

    // slag channels: low curbs either side of a glowing bed
    const curb = (x, z, w, d) => W.solid(x, z, w, d, 0, 0.4, IRON);
    for (const x of [-12, 28, 68]) { glowQuad(x, -71, 2.4, 20, 0.07, EMBER, 2.2); for (const e of [-1, 1]) curb(x + e * 1.5, -71.9, 0.6, 18.2); }
    glowQuad(28, -61, 82.4, 2.4, 0.08, EMBER, 2.2);
    for (const [a, b] of [[-13.2, -13.8 + 0.6], [-10.8, 26.8], [29.2, 66.8], [69.2, 69.8]]) if (b - a > 1) curb((a + b) / 2, -62.5, b - a, 0.6);
    for (const [a, b] of [[-13.2, 50.8], [53.2, 69.2]]) curb((a + b) / 2, -59.5, b - a, 0.6);
    glowQuad(52, -47, 2.4, 26, 0.09, EMBER, 2.2); for (const e of [-1, 1]) curb(52 + e * 1.5, -47.4, 0.6, 23.6);

    // the slag pit and the pour
    for (const e of [-1, 1]) { W.solid(52 + e * 14.75, -20, 1.5, 31, 0, 1.2, 0x4a4240); W.solid(52, -20 + e * 14.75, 28, 1.5, 0, 1.2, 0x4a4240); W.b(52 + e * 14.75, -20, 1.6, 31.1, 0.7, 0.95, OCHRE); }
    glowQuad(52, -20, 28, 28, 0.15, 0xe04a10, 1.5);
    for (let i = 0; i < 16; i++) { const x = 52 + between(-11, 11), z = -20 + between(-11, 11); W.add(quad, i < 6 ? HOT : 0x3a1a10, x, 0.2 + i * 0.006, z, between(2, 6), between(1.5, 5), 1, { rx: -H, rz: R() * 3, ...(i < 6 ? { glow: 1.3 } : {}) }); }
    for (const x of [32, 72]) { for (const z of [-24, -16]) W.solid(x, z, 1.4, 1.4, 0, 25, OCHRE); W.b(x, -20, 1, 8, 12, 13, IRON); }
    for (const z of [-23, -17]) W.solid(52, z, 42, 1, 25, 26.6, OCHRE);
    W.b(46, -20, 4, 8, 26.6, 28, IRON); for (const z of [-23, -17]) W.b(46, z, 0.2, 0.2, 18, 25, 0x1c1c20);
    W.cyl(46, 16, -20, 4.6, 3.4, 6.5, 0x3a3236, { seg: 12, rz: -0.75 }); W.cyl(48.3, 18.5, -20, 4, 4, 0.3, HOT, { seg: 12, rz: -0.75, glow: 1.5 }); W.col(46, -20, 9, 9, 12, 21);
    for (let i = 0; i < 12; i++) { const u = i / 11, x = 50.5 + u * 6, y = 17 - 16.6 * u * u; W.add(unit, i & 1 ? HOT : EMBER, x, y - 0.8, -20, 1.1 - u * 0.3, 2.9, 1.1 - u * 0.3, { glow: 1.9, rz: u * 0.6 }); }
    for (let i = 0; i < 10; i++) W.add(gem, HOT, 56.5 + between(-2.5, 2.5), between(0.4, 2), -20 + between(-2.5, 2.5), 0.5, 0.5, 0.5, { glow: 2 });
    W.spot('pour', 52, 0);

    // rolling mill: a long shed open at both ends
    mass('mill', W, -46, -2, 36, 100, 0, 14);
    for (const e of [-1, 1]) {
      const x = -46 + e * 17;
      W.solid(x, -2, 1, 100, 0, 14, 0x5a4a44); W.b(x, -2, 1.2, 100.1, 0, 1.2, IRON);
      for (let z = -46; z <= 42; z += 11) { W.b(x + e * 0.55, z, 0.15, 6, 6, 10, EMBER, { glow: 0.7 }); W.b(x - e * 0.55, z, 0.15, 6, 8, 10, HOT, { glow: 0.8 }); W.b(x, z + 5.5, 1.6, 1, 0, 14, STEEL); }
      for (const z of [-52, 48]) W.b(x, z, 1.8, 0.6, 0, 3, OCHRE);
    }
    W.solid(-46, -2, 36, 100.4, 14, 15, 0x3a3436); W.solid(-46, -2, 14, 90, 15, 18, 0x54484a); W.b(-46, -2, 15, 92, 18, 18.6, IRON);
    for (const x of [-53.1, -38.9]) W.b(x, -2, 0.15, 86, 15.8, 17, HOT, { glow: 0.9 });
    for (const x of [-52, -40]) W.b(x, -2, 0.5, 90, 13.8, 14, 0xffd9a0, { glow: 1.3 });
    for (const z of [-52.3, 48.3]) W.b(-46, z, 34, 0.5, 11, 14, IRON);
    W.sign('ROLLING MILL', 14, '#ffa53d', -46, 12.5, 48.7);
    W.solid(-57, -4, 5, 78, 0, 0.9, IRON);
    for (let z = -41; z <= 33; z += 3.4) W.cyl(-57, 1.05, z, 0.35, 0.35, 4.6, STEEL, { rz: H, seg: 6 });
    for (const z of [-30, -6, 18]) W.solid(-57, z, 2, 7, 1.3, 1.8, EMBER, { glow: 1.3 });
    for (const z of [-18, 8]) { for (const e of [-1, 1]) W.solid(-57 + e * 3.6, z, 1.4, 3, 0, 6, OCHRE); W.solid(-57, z, 8.6, 3, 6, 7.2, OCHRE); for (const y of [2.8, 4.4]) W.cyl(-57, y, z, 0.8, 0.8, 5.8, STEEL, { rz: H, seg: 8 }); }
    console_(W, -34, -20, HOT); crates(W, -32, 30); barrel(W, -31.5, -40, RUST);
    W.lamp(-44, 9, -26, 0xff9a4a); W.lamp(-44, 9, 22, 0xff9a4a);
    W.spot('mill', -44, -4);

    // ore hoppers, heaps and the conveyor into the mill
    for (const z of [-44, -18, 8]) {
      mass('hopper', W, -96, z, 10, 10, 0, 13);
      for (const a of [-1, 1]) for (const b of [-1, 1]) W.solid(-96 + a * 4, z + b * 4, 0.8, 0.8, 0, 9, STEEL);
      W.solid(-96, z, 10, 10, 9, 13, RUST); W.b(-96, z, 10.4, 10.4, 12.4, 13.2, OCHRE); W.add(tapered, IRON, -96, 7, z, 9, 4, 9, { rz: PI });
      W.add(tapered, 0x4a342c, -96, 1.2, z, 6, 2.4, 6); W.col(-96, z, 4.4, 4.4, 0, 2);
      W.add(gem, 0x5a3a2a, -96, 13.6, z, 7, 3, 7);
    }
    for (const z of [-44, 8]) { W.solid(-78, z, 26, 1.8, 6, 6.6, IRON); W.solid(-76, z, 0.7, 0.7, 0, 6, STEEL); for (let x = -90; x <= -66; x += 3) W.add(gem, 0x5a3a2a, x, 7, z, 1.4, 0.9, 1.4, { ry: x }); }
    for (const [x, z] of [[-106, 30], [-96, 36], [-108, 44]]) { W.add(tapered, 0x4a342c, x, 1.6, z, 9, 3.2, 8, { ry: x }); W.col(x, z, 6, 5.5, 0, 2.6); W.col(x, z, 8, 7, 0, 1.2); }

    // shift office
    mass('office', W, -98, 66, 20, 14, 0, 6);
    W.solid(-98, 66, 20, 14, 0, 6, 0x6a5a48); W.b(-98, 66, 21, 15, 6, 6.5, IRON); W.b(-87.95, 66, 0.1, 2.4, 0, 3, 0x1c1a1c); W.b(-87.9, 66, 0.1, 2.8, 3, 3.25, EMBER, { glow: 1.4 });
    for (const z of [61.5, 70.5]) W.win(-87.93, 2.6, z, 4, 2, 0xffc070, H, { glow: 0.9 });
    for (let x = -105; x <= -91; x += 4.6) W.win(x, 2.6, 73.07, 2.8, 1.8, pk(S.win), 0, { glow: 0.8 });
    W.sign('SHIFT OFFICE', 9, '#ffd860', -87.7, 4.6, 66, H);
    W.spot('office', -83, 66);

    // travelling gantry crane over the plate yard
    for (const x of [46, 108]) for (const z of [26, 44]) { W.solid(x, z, 1.6, 1.6, 0, 20, OCHRE); W.b(x, z, 2.4, 2.4, 0, 0.8, IRON); }
    for (const z of [26, 44]) W.solid(77, z, 66, 1.4, 20, 22, OCHRE);
    W.solid(72, 35, 5, 20, 22, 23.6, IRON); W.b(72, 35, 3, 3, 19.5, 22, STEEL);
    for (const e of [-1, 1]) W.b(72 + e * 3.5, 35, 0.15, 0.15, 9.5, 19.5, 0x1c1c20);
    W.solid(72, 35, 10, 5, 8, 9.5, 0x6a6e74); W.b(72, 37.55, 9, 0.1, 8.5, 9, EMBER, { glow: 1 });
    for (const [x, z, n] of [[62, 34, 3], [88, 36, 2], [98, 31, 4]]) for (let i = 0; i < n; i++) W.solid(x, z, 8, 4.5, i * 0.45, i * 0.45 + 0.4, i & 1 ? 0x6a6e74 : 0x7a5a48);
    W.sign('EMBER FOUNDRY', 26, '#ff7a2a', 77, 24.5, 45, 0);
    W.spot('crane', 72, 46);

    // catwalk along the east side, nine steps up from the south
    for (let i = 1; i <= 9; i++) { const z = 20.1 - (i - 0.5) * 0.9; W.solid(100, z, 4, 0.9, 0, i * 0.5, i & 1 ? STEEL : 0x626670); W.node(100, z, i * 0.5); }
    W.solid(100, -22, 4, 68, 4.1, 4.5, STEEL); W.solid(86, -44, 24, 4, 4.1, 4.5, STEEL);
    for (const [x, z, w, d] of [[102.1, -22, 0.15, 68], [97.9, -15, 0.15, 54], [97.9, -51, 0.15, 10], [86, -41.9, 24, 0.15], [86, -46.1, 24, 0.15], [73.9, -44, 0.15, 4], [100, -56.1, 4, 0.15]]) {
      W.col(x, z, w, d, 4.5, 5.6); W.b(x, z, w, d, 5.45, 5.6, OCHRE); W.b(x, z, w, d, 4.95, 5.02, OCHRE);
      for (let t = 0; t <= Math.max(w, d); t += 3.4) W.b(w > d ? x - w / 2 + t : x, w > d ? z : z - d / 2 + t, 0.14, 0.14, 4.5, 5.5, IRON);
    }
    for (const [x, z] of [[101.5, -54], [101.5, -34], [101.5, -14], [101.5, 6], [76, -44], [90, -45.5]]) W.solid(x, z, 0.6, 0.6, 0, 4.1, IRON);
    W.node(100, 22.5); W.node(100, 6, 4.5); W.node(100, -18, 4.5); W.node(100, -44, 4.5); W.node(80, -44, 4.5);

    for (const [x, z] of [[-24, -56], [10, -40], [16, 40], [-80, 28], [84, -76], [-20, 62]]) vent(x, z);
    for (const [x, z] of [[2, -30], [14, -30], [8, 8], [-10, 34]]) crates(W, x, z);
    for (const [x, z] of [[18, -8], [19.2, -8], [18.6, -6.8], [-20, -34], [86, -6]]) barrel(W, x, z, pk([RUST, OCHRE, 0x55585e]));
    for (const z of [-4, 22]) { W.solid(8, z + 14, 3.2, 5, 0.5, 2.2, IRON); W.b(8, z + 14, 2.6, 4.4, 2.2, 2.35, EMBER, { glow: 1.2 }); W.b(8, z + 14, 2.8, 4, 0.1, 0.5, STEEL); }
    for (const x of [6.6, 9.4]) W.b(x, 24, 0.2, 76, 0, 0.1, STEEL);
    for (const [x, z] of [[-24, -40], [40, 14], [-20, 50], [30, 56], [92, 56], [-80, 56], [80, -68]]) { lampPost(W, x, z); W.lamp(x, 4.6, z); }
    W.lamp(52, 6, -20, EMBER); W.lamp(28, 6, -68, EMBER); W.lamp(77, 8, 35); W.lamp(-84, 4, 66, 0xffc070); W.lamp(-12, 6, -76, EMBER);

    for (const [type, x, z, yaw] of [['skycar', -31, 100, 0], ['skycar', 31, 100, PI], ['wasp', -82, 46, H], ['wasp', 94, 68, -H]]) parked.push({ type, x: ox + x, y: oy, z: oz + z, yaw });
    for (const z of [-54, -28, 0, 28, 56]) { W.node(-20, z); W.node(26, z); }
    for (const [x, z] of [[-44, -64], [-44, -30], [-44, -4], [-44, 24], [-44, 58], [-72, -30], [-72, 30], [-82, 66], [0, 68], [46, 62], [72, 52], [52, 4], [80, -20], [80, 6], [44, -72], [-76, -68]]) W.node(x, z);
    W.spot('spawn', 18, 106);
    return finish(pads);
  }

  function pier() {
    const PINK = 0xff5fa8, TEAL = 0x43e0d4, AMBER = 0xffb02e, WOOD = [0xc08a68, 0xac745a, 0xcc9e78], DARK = 0x3a2a26;
    const neon = () => pk([PINK, TEAL, AMBER]);
    // decks are [x0, z0, x1, z1, landing]; they touch and never overlap
    const DECKS = [[-120, -18, 84, 18], [-152, -18, -120, 18, 1], [-104, -76, -52, -18], [-36, -48, 48, -18], [-28, 18, 8, 58], [84, -46, 138, 46], [36, 18, 68, 50, 1], [96, -78, 128, -46, 1]];
    const on = (x, z) => DECKS.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
    for (const [x0, z0, x1, z1, landing] of DECKS) {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
      W.col(cx, cz, w, d, -2, 0); W.b(cx, cz, w, d, -1.6, -0.05, DARK);
      for (let z = z0, i = 0; z < z1; z += 2, i++) W.add(quad, WOOD[i % 3], cx, 0, z + 1, w, 1.92, 1, { rx: -H });
      for (const [x, z, ex, ez, len] of [[cx, z0, 0, -1, w], [cx, z1, 0, 1, w], [x0, cz, -1, 0, d], [x1, cz, 1, 0, d]]) {
        const n = Math.round(len / 2);
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) * len / n - len / 2, px = x + (ez ? t : 0), pz = z + (ex ? t : 0), L = len / n;
          if (on(px + ex * 0.6, pz + ez * 0.6)) continue;
          W.b(px, pz, ez ? L : 0.25, ex ? L : 0.25, -1.3, -0.9, neon(), { glow: 0.9 });
          if (landing) continue;
          const bx = px - ex * 0.2, bz = pz - ez * 0.2, rw = ez ? L : 0.2, rd = ex ? L : 0.2;
          W.col(bx, bz, rw, rd, 0, 1.1); W.b(bx, bz, rw, rd, 1, 1.12, S.rail); W.b(bx, bz, rw, rd, 0.55, 0.62, S.rail); W.b(bx, bz, 0.2, 0.2, 0, 1.05, DARK);
        }
      }
      for (let x = x0 + 4; x < x1; x += 22) for (const z of [z0 + 3, z1 - 3]) { const l = between(14, 30); W.b(x, z, 1.1, 1.1, -l, -1.6, 0x2c2220); W.add(gem, neon(), x, -l - 0.6, z, 0.9, 1.2, 0.9, { glow: 1.5 }); }
      if (landing) { W.add(padRing, TEAL, cx, 0.08, cz, 1, 1, 1, { rx: H, glow: 1.4 }); W.add(padRing, PINK, cx, 0.07, cz, 0.55, 0.55, 0.3, { rx: H, glow: 0.9 }); }
    }
    const bot = -900 - def.y;
    for (const [x, z] of [[-78, -30], [6, -4], [106, 0]]) { W.cyl(x, (bot - 2) / 2, z, 5, 4, -2 - bot, S.under, { seg: 8 }); for (let y = -30; y > bot + 10; y -= 60) W.cyl(x, y, z, 6.4, 6.4, 2, 0x2a2024, { seg: 8 }); W.b(x, z, 22, 22, -6, -2, S.under); }

    function string(x0, z0, y0, x1, z1, y1, n, sag) {
      let ax = x0, ay = y0, az = z0;
      for (let i = 1; i <= n; i++) {
        const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - sag * 4 * u * (1 - u), z = z0 + (z1 - z0) * u, dx = x - ax, dy = y - ay, dz = z - az, L = Math.hypot(dx, dy, dz);
        W.add(unit, 0x1c1c20, ax + dx / 2, ay + dy / 2, az + dz / 2, 0.05, 0.05, L, { ry: Math.atan2(dx, dz), rx: -Math.atan2(dy, Math.hypot(dx, dz)), flat: true });
        if (i < n) W.add(gem, [PINK, TEAL, AMBER][i % 3], x, y - 0.45, z, 0.55, 0.7, 0.55, { glow: 1.6 });
        ax = x; ay = y; az = z;
      }
    }
    for (let x = -100, i = 0; x <= 80; x += 18, i++) {
      for (const z of [-16.8, 16.8]) { W.solid(x, z, 0.35, 0.35, 0, 7.4, DARK); W.b(x, z, 0.6, 0.6, 7.4, 7.7, S.trim); }
      string(x, -16.8, 7.3, x, 16.8, 7.3, 14, 1.6);
      if (x < 80) { const z = i & 1 ? 16.8 : -16.8; string(x, z, 7.3, x + 18, z, 7.3, 7, 0.9); }
    }

    // entrance arch
    for (const e of [-1, 1]) { W.solid(-116, e * 10, 1.2, 1.2, 0, 9, 0x4a2f48); W.b(-116, e * 10, 1.35, 1.35, 3, 3.3, PINK, { glow: 1.4 }); W.add(gem, AMBER, -116, 13.4, e * 10, 1.4, 2, 1.4, { glow: 1.8 }); }
    W.b(-116, 0, 0.8, 21.6, 8, 12.4, 0x241828); W.b(-116, 0, 1, 21.8, 12.4, 12.7, TEAL, { glow: 1.3 }); W.b(-116, 0, 1, 21.8, 7.7, 8, PINK, { glow: 1.3 }); W.col(-116, 0, 1, 21.6, 7.7, 12.7);
    for (const e of [-1, 1]) W.sign('LANTERN PIER', 18, '#ff6ab4', -116 + e * 0.55, 10.2, 0, e * H);

    // arcade row
    ['RING TOSS', 'DICE', 'WIN A FISH', 'DARTS', 'LUCKY SEVENS'].forEach((name, i) => {
      const x = -28 + i * 16, col = [PINK, TEAL, AMBER][i % 3], wall = S.walls[i % 4], css = ['#ff6ab4', '#6ff0e0', '#ffb45e'][i % 3];
      mass('booth', W, x, -41.5, 11.2, 8.6, 0, 4.9, { wall, col, crown: i !== 2 }); // the row's own board shows above the middle booth
      W.solid(x, -45.6, 11, 0.5, 0, 4.6, wall); for (const e of [-1, 1]) { W.solid(x + e * 5.25, -42, 0.5, 7, 0, 4.6, wall); W.b(x + e * 5.25, -38.45, 0.3, 0.12, 0, 4.6, col, { glow: 1.3 }); }
      for (let k = 0; k < 7; k++) W.b(x - 4.8 + k * 1.6, -41.5, 1.6, 8.6, 4.6, 4.9, k & 1 ? 0xf0e0d0 : wall);
      W.col(x, -41.5, 11.2, 8.6, 4.6, 4.9);
      W.solid(x, -39, 10, 0.9, 0, 1.05, 0x6a4432); W.b(x, -39, 10.2, 1.05, 1.05, 1.15, S.trim); W.b(x, -38.5, 9.6, 0.06, 0.15, 0.25, col, { glow: 1.2 });
      W.b(x, -37.4, 10.4, 0.3, 4.9, 6.6, 0x1c1420); W.sign(name, 9, css, x, 5.75, -37.2);
      for (let k = -3; k <= 3; k++) W.add(gem, neon(), x + k * 1.35, 3.4 + (k & 1) * 0.3, -45, 0.6, 0.8, 0.6, { glow: 1.1 });
      if (i === 0) for (let k = -4; k <= 4; k++) { W.cyl(x + k, 1.5, -39, 0.07, 0.1, 0.7, TEAL, { seg: 5 }); if (k % 3 === 0) W.add(halo, PINK, x + k, 1.3, -39, 0.35, 0.35, 0.35, { rx: H, glow: 1.2 }); }
      else if (i === 1 || i === 4) for (let k = -2; k <= 2; k++) W.b(x + k * 1.7, -39, 0.35, 0.35, 1.15, 1.5, 0xf0e8d8);
      else for (let k = -1; k <= 1; k++) for (const [r, c] of [[1, 0xf0e8d8], [0.65, 0xc43a4a], [0.3, 0xf0e8d8]]) W.cyl(x + k * 3, 2.2, -45.3 + (1 - r) * 0.12, r, r, 0.08, c, { rx: H, seg: 12 });
    });
    W.sign('WIN SOMETHING', 12, '#6ff0e0', 4, 8.6, -45.8);
    for (const x of [-1, 9]) W.solid(x, -45.8, 0.3, 0.3, 4.6, 8, DARK);
    W.spot('arcade', 4, -30);

    // open-air stage
    mass('stage', W, 123, 0, 23, 43, 0, 11.75);
    W.solid(110.5, 0, 3, 36, 0, 0.5, 0x5a3a48); W.solid(123, 0, 22, 40, 0, 1, 0x6a4458); W.add(quad, 0x7a5266, 123, 1.01, 0, 22, 40, 1, { rx: -H });
    W.b(111.95, 0, 0.15, 40, 0.75, 0.9, AMBER, { glow: 1.6 });
    for (const x of [113, 133]) for (const z of [-20.5, 20.5]) W.solid(x, z, 0.8, 0.8, 0, 11, DARK);
    for (let k = -5; k <= 5; k++) W.b(123, k * 3.9, 23, 3.9, 11 + (k & 1) * 0.25, 11.5 + (k & 1) * 0.25, k & 1 ? 0x8a2f60 : 0x2b6e73);
    W.col(123, 0, 23, 43, 11, 11.75); W.b(111.4, 0, 0.2, 43, 10.6, 11, PINK, { glow: 1.3 });
    W.solid(134.5, 0, 0.6, 38, 1, 10, 0x3a1c3c); for (let z = -17; z <= 17; z += 2.6) W.b(134.15, z, 0.2, 1.3, 1, 9.6, 0x5a2450);
    for (const [r, c] of [[4.2, AMBER], [3, PINK]]) W.add(halo, c, 133.9, 6, 0, r, r, 2, { ry: H, glow: 1.3 });
    for (const z of [-16, 16]) { W.solid(115, z, 1.8, 2, 1, 3.4, 0x1c1a20); W.win(114.05, 2.2, z, 1.2, 1.2, 0x44404c, -H); }
    W.sign('THE PAPER MOON', 16, '#ffb45e', 111.2, 12.8, 0, -H);
    for (const x of [93, 100]) for (const z of [-12, -4, 4, 12]) bench(W, x, z, false);
    for (const z of [-20, 20]) { string(86, z * 2, 6, 113, z, 10.8, 12, 1.5); W.solid(86, z * 2, 0.35, 0.35, 0, 6.2, DARK); }
    W.spot('stage', 121, 0, 1);

    // duelling ring
    const RX = -10, RZ = 40;
    W.cyl(RX, 0.02, RZ, 8, 8, 0.03, 0x4a2a40, { seg: 32 });
    for (const [r, c] of [[8, PINK], [5.4, TEAL], [1.4, AMBER]]) W.add(flat, c, RX, 0.06, RZ, r, r, 1, { rx: -H, glow: 1 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + PI / 12, x = RX + Math.cos(a) * 8.8, z = RZ + Math.sin(a) * 8.8; W.solid(x, z, 0.4, 0.4, 0, 0.75, DARK); W.add(gem, i & 1 ? PINK : TEAL, x, 0.95, z, 0.4, 0.45, 0.4, { glow: 1.6 }); }
    for (const x of [-24, 4]) for (const z of [30, 52]) W.solid(x, z, 0.35, 0.35, 0, 6.4, DARK);
    for (const z of [30, 52]) string(-24, z, 6.3, 4, z, 6.3, 12, 1.2);
    for (const x of [-22, 2]) bench(W, x, 42, false);
    W.spot('duelring', RX, RZ);

    // food stalls
    for (const [x, col] of [[-91, 0xc43a6a], [-55, 0x2b8a80], [-37, 0xd9861f], [17, 0x8a4ad0], [75, 0xc43a6a]]) stall(W, x, 13.2, PI, col);
    W.sign('FRIED THINGS', 7, '#ffb45e', -46, 5.4, 15.2, PI); W.sign('SWEET ICE', 6, '#6ff0e0', 75, 4.6, 11);
    // Existing open awnings: customer paths face south, keeper faces the actual counter hatch.
    for (const [name,x] of [['shopPierHearth',-91],['shopPierFried',-55],['shopPierPantry',-37],['shopPierPicnic',17],['shopPierIce',75]]) {
      W.spot(name,x,9.7); W.spot(name+'Keeper',x,13.5); W.spot(name+'Door',x,5);
    }
    for (const x of [-20, 36]) table(W, x, 8, 0.9);

    // observation wheel: the landmark turns, its solid rim and legs stay put
    const HX = -80, HY = 31, HZ = -54, RAD = 25;
    for (const dz of [-4.5, 4.5]) for (const e of [-1, 1]) {
      const run = e * 14, len = Math.hypot(run, HY);
      W.add(unit, 0x8a5a9a, HX + run / 2, HY / 2, HZ + dz, 1.3, len, 1.3, { rz: Math.atan2(run, HY) });
      for (let i = 0; i < 8; i++) W.col(HX + run * (1 - (i + 0.5) / 8), HZ + dz, 2.6, 1.3, HY * i / 8, HY * (i + 1) / 8);
      W.b(HX + run, HZ + dz, 3, 3, 0, 0.8, DARK);
    }
    W.cyl(HX, HY, HZ, 1.2, 1.2, 11, S.trim, { rx: H, seg: 10 });
    for (let i = 0; i < 24; i++) { const a = i * PI / 12; W.col(HX + Math.cos(a) * RAD, HZ, 4.2, 5, HY + Math.sin(a) * RAD - 2.1, HY + Math.sin(a) * RAD + 2.1); }
    const Q = new Kit(), rim = new THREE.TorusGeometry(RAD, 0.35, 4, 48).toNonIndexed();
    for (const z of [-2, 2]) Q.add(rim, 0xc8b8d8, 0, 0, z, 1, 1, 1);
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6, c = Math.cos(a), s = Math.sin(a);
      for (const z of [-2, 2]) Q.add(unit, 0x9a86b0, c * RAD / 2, s * RAD / 2, z, RAD, 0.25, 0.25, { rz: a });
      Q.add(unit, i & 1 ? PINK : TEAL, c * RAD * 0.55, s * RAD * 0.55, 2.3, RAD * 0.8, 0.14, 0.1, { rz: a, glow: 1.2 });
      Q.add(blob, [0xc43a6a, 0x2b8a80, 0xd9861f][i % 3], c * RAD, s * RAD, 0, 3.8, 3.8, 3.4);
      Q.add(halo, AMBER, c * RAD, s * RAD, 1.75, 1.3, 1.3, 2, { glow: 1.3 });
    }
    for (let i = 0; i < 48; i++) { const a = i * PI / 24; Q.add(gem, [PINK, AMBER, TEAL][i % 3], Math.cos(a) * RAD, Math.sin(a) * RAD, 2.5, 0.7, 0.7, 0.7, { glow: 1.7 }); }
    Q.add(gem, AMBER, 0, 0, 6, 3, 3, 1.4, { glow: 1.6 });
    const spin = Q.build({ mat: mats.hull }); spin.position.set(HX, HY, HZ); group.add(spin);
    spin.traverse(m => { if (m.isMesh) m.onBeforeRender = () => { spin.rotation.z = G.time * 0.05; }; });
    kiosk(W, -60, -34, 0); W.sign('THE SLOW WHEEL', 11, '#6ff0e0', HX, 3.4, -42);
    for (const e of [-1, 1]) W.solid(HX + e * 6, -42.1, 0.3, 0.3, 0, 4.4, DARK);
    W.b(HX, -42.2, 12, 0.15, 2.4, 4.4, 0x1c1420); W.col(HX, -42.2, 12, 0.2, 2.4, 4.4);
    W.spot('wheel', HX, -36);

    for (const [x, z] of [[-70, 13], [56, -13], [-97, -24]]) vending(W, x, z, z > 0 ? PI : 0);
    for (const [x, z] of [[-100, -60], [44, -44], [134, 40], [90, -42]]) planter(W, x, z, 2.4, 2.4, false);
    for (const x of [-82, -46, -10, 26, 62]) W.lamp(x, 6, 0, [0xff7ab8, 0xffb45e, 0x6ff0e0][Math.abs(x) % 3]);
    W.lamp(-116, 6, 0, 0xff7ab8); W.lamp(-80, 5, -40, 0x6ff0e0); W.lamp(-12, 4, -34, 0xffb45e); W.lamp(20, 4, -34, 0xff7ab8);
    W.lamp(122, 8, -8, 0xffb45e); W.lamp(122, 8, 8, 0xff7ab8); W.lamp(RX, 5, RZ, 0x6ff0e0); W.lamp(96, 6, -30); W.lamp(96, 6, 30);

    for (const [type, x, z, yaw] of [['skycar', -97, -44, 0], ['wasp', 45, -24, 0], ['skycar', 130, -38, H], ['wasp', -109, -12, PI]]) parked.push({ type, x: ox + x, y: oy, z: oz + z, yaw });
    for (const x of [-108, -96, -76, -46, -28, -5, 8, 26, 46, 66, 80]) W.node(x, 0);
    for (const [x, z] of [[-64, -8], [34, 8], [-18, -28], [4, -26], [24, -28], [-10, -34], [-80, -26], [-90, -34], [-62, -44], [-96, -68], [-64, -68], [92, -30], [88, 0], [92, 30], [107, -34], [107, 34], [130, -30], [130, 30], [-24, 23], [4, 23], [106.5, -8], [106.5, 8]]) W.node(x, z);
    for (const z of [-8, 8]) { W.node(110.5, z, 0.5); W.node(116, z, 1); }
    const pads = DECKS.filter(d => d[4]).map(([x0, z0, x1, z1]) => [(x0 + x1) / 2, (z0 + z1) / 2]);
    W.spot('spawn', -114, 6);
    return finish(pads);
  }

  // ------------------------------------------------------------ deck with a landing pad on each side (university, prison, liner)
  function quarters() {
    W.col(0, 0, 240, 240, -10, 0); W.b(0, 0, 240, 240, -10, -0.05, S.under); W.add(quad, S.deck, 0, 0, 0, 240, 240, 1, { rx: -H }); keel(240, 240);
    for (let f = 0; f < 4; f++) {
      const P = frame(0, 0, f); // built on the +z side
      P.col(0, 136, 32, 32, -3, 0); P.b(0, 136, 32, 32, -2.4, -0.05, S.under); P.add(quad, S.deck, 0, 0, 136, 32, 32, 1, { rx: -H });
      P.add(padRing, S.glow, 0, 0.04, 136, 1, 1, 1, { rx: H, glow: 1.6 }); P.add(padRing, 0xe8dcc0, 0, 0.02, 136, 0.55, 0.55, 0.3, { rx: H });
      P.b(0, 120.2, 240, 0.5, -1.4, -0.6, S.trim);
      for (let x = -108; x <= 108; x += 12) { P.b(x, 120.15, 1.2, 0.6, -10, -1.4, 0x2a2a30); P.win(x + 6, -5, 120.08, 5, 1, pk(S.win), 0, { glow: 0.85 }); }
      for (const e of [-1, 1]) {
        P.b(e * 9, 136, 3, 30, -4, -2.4, 0x2a2a30); P.add(unit, S.under, e * 9, -8, 130, 1.6, 1.6, 22, { rx: -0.5 });
        P.col(e * 68, 119.8, 104, 0.3, 0, 1.1); P.b(e * 68, 119.8, 104, 0.16, 1, 1.12, S.rail); P.b(e * 68, 119.8, 104, 0.08, 0.55, 0.63, S.rail);
        for (let x = 16; x <= 120; x += 8) P.b(e * Math.min(x, 119.8), 119.8, 0.16, 0.2, 0, 1.05, 0x2c2c32);
        lampPost(P, e * 18, 117.5);
      }
      P.node(0, 136); P.node(0, 116);
    }
    for (const e of [-1, 1]) for (const u of [-112, -84, -56, -28, 28, 56, 84, 112]) { W.node(e * 112, u); if (Math.abs(u) < 112) W.node(u, e * 112); }
    W.spot('spawn', 124, 0);
  }
  const ground = (x, z, w, d, col, y = 0.03, o) => W.add(quad, col, x, y, z, w, d, 1, { rx: -H, ...o });
  const quarterPads = [[136, 0], [-136, 0], [0, 136], [0, -136]];
  const moor = list => { for (const [type, x, z, yaw] of list) parked.push({ type, x: ox + x, y: oy, z: oz + z, yaw }); };

  function collegium() {
    const STONE = 0xc8bca2, PALE = 0xe0d6bc, COPPER = 0x3f8a7a, BRASS = 0xc9973f, WOOD = 0x6a4a34, LAWN = 0x5a8c42;
    quarters();
    // paths and lawns of the great quad
    for (const v of [-48, 48]) { ground(v, 0, 8, 200, 0x9c7c5c, 0.035); ground(0, v, 200, 8, 0x9c7c5c, 0.04); }
    ground(0, 0, 8, 232, PALE, 0.05); ground(0, 0, 232, 8, PALE, 0.055);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      ground(sx * 22, sz * 22, 34, 34, LAWN, 0.045);
      tree(W, sx * 30, sz * 30, 1.5); tree(W, sx * 30, sz * 12, 1.1); bench(W, sx * 16, sz * 7, true); bench(W, sx * 7, sz * 16, false); lampPost(W, sx * 7, sz * 38);
      W.node(sx * 22, sz * 22); W.node(sx * 48, sz * 48);
    }
    // the orrery: a fixed plinth and sun, with the orbits turning above the walkers' heads
    W.solid(0, 0, 9, 9, 0, 0.45, STONE); W.solid(0, 0, 5, 5, 0, 0.9, PALE); W.cyl(0, 6, 0, 0.35, 0.7, 10, BRASS, { seg: 10 }); W.col(0, 0, 1.4, 1.4, 0.9, 11);
    W.add(blob, 0xffc060, 0, 12, 0, 3.4, 3.4, 3.4, { glow: 1.9 });
    const Q = new Kit();
    [[5, 0x58d8d0, 0.9], [8, 0xc4562a, 1.5], [11, 0x8fa0ff, 2.3], [14, 0xd9b45a, 1.8]].forEach(([r, col, s], i) => {
      const ring = new THREE.TorusGeometry(r, 0.09, 3, 48).toNonIndexed(), a = i * 1.9 + 0.5;
      Q.add(ring, BRASS, 0, 0, 0, 1, 1, 1, { rx: H });
      Q.add(blob, col, Math.cos(a) * r, 0, Math.sin(a) * r, s, s, s, { glow: 0.55 }); Q.add(unit, BRASS, Math.cos(a) * r / 2, -0.15, Math.sin(a) * r / 2, r, 0.08, 0.08, { ry: -a });
    });
    const spin = Q.build({ mat: mats.hull }); spin.position.y = 10; group.add(spin);
    spin.traverse(m => { if (m.isMesh) m.onBeforeRender = () => { spin.rotation.y = G.time * 0.08; }; });
    W.lamp(0, 8, 6); W.spot('orrery', 0, 7);
    for (const [x, z] of [[0, 8], [0, -8], [8, 0], [-8, 0], [0, 30], [0, -30], [30, 0], [-30, 0], [0, 48], [0, -48], [48, 0], [-48, 0], [0, 76], [0, 96], [-48, 24], [-48, -24], [48, 24], [48, -24], [-24, 48], [24, 48], [-24, -48], [24, -48], [96, 48], [96, -48], [-96, 48], [-96, -48], [48, 96], [-48, 96], [48, -96], [-48, -96]]) W.node(x, z);
    // cloister walks along three sides of the quad
    for (const [f, len] of [[1, 36], [3, 36], [0, 36]]) {
      const P = frame(0, 0, f);
      for (let x = -len; x <= len; x += 8) if (Math.abs(x) > 6) for (const z of [39, 43]) { P.cyl(x, 2.2, z, 0.3, 0.34, 4.4, PALE, { seg: 8 }); P.col(x, z, 0.6, 0.6, 0, 4.4); }
      for (const e of [-1, 1]) { P.b(e * 22, 41, 30, 5, 4.4, 4.8, STONE); P.b(e * 22, 41, 30.4, 5.4, 4.8, 5.1, COPPER); P.col(e * 22, 41, 30.4, 5.4, 4.4, 5.1); P.b(e * 22, 41, 26, 0.12, 4.28, 4.36, S.glow, { glow: 1.1 }); }
    }
    // the Long Library, north of the quad
    const L = frame(0, -76, 0);
    hall(L, 'THE LONG LIBRARY', '#ffd98a', { wall: STONE, inner: 0x8a7a62, floor: 0x5a4636, rug: 0x2f5a50, light: 0xffd98a, awn: COPPER });
    const BOOKS = [0x8a3a30, 0x2f5a6a, 0xc9a24f, 0x4a6a3a, 0x6a3a62, 0xd8cfb8];
    shelves(L, 0, -11.8, 26, true, BOOKS, 5.6); for (const e of [-1, 1]) { shelves(L, e * 13.8, -2, 18, false, BOOKS, 5.6); shelves(L, e * 7, -2, 10, false, BOOKS); table(L, e * 10.5, 7, 1); }
    counter(L, 0, -6, 9, WOOD); L.npc('wenna', 0, -6.5, 'archivist'); L.node(0, 0); L.node(0, 9); L.node(0, 16);
    for (let x = -17; x <= 17; x += 6.8) { W.cyl(x, 4.6, -60.5, 0.55, 0.65, 9.2, PALE, { seg: 10 }); W.col(x, -60.5, 1.1, 1.1, 0, 9.2); }
    W.b(0, -61.5, 38, 5, 9.2, 10.4, STONE); W.b(0, -61.5, 39, 5.6, 10.4, 10.9, COPPER); W.b(0, -76, 16, 16, 7, 12, STONE); W.add(dome, COPPER, 0, 12, -76, 17, 13, 17); W.add(gem, S.glow, 0, 19.6, -76, 1, 2.2, 1, { glow: 2 });
    for (const e of [-1, 1]) { W.cyl(e * 26, 10, -92, 3.4, 4, 20, STONE, { seg: 10 }); W.col(e * 26, -92, 7, 7, 0, 20); W.add(dome, COPPER, e * 26, 20, -92, 8, 9, 8); for (let y = 4; y < 18; y += 4) W.b(e * 26, -88.2, 1, 0.3, y, y + 2.2, pk(S.win), { glow: 1 }); }
    W.spot('library', 0, -70);
    // lecture tiers to the west, open to the sky, facing the lectern
    for (let i = 0; i < 5; i++) { const h = (i + 1) * 0.45, x = -76 - i * 3; W.solid(x, 0, 3, 36, 0, h, i & 1 ? STONE : PALE); W.b(x + 0.9, 0, 0.6, 34, h, h + 0.04, WOOD); }
    W.solid(-91.5, 0, 2, 40, 0, 6, STONE); W.b(-91.5, 0, 2.4, 40.4, 6, 6.4, COPPER);
    for (const e of [-1, 1]) { W.solid(-82, e * 19, 17, 1.4, 0, 3.2, STONE); W.b(-82, e * 19, 17.4, 1.8, 3.2, 3.5, COPPER); }
    W.solid(-66, 0, 2, 1.2, 0, 1.15, WOOD); W.b(-66, 0, 2.3, 1.5, 1.15, 1.3, BRASS); W.solid(-59, 0, 0.6, 22, 0, 7, 0x2c3a38); for (let i = 0; i < 16; i++) W.win(-59.34, between(2.4, 6.2), between(-9, 9), between(0.8, 3.6), 0.14, 0x9fe8d8, -H, { glow: 1.1 });
    W.npc('oriel', -68, 0, 'dean', -H); W.node(-70, 0); W.node(-70, 26); W.node(-70, -26); W.lamp(-70, 5, 0);
    W.sign('TIERS OF INQUIRY', 14, '#ffd98a', -58.6, 8, 0, H); W.spot('lecture', -63, 0);
    // observatory to the east
    W.cyl(82, 8, 0, 13, 14, 16, STONE, { seg: 16 }); W.col(82, 0, 26, 16, 0, 16); W.col(82, 0, 16, 26, 0, 16);
    for (const y of [5, 10, 16]) W.cyl(82, y, 0, 14.2, 14.2, 0.6, COPPER, { seg: 16 });
    W.add(dome, COPPER, 82, 16.2, 0, 27, 23, 27); W.cyl(73, 28, 0, 2, 2.6, 17, BRASS, { rz: 0.9, seg: 10 }); W.cyl(66.4, 33.3, 0, 2.3, 2.3, 1, 0x9fe8ff, { rz: 0.9, seg: 10, glow: 1.2 });
    W.b(68, 0, 0.6, 4, 0, 4.6, 0x2a2420); W.b(67.8, 0, 0.3, 4.6, 4.6, 5, S.glow, { glow: 1.4 });
    for (let i = 0; i < 10; i++) { const a = i * PI / 5 + 0.3; W.add(quad, pk(S.win), 82 + Math.cos(a) * 13.45, 7.6, Math.sin(a) * 13.45, 1.6, 2.6, 1, { ry: H - a, glow: 1 }); }
    W.sign('OBSERVATORY', 10, '#9fe8d8', 67, 7.5, 0, -H); W.spot('observatory', 62, 0);
    // gatehouse and the students' court to the south
    for (const e of [-1, 1]) { W.solid(e * 8, 94, 4, 4, 0, 12, STONE); W.b(e * 8, 94, 4.6, 4.6, 12, 12.6, COPPER); W.add(dome, COPPER, e * 8, 12.6, 94, 5, 6, 5); }
    W.b(0, 94, 12, 2, 7.6, 11, STONE); W.col(0, 94, 12, 2, 7.6, 11); W.sign('ORRERY COLLEGIUM', 11, '#ffd98a', 0, 9.3, 95.1); W.sign('ASK BETTER QUESTIONS', 11, '#9fe8d8', 0, 9.3, 92.9, PI);
    commerceStall(W, -24, 66, 0, 0x2f8f8a,102,0); commerceStall(W, 24, 66, 0, 0xc4562a,102,1);
    for (const x of [-34, -14, 14, 34]) table(W, x, 80, 1);
    W.npc('tobin', 12, 72, 'student'); W.node(-24, 74); W.node(24, 74); W.node(12, 76); W.lamp(-20, 5, 72); W.lamp(20, 5, 72);
    // halls of residence in the corners
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tower(frame(sx * 82, sz * 78, 0), between(24, 28), between(22, 26), between(24, 40));
    for (const sx of [-1, 1]) for (const z of [-20, 20]) { tree(W, sx * 104, z, 1.3); planter(W, sx * 62, z * 2.6, 3, 3); }
    W.lamp(0, 6, -56); W.lamp(58, 5, 8);
    moor([['skycar', -30, 104, 0], ['wasp', 30, 104, PI], ['skycar', 104, 40, H]]);
    return finish(quarterPads);
  }

  function ward() {
    const WALL = 0x44424f, DARK = 0x2b2b35, IRON = 0x1f1f27, STEEL = 0x8f8aa0, V = S.glow;
    quarters();
    ground(0, 0, 196, 196, 0x969eaa, 0.03); ground(0, 108, 14, 24, DARK, 0.035);
    for (const e of [-1, 1]) { ground(e * 24, 10, 0.4, 56, 0xd8d0bc, 0.045); ground(0, 10 + e * 28, 48, 0.4, 0xd8d0bc, 0.05); ground(0, 56 + e * 3, 90, 0.3, 0xd9a441, 0.055); }
    // the outer wall, with the single gate to the south
    mass('gate', W, 0, 100, 19.4, 5, 0, 13); mass('eye', W, 0, -22, 7, 7, 3, 28, { foot: 14 });
    const wall = (x, z, w, d) => { mass('wall', W, x, z, w, d, 0, 9); W.solid(x, z, w, d, 0, 9, WALL); W.b(x, z, w + 0.4, d + 0.4, 9, 9.4, DARK); W.b(x, z, w + 0.5, d + 0.5, 7.6, 7.85, V, { glow: 1 }); };
    wall(0, -100, 202, 2); for (const e of [-1, 1]) { wall(e * 100, 0, 2, 198); wall(e * 54, 100, 90, 2); W.solid(e * 8.2, 100, 3, 5, 0, 13, DARK); W.add(gem, V, e * 8.2, 14.4, 100, 1.4, 2.4, 1.4, { glow: 2 }); banner(W, e * 14, 8.6, 101.1, 0, 6); banner(W, e * 30, 8.6, 101.1, 0, 6); }
    W.b(0, 100, 13.4, 3, 9.4, 12, DARK); W.col(0, 100, 13.4, 3, 9.4, 12); W.sign('THE QUIET WARD\nBE CALM. BE COUNTED.', 12, '#c9b0ff', 0, 10.7, 101.6, 0, { ratio: 4 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { watch(sx * 100, sz * 100); W.add(unit, V, sx * 84, 10, sz * 84, 1.4, 0.2, 40, { ry: sx * sz * PI / 4, rx: sz * 0.42, glow: 0.45 }); }
    // the eye: one tower that sees every door
    W.solid(0, -22, 14, 14, 0, 3, DARK); W.solid(0, -22, 7, 7, 3, 28, WALL); W.solid(0, -22, 13, 13, 28, 29, DARK); W.col(0, -22, 12, 12, 29, 35);
    W.b(0, -22, 11, 11, 29, 33, V, { glow: 0.85 }); W.b(0, -22, 14, 14, 33, 34.2, DARK); W.b(0, -22, 8, 8, 34.2, 36, WALL);
    for (let i = -5.5; i <= 5.5; i += 2.75) for (const e of [-1, 1]) { W.b(i, -22 + e * 5.6, 0.3, 0.3, 29, 33, IRON); W.b(e * 5.6, -22 + i, 0.3, 0.3, 29, 33, IRON); }
    W.add(gem, 0xe0c8ff, 0, 40, -22, 2.4, 4.6, 2.4, { glow: 2.4 }); for (let f = 0; f < 4; f++) { const k = frame0(W, 0, -22, f * H); k.b(0, 3.55, 0.5, 0.12, 4, 27, V, { glow: 1.2 }); }
    // cell blocks: eight cells each; one door in each stands open
    [[-78, -6, 1, 'A', 6], [78, -6, 3, 'B', 1], [0, -82, 0, 'C', 4]].forEach(([x, z, dir, name, open]) => {
      const F = frame(x, z, dir);
      mass('block', F, 0, -1, 49, 8, 7, 13);
      F.solid(0, -5, 49, 1, 0, 6.4, DARK);
      for (let i = 0; i <= 8; i++) F.solid(-24 + i * 6, -1, 0.5, 7.4, 0, 6.4, WALL);
      for (let i = 0; i < 8; i++) {
        const c = -21 + i * 6, shut = i !== open;
        F.b(c - 1.4, -3.4, 2.4, 2, 0.5, 0.75, STEEL); F.b(c - 1.4, -3.4, 2.2, 1.8, 0.75, 0.95, 0x6a5a3a); F.col(c - 1.4, -3.4, 2.4, 2, 0, 0.95);
        F.b(c, -4.45, 1.6, 0.08, 4.2, 4.6, 0xdfe2ff, { glow: 0.9 });
        if (shut) { F.col(c, 2.7, 5.5, 0.3, 0, 6.4); for (let k = -2.4; k <= 2.4; k += 0.6) F.b(c + k, 2.7, 0.1, 0.1, 0, 4.6, 0x9a96ac); F.b(c, 2.7, 5.5, 0.18, 2.3, 2.45, IRON); }
        else for (let k = 0; k < 4; k++) F.b(c - 2.6, 3.1 + k * 0.5, 0.1, 0.1, 0, 4.6, 0x9a96ac);
        F.b(c, 2.7, 5.5, 0.3, 4.6, 6.4, DARK); F.b(c, 2.9, 1.2, 0.08, 5.2, 5.6, shut ? V : 0x6ff0a0, { glow: 1.6 });
        F.win(c, 10, 3.06, 0.5, 2.2, pk(S.win), 0, { glow: 0.9 });
      }
      F.solid(0, -1, 49, 8, 6.4, 7, DARK); F.solid(0, -1, 49, 8, 7, 13, WALL); F.b(0, -1, 50, 9, 13, 13.6, DARK); F.b(0, 3.05, 48, 0.1, 12.2, 12.4, V, { glow: 1.1 });
      F.sign('BLOCK ' + name, 7, '#c9b0ff', 0, 8, 3.25);
      F.node(0, 9); F.node(-18, 9); F.node(18, 9); F.lamp(0, 5, 7);
      if (name === 'A') { F.npc('rusk', -21 + open * 6 + 0.9, 0.6, 'prisoner'); F.spot('cell', -21 + open * 6, 5); }
    });
    // intake office by the gate, guard room opposite
    const O = frame(-56, 70, 0);
    hall(O, 'INTAKE', '#a06bff', { wall: DARK, inner: WALL, floor: 0x2c2c36, rug: 0x2a2438, light: 0xc9b0ff, awn: 0x45217a });
    counter(O, 0, -5, 12, WALL); O.npc('ossel', 0, -5.5, 'warden'); console_(O, -4, -8, V); console_(O, 4, -8, V); shelves(O, 0, -11.8, 22, true, [0x55536a, 0x8f8aa0, 0x45217a, 0xd8d0bc]); O.node(0, 4); O.node(0, 16);
    barracks(frame(56, 70, 0), 'GUARD ROOM');
    // exercise yard
    for (const x of [-18, 18]) for (const z of [0, 20]) bench(W, x, z, false);
    for (const x of [-12, -4, 4, 12]) { W.solid(x, 36, 1.6, 0.6, 0, 0.5, STEEL); W.cyl(x, 0.75, 36, 0.12, 0.12, 2.4, IRON, { rz: H, seg: 6 }); for (const e of [-1, 1]) W.cyl(x + e * 1.1, 0.75, 36, 0.55, 0.55, 0.25, IRON, { rz: H, seg: 8 }); }
    for (const [x, z] of [[-40, 34], [40, 34], [-40, -50], [40, -50], [-22, 82], [22, 82]]) { lampPost(W, x, z); W.lamp(x, 4.6, z); }
    for (const x of [-9, 9]) { W.solid(x, 76, 1, 14, 0, 1.2, STEEL); W.b(x, 76, 1.1, 14.1, 1.2, 1.4, V, { glow: 0.9 }); crates(W, x * 2.4, 90); }
    // the waiting bench outside, where nobody is ever called
    bench(W, 22, 107, true); W.sign('VISITING HOURS: NONE', 9, '#c9b0ff', 22, 3.4, 101.3); W.npc('mirel', 19, 108, 'waiting'); W.spot('gate', 0, 106);
    for (const [x, z] of [[0, 106], [0, 92], [0, 76], [0, 56], [0, 36], [0, 8], [0, -6], [-30, 10], [30, 10], [-30, -30], [30, -30], [-30, 40], [30, 40], [-30, 56], [30, 56], [-44, -60], [44, -60], [0, -50], [-30, -60], [30, -60], [18, 108], [-48, 112]]) W.node(x, z);
    moor([['skycar', -40, 110, H], ['wasp', 44, 110, -H]]);
    return { ...finish(quarterPads), uniform: [0xc98a3a, 0xb87830, 0xa86a2c] };
  }

  function keelside() {
    const HULL = 0xb07c66, RED = 0x8a3a30, RIB = 0x5a4c44, RUST = 0x7a4a30, DARK = 0x2a2422, AMB = 0xffa04a;
    quarters();
    for (let i = 0; i < 90; i++) ground(between(-112, 112), between(-112, 112), between(4, 14), between(3, 10), pk([0x7a3a2c, 0x9a6a4a, 0x4f6a68, 0xa4503a]), 0.02 + (i % 7) * 0.004);
    for (let x = 36; x < 104; x += 11) ground(x, 27, 9, 4, 0x2a211c, 0.06);
    // midships: a walkable promenade, z -18..18, torn open in three places per side
    ground(0, 0, 80, 34, 0xa46a4c, 0.07);
    mass('hull', W, 0, 0, 80, 36, 0, 13); mass('stern', W, 70, 0, 44, 36, 0, 16); mass('funnel', W, 62, 0, 14, 2, 16, 27);
    for (const e of [-1, 1]) {
      for (const [x0, x1] of [[-40, -31], [-23, -5], [5, 23], [31, 40]]) {
        const cx = (x0 + x1) / 2, w = x1 - x0;
        W.solid(cx, e * 17.4, w, 1.2, 0, 12, HULL); W.b(cx, e * 18.05, w, 0.14, 7.4, 9, RED);
        for (let x = x0 + 2.5; x < x1 - 1; x += 4) { W.win(x, 4.4, e * 18.08, 1.5, 1.5, R() < 0.6 ? pk(S.win) : 0x1a1c22, e < 0 ? PI : 0, { glow: 0.9 }); W.b(x, e * 18.1, 1.9, 0.08, 3.5, 3.62, RIB); }
        for (const x of [x0 + 0.3, x1 - 0.3]) W.b(x, e * 17.4, 0.6, 1.6, 0, between(9, 12), RUST);
      }
      for (const x of [-27, 0, 27]) { const w = x ? 8 : 10; W.solid(x, e * 17.4, w, 1.2, 8, 12, HULL); W.b(x, e * 18.05, w, 0.14, 8, 9, RED); W.add(unit, RUST, x + 2, 6.8, e * 18.3, 0.5, 3.4, 0.3, { rz: 0.5 }); }
      // the belly curves in below the sheer
      W.add(unit, RIB, 0, 1.1, e * 18.5, 9, 1.6, 0.6, { rx: e * 0.5 });
    }
    for (let x = -36; x <= 36; x += 12) { for (const e of [-1, 1]) W.b(x, e * 16.5, 0.8, 0.8, 0, 11.4, RIB); W.b(x, 0, 0.8, 34, 11.2, 12, RIB); if (x % 24) W.b(x + 3, 0, 0.3, 6, 11, 11.2, 0xffd9a0, { glow: 1.5 }); }
    W.solid(0, 0, 80, 36, 12, 13, RIB); ground(0, 0, 80, 36, 0x7a6250, 13.02);
    for (const x of [-20, 0, 20]) W.lamp(x, 7, 0);
    // bulkheads at both ends, each with a doorway
    for (const x of [-39.6, 39.6]) { for (const e of [-1, 1]) W.solid(x, e * 10.5, 0.8, 13, 0, 12, 0x6a6258); W.solid(x, 0, 0.8, 8, 6, 12, 0x6a6258); W.b(x, 0, 1, 8.2, 5.8, 6, AMB, { glow: 1.3 }); }
    W.solid(39, 0, 0.3, 8, 0, 6, DARK);
    // the soup deck and the market stalls inside
    stall(W, -14, -12, 0, 0xc4562a); W.npc('brisk', -14, -10.7, 'soup cook'); commerceStall(W, 14, -12, 0, 0x2f8f8a,103,0); commerceStall(W, 16, 12, PI, 0xd9a441,103,1);
    for (const x of [-28, -20, 28]) table(W, x, 9, 0.9);
    for (const [x, z] of [[-34, -13], [33, 12], [30, -13]]) crates(W, x, z);
    for (const x of [-30, -18, -6, 6, 18, 30]) W.node(x, 0); for (const x of [-27, 0, 27]) for (const z of [-12, 12, -23, 23]) W.node(x, z);
    W.node(-14, -7); W.spot('soup', -14, -6);
    // stern: the drive section, sealed, with its three great nozzles
    W.col(70, 0, 44, 36, 0, 16); W.b(70, 0, 44, 36, 2, 14, HULL); W.b(70, 0, 44, 30, 0, 2, RIB); W.b(70, 0, 42, 30, 14, 16, RIB); W.b(70, 0, 44.2, 36.2, 7.4, 9, RED);
    for (const e of [-1, 1]) { W.add(unit, HULL, 70, 14, e * 16, 44, 4.2, 4.2, { rx: PI / 4 }); for (let x = 54; x <= 88; x += 4) W.win(x, 4.6, e * 18.14, 1.3, 1.3, R() < 0.4 ? pk(S.win) : 0x1a1c22, e < 0 ? PI : 0, { glow: 0.85 }); }
    for (const [z, y, r] of [[-10, 7, 7], [10, 7, 7], [0, 17, 4.6]]) { W.cyl(95, y, z, r, r * 0.7, 8, 0x4a4440, { rz: -H, seg: 14 }); W.cyl(99.1, y, z, r * 0.82, r * 0.82, 0.3, 0x14100e, { rz: H, seg: 14 }); W.cyl(99.3, y, z, r * 0.3, r * 0.3, 0.3, 0xff7a3a, { rz: H, seg: 10, glow: 1.4 }); W.col(95, z, 8, r * 2, 0, y + r); }
    W.b(62, 0, 14, 2, 16, 27, HULL); W.b(60, 0, 8, 2.2, 27, 30, RED); W.col(62, 0, 14, 2, 16, 27);
    W.npc('cobb', 62, 24, 'breaker'); W.node(62, 26); W.spot('engines', 62, 28); console_(W, 68, 20, AMB); crates(W, 72, 23);
    // bow: broken off, nose dug into the deck
    W.col(-72, 0, 32, 34, 0, 13); W.col(-94, 0, 14, 22, 0, 8);
    W.add(unit, HULL, -72, 5.6, 0, 33, 12, 34, { rz: 0.07 }); W.add(unit, RED, -72, 7.2, 0, 33.2, 1.5, 34.2, { rz: 0.07 }); W.add(tapered, HULL, -93, 2.8, 0, 20, 17, 30, { rz: H + 0.12 });
    for (let i = 0; i < 16; i++) W.add(unit, pk([RUST, RIB, HULL]), -55.4 + between(-0.6, 1), between(1, 12), between(-16, 16), between(0.4, 2.4), between(0.3, 2), between(0.4, 3), { rx: R(), ry: R(), rz: R() });
    for (const e of [-1, 1]) for (let x = -84; x <= -60; x += 4) W.win(x, 4.8 + (x + 72) * 0.07, e * 17.16, 1.3, 1.3, R() < 0.45 ? pk(S.win) : 0x1a1c22, e < 0 ? PI : 0, { glow: 0.85 });
    W.sign('GRAND TAMARIND', 24, '#ffd9a0', -72, 10.6, 17.5); W.sign('GRAND TAMARIND', 24, '#ffd9a0', 70, 11.4, -18.3, PI);
    for (const z of [-22, -11, 0, 11, 22]) W.node(-48, z); W.node(-48, -30); W.node(-48, 30);
    // stair up the south side, 26 half-metre steps, onto the hull's back
    for (let i = 1; i <= 26; i++) { const x = 16 - i * 0.9; W.solid(x, 20.6, 0.9, 3.2, i > 6 ? i * 0.5 - 0.8 : 0, i * 0.5, i & 1 ? RUST : RIB); if (i % 5 === 0) W.solid(x, 22, 0.4, 0.4, 0, i * 0.5 - 0.5, RIB); W.b(x, 22.1, 0.9, 0.12, i * 0.5 + 1, i * 0.5 + 1.1, AMB); }
    W.solid(-9.4, 20.1, 4, 4.2, 12.4, 13, RIB); W.node(17.5, 20.6); W.node(15, 20.6, 0.5); W.node(-7, 20.6, 13); W.node(-9.4, 20.6, 13); W.node(-9.4, 14, 13);
    for (const [x, z, w] of [[-25.7, 17.8, 28.6], [16.3, 17.8, 47.4], [0, -17.8, 80]]) { W.col(x, z, w, 0.3, 13, 14.1); W.b(x, z, w, 0.14, 14, 14.12, S.rail); for (let t = -w / 2; t <= w / 2; t += 4) W.b(x + t, z, 0.14, 0.14, 13, 14.05, RIB); }
    for (const x of [-39.8, 39.8]) { W.col(x, 0, 0.3, 36, 13, 14.1); W.b(x, 0, 0.14, 36, 14, 14.12, S.rail); }
    function shack(x, z, w, d, y = 0, face = 1) {
      const col = pk(S.walls), h = between(3, 4.2), two = y === 0 && R() < 0.35;
      mass('shack', W, x, z, w, d, y, y + h, { col, face, two, floor: y });
      W.solid(x, z, w, d, y, y + h, col);
      for (let i = -w / 2 + 0.6; i < w / 2; i += 1.7) W.b(x + i, z, 0.16, d + 0.12, y, y + h, 0x4a3a32);
      W.add(unit, pk([RUST, 0x55585e, 0x6a6a4a]), x, y + h + 0.3, z, w + 0.9, 0.18, d + 0.9, { rx: between(-0.08, 0.08), rz: between(-0.05, 0.05) }); W.col(x, z, w, d, y + h, y + h + 0.3);
      const f = z + face * (d / 2 + 0.08), ry = face < 0 ? PI : 0;
      W.b(x - w * 0.22, f, 1.5, 0.1, y, y + 2.4, DARK); W.win(x + w * 0.22, y + 1.9, f + face * 0.01, 1.6, 1.1, pk(S.win), ry, { glow: 1 }); W.b(x, f + face * 0.6, w * 0.8, 1.3, y + 2.7, y + 2.82, pk([RED, 0x2f6a64, 0xb08a3a]));
      if (two) { const w2 = w * between(0.55, 0.75); W.solid(x + (w - w2) / 2, z, w2, d * 0.75, y + h + 0.3, y + h * 1.85, pk(S.walls)); W.win(x + (w - w2) / 2, y + h + 1.6, z + face * (d * 0.375 + 0.06), 1.4, 1, pk(S.win), ry, { glow: 1 }); }
      else if (R() < 0.5) { W.cyl(x + w * 0.25, y + h + 1.2, z, 0.8, 0.8, 1.6, pk([0x55585e, RUST]), { seg: 8 }); W.cyl(x - w * 0.3, y + h + 1.4, z, 0.14, 0.14, 2.4, DARK, { seg: 5 }); }
    }
    // shanty rows either side, with ten-metre alleys between
    for (const sz of [-1, 1]) for (const rz of [44, 68, 92]) for (let x = -84; x <= 84; x += 24) {
      const z = sz * rz;
      if (R() < 0.13 || (sz > 0 && rz === 44 && Math.abs(x) < 20)) { if (R() < 0.6) { barrel(W, x - 2, z, RUST); barrel(W, x - 0.8, z + 0.4, 0x4f6a64); crates(W, x + 3, z - 1); } continue; }
      shack(x + between(-1, 1), z, between(10, 13), between(7, 10), 0, -sz);
    }
    for (const x of [-30, -16, 24]) shack(x, -8, between(7, 9), between(6, 8), 13, 1);
    shack(20, 9, 8, 6, 13, -1); W.npc('ames', 2, 2, 'purser', 0, 13); W.spot('roof', 2, 6, 13);
    for (const x of [-32, -16, 0, 16, 32]) W.node(x, 2, 13);
    for (const sz of [-1, 1]) for (const z of [32, 56, 80, 104]) for (let x = -96; x <= 96; x += 24) W.node(x, sz * z);
    // washing and lantern lines across the alleys
    for (const sz of [-1, 1]) for (const z of [56, 80]) for (let x = -84; x <= 60; x += 48) {
      W.b(x + 12, sz * z, 24, 0.04, 6.2, 6.24, DARK);
      for (let t = 2; t < 23; t += 2.4) if (R() < 0.6) W.b(x + t, sz * z, between(0.7, 1.5), 0.05, between(4.6, 5.3), 6.2, pk([0xd8cfb8, 0x8a3a30, 0x4f7a80, 0xc9973f]));
      else W.add(gem, pk(S.win), x + t, 5.8, sz * z, 0.4, 0.55, 0.4, { glow: 1.7 });
      for (const t of [0, 24]) W.solid(x + t, sz * z, 0.25, 0.25, 0, 6.3, DARK);
    }
    W.sign('KEELSIDE', 14, '#ffa04a', 106, 8, -22, H); gate(106, -22);
    for (const [x, z] of [[-60, 56], [0, 56], [60, -56], [-36, -80], [36, 80]]) W.lamp(x + 3, 4.5, z);
    W.lamp(62, 6, 26); W.lamp(-48, 6, 0); W.lamp(0, 16, 6);
    for (const [x, z] of [[-48, 24], [48, -26], [-72, -56], [24, 56]]) { vents.push([ox + x, oy + 0.1, oz + z]); W.b(x, z, 1.3, 1.3, 0.05, 0.1, DARK); }
    moor([['wasp', -106, 30, H], ['wasp', 106, 40, -H], ['skycar', -106, -44, 0]]);
    return finish(quarterPads);
  }

  if (id === 'collegium') return collegium();
  if (id === 'ward') return ward();
  if (id === 'keelside') return keelside();

  if (id === 'anchorage') return anchorage();
  if (id === 'hollow') return hollow();
  if (id === 'foundry') return foundry();
  if (id === 'pier') return pier();

  // ------------------------------------------------------------ deck, pads, rails, underside
  W.col(0, 0, 240, 240, -10, 0);
  W.b(0, 0, 240, 240, -10, -0.05, S.under); W.add(quad, S.deck, 0, 0, 0, 240, 240, 1, { rx: -H });
  for (const v of [-72, -24, 24, 72]) {
    W.add(quad, S.street, v, 0.035, 0, 14, 240, 1, { rx: -H, ...sf('asphalt') }); W.add(quad, S.street, 0, 0.045, v, 240, 14, 1, { rx: -H, ...sf('asphalt') });
    for (let u = -112; u <= 112; u += 8) if (![-72, -24, 24, 72].some(c => Math.abs(u - c) < 8)) { W.add(quad, S.line, v, 0.07, u, 0.25, 3, 1, { rx: -H, glow: 0.55 }); W.add(quad, S.line, u, 0.07, v, 3, 0.25, 1, { rx: -H, glow: 0.55 }); }
    for (const w of [-72, -24, 24, 72]) W.add(quad, S.deck, v, 0.06, w, 5, 5, 1, { rx: -H, rz: PI / 4 });
  }
  for (const i of [-96, -48, 0, 48, 96]) for (const j of [-96, -48, 0, 48, 96]) {
    for (const e of [-1, 1]) { W.add(quad, S.trim, i + e * 16.9, 0.05, j, 0.25, 34, 1, { rx: -H }); W.add(quad, S.trim, i, 0.055, j + e * 16.9, 34, 0.25, 1, { rx: -H }); }
  }
  for (let f = 0; f < 4; f++) {
    const P = frame(0, 0, f); // built on the +z side
    P.col(0, 136, 32, 32, -3, 0); P.b(0, 136, 32, 32, -2.4, -0.05, id === 'halden' ? 0x34343c : S.under);
    if (id === 'halden') haldenPad(P, padRing, f, S);
    else { P.add(quad, S.street, 0, 0, 136, 32, 32, 1, { rx: -H }); P.add(padRing, S.glow, 0, 0.04, 136, 1, 1, 1, { rx: H, glow: 1.15 }); P.add(padRing, 0xe8dcc0, 0, 0.02, 136, 0.55, 0.55, 0.3, { rx: H }); }
    for (const e of [-1, 1]) {
      P.b(e * 15.85, 136, 0.3, 32, -0.3, 0.04, S.glow, { glow: 0.95 }); P.b(0, 136 + e * 15.85, 31.4, 0.3, -0.3, 0.04, S.glow, { glow: 0.95 });
      P.add(unit, S.under, e * 9, -8, 130, 1.6, 1.6, 22, { rx: -0.5 }); P.b(e * 9, 136, 3, 30, -4, -2.4, 0x2a2a30);
      // railing either side of the pad gap
      P.col(e * 68, 119.8, 104, 0.3, 0, 1.1);
      P.b(e * 68, 119.8, 104, 0.16, 1, 1.12, S.rail); P.b(e * 68, 119.8, 104, 0.08, 0.55, 0.63, S.rail); P.b(e * 68, 119.9, 104, 0.1, 0.04, 0.12, S.glow, { glow: 0.9 });
      for (let x = 16; x <= 120; x += 4) P.b(e * Math.min(x, 119.8), 119.8, 0.16, 0.2, 0, 1.05, 0x2c2c32);
      lampPost(P, e * 18, 117.5);
    }
    P.node(0, 136); P.node(0, 127); P.node(0, 116.5);
    // underside of this quarter: fascia, lit slots, ribs and hanging plant
    P.b(0, 120.2, 240, 0.5, -1.4, -0.6, S.trim);
    for (let x = -108; x <= 108; x += 12) { P.b(x, 120.15, 1.2, 0.6, -10, -1.4, 0x2a2a30); P.win(x + 6, -5, 120.08, 5, 1, pk(S.win), 0, { glow: 0.85 }); }
    for (let x = -96; x <= 96; x += 32) { P.b(x, 75, 4, 90, -14, -10, 0x2c2a2e); P.b(x, 105, 8, 12, -14 - between(4, 12), -14, pk(S.walls)); P.b(x, 111.2, 5, 0.2, -17, -16, pk(S.win), { glow: 1.1 }); }
    for (let x = -80; x <= 80; x += 40) { const len = between(14, 40); P.cyl(x, -10 - len / 2, 88, 0.5, 0.5, len, 0x55504a, { seg: 6 }); P.add(gem, S.glow, x, -10 - len, 88, 1.6, 2, 1.6, { glow: 1.8 }); }
    P.cyl(0, -13, 100, 1.4, 1.4, 200, 0x6a5a48, { rz: H, seg: 8 });
    // great braces to the pillar
    P.add(unit, S.under, 0, -55, 50, 6, 6, 122, { rx: -0.92 }); P.add(unit, 0x2a2a30, 60, -12, 60, 5, 5, 168, { ry: PI / 4 });
  }
  W.b(0, 0, 180, 180, -16, -10, S.under); W.b(0, 0, 110, 110, -26, -16, 0x2a2a30); W.b(0, 0, 70, 70, -40, -26, S.under);
  for (let f = 0; f < 4; f++) { const k = frame(0, 0, f); for (let x = -40; x <= 40; x += 10) k.win(x, -21, 55.1, 4, 2.4, pk(S.win), 0, { glow: 0.9 }); }
  const bot = -900 - def.y, len = -40 - bot;
  W.cyl(0, bot + len / 2, 0, 20, 14, len, S.under, { seg: 10 });
  for (let y = -70; y > bot + 10; y -= 55) { W.cyl(0, y, 0, 24, 24, 4, 0x2a2a30, { seg: 10 }); W.cyl(0, y - 3, 0, 20.4, 20.4, 1, pk(S.win), { seg: 10, glow: 0.8 }); }

  // street furniture and parked craft
  const park4 = [['skycar', 29, -48, 0], ['wasp', -29, -50, PI], ['skycar', -50, 29, H], ['wasp', 46, -19, -H]];
  for (const [type, x, z, yaw] of park4) parked.push({ type, x: ox + x, y: oy, z: oz + z, yaw });
  const free = (x, z) => !park4.some(p => Math.hypot(p[1] - x, p[2] - z) < 6);
  let n = 0;
  for (const v of [-72, -24, 24, 72]) for (const u of [-96, -48, 0, 48, 96]) for (const ax of [0, 1]) {
    const s = (n++ & 1) ? 1 : -1, at = (off, t) => (ax ? [u + t, v + off] : [v + off, u + t]);
    let [x, z] = at(5.9 * s, 10);
    if (free(x, z)) lampPost(W, x, z);
    [x, z] = at(-5.9 * s, -10);
    if (!free(x, z)) continue;
    const face = ax ? (s > 0 ? 0 : PI) : (s > 0 ? H : -H), kind = Math.floor(R() * 6);
    if (kind === 0) bench(W, x, z, !!ax);
    else if (kind === 1) planter(W, x, z, ax ? 3 : 1.4, ax ? 1.4 : 3);
    else if (kind === 2) { crate(W, x, z, 1.2); crate(W, x + (ax ? 1.35 : 0), z + (ax ? 0 : 1.35), 0.9); }
    else if (kind === 3) vending(W, x, z, face);
    else if (kind === 4) { if (id === 'court') { W.solid(x, z, 1, 1, 0, 6.5, 0x2b2b35); banner(W, x, 6.3, z + 0.55, 0, 3.6); } else kiosk(W, x, z, face); }
    else if (id === 'sump') { barrel(W, x, z, 0x8a8a3a); barrel(W, x + (ax ? 1 : 0), z + (ax ? 0 : 1), 0x8a4a32); }
    else if (id === 'canopy' || id === 'halden') tree(W, x, z, 1);
    else crates(W, x, z);
  }
  // lantern strings over the streets, steam grates, litter: own random stream, nothing solid
  const pk2 = l => l[Math.floor(R2() * l.length)], R2 = rng(4711 + id.length * 97 + id.charCodeAt(0));
  if (id !== 'court') for (const v of [-72, -24, 24, 72]) for (const u of [-84, -60, -36, -12, 12, 36, 60, 84]) for (const ax of [0, 1]) {
    const at = (off, t) => (ax ? [u + t, v + off] : [v + off, u + t]);
    if (R2() < 0.34) {
      const top = 5.2 + R2() * 1.6, cols = [S.glow, S.lamp, pk2([0xff7a3a, 0x43e0d4, 0xff5f9a, 0xffd070])], n = 8, sag = i => top - 1.3 * (1 - (i / n * 2 - 1) ** 2), sk = (R2() - 0.5) * 5;
      for (let i = 0; i < n; i++) { const [x0, z0] = at(-7.6 + i * 1.9, sk * (i / n - 0.5)), [x1, z1] = at(-7.6 + (i + 1) * 1.9, sk * ((i + 1) / n - 0.5)), y0 = sag(i), y1 = sag(i + 1), L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
        W.add(unit, 0x1c1c20, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0.04, 0.04, L, { ry: Math.atan2(x1 - x0, z1 - z0), rx: -Math.asin((y1 - y0) / L) });
        if (i) { W.b(x0, z0, 0.05, 0.05, y0 - 0.25, y0, 0x1c1c20); W.add(gem, cols[i % 3], x0, y0 - 0.45, z0, 0.36, 0.46, 0.36, { glow: 1.7 }); } }
      for (const e of [-7.6, 7.6]) { const [x, z] = at(e, sk * Math.sign(e) / 2); W.b(x, z, 0.12, 0.12, 0, top + 0.1, 0x2c2c32); }
    }
    if (R2() < 0.2) { const [x, z] = at((R2() < 0.5 ? -1 : 1) * 3.6, (R2() - 0.5) * 8); W.b(x, z, 1.3, 1.3, 0.05, 0.09, 0x26262a); for (let i = -2; i < 3; i++) W.b(x + i * 0.24, z, 0.09, 1.1, 0.09, 0.12, 0x5a5a60); vents.push([ox + x, oy + 0.1, oz + z]); }
    if (id === 'halden' && R3() < 0.18) haldenOverheadSpan(W, v, u, ax, S);
    if (id !== 'canopy') for (let i = 0; i < 3; i++) { const [x, z] = at((R2() - 0.5) * 13, (R2() - 0.5) * 20); W.add(unit, pk2([0xb8a888, 0x8a4a32, 0x7d8590, 0xc8c0b0]), x, 0.075, z, 0.16 + R2() * 0.3, 0.02, 0.12 + R2() * 0.24, { ry: R2() * 3 }); }
  }
  // crossings and mid-street walk points, perimeter walk
  const cross = [-72, -24, 24, 72];
  for (const x of cross) for (const z of cross) W.node(x, z);
  for (const v of cross) for (const u of [-96, -48, 0, 48, 96]) { W.node(v, u); W.node(u, v); }
  for (const e of [-1, 1]) for (const u of [-116.5, -96, -72, -48, -24, 24, 48, 72, 96, 116.5]) { W.node(e * 116.5, u); if (Math.abs(u) < 116) W.node(u, e * 116.5); }

  // ------------------------------------------------------------ lots
  const rows = LAYOUT[id].map(r => r.split(' '));
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
    const code = rows[j][i], x = (i - 2) * 48, z = (j - 2) * 48, F = frame(x, z, +code[1] || 0);
    if (code === 'T') {
      const edge = Math.max(Math.abs(i - 2), Math.abs(j - 2)) === 2;
      let h = between(S.h[0], S.h[1]); if (!edge) h = Math.max(20, h * 0.65);
      tower(F, between(24, 29), between(24, 29), h,j*5+i);
    } else if (code === 'M') market(F,j*5+i);
    else if (code === 'P') park(F);
    else if (code === 'C') CENTRE[id](F);
    else if (SPECIAL[code]) SPECIAL[code](F);
    else PLACE[code[0]](F);
    if (code === 'C' && id !== 'court') for (const a of [-9.8, 9.8]) for (const b of [-9.8, 9.8]) F.node(a, b);
  }

  // ------------------------------------------------------------ district character
  if (id === 'halden') {
    for (const v of [-24, 24]) for (const u of [-48, 48]) string(v, u, [0xffc060, 0xff8a4a]);
    W.sign('HALDEN TERRACE', 14, '#ffb45e', 117, 8, -22, H);
    // Gate slab west face is x=116.05; the old reverse sign at 116.8 was occluded.
    W.sign('HALDEN TERRACE', 14, '#ffb45e', 115.99, 8, -22, -H);
    gate(117, -22);
    mountAmbient(HALDEN_AMBIENT, { parent: group, lazy: true }); // cloth and roof gear on that gate, built on first approach
  } else if (id === 'glass') {
    for (const v of [-24, 24]) for (const u of [-60, 36]) {
      const ax = u > 0, col = pk(AWN), y = between(5.8, 7);
      for (const e of [-1, 1]) W.solid(ax ? u : v + e * 6.9, ax ? v + e * 6.9 : u, 0.2, 0.2, 0, y - 0.6, 0x3a4650);
      for (let t = -6; t <= 6; t += 2) { const c2 = t & 2 ? col : 0xf0e8d8; W.b(ax ? u : v + t * 1.15, ax ? v + t * 1.15 : u, ax ? 4 : 2.35, ax ? 2.35 : 4, y - (t * t) / 60, y - (t * t) / 60 + 0.12, c2); }
    }
    W.sign('GLASS MARKET', 14, '#6ff0e0', 117, 8, -22, H); gate(117, -22);
  } else if (id === 'court') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) watch(sx * 118, sz * 106);
    for (const e of [-1, 1]) for (const s of [-1, 1]) { const x = e * 115, z = s * 14; W.solid(x, z, 1.4, 1.4, 0, 12, 0x2b2b35); banner(W, x - e * 0.75, 11.6, z, -e * H, 7); W.add(gem, S.glow, x, 12.8, z, 1.2, 1.8, 1.2, { glow: 2 }); }
    W.sign('SOVEREIGN COURT\nORDER IS SHELTER', 13, '#c9b0ff', 115.5, 8, -26, H, { ratio: 3 }); for (const e of [-1, 1]) W.solid(115, -26 + e * 6.4, 0.8, 0.8, 0, 10.4, 0x25252e); W.b(115, -26, 0.8, 13.6, 5.8, 10.4, 0x25252e);
  } else if (id === 'canopy') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * 116, z = sz * 100;
      W.b(x, z, 4, 10, 0, 0.05, 0x2a90a8, { glow: 0.8 });
      for (let i = -2; i <= 2; i++) W.b(sx * 120.8, z + i * 1.8, 0.2, between(0.8, 1.6), -between(30, 70), 0, 0x8ae0f0, { glow: 0.75 });
      for (let k = 0; k < 3; k++) tree(W, sx * 116, sz * (40 + k * 17), 1.1);
    }
    for (let f = 0; f < 4; f++) { const P = frame(0, 0, f); for (let x = -100; x <= 100; x += 9) if (R() < 0.6) { const l = between(3, 13); P.b(x, 120.5, 1.6, 0.4, -l, -0.2, C_LEAF()); } }
    W.sign('CANOPY GARDENS', 14, '#ffe6b0', 117, 8, -22, H); gate(117, -22);
  } else {
    for (const v of [-72, -24, 24, 72]) {
      const y = between(6.5, 9);
      W.cyl(v + 6.4, y, 0, 0.5, 0.5, 236, 0x8a5230, { rx: H }); W.cyl(0, y + 1.3, v - 6.4, 0.35, 0.35, 236, 0x5a6a4a, { rz: H });
      for (let u = -96; u <= 96; u += 48) { W.cyl(v + 6.4, y, u + 5, 0.68, 0.68, 0.6, 0x2c2420, { rx: H }); W.solid(v + 6.4, u + 17, 0.45, 0.45, 0, y, 0x44403a); W.add(gem, 0x8a9086, v + 5.6, y - 1.4, u + 5, 1.6, 2.2, 1.6, { ry: u }); }
    }
    for (const v of [-24, 24]) for (const u of [-48, 48]) string(v, u, [0x7dff5a, 0xff4fa8, 0x46e8ff]);
    W.sign('EAT  -  SLEEP  -  OWE', 9, '#ff4fa8', -24, 10, -10, H); W.sign('BREATHE LATER', 9, '#46e8ff', 10, 10.5, -24, 0);
    W.sign('THE SUMP', 14, '#7dff5a', 117, 8, -22, H); gate(117, -22);
    W.spot('ambush', -48, 72);
  }
  W.spot('spawn', 124, 0);

  function string(v, u, cols) {
    for (let i = 0; i <= 10; i++) { const x = v - 7 + i * 1.4, y = 6.4 - Math.sin(i / 10 * PI) * 0.9; W.b(x, u + 14, 1.45, 0.05, y, y + 0.05, 0x1c1c22); W.add(gem, cols[i % cols.length], x, y - 0.25, u + 14, 0.35, 0.45, 0.35, { glow: 1.6 }); }
    for (const e of [-1, 1]) W.solid(v + e * 7, u + 14, 0.2, 0.2, 0, 6.5, 0x2c2c32);
  }
  function gate(x, z) {
    for (const e of [-1, 1]) W.solid(x - 0.6, z + e * 7.6, 0.8, 0.8, 0, 10.4, S.rail);
    W.b(x - 0.6, z, 0.7, 16, 6, 10.4, 0x222026); W.b(x - 0.6, z, 0.8, 16.2, 10.4, 10.7, S.glow, { glow: 1.1 });
  }
  function watch(x, z) {
    mass('watch', W, x, z, 3, 3, 0, 18);
    W.solid(x, z, 3, 3, 0, 18, 0x2b2b35); W.b(x, z, 8, 8, 18, 21, 0x34343f); W.b(x, z, 8.2, 8.2, 19, 19.8, S.glow, { glow: 1.3 });
    W.b(x, z, 6, 6, 21, 22, 0x25252e); W.add(gem, S.glow, x, 24, z, 2, 3.4, 2, { glow: 2 });
  }

  addHull();
  const pads = [[136, 0], [-136, 0], [0, 136], [0, -136]].map(([x, z]) => ({ x: ox + x, y: oy, z: oz + z }));
  return { group, boxes, pads, nodes, npcs, spots, lamps, parked, nativeCounters, nativePortals, nativeCargoKiosks, nativeVending, masses, screens, folk: S.folk };
}

const unit = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const tapered = unit.clone();
for (let i = 0, a = tapered.attributes.position.array; i < a.length; i += 3) if (a[i + 1] > 0) { a[i] *= 0.5; a[i + 2] *= 0.5; }
const padRing = new THREE.TorusGeometry(13.6, 0.22, 4, 40).toNonIndexed();
const cylCache = {};
const halo = new THREE.TorusGeometry(1, 0.06, 4, 36).toNonIndexed();
const flat = new THREE.RingGeometry(0.955, 1, 48).toNonIndexed();
