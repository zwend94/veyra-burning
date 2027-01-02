// Real public chart controls from a declared Format-2 historical checkpoint.
// The fixture supplies only the existing chart checkpoint, never a skip,
// unlock, destination arrival or completion flag. The player chooses the
// Developer lock through Settings and still must fly the historical route.
const assert=require('node:assert/strict'),path=require('node:path');
const {open}=require('./lib.cjs');
const phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
(async()=>{
 const [b,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[()=>{
   localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
   if(!localStorage.getItem('veyra-burning-2-slot1')){
     localStorage.setItem('veyra-burning-2-slot1',JSON.stringify({v:2,story:0,step:0,last:'halden',lastZone:'city',credits:250,ship:'kestrel',flags:{prologue:'chart'},at:1}));
     localStorage.setItem('veyra-burning-2-last','1');
   }
 }]});
 const button=name=>p.getByRole('button',{name,exact:true});
 const click=async loc=>{await loc.waitFor({timeout:10000});await loc.scrollIntoViewIfNeeded();await(phone?loc.tap():loc.click());await p.waitForTimeout(230);};
 const preference=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-set')).worldAccess);
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
 try{
  await click(button('Settings'));await click(button('Developer Override'));await click(button('Lock Kharuun orbital arrival'));
  assert.equal((await preference()).mode,'developer-override');assert.equal((await preference()).overrides['planet:kharuun'],'locked');
  await click(button('Back'));await click(button('Continue'));
  await p.waitForFunction(()=>VB.G.zone==='space'&&VB.G.mode==='fly'&&VB.prologue.stage==='chart'&&!VB.ui.isOpen(),null,{polling:50,timeout:30000});
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:15000});
  if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  // The test server deliberately stops RAF. Continue restores state before
  // the first live HUD frame, so draw/update the actual controls now.
  await p.settleScene();await p.sim(.3);
  await p.evaluate(()=>{window.historicalCraft=VB.G.veh;});
  const actual=await p.evaluate(async()=>{const U=await import('/js/universe.js'),A=await import('/js/access.js'),k=U.surfaceFor('kharuun');return {ordinary:A.planetEntryDecision(VB.G.worldAccess,VB.G.zone,k).ok,historical:VB.G.api.planetEntry(k).ok,offstage:A.planetEntryDecision(VB.G.worldAccess,VB.G.zone,k,{historical:true,historicalStage:'battle'}).ok};});assert.deepEqual(actual,{ordinary:false,historical:true,offstage:false});
  if(phone)await p.locator('.tb[data-act="map"]').tap();else await p.keyboard.press('KeyM');await p.sim(.13);await p.waitForTimeout(300);
  const chart=p.locator('.map .places li'),kharuun=chart.filter({has:p.locator('b').getByText('Kharuun',{exact:true})});
  for(const name of ['Veyra','Elyndra','Chandra','Habes'])
    assert.equal(await chart.filter({has:p.locator('b').getByText(name,{exact:true})}).count(),0,name+' is hidden during the historical flight');
  assert.equal(await kharuun.getByRole('button',{name:/skip drive/i}).count(),1,'actual historical chart still offers Kharuun');
  assert.equal(await chart.getByRole('button',{name:/skip drive/i}).count(),1,'historical chart authorizes no other remote destination');
  await p.shot('world-access-historical-chart-'+tag);await click(kharuun.getByRole('button',{name:/skip drive/i}));
  assert.equal(await p.evaluate(()=>VB.G.skip?.name),'Kharuun');
  await p.evaluate(async()=>{for(let i=0;i<300&&VB.G.skip;i++){B.sim(.05);if(i%20===0)await new Promise(r=>setTimeout(r,0));}});
  assert.equal(await p.evaluate(()=>VB.G.zone),'kharuun-orbit');assert.equal(await p.evaluate(()=>VB.G.veh===historicalCraft),true);
  const descent=await p.evaluate(async()=>{
    let t=0;
    for(;t<42&&VB.prologue.stage==='chart'&&VB.P.alive;t+=.06){
      const q=VB.prologue.markers()[0];if(q&&VB.G.veh&&!VB.G.skip&&!VB.G.crossing)B.flyTo(q.pos,.85);
      B.sim(.06);if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
    }
    B.key('KeyW',false);B.key('KeyS',false);
    return {t,stage:VB.prologue.stage,zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive,same:VB.G.veh===historicalCraft};
  });
  assert.equal(descent.stage,'landing',JSON.stringify(descent));assert.equal(descent.zone,'kharuun');assert.equal(descent.mode,'fly');assert.equal(descent.alive,true);assert.equal(descent.same,true);
  const slot=await save();assert.equal(slot.flags.prologue,'landing');assert.equal(slot.last,'halden');assert.equal(slot.lastZone,'city');assert.equal(slot.credits,250);assert.equal(slot.ship,'kestrel');
  assert.equal((await preference()).overrides['planet:kharuun'],'locked','historical passage never changes development lock');
  await p.shot('world-access-historical-descent-'+tag);assert.equal(p.errs.length,0);
  console.log('PASS historical chart, isolated Kharuun transfer and real descent under Developer lock',tag,JSON.stringify(descent));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
