// Actual Ashwater registered metered cistern, unchanged canonical identity,
// near quality swaps and eviction. Captures software desktop/touch profiles;
// this is not a physical hardware benchmark or new interaction.
const assert=require('node:assert/strict'),{open}=require('./lib.cjs'),phone=process.argv.includes('phone'),tag='ashwater-cistern-'+(phone?'phone':'desktop');
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true,init:[()=>{
  localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,step:0,credits:1000,ship:'kestrel',owned:['kestrel'],last:'halden',lastZone:'city',flags:{orbit:1,flown:1}}));
 }]});
 try{
 const start=p.getByRole('button',{name:'Continue',exact:true});await start.waitFor();if(phone)await start.tap();else await start.click();await p.settleScene();
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;await VB.spawnAt('ashwater','kharuun');});await p.settleScene();
 await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot'&&!VB.ui.isOpen()&&!VB.G.crossing);
 const at=await p.evaluate(async()=>{
 const {placePlayer}=await import('/js/player.js'),{height}=await import('/js/khland.js'),{KHARUUN_PLACES}=await import('/js/khdressing.js'),{solid}=await import('/js/world.js');
 const row=KHARUUN_PLACES.find(r=>r.id==='kharuun-cistern'),[x,z]=row.at;
 const options=[[x,z+8],[x+8,z],[x-8,z],[x,z-8]],clear=options.find(([X,Z])=>!solid(X,height(X,Z)+1.1,Z,.65,.7).length);if(!clear)throw Error('no clear surveyed approach');
 placePlayer(clear[0],height(...clear),clear[1],0);for(let i=0;i<30;i++)VB.step(1/30);
 const eye=VB.P.pos.clone(),target=[x,height(x,z)+1.5,z];return {position:eye.toArray(),target,row};
 });
 assert.deepEqual(at.row.at,[-45,42]);assert.ok(Math.hypot(at.position[0]-at.target[0],at.position[2]-at.target[2])<12&&Math.abs(at.position[1]-at.target[1])<6,'actual nearby grounded cistern approach');console.log('CISTERN APPROACH',JSON.stringify(at));
 const measure=async q=>{
  await p.evaluate(q=>{if(VB.G.quality!==q){VB.G.quality=q;VB.remake();}},q);
  const expected='kharuun-cistern'+(['','-medium','-high','-high'][q]);let found=null;
  for(let j=0;j<150&&!found;j++){found=await p.evaluate(({expected,at})=>{
   for(let i=0;i<3;i++)VB.step(1/30);
   let node;VB.scene.traverse(o=>{if(o.userData?.placementId==='kharuun-cistern'&&o.userData.assetVariantId===expected)node=o;});if(!node?.parent)return null;
   let draws=0,tris=0;node.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
   const {cam,renderer}=VB;cam.position.set(at.position[0],at.position[1]+1.8,at.position[2]);cam.lookAt(...at.target);cam.updateMatrixWorld();VB.draw();const i=renderer.info;
   return {id:node.userData.placementId,variant:node.userData.assetVariantId,position:node.position.toArray(),draws,tris,world:{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null}};
  },{expected,at});if(!found)await p.waitForTimeout(30);}
  assert.ok(found,'actual streamed asset '+expected);assert.equal(found.draws,3);assert.equal(found.tris,[470,882,1610,1610][q]);await p.screenshot({path:'tests/shots/'+tag+'-q'+q+'.png'});return found;
 };
 const def=phone?0:2,original=await measure(def),rows=[];
 for(const q of [0,1,2,3,0]){const row=await measure(q);assert.deepEqual(row.position,original.position);rows.push(row);}
 console.log('CISTERN PROFILES',JSON.stringify({original,rows}));
 const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 assert.ok(Object.keys(lim).every(k=>original.world[k]!=null&&original.world[k]<=lim[k]),'unchanged default quality Ashwater profile budget');
 await p.evaluate(async()=>{await VB.spawnAt('halden','city');});await p.settleScene();
 assert.equal(await p.evaluate(()=>{let n=0;VB.scene.traverse(o=>{if(o.userData?.placementId==='kharuun-cistern')n++;});return n;}),0,'offworld cleanup removes native cistern instance');
 assert.equal(p.errs.length,0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
