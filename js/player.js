import { observeTravelPractice } from './tutorial-exercises.js';
// Carnivorous: on-foot controller, vehicles, flight model, docking, skip drive, camera.
import { THREE, G, V3, clamp, damp, lerp, smooth, rand, angDelta } from './core.js';
import { roots, solid, raycast, moveBody, pushOut, groundAt, addWorldProvider, zoneRoot } from './world.js';
import { VEH, buildShip, carSpec, buildCar, vehicleVisualQuality, updateVehicleVisual } from './ships.js';
import { makeGround, setGroundBox, driveGround, recordGroundParking } from './ground.js';
import { grantShip } from './vehicle-state.js';
import { surfaceFor, orbitFor, descentTarget } from './universe.js';
import { apparentPoint } from './celestial.js';
import { dockDecision, orbitalFootDeck } from './orbit-facilities.js';
import { makePerson, animatePerson, disposeHeroBlade, heroLook } from './people.js';
import {syncEquipmentAppearance,disposeEquipment} from './equipment-appearance.js';
import { createCycler, leadTime } from './targeting.js';
import { FLARES, FLARE_GAP, FLARE_REACH, balanced, cleanPower, feed, nextFace, ratings, faceScale } from './flight-power.js';
import { inp, down, hit } from './input.js';
import { VECTOR_REVERSE, VECTOR_FORWARD, vectorLever } from './flight-vector.js';
import { bolt, explode, sparks, particle, shake, updateStreaks, streaks, incoming, decoy } from './fx.js';
import { COL, hostile, addHeat, seenByDominion } from './combat.js';
import { scare, personOnRay, eachPerson } from './crowd.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { BLADE_SLOT, updateMelee, stowBlade, swinging, meleeYaw, swingPose } from './melee.js';
import { bladeAvailable, memoryKit } from './prologue-state.js';
import { tickPowers, updatePowers, tryLeap, soak, hushFootPace, hushFallFloor } from './powers.js';
import { stat, rpgState, addXp, XP, setHoldBonus, equipmentRevision, equippedItem, equippedGroundWeapon, ITEMS } from './rpg.js';
import { WEAPONS, groundWeaponProfile, groundWeaponIndices, cycleGroundWeapon } from './ground-weapon-profiles.js';
import { syncGroundWeaponAppearance, disposeGroundWeaponAppearance } from './hero-gun-appearance.js';
import { bump, note, unlock, check } from './journal.js';
import { carAt, carNear, carVel, carModel, takeCar } from './city.js';
import { spec, look, fitOf, plumeColor, TUNING } from './fleet.js';
import { plumeGeometry, plumeFor, beacons, tickPlume } from './ship-finish.js';
import { anchors } from './ship-fittings-art.js';
import { cockpit } from './cockpits.js';
import { instrumentModel } from './cockpit-instruments.js';
import { holdSize } from './rpg.js';
import { emit } from './combat-events.js';
import { deck } from './capital-frame.js';
import { commissionedFighter, recoverPilotSortie, startPilotSortie } from './capital-command.js';

const F = V3(0, 0, -1), UP = V3(0, 1, 0), a = V3(), b = V3(), c = V3(), d = V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), X = V3(1, 0, 0), Z = V3(0, 0, 1), QI = new THREE.Quaternion();
const impactForward=V3(); // keep collision direction independent of shared a/b scratch
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Carnivorous carries all three guns. They share one heat bar. spread is radians per pellet. The stillblade uses none.
export { WEAPONS };
let groundLoadoutRev=-1, groundLoadoutOwner=null, groundHistorical=false, groundProfiles=[], groundHasPrimary=false;
function updateGroundLoadout() {
  const owner=rpgState(),rev=equipmentRevision(),historical=!!G.prologueActive;
  if(owner===groundLoadoutOwner&&rev===groundLoadoutRev&&historical===groundHistorical)return;
  groundLoadoutOwner=owner;groundLoadoutRev=rev;groundHistorical=historical;
  groundProfiles=WEAPONS.map((_,index)=>groundWeaponProfile(index,equippedGroundWeapon(index)));
  groundHasPrimary=!!groundProfiles[4];
}
export const groundWeapon = (index=P.weapon) => {updateGroundLoadout();return groundProfiles[index]||WEAPONS[0];};
const availableGroundWeapons=()=>{updateGroundLoadout();return groundWeaponIndices(bladeAvailable(G),groundHasPrimary);};
export const P = {
  faction: 'player', kind: 'player', name: 'Carnivorous', alive: true, hp: 100, maxHp: 100, pos: V3(), vel: V3(), r: .6,
  body: { p: V3(), v: V3(), w: .36, h: 1.8, ground: true, land: 0 }, yaw: 0, camYaw: 0, camPitch: -.08, pack: 1, energy: 0, hot: false, charges: 3, chargeT: 0, weapon: 0, cd: 0, since: 9, aim: 0, coyote: 0, buf: 0, step: 0, shootT: 0,
  focus: 0, focusMax: 100, ward: 0, sel: null, block: 0, combo: 0, pushCd: 0, pullCd: 0,
};
G.player = P; Object.defineProperty(P, 'health', { get: () => P.hp });
let rig, cam, dash, cockpitOn = false, appearanceRev=-1; export const camS = { d: 3.6, side: .55, fov: 62, q: new THREE.Quaternion(), p: V3() };
export function initPlayer(camera, scene) { cam = camera; rig = makePerson(heroLook({ blade: true })); scene.add(rig); P.rig = rig; appearanceRev=-1; dash = cockpit(); dash.visible = false; cam.add(dash); cam.add(streaks); }

// The hero in other colours: a new rig takes the old one's place
export function dressHero(look = {}) {
  const old = rig, n = makePerson(heroLook({ ...look, blade: true })); n.position.copy(old.position); n.rotation.copy(old.rotation); n.visible = old.visible;
  old.parent?.add(n); disposeGroundWeaponAppearance(old); disposeEquipment(old); disposeHeroBlade(old); old.removeFromParent(); if (old.userData.cloth) old.userData.j.hips.children[0].geometry.dispose(); rig = P.rig = n; appearanceRev=-1; refreshEquipmentAppearance();
}
P.hit = (dmg, own, dir) => {
  if (!P.alive || G.safe || G.mode === 'auto') return; if (own && P.dodge > 0) { if (!P.dodged) { P.dodged = true; ui.toast('Dodged', 'good'); } return; } P.since = 0; let ang = null;
  if (G.mode === 'foot') { dmg = soak(stat('dmgTaken', dmg)); if (dmg <= 0) return; }
  // Collision callers can pass a or b itself. Determine world-space facing
  // before the camera-space damage indicator mutates either scratch vector.
  const fromAhead=dir&&G.mode==='fly'&&G.veh?impactForward.copy(F).applyQuaternion(G.veh.q).dot(dir)<0:null;
  if (dir) { a.copy(dir).negate().applyQuaternion(q1.copy(cam.quaternion).invert()); ang = Math.atan2(a.x, -a.z); }
  ui.damage(ang); shake.v = Math.min(1, shake.v + .18);
  if (G.mode === 'fly') { const v = G.veh, hullHit = v.D.resist ?? 1; if (v.shield > 0) { const screen = (v.D.screen ?? 1) * (hasSystems(v) ? faceScale(flightPower().face, fromAhead) : 1); v.shield -= dmg * screen; audio.sfx('shield'); if (v.shield < 0) { v.hull += v.shield / screen * hullHit; v.shield = 0; } } else { v.hull -= dmg * hullHit; audio.sfx('hurt'); } if (v.hull <= 0) die(true); }
  else {
    // The historical duel ends in a witnessed defeat, not a death/retry.
    // Only the authored Malek actor can impose this floor; falls, pirates,
    // other checkpoints and every present-day opponent retain normal damage.
    const memoryDefeat = G.prologueActive && G.flags.prologue === 'duel' && own?.prologue === true && own.act1Role === 'memoryMalek';
    P.hp = memoryDefeat ? Math.min(P.hp, Math.max(P.maxHp*.34, P.hp-dmg)) : P.hp-dmg;
    audio.sfx('hurt'); if (!G.prologueActive) emit('hurt', { dmg, own }); if (P.hp <= 0) die(false);
  }
};
// Ratings that skills and gear move. They only act on a change, so anything else that sets these values is left alone.
export function refreshEquipmentAppearance(){
  if(!rig||appearanceRev===equipmentRevision())return;
  syncEquipmentAppearance(rig,equippedItem,id=>ITEMS[id]);appearanceRev=equipmentRevision();
}
export function applyStats(fill) {
  refreshEquipmentAppearance();
  const hp = stat('hpMax', 100), focus = stat('focusMax', 100), n = stat('pulseCharges', 3);
  if (hp < P.maxHp) P.hp = Math.min(P.hp, hp);
  if (focus < P.focusMax) P.focus = Math.min(P.focus, focus);
  if (n < (P.chargeMax ?? 3)) P.charges = Math.min(P.charges, n);
  P.maxHp = hp; P.focusMax = focus; P.chargeMax = n;
  if (fill) { if (P.alive) P.hp = hp; P.charges = n; }
  const v = myShip(); if (v) fitShip(v, fill);
}
const own = (v, key, base) => v.owned ? stat(key, base) : base;
const rack = v => own(v, 'missileCount', v.D.missiles + (v.owned ? G.upgrades.missile * 3 : 0));
function fitShip(v, fill) {
  for (const [k, key] of [['hull', 'shipHull'], ['shield', 'shipShield']]) { const m = stat(key, 1); if (m !== v.fit[k]) { const f = m / v.fit[k]; v[k] *= f; v[k + 'Max'] *= f; v.fit[k] = m; } }
  const max = rack(v); if (fill) { v.missiles = max; v.flares = FLARES; } else if (max < v.fit.rack) v.missiles = Math.min(v.missiles, max); v.fit.rack = max;
}
let seenLv = 1, watchT = 0;
export function resetGrowth() { seenLv = rpgState().level; watchT = 0; applyStats(true); }
// Level-ups from any source are announced here; discoveries and achievements are checked once a second
function growth(dt) {
  applyStats(); bump('time', dt);
  const lv = rpgState().level; if (lv > seenLv) { ui.toast(`Level ${lv}. Skill point earned`, 'good'); audio.sfx('win'); note(`Reached level ${lv}`); } seenLv = lv;
  if ((watchT -= dt) > 0) return; watchT = 1;
  const pl = G.mode === 'foot' && G.api.placeAt?.(P.pos); if (pl && unlock(pl.id)) addXp(XP.discovery, 'discovery');
  if (G.flags.hush) unlock('hush'); if (G.flags.blade) unlock('stillblade'); if (G.joined) unlock('kindling'); unlock(G.ship);
  for (const k of check()) ui.toast(`Achievement: ${k.name}`, 'good');
}
let deathToken = 0;
function die(ship) {
  const token = ++deathToken, inPrologue = !!G.prologueActive;
  P.alive = false; P.deadT = 0; P.hp = 0; bump('deaths');
  if (ship && G.veh) { explode(G.veh.pos, 2.4, true); G.veh.group.visible = false; }
  const stillDown = () => !P.alive && token === deathToken && inPrologue === !!G.prologueActive;
  setTimeout(() => {
    if (!stillDown()) return; // a checkpoint restart or cut may already have replaced this pilot
    document.exitPointerLock?.();
    if (inPrologue) return ui.dead({ text: 'Back to the last prologue checkpoint. No recovery fee.', onOk: () => { if (stillDown()) G.api.respawn(); } });
    const fee = Math.min(400, Math.floor(G.credits * .08));
    ui.dead({ text: `${ship ? 'Your ejector seat did its one job.' : 'Someone dragged you to a cot and a drip.'} Recovery fee: ${fee} credits.`,
      onOk: () => { if (stillDown()) { G.credits -= fee; G.api.respawn(); } } });
  }, 1500);
}
// ------------------------------------------------------------ vehicles
const GUN0 = spec({ guns: [] }).gun;
// ------------------------------------------------------------ power, shield facing and flares
const NEUTRAL = ratings(balanced());
const hasSystems = v => !!v && !v.car && !!v.D.space && v.shieldMax > 0 && !G.prologueActive;
export const flightPower = () => cleanPower(G.flags.flightPower);
export function flightSystem(id) {
  const v = G.veh; if (G.mode !== 'fly' || !hasSystems(v) || !P.alive) return;
  if (id === 'flare') return flare(v);
  const now = flightPower();
  G.flags.flightPower = id === 'balance' ? { ...balanced(), face: now.face } : id === 'face' ? { ...now, face: nextFace(now.face) } : feed(now, id);
  audio.sfx('ui');
}
function flare(v) {
  if (v.flares <= 0 || G.time < (v.flareAt ?? 0)) return audio.sfx('empty');
  v.flares--; v.flareAt = G.time + FLARE_GAP;
  const broke = decoy(P, FLARE_REACH);
  a.copy(F).applyQuaternion(v.q).multiplyScalar(-v.D.r).add(v.pos); // thrown out astern, clear of the pilot's view
  for (let i = 0; i < 16; i++) particle(a.x, a.y, a.z, rand(-30, 30), rand(-30, 30), rand(-30, 30), 0xffd27a, .8, .9); audio.sfx('missile', { vol: .35, pitch: 1.6 });
  if (broke) ui.toast('Missile lock broken', 'good');
}
export const flightState = () => G.mode === 'fly' && P.alive && hasSystems(G.veh) ? { power: flightPower(), flares: G.veh.flares, missile: incoming(P) } : null;
// custom: { spec, model } lets a registered transport model fly on an existing hull's handling (transport-runtime.js)
export function makeVehicle(type, zone, pos, yaw, owned = false, car = null, custom = null) {
  const fitted = owned && !car && fitOf(G, type), base = car ? carSpec(car.model) : spec(VEH[type], fitted), D = { ...TUNING, ...base, ...custom?.spec }, u = G.upgrades, g = new THREE.Group();
  const appearance=fitted?look(fitted):{paint:Math.abs(Math.round(pos.x*7))%5},visualLook={...appearance,colors:appearance.colors?.slice()||null,mods:appearance.mods?{...appearance.mods}:null};
  const inner=car?buildCar(car.model,car.color):custom?custom.model:buildShip(type,visualLook);g.add(inner);
  if (fitted) setHoldBonus(D.hold);
  const fit = { hull: owned ? stat('shipHull', 1) : 1, shield: owned ? stat('shipShield', 1) : 1 };
  const hull = D.hull * (owned ? 1 + .2 * u.shield : 1) * fit.hull, sh = D.shield * (owned ? 1 + .4 * u.shield : 1) * fit.shield, v = { type, D, zone, pos: V3().copy(pos), q: new THREE.Quaternion().setFromAxisAngle(UP, yaw), group: g, inner, visualLook, owned, fit, hull, hullMax: hull, shield: sh, shieldMax: sh, missiles: 0, flares: FLARES, parked: true, vel: V3(), car, thr: 0, boost: 1, heat: 0, flames: [], bank: 0, cd: 0, gi: 0, flip: 0, mr: 0 };
  v.missiles = fit.rack = rack(v);
  for (const e of D.engines) { const f = new THREE.Mesh(plumeGeometry, plumeFor(plumeColor(type, fitted?.mods?.engine))); f.onBeforeRender = tickPlume; f.position.set(e[0], e[1], e[2]); f.userData.r = e[3]; f.scale.setScalar(.001); inner.add(f); v.flames.push(f); }
  if (owned && !car && !custom && D.space) { v.lights = beacons(anchors(inner.userData.lit.geometry)); inner.add(v.lights); }
  sync(v); setBox(v); zoneRoot(zone).add(g); G.vehicles.push(v); return v;
}
// Kharuun's playable ground ends at the stadium round the Ashwater to Verdant Wells line (`fence` in khland.js)
const sync = v => { v.group.position.copy(v.pos); v.group.quaternion.copy(v.q); };
function setBox(v) { if (v.ground) return setGroundBox(v); const r = v.D.r, s = v.D.half || (v.type === 'wasp' ? [.45, 1.3] : v.type === 'skycar' ? [1.1, 2.4] : [r * .27, r * .7]); a.copy(F).applyQuaternion(v.q); const cx = Math.abs(a.x), cz = Math.abs(a.z), w = s[0] * cz + s[1] * cx, l = s[0] * cx + s[1] * cz; v.box = { x0: v.pos.x - w, x1: v.pos.x + w, y0: v.pos.y - (v.D.rest || 1), y1: v.pos.y + .5, z0: v.pos.z - l, z1: v.pos.z + l }; }
addWorldProvider((zn, x, z, r, out) => { for (const v of G.vehicles) if (v.parked && v.zone === zn && v.box) out.push(v.box); });
export function removeVehicle(v) {
  v.group.removeFromParent();
  const i = G.vehicles.indexOf(v);
  if (i >= 0) { G.vehicles.splice(i, 1); if (v.ground) v.dispose?.(); }
}
// Content owns ground vehicle parking/lifecycle. A ship recovery or same-zone
// reload must not remove a newly restored rover and leave stale board handles.
export function resetAircraftForSpawn() {
  for (const v of [...G.vehicles]) if (!v.ground && (v.owned || !v.home)) removeVehicle(v);
}
// ------------------------------------------------------------ the Dustrunner (Kharuun's ground vehicle)
// Legacy factory name for the existing tests/content; new planet types call makeGround.
export function makeRover(pos, yaw) { const v = makeGround('rover', 'kharuun', pos, yaw); v.rover = true; return v; }
export function enterRover(v) {
  if (G.mode !== 'foot' || !v?.ground || !v.parked || v.zone !== G.zone) return;
  G.veh = v; v.parked = false; v.vel.set(0, 0, 0); v.thr = 0; inp.thr=null; G.mode = 'drive'; camS.q.copy(cam.quaternion);
  v.group.add(rig); rig.position.set(0, v.D.seatY - .55, .3); rig.rotation.set(0, Math.PI, 0); rig.visible = true;
  audio.sfx('dock'); audio.engine(true, 0, 'car');
}
export function exitRover() {
  const v = G.veh, { w, h } = P.body;
  if (G.mode !== 'drive' || !v?.ground) return;
  const yaw = new THREE.Euler().setFromQuaternion(v.q, 'YXZ').y;
  const reach = v.D.r * .5 + 1.5 + w;
  setBox(v);
  const box = v.box;
  let exit = null;
  for (const offset of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
    const angle = yaw + offset, dx = -Math.cos(angle), dz = Math.sin(angle);
    // A diagonal long rover can fill its axis-aligned box in all four exit
    // directions. Step past the first face with room for the player's body.
    const edgeX = (dx < 0 ? v.pos.x - box.x0 : box.x1 - v.pos.x) + w;
    const edgeZ = (dz < 0 ? v.pos.z - box.z0 : box.z1 - v.pos.z) + w;
    const distance = Math.max(reach, Math.min(edgeX / Math.abs(dx), edgeZ / Math.abs(dz)) + .05);
    const x = v.pos.x + dx * distance, z = v.pos.z + dz * distance;
    const y = groundAt(x, v.pos.y + 1, z);
    if (!Number.isFinite(v.groundDef.support(x, z, v.pos.y + 1)) || Math.abs(y - (v.pos.y - v.D.rest)) >= 1.4 || solid(x, y + .05 + h / 2, z, w, h / 2).length) continue;
    exit = V3(x, y + .05, z);
    break;
  }
  if (!exit) { ui.toast(`No room to get out. Move the ${v.D.name} clear.`, 'info'); return; }

  v.parked = true; v.vel.set(0, 0, 0); v.thr = 0; sync(v); G.veh = null; G.mode = 'foot'; G.sceneAdd(rig); rig.visible = true; rig.rotation.set(0, 0, 0);
  P.body.p.copy(exit); P.body.v.set(0, 0, 0); P.camYaw = yaw; P.camPitch = -.1; P.yaw = yaw + Math.PI; P.pos.copy(exit).y += 1.1; audio.engine(false); audio.sfx('dock');
  const parked = recordGroundParking(v);
  const pl = G.api.placeAt(P.pos); if (pl) G.api.arrive(pl); else if (parked) G.api.save?.();
  observeTravelPractice(G,'ground-exit',P.alive&&v.parked&&G.mode==='foot'&&!G.veh);
}
// Touch stick overrides the forward slider while reversing or feathering
// speed; a new boarding clears a previous aircraft/vehicle's slider.
export const groundThrottle = i => i.touch && i.thr != null && Math.abs(i.ty || 0)<.15 ? i.thr : i.y;
function driveRover(dt) {
  const v = G.veh, D = v.D;
  const x=v.pos.x,z=v.pos.z,throttle=groundThrottle(inp);
  const speed = driveGround(v, dt, { steer: inp.x || 0, throttle, boost: down('boost') });
  if(Math.abs(throttle)>.05&&P.alive&&G.veh===v)observeTravelPractice(G,'ground-drive',true,Math.hypot(v.pos.x-x,v.pos.z-z));
  audio.engine(true, clamp(Math.abs(speed) / D.boost, .08, 1), 'car');
}

export const myShip = () => G.vehicles.find(v => v.owned && !v.ground);
export function setShip(type) {
  const o = myShip(); G.ship = type; grantShip(G, type, VEH); if (!o) return;
  const flying = G.veh === o, yaw = new THREE.Euler().setFromQuaternion(o.q, 'YXZ').y, p = o.pos.clone(); if (o.parked) p.y += VEH[type].rest - o.D.rest; const n = makeVehicle(type, o.zone, p, yaw, true); n.vel.copy(o.vel); n.thr = o.thr; n.parked = o.parked; removeVehicle(o); if (flying) { G.veh = n; }
}
export function repair() { const v = myShip(); if (v) { v.hull = v.hullMax; v.shield = v.shieldMax; v.missiles = rack(v); v.flares = FLARES; } }

let auto = null;
function path(pts, T, q, done) { auto = { cv: new THREE.CatmullRomCurve3(pts, false, 'centripetal'), T, t: 0, q0: G.veh.q.clone(), q, done }; G.mode = 'auto'; }
export function enter(v) {
  if (v?.ground) return enterRover(v);
  if (G.mode !== 'foot') return;
  const assignment = v.owned ? commissionedFighter(G, v.type) : null;
  if (assignment?.fighter.out && !assignment.fighter.pilot) return;
  P.orbitalFootDeck = null; if (!v.owned) { if (!v.taken) { v.taken = true; ui.toast(v.type === 'wasp' ? 'Borrowed a Wasp' : 'Borrowed a skycar'); if (G.ents.some(e => e.kind === 'troop' && e.faction === 'dominion' && e.pos.distanceTo(P.pos) < 35)) addHeat(1); } }
  if (v.home && !v.homeAt) v.homeAt = { pos: v.pos.clone(), q: v.q.clone() };
  G.veh = v; v.parked = false; v.thr = 0; v.vector = false; v.cruise = v.hand = 0; v.vel.set(0, 0, 0); G.mode = 'fly'; if (inp.touch && !G.flags.met_lever) { G.flags.met_lever = 1; ui.toast('Speed slider sets the throttle. Hold Boost for a burst', 'info'); } P.aim = 0; camS.q.copy(cam.quaternion); inp.stick.x = inp.stick.y = 0; audio.sfx('dock'); audio.engine(true, 0, v.type === 'wasp' ? 'bike' : v.type === 'skycar' ? 'car' : 'ship');
  if (!v.car && (v.type === 'wasp' || v.type === 'skycar')) { v.inner.add(rig); rig.position.set(v.type === 'skycar' ? -.42 : 0, v.D.seatY - (v.type === 'wasp' ? .62 : .53), v.type === 'skycar' ? .35 : .25); rig.rotation.set(0, Math.PI, 0); rig.visible = true; } else rig.visible = false;
  const pl = G.api.placeAt(v.pos);
  if (assignment && startPilotSortie(G, v.type, assignment.ref)) G.armada?.syncWings();
  if (orbitFor(v.zone) && pl?.cap) { const m = pl.mouth; if (pl === deck.berth?.pl) deck.riding = true; path(pl.flightPath?.(v,pl,true)||[v.pos.clone(), V3(v.pos.x, v.pos.y + 5, v.pos.z), V3(m.x, m.y, m.z), V3(m.x, m.y + 10, m.z + 330)], pl.flightPath?5:3.6, new THREE.Quaternion().setFromAxisAngle(UP, Math.PI), () => { G.mode = 'fly'; v.thr = .5; v.vel.set(0, 0, 60); if (deck.riding) { deck.launch(v); camS.q.premultiply(deck.q); sync(v); } }); }
  else if (!G.flags.flown) { G.flags.flown = 1; ui.toast(inp.touch ? 'Stick to steer. Boost to go faster.' : 'Space to rise, W for throttle, mouse to steer', 'info'); }
}
// ------------------------------------------------------------ hijacking
let report = null;
// Someone near enough to call it in: another driver, or a bystander on the street
const bystander = p => !!carNear(p, 70) || !!G.crowdPlace?.()?.people?.some(q => !q.down && !q.in && Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < 30);
// The hero's ship is never left hanging in the sky: it flies itself back to the last district's pad
function sendHome(v) {
  const last = G.api.recoveryPlace(), pl = last?.zone === 'city' ? last : G.api.place('halden');
  if (v.owned) { const p = G.api.padAt(pl); v.pos.set(p.x, p.y + v.D.rest, p.z); v.q.setFromAxisAngle(UP, -Math.PI / 2); ui.toast(`Your ${v.D.name} is flying itself back to ${pl.name}`, 'info'); }
  else if (v.homeAt) { v.pos.copy(v.homeAt.pos); v.q.copy(v.homeAt.q); }
  v.vel.set(0, 0, 0); v.thr = 0; v.inner.rotation.set(0, 0, 0); v.group.visible = true; for (const f of v.flames) f.scale.setScalar(.001); sync(v); setBox(v);
}
export function hijack(c) {
  if (G.zone !== 'city' || (G.mode !== 'foot' && G.mode !== 'fly') || c.dead > 0) return;
  const got = takeCar(c), old = G.veh;
  if (old) { setCockpit(false); old.parked = true; G.veh = null; G.mode = 'foot'; G.sceneAdd(rig); sendHome(old); }
  // forget stolen cars left far behind
  for (const k of [...G.vehicles]) if (k.car && !k.kept && k.pos.distanceTo(got.pos) > 900) removeVehicle(k);
  const v = makeVehicle('skycar', 'city', got.pos, Math.atan2(-got.vel.x, -got.vel.z), false, { model: got.model, color: got.color }); v.taken = true;
  P.pos.copy(got.pos); enter(v); v.vel.copy(got.vel); v.thr = clamp(got.vel.length() / v.D.max, 0, 1); camS.q.copy(v.q);
  ui.toast(`Hijacked a ${v.D.name.toLowerCase()}`, 'good');
  if (seenByDominion(v.pos)) { report = null; addHeat(2); ui.toast('A Dominion patrol saw you take it', 'bad'); }
  else if (bystander(v.pos)) report = { t: 5 };
}
function reportTick(dt) { if (report && (report.t -= dt) <= 0) { report = null; if (G.zone === 'city' && P.alive) { ui.toast('A witness reported the theft', 'bad'); addHeat(1); } } }
function leave() {
  const v = G.veh; v.parked = true; v.vel.set(0, 0, 0); v.inner.rotation.set(0, 0, 0); sync(v); setBox(v); for (const f of v.flames) f.scale.setScalar(.001); if (v.lights) v.lights.visible = false; G.veh = null; G.mode = 'foot'; setCockpit(false); v.group.visible = true; G.sceneAdd(rig); rig.visible = true; rig.rotation.set(0, 0, 0); audio.engine(false); audio.sfx('dock');
  const yaw = new THREE.Euler().setFromQuaternion(v.q, 'YXZ').y; let ok = false; const R = v.D.r * .5 + 1.4;
  for (const k of [1, -1, 0, 2]) { const an = yaw + (k === 1 ? 0 : k === -1 ? Math.PI : k === 0 ? Math.PI / 2 : -Math.PI / 2), x = v.pos.x - Math.cos(an) * R, z = v.pos.z + Math.sin(an) * R, y = groundAt(x, v.pos.y + 1, z); if (Math.abs(y - (v.pos.y - v.D.rest)) < 1.2 && !solid(x, y + 1.3, z, .4, .8).some(k => !k.foot)) { P.body.p.set(x, y + .05, z); ok = true; break; } }
  if (!ok) P.body.p.set(v.pos.x, v.box.y1 + .1, v.pos.z); P.body.v.set(0, 0, 0); P.camYaw = yaw; P.camPitch = -.1; P.yaw = yaw + Math.PI; P.pos.copy(P.body.p).y += 1.1; const pl = G.api.placeAt(P.pos);
  if (pl && pl === deck.berth?.pl && v.owned && commissionedFighter(G, v.type)?.fighter.pilot) {
    if (recoverPilotSortie(G, v.type, deck.berth.id, v.hull / v.hullMax)) G.armada?.syncWings();
    else ui.toast('No eligible berth. This fighter remains assigned to its previous carrier.', 'info');
  }
  if (pl) G.api.arrive(pl);
}
function tryLand() {
  const v = G.veh, r = v.D.r * .32, h = [[0, 0], [r, r], [-r, r], [r, -r], [-r, -r]].map(o => groundAt(v.pos.x + o[0], v.pos.y + 1, v.pos.z + o[1])), g = h[0]; if (g < -870) return ui.toast('Nothing to land on down there', 'bad'); if (surfaceFor(G.zone)?.landable?.(v.pos.x,v.pos.z,g) === false) return ui.toast('Find a dry marked landing area.', 'bad'); if (h.some(y => Math.abs(y - g) > .7)) return ui.toast('Too uneven. Find a flat spot.', 'bad');
  const yaw = new THREE.Euler().setFromQuaternion(v.q, 'YXZ').y; path([v.pos.clone(), V3(v.pos.x, lerp(v.pos.y, g + v.D.rest, .5), v.pos.z), V3(v.pos.x, g + v.D.rest, v.pos.z)], clamp((v.pos.y - g) / 14, .7, 2.4), new THREE.Quaternion().setFromAxisAngle(UP, yaw), ()=>{leave();observeTravelPractice(G,'surface-land',P.alive&&v.D.space&&v.parked&&G.mode==='foot'&&!G.veh&&G.zone===v.zone);});
}
export const canDock = pl => dockDecision(pl, G).ok;
function dockAt(pl) { if (pl === deck.berth?.pl) { deck.board(G.veh); camS.q.premultiply(deck.qi); } const v = G.veh, p = pl.pads[0], m = pl.mouth, side = v.pos.z < m.z + 60; const pts = [v.pos.clone()]; if (side) pts.push(V3(m.x + Math.sign(v.pos.x - m.x || 1) * 130, m.y, m.z + 60)); pts.push(V3(m.x, m.y + 4, m.z + 170), V3(m.x, m.y, m.z), V3(p.x, p.y + v.D.rest + 2, p.z + 3), V3(p.x, p.y + v.D.rest, p.z)); audio.sfx('dock'); ui.toast(`${pl.name}: docking computer has you`, 'info'); path(pl.flightPath?.(v,pl,false)||pts, pl.flightPath?8:side ? 6 : 4.6, new THREE.Quaternion(), ()=>{leave();observeTravelPractice(G,'orbital-dock',P.alive&&pl!==deck.berth?.pl&&v.parked&&G.mode==='foot'&&!G.veh&&G.api.placeAt(P.pos)===pl);}); }
export function skipTo(pos, r, name, heading = pos, arrival, transferPlanet, liveArrival) {
  const v = G.veh; if (!v || !orbitFor(G.zone) || G.mode !== 'fly') return;
  if(transferPlanet){const access=G.api.planetEntry?.(transferPlanet,G.zone);if(!access?.ok){ui.toast(access?.why||'Destination no longer available','info');return;}}
  if (liveArrival) {
    const live = liveArrival();
    if (!live) { ui.toast('Destination no longer available', 'bad'); return; }
    pos = heading = live.p; arrival = live.arrival;
  }
  if (!transferPlanet && v.pos.distanceTo(pos) < r + 1500) { ui.toast('Too close to skip', 'bad'); return; }
  const dst = arrival?.clone() ?? V3().copy(v.pos).sub(pos).normalize().multiplyScalar(r + 750).add(pos);
  G.skip = { t: 0, dst, face: V3().copy(heading), name, transferPlanet, liveArrival, from: G.zone, craft: v }; audio.sfx('skip'); ui.radio('Navigation', `Skip drive spooling. Next stop, ${name}.`);
}
// What the cockpit glass needs beyond the HUD's own frame state: attitude, the rack, the hold, who is shooting, and the way in.
const READABLE = 1.25;   // width over height; a narrower screen cannot hold the three panes, so it keeps the HUD panels
export const cockpitGlass = () => cockpitOn && G.mode === 'fly' && cam.aspect >= READABLE;
function wayIn(v) {
  let best = null, d = 1e9; const orbit = !!orbitFor(G.zone);
  for (const pl of G.places) { if (pl.zone !== G.zone || !pl.pads?.length || pl.hidden) continue; if (orbit ? !pl.cap || !pl.cap.alive : false) continue; const p = orbit ? (pl === deck.berth?.pl ? deck.toWorld(a.copy(pl.mouth)) : pl.mouth) : pl.pads.reduce((m, q) => Math.hypot(q.x - v.pos.x, q.z - v.pos.z) < Math.hypot(m.x - v.pos.x, m.z - v.pos.z) ? q : m); if (!p) continue; const L = Math.hypot(p.x - v.pos.x, p.y - v.pos.y, p.z - v.pos.z); if (L < d) { d = L; best = { pl, rise: p.y - v.pos.y }; } }
  if (!best || d > (orbit ? 1400 : 420)) return null; const no = orbit && dockDecision(best.pl, G); return { name: best.pl.name, dist: d, rise: best.rise, ok: !no || no.ok, why: no?.why, verb: orbit ? 'Dock' : 'Land', fast: !orbit && d < 200 && v.vel.length() >= 60 };
}
export function updateCockpit(dt, s) {
  if (!cockpitOn || !G.veh || G.mode !== 'fly') return; const v = G.veh;
  dash.userData.instruments.update(dt, () => { b.copy(F).applyQuaternion(v.q); const way = G.waypoint?.zone === G.zone ? { label: G.waypoint.label, dist: G.waypoint.pos.distanceTo(v.pos) } : null;
    return instrumentModel(s, v, { heading: Math.atan2(-b.x, -b.z), pitch: Math.asin(clamp(b.y, -1, 1)), rack: v.D.missiles ? rack(v) : null, hold: Object.values(G.cargo || {}).reduce((n, q) => n + (q > 0 ? q : 0), 0), holdMax: v.owned ? holdSize() : 0, threats: G.ents.filter(e => e.alive && e.kind === 'ship' && e.zone === G.zone && (e.ai?.tgt === P || e.ai?.tgt === v) && hostile(e, P) && e.pos.distanceTo(v.pos) < 1800).length, dock: wayIn(v), way }); });
}
function setCockpit(on) { cockpitOn = on; if (on && G.veh) dash.userData.fit(G.veh.type); dash.visible = on; if (G.veh) G.veh.group.visible = !on; cam.near = on ? .08 : .3; cam.updateProjectionMatrix(); }
// ------------------------------------------------------------ flight
export function aimDir(out) { const k = inp.stick; return out.set(k.x * .2, -k.y * .16, -1).normalize().applyQuaternion(G.veh.q); }
export function leadPoint(t, out) { const v = G.veh; out.copy(t.pos); if (t.vel) out.addScaledVector(t.vel, leadTime(a.copy(t.pos).sub(v.pos), t.vel, (v.D.gun || GUN0).speed)); return out; }
function fly(dt) {
  // on touch the slider sets the throttle and it stays there; until the slider is used, steering eases the throttle to cruise
  const v = G.veh, D = v.D, space = !!orbitFor(G.zone), k = inp.stick, u = v.owned ? G.upgrades : { engine: 0, laser: 0, missile: 0 }, busy = !!G.skip;
  if (hit('vector') && D.space && !G.prologueActive && !busy) {
    v.vector = !v.vector;
    v.thr = 0;
    v.hand = 1;
    ui.toast(v.vector ? (inp.touch ? 'Vector: stick sideways, drag to yaw. Throttle center brakes.'
      : 'Vector: A and D strafe. S reverses. Space and C translate vertically.') : 'Cruise controls', 'info');
  }
  const vector = v.vector && D.space && !busy;
  const wheel=busy?0:inp.takeThrottleWheel?.('craft')||0;
  v.thr = clamp(v.thr + inp.y * dt * .8 + wheel, vector ? -VECTOR_REVERSE : 0, vector ? VECTOR_FORWARD : 1);
  if(wheel)v.hand=1;
  if (inp.touch && inp.y) v.hand = 1;
  if (inp.touch && inp.thr != null) { v.hand = 1; v.thr = vector ? vectorLever(inp.thr) : inp.thr; }
  else if (inp.touch && !v.hand && !inp.y && (inp.tx || inp.ty || v.cruise)) { v.cruise = 1; v.thr = damp(v.thr, .7, 1.5, dt); }
  const fitted = hasSystems(v);
  if (fitted) {
    for (const [key, id] of [['w1', 'eng'], ['w2', 'wpn'], ['w3', 'shd'], ['w4', 'balance'], ['face', 'face'], ['charge', 'flare']]) if (hit(key)) flightSystem(id);
  }
  const m = fitted ? ratings(flightPower()) : NEUTRAL;
  const boosting = down('boost') && v.boost > 0 && (v.bl || 0) <= 0 && !busy && !vector;
  if (boosting) {
    v.boost -= dt / own(v, 'boostTime', D.boostTime || 6.5);
    if (v.boost <= 0) v.bl = 2;
  } else {
    v.bl = (v.bl || 0) - dt; v.boost = Math.min(1, v.boost + dt / D.charge * m.charge);
  }
  if (boosting && v.thr < .5 && !v.hand) v.thr = .5;
  const alt = v.pos.y, thin = space ? 2 : 1 + 1.4 * smooth(900, 3200, alt), em = own(v, 'shipSpeed', 1 + .14 * u.engine) * thin * m.speed, target = (boosting ? D.boost : D.max * v.thr) * em;
  const ease = x => Math.sign(x) * Math.pow(Math.abs(x), 1.35), T = D.turn * 1.15 * (boosting ? .75 : 1), rollIn = D.space && !vector ? inp.x : 0;
  const touchVector = vector && inp.touch, yawIn = touchVector ? clamp(inp.lx / Math.max(.016, dt * 1.9), -1, 1)
    : clamp(ease(k.x) + (D.space ? 0 : inp.x), -1, 1);
  if (!busy) {
    v.wy = damp(v.wy || 0, -yawIn * T * .95, 7, dt); v.wx = damp(v.wx || 0, -ease(k.y) * T, 7, dt); v.wz = damp(v.wz || 0, -rollIn * 2.6, 6, dt);
    v.q.multiply(q1.setFromAxisAngle(UP, v.wy * dt)).multiply(q1.setFromAxisAngle(X, v.wx * dt)).multiply(q1.setFromAxisAngle(Z, v.wz * dt));
    a.copy(X).applyQuaternion(v.q); b.copy(F).applyQuaternion(v.q); if (!space && Math.abs(rollIn) < .1 && Math.abs(b.y) < .93) v.q.multiply(q1.setFromAxisAngle(Z, -a.y * dt * (D.space ? 1.5 : 4)));
    if (!D.space && Math.abs(b.y) > .75) v.q.multiply(q1.setFromAxisAngle(X, -Math.sign(b.y) * dt * T * 1.1)); v.q.normalize();
    if (hit('flip') && !v.flip && D.space) { v.flip = 1; v.fq = v.q.clone().multiply(q1.setFromAxisAngle(UP, Math.PI)); audio.sfx('pack'); }
    if (v.flip) { v.flip -= dt / .55; v.q.slerp(v.fq, 1 - Math.exp(-9 * dt)); if (v.flip <= 0) { v.flip = 0; } }
  }
  P.dodge = Math.max(0, (P.dodge || 0) - dt); v.rcd = Math.max(0, (v.rcd || 0) - dt);
  // barrel roll: double tap A or D, or the roll button (gamepad D-pad down, touch Roll), toward the stick or A/D
  const barrel = s => { v.roll = 1; v.rs = s; v.rcd = own(v, 'rollCooldown', D.roll || 1.6); P.dodge = .55; P.dodged = false; v.tap = 0; v.vel.addScaledVector(a.copy(X).applyQuaternion(v.q), s * 75); audio.sfx('pack'); };
  for (const [k, s] of [['left', -1], ['right', 1]]) if (hit(k)) { if (D.space && !busy && !vector && v.tap === s && G.time - v.tapT < .3 && v.rcd <= 0) barrel(s); else { v.tap = s; v.tapT = G.time; } }
  if (hit('roll') && D.space && !busy && v.rcd <= 0) barrel(Math.abs(inp.x) > .3 ? Math.sign(inp.x) : Math.abs(k.x) > .3 ? Math.sign(k.x) : 1);
  if (v.roll > 0) v.roll = Math.max(0, v.roll - dt / .55);
  // threading the needle: fast and close to something solid earns boost back
  if (D.space && !space && v.vel.length() > 70) { if ((v.sk = (v.sk || 0) - dt) <= 0) { v.sk = .12; let m = 99; for (const k of solid(v.pos.x, v.pos.y, v.pos.z, 22)) { if (k.foot) continue; m = Math.min(m, Math.hypot(Math.max(k.x0 - v.pos.x, 0, v.pos.x - k.x1), Math.max(k.y0 - v.pos.y, 0, v.pos.y - k.y1), Math.max(k.z0 - v.pos.z, 0, v.pos.z - k.z1))); } v.skim = m < 20; } if (v.skim) { v.boost = Math.min(1, v.boost + dt * .3); P.skimT = (P.skimT || 0) + dt; if (P.skimT > .8 && !G.flags.skim) { G.flags.skim = 1; ui.toast('Close flying refills your boost', 'good'); } } } else v.skim = false;
  const lift = ((down('jump') ? 1 : 0) - (down('down') ? 1 : 0)) * (space ? 40 : 26);
  a.copy(F).applyQuaternion(v.q).multiplyScalar(busy ? v.vel.length() : target);
  a.addScaledVector(space ? b.copy(UP).applyQuaternion(v.q) : UP, lift);
  if (vector) a.addScaledVector(b.copy(X).applyQuaternion(v.q), (touchVector ? inp.tx : inp.x) * D.max * em * .34);
  v.vel.lerp(a, 1 - Math.exp(-D.accel * m.accel * (v.flip ? .3 : 1) * dt)); v.pos.addScaledVector(v.vel, dt);
  const h = pushOut(v.pos, D.r * .55) || deck.pushOut(v.pos, D.r * .55) || (space && G.armada?.pushOut(v.pos, D.r * .55));
  if (h) { const into = -v.vel.dot(h.n); if (into > 0) { v.vel.addScaledVector(h.n, into * 1.15); v.vel.multiplyScalar(1 - Math.min(.3, into * .012)); if (into > 14) { const dm = Math.min(42, (into - 12) * .42) * D.ram; if (!(G.time - (P.lastBump ?? -9) < .8)) { P.lastBump = G.time; P.hit(dm, null, a.copy(h.n)); } sparks(b.copy(v.pos).addScaledVector(h.n, -D.r * .5), 16, 0xffc070, 24, .5, .5, 9); audio.sfx('hit'); v.thr = Math.min(v.thr, .4); } }
    // slide the nose along the wall so a scrape never pins the ship
    b.copy(F).applyQuaternion(v.q); const nd = b.dot(h.n); if (nd < 0) { b.addScaledVector(h.n, -nd * 1.12); if (b.lengthSq() < .05) b.copy(UP).addScaledVector(h.n, .3); b.normalize(); c.copy(F).applyQuaternion(v.q); v.q.premultiply(q1.setFromUnitVectors(c, b).slerp(QI, Math.exp(-3.2 * dt))); } }
  if (!P.alive) return;
  if (!space) { if (!D.space && v.pos.y > 1400) { v.pos.y = 1400; if (!v.warn) { v.warn = 1; ui.toast('This thing does not go any higher', 'info'); } } if (v.pos.y < -885) v.pos.y = -885, v.vel.y = Math.abs(v.vel.y) * .4; const planet = surfaceFor(G.zone); if (D.space && planet && v.pos.y > planet.top) return G.api.ascend(planet); }
  else { const planet = descentTarget(G.zone, v.pos); if (planet) return G.api.descend(planet); }
  // low and fast through a street knocks people over
  if (!space && G.zone === 'city' && v.vel.length() > 7) eachPerson(q => { if (Math.hypot(q.x - v.pos.x, q.z - v.pos.z) < D.r * .4 + .5 && v.pos.y > q.y - .5 && v.pos.y - (D.rest || 1) < q.y + 1.8) q.hit(v.vel.length() * 3, P); });
  // traffic knocks
  const car = !space && G.zone === 'city' && carAt(v.pos, D.r * .5);
  if (car) { a.copy(v.pos).sub(car.p).normalize(); const rel = v.vel.length(); car.dead = 18; explode(b.copy(car.p), .8, true); v.vel.addScaledVector(a, 18 + rel * .15).multiplyScalar(.7); v.thr = Math.min(v.thr, .45); P.hit(Math.min(22, 6 + rel * .07), null, b.copy(a)); audio.sfx('hit'); if (!P.alive) return; }
  v.bank = damp(v.bank, clamp(-yawIn * .75 * (D.space && space ? .8 : 1), -1, 1), 5, dt); v.inner.rotation.set(v.wx * .06, 0, v.bank - (v.roll > 0 ? v.rs * 6.2832 * (1 - v.roll * v.roll * (3 - 2 * v.roll)) : 0)); sync(v);
  if (v.lights) v.lights.visible = !cockpitOn;
  const sp = v.vel.length(), fl = clamp(sp / (D.max * em), .12, 1.2) * (boosting ? 1.9 : 1); for (const f of v.flames) { const r = f.userData.r; f.scale.set(r * .8, r * .8, r * (2 + fl * 5) * rand(.85, 1.15)); }
  audio.engine(true, clamp(sp / D.boost, .08, 1), v.type === 'wasp' ? 'bike' : v.type === 'skycar' ? 'car' : 'ship');
  if (P.since > 9 && v.hull < v.hullMax * (D.patch || .5)) v.hull = Math.min(v.hullMax * (D.patch || .5), v.hull + D.mend * dt); // field patch, up to half
  if (P.since > D.delay) v.shield = Math.min(v.shieldMax, v.shield + v.shieldMax * own(v, 'shipRegen', D.regen || .11) * m.regen * dt);
  // guns
  v.cd -= dt; v.mr += dt; if (v.mr > D.reload && v.missiles < rack(v)) { v.missiles++; v.mr = 0; } v.heat = Math.max(0, v.heat - dt * D.cool * m.cool); if (v.over && v.heat < .35) v.over = false;
  if (down('fire') && D.guns.length && v.cd <= 0 && !v.over && !busy) {
    const g = D.gun || GUN0; v.cd = g.cd; v.heat += own(v, 'shipHeat', g.heat * D.heatMul); if (v.heat >= 1) { v.over = true; audio.sfx('empty'); } const n = g.n; aimDir(d); const t = G.target; if (t?.alive && hostile(t, P)) { leadPoint(t, c).sub(v.pos).normalize(); if (c.dot(d) > .988) d.copy(c); }
    for (let i = 0; i < n; i++) { const gp = D.guns[v.gi++ % D.guns.length]; a.set(...gp).applyQuaternion(v.q).add(v.pos); b.copy(v.pos).addScaledVector(d, 700).sub(a).normalize(); if (g.spread) { b.x += rand(-g.spread, g.spread); b.y += rand(-g.spread, g.spread); b.z += rand(-g.spread, g.spread); b.normalize(); } bolt(a, b, g.speed, { dmg: own(v, 'shipLaserDmg', 11 * (1 + .3 * u.laser) * g.dmg * D.power), own: P, fac: 'player', col: g.col || COL.player, w: g.w, len: g.len, life: g.life }); } audio.sfx('laser', { vol: .55, pitch: g.pitch });
  }
  const t = G.target; if (t?.alive && D.missiles && t.pos.distanceTo(v.pos) < (D.lockRange || 2200)) { a.copy(t.pos).sub(v.pos).normalize(); b.copy(F).applyQuaternion(v.q); G.lock = a.dot(b) > D.cone ? Math.min(1, (G.lock || 0) + dt / own(v, 'lockTime', D.lock || 1.3)) : Math.max(0, (G.lock || 0) - dt); if (G.lock >= 1 && !G.lkd) { G.lkd = true; audio.sfx('lock'); } if (G.lock < .8) G.lkd = false; } else G.lock = 0;
  if ((hit('missile') || hit('aim')) && D.missiles && !busy) { if (v.missiles <= 0) audio.sfx('empty'); else { v.missiles--; v.mr = 0; aimDir(d); a.copy(v.pos).addScaledVector(b.copy(UP).applyQuaternion(v.q), -1.5); bolt(a, d, 160 + sp, { dmg: own(v, 'missileDmg', 95 * (1 + .2 * u.missile) * D.warhead), own: P, fac: 'player', col: 0xffd9a0, w: .5, len: 3, life: 7, home: G.lock >= 1 ? t : null, turn: 3.4, boom: 22, trail: 0xff8a3a }); audio.sfx('missile'); G.lock = 0; } }
  if (hit('target')) cycleTarget(); if (hit('view')) setCockpit(!cockpitOn); if (hit('skip')) { if (space) G.api.openMap(); else ui.toast('The skip drive only works in orbit. Climb.', 'info'); }
}
const pickTarget = createCycler();
export function cycleTarget() { aimDir(d); const found = []; for (const e of G.ents) { if (!e.alive || G.prologueActive && !e.prologue || e.inv || e.kind === 'troop' || e.faction === 'player') continue; a.copy(e.pos).sub(G.veh.pos); const L = a.length(); if (L > (e.kind === 'sub' ? 3000 : 5000) * G.veh.D.sensor) continue; found.push({ e, s: a.divideScalar(L).dot(d) * 2 - L / 5000 + (hostile(e, P) ? .8 : 0) - (e.type === 'turret' ? .15 : 0) }); } const best = pickTarget(found, G.target, d, G.time); if (best) { G.target = best; G.lock = 0; audio.sfx('ui'); } }
function skipTick(dt) {
  const s = G.skip, v = G.veh; if (!s) return;
  if (s.liveArrival) {
    const live = s.from === G.zone && s.craft === v && s.liveArrival();
    if (!live) { G.skip = null; ui.fade(false, .4); ui.toast('Destination no longer available', 'bad'); return; }
    // Follow the exact moving berth until the one ordinary Skip jump.
    // After emergence only the look direction follows, never the craft's
    // position: the player flies and docks normally.
    if (!s.done) s.dst.copy(live.arrival);
    s.face.copy(live.p);
  }
  s.t += s.t < 3.6 ? dt * (1.4 / own(v, 'skipCharge', v.D.spool)) : dt;
  // the drive noses at where it is going: for another world, the planet as it hangs in this sky
  if (s.t >= 3.6) a.copy(s.face); else if (s.transferPlanet?.celestial && s.from === G.zone) apparentPoint(G.zone, s.transferPlanet.celestial.position, v.pos, a); else a.copy(s.dst);
  a.sub(v.pos).normalize(); q1.setFromRotationMatrix(new THREE.Matrix4().lookAt(b.set(0, 0, 0), a, UP)); v.q.slerp(q1, 1 - Math.exp(-3.5 * dt));
  if (s.t > 1.4 && s.t < 3.6) { s.on = Math.min(1, (s.t - 1.4) / .35); } if (s.t >= 3.6 && !s.done) { s.done = true; if (s.transferPlanet && (s.from !== G.zone || s.craft !== v || !G.api.arriveOrbit?.(v, s.transferPlanet))) { G.skip = null; ui.fade(false, .4); return; } v.pos.copy(s.dst); if (s.transferPlanet || s.liveArrival) v.q.setFromRotationMatrix(new THREE.Matrix4().lookAt(b.set(0, 0, 0), a.copy(s.face).sub(v.pos).normalize(), UP)); v.vel.copy(F).applyQuaternion(v.q).multiplyScalar(v.D.exit); v.thr = .5; if (v.D.surge) v.shield = Math.min(v.shieldMax, v.shield + v.shieldMax * v.D.surge); if (v.D.vent) { v.heat = 0; v.over = false; v.boost = 1; v.bl = 0; } ui.fade(false, .4); shake.v = .8; audio.sfx('bigexplode', { vol: .3, pitch: 2 }); G.api.skipped?.(); } if (s.t > 3.6) s.on = Math.max(0, 1 - (s.t - 3.6) / .5); if (s.t > 4.4) G.skip = null;
}
// ------------------------------------------------------------ on foot
function foot(dt) {
  const B = P.body, u = G.upgrades; P.camYaw -= inp.lx * (P.aim > .5 ? .6 : 1); P.camPitch = clamp(P.camPitch - inp.ly * (P.aim > .5 ? .6 : 1), -1.25, 1.15);
  const available=availableGroundWeapons();
  if (!available.includes(P.weapon)) P.weapon = 0;
  const bladed = P.weapon === BLADE_SLOT;
  P.shootT -= dt; const aiming = !bladed && (down('aim') || P.shootT > 0); P.aim = damp(P.aim, aiming ? 1 : 0, 14, dt);
  const sy = Math.sin(P.camYaw), cy = Math.cos(P.camYaw); a.set(-sy * inp.y + cy * inp.x, 0, -cy * inp.y - sy * inp.x); const m = Math.min(1, a.length()); if (m > .01) a.normalize();
  const run = down('boost') && !down('aim'), sp = m * (down('aim') ? 2.6 : (run ? 8.6 : 5) * hushFootPace()) * (swinging() ? .45 : 1), ac = B.ground ? 13 : 4; B.v.x = damp(B.v.x, a.x * sp, ac, dt); B.v.z = damp(B.v.z, a.z * sp, ac, dt);
  updateMelee(dt, B, bladed);
  P.dodge = Math.max(0, (P.dodge || 0) - dt); P.dcd = Math.max(0, (P.dcd || 0) - dt);
  if (hit('down') && P.dcd <= 0) { P.dcd = stat('dashCooldown', 1.1); P.dodge = .32; P.dodged = false; if (!G.prologueActive) emit('dash'); if (m < .01) a.set(-sy, 0, -cy); P.dv = [a.x, a.z]; audio.sfx('pack', { vol: .6 }); for (let i = 0; i < 6; i++) particle(B.p.x, B.p.y + .3 + i * .22, B.p.z, -a.x * 4, rand(-.5, 1), -a.z * 4, 0x7fdcff, .4, .3); }
  if (P.dodge > 0 && P.dv) { B.v.x = P.dv[0] * 19; B.v.z = P.dv[1] * 19; }
  P.coyote = B.ground ? .12 : P.coyote - dt; const jumped = hit('jump'); if (jumped) P.buf = .14; else P.buf -= dt;
  if (P.buf > 0 && P.coyote > 0) { B.v.y = 8; P.buf = P.coyote = 0; B.ground = false; P.jt = 0; audio.sfx('jump'); } P.jt = (P.jt || 0) + dt;
  tryLeap(B, jumped, a.x, a.z, m > .1); if (P.dodge > 0) P.leap = null; if (P.leap) { B.v.x = P.leap.x; B.v.z = P.leap.z; }
  // the pack caps climb speed, so it waits until a leap tops out
  const packing = down('jump') && !B.ground && P.jt > .22 && P.pack > 0 && !P.dry && !(P.leap && B.v.y > 0);
  if (packing) { P.pack -= dt / stat('packTime', 1.9 + .8 * u.pack); if (P.pack <= 0) P.dry = true; B.v.y = Math.min(stat('packClimb', 9 + u.pack), B.v.y + 46 * dt); if (m > .1) { B.v.x += a.x * 12 * dt; B.v.z += a.z * 12 * dt; } if (!(P.pt > 0)) { audio.sfx('pack', { vol: .5 }); P.pt = .16; } P.pt -= dt; for (const s of [-.14, .14]) particle(B.p.x + Math.cos(P.yaw) * s - Math.sin(P.yaw) * .28, B.p.y + 1.05, B.p.z - Math.sin(P.yaw) * s - Math.cos(P.yaw) * .28, rand(-1, 1), -8, rand(-1, 1), 0x7fdcff, .35, .3); }
  if (B.ground) { P.pack = Math.min(1, P.pack + dt * .7); if (P.pack > .15) P.dry = false; }
  B.v.y -= 22 * dt; B.v.y = Math.max(hushFallFloor(), B.v.y); B.land = 0; const was = B.ground; moveBody(B, dt); if (B.ground || B.wall) P.leap = null;
  if (!was && B.ground) { audio.sfx('land', { vol: clamp(B.land / 18, .2, 1) }); if (B.land > 21) P.hit((B.land - 19) * 3.2); if (!P.alive) return; }
  const v = Math.hypot(B.v.x, B.v.z); if (B.ground && v > 1) { bump('walked', v * dt); P.step += v * dt; if (P.step > (run ? 2.3 : 1.55)) { P.step = 0; audio.sfx('step', { vol: run ? .5 : .3 }); } }
  P.pos.copy(B.p).y += 1.1; P.vel.copy(B.v); P.r = .5;
  updatePowers();
  const turn = meleeYaw() ?? (P.castT > 0 ? P.camYaw + Math.PI : null), face = turn ?? (aiming ? P.camYaw + Math.PI : v > .4 ? Math.atan2(B.v.x, B.v.z) : P.yaw); P.yaw += angDelta(P.yaw, face) * Math.min(1, dt * (aiming || turn != null ? 18 : 11));
  rig.position.copy(B.p); rig.rotation.y = P.yaw; const j = rig.userData.j; if (j?.gun) j.gun.visible = !bladed && P.aim > .15; syncGroundWeaponAppearance(rig,G.prologueActive||bladed?null:groundWeapon(),G.quality); animatePerson(rig, { speed: v, air: !B.ground, aim: bladed ? 0 : P.aim, pitch: P.camPitch, blade: bladed ? 1 : 0, swing: swingPose(), block: P.block, cast: P.castT > 0 ? 1 : 0 }, dt);
  P.since > 5 && (P.hp = Math.min(P.maxHp, P.hp + stat('hpRegen', 14) * dt));
  P.cd -= dt; P.energy = Math.max(0, P.energy - dt * stat('heatCool', .42)); if (P.hot && P.energy < .3) P.hot = false; if (P.charges < stat('pulseCharges', 3)) { P.chargeT += dt; if (P.chargeT > stat('pulseRecharge', 14)) { P.charges++; P.chargeT = 0; } }
  { let w = P.weapon; if (hit('missile')) w=cycleGroundWeapon(w,available,memoryKit(G)); /* Q / touch Swap; Digit5 remains quick item. */ for (let i=0;i<4;i++) if(hit('w'+(i+1))){if(available.includes(i))w=i;else ui.toast('You have nothing in that slot yet','info');} if(w!==P.weapon){P.weapon=w;P.cd=Math.max(P.cd,.25);audio.sfx('empty',{vol:.35,pitch:1.6});ui.toast(groundWeapon(w).name,'info');syncGroundWeaponAppearance(rig,G.prologueActive||w===BLADE_SLOT?null:groundWeapon(w),G.quality);} }
  const shot = P.weapon !== BLADE_SLOT && down('fire'); if (shot) P.shootT = .9;
  if (shot && P.cd <= 0 && P.aim > .4) {
    if (P.hot) { P.cd = .25; audio.sfx('empty'); } else {
      const W = groundWeapon(), spread = stat('gunSpread', W.spread); P.cd = W.cd; P.energy += W.heat / stat('heatCap', 1); if (P.energy >= 1) { if (!P.hot && !G.prologueActive) emit('overheat', { weapon: P.weapon }); P.hot = true; } cam.getWorldDirection(d); const o = c.copy(cam.position), max = 140; let L = Math.min(max, raycast(o, d, max));
      for (const e of G.ents) { if (!e.alive || !(hostile(e, P) || e.faction !== 'kindling')) continue; a.copy(e.pos).sub(o); const t = a.dot(d); if (t < 1.5 || t > L) continue; const off = a.addScaledVector(d, -t).length(); if (off < e.r + t * .02) { L = t; d.copy(e.pos).sub(o).normalize(); break; } }
      const who = personOnRay(o, d, L, 0, camS.d + .7); if (who) L = who.t;
      b.copy(o).addScaledVector(d, L); a.set(B.p.x, B.p.y + 1.42, B.p.z); const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); a.x += fx * .7 - fz * .2; a.z += fz * .7 + fx * .2; b.sub(a).normalize(); for (let i = 0; i < W.n; i++) { c.copy(b); if (spread) { c.x += rand(-spread, spread); c.y += rand(-spread, spread); c.z += rand(-spread, spread); c.normalize(); } bolt(a, c, W.speed, { dmg: stat(W.statKey, W.dmg * (1 + .35 * u.blaster)), own: P, fac: 'player', col: COL.player, w: W.w, len: W.len, life: W.life }); } particle(a.x, a.y, a.z, 0, 0, 0, 0x9fffe8, .7, .07); audio.sfx('blaster', { vol: .7, pitch: W.pitch }); P.camPitch += W.kick; scare(P.pos);
    }
  }
  if (hit('charge')) { if (P.charges > 0) { P.charges--; cam.getWorldDirection(d); d.y += .22; a.set(B.p.x, B.p.y + 1.6, B.p.z); bolt(a, d.normalize(), 22, { dmg: 90, own: P, fac: 'player', col: 0xffa53d, w: .16, len: .16, life: 1.5, grav: 16, boom: 6 }); audio.sfx('jump'); scare(P.pos); P.shootT = .5; } else audio.sfx('empty'); }
  P.orbitalFootDeck = orbitFor(G.zone) ? orbitalFootDeck(G.zone, G.api.placeAt(B.p), P.orbitalFootDeck) : null;
  if (B.p.y < (G.zone === 'city' ? (G.api.placeAt(B.p)?.floor ? -903 : -860) : (P.orbitalFootDeck?.y ?? G.api.recoveryPlace()?.y ?? 0) - 45)) { ui.fade(true, .1); ui.toast('A catch-drone fished you out. It judged you.', 'info'); G.api.unstick(); ui.fade(false, .8); }
}
// ------------------------------------------------------------ camera
export function camera(dt) {
  let fov = 62, sh = calm ? 0 : shake.v * shake.v;
  if (G.mode === 'foot') {
    const cp = Math.cos(P.camPitch); d.set(-Math.sin(P.camYaw) * cp, Math.sin(P.camPitch), -Math.cos(P.camYaw) * cp); const dist = lerp(3.7, 1.75, P.aim); camS.side = lerp(.5, .62, P.aim);
    a.copy(P.body.p); camS.y = Math.abs((camS.y ?? a.y) - a.y) > 2 ? a.y : damp(camS.y ?? a.y, a.y, 22, dt); a.y = camS.y + 1.62; b.set(Math.cos(P.camYaw), 0, -Math.sin(P.camYaw)); const s = Math.min(camS.side, raycast(a, b, camS.side + .25) - .25); a.addScaledVector(b, Math.max(0, s)); b.copy(d).negate(); const L = Math.min(dist, raycast(a, b, dist + .3) - .28); camS.d = L < camS.d ? Math.max(.25, L) : damp(camS.d, L, 7, dt);
    cam.position.copy(a).addScaledVector(b, camS.d); a.copy(cam.position).add(d); cam.up.set(0, 1, 0); cam.lookAt(a); fov = lerp(64, 48, P.aim) + clamp(P.vel.length() - 6, 0, 3); rig.visible = camS.d > .75 && P.alive !== null; sh *= .12; const [n, f] = deck.aboard ? [.2, 130000] : [.12, 9000]; if (cam.near !== n || cam.far !== f) { cam.near = n; cam.far = f; cam.updateProjectionMatrix(); }
  } else if (G.veh) {
    const v = G.veh, D = v.D; camS.q.slerp(v.q, 1 - Math.exp(-(cockpitOn ? 30 : 6.5) * dt)); if (G.mode === 'auto') camS.q.slerp(v.q, 1 - Math.exp(-3 * dt));
    if (cockpitOn) { cam.position.set(0, D.seatY + .75, -.6).applyQuaternion(v.q).add(v.pos); cam.quaternion.copy(v.q).multiply(q1.setFromAxisAngle(Z, v.bank * .35)); }
    else { const pull = 1 + clamp(v.vel.length() / (D.boost * 2), 0, 1) * .22; a.set(0, D.cam * .27, D.cam * pull).applyQuaternion(camS.q); const L = a.length(); a.divideScalar(L); const r = Math.min(L, raycast(v.pos, a, L + 1) - .8); camS.d = r < camS.d ? Math.max(3, r) : damp(camS.d, r, 4, dt); cam.position.copy(v.pos).addScaledVector(a, camS.d); cam.quaternion.copy(camS.q).multiply(q1.setFromAxisAngle(X, -.07)); }
    fov = 64 + clamp(v.vel.length() / D.boost, 0, 1.6) * 12 + (G.skip?.on || 0) * 30; sh *= .7; const n = cockpitOn ? .08 : 1; if (cam.near !== n || cam.far !== 130000) { cam.near = n; cam.far = 130000; cam.updateProjectionMatrix(); }
  }
  if (sh > .001) { cam.position.x += rand(-sh, sh); cam.position.y += rand(-sh, sh); } camS.fov = damp(camS.fov, fov, 5, dt); if (Math.abs(cam.fov - camS.fov) > .05) { cam.fov = camS.fov; cam.updateProjectionMatrix(); }
  const v = G.veh, sp = v ? v.vel.length() : 0, k = G.skip?.on || 0; updateStreaks(sp, Math.max(k, G.mode === 'fly' ? clamp((sp - 130) / 260, 0, .4) : 0), k > .02, dt);
}
// ------------------------------------------------------------ interaction choice
export function interaction() {
  if (G.mode === 'drive') return G.veh ? { t: 'Get out', f: exitRover } : null;
  if (G.mode === 'fly') {
    const v = G.veh; if (G.skip) return null; for (const h of G.handles) if (!h.footOnly && h.zone === G.zone && surfaceFor(G.zone)?.flightHandles !== false && h.pos.distanceTo(v.pos) < Math.max(h.r || 0, 45)) return { t: h.label, f: h.f };
    if (G.zone === 'city') { const car = carNear(v.pos, 26); if (car && carVel(car, a).sub(v.vel).length() < 45) return { t: `Hijack the ${carSpec(carModel(car)).name.toLowerCase()}`, f: () => hijack(car) }; }
    if (orbitFor(G.zone)) { for (const pl of G.places) if (pl.cap && pl.zone === G.zone && v.pos.distanceTo(pl === deck.berth?.pl ? deck.toWorld(a.copy(pl.mouth)) : pl.mouth) < 1000) { const decision = dockDecision(pl, G); return decision.ok ? { t: `Dock at ${pl.name}`, f: () => dockAt(pl) } : pl.cap.alive && !pl.cap.dying ? { t: decision.why, no: 1 } : null; } return null; }
    const g = groundAt(v.pos.x, v.pos.y + 1, v.pos.z); if (g > -870 && v.pos.y - g < 55 && v.vel.length() < 60) return { t: v.D.space ? 'Land' : 'Set down', f: tryLand }; return null;
  }
  if (G.mode !== 'foot') return null; let best = null, bs = 1e9; const p = P.pos, fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw), consider = (pos, r, w, o) => { const dx = pos.x - p.x, dz = pos.z - p.z, D = Math.hypot(dx, dz); if (D > r || Math.abs(pos.y - P.body.p.y) > 3.2) return false; const s = D - (dx * fx + dz * fz) / (D + .1) * 1.4 + w; if (s < bs) { bs = s; best = o; } return true; };
  for (const h of G.handles) if (h.zone === G.zone && (h.kind!=='wayfarer'||typeof h.canUse!=='function'||h.canUse())) consider(h.pos, h.r || 3, h.first ? -6 : -4, // a campaign step at somebody who also has local business comes first
    { t: h.label, f: h.f, kind: h.kind });
  // a named story character within reach beats any crowd person, however close the bystander is
  let named = false; for (const id in G.npcs) { const n = G.npcs[id]; if (n.zone === G.zone && !n.hidden) named = consider(n.pos, 3.4, -1.5, { t: `Talk to ${n.name || id[0].toUpperCase() + id.slice(1)}`, f: () => { n.talk = 5; unlock(id); G.api.talk(id); } }) || named; }
  if (G.zone === 'city') { const car = carNear(p, 9); if (car) consider(car.p, 9, -.5, { t: `Hijack the ${carSpec(carModel(car)).name.toLowerCase()}`, f: () => hijack(car) }); }
  const liftEntrance = G.handles.some(h => h.noBoard && h.zone === G.zone && Math.abs(h.pos.y - P.body.p.y) <= 3.2 && Math.hypot(h.pos.x - p.x, h.pos.z - p.z) <= h.r);
  if (!liftEntrance) for (const v of G.vehicles) if (v.zone === G.zone && v.parked && !v.gated) consider(v.pos, v.D.r * .6 + 2.6, -.5, { t: v.owned || v.kept ? `Board ${v.kept ? 'your' : 'the'} ${v.D.name}` : `Take the ${v.D.name}`, f: () => enter(v) });
  const pl = G.crowdPlace?.(); if (pl && G.zone === pl.zone && !named) for (const q of pl.people) if (!q.down && !q.in && !q.developmentStation) {
    const witness=G.witness?.q===q,o={t:witness?`Stop ${q.name}, who saw you`:`Talk to ${q.name}`,f:()=>{if(q.developmentStation)return;q.talk=6;if(q.crewTalk){document.exitPointerLock?.();q.crewTalk();}else G.api.talkCrowd(q);}};
    consider(q,witness?3:2.1,witness?-3:.8,o);
    // Only candidates actually winning selection need a retained identity.
    if(best===o)Object.assign(o,{crowdRecipient:q,crowdPlace:pl,crowdName:q.name,crowdWitness:witness});
  }
  return best;
}
let lastVisualQuality=null,lastVisualZone=null;
// At the next real gameplay frame after a graphics setting or zone change,
// swap only existing aircraft artwork. New spawn factories already use q.
// Ground types supply their own bounded in-place chassis swap; no wheels,
// rider, parking, physics or persistent data are recreated.
export function refreshVehicleVisualQuality() {
  const q=vehicleVisualQuality();let changed=0;
  for(const v of G.vehicles)if(v.zone===G.zone&&(v.ground?v.setVisualQuality?.(q):updateVehicleVisual(v.inner,v.type,v.visualLook,v.car,q)))changed++;
  return changed;
}
// The prior frame's visible crowd prompt is the action the player pressed.
// Civilians move after prompt selection each frame. Never substitute a new
// resident under that label or talk to someone no longer eligible. A stale
// prompt consumes only this press; fresh selection is displayed normally.
export function displayedInteraction(shown,fresh){
 const q=shown?.crowdRecipient;if(!q)return fresh;
 const pl=G.crowdPlace?.(),witness=G.witness?.q===q;
 if(!P.alive||G.mode!=='foot'||pl!==shown.crowdPlace||pl?.zone!==G.zone||
    !pl.people.includes(q)||q.place!==pl.id||q.name!==shown.crowdName||
    q.down||q.in||q.developmentStation||witness!==shown.crowdWitness||
    Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>(witness?3:2.1)||Math.abs(q.y-P.body.p.y)>3.2)return null;
 return shown;
}
export function updatePlayer(dt) {
  const q=vehicleVisualQuality();if(q!==lastVisualQuality||G.zone!==lastVisualZone){lastVisualQuality=q;lastVisualZone=G.zone;refreshVehicleVisualQuality();}
  P.since += dt; growth(dt); reportTick(dt); if (G.mode === 'fly' && G.veh) bump('flown', G.veh.vel.length() * dt); tickPowers(dt); if (!P.alive || G.mode !== 'foot') { stowBlade(dt); P.leap = null; } if (!P.alive) { if (G.mode === 'foot') animatePerson(rig, { speed: 0, dead: Math.min(1, P.deadT += dt * 1.5) }, dt); return; }
  if (G.mode === 'auto') { const s = auto, v = G.veh; s.t += dt; const u = clamp(s.t / s.T, 0, 1), e = u * u * (3 - 2 * u); s.cv.getPoint(e, v.pos); v.q.copy(s.q0).slerp(s.q, smooth(0, .75, e)); v.bank = damp(v.bank, 0, 4, dt); v.inner.rotation.set(0, 0, v.bank); sync(v); for (const f of v.flames) f.scale.set(f.userData.r * .6, f.userData.r * .6, f.userData.r * 2.4 * rand(.8, 1.1)); P.pos.copy(v.pos); P.vel.set(0, 0, 0); if (u >= 1) { auto = null; s.done(); } }
  else if (G.mode === 'fly') { skipTick(dt); fly(dt); if (G.veh) { P.pos.copy(G.veh.pos); P.vel.copy(G.veh.vel); P.r = G.veh.D.r * .55; if (rig.parent === G.veh.inner) animatePerson(rig, G.veh.type === 'wasp' ? { ride: true, speed: 0 } : { sit: true, speed: 0 }, dt); } }
  else if (G.mode === 'drive') { driveRover(dt); if (G.veh) { P.pos.copy(G.veh.pos); P.vel.copy(G.veh.vel); P.r = G.veh.D.r * .55; if (rig.parent === G.veh.group) animatePerson(rig, { sit: true, speed: 0 }, dt); } }
  else foot(dt);
  surfaceFor(G.zone)?.fence?.(G.veh ? G.veh.pos : P.body.p);
}
// The captain is physically seated on the moving deck. Keep the normal
// player rig under the scene root so deck.world handles its world transform.
const seatHip = V3();
export function seatCapitalPlayer(pose, dt = 0) {
  if (!pose || !rig) return false;
  if (rig.parent !== G.sceneRoot) G.sceneAdd(rig);
  P.body.p.copy(pose.approach); P.body.v.set(0, 0, 0); P.vel.set(0, 0, 0);
  P.pos.copy(pose.eye); P.yaw = pose.yaw; P.camYaw = pose.yaw + Math.PI;
  rig.rotation.set(0, pose.yaw, 0); rig.visible = true;
  const j = rig.userData.j;
  if (j?.gun) j.gun.visible = false;
  if (j?.blade) j.blade.visible = false;
  // Finish the pose before fitting the animated, scaled figure to the cushion.
  if (rig.userData.a) rig.userData.a.sit = 1;
  animatePerson(rig, { sit: true, speed: 0 }, dt);
  const root = j?.hips?.parent;
  if (root) {
    // The authored hips joint is directly under the scaled character root.
    // Compute the local offset without traversing the scene or allocating.
    seatHip.copy(j.hips.position).multiply(root.scale).applyQuaternion(root.quaternion)
      .add(root.position).multiply(rig.scale).applyQuaternion(rig.quaternion);
    rig.position.copy(pose.seat).sub(seatHip);
  } else rig.position.copy(pose.seat).setY(pose.seat.y - .53);
  return true;
}
export function releaseCapitalPlayer(pose) {
  if (!rig) return;
  if (rig.userData.a) rig.userData.a.sit = 0;
  animatePerson(rig, { speed: 0 }, .1);
  if (pose) {
    placePlayer(pose.approach.x, pose.approach.y, pose.approach.z, pose.yaw);
    if(deck.berth&&deck.aboard){P.orbitalFootDeck=deck.berth.pl;P.body.ground=true;}
    rig.position.copy(P.body.p);
  }
  rig.visible = true;
}
export function placePlayer(x, y, z, yaw) { P.leap = null; P.orbitalFootDeck = null; P.body.p.set(x, y + .05, z); P.body.v.set(0, 0, 0); P.yaw = yaw; P.camYaw = yaw + Math.PI; P.camPitch = -.08; P.pos.set(x, y + 1.1, z); camS.y = y; if (rig.parent !== G.sceneRoot) G.sceneAdd(rig); rig.rotation.set(0, yaw, 0); rig.position.copy(P.body.p); rig.visible = true; deck.notePlacement(); }
export function hardFoot() { report = null; P.orbitalFootDeck = null; auto = null; G.skip = null; if (G.veh) { const v = G.veh; v.parked = true; v.group.visible = true; if (v.ground) { v.vel.set(0, 0, 0); v.thr = 0; sync(v); setBox(v); } for (const f of v.flames) f.scale.setScalar(.001); } G.veh = null; G.mode = 'foot'; setCockpit(false); audio.engine(false); }
export { sync, setBox };
