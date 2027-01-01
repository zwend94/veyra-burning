// The cockpit glass says what the ship and the HUD's own frame state say, for every hull, and stays within one texture and one draw.
// node tests/cockpit-instruments.mjs   (no browser)
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { THREE } = await imp('core.js');
const C = await imp('cockpit-instruments.js'), { VEH } = await imp('ships.js'), { hullClass } = await imp('ship-modules.js');
const { cockpit } = await imp('cockpits.js');
const state = (o = {}) => ({ speed: 84.4, throttle: .5, boost: .75, alt: 940, hull: 30, hullMax: 120, shield: 50, shieldMax: 100, missiles: 3, dist: 1500, objective: { title: 'Grease and Gravity' }, radar: { range: 3000, blips: [{ x: .5, y: -.5, kind: 'enemy' }] }, target: null, ...o });
const craft = (type, o = {}) => ({ type, D: { reload: 8, ...VEH[type] }, heat: .4, cd: 0, mr: 2, over: false, bank: 0, vector: false, ...o }), extra = { heading: -Math.PI / 2, pitch: .2, rack: 8, hold: 4, holdMax: 12, threats: 0, dock: null };

// --- the figures
{
  const m = C.instrumentModel(state(), craft('kestrel'), extra);
  assert.deepEqual([m.speed, m.throttle, m.boost, m.alt, m.medium], [84, .5, .75, 940, 'Atmosphere']); assert.deepEqual([m.bearing, m.wind, m.pitch], [90, 'E', 11]);
  assert.deepEqual([m.hull, m.hullN, m.shield, m.shieldN], [.25, 30, .5, 50]); assert.deepEqual([m.gun, m.heat, m.missiles, m.rack], ['Ready', .4, 3, 8]); assert.ok(Math.abs(m.reload - 2 / 8) < 1e-9); assert.deepEqual(m.hold, [4, 12]);
  assert.equal(C.instrumentModel(state({ alt: null }), craft('kestrel'), extra).medium, 'Vacuum'); assert.equal(C.instrumentModel(state(), craft('kestrel', { over: true }), extra).gun, 'Overheated');
  for (const [h, w] of [[0, 'N'], [Math.PI, 'S'], [Math.PI / 2, 'W']]) assert.equal(C.instrumentModel(state(), craft('kestrel'), { ...extra, heading: h }).wind, w);
}
// The native HUD radar remains available anywhere its collision footprints or
// atmospheric approach are not replicated by the cockpit contact-only scope.
assert.equal(C.cockpitRadarNeeded(state()), true);
assert.equal(C.cockpitRadarNeeded(state({alt:0,radar:{rects:[]}})),true);
assert.equal(C.cockpitRadarNeeded(state({alt:null,radar:{rects:[],blips:[{kind:'enemy',x:0,y:0}]}})),false);
assert.equal(C.cockpitRadarNeeded(state({alt:null,radar:{rects:[[-.2,.1,.3,.4,2]]}})),true);
assert.equal(C.cockpitRadarNeeded({alt:null}),false);
// --- the one line: danger, then the dock in reach, then the target, then the course
{
  const say = (s, x = {}) => C.guidance(state(s), { ...extra, ...x }), target = { name: 'Vigil', dist: 640, hull: .5, shield: 0, lock: .5, hostile: true, on: true }, dock = { name: 'Cinder Dock', dist: 420, rise: -60, ok: true, verb: 'Dock' };
  assert.deepEqual(say({}), { tone: '', left: 'Grease and Gravity', right: '1.5 km' }); assert.equal(say({}, { way: { label: 'Marked', dist: 90 } }).left, 'Marked');
  assert.deepEqual(say({ target }), { tone: 'warn', left: 'Vigil', right: '640 m, lock 50%' }); assert.deepEqual(say({ target }, { dock }), { tone: 'good', left: 'Dock: Cinder Dock', right: '420 m, down 60 m' });
  assert.match(say({}, { dock: { ...dock, verb: 'Land', fast: true } }).right, /slow down/); assert.deepEqual(say({}, { dock: { ...dock, ok: false, why: 'Dock shielded.' } }), { tone: 'bad', left: 'Cinder Dock', right: 'Dock shielded.' });
  assert.equal(say({ target }, { dock, threats: 2 }).left, '2 ships on you'); assert.equal(say({ objective: null }).left, 'No course set');
}
// --- every hull: its own class of cockpit, panes that do not overlap, nothing in the way of the gunsight
{
  const kinds = new Set(); for (const type of Object.keys(VEH).filter(t => !VEH[t].ground)) { kinds.add(hullClass(type)); const m = C.instrumentModel(state({ missiles: VEH[type].missiles ? 2 : null }), craft(type), extra); assert.ok(Number.isFinite(m.hull) && m.type === type); assert.equal(m.armed, VEH[type].guns.length > 0); }
  assert.deepEqual([...kinds].sort(), Object.keys(C.LAYOUTS).sort()); const looks = new Set();
  for (const k of kinds) { const s = C.glassSlots(k); looks.add(JSON.stringify(C.LAYOUTS[k])); assert.deepEqual(s.map(q => q.part).sort(), ['flight', 'line', 'scope', 'ship']); for (const q of s) { assert.ok(q.y + q.h / 2 < -.2, 'below the line of sight'); for (const r of s) if (r !== q) assert.ok(Math.abs(q.x - r.x) >= (q.w + r.w) / 2 || Math.abs(q.y - r.y) >= (q.h + r.h) / 2, `${k}: ${q.part} over ${r.part}`); } }
  assert.equal(looks.size, kinds.size, 'no two classes arrange their glass alike');
}
// --- one mesh, redrawn only when a figure moves
{
  const g = cockpit(), i = g.userData.instruments; assert.equal(g.children.filter(o => o.name === 'cockpit instruments').length, 1); let s = state(); const run = n => { for (let k = 0; k < n; k++) i.update(.11, () => C.instrumentModel(s, craft('kestrel'), extra)); };
  run(1); assert.equal(i.redraws, 4); run(20); assert.equal(i.redraws, 4, 'a steady ship costs no redraw'); s = state({ hull: 29 }); run(3); assert.equal(i.redraws, 5, 'only the pane that changed'); g.userData.fit('atlas'); run(1); assert.equal(i.redraws, 9, 'another class is drawn afresh');
  const p = i.mesh.geometry.attributes.position; assert.equal(p.count, 16); assert.ok(p.array.every(Number.isFinite)); assert.ok(i.mesh.material instanceof THREE.MeshBasicMaterial);
}
console.log('cockpit instruments: live figures for every hull, one draw');
