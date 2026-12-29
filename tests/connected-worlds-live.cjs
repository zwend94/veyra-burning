// Full running game: no hidden roots or authoring substitutes. Candidate
// views and strict existing scene resource ceilings, exact six registrations,
// original fixed Dominion, actual native GLBs and real cleanup.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{open}=require('./lib.cjs');
const profile=process.argv[2]||'desktop',phone=profile==='phone',out=path.join(__dirname,'shots','connected-worlds-live',profile);
const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
(async()=>{fs.mkdirSync(out,{recursive:true});const [b,p]=await open(phone?{w:844,h:390,tap:true}:{w:960,h:540});
try{
 await p.startHalden();await p.sim(.4);
 // Read-only attribution: no forced GC or change to strict post-capture limits.
 const cdp=await p.context().newCDPSession(p);
 const preciseStart=await cdp.send('Runtime.getHeapUsage');
 const r=await p.evaluate(async phone=>{
  const {G,P,cam,renderer,env}=VB,{placePlayer}=await import('/js/player.js'),{roots}=await import('/js/world.js'),{streamCity}=await import('/js/city.js'),{updateSurfaceRoads}=await import('/js/surface-network.js'),{GLASSWAY_ANCHOR,glasswayStats}=await import('/js/compact-glassway.js'),{ALL_COMPACT_PARCELS}=await import('/js/connected-worlds-plan.js');
  G.quality=phone?0:2;VB.remake();VB.spawnAt('anchorage');placePlayer(...GLASSWAY_ANCHOR,0);env.t=.18;env.force=0;
  for(let i=0;i<25;i++){VB.step(1/30);await new Promise(r=>setTimeout(r,25));}
  for(let i=0;i<150&&glasswayStats().pending;i++)await new Promise(r=>setTimeout(r,50));
  const anchors=Object.fromEntries(Object.keys(ALL_COMPACT_PARCELS).map(id=>{const a=G.places.find(q=>q.id===id);return[id,[a.x,a.y,a.z]];}));
  const mounted=glasswayStats();if(mounted.assets.length!==(phone?3:5))throw Error('Full scene native assets absent: '+JSON.stringify(mounted));
  if(!roots.city.visible)throw Error('City hidden');
  const scenes={},owners=new Map();
  let retainedCaptureChars=0;const rawHeap=()=>performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null;
  for(const place of G.places)if(place.group)owners.set(place.group,'district:'+place.id);
  for(const v of G.vehicles)if(v.group)owners.set(v.group,'craft:'+(v.type||'other'));
  const original=renderer.renderBufferDirect;let dispatch=null;
  renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
   const before=renderer.info.render.calls;original.apply(this,arguments);if(!dispatch)return;
   const diff=renderer.info.render.calls-before;if(!diff)return;let node=object,owner='';
   for(;node;node=node.parent){if(owners.has(node)){owner=owners.get(node);break;}if(!owner&&node.name)owner=node.name;}
   const key=(camera===cam?'color':'other')+'|'+(owner||object.type)+'|'+(material?.type||'?');dispatch[key]=(dispatch[key]||0)+diff;
  };
  const frame=(name,eye,look)=>{
   const V=P.pos.constructor;cam.position.set(...eye);cam.lookAt(...look);cam.updateMatrixWorld();streamCity(new V(...eye),true);updateSurfaceRoads(new V(...eye),G.quality);dispatch={};VB.draw();const breakdown=Object.entries(dispatch).sort((a,b)=>b[1]-a[1]).slice(0,25);dispatch=null;
   const preCaptureHeapMB=rawHeap(), image=renderer.domElement.toDataURL('image/png');retainedCaptureChars+=image.length;
   const postCaptureHeapMB=rawHeap();
   scenes[name]={image,metrics:{draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:postCaptureHeapMB},captureDiagnostic:{preCaptureHeapMB,postCaptureHeapMB,retainedCaptureChars,currentCaptureChars:image.length},breakdown};
  };
  frame('street',[-1120,35,-1252],[-1046,43,-1252]);frame('interior',[-1082,39,-1263],[-1082,39,-1277]);
  // Use the normal game flight lifecycle as the existing global budget fixture.
  VB.spawnAt('anchorage');const ship=G.vehicles.find(v=>v.owned),V=P.pos.constructor,eye=new V(-560,660,-2300),look=new V(-1280,70,-1280);if(!ship)throw Error('owned ship unavailable');
  VB.enter(ship);G.mode='fly';ship.pos.copy(eye);ship.q.setFromRotationMatrix(ship.group.matrixWorld.clone().lookAt(eye,look,new V(0,1,0)));ship.vel.copy(look).sub(eye).setLength(60);ship.thr=.6;for(let i=0;i<40;i++)VB.step(1/30);
  const flightCamera=cam.position.toArray();frame('aerial',flightCamera,look.toArray());G.mode='foot';
  // Real place and camera at full authored elevations for every relocated district.
  for(const id of Object.keys(anchors)){VB.spawnAt(id);for(let i=0;i<20;i++)VB.step(1/30);const [x,y,z]=anchors[id];frame(id,[x+40,y+5,z+45],[x-20,y+6,z-20]);}
  VB.spawnAt('halden');for(let i=0;i<20;i++)VB.step(1/30);const after=glasswayStats();if(after.assets.length)throw Error('Native facade leases retained far from compact frontage');
  renderer.renderBufferDirect=original;return{anchors,mounted,after,scenes};
 },phone);
 const preciseEnd=await cdp.send('Runtime.getHeapUsage');await cdp.detach();
 r.captureDiagnostic={preciseStart,preciseEnd};
 let fail=false;
 for(const [name,v] of Object.entries(r.scenes)){fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(v.image.split(',')[1],'base64'));delete v.image;v.over=Object.keys(limits).filter(k=>v.metrics[k]!=null&&v.metrics[k]>limits[k]);if(v.over.length)fail=true;}
 fs.writeFileSync(path.join(out,'metrics.json'),JSON.stringify(r,null,2));console.log(JSON.stringify(r));
 assert.deepEqual(r.anchors,{anchorage:[-1120,30,-1120],glass:[-1120,60,-1440],collegium:[-1440,120,-1760],canopy:[-1760,240,-1760],pier:[-1440,150,-800],ward:[-2080,150,-1760]});
 assert.equal(p.errs.length,0);if(fail)throw Error('Unchanged scene resource ceiling exceeded; do not release');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
