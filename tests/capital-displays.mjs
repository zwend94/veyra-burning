// The consoles aboard your own capital ship say what the helm and the fleet say, and hang on the glass of real furniture.
// node tests/capital-displays.mjs   (no browser)
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { THREE, V3, G } = await imp('core.js');
const L=await imp('live-displays.js'), { CAPITAL_HULLS }=await imp('capital-catalog.js');
const C = await imp('capital-displays.js'), { createCapitalBerth } = await imp('capital-facility.js').then(m => m.createCapitalBerth ? m : imp('capital-state.js')), { propRows } = await imp('capital-interior.js'), { deckPlan } = await imp('capital-minimap.js'), { captainHelmPose } = await imp('capital-viewport.js');
const row = (p, n) => p.rows.find(r => r[0] === n);

// --- helm
{
  const p = C.helmPage({ speed: 42.4, astern: false, throttle: .6, heading: 7, altitude: -30, blocked: '', course: { name: 'Cinder Dock', distance: 5400, bearing: -.5 } }, 'Resolute');
  assert.equal(p.title, 'Resolute'); assert.equal(p.sub, 'Under way'); assert.equal(row(p, 'Speed')[1], '42 m/s'); assert.equal(row(p, 'Throttle')[3], .6); assert.equal(row(p, 'Heading')[1], '007°, down 30 m'); assert.equal(row(p, 'Course')[1], 'Cinder Dock'); assert.equal(row(p, 'To go')[1], '5.4 km, 29° port');
  assert.equal(C.helmPage({ speed: 0, throttle: 0, heading: 0, altitude: 0, blocked: 'Old Sorrow', course: null }).sub, 'Keeping clear of Old Sorrow'); assert.equal(C.helmPage(null).sub, 'Holding station');
}
// --- hull, systems, guns, squadron, contacts
{
  const flag = { name: 'Resolute', at: V3(), rank: 2, alive: true, faction: 'player', faces: [500, 250, 0, 500], faceMax: 500, hullShare: .5, power: 1, guns: .5, eyes: 0, emitters: 1, hangar: 1, disabled: false };
  const s = C.shieldPage(flag); assert.deepEqual([row(s, 'Hull')[1], row(s, 'Bow shield')[1], row(s, 'Stern shield')[1], row(s, 'Port shield')[1]], ['50%', '100%', '50%', '0%']); assert.equal(row(s, 'Port shield')[2], 'bad');
  const y = C.systemsPage(flag, { now: 40, room: 100 }); assert.equal(y.sub, 'Supplies 40 of 100'); assert.deepEqual([row(y, 'Drives')[1], row(y, 'Guns')[1], row(y, 'Sensors')[1]], ['ready', '50%', 'out']);
  const foe = { name: 'Censure', at: V3(0, 0, -900), rank: 3, alive: true, angry: true, faction: 'dominion', hullShare: .8 }, pal = { name: 'Lark', at: V3(300, 0, 0), rank: 1, alive: true, faction: 'player' }, sunk = { ...foe, name: 'Gone', alive: false };
  const r = { flag, hot: true, mark: foe, craftMark: null, locked: .4, ordnance: { name: 'Torpedoes' }, secondary: '', primary: { fitted: true, bearing: true, range: true, ready: 1 }, side: { fitted: true, bearing: false, range: true, ready: .3 }, wings: { up: 3, all: 8 }, own: [flag, pal], queue: 2, form: 'wedge', order: 'attack', objective: null, party: null };
  const g = C.gunneryPage(r); assert.equal(row(g, 'Primary')[1], 'ready'); assert.equal(row(g, 'Broadside')[1], 'turn to bear'); assert.equal(row(g, 'Censure')[1], '900 m, hull 80%'); assert.equal(row(g, 'Lock')[1], '40%');
  const q = C.squadronPage(r); assert.equal(row(q, 'Fighters out')[1], '3 of 8'); assert.equal(row(q, 'In the hangar')[1], '5'); assert.equal(row(q, 'Escorts')[1], '1, 2 in reserve'); assert.equal(row(q, 'Formation')[1], 'Wedge'); assert.equal(row(q, 'Orders')[1], 'Attack the marked target');
  const c = C.contactsPage(flag, [flag, foe, pal, sunk], foe); assert.deepEqual(c.rows.map(x => x[0]), ['Lark', 'Censure']); assert.equal(c.sub, '2 ships, 1 hostile'); assert.equal(C.shieldPage(null), null); assert.equal(C.gunneryPage({ flag: null }), null);
}
// --- every hull you can own has screens in every manned room, and the captain sees all three desk screens
for (const id of Object.keys(CAPITAL_HULLS)) {
  const berth = createCapitalBerth(id, 'space', [0, 0]); if (!berth) { assert.fail('no berth for ' + id); } const rows = propRows(berth), rooms = deckPlan(berth).rooms, all = C.capitalScreens(berth, rows, rooms), desk = all.filter(d => d.captain || d.wide), eye = captainHelmPose(berth).eye.sub(berth.cap.pos);
  assert.ok(all.length >= 6, `${id}: ${all.length} screens`); assert.equal(desk.length, 3, id);
  for (const d of desk) { const to = eye.clone().sub(d.pos); assert.ok(to.length() < 2.6, `${id} desk screen ${to.length()}`); assert.ok(to.x * Math.sin(d.yaw) + to.z * Math.cos(d.yaw) > .9 * Math.hypot(to.x, to.z), id + ' faces the seat'); }
  for (const d of all) { assert.ok(d.pos.toArray().every(Number.isFinite) && d.show.length); const y = d.pos.y - berth.cap.dock.floorY; assert.ok(y > 1 && y < 1.9, `${id} at ${y}`); }
  berth.dispose();
}
console.log('capital displays: helm, shields, systems, guns, squadron and contacts are live on every hull');

// Repeated parent switches on actual translated/rotated berth groups, including overlapping descriptor lifetimes.
{
  const a=createCapitalBerth('sentinel','space',[0,0]), b=createCapitalBerth('resolute','space',[500,800]), camera=new THREE.PerspectiveCamera(), root=new THREE.Group();
  root.add(a.cap.group,b.cap.group,camera);root.position.set(72,39,-111);root.rotation.y=.55;
  let previous=null; for(const [berth,angle] of [[a,.8],[b,-1.15]]){const parent=berth.cap.group;parent.rotation.set(.25,angle,-.16);parent.updateWorldMatrix(true,false);const local=V3(8,berth.cap.dock.floorY+1.6,-140), world=parent.localToWorld(local.clone());camera.position.copy(root.worldToLocal(world));root.updateMatrixWorld(true);
    const f=C.capitalDisplayFrame(berth,camera,{aboard:true,helming:true,view:'bridge'});assert.ok(f.eye.distanceTo(local)<1e-5);assert.equal(f.parent,parent);
    assert.equal(C.capitalDisplayFrame(berth,camera,{aboard:true,helming:true,view:'chase'}),null);assert.equal(C.capitalDisplayFrame(berth,camera,{aboard:true,helming:true,view:'tactical'}),null);assert.equal(C.capitalDisplayFrame(berth,camera,{aboard:false}),null);
    let d=L.addDisplay({id:berth.id,zone:C.DECK,parent,pos:local.clone().add(V3(0,0,-2)),yaw:0,w:.7,h:.4,pages:()=>[{title:berth.id,rows:[]}]});L.updateLiveDisplays(.3,f.eye,{zone:C.DECK,parent});
    assert.equal(L.liveDisplayStats().atlas,1);assert.equal(L.liveDisplayStats().draws,1);assert.ok(parent.children.some(o=>o.name==='live displays'));assert.equal(L.liveDisplayStats().pages.filter(Boolean)[0].title,berth.id);
    if(previous){assert.ok(!previous.parent.children.some(o=>o.name==='live displays'),'previous parent released before current draw');previous.d.remove();L.clearDisplayParent(previous.parent);assert.equal(L.liveDisplayStats().atlas,1,'disposing stale parent cannot release current atlas');}previous={d,parent};
  }
  previous.d.remove();L.clearDisplayParent(previous.parent);assert.equal(L.liveDisplayStats().atlas,0);assert.ok(!previous.parent.children.some(o=>o.name==='live displays'));a.dispose();b.dispose();
}
console.log('actual hull local display frame, alternate view rejection and parent isolation verified');
