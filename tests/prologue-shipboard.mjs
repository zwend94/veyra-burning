import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const {G,V3,THREE}=await imp('core.js');
const {mountHistoricalShipboard,SHIPBOARD_STAGES,HISTORICAL_BERTH,nextShipboardStage}=await imp('prologue-shipboard.js');
const {groundAt,solid,moveBody}=await imp('world.js');
const root=new THREE.Group(), before={capitalFleet:{owned:{sentinel:{owned:true}},active:'sentinel'},capitalCommand:{links:[]},other:1};
const state={zone:'space',mode:'foot',places:[],prologueActive:true,quality:0,credits:217,flags:structuredClone(before)};
G.zone='space';G.quality=0;
let phase=SHIPBOARD_STAGES[0], dialog;
const player={pos:V3()};
const opts={state,stage:()=>phase,advance:next=>{assert.equal(next,nextShipboardStage(phase));phase=next;},place:p=>player.pos.copy(p.clone().add(V3(0,1.1,0))),choose:d=>{dialog=d;},root,acquire:async()=>{throw new Error('native fixture uses existing procedural fit-out');}};
assert.equal(mountHistoricalShipboard({...opts,state:{...state,prologueActive:false}}),null,'ordinary campaign cannot mount a historical deck');
assert.equal(mountHistoricalShipboard({...opts,makeBerth:()=>{throw Error('synchronous berth error');}}),null,'failed berth construction permits the briefing fallback');
assert.equal(mountHistoricalShipboard({...opts,fitOut:()=>{throw Error('synchronous fit-out error');}}),null,'failed fit-out permits the briefing fallback');
assert.equal(root.children.length,0,'failed adapter removes the mounted hull');assert.equal(state.places.length,0,'failed adapter never registers a historical place');
const mount=mountHistoricalShipboard(opts);assert.ok(mount,'genuine authored deck must supply usable stations and lift endpoints');
assert.equal(state.places.length,1);assert.equal(state.places[0].id,HISTORICAL_BERTH);assert.equal(state.places[0].name,'Measured Horizon');assert.equal(state.places[0].people.length,0,'no ordinary crowd or merchant registration');
assert.ok(root.children.includes(mount.berth.cap.group));
for(const spot of [mount.start,mount.liftEnd,...Object.values(mount.points)]){
  assert.ok(Math.abs(groundAt(spot.x,spot.y+1,spot.z)-spot.y)<.4,`actual deck support ${spot.toArray()}`);
  assert.equal(solid(spot.x,spot.y+1,spot.z,.32,.86).length,0,`body clearance at ${spot.toArray()}`);
}
opts.place(mount.spawn(phase));assert.equal(mount.interaction(player),null,'walking is necessary to reach commander');
const walkTo=q=>{
  const body={p:player.pos.clone().add(V3(0,-1.1,0)),v:V3(),w:.32,h:1.8,ground:true};
  let elapsed=0;
  for(;elapsed<60&&body.p.distanceTo(q)>2.8;elapsed+=.05){const delta=q.clone().sub(body.p);delta.y=0;body.v.copy(delta.normalize().multiplyScalar(5));body.v.y=-2;moveBody(body,.05);}
  assert.ok(body.p.distanceTo(q)<=2.8,`ordinary direct walking route reaches station ${q.toArray()}`);
  player.pos.copy(body.p.add(V3(0,1.1,0)));
};
for(const id of SHIPBOARD_STAGES){
  assert.equal(phase,id);const q=mount.marker(id);assert.ok(q.pos===mount.points[id]);
  // Ordinary runtime Use is offered only inside the authored approach radius.
  walkTo(q.pos);const act=mount.interaction(player);assert.ok(act?.t);
  mount.update(1/60,player.pos);assert.ok(act.f());
  if(id==='bridgeLift')assert.ok(player.pos.distanceTo(mount.liftEnd)<1.3,'actual shared lift relocation callback');
  else{assert.ok(dialog.text.length);dialog.opts[0].f();dialog.onClose();}
  assert.equal(phase,nextShipboardStage(id));assert.equal(act.f(),false,'stale interaction cannot advance a later checkpoint');
}
assert.equal(phase,'flight');assert.equal(state.credits,217);assert.deepEqual(state.flags,before,'historical exercise never changes ordinary fleet, funds or state');
await mount.ready;const sample=mount.points.bridgeOrders.clone();mount.dispose();mount.dispose();
assert.equal(state.places.length,0);assert.equal(root.children.length,0);assert.equal(groundAt(sample.x,sample.y+1,sample.z),-Infinity,'historical collision provider detached');
// Reload a different historical checkpoint and skip: no retained places or actor.
phase='bridgeDispatch';const resumed=mountHistoricalShipboard(opts);assert.ok(resumed);opts.place(resumed.spawn(phase));assert.ok(player.pos.distanceTo(resumed.liftEnd)<1.3);resumed.dispose();await resumed.ready;
assert.equal(state.places.length,0);assert.equal(root.children.length,0);assert.deepEqual(state.flags,before);
console.log('ok    actual historical deck support, station clearance, four proximity-gated exercises, native lift, checkpoint spawn, stale action, state isolation, repeated mount/disposal');
