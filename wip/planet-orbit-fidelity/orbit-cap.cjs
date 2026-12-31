// Matched orbit captures: same star-relative view direction and radius-scaled distance on every planet.
const path=require('node:path'),repo=process.env.REPO||path.join(__dirname,'../..');
const {open}=require(path.join(repo,'tests/lib.cjs'));
const out=process.argv[2],tiers=(process.argv[3]||'0,1,2,3').split(',').map(Number),ids=(process.argv[4]||'veyra,kharuun,elyndra,chandra,habes').split(','),views=(process.argv[5]||'far,mid,arrival,entry,night').split(',');
const phone=!!process.env.PHONE;
(async()=>{for(const q of tiers){
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,init:[`localStorage.setItem('veyra-burning-set',JSON.stringify({quality:${q}}))`]});
 try{await p.startHalden();
  await p.evaluate(()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.flags.orbit=1;VB.missions.start?.();});
  await p.addStyleTag({content:'body>*:not(canvas#view){visibility:hidden!important}'});
  for(const id of ids){
   await p.evaluate(async id=>{const {G}=VB,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor(id==='veyra'?'city':id),zone=planet.orbit;
    const site=zone==='space'?{id:'cinder'}:G.places.find(x=>x.zone===zone&&x.spots?.spawn&&x.pads?.length)||G.places.find(x=>x.zone===zone&&x.spots?.spawn);
    if(G.veh){VB.spawnAt(site.id,zone);}else VB.spawnAt(site.id,zone);
    for(let i=0;i<20;i++){VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,30));}
    const craft=G.vehicles.find(v=>v.owned);if(craft){VB.enter(craft);for(let i=0;i<300&&G.mode!=='fly';i++)VB.step(1/30);}
    for(let i=0;i<40;i++){VB.step(1/30);if(i%8===0)await new Promise(r=>setTimeout(r,30));}
   },id);
   await p.waitForTimeout(400);
   for(const view of views){
    const s=await p.evaluate(async([id,view])=>{const {G,cam,renderer,THREE}=VB,{surfaceFor}=await import('/js/universe.js'),{STAR}=await import('/js/celestial.js');
     const planet=surfaceFor(id==='veyra'?'city':id),V=cam.position.constructor;
     const center=planet.center.clone(),R=id==='veyra'?36000:planet.celestial.radius;
     const sun=new V(STAR.dir.x,STAR.dir.y,STAR.dir.z),side=new V(0,1,0).cross(sun).normalize();
     const dir=sun.clone().multiplyScalar(view==='night'?-.55:.8).addScaledVector(side,view==='night'?.83:.55).add(new V(0,.22,0)).normalize();
     const dist=view==='far'||view==='night'?R*2.6:view==='mid'?R*1.45:view==='arrival'?R+1550:R+520;
     cam.position.copy(center).addScaledVector(dir,dist);
     const near=view==='arrival'||view==='entry';
     let aim=center.clone();
     if(near){ // look toward the horizon, pitched down, as a ship flying in would
       const up=dir.clone(),fwd=side.clone().addScaledVector(up,-side.dot(up)).normalize();
       const horizon=Math.acos(Math.min(1,R/dist));
       aim=cam.position.clone().addScaledVector(fwd,1000*Math.cos(horizon+.12)).addScaledVector(up,-1000*Math.sin(horizon+.12));cam.up.copy(up);}
     else cam.up.set(0,1,0);
     cam.far=130000;cam.updateProjectionMatrix();cam.lookAt(aim);cam.updateMatrixWorld();VB.draw();
     const i=renderer.info;cam.up.set(0,1,0);
     return {zone:G.zone,mode:G.mode,draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
    },[id,view]);
    await p.screenshot({path:path.join(out,`${phone?'phone-':''}q${q}-${id}-${view}.png`)});
    console.log(q,id,view,JSON.stringify(s));
   }
  }
  if(p.errs.length)console.log('ERRS',p.errs.length);
 }finally{await b.close();}
}})().catch(e=>{console.error(e);process.exit(1)});
