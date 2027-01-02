// Staged owned gear, then ordinary desktop/touch selection and firing on the live game.
const path=require('node:path'), assert=require('node:assert/strict'), portrait=process.argv.includes('portrait'),phone=process.argv.includes('phone')||portrait,tier1=process.argv.includes('tier1');
require('./lib.cjs').run(async p=>{
  await p.evaluate(async ({tier1,portrait})=>{
    const R=await import('/js/rpg.js');
    VB.G.story=1;VB.G.flags.blade=false;VB.G.prologueActive=false;VB.missions.start();
    R.addXp(R.xpFor(30),'fixture');for(const f of R.FACTIONS)R.rpgState().standing[f]=100;
    const owned=[['sidearm','sidearm'],['scattergun','scattergun'],['longbolt','longbolt'],...(tier1?[]:[['primary','pulse']])];
    for(const [slot,family] of owned){
      const entry=portrait?(slot==='sidearm'||slot==='longbolt'):tier1;
      const item=R.give('ground_'+family+(entry?'_t1_balanced':'_t2_specialist'));if(!item||R.equip(item.uid,slot)!==slot)throw Error('actual catalogue gear '+family);
    }
  },{tier1,portrait});
  await p.sim(.4);
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  if(portrait){
    assert.equal(tier1,false,'mixed kit uses portrait profile alone');
    const cdp=await p.context().newCDPSession(p),rows=[],direct=[];
    const point=async(selector,id)=>{
      const q=p.locator(selector);await q.waitFor({state:'visible'});const b=await q.boundingBox();
      assert.ok(b&&b.width>=44&&b.height>=44,selector+' actual visible touch target');
      const x=b.x+b.width/2,y=b.y+b.height/2;
      assert.ok(await p.evaluate(({x,y,selector})=>!!document.elementFromPoint(x,y)?.closest(selector),{x,y,selector}),selector+' not occluded');
      return {x,y,id};
    };
    const check=async index=>{
      await p.sim(.15);await p.evaluate(()=>VB.draw());
      const w=await p.evaluate(async()=>{
        const P=VB.P,R=await import('/js/rpg.js'),{groundWeapon}=await import('/js/player.js'),I=await import('/js/input.js');
        const profile=groundWeapon(),meta=R.equippedGroundWeapon(P.weapon);
        return {index:P.weapon,id:profile.id,name:profile.name,meta:meta?.id,metaName:meta?.name,mode:VB.G.mode,
          pressed:[...document.querySelectorAll('#touch [data-weapon-slot][aria-pressed="true"]')].map(e=>+e.dataset.weaponSlot),
          padHidden:document.getElementById('tl-blade-gesture')?.hidden===true,aim:I.down('aim'),fire:I.down('fire')};
      });
      const ids={0:'ground_sidearm_t1_balanced',1:'ground_scattergun_t2_specialist',2:'ground_longbolt_t1_balanced',4:'ground_pulse_t2_specialist'};
      assert.deepEqual([w.index,w.id,w.meta],[index,ids[index],ids[index]]);
      assert.equal(w.name,w.metaName);assert.ok(w.name);assert.equal(w.mode,'foot');
      assert.deepEqual(w.pressed,index<3?[index+1]:[]);assert.ok(w.padHidden&&!w.aim&&!w.fire,JSON.stringify(w));
      return w;
    };
    const select=async(index)=>{
      const selector='[data-weapon-slot="'+(index+1)+'"]';await point(selector,1);await p.tap(selector);
      direct.push(await check(index));
    };
    const fire=async(index)=>{
      await p.sim(2);
      const aim=await point('[data-act="aim"]',61),fire=await point('[data-act="fire"]',62);
      // Actual two-finger native touch: hold Aim, then hold Fire while Aim
      // remains active. Release both afterwards and verify no stuck source.
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[aim]});
      await p.sim(.65);
      const ready=await p.evaluate(async()=>{
        const I=await import('/js/input.js');return {aim:VB.P.aim,aimHeld:I.down('aim'),fireHeld:I.down('fire'),cd:VB.P.cd,hot:VB.P.hot};
      });
      assert.ok(ready.aim>.4&&ready.aimHeld&&!ready.fireHeld&&ready.cd<=0&&!ready.hot,JSON.stringify(ready));
      // Capture actual existing projectile slots before the native Fire touch.
      await p.evaluate(async()=>{const {bolts}=await import('/js/fx.js'),P=VB.P;window.entryBoltWitness=bolts.map(b=>[b.own===P,b.l,b.t,b.dmg,...b.p.toArray(),...b.v.toArray()].join('|'));if(bolts.some(b=>b.on&&b.own===P))throw Error('prior shot still live after cooldown');});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[aim,fire]});
      const result=await p.evaluate(async index=>{
        const R=await import('/js/rpg.js'),{groundWeapon}=await import('/js/player.js'),{bolts}=await import('/js/fx.js'),I=await import('/js/input.js'),{G,P}=VB;
        const priorHeat=P.energy,w=groundWeapon(),expected=R.stat(w.statKey,w.dmg*(1+.35*G.upgrades.blaster));let fired=false;
        if(P.weapon!==index||!I.down('aim')||!I.down('fire'))throw Error('native two-finger input did not remain owned');
        for(let i=0;i<30&&!fired;i++){VB.step(1/60);fired=P.cd>0;}
        const sig=b=>[b.own===P,b.l,b.t,b.dmg,...b.p.toArray(),...b.v.toArray()].join('|');
        const shots=bolts.filter((b,i)=>b.own===P&&sig(b)!==window.entryBoltWitness[i]);delete window.entryBoltWitness;
        return {index,id:w.id,name:w.name,fired,cd:P.cd,expectedCd:w.cd,heat:P.energy,expectedHeat:w.heat/R.stat('heatCap',1),priorHeat,
          shots:shots.length,expectedShots:w.n,damage:shots.map(b=>b.dmg),expectedDamage:expected};
      },index);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await p.sim(.05);
      const released=await p.evaluate(async()=>{const I=await import('/js/input.js');return !I.down('aim')&&!I.down('fire')&&document.getElementById('tl-blade-gesture')?.hidden===true;});
      assert.equal(released,true,'both native input sources released');
      assert.ok(result.fired&&Math.abs(result.cd-result.expectedCd)<1e-6&&Math.abs(result.heat-result.expectedHeat)<.02,JSON.stringify(result));
      assert.equal(result.shots,result.expectedShots);assert.ok(result.damage.every(d=>Math.abs(d-result.expectedDamage)<1e-6));
      rows.push(result);
    };
    await p.evaluate(()=>{B.look(0,-350);B.sim(.1);});
    for(const index of [1,2,0]){await select(index);await fire(index);}
    // Pulse stays optional and reachable via the real Swap, not an invisible
    // fourth numbered button. All three direct selectors deselect while active.
    const swap=[];
    for(const index of [1,2,4]){await point('[data-act="missile"]',1);await p.tap('[data-act="missile"]');swap.push(await check(index));}
    await fire(4);
    await select(0);
    assert.deepEqual(direct.map(x=>x.index),[1,2,0,0]);assert.deepEqual(swap.map(x=>x.index),[1,2,4]);
    assert.equal(rows.length,4);await p.shot('ground-weapons-portrait-equipped');
    console.log('actual portrait direct + native two-touch fitted shots',JSON.stringify({direct,swap,rows}));
    return;
  }
  const witness=await p.evaluate(async tier1=>{
    const R=await import('/js/rpg.js'),{groundWeapon}=await import('/js/player.js'),{bolts}=await import('/js/fx.js');
    const {G,P}=VB,tick=(s)=>B.sim(s);
    // Direct profile choice is never injected: start on current ordinary slot,
    // then advance exclusively via mapped Q / actual visible touch Swap.
    const rows=[];
    B.look(0,-350);tick(.1);
    for(const index of tier1?[0,1,2]:[0,1,2,4]){
      if(index!==0){B.tap('KeyQ');tick(.15);}
      if(P.weapon!==index)throw Error('ordinary Swap selected '+P.weapon+' not '+index);
      const w=groundWeapon();if(w.tier!==(tier1?1:2)||w.variant!==(tier1?'balanced':'specialist'))throw Error('wrong actual equipped profile '+JSON.stringify(w));
      if(tier1&&Math.abs(w.dmg-[25.2,11.55,99.75][index])>1e-9)throw Error('real purchased entry impact '+JSON.stringify(w));
      tick(2); B.mouse(2,true);tick(.65);
      if(P.aim<.4||P.cd>0||P.hot)throw Error('ordinary aim/cooldown not ready');
      const before=P.energy;
      // A projectile can strike a nearby collider within this same real step.
      // Witness the actual pool slot being written, even if on=false at return.
      const signature=b=>[b.own===P,b.l,b.t,b.dmg,...b.p.toArray(),...b.v.toArray()].join('|');
      const old=bolts.map(signature);
      if(bolts.some(b=>b.on&&b.own===P))throw Error('prior shot still live after full cooldown');
      B.mouse(0,true);let fired=false;
      for(let i=0;i<30&&!fired;i++){VB.step(1/60);fired=P.cd>0;}
      B.mouse(0,false);B.mouse(2,false);
      if(!fired)throw Error('ordinary fire produced no cooldown');
      const shots=bolts.filter((b,i)=>b.own===P&&signature(b)!==old[i]);
      const expected=R.stat(w.statKey,w.dmg*(1+.35*G.upgrades.blaster));
      rows.push({index,id:w.id,family:w.family,cd:P.cd,expectedCd:w.cd,heat:P.energy,expectedHeat:w.heat/R.stat('heatCap',1),priorHeat:before,shots:shots.length,activeShots:shots.filter(b=>b.on).length,expectedShots:w.n,damage:shots.map(b=>b.dmg),expectedDamage:expected});
    }
    B.tap('KeyQ');tick(.2);const wrapped=P.weapon;
    R.unequip('primary');B.tap('KeyQ');tick(.2);B.tap('KeyQ');tick(.2);B.tap('KeyQ');tick(.2);
    return {rows,wrapped,withoutPrimary:P.weapon,touch:B.used||{},blocked:B.blocked||{}};
  },tier1);
  assert.equal(witness.rows.length,tier1?3:4);
  for(const row of witness.rows){
    assert.ok(Math.abs(row.cd-row.expectedCd)<1e-6,JSON.stringify(row));
    assert.ok(Math.abs(row.heat-row.expectedHeat)<.02,JSON.stringify(row));
    assert.equal(row.shots,row.expectedShots,JSON.stringify(row));
    assert.ok(row.damage.every(d=>Math.abs(d-row.expectedDamage)<1e-6),JSON.stringify(row));
  }
  assert.equal(witness.wrapped,0);assert.equal(witness.withoutPrimary,0);
  if(phone){const n=tier1?3:4;assert.ok(witness.touch.missile>=n+3&&witness.touch.fire>=n&&witness.touch.aim>=n);assert.deepEqual(witness.blocked,{});}
  await p.shot('ground-weapons-'+(tier1?'tier1-':'')+(phone?'phone':'desktop'));
  console.log('actual selected profiles/bolts/heat/cadence and ordinary Swap',JSON.stringify(witness));
},{w:portrait?390:phone?844:1280,h:portrait?844:phone?390:800,touch:phone,tap:phone,freePointer:true});
