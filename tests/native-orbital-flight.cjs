// Registered docking checkpoint fixture. Actual controller then flies from
// dock launch to the globe, crosses by normal proximity, retains the craft,
// and requests the normal surface landing by keyboard or native touch.
const path=require('node:path'),touch=process.argv.includes('phone'),tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 const stop=()=>p.evaluate(()=>{for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft','KeyC','Space'])B.key(k,false)});
 for(const [id,landing] of [['elyndra','crownwater'],['chandra','chandra-votive'],['habes','glassmere']]){
  const initial=await p.evaluate(async id=>{
   const {G,P,cam}=VB,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor(id),dock=G.places.find(q=>q.zone===planet.orbit&&q.pads?.length&&q.cap);
   VB.spawnAt(dock.id,planet.orbit);G.story=99;G.flags.flown=1;
   const craft=G.vehicles.find(v=>v.owned);window.nativeCraft=craft;VB.enter(craft);
   for(let i=0;i<250&&G.mode!=='fly';i++)VB.step(1/30);
   for(let i=0;i<30;i++)VB.step(1/30);
   return {id,dock:dock.id,mode:G.mode,zone:G.zone,far:cam.far,start:craft.pos.toArray(),dist:craft.pos.distanceTo(planet.center)};
  },id);
  p.ok(initial.mode==='fly'&&initial.far===130000,'real dock launch and flight camera '+JSON.stringify(initial));
  const result=await p.evaluate(async id=>{
   const {G,P,cam}=VB,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor(id),craft=window.nativeCraft;
   let elapsed=0,shown=false;
   while(G.zone===planet.orbit&&P.alive&&elapsed<100){
    if(!G.crossing&&G.mode==='fly')B.flyTo(planet.center,.78);
    B.sim(.08);elapsed+=.08;
    if(!shown&&craft.pos.distanceTo(planet.center)<planet.entryRadius+650){VB.draw();shown=true;}
    if(Math.round(elapsed/.08)%5===0)await new Promise(r=>setTimeout(r,5));
   }
   for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);
   return {zone:G.zone,mode:G.mode,crossing:G.crossing,alive:P.alive,same:G.veh===craft,parked:craft.parked,alt:craft.pos.y,elapsed};
  },id);
  console.log(JSON.stringify({id,descent:result}));
  p.ok(result.zone===id&&result.mode==='fly'&&result.same&&!result.parked&&result.alt>300&&result.alive,'ordinary orbital approach triggers piloted atmospheric arrival '+id);
  if(result.zone!==id||!result.same)continue;
  await p.waitForTimeout(850);await p.sim(.3);await p.shot('native-flight-arrival-'+id+'-'+tag);
  const landed=await p.evaluate(async([id,landing])=>{
   const {G,P,cam}=VB,{groundAt}=await import('/js/world.js'),craft=window.nativeCraft,pl=G.places.find(q=>q.zone===id&&q.id===landing),at=G.api.padAt(pl),V=P.pos.constructor;
   let elapsed=0,requested=false,landingGround=null;const clear=()=>{for(const k of ['KeyW','KeyS','KeyC','Space','ShiftLeft'])B.key(k,false)};
   while(G.mode!=='foot'&&P.alive&&elapsed<130){
    if(G.crossing||G.mode==='auto'){clear();B.sim(.08);}
    else if(G.mode==='fly'){
     const h=Math.hypot(craft.pos.x-at.x,craft.pos.z-at.z),up=craft.pos.y-at.y;
     if(/Land|Set down/.test(B.prompt())&&h<70){
       clear();const g=groundAt(craft.pos.x,craft.pos.y+1,craft.pos.z);B.tap('KeyE');B.sim(.08);if(G.mode==='auto'){requested=true;landingGround=g;}
     }else if(h<19&&up<230&&groundAt(craft.pos.x,craft.pos.y+1,craft.pos.z)>at.y-2){
       B.key('KeyW',false);B.key('KeyS',true);B.key('KeyC',true);B.sim(.08);
     }else{
       B.key('KeyC',false);B.key('KeyS',false);
       const dest=new V(at.x,at.y+(h>450?Math.min(480,Math.max(60,h*.6)):h<100?26:65),at.z),d=craft.pos.distanceTo(dest);
       B.flyTo(dest,Math.min(.75,Math.max(.06,d/440)));B.sim(.08);
     }
    }else break;
    elapsed+=.08;if(Math.round(elapsed/.08)%6===0)await new Promise(r=>setTimeout(r,0));
   }
   clear();
   return {mode:G.mode,zone:G.zone,alive:P.alive,requested,parked:craft.parked,docked:G.api.recoveryPlace()?.id,prompt:B.prompt(),point:craft.pos.toArray(),target:[at.x,at.y,at.z],landingGround,parkedColliderTop:groundAt(craft.pos.x,craft.pos.y+1,craft.pos.z),rest:craft.D.rest,elapsed,used:B.used};
  },[id,landing]);
  console.log(JSON.stringify({id,landing:landed}));
  p.ok(landed.zone===id&&landed.mode==='foot'&&landed.requested&&landed.parked&&landed.alive&&landed.docked===landing&&/Board/.test(landed.prompt)&&Number.isFinite(landed.landingGround)&&Math.abs(landed.point[1]-landed.landingGround-landed.rest)<.15,'normal player-controlled landing/disembark '+id);
  if(landed.mode==='foot')await p.shot('native-flight-landed-'+id+'-'+tag);
  await stop();
 }
},{w:touch?844:960,h:touch?390:540,touch,tap:touch}).catch(e=>{console.error(e);process.exit(1)});
