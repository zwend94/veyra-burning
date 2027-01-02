// Staged owned gear, then ordinary desktop/touch selection and firing on the live game.
const path=require('node:path'), assert=require('node:assert/strict'), phone=process.argv.includes('phone'),tier1=process.argv.includes('tier1');
require('./lib.cjs').run(async p=>{
  await p.evaluate(async tier1=>{
    const R=await import('/js/rpg.js');
    VB.G.story=1;VB.G.flags.blade=false;VB.G.prologueActive=false;VB.missions.start();
    R.addXp(R.xpFor(30),'fixture');for(const f of R.FACTIONS)R.rpgState().standing[f]=100;
    const owned=[['sidearm','sidearm'],['scattergun','scattergun'],['longbolt','longbolt'],...(tier1?[]:[['primary','pulse']])];
    for(const [slot,family] of owned){
      const item=R.give('ground_'+family+(tier1?'_t1_balanced':'_t2_specialist'));if(!item||R.equip(item.uid,slot)!==slot)throw Error('actual catalogue gear '+family);
    }
  },tier1);
  await p.sim(.4);
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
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
},{w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true});
