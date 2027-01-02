// Actual native hero-rig render witness, matched camera and pose. The
// equipment profile is staged explicitly to isolate exterior artwork; this
// is NOT the ordinary gameplay selection/combat acceptance (core owns that).
const assert=require('node:assert/strict'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag='hero-gun-art-'+(phone?'phone':'desktop');
(async()=>{
 const [browser,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[()=>{
  localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,step:0,credits:1000,ship:'kestrel',owned:['kestrel'],last:'halden',lastZone:'city',flags:{orbit:1,flown:1}}));
 }]});
 try{
  const start=p.getByRole('button',{name:'Continue',exact:true});await start.waitFor();if(phone)await start.tap();else await start.click();
  await p.settleScene();await p.sim(.5);
  await p.evaluate(async phone=>{
   const {THREE}=await import('/js/core.js'),People=await import('/js/people.js'),Art=await import('/js/hero-gun-appearance.js');
   const {G,P,cam}=VB;G.quality=phone?0:2;P.rig.visible=true;
   const joint=P.rig.userData.j.gun;People.animatePerson(P.rig,{speed:0,aim:1,pitch:.05},.016);joint.visible=true;
   P.rig.updateMatrixWorld(true);
   const q=joint.getWorldQuaternion(new THREE.Quaternion()),centre=joint.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.03,.16).applyQuaternion(q));
   cam.position.copy(centre).add(new THREE.Vector3(.75,.22,.36).applyQuaternion(q));cam.lookAt(centre);cam.fov=42;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   const witnessScene=new THREE.Scene();witnessScene.background=new THREE.Color(0x191f28);
   const ambient=new THREE.HemisphereLight(0xf7faff,0x495265,2.1),key=new THREE.DirectionalLight(0xffffff,2.4);key.position.copy(cam.position);witnessScene.add(ambient,key);
   const originalParent=P.rig.parent,originalMatrix=P.rig.matrix.clone(),matrixAutoUpdate=P.rig.matrixAutoUpdate;
   witnessScene.attach(P.rig);
   VB.renderer.info.reset();VB.renderer.render(witnessScene,cam);VB.renderer.info.reset();
   window.groundGunWitness={Art,joint,rig:P.rig,witnessScene,originalParent,originalMatrix,matrixAutoUpdate,centre:centre.toArray(),position:cam.position.toArray(),rotation:cam.quaternion.toArray()};
  },phone);
  const capture=async (profile,name)=>{
    const m=await p.evaluate(profile=>{
     const {Art,joint,rig,witnessScene,position,rotation}=window.groundGunWitness,{cam,renderer,G}=VB;
     Art.syncGroundWeaponAppearance(rig,profile,G.quality);joint.visible=true;cam.position.fromArray(position);cam.quaternion.fromArray(rotation);cam.updateMatrixWorld();renderer.info.reset();renderer.render(witnessScene,cam);
     const group=joint.children.find(o=>o.name==='ground-weapon-appearance');
     let drawn=!!group;for(let o=group;o;o=o.parent)if(!o.visible)drawn=false;
     return {profile,art:group?.userData.weaponArt??null,drawn,draws:renderer.info.render.calls,tris:renderer.info.render.triangles,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,heapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};
    },profile);
    if(profile)assert.ok(m.drawn&&m.art.family===profile.family&&m.art.tier===profile.tier&&m.art.variant===profile.variant,'actual rendered selected art attachment '+name);
    await p.screenshot({path:'tests/shots/'+tag+'-'+name+'.png'});return m;
  };
  await capture(null,'warming-up');await p.waitForTimeout(1700);await capture(null,'warm-rig');await p.waitForTimeout(300);
  const baseline=await capture(null,'legacy'),rows=[];
  for(const family of ['sidearm','scattergun','longbolt','pulse'])rows.push(await capture({family,tier:4,variant:'specialist'},family+'-IV'));
  rows.push(await capture({family:'pulse',tier:1,variant:'balanced'},'pulse-I'));
  const restored=await capture(null,'restored');
  console.log(JSON.stringify({baseline,rows,restored,scope:'same isolated actual hero rig and camera; whole-scene budgets remain separate'}));
  assert.ok(rows.every(m=>m.draws<=baseline.draws+2&&m.tris<=baseline.tris+800&&m.tex<=baseline.tex+1),'same fixed-view draw/triangle/texture ceilings');
  assert.equal(restored.draws,baseline.draws,'matched fully loaded hero rig draw count');assert.equal(restored.tris,baseline.tris,'matched fully loaded hero rig triangles');assert.equal(restored.tex,baseline.tex,'matched fully loaded hero rig textures');
  assert.ok(rows.every(m=>m.geo<=baseline.geo+2)&&restored.geo<=baseline.geo,'private geometry releases with each replacement and restoration');
  assert.deepEqual(p.errs??[],[]);
  console.log(JSON.stringify({baseline,rows,restored,scope:'staged actual rig exterior only, no ordinary selection claim'}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
