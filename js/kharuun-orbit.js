// An independent orbital environment for Kharuun. The water tender is
// persistent so its model-derived dock can be used by save recovery and the
// shared hangar; activity meshes and handles mount for this orbit only.
import { G, THREE, V3 } from './core.js';
import { zoneRoot, addProvider } from './world.js';
import { buildCapital } from './capitals.js';
import { registerOrbit } from './universe.js';
import { makeDockPlace, chartFacility } from './orbit-facilities.js';
import { createOrbitalOperations } from './orbital-activities.js';
import { createBoardingSite } from './orbital-boarding.js';
import { KPOS, KR } from './khland.js';

export const KHARUUN_ORBIT = 'kharuun-orbit';
const at = (x, y, z) => [KPOS.x + x, KPOS.y + y, KPOS.z + z];
const P = V3(...at(-1550, 420, 5600)), CENTER = V3(...at(0, 0, 0));
const wreck = { blurb: 'Disabled ore lighter. Its dark service bay is still pressurized; the cargo lockbox is inside.', noHangar: true };
const dry = { blurb: 'Free Traders water tender. Public hangar, independent contracts and local prospecting charts.',
  shipyard: { heron: { factor: .88, operation: [KHARUUN_ORBIT, 'water-manifest'] } } };
const ops = createOrbitalOperations({
  zone: KHARUUN_ORBIT,
  dock: 'dry-measure',
  counter: p => V3(p.pos.x - 6, p.y, p.pos.z - 59),
  desk: 'Dry Measure',
  contract: { id: 'water-manifest', title: 'Water Manifest', name: 'Spent Water Canister', p: at(-3600, 650, 8850) },
  sites: [
    { id: 'talc-seam', name: 'Talc Seam', p: at(3200, 240, 7450), verb: 'Core the Talc Seam', material: 'ore', units: 3, xp: 40, discovery: 'A bright mineral seam between two dust-bound fragments.' },
    { id: 'last-gauge', name: 'Last Gauge', p: at(4950, -250, 5120), verb: 'Read the Last Gauge', xp: 55, discovery: 'The old shipping gauge is still ticking without a receiver.' },
  ],
  reward: { credits: 850, xp: 120, faction: 'traders', standing: 3, module: 'surveyCradle' },
  briefing: 'Someone cut a licensed canister loose and sold the water twice. Bring us the manifest. We need the serial, not a fight.',
});

const boarding = createBoardingSite({ zone: KHARUUN_ORBIT, id:'red-lintel', title:'Red Lintel', loot:'spent_core', xp:90,
  guards:[[-7,-78],[8,-93]], locker:[-2,-91] });

export function registerKharuunOrbit(globe) {
  const assets = {}, root = zoneRoot(KHARUUN_ORBIT);
  let ring;
  function init({ linkNodes } = {}) {
    if (assets['dry-measure']) return;
    facility('dry-measure', 'Dry Measure', 'tender', P, dry, 205, 0x86dacc);
    facility('red-lintel', 'Red Lintel', 'lighter', V3(...at(4250, 740, 9500)), wreck, 150, 0xb89469);

    function facility(id, name, type, pos, data, radius, lampColor) {
      const b = buildCapital(type), group = new THREE.Group();
      group.position.copy(pos); group.add(b.fore, b.aft); root.add(group);
      group.traverse(o => { o.castShadow = false; });
      const boxes = b.boxes.map(q => ({ ...q, x0:q.x0+pos.x, x1:q.x1+pos.x, y0:q.y0+pos.y, y1:q.y1+pos.y, z0:q.z0+pos.z, z1:q.z1+pos.z }));
      const [mx, , mz] = b.dock.mouth, fy = b.dock.floorY;
      boxes.push({ x0: pos.x + mx - 44, x1: pos.x + mx + 44, y0: pos.y + fy - 1, y1: pos.y + fy + 27, z0: pos.z + mz, z1: pos.z + mz + 1.4, foot: true });
      const field = new THREE.Mesh(new THREE.PlaneGeometry(89, 26), new THREE.MeshBasicMaterial({ color: lampColor, transparent: true, opacity: .11, side: THREE.DoubleSide, depthWrite: false }));
      field.position.set(mx, fy + 13, mz); group.add(field);
      const c = assets[id] = { id, name, type, faction: 'civil', group, pos, r: radius, boxes, fore: b.fore, aft: b.aft, dock: b.dock, defs: [], subs: [], alive: true, dying: 0 };
      const place = makeDockPlace(KHARUUN_ORBIT, id, c, data, { folk: 0, lampColor });
      place.links = linkNodes ? linkNodes(place.nodes, boxes, 90) : place.nodes.map(() => []);
      G.places.push(place);
      // Static registered dock; available during boot's terminal placement.
      addProvider(KHARUUN_ORBIT, (x, z, r, out) => {
        if (Math.abs(x - pos.x) < 220 + r && Math.abs(z - pos.z) < 250 + r) out.push(...boxes);
      });
    }
  }
  function load() {
    if (ring) return;
    root.add(globe);
    const geometry = new THREE.RingGeometry(KR * 1.31, KR * 1.49, 96);
    const material = new THREE.MeshBasicMaterial({ color: 0xc19270, transparent: true, opacity: .17, side: THREE.DoubleSide, depthWrite: false });
    ring = new THREE.Mesh(geometry, material);
    ring.position.copy(CENTER); ring.rotation.set(-Math.PI / 2, .35, .17); root.add(ring);
    ops.load(); boarding.load();
  }
  function unload() {
    boarding.unload(); ops.unload();
    zoneRoot('space').add(globe);
    ring?.removeFromParent(); ring?.geometry.dispose(); ring?.material.dispose(); ring = null;
  }
  function chart() {
    return { places: [chartFacility('dry-measure', assets['dry-measure'], dry), chartFacility('red-lintel', assets['red-lintel'], wreck), ...ops.chart()].filter(Boolean),
      geo: { lanes: [[at(-1550, 420, 6300), at(-900, 100, 5750), at(0, 0, 4200)].map(([x,,z]) => [x,z])] } };
  }
  function ambient(p, civ) {
    if (!nearTender(p) || civ.length >= 2) return;
    const dir = civ.length ? 1 : -1;
    const src = V3(...at(-1550 + dir * 1500, 950, 6500));
    const dst = V3(...at(-1550 - dir * 2200, 900, 6500));
    for (const e of G.api.spawnShips('freighter', 'civil', 1, src, { spread: 0, dest: dst, passive: true })) e.mission = false;
  }
  const nearTender = p => p.distanceToSquared(P) < 3200 ** 2;
  registerOrbit({ zone: KHARUUN_ORBIT, name: 'Kharuun orbit', clearHeat: true, chartTitle: 'Space above Kharuun',
    init, load, unload, update(_dt, cam) {
      if (cam) for (const c of Object.values(assets)) c.group.visible = cam.distanceToSquared(c.pos) < 4200 ** 2;
      ops.update(); boarding.update();
    }, refresh() { ops.refresh(); boarding.refresh(); },
    chart, ambient, capitals: () => assets, operations: { marker: () => boarding.marker() || ops.marker() } });
}
