// Review-only exact-source acceptance. A normal stored landing checkpoint is
// constructed from a real New Story save; ordinary flight/landing starts
// via Continue at the registered recovery position, never changes craft pose.
const assert=require('node:assert/strict'), {open}=require('./lib.cjs');
(async()=>{
 const [b,p]=await open({w:1280,h:800,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0,hints:true}))]});
 try{
  await p.getByRole('button',{name:'Begin story',exact:true}).click();
  await p.waitForFunction(()=>VB.prologue.stage==='briefing',null,{polling:100,timeout:15000});
  await p.evaluate(()=>{const k='veyra-burning-2-slot1',s=JSON.parse(localStorage.getItem(k));if(s.flags.prologue!=='briefing')throw Error('missing actual new story save');s.flags.prologue='landing';localStorage.setItem(k,JSON.stringify(s));});
  await p.reload({waitUntil:'commit'});
  await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.waitForFunction(()=>VB.prologue.stage==='landing'&&VB.G.mode==='fly'&&!VB.G.crossing,null,{polling:100,timeout:30000});
  await p.addScriptTag({path:require('node:path').join(__dirname,'bot.js')});
  await p.waitForFunction(()=>window.B?.inp,null,{polling:100,timeout:15000});
  await p.sim(.18);
  const before=await p.evaluate(async()=>{const {height}=await import('/js/khland.js');const v=VB.G.veh,m=VB.prologue.markers()[0].pos;return {alt:v.pos.y-height(v.pos.x,v.pos.z),distance:Math.hypot(v.pos.x-m.x,v.pos.z-m.z),hint:VB.G.hints,expanded:document.querySelector('.objective-restore[aria-label="Mission"]').getAttribute('aria-expanded')};});
  assert.ok(before.alt>100&&before.distance>100);assert.notEqual(before.hint,false);
  await p.waitForTimeout(7100);
  const collapsed=()=>p.evaluate(()=>document.querySelector('.objective-restore[aria-label="Mission"]').getAttribute('aria-expanded')==='false');
  assert.equal(await collapsed(),true,'desktop auto collapsed while high');
  const low=await p.evaluate(async()=>{
   const {height}=await import('/js/khland.js'),v=VB.G.veh,m=VB.prologue.markers()[0].pos;
   const side=v.pos.clone().sub(m).setY(0).normalize(),aim=m.clone().addScaledVector(side,53);aim.y=height(aim.x,aim.z)+8;
   const radio=document.querySelector('.radio.subtitle');
   let count=0, obs=new MutationObserver(rs=>{for(const r of rs)if(r.target.nodeName==='SPAN'&&/Move closer to the Landing flats marker/.test(r.target.textContent))count++;});
   obs.observe(radio,{subtree:true,childList:true,characterData:true});
   window.qa12RadioCount=()=>count;
   for(let i=0;i<1800;i++){
    const d=v.pos.distanceTo(aim);B.flyTo(aim,Math.min(.5,Math.max(.045,d/230)));B.sim(.06);
    if(i%5===0)await new Promise(r=>setTimeout(r,0));
    if(!radio.hidden&&/Move closer to the Landing flats marker/.test(radio.textContent)){
     B.key('KeyW',false);B.key('KeyS',false);return {i,alt:v.pos.y-height(v.pos.x,v.pos.z),distance:Math.hypot(v.pos.x-m.x,v.pos.z-m.z),radio:radio.innerText,visible:radio.getBoundingClientRect().width>0,collapsed:document.querySelector('.objective-restore[aria-label="Mission"]').getAttribute('aria-expanded'),prompt:B.prompt(),stage:VB.prologue.stage};
    }
   }
   return {missing:true,alt:v.pos.y-height(v.pos.x,v.pos.z),distance:Math.hypot(v.pos.x-m.x,v.pos.z-m.z),radio:radio.innerText,stage:VB.prologue.stage,frozen:VB.G.frozen,prompt:B.prompt()};
  });
  console.log('QA12 registered landing checkpoint',JSON.stringify(before));console.log('QA12 ordinary input approach',JSON.stringify(low));
  await p.shot('qa12-collapsed-radio');
  assert.ok(!low.missing&&low.alt<=30&&low.distance>=16&&low.visible&&low.collapsed==='false'&&low.stage==='landing',JSON.stringify(low));
  assert.match(low.radio,/16 m circle/);assert.doesNotMatch(low.prompt,/\bLand\b/);
  const landing=await p.evaluate(async()=>{
   const {height}=await import('/js/khland.js'),v=VB.G.veh,m=VB.prologue.markers()[0].pos;
   for(let i=0;i<1250&&VB.prologue.stage==='landing';i++){
    if(VB.G.mode==='fly'){const d=v.pos.distanceTo(m);B.flyTo(m,Math.min(.5,Math.max(.045,d/230)));if(/\bLand\b/.test(B.prompt())){B.key('KeyW',false);B.key('KeyS',false);B.tap('KeyE');}}
    B.sim(.06);if(i%5===0)await new Promise(r=>setTimeout(r,0));
   }
   B.key('KeyW',false);B.key('KeyS',false);return{stage:VB.prologue.stage,mode:VB.G.mode,parked:v.parked,rest:Math.abs(v.pos.y-height(v.pos.x,v.pos.z)-v.D.rest),count:window.qa12RadioCount(),saved:JSON.parse(localStorage.getItem('veyra-burning-2-slot1')).flags.prologue};
  });
  console.log('QA12 ordinary touchdown',JSON.stringify(landing));await p.shot('qa12-touchdown');
  assert.deepEqual([landing.stage,landing.mode,landing.parked,landing.saved],['walk','foot',true,'walk']);
  assert.ok(landing.rest<.1);assert.equal(landing.count,1,'one actual radio DOM update');assert.deepEqual(p.errs,[]);
 }catch(e){console.log('QA12 diagnostic boot/title',JSON.stringify(await p.evaluate(()=>({boot:document.getElementById('boot')?.innerText??null,ready:!!window.VB,stage:window.VB?.prologue.stage??null,zone:window.VB?.G.zone??null,mode:window.VB?.G.mode??null,buttons:[...document.querySelectorAll('button')].filter(x=>!x.hidden&&x.getBoundingClientRect().width).slice(0,20).map(x=>x.innerText)})).catch(e=>String(e))));throw e;}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
