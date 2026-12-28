// Same exact registered orbits, radius-scaled camera and star for before/after.
// This is an isolated rendered art fixture, not an ordinary flight acceptance.
const path=require('node:path'),{open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:960,h:540,touch:process.argv.includes('phone')});
 try{
  await p.startHalden();const mode=process.argv.includes('before')?'before':'after';
  for(const id of ['elyndra','chandra','habes']){
   const result=await p.evaluate(async id=>{
    const {G,P,cam}=VB,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor(id),site=G.places.find(q=>q.zone===planet.orbit&&q.spots?.spawn);
    if(!site)throw Error('No native orbital recovery site: '+id);
    VB.spawnAt(site.id,planet.orbit);for(let i=0;i<45;i++)VB.step(1/30);
    // View from the same direction and apparent radius on each true planet.
    const V=P.pos.constructor,r=planet.celestial.radius,center=planet.celestial.position;
    cam.position.copy(center).addScaledVector(new V(.08,.2,1).normalize(),r*3.1);cam.lookAt(center);cam.updateMatrixWorld();VB.draw();
    const globe=VB.scene.getObjectByName('local-planet-globe');if(!globe)throw Error('Missing actual local globe');
    return {id,zone:G.zone,entryRadius:planet.entryRadius,site:site.id,draws:VB.renderer.info.render.calls};
   },id);
   console.log(JSON.stringify(result));await p.screenshot({path:path.join(__dirname,'shots',`orbital-${mode}-${id}.png`)});
  }
  if(p.errs.length)process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
