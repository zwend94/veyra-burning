// A staged Cinder yard inventory leaves every assignment and transfer to the ordinary Squadron sheet.
const assert = require('node:assert/strict');
const touch = process.argv.includes('phone');
require('./lib.cjs').run(async p => {
  const press = async key => {
    const b = p.locator('.sheet [data-k="' + key + '"]');
    await b.scrollIntoViewIfNeeded();
    if(touch) {
      await b.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
      await p.waitForTimeout(200);
      await b.tap();
    } else await b.click();
    await p.sim(.25);
    await p.waitForTimeout(180);
  };
  const state = () => p.evaluate(() => ({
    credits: VB.G.credits, links: VB.G.flags.capitalCommand?.links ?? [],
    own: Object.keys(VB.G.flags.capitalFleet.owned),
    sky: VB.G.armada.own.map(v => [v.ref, v.commander ?? null]),
  }));
  const assign = async (ship, commander) => {
    const opener=p.locator('.sheet [data-k="open-' + ship + '"]');
    if(await opener.count()){
      await press('open-' + ship);
      if(await opener.count()) await press('open-' + ship); // idempotent Open only, never retry a financial mutation
    }
    const button = p.locator('.sheet [data-k="assign-' + ship + '"]');
    const select = button.locator('..').getByRole('combobox', { name: 'Commanding ship' });
    try { await select.waitFor({state:'visible',timeout:5000}); }
    catch(e){ console.log('missing commander',ship,await p.evaluate(()=>({clicks:window.__fleetClicks,modal:document.body.classList.contains('modal'),zone:VB.G.zone,mode:VB.G.mode,selected:[...document.querySelectorAll('.sheet .card.on')].map(x=>x.innerText.slice(0,200))}))); throw e; }
    await select.selectOption({ label: commander });
    await press('assign-' + ship);
  };
  await p.evaluate(async () => {
    const G = VB.G;
    G.story = 99; G.credits = 5000000;
    G.flags.orbit = G.flags.flown = 1;
    G.flags.capitalFleet = { owned: Object.fromEntries(
      ['ark', 'horizon', 'resolute', 'sentinel', 'bastion', 'wayfarer'].map(id => [id, { owned: true }])
    ), active: 'horizon' };
    VB.missions.start();
    await VB.spawnAt('cinder', 'space');
  });
  await p.sim(1);
  await p.evaluate(() => VB.G.api.hangar('squadron'));
  await p.waitForTimeout(400);
  await p.evaluate(()=>{window.__fleetClicks=[];document.addEventListener('click',e=>window.__fleetClicks.push({key:e.target.closest('[data-k]')?.dataset.k,trusted:e.isTrusted,x:e.clientX,y:e.clientY}),true)});
  const before = await state();
  await assign('resolute', 'Horizon');
  await assign('sentinel', 'Resolute');
  await assign('bastion', 'Horizon');
  await press('open-wayfarer');
  const wayfarer = p.locator('.sheet [data-k="assign-wayfarer"]').locator('..').getByRole('combobox');
  assert.equal(await wayfarer.locator('option', { hasText: 'Resolute' }).count(), 0, 'a full escort cradle is unavailable');
  await assign('sentinel', 'Horizon');
  await press('unassign-sentinel');
  assert.equal((await state()).links.some(link => link.ship === 'sentinel'), false);
  await assign('sentinel', 'Resolute');
  await press('open-resolute');
  await press('stow-resolute');
  assert.equal((await state()).links.find(link=>link.ship==='resolute').stowed,true);
  assert.equal((await state()).links.find(link=>link.ship==='sentinel').commander,'resolute');
  await press('close');
  await p.sim(3);
  assert.deepEqual((await state()).sky,[['horizon',null],['bastion','horizon']],'held nested branch does not stream new hulls');
  const held=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
  assert.equal(held.flags.capitalCommand.links.find(link=>link.ship==='resolute').stowed,true);
  await p.reload(); await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:150,timeout:90000});
  const heldResume=p.getByRole('button',{name:'Continue',exact:true}); await(touch?heldResume.tap():heldResume.click());
  await p.waitForFunction(()=>VB.G.mode==='foot'&&VB.G.zone==='space',null,{polling:150,timeout:90000});
  await p.settleScene(); await p.sim(3);
  assert.equal((await state()).links.find(link=>link.ship==='resolute').stowed,true);
  assert.deepEqual((await state()).sky,[['horizon',null],['bastion','horizon']]);
  await p.evaluate(()=>VB.G.api.hangar('squadron')); await p.waitForTimeout(400);
  await press('open-resolute'); await press('stow-resolute');
  assert.equal((await state()).links.find(link=>link.ship==='resolute').stowed,undefined);
  await press('stow-squadron');
  assert.ok((await state()).links.filter(link=>link.commander==='horizon').every(link=>link.stowed));
  await press('deploy-squadron');
  assert.ok((await state()).links.filter(link=>link.commander==='horizon').every(link=>!link.stowed));
  await p.shot(touch ? 'fleet-commissioning-phone' : 'fleet-commissioning-desktop');
  await press('close');
  await p.sim(3);
  const flown = await state();
  assert.deepEqual([...flown.own].sort(), [...before.own].sort(),'reloading a held wing preserves every paid hull identity');
  assert.equal(flown.credits, before.credits);
  assert.deepEqual(flown.sky, [['horizon',null],['resolute','horizon'],['sentinel','resolute'],['bastion','horizon']]);
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
  assert.deepEqual(saved.flags.capitalCommand.links, flown.links);
  assert.equal(saved.credits, before.credits);
  await p.reload(); await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:150,timeout:90000});
  const resume=p.getByRole('button',{name:'Continue',exact:true}); await(touch?resume.tap():resume.click());
  await p.waitForFunction(()=>VB.G.mode==='foot'&&VB.G.zone==='space',null,{polling:150,timeout:90000});
  await p.settleScene(); await p.sim(3);
  const restored=await state();
  // The Format-2 cleaner emits owned hull keys in canonical catalogue order; identity, not insertion order, is the contract.
  assert.deepEqual([...restored.own].sort(),[...flown.own].sort());
  assert.deepEqual(restored.links,flown.links);
  assert.deepEqual(restored.sky,flown.sky);
  assert.equal(restored.credits,before.credits);
  assert.equal(p.errs.length, 0);
  console.log('PASS existing ownership commissioned, held and redeployed individually and as squadron, nested branch held through real Continue, no charge');
}, touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 800, freePointer: true }).catch(error => {
  console.error(error); process.exitCode = 1;
});
