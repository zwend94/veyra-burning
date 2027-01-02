// Actual desktop/touch access to each existing Halden food/drink dispenser.
// Staged outer approach, ordinary input to reach and buy, actual Continue.
const assert=require('node:assert/strict'),path=require('node:path'),touch=process.argv[2]==='phone',tag='halden-food-dispenser-'+(touch?'phone':'desktop');
require('./lib.cjs').run(async p=>{
  const pilot=async()=>{
    if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.evaluate(async()=>{window.R=await import('/js/rpg.js');window.C=await import('/js/commerce.js');});
  };
  const sites=await p.evaluate(async()=>{
    VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=2000;VB.G.cargo={lumen:12,coolant:12};await VB.spawnAt('halden','city');
    const pl=VB.G.places.find(p=>p.id==='halden'),sites=pl.nativeVending.filter(s=>s.variant===0);
    if(pl.nativeVending.length!==8||sites.length!==4)throw Error('exact native vending props required');
    return sites;
  });
  await pilot();await p.sim(.5);
  const walk=async target=>{
    const result=await p.evaluate(async target=>{
      let n=0;
      while(n++<1600&&VB.G.mode==='foot'){
        const dx=target.x-VB.P.pos.x,dz=target.z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.4){B.key('KeyW',false);for(let j=0;j<5;j++)VB.step(.05);return {reached:true,d};}
        const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);
        B.key('KeyW',Math.abs(e)<.4);VB.step(.05);if(n%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {reached:false,pos:VB.P.pos.toArray()};
    },target);
    p.ok(result.reached,'actual walk '+JSON.stringify(result));if(!result.reached)throw Error('shop portal waypoint unreachable');
  };
  const use=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);};
  const press=async sel=>{if(touch)await p.tap(sel);else await p.click(sel);await p.waitForTimeout(150);};
  const select=async(label)=>{
    const sel='.talk .opts button:has-text("'+label+'")';
    for(let i=0;i<5&&!(await p.locator(sel).isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
    await press(sel);await p.waitForTimeout(250);
  };
  const go=async site=>{
    await p.evaluate(async s=>{const {placePlayer}=await import('/js/player.js');placePlayer(s.outer.x,s.outer.y,s.outer.z,0);},site);
    await p.sim(.2);await walk(site.front);
    p.ok((await p.evaluate(()=>B.prompt())).includes('Use food dispenser'),'actual visible food dispenser physical prompt '+site.id);
    await use();await p.waitForTimeout(250);
  };
  const ids=['noodle_bowl','black_fizz'];
  const snap=()=>p.evaluate(ids=>({credits:VB.G.credits,items:ids.map(R.itemCount),stock:ids.map(id=>C.listing('pim').find(row=>row.key===id).left),prices:ids.map(id=>C.listing('pim').find(row=>row.key===id).price)}),ids);
  const initial=await snap();
  for(const [i,site] of sites.entries()){
    await go(site);await p.shot(tag+'-'+site.id);
    const before=await snap(),id=ids[i%2],row=await p.evaluate(id=>C.listing('pim').find(row=>row.key===id),id);
    assert.ok(row.ok);
    await select('Buy '+row.name+' ('+row.price+' cr)');
    const after=await snap(),want={...before,items:[...before.items],stock:[...before.stock]};
    want.credits-=row.price;want.items[i%2]++;want.stock[i%2]--;
    assert.deepEqual(after,want);
    await p.sim(.3);assert.deepEqual(await snap(),after);
  }
  const receipt=await snap();assert.deepEqual(receipt.items,initial.items.map(x=>x+2));assert.deepEqual(receipt.stock,initial.stock.map(x=>x-2));
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&!Object.values(r.blocked).some(Boolean),'genuine touch-stick route '+JSON.stringify(r));}
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const c=p.getByRole('button',{name:'Continue',exact:true});await c.waitFor();await p.waitForTimeout(240);await (touch?c.tap():c.click());
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:20000});await pilot();await p.sim(.4);assert.deepEqual(await snap(),receipt);
  await go(sites[0]);const before=await snap();await select('Not now');await p.sim(.2);assert.deepEqual(await snap(),before);
  console.log(JSON.stringify({sites:sites.map(s=>s.id),initial,receipt,continued:await snap(),tag}));
},touch?{w:844,h:390,touch:true,tap:true}:{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
