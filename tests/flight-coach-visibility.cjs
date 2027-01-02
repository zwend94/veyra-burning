// Fresh actual prologue start. Geometry is projected from the real guide torus;
// native touch Hide/Restore and guide-throttle steering exercise the same HUD.
const {open}=require('./lib.cjs');
const path=require('node:path');
async function verifyGuideCoach(tag='wide'){
 const wide=tag==='wide';
 const[b,p]=await open({w:wide?844:390,h:wide?390:844,touch:true,tap:true,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]});
 async function state(label){
   const z=await p.evaluate(async()=>{
     const {THREE}=await import('/js/core.js'),pnt=VB.prologue.markers().find(m=>m.label==='Guide ring')?.pos;if(!pnt)throw Error('actual prologue Guide ring marker missing');
     VB.draw();VB.scene.updateMatrixWorld(true);VB.cam.updateMatrixWorld(true);
     let ring=null;VB.scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='TorusGeometry'&&o.position.distanceTo(pnt)<.1)ring=o;});if(!ring)throw Error('actual ring mesh missing');
     const v=new THREE.Vector3(),a=ring.geometry.attributes.position;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
     for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);ring.localToWorld(v).project(VB.cam);const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
     const rect=e=>{if(!e||!e.offsetParent)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom];};
     const panel=document.querySelector('.tl .obj:not(.job)'),clip=rect(panel.parentElement),raw=rect(panel),card=raw&&clip?[Math.max(raw[0],clip[0]),Math.max(raw[1],clip[1]),Math.min(raw[2],clip[2]),Math.min(raw[3],clip[3])]:null;
     const retParts=[...document.querySelectorAll('.ret .t,.ret .dot')].map(rect).filter(Boolean);
     const ret=retParts.length?[Math.min(...retParts.map(r=>r[0])),Math.min(...retParts.map(r=>r[1])),Math.max(...retParts.map(r=>r[2])),Math.max(...retParts.map(r=>r[3]))]:null;
     const mark=[...document.querySelectorAll('.flight-markers .mk:not([hidden])')].find(el=>el.innerText.includes('Guide ring'));
     const marker=rect(mark?.querySelector('span')),hint=rect(panel.querySelector('.hint')),hide=rect(panel.querySelector('.objective-hide')),banner=rect(document.querySelector('.banner.subtitle:not([hidden])'));
     const overlap=(a,b)=>a&&b&&Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1;
     const controls=[...document.querySelectorAll('.tb,#tl-thr,#tl-thr > span,#tl-thr > small,#tl-stick i')].filter(e=>e.offsetParent).map(e=>[e.dataset.act||e.id||(e.parentElement.id==='tl-thr'?'speed-'+e.tagName.toLowerCase():'stick'),rect(e)]);
     const inside=(a,b)=>!!(a&&b&&a[0]>=b[0]-1&&a[1]>=b[1]-1&&a[2]<=b[2]+1&&a[3]<=b[3]+1);
     const ringRect=[x0,y0,x1,y1];return {viewport:[innerWidth,innerHeight],stage:VB.prologue.stage,alive:VB.P.alive,card,ret,marker,hint,hide,banner,ring:ringRect,text:panel.innerText,clip,raw,speedLabel:rect(document.querySelector('#tl-thr > span')),scrollable:panel.parentElement.scrollHeight>panel.parentElement.clientHeight,hintVisible:inside(hint,card),hideVisible:inside(hide,card)&&hide[3]-hide[1]>=43.5&&panel.querySelector('.objective-hide').contains(document.elementFromPoint((hide[0]+hide[2])/2,(hide[1]+hide[3])/2)),coveredRing:!!overlap(card,ringRect),coveredReticle:!!overlap(card,ret),coveredMarker:!!overlap(card,marker),bannerOverCard:!!overlap(banner,card),controlsOverCard:controls.filter(([,r])=>overlap(card,r)).map(([id])=>id)};
   });console.log(label+' '+JSON.stringify(z));await p.shot('qa02-coach-'+tag+'-'+label);return z;
 }
 try{
   await p.getByRole('button',{name:'Begin story',exact:true}).tap();
   await p.getByRole('button',{name:'Skip briefing',exact:true}).waitFor({timeout:15000});
   await p.waitForTimeout(230);await p.getByRole('button',{name:'Skip briefing',exact:true}).tap();
   await p.waitForFunction(()=>VB.prologue.stage==='flight'&&!VB.ui.isOpen(),null,{timeout:15000,polling:50});
   await p.sim(.2);await p.waitForTimeout(500);
   const first=await state('initial');await p.waitForTimeout(8000);await p.sim(.2);const later=await state('later');
   const assert=require('node:assert/strict');
   const clear=s=>{assert.ok(s.alive&&s.hintVisible&&s.hideVisible&&s.ret&&s.marker&&s.speedLabel&&/Speed slider/.test(s.text),'actual lesson and Hide visible '+JSON.stringify(s));assert.ok(!s.coveredRing&&!s.coveredReticle&&!s.coveredMarker&&!s.bannerOverCard&&!s.controlsOverCard.length,'actual ring/reticle/marker/banner and touch controls stay clear '+JSON.stringify(s));};
   clear(first);clear(later);
   await p.locator('.tl .obj:not(.job) .objective-hide').tap();await p.sim(.1);
   assert.ok(await p.locator('.mt-g[data-mission="main"] .mt-head[aria-expanded="false"]').isVisible(),'manual Hide preserves a restoration control (the category header)');
   await p.waitForTimeout(300);await p.sim(.1);
   assert.ok(await p.locator('.tl .obj:not(.job)').isHidden(),'lesson never overrides explicit Hide');
   await p.locator('.mt-g[data-mission="main"] .mt-head').tap();await p.sim(.1);
   clear(await state('restored'));
   // Use the normal touch controller to fly toward the real first ring.
   for(const f of ['bot.js','touchbot.js'])await p.addScriptTag({path:path.join(__dirname,f)});
   const moved=await p.evaluate(async()=>{
     const first=VB.prologue.markers()[0].pos.clone();let elapsed=0;
     const same=()=>VB.prologue.stage==='flight'&&VB.prologue.markers()[0]?.pos.distanceTo(first)<.1;
     while(same()&&VB.P.alive&&elapsed<25){B.flyTo(first,.48);B.sim(.06);elapsed+=.06;if(Math.round(elapsed/.06)%5===0)await new Promise(r=>setTimeout(r,0));}
     for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);
     return {passed:!same(),stage:VB.prologue.stage,alive:VB.P.alive,elapsed,used:B.used,blocked:B.blocked};
   });
   console.log('ACTUAL GUIDE INPUT '+JSON.stringify(moved));
   assert.ok(moved.passed&&moved.stage==='flight'&&moved.alive&&moved.used.thr&&!moved.blocked.thr,'ordinary touch guided first ring, still in flight phase');
   assert.equal(p.errs.length,0);
   console.log('Actual guide ring, reticle, explicit Hide/Restore and first guide input pass '+tag);
 }finally{await b.close();}
}
module.exports=verifyGuideCoach;
if(require.main===module) verifyGuideCoach(process.argv[2]||'wide').catch(e=>{console.error(e);process.exitCode=1;});
