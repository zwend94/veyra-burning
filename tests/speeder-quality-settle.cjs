// Controlled Chandra diagnostic (run with --baseline on the original single-tier models).
// Both variants receive identical simulation ticks/camera and queue waits.
const {run,rendererName}=require('./lib.cjs');
const baseline=process.argv.includes('--baseline');
run(async p=>{
 console.log('GPU',await rendererName(p));
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.orbit=VB.G.flags.flown=1;VB.G.quality=0;VB.remake();VB.missions.start();await VB.spawnAt('chandra-votive','chandra')});
 await p.settleScene();
 await p.evaluate(async()=>{const {height}=await import('/js/chandra-data.js');VB.P.body.p.set(-40,height(-40,118)+.15,118);VB.P.pos.copy(VB.P.body.p);VB.P.body.v.set(0,0,0);VB.env.t=.12;VB.env.force=0});
 for(let i=0;i<40;i++){await p.sim(.18);await p.waitForTimeout(75)}
 await p.evaluate(()=>{window.__v=VB.G.vehicles.find(v=>v.type==='transport-speeder-runabout'); if(!__v)throw Error('native runabout not promoted');window.__initial=__v.pos.toArray();window.__previous=__v.transportVisual.lease.scene;VB.env.t=.12;VB.env.force=0});
 for(const q of [0,1,2,0]){
  const result=await p.evaluate(async ({q,baseline})=>{
   const {assetResources}=await import('/js/asset-library.js');
   const {G,cam,renderer,env}=VB,v=__v,C=cam.position.constructor;
   const anchor=()=>{const pos=v.pos.clone();cam.position.copy(pos).add(new C(4.3,2.5,-5.7).applyAxisAngle(new C(0,1,0),v.yaw??v.group.rotation.y));cam.lookAt(pos.clone().add(new C(0,.25,0)));cam.updateMatrixWorld();env.t=.12;env.force=0};
   const pause=ms=>new Promise(r=>setTimeout(r,ms));
   const expected=baseline||q===0?'speeder-runabout':'speeder-runabout-'+(q===1?'medium':'high');
   const waitIdle=async()=>{let streak=0,last='';for(let i=0;i<100;i++){const a=assetResources();const sig=JSON.stringify([a.resident,a.leases,a.bytes,v.transportVisual.id]);if(!a.loading&&!a.queued&&v.transportVisual.id===expected&&sig===last)streak++;else streak=0;if(streak>=3)return true;last=sig;await pause(100)}return false};
   G.quality=q;VB.remake();
   // Exactly 180 steps before sampling on both trees, even if a lease is ready early.
   for(let i=0;i<30;i++){for(let j=0;j<6;j++)VB.step(1/30);anchor();await pause(80)}
   const settle1=await waitIdle();
   // Same twelve trailing simulation steps on each tree; then await only queues.
   for(let i=0;i<12;i++)VB.step(1/30);anchor();const settle2=await waitIdle();
   const root=v.transportVisual.lease.scene, prev=__previous;
   const info=renderer.info, original=renderer.renderBufferDirect;
   const owners=new Map();
   let modelDraws=0,modelTris=0;
   const isIn=(obj,ancestor)=>{for(let x=obj;x;x=x.parent)if(x===ancestor)return true;return false};
   const tags=new Map(G.places.filter(x=>x.group).map(x=>[x.group,'place:'+x.id]));for(const [id,n] of Object.entries(G.npcs))if(n.group)tags.set(n.group,'npc:'+id);
   renderer.renderBufferDirect=function(camera,scene,geo,mat,obj,group){
    const calls=info.render.calls,tris=info.render.triangles,ret=original.call(this,camera,scene,geo,mat,obj,group);
    const dc=info.render.calls-calls,dt=info.render.triangles-tris;if(dc>0){
     if(isIn(obj,root)){modelDraws+=dc;modelTris+=dt;}
     let owner='scene';for(let x=obj;x;x=x.parent)if(tags.has(x)){owner=tags.get(x);break}
     const key=(mat.isMeshDepthMaterial||mat.isMeshDistanceMaterial?'shadow':'color')+'|'+owner+'|'+(obj.name||obj.type);
     owners.set(key,(owners.get(key)||0)+dc);
    }return ret;
   };
   try{VB.draw()}finally{renderer.renderBufferDirect=original}
   let primitives=0;root.traverse(o=>{if(o.isMesh)primitives+=o.geometry.groups.length||1});
   __previous=root;
   return {q,expected,zone:G.zone,mode:G.mode,time:G.time,player:VB.P.pos.toArray(),camera:cam.position.toArray(),primitives,id:v.transportVisual.id,same:G.vehicles.includes(v),parking:v.pos.distanceTo(new C(...__initial)),previousReleased:prev===root||!prev.parent,settle1,settle2,assets:assetResources(),npcCount:Object.keys(G.npcs).length,vehCount:G.vehicles.length,draws:info.render.calls,ktris:Math.round(info.render.triangles/1000),geometries:info.memory.geometries,textures:info.memory.textures,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,modelDraws,modelTris,gl:renderer.getContext().getError(),owners:[...owners].sort((a,b)=>b[1]-a[1]).slice(0,15)}
  },{q,baseline});
  console.log('MATCHED',JSON.stringify(result));
  p.ok(result.id===result.expected&&result.same&&result.parking<.01&&result.previousReleased&&result.settle1&&result.settle2&&result.primitives===2&&result.modelDraws>0&&!result.gl,'identical ticks and native quality/lease settle');
  p.ok(result.draws<=225&&result.ktris<=1460&&result.geometries<=540&&result.textures<=100&&(result.heap===null||result.heap<=245),'unchanged full-view ceilings');
 }
 await p.evaluate(async()=>{await VB.spawnAt('halden','city')});
 p.ok(await p.evaluate(()=>!VB.G.vehicles.some(v=>v.type==='transport-speeder-runabout')&&__v.transportVisual.closed),'departure releases promoted model');
 p.ok(!p.errs.length,'no page errors');
},{w:960,h:540,freePointer:true}).catch(e=>{console.error(e);process.exit(1)})
