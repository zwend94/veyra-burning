// Review-only fixed-eye ordinary native scenic actors; recovery/position fixtures are explicit.
const tag=process.argv[2],phone=process.argv.includes('phone'),candidate=tag==='candidate';
const sites=[
 ['ashwater','civilian-elder','market-vendor',-12,16,3,-2],
 ['ashwater','civilian-mechanic','dockhand',-45,-13,5,2],
 ['irongrave','civilian-porter',null,504,410,-3,3],
 ['highwater-court','civilian-scholar',null,1971,548,-3,4],
];
require('./lib.cjs').run(async p=>{
 const errors=[];p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/.test(m.text()))errors.push(m.text());});
 await p.evaluate(low=>{VB.G.quality=low?0:2;VB.remake();},phone);
 for(const [region,id,old,x,z,dx,dz] of sites){
  await p.evaluate(async ({region,x,z,dx,dz})=>{
   const {G,P}=VB,{height}=await import('/js/khland.js');await VB.spawnAt(region,'kharuun');
   if(G.zone!=='kharuun'||G.mode!=='foot'||!P.alive)throw Error('registered recovery failed '+region);
   const px=x+dx,pz=z+dz,h=height(px,pz);
   P.body.p.set(px,h,pz);P.body.v.set(0,0,0);P.pos.set(px,h+1.1,pz);
   for(let i=0;i<75;i++){VB.env.t=.075;VB.step(1/30);if(i%5===0)await new Promise(r=>setTimeout(r,30));}
  },{region,x,z,dx,dz});
  await p.waitForTimeout(900);
  const capture=async (name,advance=false)=>p.evaluate(async ({id,old,x,z,dx,dz,advance})=>{
    const {height}=await import('/js/khland.js'),{roots}=await import('/js/world.js'),{cam,env,renderer,G}=VB;
    if(advance)for(let i=0;i<18;i++)VB.step(1/30);
    env.t=.075;cam.fov=64;cam.updateProjectionMatrix();
    cam.position.set(x+dx,height(x+dx,z+dz)+1.7,z+dz);cam.lookAt(x,height(x,z)+1.0,z);cam.updateMatrixWorld(true);
    for(const e of document.body.children)if(e!==renderer.domElement&&!e.contains(renderer.domElement))e.style.visibility='hidden';
    VB.draw();let found=null,pose=[];
    roots.kharuun.traverse(o=>{if([id,old].includes(o.userData?.placementId)&&o.userData?.placementId&&Math.abs(o.position.x-x)<.1&&Math.abs(o.position.z-z)<.1){
      let draws=0,tris=0;o.traverse(m=>{if(m!==o)pose.push(...m.position.toArray(),...m.quaternion.toArray(),...m.scale.toArray());if(m.isMesh){draws++;tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});
      found={placement:o.userData.placementId,asset:o.userData.assetVariantId,draws,tris,visible:o.visible};
    }});
    const r=renderer.info;return {id,zone:G.zone,quality:G.quality,found,pose,camera:cam.position.toArray(),fov:cam.fov,
      draws:r.render.calls,triangles:r.render.triangles,geometries:r.memory.geometries,textures:r.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
  },{id,old,x,z,dx,dz,advance});
  const a=await capture('initial');await p.shot('ambient-'+tag+'-'+(phone?'phone':'desktop')+'-'+id);
  const out=await capture('motion',true);
  const {pose,...stats}=out;
  console.log(JSON.stringify({tag,profile:phone?'phone':'desktop',...stats,animated:a.pose.some((v,i)=>Math.abs(v-pose[i])>1e-5)}));
  if(candidate)await p.shot('ambient-'+tag+'-'+(phone?'phone':'desktop')+'-'+id+'-motion');
  p.ok(out.zone==='kharuun'&&out.quality===(phone?0:2),'exact role site '+id);
  const expected=candidate?id+(phone?'':'-high'):old==='dockhand'&&!phone?'dockhand-high':old;
  p.ok(expected?out.found?.asset===expected&&out.found.draws===9&&out.found.visible:out.found===null,'correct role asset at original site '+id);
  if(expected)p.ok(a.pose.some((v,i)=>Math.abs(v-pose[i])>1e-5),'actual authored animated pose progresses '+id);
  const caps=phone?{draws:210,triangles:1460000,geometries:550,textures:85,heapMiB:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heapMiB:245};
  for(const k of Object.keys(caps))p.ok(out[k]!==null&&out[k]<=caps[k],id+' fixed-eye '+k+' '+out[k]+'/'+caps[k]);
 }
 p.ok(!errors.length,'no shader errors '+JSON.stringify(errors));
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
