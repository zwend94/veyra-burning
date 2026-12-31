// Fixed eye-height Low captures at native furnishing sites, same cameras/light
// for the current main and candidate trees. Uses the existing surface load and
// native placement stream, not a standalone model viewer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{open}=require('./lib.cjs');
const tag=process.argv[2]||'candidate',phone=process.argv.includes('phone'),before=tag==='base';
const views=[
 ['windpump-tools',[-52,2.6,-14],[-49,.8,-18],['workshop-tool-chest']],
 ['condenser-can',[-47,2.6,-27],[-44,.55,-29.5],['workshop-jerrycan']],
 ['cistern-cask',[-54,2.6,38],[-49,.85,42],['basin-cask']],
 ['cargo-handtruck',[-63.5,2.6,23.5],[-59.5,.9,20.5],['basin-hand-truck']],
];
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,freePointer:true});
 try{
  await p.startHalden();await p.evaluate(async()=>{VB.G.quality=0;VB.remake();await VB.spawnAt('ashwater','kharuun');});await p.settleScene();
  const selected=process.argv.slice(3).filter(a=>a!=='phone');
  for(const [name,eye,look,ids] of views){
   if(selected.length&&!selected.includes(name))continue;
   const s=await p.evaluate(async({eye,look,ids,before})=>{
    const {placePlayer}=await import('/js/player.js'),{roots}=await import('/js/world.js');
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const shown=()=>{const got=[];roots.kharuun?.traverse(o=>{if(o.visible&&ids.includes(o.userData?.placementId))got.push(o.userData.assetVariantId);});return got.sort();};
    placePlayer(eye[0],eye[1]-2.6,eye[2],0);
    for(let i=0;i<100;i++){VB.env.t=.075;VB.env.force=0;VB.step(1/30);await wait(25);if(i>=29&&(before||ids.every(id=>shown().includes(id))))break;}
    VB.env.t=.075;VB.env.force=0;VB.step(1/60);VB.cam.position.set(...eye);VB.cam.lookAt(...look);VB.cam.updateMatrixWorld();
    for(const e of document.querySelectorAll('.toast,.banner,.radio'))e.style.display='none';
    VB.draw();const i=VB.renderer.info;
    return{mounted:shown(),draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,png:VB.renderer.domElement.toDataURL('image/png').split(',')[1]};
   },{eye,look,ids,before});
   const {png,mounted,...metrics}=s;console.log(tag,phone?'phone':'desktop',name,JSON.stringify({mounted,...metrics}));
   if(!before)assert.deepEqual(mounted,ids.slice().sort(),'exact Low models visible in '+name);
   const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};
   for(const[k,v]of Object.entries(lim))assert.ok(metrics[k]!=null&&metrics[k]<=v,name+' '+k+' '+metrics[k]);
   fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});fs.writeFileSync(path.join(__dirname,'shots','ashwater-working-'+tag+'-'+(phone?'phone':'desktop')+'-'+name+'.png'),Buffer.from(png,'base64'));
  }
  assert.equal(p.errs.length,0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
