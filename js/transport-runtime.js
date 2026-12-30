// Promotes registered transport models standing in a planet's placement rows into live, drivable
// vehicles when the player is near, and hands them back to the instanced static row when they are
// left alone. Movement, boarding, exit, parking and save records are the existing ground.js,
// player.js and vehicle-state.js; this file adds only the contract-driven access menu and the
// promote / demote lifecycle. A zone calls mountTransport() once with its rows and terrain support.
import { G, THREE } from './core.js';
import { acquireAsset, assetManifest } from './asset-library.js';
import { qualityAssetId, compatibleQualityAsset } from './asset-quality.js';
import { registerGround, groundFor, makeGround, makeOwnedGround, recordGroundParking } from './ground.js';
import { groundRecord, claimGround } from './vehicle-state.js';
import { removeVehicle, enterRover as boardRover, enter as boardFlyer, makeVehicle, P } from './player.js';
import { spend } from './commerce.js';
import { addHeat } from './combat.js';
import { ui } from './ui.js';
import { env } from './city.js';
import { transportFor, transportSpec, transportEconomy, inZone, setPromoted, isPromoted, rowKey, COMMANDEER_HEAT } from './transport.js';
import './transport-catalog.js';

export const PROMOTE_RANGE = 46, DEMOTE_RANGE = 110, INSPECT_RANGE = 14, MAX_LIVE = 4;
const QUARTER = Math.PI / 2;
// Closed cabs would show the rider through the roof; open hover craft keep the visible rider.
const CLOSED = new Set(['ground-car', 'utility-vehicle', 'cargo-hauler', 'public-transit']);
function enterRover(v) { if (!v.ground) { v.taken = true; return boardFlyer(v); } boardRover(v); const e = transportFor(v.type.slice(10)); if (e && CLOSED.has(e.cls)) P.rig.visible = false; }
const typeOf = id => 'transport-' + id;
const talk = (name, sub, text, opts = []) => ui.choose({ name, sub, text, opts: [...opts, { t: 'Leave' }] });
const clock = () => G.flags.econ?.clock || 0;
const say = (m, k = 'info') => ui.toast(m, k);

// Models arrive asynchronously; ground.js builds synchronously. A lease is staged here just before makeGround.
const staged = new Map();
function attachVisual(visual, parent, rest, facing) {
  visual.parent = parent; visual.rest = rest; visual.facing = facing;
  const scene = visual.lease.scene;
  scene.position.set(0, -rest, 0); scene.rotation.y = facing === '+Z' ? Math.PI : 0;
  scene.visible = true; parent.add(scene);
}
function releaseVisual(visual) {
  if (!visual || visual.closed) return;
  visual.closed = true; visual.pending?.abort(); visual.lease.release();
}
// Art Bible section 9 and the shared palette: civil craft show their heading at night (warm window light
// forward, civil-tech cyan behind), engine glow follows throttle, no violet (Dominion only) and no red (damage).
export const LIGHTS = Object.freeze({ head: 0xffd79a, engine: 0x59d8ff });
const glowMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .0, depthWrite: false, toneMapped: false });
function addLights(inner, e, spec) {
  const [w, , l] = e.size, y = spec.bodyHeight * .3 - spec.rest, hover = e.movement === 'hover';
  const head = glowMat(LIGHTS.head), tail = glowMat(LIGHTS.engine), g = new THREE.SphereGeometry(.13, 8, 6);
  const pairs = [];
  for (const sx of [-1, 1]) {
    const f = new THREE.Mesh(g, head); f.position.set(sx * w * .32, y + .25, -l * .5); inner.add(f);
    const r = new THREE.Mesh(g, tail); r.position.set(sx * w * .3, y + .2, l * .5); r.scale.setScalar(hover ? 1.8 : 1); inner.add(r);
    pairs.push(f, r);
  }
  return { head, tail, geometry: g };
}
function registerType(zone, id, support) {
  const e = transportFor(id), type = typeOf(id);
  if (groundFor(zone, type)) return type;
  const spec = transportSpec(e), hover = e.movement === 'hover', base = spec.rest;
  registerGround(zone, type, {
    spec, maxRise: .7, maxDrop: .9, support,
    build() {
      const visual = staged.get(id); staged.delete(id);
      const group = new THREE.Group(), inner = new THREE.Group(); group.userData.transport = true;
      group.add(inner);
      attachVisual(visual, inner, spec.rest, e.facing);
      const lights = addLights(inner, e, spec);
      return { group, inner, seatY: spec.seatY, lights, transportVisual: visual, dispose() { releaseVisual(visual); lights.head.dispose(); lights.tail.dispose(); lights.geometry.dispose(); }, clock: 0, hoverBase: base, hover };
    },
    // Hover craft ride a little above the road and breathe; wheeled craft stay planted.
    animate(v, speed, dt) {
      const lit = Math.min(1, env.night.value), moving = Math.min(1, Math.abs(v.thr || 0) / (v.D.max || 1));
      v.lights.head.opacity = .15 + lit * .85; v.lights.tail.opacity = .25 + moving * .75;
      if (!v.hover) return; v.clock += dt; v.inner.position.y = .06 + Math.sin(v.clock * 2.4) * .03 + Math.min(.12, Math.abs(speed) * .004); },
  });
  return type;
}

// A landed craft flies on an existing civil hull's handling (system.ship), resized to the model it wears.
function flyerSpec(e, tier) {
  const [w, h, l] = e.size, k = { 1: 1, 2: 1.12, 3: 1.25 }[tier];
  return { name: e.title, r: +(Math.max(w, l) * .6).toFixed(2), rest: +(h * .45).toFixed(2), cam: +(9 + l * 1.6).toFixed(1),
    max: Math.round(55 * k), boost: Math.round(100 * k), engines: [[-w * .25, 0, l * .5, .55], [w * .25, 0, l * .5, .55]], guns: [], desc: 'Hired civil craft.' };
}
export const isFlyer = e => e?.movement === 'fly' && e.live && !!e.system?.ship && ['borrow', 'rent'].includes(e.access.mode);

export function mountTransport({ zone, planet = zone, rows, support, ground = () => 0, acquire = acquireAsset, manifest = assetManifest, owner = id => ({ planet, id: typeOf(id) }) }) {
  const mine = rows.filter(r => r.transport && transportFor(r.id) && inZone(transportFor(r.id), zone));
  const live = new Map();      // rowKey -> { row, v, handle, rent? }
  const loading = new Set();
  const inspect = new Map();   // rowKey -> handle for stand-ins that explain why they cannot be driven
  let disposed = false, adopting = false;
  const yawOf = row => row.yaw ?? (row.turn || 0) * QUARTER;
  // placeAssets turns a model by row.turn quarter turns about +Y; ground.js drives toward -Z.
  const floorOf = row => { if (row.y != null && row.fixedY) return row.y; const s = support(row.at[0], row.at[1], (row.y ?? 0) + 2); return Number.isFinite(s) ? s : (row.y ?? ground(...row.at)); };

  const poseOf = row => ({ pos: [row.at[0], floorOf(row) + transportSpec(transportFor(row.id)).rest, row.at[1]], yaw: yawOf(row) });
  const ownedHere = id => groundRecord(G.flags, planet, typeOf(id))?.type === typeOf(id);
  const current = entry => !disposed && G.zone === zone && G.mode === 'foot' && entry.v.parked &&
    live.get(rowKey(entry.row)) === entry && G.vehicles.includes(entry.v);
  const guard = (entry, fn) => () => { if (current(entry)) fn(); };
  async function loadVisual(id, wanted, signal) {
    let selected = wanted;
    if (selected !== id) {
      try {
        const rows = await manifest([id, selected]);
        if (!compatibleQualityAsset(rows.find(r => r.id === id), rows.find(r => r.id === selected))) selected = id;
      } catch { selected = id; }
    }
    signal?.throwIfAborted();
    try { return { lease: await acquire(selected, { signal }), id: selected }; }
    catch (error) { if (selected === id || signal?.aborted) throw error; return { lease: await acquire(id, { signal }), id }; }
  }
  function updateVisual(v, row, distance) {
    const visual = v.transportVisual;
    if (!visual || visual.closed) return;
    const wanted = qualityAssetId(row.id, G.quality, distance, visual.id);
    if (wanted === visual.requested) return;
    visual.pending?.abort(); visual.requested = wanted;
    if (wanted === visual.id) return;
    const controller = visual.pending = new AbortController();
    loadVisual(row.id, wanted, controller.signal).then(next => {
      if (disposed || visual.closed || controller.signal.aborted || !G.vehicles.includes(v)) { next.lease.release(); return; }
      const old = visual.lease;
      visual.lease = next.lease; visual.id = next.id;
      attachVisual(visual, visual.parent, visual.rest, visual.facing); old.release();
    }).catch(() => {}).finally(() => { if (visual.pending === controller) visual.pending = null; });
  }

  function menu(entry, e) {
    const { row, v } = entry, eco = transportEconomy(e), own = ownedHere(row.id), a = e.access;
    if (!current(entry)) return;
    const board = guard(entry, () => { setPromoted(row, true); entry.driven = true; enterRover(v); });
    const opts = [];
    if (own) {
      opts.push({ t: 'Board', f: board });
      opts.push({ t: `Sell for ${eco.sale} cr`, f: guard(entry, () => { if (ownedHere(row.id)) sell(entry, e, eco); }) });
      return talk(e.title, 'Your vehicle', `${eco.purpose}. Parked where you left it; it will be here when you return.`, opts);
    }
    if (entry.leased === 'rent') {
      if (clock() >= entry.until) { demote(entry); return say('Your hire has expired.'); }
      return talk(e.title, 'Current hire', 'Your hire is still active.', [{ t: 'Board', f: guard(entry, () => { if (clock() < entry.until) board(); }) }]);
    }
    if (a.mode === 'borrow') opts.push({ t: 'Borrow', f: guard(entry, () => { entry.leased = 'borrow'; board(); say(`Borrowed the ${e.title}. It goes back where it was when you leave it.`); }) });
    if (a.mode === 'rent') opts.push({ t: `Hire for ${eco.rent} cr (${eco.rentMinutes} min)`, off: G.credits < eco.rent, f: guard(entry, () => { if (entry.leased || !spend(eco.rent)) return say('Not enough credits or already hired.'); entry.leased = 'rent'; entry.until = clock() + eco.rentMinutes * 60; board(); }) });
    if (a.mode === 'purchase') opts.push({ t: `Buy for ${eco.price} cr`, off: G.credits < eco.price, f: guard(entry, () => buy(entry, e, eco)) });
    if (a.mode === 'commandeer') opts.push({ t: 'Take it', f: guard(entry, () => { entry.leased = 'taken'; addHeat?.(COMMANDEER_HEAT); board(); say(`You took the ${e.title} without asking.`, 'warn'); }) });
    return talk(e.title, `${e.cls.replace(/-/g, ' ')} · tier ${e.tier}`, eco.purpose + (a.mode === 'rent' ? '. Hire returns to its stand when time runs out.' : a.mode === 'borrow' ? '. Local use is free.' : a.mode === 'commandeer' ? '. Nobody here will hand it over.' : '.'), opts);
  }
  function buy(entry, e, eco) {
    const { row } = entry;
    if (!current(entry) || groundRecord(G.flags, planet, typeOf(row.id))) return;
    if (!spend(eco.price)) return say('Not enough credits.');
    claimGround(G.flags, planet, typeOf(row.id), typeOf(row.id));
    // The live entity becomes the owned one: same body, now with a record, so parking persists.
    entry.v.groundOwner = owner(row.id); entry.v.owned = true; entry.leased = null;
    say(`Bought the ${e.title}.`, 'good'); G.api.save?.();
    setPromoted(row, true); entry.driven = true; enterRover(entry.v);
  }
  function sell(entry, e, eco) {
    const { row, v } = entry;
    delete G.flags[planet].ground[typeOf(row.id)];
    v.groundOwner = null; v.owned = false; G.credits += eco.sale;
    say(`Sold the ${e.title} for ${eco.sale} cr.`, 'good'); G.api.save?.();
    demote(entry);
  }

  async function promote(row, distance = 0) {
    const k = rowKey(row), e = transportFor(row.id);
    if (loading.has(k) || live.has(k) || ownedHere(row.id) || isPromoted(row) || live.size + loading.size >= MAX_LIVE) return;
    loading.add(k);
    let visual;
    const desired = qualityAssetId(row.id, G.quality, distance);
    try { visual = await loadVisual(row.id, desired); visual.requested = desired; } catch { loading.delete(k); return; }
    loading.delete(k);
    if (disposed || live.has(k)) { releaseVisual(visual); return; }
    const [x, z] = row.at;
    let v;
    if (isFlyer(e)) {
      const fs = flyerSpec(e, e.tier), model = new THREE.Group();
      attachVisual(visual, model, fs.rest, e.facing);
      try { v = makeVehicle(e.system.ship, zone, new THREE.Vector3(x, floorOf(row) + fs.rest, z), yawOf(row), false, null, { spec: fs, model }); } catch { releaseVisual(visual); return; }
      v.transportVisual = visual; v.taken = true;
    } else {
      const type = registerType(zone, row.id, support);
      staged.set(row.id, visual);
      const y = floorOf(row) + transportSpec(e).rest;
      try { v = makeGround(type, zone, new THREE.Vector3(x, y, z), yawOf(row)); } catch { staged.delete(row.id); releaseVisual(visual); return; }
    }
    v.transportRow = row; v.gated = true; // entry only through the access menu, never the generic "Take the" prompt
    setPromoted(row, true);
    const entry = { row, v, handle: null };
    entry.handle = G.api.interact({ zone, pos: v.pos, r: 4, footOnly: true, label: `Board the ${e.title}`, f: () => menu(entry, e) });
    live.set(k, entry);
    return entry;
  }
  function demote(entry) {
    const { row, v } = entry;
    if (G.veh === v) return;
    entry.handle?.remove(); row.onRelease?.();                // never pull the seat from under the player
    live.delete(rowKey(row));
    if (v.groundOwner && ownedHere(row.id)) { recordGroundParking(v); }
    removeVehicle(v); releaseVisual(v.transportVisual);
    setPromoted(row, ownedHere(row.id));   // owned craft keep their own entity; others return to the static row
  }

  // Owned craft come back as live entities at their saved parking, whatever the player's distance.
  function restoreOwned() {
    for (const row of mine) {
      const k = rowKey(row);
      if (!ownedHere(row.id) || live.has(k) || loading.has(k)) continue;
      loading.add(k);
      const type = registerType(zone, row.id, support);
      loadVisual(row.id, row.id).then(visual => {
        visual.requested = row.id; loading.delete(k);
        if (disposed || !ownedHere(row.id) || live.has(k)) { releaseVisual(visual); return; }
        staged.set(row.id, visual);
        const v = makeOwnedGround(type, zone, owner(row.id), poseOf(row));
        if (!v || v.transportVisual !== visual) { staged.delete(row.id); releaseVisual(visual); return; }
        v.gated = true;
        const entry = { row, v, handle: null }, e = transportFor(row.id);
        entry.handle = G.api.interact({ zone, pos: v.pos, r: 4, footOnly: true, label: `Board your ${e.title}`, f: () => menu(entry, e) });
        setPromoted(row, true); live.set(rowKey(row), entry);
      }).catch(() => { loading.delete(k); });
    }
  }

  function explain(row) {
    const e = transportFor(row.id), k = rowKey(row);
    if (inspect.has(k)) return;
    const text = !e.live ? `The ${e.title} is out of service here. It cannot be hired yet.` : e.access.why;
    inspect.set(k, G.api.interact({ zone, pos: new THREE.Vector3(row.at[0], floorOf(row) + 1, row.at[1]), r: 5, footOnly: true, label: `Inspect the ${e.title}`, f: () => talk(e.title, e.access.mode === 'story' ? 'Story vehicle' : 'Not for hire', text) }));
  }

  restoreOwned();
  return {
    live: () => [...live.values()].map(x => x.v),
    // Offer a vehicle that is not a placed row (a lane car) as a drivable one. onRelease runs when it is handed back.
    adopt(row) { if (disposed || adopting || !transportFor(row.id) || [...live.values()].some(e => e.row.adopted)) return false; const r = { ...row, transport: true, adopted: true }; adopting = true; row.onTake?.(); promote(r).then(e => { if (!e) r.onRelease?.(); else if (live.get(rowKey(r))) live.get(rowKey(r)).adopted = true; }).finally(() => { adopting = false; }); return true; },
    update(dt, cam) {
      if (disposed || !cam) return;
      for (const row of mine) {
        const e = transportFor(row.id), d = Math.hypot(row.at[0] - cam.x, row.at[1] - cam.z), k = rowKey(row);
        const drivable = (e.live && ['ground', 'hover'].includes(e.movement) && !['restricted', 'story'].includes(e.access.mode)) || isFlyer(e);
        if (drivable) { if (d < PROMOTE_RANGE) promote(row, d); }
        else if (d < INSPECT_RANGE) explain(row);
        else if (inspect.has(k)) { inspect.get(k).remove(); inspect.delete(k); }
      }
      for (const entry of [...live.values()]) {
        const { v, row } = entry;
        if (!G.vehicles.includes(v)) { demote(entry); continue; }
        updateVisual(v, row, Math.hypot(v.pos.x - cam.x, v.pos.z - cam.z));
        // G.api.interact copies its initial position; follow the actual parked entity.
        if (v.parked) { entry.handle.pos.copy(v.pos); entry.handle.label = `Board ${v.groundOwner ? 'your' : 'the'} ${transportFor(row.id).title}`; }
        else entry.handle.pos.set(1e6, 0, 1e6);
        if (G.veh === v) { entry.driven = true; continue; }
        // Hire and borrow end when the vehicle is out of the player's hands; it then returns to its stand.
        const expired = entry.leased === 'rent' ? clock() >= entry.until : !!entry.leased && entry.driven;
        const far = Math.hypot(v.pos.x - cam.x, v.pos.z - cam.z) > (entry.adopted && !entry.leased ? 24 : DEMOTE_RANGE);
        if (v.groundOwner) { if (entry.driven) { recordGroundParking(v); entry.driven = false; } continue; }
        if (expired || far) demote(entry);
      }
    },
    suspend() { for (const entry of [...live.values()]) { entry.handle?.remove(); entry.row.onRelease?.(); if (G.veh !== entry.v) { removeVehicle(entry.v); releaseVisual(entry.v.transportVisual); setPromoted(entry.row, false); } } live.clear(); for (const h of inspect.values()) h.remove(); inspect.clear(); },
    dispose() { if (disposed) return; this.suspend(); disposed = true; },
  };
}
