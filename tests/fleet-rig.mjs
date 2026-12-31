// A real capital berth, helm and fleet with nobody drawing it: shared by the fleet tests.
import { imp } from './node-dom.mjs';
export const { G, V3, THREE } = await imp('core.js');
export const { buildSpace, caps, CAPS } = await imp('space.js');
export const C = await imp('capital-command.js'), S = await imp('capital-state.js'), combat = await imp('combat.js'), tactics = await imp('fleet-tactics.js'), theatres = await imp('fleet-theatres.js');
export const { deck } = await imp('capital-frame.js'), { createCapitalBattle, battleStations, WEAPONS } = await imp('capital-battle.js'), models = await imp('fleet-models.js');
const { createCapitalFacility } = await imp('capital-facility.js'), { createCapitalHelm } = await imp('capital-helm.js'), { createFleetCommand } = await imp('fleet-command.js');
const { registerOrbit } = await imp('universe.js'), noop = () => {};
for (const zone of ['space', 'habes-orbit', 'kharuun-orbit', 'elyndra-orbit', 'chandra-orbit']) registerOrbit({ zone, name: zone, capitals: () => (zone === 'space' ? caps : {}), dockPolicy: () => ({ ok: true }) });
buildSpace();
export const YARD = { id: 'cinder', zone: 'space' };
export function rig(hull, { zone = 'space', command = {}, credits = 1e8, quality = 2 } = {}) {
  const log = [], gains = [], tows = [];
  Object.assign(G, { zone, mode: 'foot', story: 3, joined: false, places: [], handles: [], vehicles: [], cargo: {}, credits, time: 0, slow: 1, quality, heat: 0, sheltered: true, safe: false, cam: new THREE.PerspectiveCamera(), ents: [],
    flags: { capitalFleet: { owned: { [hull]: { owned: true } }, active: hull, zone }, capitalCommand: command },
    player: { alive: true, faction: 'player', kind: 'ship', pos: V3(0, 9e4, 0), vel: V3(), r: 1, hit: noop }, api: { dockedAt: () => S.CAPITAL_BERTH, removeEnts: combat.removeEnts, interact: o => ({ ...o, remove: noop }), save: noop, busy: () => false } });
  if (zone === 'space') delete G.flags.capitalFleet.zone;
  let fleet; const input = { x: 0, y: 0, lx: 0, ly: 0 }, keys = {}, hit = k => { const v = keys[k]; keys[k] = false; return v; };
  const facility = createCapitalFacility({ caps, definitions: CAPS, state: G });
  if (!facility.sync(zone)) throw new Error('no berth for ' + hull);
  const helm = createCapitalHelm({ facility, state: G, input, hit, power: () => fleet?.power() ?? 1, pilot: () => fleet?.pilot(), calm: () => !fleet?.hot });
  fleet = createFleetCommand({ facility, helm, state: G, say: (t, k) => log.push(`${G.time.toFixed(0)} ${t}`), hail: (w, t) => log.push(`${G.time.toFixed(0)} ${w}: ${t}`), reward: r => gains.push(r), onTow: a => tows.push(a) });
  const step = (dt = 1 / 20) => { G.time += dt; helm.step(dt); fleet.update(dt); combat.updateCombat(dt); };
  const sim = (sec, until = () => false, each = noop) => { const end = G.time + sec; while (G.time < end) { step(); each(); if (until()) return true; } return false; };
  step();
  return { fleet, helm, facility, input, keys, log, gains, tows, step, sim };
}
export const done = r => { r.fleet.strike(); r.facility.clear(); combat.removeEnts([...G.ents]); };
