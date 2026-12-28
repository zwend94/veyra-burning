// Focused real software-browser diagnostic for the review-only visual follow-up.
// Recovery positioning is explicit. Raw screenshots intentionally reproduce the
// old paused-RAF capture ordering; stable screenshots wait for fade and simulate
// the frame loop exactly as ordinary play does. No render flags or budgets changed.
const assert=require('node:assert/strict'),path=require('node:path');
const {open}=require('./lib.cjs');
const baseline=process.argv.includes('baseline');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const opts={w:960,h:540,init:[()=>localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}))]};
async function installNoticeLog(p){await p.evaluate(()=>{window.openingNoticeLog=[];for(const key of ['banner','radio']){const old=VB.ui[key];VB.ui[key]=(...args)=>{window.openingNoticeLog.push({key,args});return old(...args);};}});}
async function notices(p){return p.evaluate(()=>openingNoticeLog.filter(x=>x.key==='banner'&&x.args[0]==='Halden Terrace'||x.key==='radio'&&x.args[0]==='Court address'));}
async function stable(p){
 await p.waitForFunction(()=>!VB.G.crossing&&Number(getComputedStyle(document.querySelector('.fade')).opacity)<.02,null,{polling:50,timeout:10000});
 await p.sim(.45);await p.evaluate(()=>VB.draw());
}
async function capture(p,name,{stableFrame=false,zone,place,mode}={}){
 const state=await p.evaluate(async()=>{const {roots,groundAt}=await import('/js/world.js');const {G,P,cam}=VB;const body=P.body.p,level=G.mode==='foot'?groundAt(body.x,body.y+1.5,body.z):null;return {zone:G.zone,place:G.last,mode:G.mode,root:!!roots[G.zone]?.visible,rootChildren:roots[G.zone]?.children.length,cam:cam.position.toArray(),camDistance:cam.position.distanceTo(G.mode==='fly'&&G.veh?G.veh.pos:P.pos),floor:level,bodyY:body.y,fade:Number(getComputedStyle(document.querySelector('.fade')).opacity),crossing:G.crossing,draws:VB.renderer.info.render.calls,triangles:VB.renderer.info.render.triangles};});
 const png=await p.screenshot({path:path.join(__dirname,'shots',name+'.png')});
 const image=await p.evaluate(async data=>{const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const cx=c.getContext('2d');cx.drawImage(im,0,0);const x0=Math.floor(c.width*.22),y0=Math.floor(c.height*.22),w=Math.floor(c.width*.56),h=Math.floor(c.height*.56),p=cx.getImageData(x0,y0,w,h).data;let dark=0,pixels=0;const colors=new Set();for(let i=0;i<p.length;i+=16){pixels++;if(Math.max(p[i],p[i+1],p[i+2])<24)dark++;colors.add((p[i]>>4)*256+(p[i+1]>>4)*16+(p[i+2]>>4));}return{darkFraction:dark/pixels,coarseColors:colors.size};},png.toString('base64'));
 console.log(JSON.stringify({capture:name,stableFrame,...state,...image}));
 if(stableFrame){assert.equal(state.zone,zone);if(place)assert.equal(state.place,place);assert.equal(state.mode,mode);assert.ok(state.root&&state.rootChildren>0,'destination root mounted');assert.ok(state.cam.every(Number.isFinite),'finite camera');assert.ok(state.camDistance<(mode==='foot'?12:160),'camera follows the new player or craft, not prior zone');assert.ok(state.fade<.02&&!state.crossing,'actual transparent fade and settled transition');assert.ok(state.draws>0&&state.triangles>0,'actual WebGL scene rendering');assert.ok(image.darkFraction<.97,'stable central screenshot must not be blank black');if(mode==='foot'){assert.ok(Number.isFinite(state.floor),'surface/deck floor exists');assert.ok(Math.abs(state.bodyY-state.floor)<.5,'character stays on its physical floor');}}
 return {state,image};
}
async function spawn(p,id,zone){await p.evaluate(([id,z])=>{VB.spawnAt(id,z);VB.draw();},[id,zone]);}
async function orbitFrom(p){await p.evaluate(async()=>{const {G,enter}=VB;const v=G.vehicles.find(q=>q.owned&&!q.ground&&q.zone===G.zone);if(!v)throw Error('owned ship missing');enter(v);if(!await G.api.toSpace())throw Error('orbit ascent rejected');});await stable(p);}
async function skipHabes(p){await p.evaluate(async()=>{const {G,step}=VB,wait=ms=>new Promise(r=>setTimeout(r,ms));const ship=G.veh;G.api.openMap();await wait(240);const row=[...document.querySelectorAll('.places li')].find(q=>q.querySelector('b')?.textContent==='Habes');const btn=[...(row?.querySelectorAll('button')||[])].find(q=>/skip drive/i.test(q.textContent));if(!btn)throw Error('Habes skip unavailable');btn.click();await wait(300);for(let i=0;i<900&&G.skip;i++){step(1/60);if(i%30===0)await wait(0);}if(G.zone!=='habes-orbit'||G.veh!==ship||G.skip)throw Error('chart flight did not reach Habes');});await stable(p);}
async function descendHabes(p){await p.evaluate(async()=>{const {G,step}=VB,{surfaceFor}=await import('/js/universe.js'),planet=surfaceFor('habes');G.veh.pos.copy(planet.center);G.veh.pos.z+=planet.entryRadius-10;G.veh.vel.set(0,0,0);for(let i=0;i<3&&!G.crossing;i++)step(1/60);if(!G.crossing)throw Error('descent not triggered');});await stable(p);}
(async()=>{
 const [b,p]=await open(opts),prefix=baseline?'baseline':'fixed';
 try{
  await installNoticeLog(p);await p.startHalden();
  await spawn(p,'crownwater','elyndra');await capture(p,prefix+'-crownwater-raw');await stable(p);await capture(p,prefix+'-crownwater-stable',{stableFrame:true,zone:'elyndra',place:'crownwater',mode:'foot'});
  await wait(5600);const leaked=await notices(p);console.log(JSON.stringify({offworldOpeningNotices:leaked}));
  if(baseline){assert.ok(leaked.some(x=>x.key==='banner'),'baseline demonstrates delayed Halden title leaked');assert.ok(leaked.some(x=>x.key==='radio'),'baseline demonstrates delayed Court address leaked');}else assert.equal(leaked.length,0,'offworld never receives delayed Halden opening notices');
  await spawn(p,'open-water-station','elyndra-orbit');await capture(p,prefix+'-elyndra-orbit-raw');await stable(p);await capture(p,prefix+'-elyndra-orbit-stable',{stableFrame:true,zone:'elyndra-orbit',place:'open-water-station',mode:'foot'});
  await spawn(p,'crownwater','elyndra');await stable(p);await orbitFrom(p);await capture(p,prefix+'-elyndra-flight-stable',{stableFrame:true,zone:'elyndra-orbit',mode:'fly'});
  await skipHabes(p);await capture(p,prefix+'-habes-orbit-flight-stable',{stableFrame:true,zone:'habes-orbit',mode:'fly'});
  await descendHabes(p);await capture(p,prefix+'-habes-descent-flight-stable',{stableFrame:true,zone:'habes',mode:'fly'});
  await spawn(p,'glassmere','habes');await capture(p,prefix+'-habes-landing-raw');await stable(p);await capture(p,prefix+'-habes-landing-stable',{stableFrame:true,zone:'habes',place:'glassmere',mode:'foot'});
  assert.equal(p.errs.length,0,'no uncaught page errors in diagnostic');
 }finally{await b.close();}
 const [b2,p2]=await open(opts);try{await installNoticeLog(p2);await p2.startHalden();await stable(p2);await wait(5500);const onSite=await notices(p2);console.log(JSON.stringify({onLocationOpeningNotices:onSite}));assert.ok(onSite.some(x=>x.key==='banner'),'ordinary Halden opening title preserved');assert.ok(onSite.some(x=>x.key==='radio'),'ordinary Halden opening address preserved');assert.equal(p2.errs.length,0);}finally{await b2.close();}
 console.log('PASS: stable camera/floor/fade and rendered scene, ordinary location notice preservation; '+(baseline?'baseline leakage reproduced':'offworld leakage fixed'));
})().catch(e=>{console.error(e);process.exitCode=1;});
