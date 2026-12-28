// Same exact registered orbits, radius-scaled camera and star for before/after.
// This is an isolated rendered art fixture, not an ordinary flight acceptance.
const path=require('node:path'),{open}=require('./lib.cjs');
(async()=>{
 const phone=process.argv.includes('phone'),[b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone});
 try{
  await p.startHalden();const mode=process.argv.includes('before')?'before':'after';
  for(const id of ['elyndra','chandra','habes']){
   const result=await p.evaluate(async id=>{
    const {G,P,cam}=VB,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor(id),site=G.places.find(q=>q.zone===planet.orbit&&q.spots?.spawn);
    if(!site)throw Error('No native orbital recovery site: '+id);
    const foot=[];
    for(const local of G.places.filter(q=>q.zone===planet.orbit&&q.spots?.spawn&&q.pads?.length)){
      VB.spawnAt(local.id,planet.orbit);for(let i=0;i<12;i++)VB.step(1/30);
      const d=cam.position.distanceTo(planet.celestial.position),h=Math.sqrt(Math.max(0,d*d-planet.celestial.radius**2));
      foot.push({site:local.id,far:cam.far,horizon:Math.round(h),clips:cam.far<h});
    }
    VB.spawnAt(site.id,planet.orbit);for(let i=0;i<12;i++)VB.step(1/30);
    // Enter the real owned ship and let the existing launch path settle;
    // the ordinary flight camera establishes its production projection.
    const craft=G.vehicles.find(v=>v.owned);VB.enter(craft);
    for(let i=0;i<250&&G.mode!=='fly';i++)VB.step(1/30);
    for(let i=0;i<30;i++)VB.step(1/30);
    if(G.mode!=='fly'||cam.far<planet.celestial.radius*4)throw Error('Flight camera did not settle');
    // View from the same direction and apparent radius on each true planet.
    const V=P.pos.constructor,r=planet.celestial.radius,center=planet.celestial.position;
    cam.position.copy(center).addScaledVector(new V(.08,.2,1).normalize(),r*3.1);cam.lookAt(center);cam.updateMatrixWorld();VB.draw();
    const {zoneRoot}=await import('/js/world.js'),globe=zoneRoot(planet.orbit).getObjectByName('local-planet-globe');if(!globe)throw Error('Missing actual local globe');
    return {id,zone:G.zone,entryRadius:planet.entryRadius,site:site.id,foot,flightFar:cam.far,draws:VB.renderer.info.render.calls};
   },id);
   console.log(JSON.stringify(result));await p.screenshot({path:path.join(__dirname,'shots',`orbital-${mode}-${id}-${phone?'phone':'desktop'}.png`)});
   await p.evaluate(async id=>{const {P,cam}=VB,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor(id),V=P.pos.constructor,r=planet.celestial.radius,dir=new V(.08,.2,1).normalize(),center=planet.celestial.position;
    cam.position.copy(center).addScaledVector(dir,r*1.16);cam.lookAt(center.clone().addScaledVector(new V(.92,0,-.073),r*.65));cam.updateMatrixWorld();VB.draw();},id);
   await p.screenshot({path:path.join(__dirname,'shots',`approach-${mode}-${id}-${phone?'phone':'desktop'}.png`)});
  }
  if(p.errs.length)process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
