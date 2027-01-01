// Cross-tower ordinary objective guidance uses actual lift routes and respects their persistent access passes.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js');
const { engine } = await imp('tower-scenes.js');
const { guide, createTowerOps } = await imp('tower-ops.js');
const { grantKey } = await imp('spires-state.js');
const { TOWERS, roofY } = await imp('tower-plan.js');
const { DISTRICTS, buildDistrict } = await imp('districts.js');
const anchorage = DISTRICTS.find(d => d.id === 'anchorage');
buildDistrict(anchorage); buildDistrict(anchorage);
const control = TOWERS.get('anchorage-control');
assert.ok(control, 'the live Anchorage shell binds as a playable tower');
assert.deepEqual([control.x, control.base, control.z], [-1120, 30, -1216], 'existing compact control-tower centre preserved');
assert.deepEqual([control.door.front.x, control.door.front.y, control.door.front.z], [-1120, 30, -1207.2], 'existing terminal entrance preserved');
assert.deepEqual([control.w, control.d, control.h], [7, 7, 41.6], 'exact authored shell dimensions preserved');
assert.ok(Math.abs(roofY(control) - 71.95) < 1e-9, 'roof lift uses the authored observation crown');
assert.equal(control.floors.length, 4);
G.flags = {}; const lift = V3(1,2,3), other = V3(4,5,6), street = V3(7,8,9), spawn=V3(3,2,1);
const rm = { towerFloor:'standing-command', spots:{'lift:standing':lift,'lift:vigil':other, street,spawn} }; engine.floorRoom=()=>rm;
assert.equal(guide('standing-registry').pos,lift);
assert.match(guide('vigil-listening').label,/Reception/,'locked bridge requires ground floor');
rm.towerFloor='standing-lobby'; const exit=guide('vigil-listening'); assert.equal(exit.pos,street); assert.match(exit.label,/Exit/);
grantKey('span'); rm.towerFloor='standing-command'; const span=guide('vigil-listening'); assert.equal(span.pos,lift); assert.match(span.label,/Skybridge/);
rm.towerFloor='span'; const onward=guide('vigil-listening'); assert.equal(onward.pos,other); assert.match(onward.label,/Listening Floor/);
rm.towerFloor='vigil-listening'; assert.equal(guide('vigil-listening').pos,spawn);
console.log('PASS direct, locked-bridge exit, shared bridge and destination navigation');

// Opening a counter is not a purchase, and an actual merchant transaction supplies the required item.
const R=await imp('rpg.js'), C=await imp('commerce.js');
Object.assign(G,{credits:100,cargo:{},mods:[],flags:{},mode:'foot',zone:'city'}); R.rpgLoad(undefined); R.rpgState().bag=[];
rm.towerFloor='standing-concourse'; rm.spots.counter=spawn; let opened=0, handle; G.api={shop:id=>{assert.equal(id,'s_nine_bells');opened++;}};
const ops=createTowerOps({step:(text,o)=>({text,d:{},done:false,tick:o.tick,end:()=>{}})});
const trade=ops.trade('Acquire tea','standing-concourse','counter',{label:'Buy tea',merchant:'s_nine_bells',item:'culvert_tea'});
const b={interact:o=>(handle={...o,remove(){}})}; assert.equal(trade.tick(trade,b,0),false); handle.f(); assert.equal(opened,1); assert.equal(trade.tick(trade,b,0),false,'opening the shop pays nothing and completes nothing');
const before=G.credits, got=C.buy('s_nine_bells','culvert_tea',1); assert.ok(got.ok); assert.equal(G.credits,before-got.total); assert.equal(R.itemCount('culvert_tea'),1); assert.equal(trade.tick(trade,b,0),true,'actual pack acquisition advances');
console.log('PASS actual commerce acquisition gates tower trade');
