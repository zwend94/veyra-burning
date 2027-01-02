// Actual Pelagic Terrace planter in its original coastal settlement, plus
// ordinary access to the same Assembly Keeper, desktop and touch.
const assert=require('node:assert/strict'),phone=process.argv.includes('phone'),baseline=process.argv.includes('baseline'),tag='pelagic-planter-'+(baseline?'baseline':'candidate')+'-'+(phone?'phone':'desktop');
require('./lib.cjs').run(async p=>{
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.flags.elyndra={step:7,choice:'sealed',surveys:63,service:6,compact:{step:5,witness:'redact',custody:'joint',accord:'review'}};await VB.spawnAt('crownwater','elyndra');});await p.settleScene();
 await p.waitForFunction(()=>VB.G.zone==='elyndra'&&VB.G.mode==='foot'&&!VB.G.crossing&&!VB.ui.isOpen());
 const at=await p.evaluate(async()=>{
 const {placePlayer}=await import('/js/player.js'),{groundHeight}=await import('/js/elyndra-data.js'),{solid}=await import('/js/world.js');
 const x=356,z=213,y=groundHeight(x,z);if(solid(x,y+1,z,.52,.7).length)throw Error('original planter approach obstructed');
 placePlayer(x,y,z,0);for(let i=0;i<30;i++)VB.step(1/30);B.face(358,VB.P.pos.y,217,.65);for(let i=0;i<30;i++)VB.step(1/30);
 return{pos:VB.P.pos.toArray(),quality:VB.G.quality};
 });
 assert.ok(Math.hypot(at.pos[0]-356,at.pos[2]-213)<1.5&&Math.abs(at.pos[1]-22)<3,'actual grounded original Pelagic approach');console.log('PELAGIC_APPROACH '+JSON.stringify(at));
 const metrics=()=>p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};});
 const ordinary=await metrics();console.log('PELAGIC_DEFAULT '+JSON.stringify(ordinary));await p.screenshot({path:'tests/shots/'+tag+'-ordinary.png'});
 const fov=await p.evaluate(()=>{const c=VB.cam,f=c.fov;c.position.set(355.8,23.3,212.5);c.lookAt(358,22,217);c.fov=42;c.updateProjectionMatrix();c.updateMatrixWorld();return f;});
 const near=await metrics();console.log('PELAGIC_MATCHED '+JSON.stringify(near));await p.screenshot({path:'tests/shots/'+tag+'-matched.png'});await p.evaluate(f=>{VB.cam.fov=f;VB.cam.updateProjectionMatrix();VB.step(1/30);},fov);
 const walk=goal=>p.evaluate(async goal=>{
  const {groundHeight}=await import('/js/elyndra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const begin=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>groundHeight(x,z)>1&&solid(x,groundHeight(x,z)+1.0,z,.52,.7).length===0;
  const route=boundedGroundPath(begin,goal,{clear,center:[(begin[0]+goal[0])/2,(begin[1]+goal[1])/2],step:2,extent:100});if(!route)return{ok:false,begin,goal};
  let leg=1,frames=0;try{while(leg<route.length&&frames++<8500){const [x,z]=route[leg],d=Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z);if(d<.78){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.05);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.1);}return{ok:leg===route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 for(const goal of [[356,226],[347,226]]){const r=await walk(goal);assert.ok(r.ok,JSON.stringify(r));}
 const prompt=await p.evaluate(()=>B.prompt());assert.ok(prompt.includes('Talk to Assembly Keeper Nera Sen'),prompt);if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await p.waitForSelector('.talk');
 const talk=await p.evaluate(()=>({text:document.querySelector('.talk').innerText,pos:VB.P.pos.toArray(),accord:VB.G.flags.elyndra.compact.accord}));assert.ok(talk.text.includes('Nera')&&talk.accord==='review');console.log('PELAGIC_EXISTING_DIALOGUE '+JSON.stringify(talk));await p.screenshot({path:'tests/shots/'+tag+'-dialogue.png'});
 const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 for(const [n,m]of [['ordinary',ordinary],['matched',near]])assert.ok(Object.keys(lim).every(k=>m[k]!=null&&m[k]<=lim[k]),'unchanged Pelagic '+n+' profile budget '+JSON.stringify(m));
 assert.equal(p.errs.length,0);
},phone?{w:844,h:390,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exitCode=1});
