// Actual Canopy named Marsh on both input profiles. Staged ordinary save at the
// Canopy, not a natural inter-district flight test. Compare matched native rig
// before model lease and after streaming the same actor.
const assert=require('node:assert/strict');
const {open}=require('./lib.cjs');
const phone=process.argv.includes('phone');
(async()=>{
 const [browser,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[()=>{
  const slot='veyra-burning-2-slot1';localStorage.setItem(slot,JSON.stringify({v:2,story:99,step:0,credits:417,ship:'kestrel',owned:['kestrel'],last:'canopy',lastZone:'city',flags:{orbit:1,flown:1,playtestFunding:true}}));
  const real=window.fetch;window.marshHold=true;window.fetch=(u,o)=>/\/characters\/marsh(?:[-.]|$)/.test(String(u?.url??u))&&window.marshHold?Promise.reject(new TypeError('test asset offline')):real(u,o);
 }]});
 const use=async loc=>{await loc.scrollIntoViewIfNeeded();await p.waitForTimeout(220);return phone?loc.tap():loc.click()};
 const place=async()=>{await p.evaluate(()=>{const n=VB.G.npcs.marsh;VB.G.api.placeAtPoint(n.pos.x+Math.sin(n.yaw)*1.8,n.pos.y,n.pos.z+Math.cos(n.yaw)*1.8);});await p.sim(.15)};
 const observe=async(candidate)=>p.evaluate(async candidate=>{
  const {G,P,cam,renderer}=VB,n=G.npcs.marsh,f=n.group.userData.figure,expected=G.quality===0?'marsh':'marsh-high';
  const end=performance.now()+25000;
  for(let i=0;performance.now()<end&&!(candidate?f.asset===expected:!f.active);i++){
    VB.step(1/30);await new Promise(r=>setTimeout(r,10));
  }
  P.rig.visible=false;cam.position.copy(n.pos).add(new P.pos.constructor(Math.sin(n.yaw)*2.7+.55,1.5,Math.cos(n.yaw)*2.7));cam.lookAt(n.pos.x,n.pos.y+1.06,n.pos.z);cam.updateMatrixWorld();VB.draw();
  const out={candidate,asset:f.asset,active:f.active,actor:n.id,place:n.place,drift:n.pos.distanceTo(n.group.position),draws:renderer.info.render.calls,tris:renderer.info.render.triangles,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,heapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};P.rig.visible=true;return out;
 },candidate);
 try{
  await use(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForFunction(()=>VB.G.zone==='city'&&VB.G.mode==='foot'&&VB.G.npcs.marsh?.group);await p.settleScene();
  // Explicit tier setting before matching views, same setting for both halves.
  await p.evaluate(phone=>{VB.G.quality=phone?0:2;},phone);await place();
  const before=await observe(false);assert.equal(before.asset,null);assert.equal(before.active,false);assert.equal(before.place,'canopy');assert.equal(before.drift,0);await p.screenshot({path:'tests/shots/marsh-'+(phone?'phone':'desktop')+'-before.png'});
  await p.evaluate(()=>window.marshHold=false);
  const after=await observe(true);assert.equal(after.active,true);assert.equal(after.asset,phone?'marsh':'marsh-high');assert.equal(after.actor,'marsh');assert.equal(after.drift,0);await p.screenshot({path:'tests/shots/marsh-'+(phone?'phone':'desktop')+'-after.png'});
  assert.ok(after.draws<=(phone?210:225));assert.ok(after.tris<=1460000);assert.ok(after.geo<=(phone?550:540));assert.ok(after.tex<=(phone?85:100));if(after.heapMiB!==null)assert.ok(after.heapMiB<=(phone?260:245));
  await place();if(phone)await use(p.locator('#touch [data-act="act"]'));else await p.keyboard.press('KeyE');await p.sim(.22);
  const dialog=p.getByRole('dialog',{name:/Marsh/});await dialog.waitFor();
  assert.ok(await dialog.isVisible());await p.screenshot({path:'tests/shots/marsh-'+(phone?'phone':'desktop')+'-dialog.png'});
  console.log(JSON.stringify({before,after,dialogue:'ordinary input passed'}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
