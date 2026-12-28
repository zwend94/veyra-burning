// Genuine visible controls from the existing Votive recovery to the new
// northern landing clearing. No player/aircraft position injection after spawn.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.evaluate(()=>VB.spawnAt('chandra-votive','chandra'));await p.settleScene();
 const board=await p.evaluate(async()=>{
  const {G,P}=VB,v=G.vehicles.find(v=>v.owned&&v.zone==='chandra'),pilot=await PILOT;
  if(!v)return false;
  return pilot.walk(()=>v.pos,()=>B.prompt().includes('Board'),50);
 });p.ok(board,'ordinary approach to existing Votive ship');assert.ok(board);
 await p.evaluate(async()=>{B.tap('KeyE');for(let i=0;i<110;i++){B.sim(.05);if(i%10===0)await new Promise(r=>setTimeout(r,0));}});
 assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
 const flight=await p.evaluate(async()=>{
  const {G,P}=VB,{height}=await import('/js/chandra-data.js'),{NORTHERN_PAD:pad}=await import('/js/chandra-northern-data.js'),V=P.pos.constructor;
  const y=height(...pad),ship=G.veh,flat=()=>Math.hypot(ship.pos.x-pad[0],ship.pos.z-pad[1]);
  const free=()=>{for(const k of ['KeyW','KeyS','KeyA','KeyD','Space','KeyC','ShiftLeft'])B.key(k,false);};
  let auto=false,phase='cruise',min=Infinity;
  for(let i=0;i<3600&&G.mode!=='foot'&&P.alive;i++){
   if(G.mode==='auto'){auto=true;B.sim(.05);if(i%12===0)await new Promise(r=>setTimeout(r,0));continue;}
   if(G.mode!=='fly')break;
   const dist=flat(),speed=ship.vel.length(),targetY=phase==='cruise'?Math.max(y+145,190):y+22;
   if(phase==='cruise'&&dist<190)phase='approach';
   if(phase==='approach'&&dist<14&&speed<60&&B.prompt().includes('Land')){
    free();B.tap('KeyE');B.sim(.05);auto||=G.mode==='auto';
   }else{
    const target=new V(pad[0],targetY,pad[1]),d=ship.pos.distanceTo(target);
    const thr=phase==='cruise'?Math.min(.48,Math.max(.18,d/1800)):Math.min(.23,Math.max(.045,d/390));
    B.flyTo(target,thr);
   }
   min=Math.min(min,dist);
   B.sim(.05);if(i%12===0)await new Promise(r=>setTimeout(r,0));
  }
  free();
  return {mode:G.mode,zone:G.zone,last:G.last,auto,alive:P.alive,min,ship:ship.pos.toArray(),parked:ship.parked,dist:flat(),floor:height(ship.pos.x,ship.pos.z),rest:ship.D.rest,used:B.used,blocked:B.blocked};
 });
 console.log('NORTH LAND',JSON.stringify(flight));
 p.ok(flight.auto&&flight.mode==='foot'&&flight.zone==='chandra'&&flight.parked&&flight.alive&&flight.dist<15,'actual controlled flight followed by physical touchdown/disembark');assert.ok(flight.auto&&flight.mode==='foot'&&flight.parked&&flight.dist<15);
 assert.ok(Math.abs(flight.ship[1]-flight.floor-flight.rest)<.12,'actual touchdown at sampled terrain');
 assert.equal(flight.last,'chandra-watershed-hamlet');
 if(phone)assert.ok(flight.used?.act&&flight.used?.thr&&flight.used?.stick,JSON.stringify(flight));
 await p.shot('chandra-north-'+tag+'-landing');
 const walked=await p.evaluate(async()=>{
  const n=await import('/js/chandra-northern-data.js'),{height}=await import('/js/chandra-data.js'),pilot=await PILOT,V=VB.P.pos.constructor;
  for(const q of [...n.NORTHERN_SPURS[0]].reverse().slice(1)){
   const at=new V(q[0],height(...q),q[1]);if(!await pilot.walk(()=>at,()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<1.5,40))return {ok:false,q,pos:VB.P.pos.toArray(),prompt:B.prompt()};
  }
  return {ok:true,prompt:B.prompt(),last:VB.G.last};
 });
 p.ok(walked.ok&&walked.last==='chandra-watershed-hamlet','continuous walk from ship to hamlet '+JSON.stringify(walked));assert.ok(walked.ok);
 await p.shot('chandra-north-'+tag+'-landing-hamlet');
 // Existing normal arrival function persists the registered scope after
 // disembarking; it must restore to the new region and not city or orbit.
 const last=await p.evaluate(()=>({last:VB.G.last,zone:VB.G.lastZone}));assert.deepEqual(last,{last:'chandra-watershed-hamlet',zone:'chandra'});
 p.ok(p.errs.length===0,'zero page errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
