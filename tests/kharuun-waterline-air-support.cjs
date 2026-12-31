// Staged post-air-corridor operation at the Mast; actual ground orders and native aircraft simulation.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');
(async()=>{
  const [browser,p] = await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[()=>{
    localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
    localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:99,last:'ashwater',lastZone:'kharuun',ship:'kestrel',owned:['kestrel'],flags:{orbit:1,flown:1,kharuun:{step:5,choice:'cut'}}}));
  }]});
  const use=b=>phone?b.tap():b.click();
  const action=async name=>{
    if(phone)await p.locator('#touch [data-act="act"]').tap();else await p.keyboard.press('KeyE');
    await p.sim(.24);
    const dialog=p.getByRole('dialog',{name:'Hold the Waterline'});
    const choice=dialog.getByRole('button',{name});
    for(let i=0;i<10&&!await choice.isVisible();i++){
      const next=dialog.getByRole('button',{name:'Next',exact:true});
      if(await next.isVisible())await use(next);
      await p.waitForTimeout(150);
    }
    await use(choice);await p.sim(.25);
  };
  try {
    await use(p.getByRole('button',{name:'Continue',exact:true}));
    await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot'&&!VB.G.crossing&&!VB.G.frozen,null,{polling:150,timeout:90000});
    await p.settleScene();
    await p.evaluate(async()=>{
      const {startMilitaryOperation}=await import('/js/military-operations.js');
      const {waterline,DISPATCH}=await import('/js/kharuun-operation.js');
      const {placePlayer}=await import('/js/player.js');
      const {height}=await import('/js/khland.js');
      const g=VB.G, op=startMilitaryOperation(DISPATCH);
      op.pathway='ground';op.objectives.picket='kindling';op.objectives['air-lane']='kindling';
      g.flags.militaryOperations={[DISPATCH]:op};
      let handle;
      for(let i=0;i<240 && !handle;i++){
        VB.step(1/60);handle=g.handles.find(h=>h.label==='Issue Waterline ground orders');
        if(i%30===0)await new Promise(r=>setTimeout(r,0));
      }
      if(!handle)throw Error('Missing ground orders handle '+JSON.stringify({zone:g.zone,mode:g.mode,safe:g.safe,frozen:g.frozen,crossing:g.crossing,op:g.flags.militaryOperations[DISPATCH]}));
      placePlayer(handle.pos.x,height(handle.pos.x,handle.pos.z),handle.pos.z,0);
      for(let i=0;i<30;i++)VB.step(1/60);
    });
    await action(/Hold fire/);
    await action(/Request the relief gunship/);
    const snapshot=()=>p.evaluate(()=>{
      const g=VB.G,ship=g.ents.find(e=>e.name==='Ashwater relief gunship');
      return {support:g.flags.militaryOperations['kharuun:waterline'].support?.mast,order:g.flags.militaryOperations['kharuun:waterline'].orders?.ground,ship:ship?{alive:ship.alive,burst:ship.ai.burst||0,target:ship.ai.tgt?.name||null,chooses:ship.choose()?.name||null}:null,count:g.ents.filter(e=>e.name==='Ashwater relief gunship').length};
    });
    await p.sim(.8);
    const held=await snapshot();
    assert.equal(held.support,'mast-gunship');assert.equal(held.order,'hold');assert.equal(held.count,1);assert.equal(held.ship.chooses,null);assert.equal(held.ship.burst,0);
    await action(/Engage nearby opposition/);
    await p.sim(.6);
    const resumed=await snapshot();
    assert.equal(resumed.order,'engage');assert.ok(resumed.ship?.chooses,JSON.stringify(resumed));
    const measured=await p.evaluate(()=>{
      VB.draw();const i=VB.renderer.info;
      return{draws:i.render.calls,triangles:i.render.triangles,geometries:i.memory.geometries,textures:i.memory.textures,heapMiB:performance.memory.usedJSHeapSize/1048576};
    });
    console.log('active gunship',JSON.stringify(measured));
    const limits=phone?{draws:210,triangles:1460000,geometries:550,textures:85,heapMiB:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heapMiB:245};
    for(const [key,limit] of Object.entries(limits))assert.ok(measured[key]<=limit,key+': '+measured[key]);
    const fired=await p.evaluate(async()=>{
      const g=VB.G,ship=g.ents.find(e=>e.name==='Ashwater relief gunship');
      const {waterline}=await import('/js/kharuun-operation.js');
      const {placePlayer}=await import('/js/player.js');
      const {height}=await import('/js/khland.js');
      const point=waterline.marker('kharuun').pos;
      // Move the staged observer away from the infantry while staying inside the bounded encounter.
      placePlayer(point.x+125,height(point.x+125,point.z),point.z,0);
      const targets=g.ents.filter(e=>e.mission&&e.faction==='dominion'&&e.kind==='troop');
      let hits=0,damage=0;
      for(const e of targets){const original=e.hit;e.hit=function(dmg,own,...args){
        const before=e.hull;const result=original.call(e,dmg,own,...args);
        if(own===ship){hits++;damage+=Math.max(0,before-e.hull)}return result;
      };}
      let frames=0;
      for(;frames<3000 && VB.P.alive && hits===0;frames++){
        VB.step(1/60);
        if(frames%120===0)await new Promise(r=>setTimeout(r,0));
      }
      return{burst:ship.ai.burst||0,frames,alive:VB.P.alive,hits,damage,targets:targets.length};
    });
    assert.ok(fired.burst>0 && fired.alive && fired.hits>0 && fired.damage>0,JSON.stringify(fired));
    console.log('live gunship fire and native impact',JSON.stringify(fired));
    // Loss and repeated cleanup through the existing damage path are staged, not a player combat victory.
    await p.evaluate(()=>{
      const ship=VB.G.ents.find(e=>e.name==='Ashwater relief gunship');
      if(ship?.alive){ship.shield=0;ship.hit(1e6,null);}
      for(let i=0;i<30;i++)VB.step(1/60);
    });
    const lost=await p.evaluate(()=>VB.G.flags.militaryOperations['kharuun:waterline'].casualties?.mast?.includes('mast-gunship'));
    assert.equal(lost,true);
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')).flags.militaryOperations['kharuun:waterline'].casualties.mast.includes('mast-gunship')),true);
    assert.equal(p.errs.length,0);console.log('PASS staged live ground support, actual hold/request/engage orders, firing and persistent casualty');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
