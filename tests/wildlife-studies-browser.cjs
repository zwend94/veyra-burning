// Native field boards through ordinary movement and key/touch interaction;
// two genuine observations, a decision, one reward and actual Continue.
const path=require('node:path'),assert=require('node:assert/strict');
const phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const wait=ms=>p.waitForTimeout(ms),press=async k=>{const s='.sheeted [data-k="'+k+'"]';if(phone)await p.tap(s);else await p.click(s);await wait(160);};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await wait(180);};
 const studies=await p.evaluate(()=>import('/js/wildlife-studies.js').then(m=>Object.values(m.FIELD_STUDIES)));
 const board=async d=>{
  await p.evaluate(({zone,place})=>VB.spawnAt(place,zone),d);await p.settleScene();await p.sim(1);
  const info=await p.evaluate(async()=>{const {fieldStudyBoard}=await import('/js/work-boards.js'),s=fieldStudyBoard();return s&&{pos:s.pos.toArray(),visible:s.group.visible,label:s.handle.label,zone:s.zone};});
  assert.ok(info?.visible&&info.zone===d.zone,d.zone+' board visible at arrival: '+JSON.stringify(info));
  const walked=await p.evaluate(async info=>{const V=VB.P.pos.constructor,pilot=await PILOT,target=new V(...info.pos),ok=()=>B.prompt().includes(info.label);return await pilot.walk(()=>target,ok,45)&&ok();},info);
  p.ok(walked,d.zone+' ordinary walk and visible ledger prompt');assert.ok(walked);
  await p.shot('field-ledger-'+tag+'-'+d.zone);
  const r=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>r[k]!=null&&r[k]<=lim[k]),d.zone+' unchanged strict board scene limits '+JSON.stringify(r));
  const baseline=await p.evaluate(async()=>{const w=(await import('/js/work-boards.js')).fieldStudyBoard(),visible=w.group.visible,root=(await import('/js/world.js')).roots[VB.G.zone],draws=new Map(),restore=[];
   // Diagnostic only at the exact already-tested camera: count actual renderer
   // submissions by existing zone group, never change the official verdict.
   if(VB.G.zone==='kharuun')root.traverse(o=>{if(!o.isMesh)return;let top=o;while(top.parent&&top.parent!==root)top=top.parent;
    const k=root.children.indexOf(top),old=o.onBeforeRender;restore.push([o,old]);o.onBeforeRender=function(...args){draws.set(k,(draws.get(k)||0)+1);return old.apply(this,args);};});
   let n;try{w.group.visible=false;VB.draw();n=VB.renderer.info.render.calls;}finally{w.group.visible=visible;for(const [o,f] of restore)o.onBeforeRender=f;VB.draw();}
   return {withoutBoard:n,groups:[...draws].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([i,c])=>{const o=root.children[i];return{i,c,name:o?.name,type:o?.type,position:o?.position.toArray()};})};
  });
  console.log('BOARD-DRAW-ATTRIBUTION',d.zone,'matched full',r.draws,JSON.stringify(baseline));
  await use();p.ok(await p.locator('.sheeted').count()===1,d.zone+' ordinary input opens field ledger');
  assert.ok(await p.locator('.sheeted').count());
 };
 for(const d of studies){
  await board(d);await press('accept-survey');
  p.ok(await p.locator('.sheeted [data-k="survey-answer-0"]').count()===0,d.zone+' incomplete observations prevent any reward');
  await press('survey-track-0');p.ok(await p.evaluate(d=>VB.G.waypoint?.zone===d.zone&&VB.G.waypoint.label.includes(d.species[0].name),d),d.zone+' first dry observation route marked');
  await press('close');await p.sim(.1);
  await p.evaluate(()=>VB.spawnAt('halden','city'));await p.settleScene();await p.sim(.8);
  p.ok(await p.evaluate(async()=>{const W=await import('/js/work-boards.js');return !W.fieldStudyBoard()&&!VB.G.handles.some(h=>h.label?.includes('read field ledger'));}),d.zone+' ledger and handle disposed on departure');
 }
 const d=studies.find(x=>x.zone==='kharuun');
 for(let i=0;i<d.species.length;i++){
  const s=d.species[i],goal=i===0?[-134,-90]:[1800.7886380844354,552.1459935421774],start=i===0?[-109,-90]:[1825.3082700945163,557.0232515925807];
  await p.evaluate(async({s,goal,start,i})=>{VB.spawnAt(i?'aureate-terrace':'ashwater',s.zone);const t=(await import('/js/universe.js')).surfaceFor(s.zone).terrain;VB.P.body.p.set(start[0],t(...start)+.05,start[1]);VB.P.body.v.set(0,0,0);VB.P.pos.copy(VB.P.body.p).y+=1.1;VB.P.camYaw=Math.atan2(start[0]-goal[0],start[1]-goal[1]);VB.P.camPitch=0;},{s,goal,start,i});
  await p.settleScene();await p.sim(.2);
  let live=false;for(let n=0;n<90;n++){live=await p.evaluate(async s=>{const a=(await import('/js/planetary-wildlife.js')).planetaryWildlifeStatus();return a.active===s.id&&a.animals.length>0&&a.animals.every(x=>x.loaded);},s);if(live)break;await wait(200);}assert.ok(live,s.id+' GLB actually leased');
  const moved=await p.evaluate(async goal=>{const V=VB.P.pos.constructor,t=(await import('/js/universe.js')).surfaceFor('kharuun').terrain,target=new V(goal[0],t(...goal),goal[1]),pilot=await PILOT;return pilot.walk(()=>target,()=>Math.hypot(VB.P.pos.x-target.x,VB.P.pos.z-target.z)<2,45);},goal);
  assert.ok(moved,s.id+' ordinary approach');await p.sim(.8);
  for(let k=0;k<12&&!await p.evaluate(s=>B.prompt().includes('Observe '+s.name),s);k++)await p.sim(.5);
  assert.ok(await p.evaluate(s=>B.prompt().includes('Observe '+s.name),s),s.id+' visible wildlife prompt');
  await use();await p.sim(3);await wait(50);
  p.ok(await p.evaluate(async s=>(await import('/js/journal.js')).unlocked('fauna-'+s.id),s),s.id+' actual field evidence');
 }
 await board(d);
 const before=await p.evaluate(()=>({credits:VB.G.credits,xp:VB.G.rpg.xp}));
 await press('survey-answer-1');p.ok(await p.evaluate(before=>VB.G.credits===before.credits&&VB.G.rpg.xp===before.xp,before),'incorrect ecological decision grants nothing');
 await press('survey-answer-0');const paid=await p.evaluate(()=>({credits:VB.G.credits,xp:VB.G.rpg.xp}));
 p.ok(paid.credits-before.credits===d.credits&&paid.xp-before.xp===20,'real survey reward '+JSON.stringify(paid));
 p.ok(await p.locator('.sheeted [data-k="survey-answer-0"]').count()===0,'duplicate report unavailable');await p.shot('reported-field-survey-'+tag);
 await press('close');await p.sim(.1);
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await wait(220);
 const next=p.getByRole('button',{name:'Continue',exact:true});if(phone)await next.tap();else await next.click();
 await p.waitForFunction(()=>VB.G.mode==='foot',null,{timeout:10000,polling:100});
 p.ok(await p.evaluate(async d=>{const J=await import('/js/journal.js');return J.unlocked(d.accepted)&&d.species.every(s=>J.unlocked('fauna-'+s.id))&&VB.G.flags.granted?.[d.reward]===1;},d),'ordinary Continue retains accepted study, observations and claim flag');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
