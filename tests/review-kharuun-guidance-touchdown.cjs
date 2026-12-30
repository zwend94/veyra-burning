// REVIEW ONLY: narrowed existing kharuun-descent-hud.cjs route. A valid seeded
// Format 2 chart checkpoint; all subsequent travel/landing uses the existing
// input bot/touchbot through actual game controls. Never continue beyond touchdown.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {open,rendererName}=require('./lib.cjs');
(async()=>{
  const [b,p]=await open({w:390,h:844,touch:true,tap:true,init:[()=>{
    localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
    if(!localStorage.getItem('veyra-burning-2-slot1'))localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:0,step:0,last:'halden',lastZone:'city',credits:250,ship:'kestrel',owned:['kestrel'],flags:{prologue:'chart'}}));
  }]});
  const evidence={base:process.env.REVIEW_BASE,viewport:[390,844],softwareRenderer:await rendererName(p),seed:'valid Format2 chart checkpoint; no unseeded first-hour or physical-device claim',phases:[],tracks:[],images:[]};
  const phase=async name=>{
    const out=await p.evaluate(()=>{
      VB.draw(); const o=VB.prologue.objective(), panel=document.querySelector('.plate.obj:not(.job)'), restore=document.querySelector('.objective-restore');
      const shown=e=>!!e&&!e.closest('[hidden]')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0;
      const v=VB.G.veh||window.arrivalShip,m=VB.prologue.markers()[0];
      const pitch=v?Math.asin(Math.max(-1,Math.min(1,new (v.pos.constructor)(0,0,-1).applyQuaternion(v.q).y))):null;
      return {stage:VB.prologue.stage,zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive,skip:VB.G.skip?.name||null,objective:o?.text,sub:o?.sub,hint:o?.hint||null,shown:shown(panel)?panel.innerText:shown(restore)?restore.innerText:null,panelVisible:shown(panel),pos:v?.pos.toArray()||VB.P.pos.toArray(),marker:m?.pos.toArray()||null,pitch};
    });
    evidence.phases.push({name,...out}); console.log('PHASE',name,JSON.stringify(out)); return out;
  };
  const shot=async name=>{await p.shot('review-kharuun-'+name);evidence.images.push('review-kharuun-'+name+'.png');};
  const input=async(which,limit,stopStage)=>p.evaluate(async({which,limit,stopStage})=>{
    const stop=()=>{for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);B.mouse(0,false);};
    const samples=[];let touchdown=false,waitObjective=null,t=0;
    const sample=()=>{const v=VB.G.veh||window.arrivalShip,m=VB.prologue.markers()[0];if(!v||!m)return;const d=Math.hypot(v.pos.x-m.pos.x,v.pos.z-m.pos.z);samples.push({t:+t.toFixed(2),stage:VB.prologue.stage,mode:VB.G.mode,pos:v.pos.toArray(),marker:m.pos.toArray(),horizontalGap:d,verticalGap:v.pos.y-m.pos.y});};
    for(;t<limit&&VB.prologue.stage!==stopStage&&VB.P.alive;t+=.06){
      const m=VB.prologue.markers()[0],v=VB.G.veh;
      if(Math.round(t/.06)%15===0)sample();
      if(which==='orbit'&&v&&!VB.G.skip&&!VB.G.crossing)B.flyTo(m.pos,.85);
      else if(which==='landing'&&VB.G.mode==='fly'&&!VB.G.crossing&&m&&v){
        B.flyTo(m.pos,Math.min(.5,Math.max(.045,v.pos.distanceTo(m.pos)/230)));
        if(/\bLand\b/.test(B.prompt())){stop();B.tap('KeyE');B.sim(.06);}
      }
      B.sim(.06);
      if(VB.G.mode==='auto'){touchdown=true;if(!waitObjective){const o=VB.prologue.objective();waitObjective={text:o?.text,sub:o?.sub,hint:o?.hint||null};sample();}}
      if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
    }
    stop();sample();return {which,elapsedSim:+t.toFixed(2),stage:VB.prologue.stage,mode:VB.G.mode,zone:VB.G.zone,alive:VB.P.alive,touchdown,waitObjective,used:B.used,blocked:B.blocked,samples};
  },{which,limit,stopStage});
  try{
    await p.getByRole('button',{name:'Continue',exact:true}).tap();
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B?.inp,null,{polling:50});
    await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.waitForTimeout(1700);await p.sim(.12);
    let q=await phase('outbound-chart');assert.equal(q.stage,'chart');assert.match(q.objective,/Open the chart.*Kharuun/);assert.match(q.hint.keys[0][0],/Skip drive/);assert.match(q.shown||'',/Open the chart.*Kharuun/);
    await p.locator('.tb[data-act="map"]').tap();await p.sim(.12);assert.equal(await p.evaluate(()=>VB.ui.isOpen()),true);
    await p.waitForTimeout(300);await shot('01-chart');
    const kh=p.locator('.map .places li').filter({has:p.locator('b',{hasText:/^Kharuun$/})});
    await kh.getByRole('button',{name:/skip drive/i}).tap();await p.sim(.06);
    q=await phase('skip-in-progress');assert.equal(q.skip,'Kharuun');assert.match(q.objective,/Skip drive to Kharuun in progress/);assert.equal(q.hint,null);
    await p.evaluate(async()=>{for(let i=0;i<340&&VB.G.skip;i++){B.sim(.05);if(i%20===0)await new Promise(r=>setTimeout(r,0));}});
    q=await phase('orbit-approach');assert.equal(q.zone,'kharuun-orbit');assert.equal(q.stage,'chart');assert.match(q.objective,/Fly toward Kharuun/);assert.match(q.hint.keys[0][0],/Speed slider/);assert.match(q.shown||'',/Fly toward Kharuun/);assert.doesNotMatch(q.hint.keys[0][0],/Skip drive/);
    await shot('02-approach');await p.evaluate(()=>{window.arrivalShip=VB.G.veh;});
    let result=await input('orbit',42,'landing');evidence.tracks.push(result);assert.equal(result.stage,'landing',JSON.stringify(result));assert.deepEqual([result.zone,result.mode],['kharuun','fly']);
    assert.ok(await p.evaluate(()=>VB.G.veh===arrivalShip&&!arrivalShip.parked&&arrivalShip.pos.y>500),'actual crossing retains craft and altitude');
    await p.waitForTimeout(800);await p.sim(.18);assert.ok(await p.evaluate(()=>VB.cam.position.distanceTo(VB.G.veh.pos)<200));
    q=await phase('surface-landing');assert.match(q.objective,/Ashwater.*marked flats/);assert.match(q.sub,/shallow/);assert.match(q.shown||'',/Ashwater.*marked flats/);
    evidence.surfaceEntry={horizontalGap:Math.hypot(q.pos[0]-q.marker[0],q.pos[2]-q.marker[2]),verticalGap:q.pos[1]-q.marker[1],pitch:q.pitch};
    console.log('ENTRY',JSON.stringify(evidence.surfaceEntry));assert.ok(evidence.surfaceEntry.horizontalGap>300,'actual arrival has a horizontally displaced approach');await shot('03-surface');
    result=await input('landing',75,'walk');evidence.tracks.push(result);assert.equal(result.stage,'walk',JSON.stringify(result));assert.equal(result.touchdown,true,'ordinary Land transitions through auto');assert.match(result.waitObjective?.text||'',/Wait for touchdown/);assert.equal(result.waitObjective?.hint,null);
    const actual=await p.evaluate(async()=>{const{height}=await import('/js/khland.js');return {parked:arrivalShip.parked,foot:VB.G.mode==='foot'&&VB.G.veh===null,groundDelta:arrivalShip.pos.y-height(arrivalShip.pos.x,arrivalShip.pos.z)-arrivalShip.D.rest,alive:VB.P.alive};});assert.ok(actual.parked&&actual.foot&&actual.alive&&Math.abs(actual.groundDelta)<.1);assert.ok(result.used?.act&&result.used?.thr&&result.used?.stick,JSON.stringify(result));
    evidence.touchdown={...actual,waitObjective:result.waitObjective,used:result.used};q=await phase('landed-foot');assert.equal(q.stage,'walk');await shot('04-touchdown');assert.equal(p.errs.length,0);evidence.passed=true;console.log('TOUCHDOWN',JSON.stringify(evidence.touchdown));
  }finally{
    evidence.pageErrors=p.errs;fs.writeFileSync(path.join(__dirname,'shots','review-kharuun-evidence.json'),JSON.stringify(evidence,null,2));await b.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
