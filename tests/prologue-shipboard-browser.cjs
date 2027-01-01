// Shared ordinary input driver for the real historical deck, no teleports or
// stage mutation. Touch uses the same already-drawn controls as prologue.cjs.
const assert=require('node:assert/strict');
const path=require('node:path');
const route=[
  ['bridgeOrders','Speak to Valech','Accept the evacuation order','bridgeManifest'],
  ['bridgeManifest','Review the passenger record','Confirm the unclosed record','bridgeLift'],
  ['bridgeLift','Ride the lift aft',null,'bridgeDispatch'],
  ['bridgeDispatch','Confirm the flight dispatch','Launch the Finch','flight'],
];
exports.shipboard=async(p,touch,{onReached=async()=>{}}={})=>{
  const ensureDriver=async()=>{if(!await p.evaluate(()=>!!window.B?.inp)){
    await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B?.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  }};
  await ensureDriver();
  const click=e=>touch?e.tap():e.click(), stage=()=>p.evaluate(()=>VB.prologue.stage);
  const current=await stage();const start=route.findIndex(r=>r[0]===current);assert.ok(start>=0);
  for(const [id,prompt,choice,next] of route.slice(start)){
    await ensureDriver();
    assert.equal(await stage(),id);
    const reached=await p.evaluate(async({id,prompt})=>{
      let t=0;const stop=()=>{B.key('KeyW',false);};
      for(;t<75&&VB.prologue.stage===id&&VB.P.alive;t+=.06){
        const m=VB.prologue.markers()[0];
        if(B.prompt().includes(prompt)){stop();B.tap('KeyE');B.sim(.06);return {stage:VB.prologue.stage,dialog:VB.ui.isOpen(),t,used:B.used,blocked:B.blocked};}
        if(m){const err=B.face(m.pos.x,m.pos.y+1.2,m.pos.z,.7);B.key('KeyW',err<.24);}
        B.sim(.06);
        if(Math.round(t/.06)%5===0)await new Promise(r=>setTimeout(r,0));
      }
      stop();return {stage:VB.prologue.stage,dialog:VB.ui.isOpen(),t,pos:VB.P.pos.toArray(),marker:VB.prologue.markers()[0]?.pos.toArray(),prompt:B.prompt(),alive:VB.P.alive,used:B.used,blocked:B.blocked};
    },{id,prompt});
    if(choice){assert.equal(reached.dialog,true,JSON.stringify(reached));
      for(let i=0;i<8&&await p.locator('.talk button.next:visible').count();i++){await p.waitForTimeout(220);await click(p.locator('.talk button.next:visible'));}
      await click(p.locator('.talk button.opt').filter({hasText:choice}));
    }
    assert.equal(await stage(),next,JSON.stringify(reached));
    if(touch)assert.ok(reached.used?.act,'Use control reached by touch');
    await onReached(id,next);
  }
};
