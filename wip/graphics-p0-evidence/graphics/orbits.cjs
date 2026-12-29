const {open}=require(process.cwd()+'/tests/lib.cjs');
const fs=require('node:fs');
const out='/workspace/scratch/graphics';
const tag=process.argv[2],q=Number(process.argv[3]??0);
(async()=>{
 const [b,p]=await open({w:800,h:450});
 try {
  await p.evaluate(async q=>{
   const {G}=VB;
   G.quality=q; VB.remake();
   VB.ui.close(); VB.begin(true, 1, false);
  },q);
  for (const id of ['kharuun','elyndra','chandra']) {
   await p.evaluate(async id=>{
    const {G,cam}=VB,{surfaceFor}=await import('/js/universe.js'),world=surfaceFor(id);
    const site=G.places.find(p=>p.zone===world.orbit&&p.spots?.spawn&&p.pads?.length);
    VB.spawnAt(site.id,world.orbit);
   },id);
   await p.settleScene();
   const data=await p.evaluate(async id=>{
    const {G,cam,renderer}=VB,{surfaceFor}=await import('/js/universe.js'),{roots}=await import('/js/world.js'),world=surfaceFor(id),r=world.celestial.radius;
    const globe=roots[G.zone].getObjectByName('local-planet-globe');
    const at=world.center.clone();cam.position.copy(at).addScaledVector(new cam.position.constructor(.08,.2,1).normalize(),r*3.1);
    cam.lookAt(at);cam.near=1;cam.far=130000;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
    const t=performance.now();VB.draw();gl.finish();
    const g=globe.geometry,m=performance.memory;
    return {world:id,zone:G.zone,quality:G.quality,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,sampleMs:performance.now()-t,heapMB:m?.usedJSHeapSize/1048576,bytes:Object.values(g.attributes).reduce((sum,a)=>sum+a.array.byteLength,0)+(g.index?.array.byteLength||0),mapBytes:globe.material.uniforms.uMap.value.image.data.byteLength};
   },id);
   console.log(JSON.stringify(data));
   await p.screenshot({path:out+'/'+tag+'-'+id+'.png',timeout:60000});
  }
  if(p.errs.length)throw Error(p.errs.join('\n'));
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
