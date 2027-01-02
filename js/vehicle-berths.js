// Halden arrival-pad speeder service: a taxi that sets one passenger down and collects another, a
// freight truck on the outer berth, and a three-speeder sales line that sells into the existing garage.
// Craft are instances of the shared traffic geometry (ships.js), people are the shared crowd figures.
// Mounted by transport-city.js; the timetable is vehicle-berth-plan.js. Nothing here is saved.
import { G, THREE, V3, Kit, mats, sign } from './core.js';
import { roots, addProvider } from './world.js';
import { trafficGeos, carSpec } from './ships.js';
import { createCrowdFigures } from './crowd-figure.js';
import { carBuyPrice, buyCar, carName, full } from './garage.js';
import { spend } from './commerce.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { YARD, YARD_COUNTER, TAXI_STOPS, TAXI_CURB, FREIGHT_CURB, VISITS, PASSENGERS, visitPose, passengerPose } from './vehicle-berth-plan.js';

export const SHOW_RANGE = 230, HIDE_RANGE = 260;
const SCALE = 1.3; // ships.js CAR_SCALE: the size these hulls have when owned and driven
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const pose = {}, walk = {}, limbs = new Float32Array(11), colour = new THREE.Color();
let yard = null, transit = false;

// A modal may outlive its provider, visit or scene. Match the very same
// mounted handle and the ordinary foot-interaction reach at selection time.
const reachable = h => !!h && G.handles.includes(h) && G.player?.body?.p &&
  Math.abs(h.pos.y - G.player.body.p.y) <= 3.2 &&
  Math.hypot(h.pos.x - G.player.body.p.x, h.pos.z - G.player.body.p.z) <= h.r;
const active = (current, handle, duringFade = false) =>
  current && yard === current && current.shown && current.place === G.places?.find(p => p.id === 'halden') &&
  !G.prologueActive && !G.crossing && (duringFade || !G.frozen) && G.mode === 'foot' &&
  G.zone === 'city' && G.player?.alive && reachable(handle);

function offer(current = yard) {
  if (!active(current, current?.handle)) return;
  const flags = G.flags, body = G.player.body;
  let purchased = false;
  const opts = YARD.map(({ model, colour: paint }) => {
    const price = carBuyPrice(model), name = carName({ m: model });
    return { t: `Buy ${name} — ${price} cr`, off: G.credits < price || full() || G.heat >= 1, f: () => {
      if (purchased || flags !== G.flags || body !== G.player?.body || !active(current, current?.handle) || price !== carBuyPrice(model)) return ui.toast('The yard offer is no longer available.', 'info');
      if (!buyCar(model, paint)) return ui.toast(full() ? 'Your garage bays are full.' : G.heat >= 1 ? 'No sales while you are wanted.' : 'Not enough credits.', 'bad');
      purchased = true; G.api.save?.(); ui.toast(`${name} registered. Find it on your hangar's Garage page.`, 'good');
    } };
  });
  ui.choose({ name: 'Halden speeder yard', sub: 'New plates · garage delivery',
    text: 'Same models as the three on the line. A sale goes straight to your garage' + (full() ? ', but your bays are full.' : '.'),
    opts: [...opts, { t: 'Leave' }] });
}

const taxi = () => yard && visitPose(VISITS[0], yard.clock, pose);
const freight = () => yard && visitPose(VISITS[1], yard.clock, pose);
const taxiStops = () => TAXI_STOPS.map(stop => ({ ...stop, place: G.places?.find(p => p.zone === 'city' && p.id === stop.id && p.spots?.spawn) })).filter(s => s.place);
const serviceBlocked = (duringFade = false) => {
  if (G.prologueActive || G.crossing || (!duringFade && G.frozen) || G.mode !== 'foot' || G.zone !== 'city' || !G.player?.alive) return 'The cab rank is outside this scene.';
  if (G.heat >= 1) return 'The air taxi is holding for patrol clearance. Lose the pursuit first.';
  if (G.api.busy?.()) return 'Finish the active job before taking the passenger line.';
  return '';
};
function taxiMenu(current = yard) {
  const p = taxi();
  if (!active(current, current?.taxiHandle) || !p?.docked) return ui.toast('The air taxi is between berths.', 'info');
  const blocked = serviceBlocked();
  if (blocked) return ui.toast(blocked, 'info');
  const stops = taxiStops(), flags = G.flags, body = G.player.body;
  const visit = Math.floor((current.clock + VISITS[0].offset) / VISITS[0].period);
  ui.choose({ name: 'Halden air taxi', sub: 'Passenger service',
    text: ((G.flags.posts?.halden | 0) & 7) === 7
      ? 'The checkpoints are gone. The cab line is running its normal district rounds.'
      : 'A civil cab links the approved district arrivals. Your vehicle stays where you left it.',
    opts: [...stops.map(stop => ({ t: `Ride to ${stop.place.name} — ${stop.fare} cr`, off: G.credits < stop.fare, f: () => rideTaxi({ stop, arrival: { ...stop.place.spots.spawn }, current, flags, body, visit }) })), { t: 'Not now' }] });
}
async function rideTaxi(quote) {
  const { stop, arrival, current, flags, body, visit } = quote;
  const valid = duringFade => {
    const live = taxiStops().find(s => s.id === stop.id), p = taxi();
    return flags === G.flags && body === G.player?.body && active(current, current?.taxiHandle, duringFade) &&
      !serviceBlocked(duringFade) && p?.docked && Math.floor((current.clock + VISITS[0].offset) / VISITS[0].period) === visit &&
      live?.place === stop.place && live.fare === stop.fare && ['x', 'y', 'z'].every(k =>
        Number.isFinite(arrival[k]) && live.place.spots.spawn[k] === arrival[k]);
  };
  const blocked = serviceBlocked();
  if (transit || !valid(false) || G.credits < stop.fare || typeof G.api.placeAtPoint !== 'function') {
    if (blocked) ui.toast(blocked, 'info');
    else if (G.credits < stop.fare) ui.toast('Not enough credits for that cab.', 'bad');
    else ui.toast('The taxi offer is no longer available.', 'info');
    return false;
  }
  const from = body.p.clone(), frozen = G.frozen;
  transit = true; G.frozen = true; ui.close(); audio.sfx('dock', { vol: .45 });
  let faded = false;
  try {
    faded = await ui.fade(true, .3);
    if (faded === false || !valid(true) || body.p.distanceTo(from) > 2 || !spend(stop.fare)) return false;
    try {
      if (G.api.placeAtPoint(arrival.x, arrival.y, arrival.z) === false) { G.credits += stop.fare; return false; }
    } catch (error) {
      G.credits += stop.fare; throw error;
    }
    G.last = stop.place.id; G.lastZone = stop.place.zone;
    ui.banner(stop.place.name, 'Halden air taxi');
    audio.sfx('dock', { vol: .45 });
    G.api.save?.();
    return true;
  } finally {
    transit = false;
    if (G.flags === flags && G.player?.body === body && G.zone === 'city' && G.mode === 'foot' && !G.crossing) G.frozen = frozen;
    if (faded !== false && !G.crossing) ui.fade(false, .45);
  }
}
function freightMenu(current = yard) {
  if (!active(current, current?.freightHandle) || !freight()?.docked) return ui.toast('The freight berth is being turned for its next delivery.', 'info');
  const quiet = ((G.flags.posts?.halden | 0) & 7) === 7;
  ui.choose({ name: 'Pell Freight manifest', sub: 'East arrival berth',
    text: quiet ? 'The Hauler has cleared its load: machine stock for Odessa and provisions for Halden. No checkpoint hold remains.' : 'The Hauler is unloading machine stock for Odessa and provisions for Halden. Curb space stays clear while the apron crew takes the pallets.',
    opts: [{ t: 'Leave the manifest' }] });
}

function build(place) {
  const group = new THREE.Group(); group.name = 'halden-speeder-berths';
  group.position.set(place.x, place.y, place.z); roots.city.add(group);

  // One lit/glow instanced pair per hull shape, shared between the sales line and the visitors.
  const uses = [...YARD, ...VISITS], hulls = new Map(), geos = trafficGeos();
  for (const model of new Set(uses.map(u => u.model))) {
    const n = uses.filter(u => u.model === model).length;
    const lit = new THREE.InstancedMesh(geos[model].lit, mats.lit, n), glow = new THREE.InstancedMesh(geos[model].glow, mats.glow, n);
    for (const m of [lit, glow]) { m.name = 'berth-speeder-' + model; group.add(m); }
    // No shadow casting: the Halden street view sits close to the draw ceiling, and these hang over open air.
    lit.receiveShadow = true;
    hulls.set(model, { lit, glow, n: 0 });
  }
  const slot = use => { const h = hulls.get(use.model), i = h.n++; h.lit.setColorAt(i, colour.set(use.colour)); return { h, i, rest: carSpec(use.model).rest }; };
  const parked = YARD.map(y => ({ ...y, ...slot(y) }));
  const visitors = VISITS.map(v => ({ visit: v, ...slot(v), engines: carSpec(v.model).engines }));

  // Engine plumes and the wash under a hovering hull.
  const plumeGeo = new THREE.ConeGeometry(.2, 1, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5);
  const washGeo = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2);
  const additive = opacity => new THREE.MeshBasicMaterial({ color: 0x59d8ff, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  const plumes = new THREE.InstancedMesh(plumeGeo, additive(.75), VISITS.length * 2);
  const washes = new THREE.InstancedMesh(washGeo, additive(.14), VISITS.length + YARD.length);
  plumes.name = 'berth-plumes'; washes.name = 'berth-washes';
  group.add(plumes, washes);

  // Curb furniture: a sales post on the pad edge and lit mooring strips under the craft.
  const k = new Kit(), [cx, , cz] = YARD_COUNTER;
  k.box(cx, .6, cz + .7, .24, 1.2, .24, 0x2c2c32, { flat: true });
  k.box(cx, 1.45, cz + .7, 1.3, .7, .12, 0x20242c, { flat: true });
  k.box(cx, 1.45, cz + .63, 1.1, .5, .02, 0x59d8ff, { glow: .8 });
  for (const y of YARD) { k.box(y.x, -.12, 20.9, 3.6, .18, 8.4, 0x34343c, { flat: true }); for (const s of [-1, 1]) k.box(y.x + s * 1.75, -.01, 20.9, .12, .04, 8.4, 0xffb45e, { glow: 1.1 }); }
  const furniture = k.build({ cast: false });
  const title = sign('SPEEDER YARD', 3.4, '#6ff0e0'); title.position.set(cx, 2.25, cz + .7); title.rotation.y = Math.PI;
  group.add(furniture, title);

  // The moorings and parked hulls are solid; visitors are off the deck and move, so they are not.
  const solid = (x0, y0, z0, x1, y1, z1) => ({ x0: place.x + x0, y0: place.y + y0, z0: place.z + z0, x1: place.x + x1, y1: place.y + y1, z1: place.z + z1 });
  const boxes = [solid(cx - .65, 0, cz + .6, cx + .65, 1.8, cz + .8)];
  for (const y of parked) {
    const [, hz] = carSpec(y.model).half;
    boxes.push(solid(y.x - 1.8, -.25, 16.7, y.x + 1.8, -.03, 25.1), solid(y.x - 1.5, 0, y.z - hz, y.x + 1.5, y.rest + 1.2, y.z + hz));
  }
  const unprovide = addProvider('city', (x, z, r, out) => { for (const b of boxes) if (x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) out.push(b); });
  let mounted;
  const handle = G.api.interact({ zone: 'city', pos: V3(place.x + cx, place.y, place.z + cz), r: 2.6, footOnly: true, label: 'Browse the speeder yard', f: () => offer(mounted) });
  const taxiHandle = G.api.interact({ zone: 'city', pos: V3(place.x + TAXI_CURB[0], place.y + TAXI_CURB[1], place.z + TAXI_CURB[2]), r: 3, footOnly: true, label: 'Board the Halden air taxi', f: () => taxiMenu(mounted) });
  const freightHandle = G.api.interact({ zone: 'city', pos: V3(place.x + FREIGHT_CURB[0], place.y + FREIGHT_CURB[1], place.z + FREIGHT_CURB[2]), r: 3.2, footOnly: true, label: 'Check the freight manifest', f: () => freightMenu(mounted) });

  const figureRoot = new THREE.Group(); figureRoot.name = 'halden-berth-people';
  const figures = createCrowdFigures(figureRoot, PASSENGERS.length);
  roots.city.add(figureRoot);
  const people = PASSENGERS.map(p => ({ plan: p, body: { sp: 'human', species: 'human', name: '', job: 'traveller', robe: false, ...p.look } }));

  return mounted = { place, group, figureRoot, figures, hulls, parked, visitors, people, plumes, washes, furniture, title, unprovide, handle, taxiHandle, freightHandle, clock: 0, shown: true };
}

function put(mesh, i, x, y, z, yaw, sx = 1, sy = sx, sz = sx) {
  mesh.setMatrixAt(i, m4.compose(at.set(x, y, z), q.setFromAxisAngle(UP, yaw), size.set(sx, sy, sz)));
}
function hull(slot, x, y, z, yaw, visible = true) {
  const s = visible ? SCALE : 0;
  put(slot.h.lit, slot.i, x, y, z, yaw, s); put(slot.h.glow, slot.i, x, y, z, yaw, s);
}
function gait(phase) {
  const s = Math.sin(phase * 3.6), c = Math.cos(phase * 3.6);
  limbs.set([-s * .5, .05 + Math.max(0, c) * .7, s * .5, .05 + Math.max(0, -c) * .7, s * .35, -.25, -s * .35, -.25, .03, 0, 0]);
  return limbs;
}

function animate(dt, eye) {
  const y = yard, t = y.clock;
  const tp = visitPose(VISITS[0], t, pose), fp = visitPose(VISITS[1], t, walk);
  y.taxiHandle.pos.set(y.place.x + TAXI_CURB[0], tp.docked ? y.place.y : 1e6, y.place.z + TAXI_CURB[2]);
  y.freightHandle.pos.set(y.place.x + FREIGHT_CURB[0], fp.docked ? y.place.y : 1e6, y.place.z + FREIGHT_CURB[2]);
  let wash = 0;
  y.parked.forEach((p, n) => {
    const bob = Math.sin(t * 1.7 + n * 2.1) * .04;
    hull(p, p.x, p.rest + bob, p.z, 0); // yaw 0 faces -z: nose to the pad
    put(y.washes, wash++, p.x, .02, p.z, 0, 1.3, 1, 2.6);
  });
  let flame = 0;
  for (const v of y.visitors) {
    const p = visitPose(v.visit, t, pose);
    const py = v.rest + p.y + (p.docked ? Math.sin(t * 3) * .035 : 0);
    hull(v, p.x, py, p.z, p.yaw, p.visible);
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), flicker = 1 + Math.sin(t * 31 + flame) * .08;
    for (const [ex, ey, ez] of v.engines) {
      const len = p.visible ? (.35 + p.thrust * 2.6) * flicker : 0;
      put(y.plumes, flame++, p.x + ex * c + ez * s, py + ey, p.z - ex * s + ez * c, p.yaw, p.visible ? 1 + p.thrust * .6 : 0, p.visible ? 1 + p.thrust * .6 : 0, len);
    }
    // The wash only shows while the hull is low enough to throw it.
    const low = p.visible ? Math.max(0, 1 - p.y / 5) : 0;
    put(y.washes, wash++, p.x, .02, p.z, p.yaw, 1.8 * low, 1, 3.4 * low);
  }
  // Every moved batch must refresh its bounds before Three.js tests the actual
  // view frustum. Berth art behind the camera costs no draws; all visible
  // craft, wash and plumes retain their exact original geometry and poses.
  for (const h of y.hulls.values()) for (const m of [h.lit, h.glow]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  for (const m of [y.plumes, y.washes]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }

  const figures = y.figures;
  figures.begin(0, 'city'); // the crowd's own call already advances the shared figure clock
  for (const person of y.people) {
    const p = passengerPose(person.plan, t, walk);
    if (!p.visible) continue;
    const x = y.place.x + p.x, py = y.place.y + p.y, z = y.place.z + p.z;
    figures.add(person.body, x, py, z, p.yaw, 0, person.body.h, gait(p.phase), Math.hypot(x - eye.x, z - eye.z));
  }
  figures.end();
  // The ordinary large city crowd uses its own camera-aware selection, but
  // the travelling passengers have private, tiny pools. A genuine updated
  // instance bound also handles a camera turn after simulation. The shadow
  // pool normally has count=0 until onBeforeShadow; use its populated count
  // only for the bound and restore it so the color pass stays unchanged.
  for (const [name, l] of Object.entries(figures.levels)) {
    const m = l.m, count = m.count;
    m.frustumCulled = true;
    if (l.n) { if (name === 'shade') m.count = l.n; m.computeBoundingSphere(); m.count = count; }
  }
}

export function updateHaldenBerths(pos, dt = 0) {
  const place = G.places?.find(p => p.id === 'halden');
  if (G.zone !== 'city' || !place || !pos) { releaseHaldenBerths(); return; }
  const d = Math.hypot(pos.x - place.x - 133, pos.y - place.y, pos.z - place.z);
  if (yard && yard.place !== place) releaseHaldenBerths();
  if (!yard) { if (d > SHOW_RANGE) return; yard = build(place); }
  yard.clock += Math.min(.1, Math.max(0, dt || 0));
  const shown = yard.shown ? d < HIDE_RANGE : d < SHOW_RANGE;
  yard.shown = yard.group.visible = yard.figureRoot.visible = shown;
  if (shown) animate(dt, G.cam?.position || pos);
}

export function releaseHaldenBerths() {
  if (!yard) return;
  const y = yard; yard = null;
  y.handle.remove(); y.taxiHandle.remove(); y.freightHandle.remove(); y.unprovide();
  // Hull geometry and materials are shared with city traffic: free only this module's instance buffers.
  for (const h of y.hulls.values()) { h.lit.dispose(); h.glow.dispose(); }
  for (const m of [y.plumes, y.washes]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); }
  y.furniture.traverse(o => o.geometry?.dispose());
  y.title.geometry.dispose(); y.title.material.map?.dispose(); y.title.material.dispose();
  y.group.removeFromParent(); y.figures.dispose(); y.figures = null; y.figureRoot.removeFromParent();
}
export const haldenBerthState = () => yard;
