// Focused ordinary paid civic tram roundtrip and actual rendered hall. A valid
// ordinary saved arrival starts with 100 credits to exercise fares, not the
// unrelated funding system. Both input profiles walk and select real UI.
const assert=require('node:assert/strict'),path=require('path'),{open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag='seven-tram-'+(phone?'phone':'desktop');
(async()=>{
 const [b,p]=await open({w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true,init:[()=>{
  const key='veyra-burning-2-slot1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:2,story:99,step:0,credits:100,ship:'kestrel',owned:['kestrel'],last:'halden',lastZone:'city',flags:{orbit:1,flown:1}}));
 }]});
 const use=async el=>{await el.scrollIntoViewIfNeeded();await p.waitForTimeout(220);return phone?el.tap():el.click();};
 const continueSave=async zone=>{await use(p.getByRole('button',{name:'Continue',exact:true}));await p.sim(.35);await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.G.crossing);await p.settleScene();const state=await p.evaluate(()=>({zone:VB.G.zone,mode:VB.G.mode,last:VB.G.last,credits:VB.G.credits}));console.log('actual Continue',JSON.stringify(state));assert.equal(state.zone,zone);};
 const act=async()=>{if(phone)await use(p.locator('#touch [data-act="act"]'));else await p.keyboard.press('KeyE');await p.sim(.22);};
 try{
  await continueSave('city');assert.equal(await p.evaluate(()=>VB.G.credits),100);
  // Existing registered regional arrival after the lazy Chandra package
  // is prepared by spawnAt; all local route/input and fare assertions
  // below remain ordinary and are not seeded.
  await p.evaluate(async()=>{await VB.spawnAt('chandra-sevenbridge','chandra');});
  await p.waitForFunction(()=>VB.G.zone==='chandra'&&VB.G.last==='chandra-sevenbridge'&&VB.G.mode==='foot');await p.settleScene();
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp);
  const walk=async label=>p.evaluate(async({label,phone})=>{
   const {G,P,step}=VB,{height}=await import('/js/chandra-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
   const h=G.handles.filter(q=>q.label===label&&q.zone===G.zone).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];
   if(!h)return {ok:false,missing:label};const start=[P.pos.x,P.pos.z],end=[h.pos.x,h.pos.z],clear=(x,z)=>height(x,z)>1&&solid(x,height(x,z)+1,z,.52,.72).length===0;
   const path=boundedGroundPath(start,end,{clear,step:1.6,center:[(start[0]+end[0])/2,(start[1]+end[1])/2],extent:Math.max(40,Math.abs(start[0]-end[0])/2+35,Math.abs(start[1]-end[1])/2+35)});
   const prompt=()=>B.prompt();if(prompt().includes(label))return {ok:true,walked:0,prompt:prompt()};if(!path)return {ok:false,start,end,prompt:prompt()};
   const stick=document.getElementById('tl-stick'),box=stick?.getBoundingClientRect(),sx=box?box.left+box.width/2:0,sy=box?box.top+box.height/2:0,send=(type,x,y)=>{const e=new Event(type,{bubbles:true,cancelable:true});e.changedTouches=[{identifier:8,clientX:x,clientY:y}];stick.dispatchEvent(e);};
   let leg=1,frames=0;try{
    if(phone)send('touchstart',sx,sy);
    while(leg<path.length&&frames++<3000&&!prompt().includes(label)){
     const [x,z]=path[leg],dx=x-P.pos.x,dz=z-P.pos.z,d=Math.hypot(dx,dz);if(d<.80){leg++;continue;}
     if(phone){const s=Math.sin(P.camYaw),c=Math.cos(P.camYaw);send('touchmove',sx+(c*dx-s*dz)/d*46,sy+(s*dx+c*dz)/d*46);}
     else{B.face(x,height(x,z)+1.2,z,.65);B.key('KeyW',true);}
     step(.05);if(frames%35===0)await new Promise(r=>setTimeout(r,0));
    }
   }finally{if(phone)send('touchend',sx,sy);else B.key('KeyW',false);step(.05);}
   B.face(h.pos.x,h.pos.y+1.2,h.pos.z,.9);step(.05);return {ok:prompt().includes(label),walked:Math.hypot(P.pos.x-start[0],P.pos.z-start[1]),leg,len:path.length,pos:P.pos.toArray(),prompt:prompt()};
  },{label,phone});
  const choose=async text=>{const talk=p.locator('.talk'),option=talk.locator('.opts button').filter({hasText:text}),next=talk.getByRole('button',{name:'Next',exact:true});await talk.waitFor();for(let i=0;i<8&&!(await option.isVisible())&&await next.isVisible();i++)await use(next);await use(option);await p.sim(.15);};
  const arrived=await walk('Talk to Teodor Finch');console.log('ordinary station approach',JSON.stringify(arrived));assert.ok(arrived.ok);
  // Capture the real car and station from the ordinary loaded scene.
  const stats=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};});
  console.log('ordinary hall resources',JSON.stringify(stats));assert.ok(stats.draws<=210&&stats.ktris<=1460&&stats.geometries<=540&&stats.textures<=85);if(stats.heapMiB!==null)assert.ok(stats.heapMiB<=(phone?260:245));await p.shot(tag+'-hall');
  await act();await choose('Ride to Votive Capital (12 cr)');
  const outward=await p.evaluate(()=>({credits:VB.G.credits,p:VB.P.pos.toArray()}));assert.equal(outward.credits,88);assert.ok(Math.hypot(outward.p[0],outward.p[2]-118)<2);
  const back=await walk('Take the tram to Sevenbridge');console.log('ordinary return approach',JSON.stringify(back));assert.ok(back.ok);await act();await choose('Ride to Sevenbridge (12 cr)');
  const home=await p.evaluate(async()=>{const {spotXZ}=await import('/js/chandra-seven-data.js');return {credits:VB.G.credits,p:VB.P.pos.toArray(),goal:spotXZ('tram'),saved:JSON.parse(localStorage.getItem('veyra-burning-2-slot1')).credits};});
  assert.equal(home.credits,76);assert.equal(home.saved,76);assert.ok(Math.hypot(home.p[0]-home.goal[0],home.p[2]-home.goal[1])<2.0);await p.shot(tag+'-return');
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:150});await continueSave('chandra');assert.equal(await p.evaluate(()=>VB.G.credits),76);assert.equal(p.errs.length,0);
  console.log('ordinary desktop/touch paid round trip, exact two fares and Continue persistence PASS',JSON.stringify({outward,home}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
