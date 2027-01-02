// Actual existing Last Ladle counter after awaited native Ashwater arrival.
 // Both profiles use ordinary movement and Use input; no new interior claim.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),baseline=process.argv.includes('baseline'),tag='ashwater-ladle-'+(baseline?'baseline':'candidate')+'-'+(phone?'phone':'desktop');
require('./lib.cjs').run(async p=>{
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.flags.kharuun={step:5,choice:'cut'};VB.G.credits=2000;await VB.spawnAt('ashwater','kharuun');});await p.settleScene();
 await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot'&&!VB.G.crossing&&!VB.ui.isOpen());
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const m=await p.evaluate(async()=>{
 const {height}=await import('/js/khland.js'),{placePlayer}=await import('/js/player.js'),{solid}=await import('/js/world.js'),{ASHWATER}=await import('/js/khashwater.js'),{spots}=await import('/js/settlement.js');
 const service=ASHWATER.services.find(s=>s.id==='ashwater_ladle'),goal=spots(service).front;assertPlace:if(service.wall[0]!==38.5)throw Error('native service shifted');
 const candidates=[[30,-22],[31,-24],[31,-20],[32,-22]],start=candidates.find(([x,z])=>!solid(x,height(x,z)+1,z,.65,.7).length);if(!start)throw Error('native service approach obstructed');
 placePlayer(start[0],height(...start),start[1],Math.PI/2);for(let i=0;i<30;i++)VB.step(1/30);
 B.face(38.5,3,-22,1);for(let i=0;i<30;i++)VB.step(1/30);
 return{start,position:VB.P.pos.toArray(),goal,wall:service.wall,label:service.label};
 });
 assert.ok(Math.hypot(m.position[0]-m.start[0],m.position[2]-m.start[1])<1.5);assert.deepEqual(m.wall,[38.5,-22]);console.log('LADLE APPROACH '+JSON.stringify(m));
 const metrics=()=>p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};});
 const ordinary=await metrics();console.log('LADLE DEFAULT CAMERA '+JSON.stringify(ordinary));await p.screenshot({path:'tests/shots/'+tag+'-ordinary.png'});
 const prior=await p.evaluate(()=>{const c=VB.cam,f=c.fov;c.position.set(27.8,3.4,-22);c.lookAt(38.5,3.15,-22);c.fov=53;c.updateProjectionMatrix();c.updateMatrixWorld();return f;});
 const shot=await metrics();console.log('LADLE MATCHED STREET '+JSON.stringify(shot));await p.screenshot({path:'tests/shots/'+tag+'-matched.png'});
 await p.evaluate(f=>{VB.cam.fov=f;VB.cam.updateProjectionMatrix();VB.step(1/30);},prior);
 const approached=await p.evaluate(async({goal,label})=>{const {height}=await import('/js/khland.js'),pilot=await PILOT;pilot.T.careful=true;const to=new VB.P.pos.constructor(goal[0],height(...goal),goal[1]);return await pilot.walk(()=>to,()=>Math.hypot(VB.P.pos.x-to.x,VB.P.pos.z-to.z)<3&&B.prompt().includes(label),45);},m);
 assert.ok(approached,'ordinary movement to actual Last Ladle counter');if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await p.waitForSelector('.sheeted.shop');
 const info=await p.evaluate(()=>({text:document.querySelector('.sheeted.shop')?.innerText.slice(0,300),credits:VB.G.credits,zone:VB.G.zone,pos:VB.P.pos.toArray()}));
 assert.ok(info.text.includes('Last Ladle')||info.text.includes('HOT COUNTER')||info.text.includes('Steam'));assert.equal(info.zone,'kharuun');console.log('LADLE EXISTING SERVICE '+JSON.stringify(info));await p.screenshot({path:'tests/shots/'+tag+'-service.png'});
 const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
 for(const [label,r]of [['ordinary',ordinary],['matched street',shot]])assert.ok(Object.keys(lim).every(k=>r[k]!=null&&r[k]<=lim[k]),'unchanged Ashwater budget '+label+' '+JSON.stringify(r));
 assert.equal(p.errs.length,0);
},phone?{w:844,h:390,touch:true,tap:true}:undefined).catch(e=>{console.error(e);process.exitCode=1});
