// Review-only: existing named Glassway checkpoint, ordinary walk to real
// shop; matched ordinary-view Low/Medium/High, then actual merchant and exit.
const {run}=require('./lib.cjs');
const baseline=process.env.REVIEW_BASELINE==='1';
run(async p=>{
 await p.go(async()=>{VB.spawnAt('anchorage');const {placePlayer}=await import('/js/player.js');const u=await import('/js/compact-glassway.js');placePlayer(...u.GLASSWAY_ANCHOR,Math.PI);B.sim(.3);});
 const travel=async points=>{
  const r=await p.go(async points=>{
   let leg=0,n=0;while(VB.G.mode==='foot'&&leg<points.length&&n++<5000){
    const [x,z]=points[leg],dx=x-VB.P.pos.x,dz=z-VB.P.pos.z,d=Math.hypot(dx,dz);
    if(d<.4){B.key('KeyW',false);for(let i=0;i<5;i++)VB.step(.05);leg++;continue;}
    const yaw=Math.atan2(-dx,-dz),error=B.ang(VB.P.camYaw,yaw);B.look(-error/(.0022*VB.G.sens),0);B.key('KeyW',Math.abs(error)<.4);VB.step(.05);if(n%30===0)await new Promise(r=>setTimeout(r));
   }B.key('KeyW',false);return{legs:leg,mode:VB.G.mode,pos:VB.P.pos.toArray(),frames:n};
  },points);
  p.ok(r.legs===points.length&&r.mode==='foot','ordinary actual Glassway path');if(r.legs!==points.length||r.mode!=='foot')throw Error('Unreachable '+JSON.stringify(r));return r;
 };
 const plan=await p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayPath(u.glasswayMap(()=> 'street').find(q=>q.id==='glassway:market'));});
 await travel(plan);
 p.ok(/Glassway provisions/i.test(await p.evaluate(()=>B.prompt())),'actual named counter prompt');
 await p.evaluate(()=>{for(let n=0;n<8;n++){B.face(-1082,VB.P.pos.y,-1278,.65);VB.step(.05);}VB.draw();window.counterView={pos:VB.cam.position.clone(),q:VB.cam.quaternion.clone(),t:VB.env.t};});
 for(const q of [0,1,2]){
  const id=baseline||q===0?'storefront-provisions':q===1?'frontage-provisions-medium':'frontage-provisions-high';
  await p.evaluate(q=>{VB.G.quality=q;VB.remake();VB.step(.05);},q);
  await p.waitForFunction(async id=>{VB.step(.05);const u=await import('/js/compact-glassway.js');return u.glasswayStats().assets.includes(id);},id,{polling:100,timeout:15000});
  const metrics=await p.evaluate(async id=>{const u=await import('/js/compact-glassway.js');VB.env.t=counterView.t;VB.cam.position.copy(counterView.pos);VB.cam.quaternion.copy(counterView.q);VB.cam.updateMatrixWorld(true);VB.draw();const m=VB.renderer.info,s=u.glasswayStats();return{quality:VB.G.quality,assets:s.assets,facades:s.assets.filter(a=>a==='storefront-provisions'||a.startsWith('frontage-provisions')),draws:m.render.calls,ktris:Math.round(m.render.triangles/1000),geo:m.memory.geometries,tex:m.memory.textures,heap:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};},id);
  console.log('GLASSWAY VIEW',JSON.stringify(metrics));p.ok(metrics.facades.length===1&&metrics.facades[0]===id,'exact one approved skin '+id);
  p.ok(metrics.draws<=225&&metrics.ktris<=1460&&metrics.geo<=540&&metrics.tex<=100&&(metrics.heap===null||metrics.heap<=245),'unchanged desktop scene limits for actual view');
  await p.shot('glassway-tier-'+q);
 }
 await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});await p.waitForTimeout(300);
 p.ok(await p.getByText('Glassway Provisions',{exact:true}).count()>0,'same real merchant opens');await p.shot('glassway-existing-merchant');
 await p.evaluate(()=>{B.tap('Escape');B.sim(.2);});
 await travel(await p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayExit(VB.P.pos);}));
 await travel(await p.evaluate(async()=>{const {COMPACT_BOULEVARD}=await import('/js/connected-worlds-plan.js'),{districtGroundPath}=await import('/js/surface-path.js');const port=VB.G.places.find(p=>p.id==='anchorage'),route=[...COMPACT_BOULEVARD.points.slice(0,2)].reverse(),local=districtGroundPath(port,route.at(-1),[-1130,30,-1015],{radius:.65});return [...route.map(([x,y,z])=>[x,z]),...local.slice(1)];}));
 await p.waitForFunction(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayStats().assets.length===0;},null,{polling:100,timeout:10000});
 p.ok(await p.evaluate(async()=>{const {roots}=await import('/js/world.js');let n=0;roots.city.traverse(o=>{if(o.name==='storefront-provisions'||['storefront-provisions','frontage-provisions'].includes(o.userData.placementId))n++;});return n===0;}),'physical departure clears facade lease');
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
