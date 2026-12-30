// Review-only: existing named Glassway checkpoint, ordinary walk to real
// shop; matched ordinary-view Low/Medium/High, then actual merchant and exit.
const {run}=require('./lib.cjs');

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
 const trace=await p.evaluate(async()=>{
  const u=await import('/js/compact-glassway.js'),l=await import('/js/asset-library.js');
  const results=[],sample=()=>({assets:u.glasswayStats().assets.filter(a=>a==='storefront-provisions'||a.startsWith('frontage-provisions')),camera:VB.cam.position.toArray(),zone:VB.G.zone,quality:VB.G.quality,leases:l.assetResources().leases});
  for(const [q,id] of [[0,'storefront-provisions'],[1,'frontage-provisions-medium']]){
   VB.G.quality=q;VB.remake();let seen=false,after=0,frames=[];
   for(let i=0;i<100;i++){
    VB.step(.05);const pre=sample();VB.draw();const post=sample();
    if(!seen&&(pre.assets.includes(id)||post.assets.includes(id))){seen=true;after=0;}
    if(seen){frames.push({i,pre,post});after++;}
    else if(i%10===0)frames.push({i,pre,post});
    if(after>=8)break;
    await new Promise(r=>setTimeout(r,50));
   }
   results.push({q,id,seen,frames,stable:seen&&frames.slice(-8).length===8&&frames.slice(-8).every(f=>f.pre.assets.length===1&&f.pre.assets[0]===id&&f.post.assets.length===1&&f.post.assets[0]===id)});
  }
  return results;
 });
 console.log('PROVISIONS MEDIUM FRAME TRACE',JSON.stringify(trace));
 for(const r of trace)p.ok(r.stable,'eight consecutive actual game step and draw frames preserve exactly one expected '+r.id);
 await p.shot('provisions-medium-settle');
 await p.evaluate(()=>{B.tap('KeyE');B.sim(.2);});await p.waitForTimeout(300);
 p.ok(await p.getByText('Glassway Provisions',{exact:true}).count()>0,'same real merchant opens');await p.shot('glassway-existing-merchant');
 await p.evaluate(()=>{B.tap('Escape');B.sim(.2);});
 await travel(await p.evaluate(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayExit(VB.P.pos);}));
 await travel(await p.evaluate(async()=>{const {COMPACT_BOULEVARD}=await import('/js/connected-worlds-plan.js'),{districtGroundPath}=await import('/js/surface-path.js');const port=VB.G.places.find(p=>p.id==='anchorage'),route=[...COMPACT_BOULEVARD.points.slice(0,2)].reverse(),local=districtGroundPath(port,route.at(-1),[-1130,30,-1015],{radius:.65});return [...route.map(([x,y,z])=>[x,z]),...local.slice(1)];}));
 await p.waitForFunction(async()=>{const u=await import('/js/compact-glassway.js');return u.glasswayStats().assets.length===0;},null,{polling:100,timeout:10000});
 p.ok(await p.evaluate(async()=>{const {roots}=await import('/js/world.js');let n=0;roots.city.traverse(o=>{if(o.name==='storefront-provisions'||['storefront-provisions','frontage-provisions'].includes(o.userData.placementId))n++;});return n===0;}),'physical departure clears facade lease');
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
