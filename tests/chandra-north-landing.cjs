// Genuine visible controls from the existing Votive recovery to the new
// northern landing clearing. No player/aircraft position injection after spawn.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.evaluate(()=>VB.spawnAt('chandra-votive','chandra'));await p.settleScene();
 // The legacy keyboard-driven pilot's touch camera assist failed to
 // approach a ship from this landscape recovery. Use actual CDP touchscreen
 // joystick events and camera-local direction; no position injection.
 const touchWalk=async(goal,boarding=false,threshold=1.4)=>{
  const session=await p.context().newCDPSession(p),b=await p.locator('#tl-stick').boundingBox(),
    x=b.x+b.width*.45,y=b.y+b.height*.56;
  let ok=false;
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  try{
   for(let i=0;i<180;i++){
    const q=await p.evaluate(([goal,boarding,threshold])=>{
      const {G,P}=VB,v=G.vehicles.find(v=>v.owned&&v.zone==='chandra'),
        target=boarding?[v.pos.x,v.pos.z]:goal,dx=target[0]-P.pos.x,dz=target[1]-P.pos.z,d=Math.hypot(dx,dz),a=P.camYaw;
      const done=boarding?B.prompt().includes('Board'):d<threshold;
      return {done,d,x:(Math.cos(a)*dx-Math.sin(a)*dz)/Math.max(d,1e-5),y:(Math.sin(a)*dx+Math.cos(a)*dz)/Math.max(d,1e-5),pos:P.pos.toArray(),prompt:B.prompt()};
     },[goal,boarding,threshold]);
    if(q.done){ok=true;break;}
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+q.x*40,y:y+q.y*40}]});await p.sim(q.d<1.8?.12:.3);
    if(i%30===0)console.log('TOUCH WALK',JSON.stringify(q));
   }
  }finally{await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();}
  await p.sim(.1);return ok;
 };
 // The old recovery's physical hangar kiosk blocks the straight line to
 // Votive's ship. Route around actual solids rather than walking into it.
 const viaTouch=async goal=>{
  const route=await p.evaluate(async goal=>{
   const {height}=await import('/js/chandra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
   const start=[VB.P.pos.x,VB.P.pos.z],center=[(start[0]+goal[0])/2,(start[1]+goal[1])/2];
   const clear=(x,z)=>solid(x,height(x,z)+1.1,z,.48,.7).length===0;
   return boundedGroundPath(start,goal,{clear,center,step:1.5,extent:65});
  },goal);
  if(!route)return false;
  for(const q of route.slice(1))if(!await touchWalk(q,false,.7))return false;
  return true;
 };
 const mobileBoard=async()=>{
  const q=await p.evaluate(()=>{const v=VB.G.vehicles.find(x=>x.owned&&x.zone==='chandra');return [v.pos.x,v.pos.z-(v.D.r*.6+2.0)];});
  if(!await viaTouch(q))return false;return touchWalk(null,true);
 };
 const board=phone?await mobileBoard():await p.evaluate(async()=>{
  const {G,P}=VB,v=G.vehicles.find(v=>v.owned&&v.zone==='chandra'),pilot=await PILOT;
  if(!v)return false;return pilot.walk(()=>v.pos,()=>B.prompt().includes('Board'),50);
 });p.ok(board,'ordinary approach to existing Votive ship');assert.ok(board);
 if(phone)await p.locator('.tb[data-act="act"]').tap();
 else await p.evaluate(()=>B.tap('KeyE'));
 await p.evaluate(async()=>{for(let i=0;i<110;i++){B.sim(.05);if(i%10===0)await new Promise(r=>setTimeout(r,0));}});
 assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
 const flight=await p.evaluate(async phone=>{
  const {G,P}=VB,{height}=await import('/js/chandra-data.js'),{NORTHERN_PAD:pad}=await import('/js/chandra-northern-data.js'),V=P.pos.constructor;
  const y=height(...pad),ship=G.veh,flat=()=>Math.hypot(ship.pos.x-pad[0],ship.pos.z-pad[1]);
  const free=()=>{for(const k of ['KeyW','KeyS','KeyA','KeyD','Space','KeyC','ShiftLeft'])B.key(k,false);};
  // Lift straight out of the physical Votive pad before engaging cruise.
  if(phone){B.key('Space',true);for(let i=0;i<150&&ship.pos.y<125;i++){B.sim(.05);if(i%12===0)await new Promise(r=>setTimeout(r,0));}B.key('Space',false);}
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
    const thr=phase==='cruise'?Math.min(.48,Math.max(.18,d/1800)):Math.min(.23,Math.max(phone?.08:.045,d/390));
    // Mobile lever deliberately snaps values below .06 to zero. The
    // ordinary approach must command movement above that real detent.
    B.flyTo(target,thr);
   }
   min=Math.min(min,dist);
   B.sim(.05);if(i%12===0)await new Promise(r=>setTimeout(r,0));
  }
  free();
  return {mode:G.mode,zone:G.zone,last:G.last,auto,alive:P.alive,min,ship:ship.pos.toArray(),parked:ship.parked,dist:flat(),floor:height(ship.pos.x,ship.pos.z),rest:ship.D.rest,used:B.used,blocked:B.blocked};
 },phone);
 console.log('NORTH LAND',JSON.stringify(flight));
 p.ok(flight.auto&&flight.mode==='foot'&&flight.zone==='chandra'&&flight.parked&&flight.alive&&flight.dist<15,'actual controlled flight followed by physical touchdown/disembark');assert.ok(flight.auto&&flight.mode==='foot'&&flight.parked&&flight.dist<15);
 assert.ok(Math.abs(flight.ship[1]-flight.floor-flight.rest)<.12,'actual touchdown at sampled terrain');
 assert.equal(flight.last,'chandra-watershed-hamlet');
 if(phone)assert.ok(flight.used?.act&&flight.used?.thr&&flight.used?.stick,JSON.stringify(flight));
 // Lift both simulated flight thumbs before the real touch walk. The
 // touch IDs are emitted by touchbot; this is a normal release, not state reset.
 if(phone)await p.evaluate(()=>{for(const [id,n] of [['tl-stick',9],['tl-thr',5]]){const e=new Event('touchend',{bubbles:true,cancelable:true});e.changedTouches=[{identifier:n}];document.getElementById(id).dispatchEvent(e);}});
 await p.shot('chandra-north-'+tag+'-landing');
 let walked;
 if(phone){
  const points=await p.evaluate(()=>import('/js/chandra-northern-data.js').then(n=>[...n.NORTHERN_SPURS[0]].reverse().slice(1)));
  let ok=true;for(const q of points)if(!await viaTouch(q)){ok=false;break;}
  walked=await p.evaluate(ok=>({ok,prompt:B.prompt(),last:VB.G.last}),ok);
 }else walked=await p.evaluate(async()=>{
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
