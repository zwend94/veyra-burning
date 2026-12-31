// Ordinary Hadda ground enlistment and partial report inputs, with the terminal strategic outcome staged explicitly.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');
(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [() => {
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, step: 0, last: 'ashwater', lastZone: 'kharuun',
      ship: 'kestrel', owned: ['kestrel'], flags: { orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' } },
    }));
  }] });
  const use = button => phone ? button.tap() : button.click();
  const input = async (key, touch) => {
    if (phone) await use(page.locator('#touch [data-act="' + touch + '"]')); else await page.keyboard.press(key);
    await page.sim(.22);
    await page.waitForTimeout(230);
  };
  const pick = async (name, speaker = /Warden Hadda Roun/) => {
    const dialog = page.getByRole('dialog', { name: speaker });
    const choice = dialog.getByRole('button', { name });
    for (let i = 0; i < 6 && !await choice.isVisible(); i++) {
      const next = dialog.getByRole('button', { name: 'Next', exact: true });
      if (await next.isVisible()) await use(next);
      await page.waitForTimeout(210);
    }
    await use(choice);
    await page.waitForTimeout(220);
  };
  const operation = () => page.evaluate(() => VB.G.flags.militaryOperations?.['kharuun:waterline'] ?? null);
  try {
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.waitForFunction(() => VB.G.zone === 'kharuun' && VB.G.mode === 'foot', null, { polling: 150 });
    for (const file of ['bot.js', ...(phone ? ['touchbot.js'] : []), 'pilot.js']) await page.addScriptTag({ path: path.join(__dirname, file) });
    await page.settleScene();
    await input('KeyM', 'map');
    assert.ok(await page.locator('.map').isVisible());
    assert.match(await page.locator('.map').textContent(), /Warden Hadda Roun/);
    const close = page.locator('.map button').filter({ hasText: /^(Close|Back)$/ }).first();
    if (await close.isVisible()) await use(close); else await page.keyboard.press('Escape');
    await page.waitForTimeout(240);
    const walk = await page.evaluate(async () => {
      const contact = VB.G.handles.find(h => h.label === 'Talk to Warden Hadda Roun');
      const bot = await PILOT;
      return bot.walk(() => contact.pos, () => /Talk to Warden Hadda Roun/.test(B.prompt()), 40);
    });
    assert.equal(walk, true);
    await input('KeyE', 'act');
    await pick(/Ask about the water convoy/);
    await pick(/Accept with the ground relief crew/);
    assert.equal((await operation()).pathway,'ground');
    assert.equal((await operation()).objectives.picket,'dominion');
    assert.equal(await page.evaluate(async()=>{
      const {waterline}=await import('/js/kharuun-operation.js');
      return waterline.marker('kharuun').label;
    }),'Condenser Mast approach');
    await page.sim(.4);
    assert.match(await page.locator('#hud').textContent(),/Hold the Waterline/);
    // Check the real ground-order encounter without requiring air victory.
    const haddaPos = await page.evaluate(()=>VB.P.pos.toArray());
    const ground=await page.evaluate(async()=>{
      const {waterline}=await import('/js/kharuun-operation.js'); const point=waterline.marker('kharuun').pos;
      const {placePlayer}=await import('/js/player.js'); const {height}=await import('/js/khland.js');
      placePlayer(point.x+55,height(point.x+55,point.z+40),point.z+40,0); B.sim(.18);
      return {alive:VB.P.alive, hostiles:VB.G.ents.filter(e=>e.mission && e.faction==='dominion'&&e.alive&&e.pos.distanceTo(point)<110).length,
        orders:VB.G.handles.some(h=>/squad orders/i.test(h.label))};
    });
    assert.ok(ground.alive && ground.hostiles===4,JSON.stringify(ground));
    // Stage the strategy's enemy retreat result at Hadda; do not label as played victory.
    await page.evaluate(async(haddaPos)=>{
      const {waterline,DISPATCH,waterlineCommanderPosition}=await import('/js/kharuun-operation.js');
      const {advanceMilitaryOperation}=await import('/js/military-strategy.js');
      waterline.unload();
      VB.G.flags.militaryOperations[DISPATCH]=advanceMilitaryOperation(DISPATCH,VB.G.flags.militaryOperations[DISPATCH],{activeTheater:'orbit',events:[{kind:'retreat',faction:'dominion'}]});
      const {placePlayer}=await import('/js/player.js'); const {height}=await import('/js/khland.js');
      placePlayer(haddaPos[0],height(haddaPos[0],haddaPos[2]),haddaPos[2],0); B.sim(.25);
    },haddaPos);
    assert.equal((await operation()).winner,'kindling');
    const value=()=>page.evaluate(()=>({credits:VB.G.credits,xp:VB.G.rpg.xp,standing:VB.G.rpg.standing.kindling||0}));
    const before=await value();
    await input('KeyE','act');
    await pick(/Discuss Hold the Waterline/);
    await pick(/File the partial relief report/);
    assert.equal((await operation()).settlement,'partial');
    const after=await value();
    assert.deepEqual(after,{credits:before.credits,xp:before.xp+40,standing:before.standing+1});
    await page.reload(); await page.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:150,timeout:90000});
    await use(page.getByRole('button',{name:'Continue',exact:true}));
    await page.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot',null,{polling:150});
    await page.settleScene();
    assert.equal((await operation()).settlement,'partial');
    assert.deepEqual(await value(),after);
    assert.equal(page.errs.length,0);
    console.log('PASS Hadda ordinary ground enlistment, staged ground defenders and strategic retreat, actual partial report/NPC reward and Continue');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
