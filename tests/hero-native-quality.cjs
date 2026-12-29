// Actual world avatar matched views through original Settings and ordinary input.
// Never insert a fixture model, pose, or diagnostic material into the scene.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const phone=process.argv.includes('phone'),baseline=process.argv.includes('--baseline'),tag=(baseline?'baseline-':'')+(phone?'phone':'desktop');
const limits=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
require('./lib.cjs').run(async p=>{
 const cdp=await p.context().newCDPSession(p),samples=[],heaps=[],errors=[];
 p.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|INVALID_OPERATION|program/i.test(m.text()))errors.push(m.text().slice(0,300));});
 const heap=async label=>{
   const raw=await p.evaluate(()=>performance.memory?.usedJSHeapSize??null),cd=await cdp.send('Runtime.getHeapUsage'),mb=x=>typeof x==='number'?+(x/1048576).toFixed(2):null;
   heaps.push({label,raw:mb(raw),used:mb(cd.usedSize),total:mb(cd.totalSize),backing:mb(cd.backingStorageSize)});
 };
 const click=async name=>{const b=p.getByRole('button',{name,exact:true});await b.waitFor({timeout:5000});await p.waitForTimeout(200);return phone?b.tap():b.click();};
 const setQuality=async q=>{
   if(phone)await p.tap('[data-act="menu"]');else await p.keyboard.press('KeyP');
   await p.sim(.16);await click('Settings');await click(['Low','Medium','High'][q]);await click('Back');await click('Resume');await p.sim(.15);
   assert.equal(await p.evaluate(()=>VB.G.quality),q,'visible Settings quality applies');
 };
 try{
   await heap('Halden normal recovery before detail');
   await setQuality(0);
   const before=await p.evaluate(()=>VB.P.pos.toArray());
   if(phone){
     const r=await p.locator('#tl-stick').boundingBox(),x=r.x+r.width*.5,y=r.y+r.height*.55;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-32}]});
     try{await p.sim(.38);}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   }else{await p.keyboard.down('KeyW');await p.sim(.38);await p.keyboard.up('KeyW');}
   await p.sim(.8);
   const walked=await p.evaluate(before=>({distance:Math.hypot(VB.P.pos.x-before[0],VB.P.pos.z-before[2]),mode:VB.G.mode,alive:VB.P.alive}),before);
   p.ok(walked.distance>.2&&walked.mode==='foot'&&walked.alive,'ordinary world avatar input '+JSON.stringify(walked));
   const setup=await p.evaluate(async()=>{
     const {P,scene}=VB,{THREE,V3}=await import('/js/core.js'),rig=P.rig;
     scene.updateMatrixWorld(true);
     const meshes=[];scene.traverseVisible(m=>{if(m.isMesh)meshes.push(m);});
     const own=m=>{for(;m;m=m.parent)if(m===rig)return true;return false;},toWorld=(x,y,z)=>rig.localToWorld(V3(x,y,z));
     const views={};
     for(const [key,side] of [['rear',-1],['front',1]]){
       // A normal player-height third-person-scale eye. Choose clear actual
       // sight lines in the canonical Low scene; reuse across all UI tiers.
       for(const [x,z] of [[.65,3.15],[-.65,3.15],[1.35,2.75],[-1.35,2.75],[.7,2.45],[-.7,2.45]]){
         const eye=toWorld(x,1.5,side*z);let clear=0;
         for(const [ax,y] of [[0,1.64],[0,1.26],[.09,.58]]){
           const point=toWorld(ax,y,0),d=point.clone().sub(eye);
           const ray=new THREE.Raycaster(eye,d.clone().normalize(),.01,d.length()+.3),hit=ray.intersectObjects(meshes,false)[0];
           if(hit&&own(hit.object))clear++;
         }
         if(clear===3){views[key]={eye:eye.toArray(),aim:toWorld(0,1.1,0).toArray(),clear};break;}
       }
     }
     window.avatarAudit={rig,head:rig.userData.j.head.children[0],torso:rig.userData.j.torso.children[0],cloth:rig.userData.j.hips.children[0],j:rig.userData.j,prior:null};
     return views;
   });
   assert.ok(setup.front&&setup.rear,'clear native full actor views');
   for(const q of [0,1,2,0]){
     await setQuality(q);
     for(const side of ['rear','front']){
       const result=await p.evaluate(async({q,view,side,baseline})=>{
         const {P,G,cam,scene,renderer}=VB,{V3}=await import('/js/core.js'),a=window.avatarAudit;
         const [head,torso]=[P.rig.userData.j.head.children[0],P.rig.userData.j.torso.children[0]];
         const tri=g=>(g.index?.count??g.attributes.position.count)/3;
         let triangles=0,draws=0;P.rig.traverseVisible(m=>{if(m.isMesh){draws++;triangles+=tri(m.geometry);}});
         // Observe retirement on settings changes only, not by forcing disposal.
         let retired=null;if(side==='rear'){retired=a.prior?.retired??null;const prior={retired:0};for(const m of [head,torso])m.geometry.addEventListener('dispose',()=>prior.retired++);a.prior=prior;}
         cam.position.fromArray(view.eye);cam.lookAt(V3(...view.aim));cam.updateMatrixWorld();scene.updateMatrixWorld(true);VB.draw();const r=renderer.info;
         return {q,side,draws,triangles,parts:[tri(head.geometry),tri(torso.geometry)],indexed:[!!head.geometry.index,!!torso.geometry.index],retired,sameRig:a.rig===P.rig&&a.head===head&&a.torso===torso&&a.cloth===P.rig.userData.j.hips.children[0]&&a.j===P.rig.userData.j,mode:G.mode,alive:P.alive,body:[P.body.w,P.body.h],camera:cam.position.toArray(),
          sceneDraws:r.render.calls,ktris:Math.round(r.render.triangles/1000),geometries:r.memory.geometries,textures:r.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
       },{q,view:setup[side],side,baseline});
       samples.push(result);
       const {sceneDraws:draws,ktris,geometries,textures,heapMB}=result,metrics={draws,ktris,geometries,textures,heapMB};
       p.ok(result.sameRig&&result.mode==='foot'&&result.alive,'real avatar original rig/pose owner '+JSON.stringify(result));
       p.ok(Object.entries(limits).every(([k,max])=>metrics[k]!=null&&metrics[k]<=max),'original resource ceilings '+JSON.stringify(metrics));
       if(side==='rear'&&!baseline&&(q===2||(q===0&&samples.length>2)))p.ok(result.retired===2,'previous owned geometry pair retired exactly once');
       await p.screenshot({path:path.join(__dirname,'shots',tag+'-world-hero-'+side+'-q'+q+(q===0&&samples.length>2?'-return':'')+'.png')});
     }
     await heap('avatar q'+q);
   }
   const views=samples.filter(s=>s.side==='rear'),a=views[0];
   p.ok(views.every(s=>s.draws===a.draws&&JSON.stringify(s.body)===JSON.stringify(a.body)),'same mesh draw count and original physical capsule');
   p.ok(baseline?views.every(s=>s.triangles===a.triangles):a.triangles<views[1].triangles&&views[1].triangles<views[2].triangles&&views[3].triangles===a.triangles,'true Medium/High native geometry, exact canonical Low return');
   p.ok(errors.length===0,'no shader errors '+errors.join('\n'));
 }finally{await cdp.detach();fs.writeFileSync(path.join(__dirname,'shots',tag+'-world-hero.json'),JSON.stringify({samples,heaps},null,2));}
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
