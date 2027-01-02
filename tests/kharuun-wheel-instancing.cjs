// Matched native model-only WebGL witness: reconstruct the original per-axle
// Mesh submissions from the preserved geometry/material and wheel transforms.
// No ordinary traversal or hardware FPS claim. Run `node ... [phone]`.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),w=phone?844:1280,h=phone?390:800;
(async()=>{
 const [b,p]=await open({w,h,touch:phone,freePointer:true});
 try{
 const result=await p.evaluate(async({w,h})=>{
  const {G,THREE}=await import('/js/core.js');
  const {groundFor}=await import('/js/ground.js');await import('/js/vehicle-tier-ground.js');
  const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
  renderer.setSize(w,h,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x17242f);
  scene.add(new THREE.HemisphereLight(0xaed6e9,0x60544a,2.4));
  const sun=new THREE.DirectionalLight(0xffe6bc,3.7);sun.position.set(-4,7,5);scene.add(sun);
  const cam=new THREE.PerspectiveCamera(35,w/h,.01,100);cam.position.set(6,3,7);cam.lookAt(0,.4,0);
  const image=()=>{renderer.render(scene,cam);const cv=document.createElement('canvas');cv.width=w;cv.height=h;const ctx=cv.getContext('2d');ctx.drawImage(renderer.domElement,0,0);return {draws:renderer.info.render.calls,tris:renderer.info.render.triangles,pixels:ctx.getImageData(0,0,w,h).data,png:cv.toDataURL('image/png').split(',')[1]};};
  const rows=[];
  for(const id of ['nomad','titan'])for(const quality of [0,1,2,3]){
    G.quality=quality;const def=groundFor('kharuun',id),model=def.build();scene.add(model.group);
    for(const moving of [false,true]){
     if(moving)def.animate(model,12,.25);
     const batch=model.wheelBatch,candidate=image();batch.visible=false;
     const clones=model.wheels.map(pose=>{const mesh=new THREE.Mesh(batch.geometry,batch.material);mesh.castShadow=batch.castShadow;mesh.receiveShadow=batch.receiveShadow;pose.add(mesh);return mesh;});
     const baseline=image();for(const c of clones)c.removeFromParent();batch.visible=true;
     let changed=0,max=0,total=0;for(let i=0;i<candidate.pixels.length;i++){const d=Math.abs(candidate.pixels[i]-baseline.pixels[i]);changed+=d>2;max=Math.max(max,d);total+=d;}
     rows.push({id,quality,moving,baseline:baseline.draws,candidate:candidate.draws,baselineTris:baseline.tris,candidateTris:candidate.tris,changed,max,mean:total/candidate.pixels.length,...(quality===0&&!moving&&{before:baseline.png,after:candidate.png})});
    }
    model.group.removeFromParent();model.dispose();
  }
  renderer.dispose();renderer.forceContextLoss();return rows;
 },{w,h});
 for(const {before,after,...r} of result){
  console.log(JSON.stringify(r));assert.equal(r.baseline-r.candidate,r.id==='titan'?5:3);
  assert.equal(r.baselineTris,r.candidateTris);
  // Subpixel float precision may differ between uniform and instance matrices;
  // retain visually identical pixel colors rather than allowing a quality delta.
  assert.ok(r.changed/(w*h*4)<.0005&&r.mean<.02,JSON.stringify(r));
  if(before)for(const [label,png] of [['before',before],['after',after]])fs.writeFileSync(path.join(__dirname,'shots',`${r.id}-wheel-batch-${phone?'phone':'desktop'}-${label}.png`),Buffer.from(png,'base64'));
 }
 assert.equal(p.errs.length,0);console.log('PASS matched parked/animated model renders across all four quality settings');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
