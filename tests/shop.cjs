// Trade end to end through input: walk to a counter, buy, wear and use, sell, stow in the ship locker, save and reload, ride
// to another district and compare. `node tests/shop.cjs touch` does the same on a phone-sized screen, tapping the screens.
// Setup only, not part of the trade: the story is skipped past its opening and the purse filled. Walking is by keyboard in both.
const path = require('path'), touch = process.argv[2] === 'touch', tag = touch ? 'shop-touch' : 'shop';
require('./lib.cjs').run(async p => {
  const wait = ms => p.waitForTimeout(ms), press = async sel => { await (touch ? p.tap(sel) : p.click(sel)); await wait(160); }, key = k => press(`[data-k="${k}"]`);
  const pilot = async () => {
    if (!(await p.evaluate(() => !!window.B))) await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    await p.waitForFunction(() => window.B && B.inp, null, { polling: 50 }); await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await p.evaluate(async () => { window.R = await import('/js/rpg.js'); window.C = await import('/js/commerce.js'); window.S = await import('/js/storefronts.js'); });
  };
  const run = s => p.evaluate(s => { for (let i = 0; i < s * 30; i++) if (!VB.G.frozen) VB.step(1 / 30); }, s);
  const walk = async (at, re) => p.evaluate(async ([at, re]) => { const prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '', q = await PILOT, ok = () => new RegExp(re).test(prompt()); await q.walk(() => at, ok, 150); for (const k of ['KeyW', 'ShiftLeft']) B.key(k, false); return ok() ? prompt() : null; }, [at, re]);
  const use = async () => { if (touch) await p.tap('[data-act="act"]'); else await p.keyboard.press('KeyE'); await run(.2); await wait(350); };
  const sheet = () => p.evaluate(() => document.querySelector('.sheeted h2')?.textContent || '');
  const state = () => p.evaluate(() => ({ cr: VB.G.credits, medkit: R.itemCount('medkit'), tea: R.itemCount('bitterleaf'), locker: C.locker().bag.reduce((a, e) => a + (e.id === 'medkit' ? e.n : 0), 0), boots: R.equippedItem('boots')?.id || null, buffs: R.rpgState().buffs.map(b => b.id) }));
  const shot = async n => { await p.shot(`${tag}-${n}`); };
  const shut = async () => { await key('close'); await run(.2); };
  const pack = async () => {
    if (touch) { await p.tap('[data-act="menu"]'); await run(.2); await wait(200); await p.tap('button:has-text("Character and pack")'); } else { await p.keyboard.press('KeyI'); await run(.2); }
    await wait(300); await key('tab-inventory');
  };
  const talk = async (id, name) => {
    const at = await p.evaluate(id => ({ ...VB.G.npcs[id].pos }), id); if (!(await walk(at, name))) return false; await use();
    for (let i = 0; i < 6; i++) { const b = await p.evaluate(() => { const n = document.querySelector('.talk button.next'); if (n?.offsetParent) n.click(); return [...document.querySelectorAll('.talk .opts button')].some(b => b.offsetParent && /Browse wares/.test(b.textContent)); }); if (b) break; await wait(200); }
    await press('.talk .opts button:has-text("Browse wares")'); await wait(350); return true;
  };
  const stockRows = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.sheeted [data-k^="row-"]')].map(b => [b.querySelector('span').textContent, parseInt(b.querySelector('em').textContent, 10)])));

  await p.evaluate(() => { const { G } = VB; G.story = 99; VB.missions.start(); G.flags.flown = 1; G.credits = 1500; VB.spawnAt('halden'); }); await pilot(); await run(1);

  // 1-3: on foot to the corner store, and open its counter
  const counter = await p.evaluate(() => S.stallList().find(s => s.id === 's_halden'));
  const seen = await walk(counter, 'Browse Croy');
  p.ok(!!seen, `walked to the corner store: ${seen}`); await shot('street');
  await use();
  p.ok(/Croy/.test(await sheet()), `its counter opens: ${await sheet()}`); await shot('buy');
  const halden = await stockRows();

  // Actual catalogue search, editing and focus without changing a live quote.
  // The same read-only regression runs with the existing normal trade route.
  const searchOnly=process.argv.includes('--search-only'), search='[data-k="shop-search"]';
  const rows=()=>p.evaluate(()=>[...document.querySelectorAll('.sheeted .body [data-k^="row-"]')].map(e=>e.dataset.k));
  const quote=()=>p.evaluate(()=>({total:document.querySelector('.shop .total')?.textContent,qty:document.querySelector('.shop .qty b')?.textContent,selected:document.querySelector('.shop .body [data-k^="row-"][aria-pressed="true"]')?.dataset.k}));
  const edit=async text=>{await press(search);await p.keyboard.press('Control+a');await p.keyboard.type(text);await wait(100);};
  await key('row-medkit');await key('more');
  const original=await quote(), beforeSearch=await state();
  p.ok(original.qty==='2'&&original.selected==='row-medkit','selected exact quantity two before search');
  await edit('MED consumable');
  p.ok((await rows()).join(',')==='row-medkit'&&JSON.stringify(await quote())===JSON.stringify(original),'multi-word case-insensitive category search retains selection, quantity and price');
  // Native editable key handling must not turn Q/E into tabs or Space into a
  // purchase. A hidden selection cannot display any transaction action.
  await edit('qe space');
  p.ok((await p.locator(search).inputValue())==='qe space'&&await p.locator('[data-k="tab-buy"]').getAttribute('aria-pressed')==='true'&&!await p.$('[data-k="do-buy"]')&&(await rows()).length===0,'ordinary typing, no-result and no accidental purchase');
  p.ok(JSON.stringify(await state())===JSON.stringify(beforeSearch),'search changes no currency, items or ship locker');
  await shot('search-none');
  await key('shop-clear');
  p.ok(JSON.stringify(await quote())===JSON.stringify(original)&&JSON.stringify(await stockRows())===JSON.stringify(halden),'clear restores exact quote, selection, quantity and catalogue order');
  await edit('medkit');await shot('search-match');
  if(searchOnly){
    await key('do-buy');const a=await state();p.ok(a.medkit===beforeSearch.medkit+2&&a.cr<beforeSearch.cr,'filtered purchase buys selected two only');
    await key('tab-sell');await edit('MEDKIT');await key('row-medkit');await key('do-sell');const b=await state();p.ok(b.medkit===a.medkit-1&&b.cr>a.cr,'filtered sell uses exact selected item');
    await key('tab-back');await edit('medkit');await key('row-b0');await key('do-back');const c=await state();p.ok(c.medkit===a.medkit&&c.cr===a.cr,'filtered buyback uses exact entry/index');
    await press(search);await p.keyboard.press('Escape');await run(.2);p.ok(await p.evaluate(()=>!VB.G.frozen&&!document.querySelector('.sheeted.shop')),'Escape from focused search closes modal and restores physical input');return;
  }
  // Original long route starts from unfiltered first quantity.
  await key('shop-clear');await key('row-bitterleaf');

  // 4-5: buy tea, a medkit and boots
  const a = await state();
  await key('row-bitterleaf'); await key('do-buy'); await key('row-medkit'); await key('do-buy'); await key('row-work_boots'); await key('do-buy');
  const b = await state();
  p.ok(b.tea === a.tea + 1 && b.medkit === a.medkit + 1 && b.cr < a.cr, `bought tea, a medkit and boots: ${a.cr} to ${b.cr} cr`);
  const left = await p.evaluate(() => C.listing('s_halden').find(r => r.id === 'medkit').left);
  await shut();

  // 6: wear the boots and drink the tea
  await pack();
  const uid = await p.evaluate(() => R.rpgState().inventory.find(i => i.id === 'work_boots').uid);
  await shot('inventory'); await key('inv-on-' + uid); await key('inv-use-bitterleaf');
  const c = await state();
  p.ok(c.boots === 'work_boots' && c.tea === b.tea - 1 && c.buffs.includes('bitterleaf'), `boots on, the tea drunk and working: ${JSON.stringify(c)}`);
  await p.keyboard.press('Escape'); await run(.3);

  // 7: sell one medkit back over the same counter
  await use(); await key('tab-sell'); await key('row-medkit'); await shot('sell'); await key('do-sell');
  const d = await state();
  p.ok(d.medkit === c.medkit - 1 && d.cr > c.cr && d.cr - c.cr < b.cr, `sold a medkit for ${d.cr - c.cr} cr`);
  await shut();

  // selling the last of something picks nothing else: pressing on sells nothing more
  await p.evaluate(() => R.addItem('stim', 1)); // setup
  await use(); await key('tab-sell'); await key('row-stim');
  const box = await p.locator('[data-k="do-sell"]').boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2, hit = async () => { await (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)); await wait(200); };
  await hit(); const sold = await state(); await hit(); await p.keyboard.press('Enter'); await wait(200); await p.keyboard.press('Enter'); await wait(200);
  const after = await state();
  p.ok(sold.medkit === d.medkit && after.medkit === sold.medkit && after.cr === sold.cr, `pressing Sell again after the last one sells nothing else (${after.medkit} medkits, ${after.cr} cr)`);
  if (await p.$('.sheeted [data-k="close"]')) await shut();

  // the locker is aboard the ship: from here its buttons move nothing
  await p.evaluate(() => C.transfer('pack', 'locker', { item: 'medkit' }, 1)); // setup
  await pack(); await key('inv-f-locker');
  const far = await state(), take = await p.locator('[data-k^="lk-take-"]').first().boundingBox();
  await (touch ? p.touchscreen.tap(take.x + take.width / 2, take.y + take.height / 2) : p.mouse.click(take.x + take.width / 2, take.y + take.height / 2)); await wait(250);
  const still2 = await state();
  p.ok(still2.locker === far.locker && still2.medkit === far.medkit && far.locker === 1, 'away from the ship the locker keeps what it holds');
  await p.keyboard.press('Escape'); await run(.3);
  await p.evaluate(() => C.transfer('locker', 'pack', { item: 'medkit' }, 1)); // setup undone

  // 8: to the ship, and stow medkits in its locker
  const ship = await p.evaluate(() => { const v = VB.G.vehicles.find(v => v.owned); return { x: v.pos.x, y: v.pos.y - v.D.rest, z: v.pos.z }; });
  p.ok(!!(await walk(ship, 'Board')), 'walked to the ship');
  await pack(); await key('inv-f-locker'); await press('[data-k^="lk-stow-"]'); await shot('locker');
  const e = await state();
  p.ok(e.locker >= 1 && e.medkit === d.medkit - e.locker, `${e.locker} medkit(s) stowed in the locker`);
  await p.keyboard.press('Escape'); await run(.3);

  // 9-10: save, reload, and find it all as it was, the shelf included
  await p.evaluate(() => VB.G.api.save()); await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await wait(600); await pilot(); await run(1);
  const f = await state(), still = await p.evaluate(() => C.listing('s_halden').find(r => r.id === 'medkit').left);
  p.ok(f.cr === e.cr && f.medkit === e.medkit && f.tea === e.tea && f.locker === e.locker && f.boots === 'work_boots' && still === left, `a reload keeps credits, pack, locker, boots and the shelf (${still} medkits left): ${JSON.stringify(f)}`);

  // 11-12: a sky-taxi to the Glass Market and two counters there
  if (touch) { await p.tap('[data-act="map"]'); } else await p.keyboard.press('KeyM'); await run(.2); await wait(400);
  await press('.map .filters button:has-text("Shops")'); await shot('map-shops');
  const found = await p.evaluate(() => [...document.querySelectorAll('.map .places li[data-kind="shop"]')].filter(l => !l.hidden).map(l => l.querySelector('b').textContent));
  p.ok(found.includes('Croy\'s Corner Store'), `the map lists the shops found: ${found.join(', ')}`);
  await press('.map .places li:has(b:text-is("Glass Market")) button:has-text("sky-taxi")'); await wait(1600); await run(1);
  p.ok((await p.evaluate(() => VB.G.api.dockedAt())) === 'glass', 'rode to the Glass Market');
  // City consolidation retains a connected Glass walk graph. Exercise the
  // real authored path from the taxi arrival to Cassius rather than asking
  // a blind heuristic to search the entire district in a long wall-clock
  // loop. No coordinate write, changed input speed, or shortened journey.
  await p.waitForFunction(()=>!VB.G.frozen&&!VB.ui.isOpen()&&VB.G.mode==='foot'&&VB.P.alive&&!VB.G.crossing&&Number(getComputedStyle(document.querySelector('.fade')).opacity)<.02,null,{polling:100,timeout:8000});
  if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  const journey=await p.evaluate(async()=>{
    const {G,P}=VB,pl=G.api.place('glass'),npc=G.npcs.cassius,N=pl.nodes,L=pl.links,near=at=>{
      let best=-1,d=Infinity;for(let i=0;i<N.length;i++)if(L[i].length&&Math.abs(N[i][1]-at.y)<3){
        const n=N[i],d0=Math.hypot(n[0]-at.x,n[2]-at.z);if(d0<d){d=d0;best=i;}
      }return best;
    };
    const from=near(P.body.p),to=near(npc.pos),prev=new Map([[to,-1]]),queue=[to];
    for(let i=0;i<queue.length&&!prev.has(from);i++)for(const j of L[queue[i]]||[])if(!prev.has(j)){prev.set(j,queue[i]);queue.push(j);}
    if(from<0||to<0||!prev.has(from))return{ok:false,reason:'no connected native walk graph',from,to};
    const pts=[];for(let i=from;i!==-1;i=prev.get(i))pts.push(N[i]);pts.push(npc.pos.toArray());
    const start=P.body.p.toArray();let leg=0,n=0,walked=0;
    try{
      while(leg<pts.length&&n<3000&&P.alive&&G.mode==='foot'&&!VB.ui.isOpen()&&!G.frozen&&!/Cassius/i.test(B.prompt())){
        const [x,y,z]=pts[leg],d=Math.hypot(x-P.body.p.x,z-P.body.p.z);
        if(d<.65){leg++;continue;}
        B.face(x,y+1.1,z,.65);B.key('KeyW',true);VB.step(.05);walked+=.05;n++;
        if(n%30===0)await new Promise(r=>setTimeout(r));
      }
    }finally{B.key('KeyW',false);B.key('ShiftLeft',false);}
    return{ok:/Cassius/i.test(B.prompt())&&P.alive&&G.mode==='foot',start,position:P.body.p.toArray(),goal:npc.pos.toArray(),prompt:B.prompt(),leg,waypoints:pts.length,simulatedSeconds:walked,mode:G.mode,frozen:G.frozen,touch:B.used||null};
  });
  console.log('CASSIUS ROUTE',JSON.stringify(journey));
  p.ok(journey.ok,'ordinary walk from taxi to Cassius interaction: '+JSON.stringify(journey));if(!journey.ok)throw Error('Cassius ordinary route failed, see CASSIUS ROUTE');
  if(touch)p.ok(journey.touch?.stick,'actual mobile joystick used on the Cassius route');
  await use();
  // Cassius may offer his goods through dialogue or a physical counter; in
  // both cases require the exact named merchant, not a neighbouring shop.
  if(!/Cassius/i.test(await sheet())){
    for(let i=0;i<6;i++){const b=await p.evaluate(()=>{const n=document.querySelector('.talk button.next');if(n?.offsetParent)n.click();return [...document.querySelectorAll('.talk .opts button')].some(b=>b.offsetParent&&/Browse wares/.test(b.textContent));});if(b)break;await wait(200);}
    await press('.talk .opts button:has-text("Browse wares")');await wait(350);
  }
  p.ok(/Cassius/i.test(await sheet()),'walked to Cassius and opened the exact counter'); const glass = await stockRows(); await shot('glass-counter'); await shut();
  p.ok(glass['Boost charge'] > halden['Boost charge'] && halden['Boost charge'] > 0, `the same boost charge costs ${halden['Boost charge']} cr in Halden and ${glass['Boost charge']} cr here`);
  const other = Object.keys(glass).filter(k => !(k in halden));
  p.ok(other.length >= 2, `a different shelf: ${other.join(', ')}`);
}, touch ? { w: 390, h: 844, touch: true, tap: true } : undefined).catch(e => { console.log(e); process.exit(1); });
