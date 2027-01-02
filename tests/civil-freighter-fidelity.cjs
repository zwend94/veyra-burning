// Ordinary native green-route actor from saved-world fixture, plus a staged
// matched render of its authentic factory geometry. No new runtime hooks.
const assert=require('node:assert/strict'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag='civil-freighter-'+(phone?'phone':'desktop');
(async()=>{
 const [b,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[()=>{
  localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,step:0,credits:1000,ship:'kestrel',owned:['kestrel'],last:'halden',lastZone:'city',flags:{orbit:1,flown:1}}));
 }]});
 try{
 const start=p.getByRole('button',{name:'Continue',exact:true});await start.waitFor();if(phone)await start.tap();else await start.click();await p.settleScene();
 await p.evaluate(async()=>{VB.G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local',evidence:7},act4:{step:5,choice:'audit',receipts:7},act5:{step:4,choice:'brokered',witnesses:7}};await VB.spawnAt('aureate-terrace','kharuun');});await p.settleScene();
 const found=await p.evaluate(async()=>{const c=()=>VB.G.ents.find(e=>e.type==='freighter'&&e.faction==='civil'&&e.name==='Green precinct water-supply freighter'&&e.alive);for(let i=0;i<1400&&!c();i++){VB.step(.05);if(i%60===0)await new Promise(r=>setTimeout(r,0));}
 const e=c();if(!e)return null;VB.draw();const info=VB.renderer.info;
 return {name:e.name,quality:e.group.userData.quality,position:e.pos.toArray(),r:e.r,passive:e.passive,draws:info.render.calls,ktris:Math.round(info.render.triangles/1000),geometries:info.memory.geometries,textures:info.memory.textures,heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};});
 console.log('ordinary native route',JSON.stringify(found));assert.ok(found?.passive&&found.r===24&&Number.isInteger(found.quality));
 const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 assert.ok(Object.keys(lim).every(k=>found[k]!=null&&found[k]<=lim[k]),'unchanged green surface route limits');
 await p.screenshot({path:'tests/shots/'+tag+'-native-route.png'});
 await p.evaluate(async()=>{
 const {THREE}=await import('/js/core.js'),Ships=await import('/js/ships.js');
 const source=(await (await fetch('/js/ships.js')).text()).replace('build.freighter = (k,_cols,_paint,q=1) => {','build.freighter = (k) => {').replace('    buildFreightModule(k,{hull,C},x,y,z,c,s,i,q);',"    k.box(x, y, z, 4.4, 4, 5.2, c);\n    for (let q = -2; q <= 2; q++) k.box(x + s * 2.22, y, z + q * 1.0, 0.1, 3.6, 0.25, c);\n    for (const d of [-2.62, 2.62]) k.box(x, y, z + d, 4.5, 4.1, 0.12, D);\n    k.box(x + s * 2.3, y + 1.1, z, 0.05, 0.5, 1.6, C.bone);").replace('  dressFreightSystems(k,{hull,C},q);','').replace(/from\s+['"]\.\/([^'"]+)['"]/g,(_m,path)=>'from '+JSON.stringify(new URL('/js/'+path,location.href).href));
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'})),Original=await import(url);URL.revokeObjectURL(url);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x253044);
 const cam=new THREE.PerspectiveCamera(36,VB.cam.aspect,.1,500);cam.position.set(58,31,-72);cam.lookAt(0,.25,0);
 const l=new THREE.DirectionalLight(0xffffff,2.7);l.position.set(10,18,-15);scene.add(l,new THREE.HemisphereLight(0xf1f6ff,0x697a96,2.2));
 const e=VB.G.ents.find(e=>e.type==='freighter'&&e.name==='Green precinct water-supply freighter'&&e.alive);
 window.shuttleWitness={scene,cam,Original,Ships,actor:e,model:null};
 });
 const capture=async q=>{const m=await p.evaluate(q=>{
 const w=window.shuttleWitness,{renderer}=VB;if(w.model)w.model.removeFromParent();
 w.model=q<0?w.Original.buildShip('freighter'):w.Ships.buildShip('freighter',{quality:q});w.scene.add(w.model);
 renderer.info.reset();renderer.render(w.scene,w.cam);return {q,draws:renderer.info.render.calls,tris:renderer.info.render.triangles};
 },q);await p.screenshot({path:'tests/shots/'+tag+'-'+(q<0?'baseline':'q'+q)+'.png'});return m;};
 const baseline=await capture(-1),rows=[];for(const q of [0,1,2])rows.push(await capture(q));
 console.log('matched',JSON.stringify({baseline,rows}));assert.ok(rows.every(m=>m.draws===baseline.draws&&m.tris>baseline.tris&&m.tris<=baseline.tris+4800));
 assert.ok(rows[0].tris<rows[1].tris&&rows[1].tris<rows[2].tris);
 assert.equal(p.errs.length,0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
