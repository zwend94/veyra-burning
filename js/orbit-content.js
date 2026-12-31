// Civilian orbit content from data: a dockable station with a counter and a public register, its
// passing traffic, and one place to fly out and look at. A future world pack registers its own orbit
// and passes the same package shape to installOrbitPackage; nothing here activates a world.
import { G, THREE, V3, Kit, mats, tints } from './core.js';
import { zoneRoot } from './world.js';
import { createOrbitFacilities } from './orbit-stream.js';
import { orbitFor, extendOrbit } from './universe.js';
import { chartFacility } from './orbit-facilities.js';
import { linkNodes, populate } from './crowd.js';
import { HULL_PLANS } from './hull-plans.js';
import { registerMerchant } from './merchants.js';
import { advanceOperation, operationStage } from './orbital-ledger.js';
import { grant } from './commerce.js';
import { addXp } from './rpg.js';
import { note } from './journal.js';
import { ui } from './ui.js';

const ID = /^[a-z][a-z0-9-]{0,38}$/, HULLS = ['tender', 'lighter'], SHIPS = ['shuttle', 'freighter', 'barge'];
const point = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const text = (...v) => v.every(s => typeof s === 'string' && s.length > 0);
const reward = v => Number.isInteger(v?.credits) && v.credits >= 0 && v.credits <= 500 && Number.isInteger(v.xp) && v.xp >= 0 && v.xp <= 100;
// The hull streams in within reach of the camera and is released well outside it.
const NEAR = 4600, FAR = 5400;

export function validateOrbitPackage(p) {
  const { station: s, register: r, store: m, site: q, traffic: t } = p || {};
  const ok = ID.test(p?.id) && text(p.zone, p.world) && s && ID.test(s.id) && text(s.name, s.blurb) && HULLS.includes(s.hull) && point(s.at) &&
    Number.isInteger(s.folk) && s.folk >= 0 && s.folk <= 12 && text(r?.title, r?.text) && reward(r) &&
    m && text(m.name, m.faction) && Number.isFinite(m.purse) && Array.isArray(m.stock) && Array.isArray(m.buys) && Array.isArray(m.services) &&
    q && ID.test(q.id) && text(q.name, q.blurb, q.found) && point(q.at) && reward(q) &&
    (p.theme === undefined || Object.hasOwn(THEMES, p.theme)) &&
    Array.isArray(t) && t.length > 0 && t.every(l => SHIPS.includes(l.ship) && text(l.name) && point(l.from) && point(l.to));
  if (!ok) throw new Error(`Invalid orbit package: ${p?.id}`);
  return p;
}

// The register and the counter stand at the rearmost walk points of the hull's own dock.
function counters(hull, pos) {
  const { nodes, floorY } = HULL_PLANS[hull].dock, rows = [...nodes].sort((a, b) => a[1] - b[1] || Math.abs(a[0]) - Math.abs(b[0]));
  const at = n => V3(pos.x + n[0], pos.y + floorY, pos.z + n[1]);
  const back = rows[0], side = rows.find(n => n[1] > back[1] && n[0] > 0);
  return [at(back), at(side)];
}

// Each world's mooring hangs its own trade behind the desk and counter, so no two read alike.
const THEMES = {
  freight(box) {
    box(0, 0, 0, 2.6, 1.5, .08, 0x7a3b2c);
    for (const [u, v] of [[-.55, -.3], [.05, -.3], [-.25, .28]]) { box(u, v, .07, .52, .5, .05, 0xd8a04a); box(u, v, .1, .54, .06, .02, 0x24282e); }
    for (let i = 0; i < 9; i++) box(-1.12 + i * .28, -.66, .07, .14, .14, .02, i % 2 ? 0x24282e : 0xf0c24a, { rz: .6 });
    box(.8, .1, .07, .12, 1, .05, 0xd9d2c0); box(1, .52, .07, .5, .1, .05, 0xd9d2c0); box(1.18, .3, .07, .05, .36, .03, 0xd9d2c0);
  },
  salt(box) {
    box(0, 0, 0, 2.6, 1.5, .08, 0x9a7a4a);
    for (const [u, v, d] of [[-.8, -.1, .5], [-.2, .28, .34], [.25, -.22, .62], [.85, .2, .42], [1.05, -.42, .24], [-1.05, .42, .22]]) {
      box(u, v, .07, d, d, .05, 0xf2eee0, { rz: Math.PI / 4 }); box(u, v, .11, d * .45, d * .45, .02, 0xcfe0e8, { rz: Math.PI / 4 });
    }
    box(0, -.66, .07, 2.4, .1, .03, 0x5a3f26);
  },
  tide(box) {
    box(0, 0, 0, 2.6, 1.5, .08, 0x17384f);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) box(-1 + i * .34, -.48 + row * .28 + (i % 2) * .1, .07, .36, .09, .04, row === 1 ? 0x6fc8d8 : 0x3f8fb0, { rz: i % 2 ? -.3 : .3 });
    box(1.08, 0, .07, .16, 1.3, .04, 0xd9e6ea); box(1.08, -.22, .1, .1, .84, .02, 0x59d8ff, { glow: 1.5 });
    for (let i = 0; i < 7; i++) box(.92, -.55 + i * .18, .07, .14, .04, .03, 0xd9e6ea);
  },
  court(box) {
    box(0, 0, 0, 2.6, 1.5, .08, 0xb8742c);
    for (const u of [-.85, 0, .85]) {
      for (const q of [-.3, .3]) box(u + q, -.22, .07, .09, .86, .04, 0xf0dcb0);
      for (const q of [-1, 1]) box(u + q * .16, .3, .07, .42, .09, .04, 0xf0dcb0, { rz: -q * .55 });
      box(u, .2, .09, .03, .22, .02, 0x4a2f1a); box(u, -.02, .1, .2, .26, .08, 0xffd27a, { glow: 1.6 });
    }
  },
  orchard(box) {
    box(0, 0, 0, 2.6, 1.5, .08, 0x2f4d38);
    box(0, -.2, .06, .12, 1, .03, 0x6b4a32);
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, v = -.45 + (i >> 1) * .17; box(s * (.22 + (i % 3) * .2), v, .07, .42, .14, .04, i % 3 ? 0x6f8f45 : 0x8a9a52, { rz: s * .45 }); }
    for (const [u, v] of [[-.9, .35], [-.55, -.3], [.62, .42], [.95, -.12], [.2, .5]]) box(u, v, .1, .2, .2, .08, 0xe0832f, { rz: .78, glow: .7 });
  },
};

// Reuse the public dock cores and put each station's working equipment above
// the hull. Bounds stay inside the current approach radius and clear of the bay.
const STATION_EQUIPMENT = {
  freight({ solid, box }) {
    // The wide freight gantry carries boxed loads across the tender tanks.
    for (const x of [-80, 80]) solid(x, 65, -35, 12, 42, 32, 0x515957);
    solid(0, 88, -35, 174, 12, 27, 0xb48347);
    for (let x = -72; x <= 72; x += 18) {
      box(x, 94.3, -35, 11, .6, 24, 0x6f6251);
      box(x, 88, -21.25, 11, 6, .5, 0x5a4f45);
    }
    for (const x of [-80, 80]) for (const z of [-52, -18])
      box(x, 65, z, 8, 40, 2, 0x837b66);
    for (const x of [-48, -16, 16, 48]) {
      solid(x, 70, -35, 23, 22, 20, 0x7a4434);
      box(x, 71, -23.5, 18, 3, 2, 0xffcf88, { glow: 1.3 });
    }
  },
  salt({ solid, box, kit, bounds }) {
    // Paired filtration towers, with rings around their service collars.
    for (const x of [-39, 39]) {
      solid(x, 39, -26, 26, 22, 27, 0x545c60);
      bounds(x, 69, -26, 26, 46, 26);
      kit.cyl(x, 69, -26, 12, 15, 46, 0xc4a179, { seg: 16, flat: true });
      for (const y of [57, 79]) kit.tor(x, y, -26, 13, 1.4, 0x3f7373, { rx: Math.PI / 2, seg: 16, rs: 4, flat: true });
      box(x, 93, -26, 5, 4, 5, 0xffbd68, { glow: 1.5 });
    }
    solid(0, 52, -26, 54, 8, 11, 0x68665e);
  },
  tide({ solid, box, kit, bounds }) {
    // A raised weather receiver with the grid visible from the approach lane.
    solid(0, 48, -65, 12, 54, 15, 0x42677b);
    bounds(0, 77, -65, 62, 31, 56);
    kit.cyl(0, 76, -65, 34, 9, 14, 0x7eacbd, { rx: .55, seg: 24, flat: true });
    kit.tor(0, 82, -62, 33, 1.6, 0xb6dadd, { rx: Math.PI / 2 + .55, seg: 28, rs: 4, flat: true });
    for (const x of [-18, 0, 18]) box(x, 85, -53, 2, 4, 3, 0x93f2ff, { glow: 1.7 });
  },
  court({ solid, box }) {
    // A central passenger concourse with raised clerestory glazing.
    solid(0, 64, -3, 65, 24, 114, 0x9f8387);
    solid(0, 80, -3, 51, 10, 105, 0xd9c0a5);
    for (const x of [-33, 33]) for (let z = -48; z <= 47; z += 12) {
      box(x, 68, z, 1.4, 7, 8, 0xe4cfbc, { glow: 1.25 });
      box(x, 58, z, 2, 5, 1.4, 0x716182);
    }
  },
  orchard({ solid, box, kit, bounds }) {
    // Three low seed vaults line a green-painted refrigeration spine.
    solid(0, 38, -25, 76, 22, 114, 0x657d66);
    for (const z of [-60, -25, 10]) {
      bounds(0, 54, z, 50, 20, 24);
      kit.sph(0, 54, z, 58, 24, 26, 0x496a52, { flat: true });
      kit.tor(0, 54, z, 26, 1.3, 0xb0a167, { rx: Math.PI / 2, seg: 20, rs: 4, flat: true });
      for (const x of [-26, 26]) box(x, 55, z, 4, 3, 9, 0xcbe4a6, { glow: 1.45 });
    }
  },
};

function stationEquipment(theme, kit, boxes, origin) {
  const box = (x, y, z, w, h, d, color, options = { flat: true }) =>
    kit.box(x, y, z, w, h, d, color, options);
  const bounds = (x, y, z, w, h, d) => boxes.push({
    x0: origin.x + x - w / 2, x1: origin.x + x + w / 2,
    y0: origin.y + y - h / 2, y1: origin.y + y + h / 2,
    z0: origin.z + z - d / 2, z1: origin.z + z + d / 2,
  });
  const solid = (x, y, z, w, h, d, color) => {
    box(x, y, z, w, h, d, color);
    bounds(x, y, z, w, h, d);
  };
  STATION_EQUIPMENT[theme]({ solid, box, kit, bounds });
}

export function installOrbitPackage(pkg) {
  validateOrbitPackage(pkg);
  const { zone, station, register, store, site, traffic } = pkg, orbit = orbitFor(zone);
  if (!orbit?.capitals) throw new Error(`Orbit package needs a registered orbit: ${zone}`);
  const facilities = createOrbitFacilities({ zone, root: zoneRoot(zone), capitals: orbit.capitals() });
  const pos = V3(...station.at), at = V3(...site.at), shop = pkg.id + '-store', entry = pkg.id + '-register';
  const [desk, counter] = counters(station.hull, pos), data = { blurb: station.blurb };
  const dress = ({ kit, boxes, pos: o }) => {
    stationEquipment(pkg.theme || 'freight', kit, boxes, o);
    for (const [p, w, c] of [[desk, 2.4, 0x9fd8c8], [counter, 3, 0xd9b77a]]) {
      const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z - 1.6, box = (dx, dy, dz, bw, bh, bd, col, opt) => kit.box(x + dx, y + dy, z + dz, bw, bh, bd, col, opt || { flat: true });
      // a panelled front under an overhanging top
      box(0, .1, 0, w, .2, .7, 0x24282e); box(0, .62, 0, w - .15, .84, .68, 0x4a505a); box(0, 1.1, .06, w + .25, .12, .98, 0x8d8475);
      for (let u = -w / 2 + .45; u < w / 2 - .2; u += .75) box(u, .62, .36, .55, .6, .04, 0x5d626b);
      box(0, .98, .36, w - .3, .05, .03, c, { glow: 1.4 });
      const k = w / 3, hang = (dx, dy, dz, bw, bh, bd, col, opt) => box(dx * k, (p === desk ? 2.4 : 2.08) + dy * k, -.36 + dz, bw * k, bh * k, bd, col, opt);
      THEMES[pkg.theme || 'freight'](hang);
      if (p === desk) for (const u of [-1, 1]) box(u, 1.8, -.42, .08, 1.5, .08, 0x24282e);
      if (p === desk) {
        box(-.45, 1.38, -.1, .1, .45, .1, 0x24282e);
        box(-.45, 1.68, -.08, .9, .56, .08, 0x24282e, { rx: -.2 });
        box(-.45, 1.68, -.03, .76, .42, .02, 0x213a45, { glow: 1, rx: -.2 });
        for (const [y, width] of [[.13, .46], [.04, .36], [-.05, .5], [-.14, .28]])
          box(-.73 + width / 2, 1.68 + y, -.012 - y * Math.tan(.2), width, .019, .012, c, { glow: 1.2, rx: -.2 });
        box(.55, 1.2, .1, .7, .09, .5, 0xd7c9a8, { rx: .12 }); box(.55, 1.26, .1, .04, .05, .5, 0x6e4f66);
      } else {
        for (const u of [-1.4, 1.4]) box(u, 2.1, -.3, .1, 2, .1, 0x24282e);
        box(0, 3.05, -.3, 3, .42, .12, 0x24282e); box(0, 3.05, -.22, 2.6, .12, .03, c, { glow: 1.5 });
        for (const [u, h, col] of [[-1.15, .42, 0x9a5438], [-.7, .28, 0x2f6b75], [.55, .2, 0xc0a878], [1.15, .36, 0x6e4f66]]) { box(u, 1.16 + h / 2, -.05, .34, h, .34, col); box(u, 1.18 + h, -.05, .24, .05, .24, 0x24282e); }
        kit.cyl(x - .2, y + 1.3, z + .15, .13, .11, .28, 0x8a9f9e, { flat: true, seg: 8 });
      }
      boxes.push({ x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y, y1: p.y + 1.1, z0: p.z - 2, z1: p.z - 1.2 });
    }
  };
  // The hull's tint draws come from a private mark, so installing content leaves every other hull as it was.
  const { cap, place } = tints.replay(0x0b17, () => facilities.define({ id: station.id, name: station.name, type: station.hull, pos, data, dress,
    radius: 240, reach: [240, 250], kit: { compact: true, cast: false, mat: mats.hull }, links: linkNodes, populate, place: { folk: station.folk, lampColor: 0xb0e4d9 } }));
  registerMerchant({ id: shop, who: shop, name: store.name, spec: 'orbital', place: station.id, zone, world: pkg.world, faction: store.faction,
    spot: counter.toArray(), mul: 1, purse: store.purse, buys: store.buys, stock: store.stock, services: store.services });

  let handles = [], ships = [], marker = null, siteHandle = null, next = 0, mount = 0;
  const open = id => operationStage(G.flags, zone, id) === 0;
  const here = () => !G.prologueActive && G.zone === zone && G.player?.alive;
  const onFoot = p => here() && G.mode === 'foot' && G.api.dockedAt() === station.id && G.api.playerPos().distanceTo(p) < 4.2;
  const flying = () => here() && G.mode === 'fly' && G.veh?.zone === zone && G.veh.D?.space && !G.skip && !G.crossing;
  const pay = (id, row, title) => {
    if (!advanceOperation(G.flags, zone, id, 'collect')) return false;
    grant({ credits: row.credits }, id); addXp(row.xp, title); G.api.save();
    ui.toast(`${title}. +${row.credits} credits`, 'good');
    return true;
  };
  function clearShips() {
    const live = ships.filter(e => e.alive && G.ents.includes(e));
    if (live.length) G.api.removeEnts(live);
    ships = [];
  }
  const part = {
    load() {
      if (marker) return;
      const current = ++mount;
      const use = (p, label, footOnly, f) => {
        const h = G.api.interact({ zone: footOnly ? zone : '', pos: p, footOnly, r: footOnly ? 3.4 : 90, label, f: () => { if (current === mount) return f(); } });
        handles.push(h); return h;
      };
      use(desk, `Read the ${station.name} register`, true, () => {
        if (!onFoot(desk)) return;
        ui.choose({ name: register.title, sub: station.name, text: register.text, opts: [{ t: open(entry) ? 'Enter your name' : 'Already entered', off: !open(entry), f: () => {
          if (onFoot(desk)) pay(entry, register, register.title);
        } }, { t: 'Leave' }] });
      });
      use(counter, 'Browse ' + store.name, true, () => { if (onFoot(counter)) G.api.shop(shop); });
      siteHandle = use(at, 'Survey ' + site.name, false, () => {
        if (!flying() || !open(site.id)) return;
        if (G.veh.pos.distanceTo(at) >= 90 || G.veh.vel.length() > 48) return ui.toast('Slow to 48 m/s or less and approach within 90 m.', 'info');
        note(site.found); pay(site.id, site, site.name);
      });
      const kit = new Kit();
      kit.box(at.x + 135, at.y, at.z, 24, 12, 18, 0xb9b39c, { flat: true });
      kit.box(at.x + 135, at.y + 11, at.z, 2, 14, 2, 0x8ee2d5, { flat: true, glow: 1.5 });
      marker = kit.build({ compact: true, cast: false }); zoneRoot(zone).add(marker);
    },
    unload() {
      mount++; siteHandle = null;
      for (const h of handles) h.remove(); handles = [];
      clearShips(); next = 0; facilities.unload();
      marker?.removeFromParent(); marker?.traverse(o => o.geometry?.dispose()); marker = null;
    },
    update(_dt, cam) {
      if (siteHandle) siteHandle.zone = flying() && open(site.id) ? zone : '';
      if (!cam) return;
      const d = cam.distanceTo(pos);
      if (d < NEAR) facilities.load(); else if (d > FAR) facilities.unload();
      cap.group.visible = d < NEAR;
    },
    refresh: clearShips,
    ambient(p, civ) {
      if (G.prologueActive) return;
      const done = ships.filter(e => e.alive && G.ents.includes(e) && e.arrived);
      if (done.length) G.api.removeEnts(done);
      ships = ships.filter(e => e.alive && G.ents.includes(e) && !e.arrived);
      // One passing craft of its own, and never past the orbit's civil ceiling.
      if (ships.length || civ.filter(e => e.alive).length >= 3 || p.distanceToSquared(pos) > 3600 ** 2) return;
      const lane = traffic[next++ % traffic.length], from = pos.clone().add(V3(...lane.from)), dest = pos.clone().add(V3(...lane.to));
      for (const e of G.api.spawnShips(lane.ship, 'civil', 1, from, { spread: 0, dest, passive: true, name: lane.name, face: dest })) { e.mission = false; ships.push(e); }
    },
    chart: () => [chartFacility(station.id, cap, data), { id: site.id, name: site.name, x: at.x, y: at.y, z: at.z, p: at, layer: 'orbit', kind: 'place', ship: true,
      blurb: open(site.id) ? site.blurb : site.blurb + ' Already surveyed.', skipRadius: 80, arrival: at.clone().add(V3(0, 0, 700)) }].filter(Boolean),
  };
  extendOrbit(zone, part);
  return { cap, place, desk, counter };
}
