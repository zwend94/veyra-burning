// Genuine native habitats, mounted GLBs and ordinary observe action. The
// fixture uses normal world recovery, then stages the player at a surveyed
// wilderness approach to avoid redoing full interplanetary travel; no wildlife
// state, position, score, save, handle or reward is directly manufactured.
const path=require('node:path'),assert=require('node:assert/strict');
const phone=process.argv.includes('phone'),expansion=process.argv.includes('expansion'),tag=(phone?'phone':'desktop')+(expansion?'-expansion':'');
const {run}=require('./lib.cjs');
run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const settle=()=>p.sim(.2,1/30),wait=ms=>p.waitForTimeout(ms);
 const species=await p.evaluate(exp=>import('/js/planetary-wildlife-data.js').then(m=>m.SPECIES.filter(s=>exp!==m.ORIGINAL_SPECIES_IDS.includes(s.id))),expansion),expected=expansion?4:8;
 assert.equal(species.length,expected);
 const worlds={saltback:'ashwater',sedgecrest:'aureate-terrace',veilgrazer:'silverfall',ribbonkite:'tessivar-quay',glasswake:'shattered-coast',cinderfunnel:'silent-basin',slatehopper:'chandra-orchard',ambergait:'chandra-orchard',duneraker:'ashwater',terracesieve:'quiet-isle',reefcomb:'shattered-coast',mineralcrawler:'chandra-orchard'};
 const status=()=>p.evaluate(()=>import('/js/planetary-wildlife.js').then(m=>m.planetaryWildlifeStatus()));
 const score=()=>p.evaluate(async()=>{const J=await import('/js/journal.js');return {observed:J.journalState().codex.filter(x=>x.startsWith('fauna-')),xp:VB.G.rpg.stats['xp.wildlife']||0,count:J.journalState().stats.wildlifeObservations||0};});
 const cdp=await p.context().newCDPSession(p);
 const heap=async label=>{const m=await cdp.send('Runtime.getHeapUsage');console.log('HEAP-DIAGNOSTIC',label,JSON.stringify(m));};
 await heap('before-any-world');
 const prior=await score();
 for(const s of species){
  const staged=await p.evaluate(async({s,recovery})=>{
   const W=await import('/js/world.js'),U=await import('/js/universe.js'),V=VB.P.pos.constructor;
   VB.spawnAt(recovery,s.zone);const terrain=U.surfaceFor(s.zone).terrain;
   // Survey approach in the real collider field, checking a continuous 12m+
   // ordinary foot corridor from a point outside the core habitat to a clear
   // interior observation position. No walls, steep ground or water.
   const valid=(x,z)=>{const h=terrain(x,z);return Number.isFinite(h)&&(!(s.zone==='elyndra'||s.zone==='chandra')||h>(s.shoreApproach?1:0))&&!W.solid(x,h+.9,z,.55,.9).length&&Math.max(Math.abs(terrain(x+1,z)-terrain(x-1,z)),Math.abs(terrain(x,z+1)-terrain(x,z-1)))<.8;};
   let options=[];
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16,inner=s.locomotion==='swim'?(s.shoreApproach??36):11,outer=s.locomotion==='swim'?inner+11:36;
    const samples=Array.from({length:Math.ceil(outer-inner)+1},(_,j)=>{const r=inner+j*(outer-inner)/Math.ceil(outer-inner);return [s.center[0]+Math.cos(a)*r,s.center[1]+Math.sin(a)*r];});
    if(!samples.every(([x,z])=>valid(x,z)))continue;
    const [g,b]=samples[0],[x,z]=samples.at(-1),targetY=s.locomotion==='fly'?Math.max(0,terrain(...s.center))+(s.altitude??5):s.locomotion==='swim'?.3:terrain(...s.center)+s.body[1]*s.scale*.65;
    const eye=new V(g,terrain(g,b)+1.72,b),target=new V(s.center[0],targetY,s.center[1]);
    if(!W.lineClear(eye,target))continue;
    options.push({start:[x,terrain(x,z),z],goal:[g,terrain(g,b),b]});
   }
   if(!options.length)return {error:'No surveyed dry approach',id:s.id};
   const o=options[0];VB.P.body.p.set(o.start[0],o.start[1]+.05,o.start[2]);VB.P.body.v.set(0,0,0);VB.P.pos.copy(VB.P.body.p).y+=1.1;VB.P.camYaw=Math.atan2(o.start[0]-o.goal[0],o.start[2]-o.goal[2]);VB.P.camPitch=0;
   return o;
  },{s,recovery:worlds[s.id]});
  p.ok(!staged.error,s.id+' native continuous dry corridor '+JSON.stringify(staged));assert.ok(!staged.error);
  await p.settleScene();await settle();
  // Await actual lease settlement via ordinary async polling. An async
  // page predicate may itself be truthy before its returned Promise settles.
  let before;for(let tries=0;tries<90;tries++){before=await status();if(before.active===s.id&&before.animals.length&&before.animals.every(e=>e.loaded))break;await wait(200);}
  await heap(s.id+'-native-leased');p.ok(before.active===s.id&&before.animals.length>0&&before.animals.every(e=>e.loaded)&&before.leaseCount===before.animals.length&&before.leaseCount<= (phone?2:3)&&before.animals.every(e=>e.draws<=8),s.id+' actual bounded native GLB leases '+JSON.stringify(before));
  const move=await p.evaluate(async goal=>{
   const pilot=await PILOT,V=VB.P.pos.constructor,start=VB.P.pos.clone(),dest=new V(...goal),done=()=>Math.hypot(VB.P.pos.x-dest.x,VB.P.pos.z-dest.z)<2.0;
   const success=await pilot.walk(()=>dest,done,45);return {success,distance:Math.hypot(VB.P.pos.x-start.x,VB.P.pos.z-start.z),pos:VB.P.pos.toArray()};
  },staged.goal);
  p.ok(move.success&&move.distance>5,s.id+' ordinary traversal to observation path '+JSON.stringify(move));assert.ok(move.success);
  // Touch uses the visible control for observation; also exercise actual touch
  // thumbstick moving within the first natural habitat (then settle normally).
  if(phone&&s.id===species[0].id){
   const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-28}]});await p.sim(.35);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
   p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.12,old),'ordinary mobile touch movement in native habitat');
  }
  await p.sim(.6);const a=await status();
  const movement=before.animals.some((e,i)=>a.animals[i]&&Math.hypot(e.pos[0]-a.animals[i].pos[0],e.pos[2]-a.animals[i].pos[2])>.15);
  p.ok(movement||a.animals.every(e=>e.clip==='Idle'),s.id+' movement or authored resting clip');
  // Need an actual visible creature prompt; waiting advances the real flock.
  for(let i=0;i<18&&!await p.evaluate(name=>B.prompt().includes('Observe '+name),s.name);i++)await p.sim(.5);
  const prompt=await p.evaluate(()=>B.prompt());p.ok(prompt.includes('Observe '+s.name),s.id+' native visible interaction '+prompt);assert.ok(prompt.includes('Observe '+s.name));
  await p.evaluate(async()=>{const w=await import('/js/planetary-wildlife.js'),a=w.planetaryWildlifeStatus().animals.filter(e=>e.loaded).sort((a,b)=>Math.hypot(a.pos[0]-VB.P.pos.x,a.pos[2]-VB.P.pos.z)-Math.hypot(b.pos[0]-VB.P.pos.x,b.pos[2]-VB.P.pos.z))[0];if(a){for(let i=0;i<5;i++){B.face(a.visible[0],a.visible[1]+.8,a.visible[2],.65);B.sim(.1);}}});
  await p.shot('fauna-'+tag+'-'+s.id);
  const resources=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>resources[k]!=null&&resources[k]<=lim[k]),s.id+' unchanged strict scene ceilings '+JSON.stringify(resources));
  await heap(s.id+'-view');
  const pre=await score();p.ok(!pre.observed.includes('fauna-'+s.id),'no reward without deliberate observation');
  if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');
  await p.sim(2.9,1/30);await wait(100);
  const earned=await score();p.ok(earned.observed.includes('fauna-'+s.id)&&earned.xp===pre.xp+s.xp&&earned.count===pre.count+1,s.id+' actual observed and awarded once '+JSON.stringify(earned));
  await p.sim(3);p.ok((await score()).xp===earned.xp,'no duplicate proximity reward');
  await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();await settle();const gone=await status();
  p.ok(gone.active===null&&gone.leaseCount===0&&gone.loaded===gone.releases&&gone.handle===null,'all habitat leases and prompt removed on world departure '+JSON.stringify(gone));
  await heap(s.id+'-departed');
 }
 await cdp.detach();
 const entire=await score();p.ok(entire.observed.length===prior.observed.length+expected&&entire.count===prior.count+expected&&entire.xp-prior.xp===(expansion?58:106),'all expected native observations, no new city creatures');
 // Inspect actual written slot then use actual normal Continue reload, not a
 // constructed upgrade sample. Every native discovery must survive.
 const persisted=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1'))?.rpgx?.journal?.codex?.filter(x=>x.startsWith('fauna-')));
 p.ok(persisted?.length===expected,'all native observations written to existing save slot');
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await wait(220);
 const next=p.getByRole('button',{name:'Continue',exact:true});if(phone)await next.tap();else await next.click();
 await p.waitForFunction(()=>VB.G.mode==='foot',null,{timeout:10000,polling:100});
 const restored=await score();p.ok(restored.observed.length===expected&&restored.xp===entire.xp&&restored.count===entire.count,'actual Continue restores all wildlife journal and XP');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
