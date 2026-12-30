// Review-only fixed camera on real native Kharuun placement runtime. No ordinary travel claim.
const assert = require('node:assert/strict');
const tag=process.argv[2],phone=process.argv.includes('phone'),candidate=tag==='candidate';
const sites=[
 ['glass','kharuun-front-salvage',487,-362.805,1.2,-8,.8],
 ['redscar','kharuun-front-water',1154,-214.28,2,7,.7],
];
require('./lib.cjs').run(async p=>{
 const errors=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/.test(m.text()))errors.push(m.text());});
 await p.evaluate(low=>{VB.G.quality=low?0:2;VB.remake();},phone);
 for(const [region,id,x,z,dx,dz,scale] of sites){
  await p.evaluate(async ({region,x,z,dx,dz})=>{
   const {G,P}=VB,{height}=await import('/js/khland.js');
   await VB.spawnAt(region,'kharuun');
   if(G.zone!=='kharuun'||G.mode!=='foot'||!P.alive)throw Error('registered recovery failed '+region);
   // Identical declared local fixed-camera fixture, not ordinary region travel.
   const px=x+dx,pz=z+dz,h=height(px,pz);
   P.body.p.set(px,h,pz);P.body.v.set(0,0,0);P.pos.set(px,h+1.1,pz);
   for(let i=0;i<75;i++){VB.env.t=.075;VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,30));}
  },{region,x,z,dx,dz});
  await p.waitForTimeout(900);
  const out=await p.evaluate(async ({id,x,z,dx,dz})=>{
   const {height}=await import('/js/khland.js'),{roots}=await import('/js/world.js');
   const {cam,env,renderer,G}=VB;
   env.t=.075;
   cam.fov=64;cam.updateProjectionMatrix();
   cam.position.set(x+dx,height(x+dx,z+dz)+1.9,z+dz);cam.lookAt(x,height(x,z)+2.4,z);cam.updateMatrixWorld(true);
   for(const e of document.body.children)if(e!==renderer.domElement&&!e.contains(renderer.domElement))e.style.visibility='hidden';
   VB.draw();
   let found=null;
   roots.kharuun.traverse(o=>{if(o.userData?.placementId===id&&Math.abs(o.position.x-x)<.1&&Math.abs(o.position.z-z)<.1){
    let draws=0,tris=0;o.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});
    found={asset:o.userData.assetVariantId,draws,tris,visible:o.visible,scale:o.scale.x};
   }});
   const r=renderer.info;
   return {id,zone:G.zone,quality:G.quality,found,camera:cam.position.toArray(),fov:cam.fov,
     draws:r.render.calls,triangles:r.render.triangles,geometries:r.memory.geometries,textures:r.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
  },{id,x,z,dx,dz});
  console.log(JSON.stringify({tag,profile:phone?'phone':'desktop',...out}));
  await p.shot('frontage-'+tag+'-'+(phone?'phone':'desktop')+'-'+id);
  p.ok(out.zone==='kharuun'&&out.quality===(phone?0:2),'exact native fixed camera and tier '+id);
  p.ok(candidate?out.found?.asset===id+(phone?'':'-high')&&out.found.draws===3&&out.found.visible&&out.found.scale===scale:out.found===null,'correct native asset visibility '+id);
  const caps=phone?{draws:210,triangles:1460000,geometries:550,textures:85,heapMiB:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heapMiB:245};
  for(const k of Object.keys(caps))p.ok(out[k]!==null&&out[k]<=caps[k],id+' fixed-camera '+k+' '+out[k]+'/'+caps[k]);
 }
 p.ok(!errors.length,'no shader errors '+JSON.stringify(errors));
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
