// Native-material A/B: one open browser per device, one fixed ordinary-range
// view per world, same scene, camera, lighting and geometry within each pair.
// This is visual/scene evidence, not ordinary full-route or physical-device FPS.
const path=require('node:path'),fs=require('node:fs'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
const LIMIT=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
(async()=>{
 const [b,p]=await open({w:phone?390:960,h:phone?844:540,touch:phone,tap:phone});
 const all=['veyra-street','veyra-orbit','zenith','kharuun','elyndra','chandra','habes'];
 const scenes=process.argv.includes('--chandra-only')?['chandra']:process.argv.includes('--integrated-views')?['veyra-orbit','elyndra','zenith']:process.argv.includes('--revised-views')?all.slice(0,3):all;
 const rows=[];let bad=0;const ok=(c,t)=>{console.log((c?'ok    ':'FAIL  ')+t);if(!c)bad++;};
 try{
  await p.startHalden();
  ok(await p.evaluate(()=>VB.G.quality)===(phone?0:2),'native quality');
  for(const name of scenes){
   const setup=await p.evaluate(async name=>{
    const {G,P,cam,env,scene}=VB,{placePlayer}=await import('/js/player.js');
    const {V3,THREE}=await import('/js/core.js');
    const {surfaceFinish}=await import('/js/surface-finish.js');
    const configs={
     'veyra-street':async()=>({place:'halden',zone:'city',target:V3(232,0,36),from:[5,0,13],profile:'royal',rise:5}),
     'veyra-orbit':async()=>{VB.spawnAt('cinder','space');const p=G.places.find(p=>p.zone==='space'&&p.id==='cinder'),{cinderCrewRows}=await import('/js/cinder-crew.js'),a=cinderCrewRows(p)[0];return{place:'cinder',zone:'space',target:V3(a.at[0],a.y,a.at[1]),from:[7,0,6],profile:'hull',rise:2}},
     zenith:async()=>{VB.spawnAt('zenith','space');const {ZENITH_POS}=await import('/js/zenith.js'),target=V3(...ZENITH_POS).add(V3(46,0,-17));return{place:'zenith',zone:'space',target,from:[-8,0,2],profile:'station',rise:2.4}},
     kharuun:async()=>{const {height}=await import('/js/khland.js');return{place:'ashwater',zone:'kharuun',target:V3(-48,height(-48,26),26),from:[12,0,8],profile:'sandstone',rise:2}},
     elyndra:async()=>({place:'crownwater',zone:'elyndra',target:V3(-10,8,39),from:[10,0,7],profile:'station',rise:2}),
     chandra:async()=>{const {height}=await import('/js/chandra-data.js');return{place:'chandra-votive',zone:'chandra',target:V3(133,height(133,45),45),from:[15,0,12],profile:'urban',rise:4}},
     habes:async()=>({place:'glassmere',zone:'habes',target:V3(375,0,268),from:[12,0,12],profile:'royal',rise:3}),
    };
    const c=await configs[name]();VB.spawnAt(c.place,c.zone);
    if(G.zone!==c.zone)throw Error('Native scene unavailable '+name+' '+G.zone);
    // Player near the existing placement, native scene stream and real asset
    // loader. Camera is fixed only after production update mounted its meshes.
    const pos=c.target.clone().add(V3(...c.from));const yaw=Math.atan2(pos.x-c.target.x,pos.z-c.target.z);
    placePlayer(pos.x,pos.y,pos.z,yaw);
    env.t=.06;env.force=0;
    for(let i=0;i<32;i++){VB.step(1/30);if(i%2===0)await new Promise(r=>setTimeout(r,35));}
    scene.updateMatrixWorld(true);
    cam.position.copy(pos).add(V3(0,2.6,0));cam.lookAt(c.target.clone().add(V3(0,c.rise,0)));cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const active=[];scene.traverseVisible(o=>{if(o.isMesh&&o.material?.userData?.rigidFinish===c.profile&&frustum.intersectsObject(o))active.push({name:o.name,triangles:(o.geometry.index?.count||o.geometry.attributes.position.count)/3});});
    surfaceFinish.amount.value=0;VB.draw();
    return {name,zone:G.zone,profile:c.profile,active,camera:cam.position.toArray(),quaternion:cam.quaternion.toArray(),distance:cam.position.distanceTo(c.target)};
   },name);
   ok(setup.active.length>0,'actual frustum-visible native profiled meshes '+JSON.stringify(setup));
   const capture=amount=>p.evaluate(async amount=>{
    const {surfaceFinish}=await import('/js/surface-finish.js');
    surfaceFinish.amount.value=amount;
    const {renderer}=VB,started=performance.now();VB.draw();
    // Submit time diagnostic only; no physical-GPU or FPS claim.
    const submitMs=performance.now()-started,i=renderer.info;
    return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,submitMs};
   },amount);
   const before=await capture(0);
   await p.screenshot({path:path.join(__dirname,'shots',tag+'-'+name+'-before.png')});
   const after=await capture(1);
   await p.screenshot({path:path.join(__dirname,'shots',tag+'-'+name+'-after.png')});
   ok(['draws','ktris','geometries','textures'].every(k=>after[k]===before[k]),'unchanged geometry and resource counts '+name+' '+JSON.stringify({before,after}));
   ok(Object.entries(LIMIT).every(([k,max])=>after[k]!=null&&after[k]<=max),'unchanged strict ceilings '+name);
   rows.push({setup,before,after});
  }
  ok(p.errs.length===0,'no uncaught page errors');
 }finally{
  fs.writeFileSync(path.join(__dirname,'shots',tag+'-finish-results.json'),JSON.stringify(rows,null,2));
  await b.close();
 }
 if(bad)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
