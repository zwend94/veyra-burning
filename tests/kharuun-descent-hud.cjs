// Focused browser acceptance, no replay of the opening film. An isolated,
// valid format-2 chart checkpoint is the fixture; all travel/landing/navigation
// actions afterwards use the existing keyboard/mouse or actual touch controls.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const touch = process.argv[2] === 'phone';
(async()=>{
  const [b,p] = await open({w:touch?390:1280,h:touch?844:800,touch,tap:touch,init:[()=>{
    localStorage.setItem('veyra-burning-set', JSON.stringify({quality:0}));
    if(!localStorage.getItem('veyra-burning-2-slot1'))localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:0,step:0,last:'halden',lastZone:'city',credits:250,ship:'kestrel',owned:['kestrel'],flags:{prologue:'chart'}}));
  }]});
  const click = loc => touch ? loc.tap() : loc.click();
  async function bot(){
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B?.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  }
  const state=()=>p.evaluate(()=>({stage:VB.prologue.stage,mode:VB.G.mode,zone:VB.G.zone,alive:VB.P.alive,pos:VB.P.pos.toArray()}));
  const visibleEnemies=()=>p.evaluate(()=>[...document.querySelectorAll('.mk.k-enemy')].filter(e=>!e.hidden).length);
  const resume=async()=>{await click(p.getByRole('button',{name:'Continue',exact:true}));await bot();await p.waitForTimeout(1700);await p.sim(.12);};
  const input=async(which,limit,stopStage)=>p.evaluate(async({which,limit,stopStage})=>{
    const stop=()=>{for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);B.mouse(0,false);};
    let touchdown=false;
    for(let t=0;t<limit&&VB.prologue.stage!==stopStage&&VB.P.alive;t+=.06){
      const m=VB.prologue.markers()[0],v=VB.G.veh;
      if(which==='orbit'&&v&&!VB.G.skip&&!VB.G.crossing)B.flyTo(m.pos,.85);
      else if(which==='landing'&&VB.G.mode==='fly'&&!VB.G.crossing&&m&&v){
        B.flyTo(m.pos,Math.min(.5,Math.max(.045,v.pos.distanceTo(m.pos)/230)));
        if(/\bLand\b/.test(B.prompt())){ stop();B.tap('KeyE');B.sim(.06);assertLanding(); }
      }else if(which==='walk'&&m&&VB.G.mode==='foot')B.key('KeyW',B.face(m.pos.x,m.pos.y+1.2,m.pos.z,.7)<.24);
      B.sim(.06);
      if(VB.G.mode==='auto')touchdown=true;
      if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
    }
    stop();
    return {stage:VB.prologue.stage,mode:VB.G.mode,zone:VB.G.zone,alive:VB.P.alive,touchdown,used:B.used,blocked:B.blocked};
    function assertLanding(){if(VB.G.mode==='auto')touchdown=true;}
  },{which,limit,stopStage});
  try{
    await resume();
    assert.equal((await state()).stage,'chart');
    // Chart action is player input; not direct placement or a forced transition.
    if(touch){await p.locator('.tb[data-act="map"]').tap();await p.sim(.12);}
    else await p.evaluate(()=>{B.tap('KeyM');B.sim(.06);});
    assert.equal(await p.evaluate(()=>VB.ui.isOpen()),true,'actual input opens chart');
    await p.waitForTimeout(300);
    const kh=p.locator('.map .places li').filter({has:p.locator('b',{hasText:/^Kharuun$/})});
    await click(kh.getByRole('button',{name:/skip drive/i}));
    await p.evaluate(async()=>{for(let i=0;i<340&&VB.G.skip;i++){B.sim(.05);if(i%20===0)await new Promise(r=>setTimeout(r,0));}});
    assert.equal((await state()).zone,'kharuun-orbit');
    await p.evaluate(()=>{window.arrivalShip=VB.G.veh;});
    let result=await input('orbit',42,'landing');
    assert.equal(result.stage,'landing',JSON.stringify(result));
    assert.deepEqual([result.zone,result.mode],['kharuun','fly']);
    assert.ok(await p.evaluate(()=>VB.G.veh===arrivalShip&&!arrivalShip.parked&&arrivalShip.pos.y>500),'actual crossing retains craft and altitude');
    await p.waitForTimeout(800);await p.sim(.18);
    assert.ok(await p.evaluate(()=>VB.cam.position.distanceTo(VB.G.veh.pos)<200),'camera settled at current surface craft before capture');
    await p.shot('arrival-'+(touch?'phone':'desktop'));
    // The ordinary Land control performs physical touchdown and disembarkation.
    result=await input('landing',75,'walk');
    assert.equal(result.stage,'walk',JSON.stringify(result));
    assert.equal(result.touchdown,true,'flight became auto during requested landing');
    assert.ok(await p.evaluate(async()=>{const {height}=await import('/js/khland.js');return VB.G.mode==='foot'&&VB.G.veh===null&&arrivalShip.parked&&Math.abs(arrivalShip.pos.y-height(arrivalShip.pos.x,arrivalShip.pos.z)-arrivalShip.D.rest)<.1;}));
    await p.shot('touchdown-'+(touch?'phone':'desktop'));
    if(touch)assert.ok(result.used?.act&&result.used?.thr&&result.used?.stick,JSON.stringify(result));
    result=await input('walk',24,'defend');
    assert.equal(result.stage,'defend',JSON.stringify(result));
    // Alert them naturally so the generic marker source is also eligible.
    const alert=await p.evaluate(()=>{const targets=()=>VB.G.ents.filter(e=>e.prologue&&e.alive&&e.faction==='pirate');for(let i=0;i<190&&!targets().every(e=>e.alert);i++)B.sim(.06);return targets().map(e=>({alert:e.alert,id:e.id}));});
    assert.equal(alert.length,2);assert.ok(alert.every(e=>e.alert),JSON.stringify(alert));
    assert.equal(await visibleEnemies(),2);
    await p.shot('two-enemies-'+(touch?'phone':'desktop'));
    // Named damage fixture checks real HUD entity removal, not combat aim.
    await p.evaluate(()=>{VB.G.ents.find(e=>e.prologue&&e.alive&&e.faction==='pirate').hit(9999,VB.P);B.sim(.12);});
    assert.equal(await visibleEnemies(),1);
    const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
    assert.deepEqual([saved.v,saved.last,saved.lastZone,saved.flags.prologue],[2,'halden','city','defend']);
    await p.evaluate(()=>{VB.prologue.retry();B.sim(.12);});
    assert.equal(await visibleEnemies(),2);
    assert.ok(await p.evaluate(old=>VB.G.ents.filter(e=>e.prologue&&e.alive&&e.faction==='pirate').every(e=>!old.includes(e.id)),alert.map(e=>e.id)));
    await p.reload({waitUntil:'commit'});
    await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
    await resume(); await p.sim(.12);
    assert.equal((await state()).stage,'defend');
    assert.equal(await visibleEnemies(),2,'reload recreates only the two saved checkpoint actors');
    await p.evaluate(()=>{for(const e of VB.G.ents.filter(e=>e.prologue&&e.alive&&e.faction==='pirate'))e.hit(9999,VB.P);B.sim(.12);});
    assert.equal(await visibleEnemies(),0);
    assert.equal((await state()).stage,'listen');
    assert.equal(p.errs.length,0);
    console.log(JSON.stringify({device:touch?'phone':'desktop',orbitalArrival:true,physicalLanding:true,markerCounts:[2,1,2,2,0],save:saved.flags.prologue,pageErrors:p.errs.length}));
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
