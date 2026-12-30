// Review-only actual registered Aulren recovery, ordinary native walk to
// envoy, greenhouse and garden table. No earned service state seeded.
require('./lib.cjs').run(async p=>{
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const imports=()=>p.evaluate(async()=>{window.R=await import('/js/rpg.js');window.C=await import('/js/commerce.js');});
 await p.evaluate(async()=>{VB.G.story=99;VB.G.flags.flown=1;VB.G.credits=5000;VB.missions.start();await VB.spawnAt('aulren-terrace','habes');});await p.settleScene();await imports();
 const walk=async goal=>p.evaluate(async goal=>{
  const {height}=await import('/js/habes-data.js'),{solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
  const begin=[VB.P.pos.x,VB.P.pos.z],clear=(x,z)=>height(x,z)>-1&&solid(x,height(x,z)+1,z,.46,.72).length===0;
  const route=boundedGroundPath(begin,goal,{clear,center:[-385,-245],step:1.5,extent:150});if(!route)return{ok:false,begin,goal};let leg=1,frames=0;
  try{while(leg<route.length&&frames++<7500){const [x,z]=route[leg];if(Math.hypot(x-VB.P.pos.x,z-VB.P.pos.z)<.65){leg++;continue;}B.face(x,VB.P.pos.y,z,.65);B.key('KeyW',true);VB.step(.04);if(frames%30===0)await new Promise(r=>setTimeout(r,0));}}
  finally{B.key('KeyW',false);B.sim(.13);}
  B.face(goal[0],height(...goal)+.8,goal[1],.65);B.sim(.12);return{ok:leg===route.length,frames,leg,n:route.length,pos:VB.P.pos.toArray(),prompt:B.prompt()};
 },goal);
 const arrive=async (goal,label='')=>{const r=await walk(goal);p.ok(r.ok&&(!label||r.prompt.includes(label)),'ordinary route '+JSON.stringify(r));if(!r.ok||label&&!r.prompt.includes(label))throw Error('Aulren route/prompt failed');};
 const use=async()=>{await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const press=async el=>{await el.waitFor({timeout:7000});await wait(220);await el.click();await run(.12);await wait(230);};
 // True raw coordinate mouse events, only on confirmed visible target; no
 // Playwright locator force/JS event handler. Ordinary mouse wheel if needed.
 const key=async k=>{const loc=p.locator('[data-k="'+k+'"]');await loc.waitFor({timeout:7000});await wait(240);let hit;
  for(let i=0;i<5;i++){hit=await loc.evaluate(e=>{const r=e.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,at=document.elementFromPoint(x,y),sc=e.closest('.side,.body')||e.closest('.sheeted'),sr=sc.getBoundingClientRect();return{x,y,ok:!!at&&(at===e||e.contains(at)),enabled:!e.disabled,cls:at?.className,scX:(sr.left+sr.right)/2,scY:(sr.top+sr.bottom)/2,up:y<sr.top};});if(hit.ok&&hit.enabled)break;await p.mouse.move(hit.scX,hit.scY);await p.mouse.wheel(0,hit.up?-260:260);await wait(180);}
  p.ok(hit.ok&&hit.enabled,'raw pointer target '+k+' '+JSON.stringify(hit));if(!hit.ok||!hit.enabled)throw Error('no valid pointer target '+k);await p.mouse.click(hit.x,hit.y);await wait(220);
 };
 const state=()=>p.evaluate(()=>{const row=C.listing('habes-aulren-garden').find(q=>q.id==='bitterleaf');return{credits:VB.G.credits,xp:R.rpgSave().xp,qty:R.itemCount('bitterleaf'),stock:row.left,price:row.price,win:!!VB.G.flags.granted?.['habes-garden-win']};});
 await p.shot('aulren-arrival');
 await arrive([-382,-231],'Talk to Envoy Vey Arlan');await use();await p.locator('.talk').getByRole('heading',{name:'Envoy Vey Arlan',exact:true}).waitFor({timeout:7000});await reveal();
 await p.shot('aulren-envoy');await press(p.locator('.talk .opts button').filter({hasText:'Leave'}));
 await arrive([-433,-221]);await arrive([-433,-236],'Browse Aulren Public Garden Supply');await p.shot('aulren-greenhouse');await use();
 await p.waitForSelector('.sheeted.shop');p.ok(/Aulren Public Garden Supply/.test(await p.locator('.sheeted h2').innerText()),'ordinary existing supplier opens');const before=await state();
 await key('row-bitterleaf');const selected=await p.locator('[data-k="row-bitterleaf"]').getAttribute('aria-pressed'),total=await p.locator('.shop .total').innerText();p.ok(selected==='true'&&total.includes(String(before.price)),'exact selected existing SKU and price '+JSON.stringify({selected,total,before}));if(selected!=='true'||!total.includes(String(before.price)))throw Error('wrong selected SKU');await key('do-buy');const paid=await state();
 p.ok(paid.qty===before.qty+1&&paid.credits===before.credits-before.price&&paid.stock===before.stock-1,'actual paid garden supply purchase '+JSON.stringify({before,paid}));await p.shot('aulren-supply');await key('close');await run(.22);
 await arrive([-429,-231],'Play Aulren garden table');await use();await p.waitForSelector('.sheeted');p.ok(/Aulren Terrace.*Garden table/.test(await p.locator('.sheeted h2').innerText()),'ordinary free-play table opens');
 const play=async()=>{for(const i of [0,1,9,10,4,8,13,14])await key('cell-'+i);const t=await p.locator('.sheeted').innerText();p.ok(/Finished/.test(t)&&/Jade 16.*Ivory 15/.test(t),'actual complete table score '+t.slice(0,240));return t;};
 const won=await play(),after=await state();p.ok(/First win: 60 cr/.test(won)&&after.win&&after.credits===paid.credits+60&&after.xp===paid.xp+20,'actual one-time free-play reward '+JSON.stringify(after));await p.shot('aulren-table-win');await key('new');const repeated=await play();p.ok(/First prize already paid/i.test(repeated)&&JSON.stringify(await state())===JSON.stringify(after),'second complete board cannot duplicate prize');await key('close');await run(.2);
 await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await wait(650);await imports();await run(.4);
 const restored=await state();p.ok(JSON.stringify(restored)===JSON.stringify(after),'actual Continue preserves purchase, stock, first-win and XP '+JSON.stringify(restored));p.ok(await p.evaluate(()=>VB.G.last==='aulren-terrace'&&VB.G.lastZone==='habes'),'same registered recovery');p.ok(!p.errs.length,'zero page errors');
 async function reveal(){for(let i=0;i<12&&await p.locator('.talk .next').isVisible();i++)await press(p.locator('.talk .next'));}
},{w:960,h:540}).catch(e=>{console.error(e);process.exitCode=1;});
