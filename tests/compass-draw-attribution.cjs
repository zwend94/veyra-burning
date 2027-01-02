// Read-only actual renderer ownership profile, same verified default phone
// camera at the canonical cantina approach. No budget or runtime mutations.
const assert=require('node:assert/strict'),path=require('node:path');
require('./lib.cjs').run(async p=>{
 await p.evaluate(async()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=500;await VB.spawnAt('halden');});await p.settleScene();
 await p.evaluate(async()=>{const {placePlayer}=await import('/js/player.js'),at=VB.G.api.spot('cantinaOut');placePlayer(at.x,at.y,at.z,0);for(let i=0;i<30;i++)VB.step(1/30);});
 await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 for(const f of ['pilot.js','talkkit.js'])await p.addScriptTag({path:path.join(__dirname,f)});await p.waitForFunction(()=>window.H,null,{timeout:20000,polling:100});
 await p.evaluate(()=>{VB.cam.position.set(160,4.9,143);VB.cam.lookAt(160,4.8,125);VB.cam.updateMatrixWorld();VB.draw();});await p.screenshot({path:'tests/shots/compass-profile-existing-wide.png'});
 const result=await p.evaluate(async()=>{
 const {G,P,cam,renderer}=VB,at=G.api.spot('cantinaOut');B.face(160,2.5,112,1);for(let i=0;i<30;i++)VB.step(1/30);
 const direct=renderer.renderBufferDirect,owners=new Map(),tags=new Map(G.places.filter(q=>q.group).map(q=>[q.group,'place:'+q.id]));
 for(const [id,n]of Object.entries(G.npcs))if(n.group)tags.set(n.group,'npc:'+id);
 for(const e of G.ents||[])if(e.group)tags.set(e.group,'ent:'+e.type);
 tags.set((await import('/js/crowd.js')).crowdRoot,'crowd-batch');
 const rootNames=o=>{const names=[];for(let q=o;q;q=q.parent){if(q.name)names.push(q.name);if(tags.has(q))return [...names,tags.get(q)].join('/');}return names.join('/')||'scene';};
 renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
   const before=renderer.info.render.calls,r=direct.call(this,camera,scene,geometry,material,object,group),delta=renderer.info.render.calls-before;
   if(delta>0){const pass=material.isMeshDepthMaterial||material.isMeshDistanceMaterial?'shadow':'color';const owner=rootNames(object),key=pass+' | '+owner+' | '+(object.name||object.type);
      owners.set(key,(owners.get(key)||0)+delta);}
   return r;
 };
 try{VB.draw();}finally{renderer.renderBufferDirect=direct;}
 return {pos:P.pos.toArray(),at:at.toArray(),cam:cam.position.toArray(),fov:cam.fov,draws:renderer.info.render.calls,quality:G.quality,owners:[...owners].sort((a,b)=>b[1]-a[1])};
 });
 assert.ok(Math.hypot(result.pos[0]-result.at[0],result.pos[2]-result.at[2])<1.5);assert.equal(result.quality,0);assert.ok(Math.hypot(result.cam[0]-160.5,result.cam[1]-1.9055969921725717,result.cam[2]-139.68896114889571)<.15,'exact failed ordinary touch camera, not different framing');
 console.log('COMPASS_OWNER_PROFILE '+JSON.stringify(result));
 console.log('COMPASS_EXISTING_DRAW_LIMIT '+JSON.stringify({limit:210,actual:result.draws,pass:result.draws<=210}));
 assert.equal(p.errs.length,0);
},{w:844,h:390,touch:true,tap:true}).catch(e=>{console.error(e);process.exitCode=1});
