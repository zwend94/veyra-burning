// Civilian orbit content from data: a dockable station with a counter and a public register, its
// passing traffic, and one place to fly out and look at. A future world pack registers its own orbit
// and passes the same package shape to installOrbitPackage; nothing here activates a world.
import { G, THREE, V3, Kit, tints } from './core.js';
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

export function installOrbitPackage(pkg) {
  validateOrbitPackage(pkg);
  const { zone, station, register, store, site, traffic } = pkg, orbit = orbitFor(zone);
  if (!orbit?.capitals) throw new Error(`Orbit package needs a registered orbit: ${zone}`);
  const facilities = createOrbitFacilities({ zone, root: zoneRoot(zone), capitals: orbit.capitals() });
  const pos = V3(...station.at), at = V3(...site.at), shop = pkg.id + '-store', entry = pkg.id + '-register';
  const [desk, counter] = counters(station.hull, pos), data = { blurb: station.blurb };
  const dress = ({ kit, boxes, pos: o }) => {
    for (const [p, w, c] of [[desk, 2.4, 0x9fd8c8], [counter, 3, 0xd9b77a]]) {
      const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z - 1.6, box = (dx, dy, dz, bw, bh, bd, col, opt) => kit.box(x + dx, y + dy, z + dz, bw, bh, bd, col, opt || { flat: true });
      // a panelled front under an overhanging top
      box(0, .1, 0, w, .2, .7, 0x24282e); box(0, .62, 0, w - .15, .84, .68, 0x4a505a); box(0, 1.1, .06, w + .25, .12, .98, 0x8d8475);
      for (let u = -w / 2 + .45; u < w / 2 - .2; u += .75) box(u, .62, .36, .55, .6, .04, 0x5d626b);
      box(0, .98, .36, w - .3, .05, .03, c, { glow: 1.4 });
      if (p === desk) {
        box(-.45, 1.38, -.1, .1, .45, .1, 0x24282e); box(-.45, 1.68, -.08, .9, .56, .08, 0x24282e, { rx: -.2 }); box(-.45, 1.68, -.03, .76, .42, .02, c, { glow: 1.2, rx: -.2 });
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
    radius: 240, reach: [240, 250], kit: { compact: true, cast: false }, links: linkNodes, populate, place: { folk: station.folk, lampColor: 0xb0e4d9 } }));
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
